// Encounter logic: which encounters can happen, and what a choice does.
// Pure functions over game state; the reducer and the UI both use them.
// All content (lines, choices, numbers) lives in data/encounters.js.

import { ENCOUNTERS } from '../data/encounters.js';
import { NPCS } from '../data/npcs.js';
import { CALENDAR } from '../data/calendar.js';
import { RELATIONSHIP_MIN, RELATIONSHIP_MAX, HUY_MOVES_OUT_AT } from '../data/rules.js';

export const ENCOUNTER_BY_ID = Object.fromEntries(ENCOUNTERS.map((e) => [e.id, e]));

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const inRange = (v, [min, max]) => v >= min && v <= max;

// Starting relationship for every NPC that has one (club leaders and bigs
// use standing instead).
export const initialRelationships = () =>
  Object.fromEntries(
    Object.entries(NPCS)
      .filter(([, npc]) => npc.start !== undefined)
      .map(([id, npc]) => [id, npc.start]),
  );

// ---- requires ------------------------------------------------------------
// One checker per `requires` key. Every key on an encounter must pass. A key
// with no checker counts as unmet, so content that needs a system that
// isn't built yet simply doesn't appear.
const REQUIREMENTS = {
  relationship: (state, ranges) =>
    Object.entries(ranges).every(([npc, range]) => inRange(state.relationships[npc] ?? 0, range)),
  flag: (state, name) => Boolean(state.flags[name]),
  // null = not dating anyone; an npc id = dating them.
  romance: (state, who) => state.romance === who,
};

export function meetsRequires(state, encounter) {
  return Object.entries(encounter.requires ?? {}).every(([key, value]) => REQUIREMENTS[key]?.(state, value) ?? false);
}

// Rules that aren't written as `requires` in the data (each explained where
// it's added).
const IMPLICIT_RULES = [
  // Once Huy has moved out they stop appearing.
  (state, e) => !(e.npc === 'roommate' && state.flags.huyMovedOut),
];

// Rules for specific choices that the data describes only in a `note`.
const AFTER_CHOICE_RULES = {
  // "Try again" cancels the room change only if Huy's score ends above -5;
  // otherwise Huy moves out anyway.
  'huy-room-change': (next, choice) =>
    !choice.setFlag && next.relationships.roommate <= HUY_MOVES_OUT_AT
      ? { ...next, flags: { ...next.flags, huyMovedOut: true } }
      : next,
};

// Whether an encounter can play now: not played yet, and every condition met.
export function isEligible(state, encounter) {
  return (
    !state.seenEncounters.includes(encounter.id) &&
    meetsRequires(state, encounter) &&
    IMPLICIT_RULES.every((rule) => rule(state, encounter))
  );
}

const todayId = (state) => CALENDAR[state.dayIndex]?.id ?? null;

// ---- When encounters happen ----------------------------------------------

// Start-of-day encounters (location: null), decided once when the day
// begins. The reducer stores the result as state.morningQueue, so an
// encounter whose condition only becomes true later in the day doesn't
// suddenly pop up at 4 PM.
export function morningEncounterIds(state) {
  const day = todayId(state);
  return ENCOUNTERS.filter((e) => e.day === day && e.location === null && isEligible(state, e)).map((e) => e.id);
}

// The next start-of-day encounter still to play (conditions are checked
// again, since an earlier one in the queue may have changed things).
export function nextMorningEncounter(state) {
  return state.morningQueue.map((id) => ENCOUNTER_BY_ID[id]).find((e) => e && isEligible(state, e)) ?? null;
}

// Encounters waiting at buildings today. Checked live: a choice made this
// morning can make one appear (e.g. picking a recruitment track).
export function waitingEncounters(state) {
  const day = todayId(state);
  return onlyOneAsk(state, ENCOUNTERS.filter((e) => e.day === day && e.location !== null && isEligible(state, e)));
}

// Valentine's: at most one person asks you out. If more than one ask
// qualifies, the higher relationship asks; on a tie, whoever's score rose
// most recently. (An "ask" is an encounter with a setRomance choice.)
const isAsk = (e) => e.choices.some((c) => c.setRomance);
function onlyOneAsk(state, encounters) {
  const asks = encounters.filter(isAsk);
  if (asks.length < 2) return encounters;
  const score = (e) => [state.relationships[e.npc] ?? 0, state.raisedAt[e.npc] ?? -1];
  const winner = asks.reduce((best, e) => {
    const [a, b] = [score(e), score(best)];
    return a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]) ? e : best;
  });
  return encounters.filter((e) => !isAsk(e) || e === winner);
}

export const encountersAt = (state, locationId) => waitingEncounters(state).filter((e) => e.location === locationId);

// ---- Choices ---------------------------------------------------------------

/**
 * What a choice does to everything except stats (the reducer applies those).
 * Returns a new state; never mutates.
 */
export function applyChoiceToStory(state, encounter, choice) {
  let next = { ...state };

  // Relationship deltas, clamped to -10..10.
  if (choice.relationship && Object.keys(choice.relationship).length) {
    const relationships = { ...next.relationships };
    const raisedAt = { ...next.raisedAt };
    for (const [npc, delta] of Object.entries(choice.relationship)) {
      relationships[npc] = clamp((relationships[npc] ?? 0) + delta, RELATIONSHIP_MIN, RELATIONSHIP_MAX);
      if (delta > 0) raisedAt[npc] = next.choiceCount; // for the Valentine's tie-break
    }
    next.relationships = relationships;
    next.raisedAt = raisedAt;
  }
  next.choiceCount = next.choiceCount + 1;

  if (choice.setRomance) next.romance = choice.setRomance;

  if (choice.unlock && !next.unlocked.includes(choice.unlock)) next.unlocked = [...next.unlocked, choice.unlock];
  if (choice.setFlag) next.flags = { ...next.flags, [choice.setFlag]: true };

  if (encounter) {
    next = AFTER_CHOICE_RULES[encounter.id]?.(next, choice) ?? next;
    next.seenEncounters = [...next.seenEncounters, encounter.id];
    next.morningQueue = next.morningQueue.filter((id) => id !== encounter.id);
  }
  return next;
}

// ---- Portrait expression ---------------------------------------------------

// Neutral while the line is up; after a choice, happy if it raised the
// relationship, upset if it lowered it, neutral if unchanged.
export function expressionAfter(encounter, choice) {
  const delta = choice?.relationship?.[encounter.npc] ?? 0;
  if (delta > 0) return 'happy';
  if (delta < 0) return 'upset';
  return 'neutral';
}

export const expressionBefore = () => 'neutral';
