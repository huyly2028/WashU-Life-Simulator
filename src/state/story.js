// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Encounter logic: which encounters can happen, and what a choice does.
// Pure functions over game state; the reducer and the UI both use them.
// All content (lines, choices, numbers) lives in data/encounters.js.

import { ENCOUNTERS as STORY_ENCOUNTERS } from '../data/encounters.js';
import { STAT_EVENTS } from '../data/statEvents.js';
import { ORG_EVENTS } from '../data/orgEvents.js';
import { NPCS } from '../data/npcs.js';
import { CALENDAR } from '../data/calendar.js';
import { opensAt } from '../data/slots.js';
import { activeClub, addStanding, isGreekMember, standingIn } from './orgs.js';
import {
  RELATIONSHIP_MIN,
  RELATIONSHIP_MAX,
  HUY_MOVES_OUT_AT,
  STANDING_START,
  STANDING_LOW_MAX,
  STANDING_HIGH_MIN,
  BARK_LOW_MAX,
  BARK_HIGH_MIN,
  LOW_MENTAL_TRIGGER,
  BURNOUT_MENTAL_BELOW,
  SICK_PHYSICAL_BELOW,
  RANDOM_POOL_CHANCE,
} from '../data/rules.js';

// The story's encounters, then club/chapter warnings (standing at 0), then
// the stat-interaction events (burnout, sick), which all work the same way.
// Stat events come last so on a bad morning the story's start-of-day talks
// play before the day is lost.
const ENCOUNTERS = [...STORY_ENCOUNTERS, ...ORG_EVENTS, ...STAT_EVENTS];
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
  // Greek life: which recruitment track you picked ('frat', 'sorority',
  // 'none', or a list of those), whether you've joined, and your hidden
  // impression score during recruitment.
  greekTrack: (state, track) => (Array.isArray(track) ? track : [track]).includes(state.greek.track),
  greekMember: (state, wanted) => isGreekMember(state) === wanted,
  impression: (state, range) => inRange(state.greek.impression, range),
  // { club: [min, max] }: in that club with standing in range.
  standing: (state, ranges) => Object.entries(ranges).every(([org, range]) => {
    const value = standingIn(state, org);
    return value !== null && inRange(value, range);
  }),
};

export function meetsRequires(state, encounter) {
  return Object.entries(encounter.requires ?? {}).every(([key, value]) => REQUIREMENTS[key]?.(state, value) ?? false);
}

// Rules that aren't written as `requires` in the data (each explained where
// it's added).
const IMPLICIT_RULES = [
  // Once Huy has moved out they stop appearing.
  (state, e) => !(e.npc === 'roommate' && state.flags.huyMovedOut),
  // Club leaders only appear once you're in their club. (Their encounters
  // in the data don't list this as a requires.)
  (state, e) => !NPCS[e.npc]?.club || activeClub(state) === NPCS[e.npc].club,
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

// Whether an encounter can play now: not played yet (or, for oncePer:
// 'semester', not yet this semester; `repeatable` ones any time), and every
// condition met.
export function isEligible(state, encounter) {
  const fresh = encounter.repeatable
    ? true
    : encounter.oncePer === 'semester'
      ? state.oncePer[encounter.id] !== CALENDAR[state.dayIndex]?.semester
      : !state.seenEncounters.includes(encounter.id);
  return (
    fresh &&
    meetsRequires(state, encounter) &&
    IMPLICIT_RULES.every((rule) => rule(state, encounter))
  );
}

const todayId = (state) => CALENDAR[state.dayIndex]?.id ?? null;

// Encounters with a `trigger` aren't on the calendar: they open by
// themselves at the start of any day when their condition holds.
const TRIGGERS = {
  // Mental Health below 35 (Poppy's check-in; she also needs to be at >= 3,
  // which the encounter's own requires covers).
  lowMental: (state) => state.stats.mental < LOW_MENTAL_TRIGGER,
  // Stat interactions (data/statEvents.js).
  burnout: (state) => state.stats.mental < BURNOUT_MENTAL_BELOW,
  sick: (state) => state.stats.physical < SICK_PHYSICAL_BELOW,
  // Club or chapter standing at 0 (data/orgEvents.js); each event's own
  // requires names the org and the standing.
  standingZero: () => true,
};

// ---- When encounters happen ----------------------------------------------

// Start-of-day encounters (location: null), decided once when the day
// begins. The reducer stores the result as state.morningQueue, so an
// encounter whose condition only becomes true later in the day doesn't
// suddenly pop up in the evening.
export function morningEncounterIds(state) {
  const day = todayId(state);
  const scheduled = ENCOUNTERS.filter((e) => e.day === day && e.location === null && isEligible(state, e));
  const triggered = ENCOUNTERS.filter((e) => e.trigger && TRIGGERS[e.trigger]?.(state) && isEligible(state, e));
  return [...scheduled, ...triggered].map((e) => e.id);
}

// The next start-of-day encounter still to play. Conditions (and triggers)
// are checked again, since an earlier one in the queue may have changed
// things: if Poppy's check-in lifts Mental Health back over the line, the
// burnout that was queued behind it doesn't happen.
export function nextMorningEncounter(state) {
  const stillOn = (e) => !e.trigger || TRIGGERS[e.trigger]?.(state);
  return state.morningQueue.map((id) => ENCOUNTER_BY_ID[id]).find((e) => e && isEligible(state, e) && stillOn(e)) ?? null;
}

// Today's scheduled encounters at buildings (not the random one).
const scheduledAtBuildings = (state) =>
  ENCOUNTERS.filter((e) => e.day === todayId(state) && e.location !== null && isEligible(state, e));

// Every encounter at a building today, whether or not its time has come:
// the scheduled ones, plus today's random-pool pick if it hasn't played yet.
// Checked live: a choice made this morning can make one appear (e.g.
// picking a recruitment track).
export function todaysEncounters(state) {
  const random = state.randomEncounter ? ENCOUNTER_BY_ID[state.randomEncounter] : null;
  const scheduled = onlyOneAsk(state, scheduledAtBuildings(state));
  return random && isEligible(state, random) ? [...scheduled, random] : scheduled;
}

// Whether an encounter's time has come: one with `time` waits until the
// first of its slots and then stays until the day ends.
export const hasArrived = (state, encounter) => state.slot >= opensAt(encounter.time);

// Encounters waiting at buildings right now (their NPC has a "!").
export const waitingEncounters = (state) => todaysEncounters(state).filter((e) => hasArrived(state, e));

/**
 * Today's talks for the Today list: one entry per NPC who has (or had) an
 * encounter at a building today, { npcId, location, done, later }. `later`
 * means it's still to come (its time slot hasn't arrived: shown greyed out
 * with when). An NPC is done once every one of their talks today is
 * resolved. Start-of-day encounters aren't included (they play by
 * themselves), and neither is an encounter that never became available
 * (e.g. the Valentine's ask that lost).
 */
export function todaysTalks(state) {
  const day = todayId(state);
  if (!day) return [];
  const pending = todaysEncounters(state).filter((e) => e.npc);
  const resolved = ENCOUNTERS.filter(
    (e) =>
      e.npc &&
      e.location !== null &&
      (e.day === day || e.id === state.randomEncounter) &&
      state.seenEncounters.includes(e.id),
  );
  // In data order, so a line keeps its place when it's checked off.
  const all = [...pending, ...resolved].sort((a, b) => ENCOUNTERS.indexOf(a) - ENCOUNTERS.indexOf(b));
  const byNpc = new Map();
  for (const e of all) {
    const isPending = pending.includes(e);
    const later = isPending && !hasArrived(state, e) ? { opens: e.time } : null;
    const entry = byNpc.get(e.npc);
    // A talk that's here now wins over one still to come.
    if (!entry || (isPending && (entry.done || (entry.later && !later)))) {
      byNpc.set(e.npc, { npcId: e.npc, location: e.location, done: !isPending, later });
    }
  }
  return [...byNpc.values()];
}

// ---- Random pool -------------------------------------------------------------

// Random-pool encounters: not on the calendar and not triggered. Each plays
// at most once (isEligible checks seenEncounters).
const RANDOM_POOL = ENCOUNTERS.filter((e) => e.day === null && !e.trigger && e.location !== null);

/**
 * Today's random-pool encounter id, or null. Called as the day begins, with
 * two random numbers in 0..1 passed in (the reducer never rolls dice):
 * `chanceRoll` decides whether one happens at all (RANDOM_POOL_CHANCE, or
 * always on a day with nothing scheduled), `pickRoll` which one. Someone who
 * already has a scheduled talk today isn't picked.
 */
export function rollRandomEncounter(state, chanceRoll, pickRoll) {
  if (chanceRoll === undefined || !CALENDAR[state.dayIndex]) return null;
  const scheduled = [...state.morningQueue.map((id) => ENCOUNTER_BY_ID[id]), ...scheduledAtBuildings(state)];
  if (scheduled.length && chanceRoll >= RANDOM_POOL_CHANCE) return null;
  const busy = new Set(scheduled.map((e) => e?.npc));
  const pool = RANDOM_POOL.filter((e) => !busy.has(e.npc) && isEligible(state, e));
  return pool.length ? pool[Math.floor(pickRoll * pool.length)].id : null;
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

  // Clubs: join one (standing starts in the middle).
  if (choice.joinClub) next.club = { id: choice.joinClub, standing: STANDING_START };

  // Greek life: pick a recruitment track, build an impression during rush,
  // accept a bid (standing starts in the middle).
  if (choice.setGreekTrack) next.greek = { ...next.greek, track: choice.setGreekTrack };
  if (choice.impression) next.greek = { ...next.greek, impression: next.greek.impression + choice.impression };
  if (choice.joinGreek) next.greek = { ...next.greek, member: true, standing: STANDING_START };

  // Standing changes in a club or the chapter (only while you're in it),
  // clamped to 0..10.
  for (const [org, delta] of Object.entries(choice.standing ?? {})) next = addStanding(next, org, delta);

  // Let go after standing hit 0 twice (data/orgEvents.js).
  if (choice.leaveClub && next.club) next.club = { ...next.club, removed: true };
  if (choice.leaveGreek) next.greek = { ...next.greek, member: false, removed: true };

  if (choice.unlock && !next.unlocked.includes(choice.unlock)) next.unlocked = [...next.unlocked, choice.unlock];
  if (choice.setFlag) next.flags = { ...next.flags, [choice.setFlag]: true };

  if (encounter) {
    next = AFTER_CHOICE_RULES[encounter.id]?.(next, choice) ?? next;
    if (encounter.oncePer === 'semester') {
      next.oncePer = { ...next.oncePer, [encounter.id]: CALENDAR[next.dayIndex]?.semester };
    } else if (!encounter.repeatable) {
      next.seenEncounters = [...next.seenEncounters, encounter.id];
    }
    next.morningQueue = next.morningQueue.filter((id) => id !== encounter.id);
  }
  return next;
}

// ---- Portrait expression ---------------------------------------------------

// Club leaders and bigs are measured by your standing in their org; everyone
// else by their relationship score.
const orgOf = (npcId) => NPCS[npcId]?.club ?? (NPCS[npcId]?.greek ? 'greek' : null);

// Leaders and bigs: happy at standing >= 7, upset at <= 3, else neutral.
function standingExpression(state, org) {
  const value = standingIn(state, org);
  if (value === null) return 'neutral';
  if (value >= STANDING_HIGH_MIN) return 'happy';
  if (value <= STANDING_LOW_MAX) return 'upset';
  return 'neutral';
}

// While the line is up: neutral, or a leader's/big's standing expression.
export function expressionBefore(encounter, state) {
  const org = orgOf(encounter.npc);
  return org ? standingExpression(state, org) : 'neutral';
}

// After a choice: happy if it raised the relationship (or standing), upset
// if it lowered it; otherwise as before.
export function expressionAfter(encounter, choice, state) {
  const org = orgOf(encounter.npc);
  const delta = org ? (choice.standing?.[org] ?? 0) : (choice.relationship?.[encounter.npc] ?? 0);
  if (delta > 0) return 'happy';
  if (delta < 0) return 'upset';
  return expressionBefore(encounter, state);
}

// ---- On the map --------------------------------------------------------------

// Encounters whose NPC doesn't wait outside: they play when the player
// enters the building (the building gets the "!" instead). Huy is never
// outside on the day they ask for a room change.
const STAYS_INSIDE = new Set(['huy-room-change']);
export const npcWaitsOutside = (encounter) => Boolean(encounter.npc) && !STAYS_INSIDE.has(encounter.id);

// Which NPCs can be around today at all (for the one or two who idle near
// home): the core cast, your club's leader, and your big once you've joined.
export function npcsAround(state) {
  return Object.entries(NPCS)
    .filter(([id, npc]) => {
      if (id === 'roommate' && state.flags.huyMovedOut) return false;
      if (npc.club) return activeClub(state) === npc.club;
      if (npc.greek) return isGreekMember(state) && state.greek.track === npc.greek;
      return true;
    })
    .map(([id]) => id);
}

// Bark tier: by relationship (low <= -4, neutral -3..3, high >= 4), 'dating'
// for your partner; leaders and bigs by standing (low <= 3, high >= 7).
export function barkTier(state, npcId) {
  const npc = NPCS[npcId];
  if (state.romance === npcId && npc.barks.dating) return 'dating';
  const org = orgOf(npcId);
  return scoreTier(org, org ? (standingIn(state, org) ?? STANDING_START) : (state.relationships[npcId] ?? 0));
}

// 'low' | 'neutral' | 'high' for a relationship score, or for a standing
// when `org` is set.
function scoreTier(org, value) {
  const [lowMax, highMin] = org ? [STANDING_LOW_MAX, STANDING_HIGH_MIN] : [BARK_LOW_MAX, BARK_HIGH_MIN];
  return value <= lowMax ? 'low' : value >= highMin ? 'high' : 'neutral';
}

// Standing for the ending screen: a member's standing, also kept after
// being let go (it's 0 then).
function epilogueStanding(state, org) {
  if (org === 'greek') return state.greek.member || state.greek.removed ? state.greek.standing : STANDING_START;
  return state.club?.standing ?? STANDING_START;
}

// A random line from the NPC's current tier, avoiding `last` (the line they
// said last time) when there's another to pick. `random` is 0..1, passed in.
export function pickBark(state, npcId, last, random) {
  const lines = NPCS[npcId].barks[barkTier(state, npcId)] ?? [];
  const options = lines.length > 1 ? lines.filter((l) => l !== last) : lines;
  return options[Math.floor(random * options.length)] ?? '…';
}

// Epilogue keys that come from a story flag (key in npcs.js -> flag name).
const EPILOGUE_FLAGS = {
  roomTogether: 'roomTogether',
  movedOut: 'huyMovedOut',
  raRec: 'raRec',
  profRec: 'profRec',
  declinedBid: 'declinedBid',
  noBid: 'noBid',
};
const DECLINED_FLAG = { luke: 'lukeDeclined', poppy: 'poppyDeclined' };

// Whether an NPC belongs on the ending screen: club leaders only for the club
// you joined (even if you were let go), bigs only for the track you rushed
// (with no bid, their noBid line).
function inEpilogue(state, npcId) {
  const npc = NPCS[npcId];
  if (npc.club) return state.club?.id === npc.club;
  if (npc.greek) return state.greek?.track === npc.greek;
  return true;
}

/**
 * The NPC's line for the ending screen, or null if they don't get one. Picks
 * the first key that applies (CLAUDE.md "Epilogues"): a matching flag, then
 * dating, then declined, then the tier (relationship, or standing for leaders
 * and bigs, with the bark thresholds). `expression` is the portrait frame:
 * happy at or above the starting score, upset below it (and if Huy moved out).
 */
export function epilogueFor(state, npcId) {
  const npc = NPCS[npcId];
  if (!npc?.epilogue || !inEpilogue(state, npcId)) return null;
  const lines = npc.epilogue;
  const org = orgOf(npcId);
  const key =
    Object.keys(EPILOGUE_FLAGS).find((k) => lines[k] && state.flags[EPILOGUE_FLAGS[k]]) ??
    // Rushed but never joined or declined (e.g. skipped Bid Day): no bid.
    (npc.greek && !state.greek.member && !state.greek.removed && lines.noBid ? 'noBid' : null) ??
    (lines.dating && state.romance === npcId ? 'dating' : null) ??
    (lines.declined && state.flags[DECLINED_FLAG[npcId]] ? 'declined' : null) ??
    scoreTier(org, org ? epilogueStanding(state, org) : (state.relationships[npcId] ?? 0));
  const score = org ? epilogueStanding(state, org) : (state.relationships[npcId] ?? 0);
  const happy = key !== 'movedOut' && score >= (org ? STANDING_START : 0);
  return { npcId, key, text: lines[key] ?? `[TODO: ${npcId} epilogue "${key}"]`, expression: happy ? 'happy' : 'upset' };
}

export const epilogues = (state) => Object.keys(NPCS).map((id) => epilogueFor(state, id)).filter(Boolean);
