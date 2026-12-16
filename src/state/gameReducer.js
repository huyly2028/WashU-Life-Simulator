// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { STATS, STAT_MIN, STAT_MAX, STAT_START } from '../data/stats.js';
import { ACTIONS_PER_DAY, ROMANCE_SPRING_MENTAL, STANDING_START, OBLIGATION_SKIP_STANDING } from '../data/rules.js';
import { CALENDAR } from '../data/calendar.js';
import {
  actionBlocker,
  actionEffects,
  actionsAt,
  buildReport,
  diminish,
  isSemesterEnd,
  sleepOutcome,
  specialStatus,
  todaysSpecial,
} from './selectors.js';
import { addStanding, obligationsToday, orgOfAction, perksToday } from './orgs.js';
import { EVENT_BY_ID, canFireEvent } from './events.js';
import {
  ENCOUNTER_BY_ID,
  applyChoiceToStory,
  initialRelationships,
  isEligible,
  morningEncounterIds,
  rollRandomEncounter,
} from './story.js';

export const clampStat = (value) => Math.min(STAT_MAX, Math.max(STAT_MIN, value));

/**
 * Builds a fresh game. A function (not a constant) so "Play Again" can
 * call it and never share nested objects with a previous run.
 */
export function createInitialState() {
  const state = {
    stats: Object.fromEntries(STATS.map((s) => [s.id, STAT_START])),
    dayIndex: 0, // index into CALENDAR (data/calendar.js)
    // Time slots used today (rules.js SLOTS): 0 Morning, 1 Afternoon,
    // 2 Evening, 3 = the day is over. Every action takes one.
    slot: 0,
    lateNight: false, // the day's last action was a late one (less sleep tonight)
    location: 'room', // the last building the player entered

    // Story (see state/story.js)
    relationships: initialRelationships(), // npc id -> -10..10
    seenEncounters: [], // encounter ids already played (each plays once)
    unlocked: [], // action ids unlocked by choices (unlock), e.g. 'studyWithHuy'
    romance: null, // npc id of who you're dating (set once, on Valentine's)
    raisedAt: {}, // npc id -> choiceCount when their score last went up
    choiceCount: 0, // encounter choices made so far (a clock for raisedAt)
    club: null, // { id, standing 0..10, removed? } once you join one at the Club Fair (state/orgs.js)
    // Greek life (spring): rush track ('frat' | 'sorority' | 'none'), hidden
    // impression during recruitment, membership after accepting a bid, and
    // chapter standing 0..10 once a member.
    greek: { track: null, impression: 0, member: false, standing: STANDING_START },
    flags: {}, // story flags set by choices (setFlag), e.g. { huyMovedOut: true }
    morningQueue: [], // today's start-of-day encounter ids, in order
    randomEncounter: null, // today's random-pool encounter id (or null)
    specialDone: false, // today's Today-only special (DAY_SPECIALS) is done; reset each morning
    attended: [], // ids of today's required club/chapter events attended; reset each morning
    oncePer: {}, // encounter id -> semester it last played (oncePer: 'semester')
    // Final exam scores by semester: { correct, total, skipped } once taken.
    finals: { fall: null, spring: null },
    // End-of-day Smarts for every day of each semester (for the GPA).
    smartsLog: { fall: [], spring: [] },
    semesters: [], // report cards, one per finished semester (selectors.buildReport)
    reportPending: null, // 'fall' | 'spring' while that report card is waiting to be read
    firedEvents: [], // surprise event ids that have happened (each fires once)
    eventDay: -1, // dayIndex of the last surprise event (max one per day)
  };
  return startDay(state);
}

// Things decided once as a day begins. `rolls` are random numbers in 0..1
// from the caller ({ randomChance, randomPick }) for the random-pool
// encounter; without them there's none today.
export function startDay(state, rolls = {}) {
  let next = state;
  // Dating someone: a small Mental Health boost every spring morning.
  if (next.romance && CALENDAR[next.dayIndex]?.semester === 'spring') {
    next = { ...next, stats: applyEffects(next.stats, { mental: ROMANCE_SPRING_MENTAL }) };
  }
  // High standing in a club or the chapter: its small daily perk.
  for (const perk of perksToday(next)) next = { ...next, stats: applyEffects(next.stats, perk.effects) };
  next = { ...next, morningQueue: morningEncounterIds(next), specialDone: false, attended: [] };
  return { ...next, randomEncounter: rollRandomEncounter(next, rolls.randomChance, rolls.randomPick) };
}

/**
 * Adds a set of stat deltas, e.g. { smarts: +10, energy: -8 }, clamping
 * every result to 0..100. Unknown keys are ignored.
 */
function applyEffects(stats, effects = {}) {
  const next = { ...stats };
  for (const [key, delta] of Object.entries(effects)) {
    if (key in next) next[key] = clampStat(next[key] + delta);
  }
  return next;
}

/**
 * Pure reducer: no randomness, no fetches, no timers. Anything random
 * is decided by the caller and passed in on the action payload.
 */
export function gameReducer(state, action) {
  switch (action.type) {
    // The player arrived at a building. Walking costs no game time.
    case 'TRAVEL':
      return { ...state, location: action.location };

    // Take one of the actions offered where the player is standing. It uses
    // one of the day's three time slots and applies its effects
    // (adjusted for action.weather, today's real weather, passed in).
    // Club and chapter actions also raise standing; a required one is marked
    // as attended. Invalid requests (wrong place, no time, none left) change
    // nothing.
    case 'DO_ACTION': {
      const chosen = actionsAt(state, state.location).find((a) => a.id === action.actionId);
      if (!chosen || actionBlocker(state, chosen)) return state;
      const next = {
        ...state,
        stats: applyEffects(state.stats, actionEffects(state, chosen, action.weather).effects),
        slot: state.slot + 1,
        lateNight: Boolean(chosen.late),
        attended: chosen.obligation ? [...state.attended, chosen.id] : state.attended,
      };
      const org = orgOfAction(chosen);
      return org ? addStanding(next, org, chosen.standing ?? 0) : next;
    }

    // Go to bed: apply sleep and the nightly drain, then wake up in your room
    // on the next calendar day, in the Morning.
    // action.rolls: random numbers for tomorrow's random-pool encounter.
    // Required club or chapter events skipped today cost standing first.
    // Today's Smarts goes into the semester's log, and on a semester's last
    // day its report card is built (shown before the next day starts).
    case 'END_DAY': {
      let next = state;
      for (const o of obligationsToday(state)) {
        if (!o.done) next = addStanding(next, o.org, -OBLIGATION_SKIP_STANDING);
      }
      const semester = CALENDAR[next.dayIndex]?.semester;
      if (semester) {
        next = { ...next, smartsLog: { ...next.smartsLog, [semester]: [...next.smartsLog[semester], next.stats.smarts] } };
      }
      if (isSemesterEnd(next)) {
        next = { ...next, semesters: [...next.semesters, buildReport(next)], reportPending: semester };
      }
      return startDay({
        ...next,
        stats: applyEffects(next.stats, sleepOutcome(next).effects),
        dayIndex: next.dayIndex + 1,
        slot: 0,
        lateNight: false,
        location: 'room',
      }, action.rolls);
    }

    // The player picked a response in an encounter. Effects, relationship
    // changes and the rest are applied at once (so reloading can't reroll
    // a choice once saving exists); the modal then shows the reply.
    case 'RESOLVE_ENCOUNTER': {
      const encounter = ENCOUNTER_BY_ID[action.id];
      const choice = encounter?.choices[action.choice];
      if (!choice || !isEligible(state, encounter)) return state;
      // Some choices cost time slots (burnout, getting sick).
      const slot = Math.min(ACTIONS_PER_DAY, state.slot + (choice.costsActions ?? 0));
      return applyChoiceToStory(
        { ...state, stats: applyEffects(state.stats, diminish(state.stats, choice.effects)), slot },
        encounter,
        choice,
      );
    }

    // Today's special (DAY_SPECIALS), done at its location: like an action
    // it takes one time slot (a late night if it's late), and the choice
    // the player made in its scene applies like an encounter's. Once a day.
    // Sent only once the choice is made, so nothing is saved halfway.
    case 'DO_SPECIAL': {
      const special = todaysSpecial(state);
      const choice = special?.choices[action.choice];
      if (!choice || specialStatus(state) !== 'open' || state.location !== special.location) return state;
      const next = applyChoiceToStory({ ...state, stats: applyEffects(state.stats, diminish(state.stats, choice.effects)) }, null, choice);
      return { ...next, slot: state.slot + 1, lateNight: Boolean(special.late), specialDone: true };
    }

    // The player picked a response to a surprise event. Which event fired
    // was rolled outside the reducer (App) and arrives here by id, with the
    // place and time slot of the action that rolled it.
    case 'RESOLVE_EVENT': {
      const event = EVENT_BY_ID[action.id];
      const choice = event?.choices[action.choice];
      if (!choice || !canFireEvent(state, event, action.location, action.weather, action.slot)) return state;
      const next = applyChoiceToStory({ ...state, stats: applyEffects(state.stats, diminish(state.stats, choice.effects)) }, null, choice);
      return { ...next, firedEvents: [...state.firedEvents, event.id], eventDay: state.dayIndex };
    }

    // The final exam on a finals day (calendar `exam`): the quiz's score
    // (or the auto-resolved one, if skipped) feeds this semester's GPA. It
    // takes one time slot (the morning). Only once.
    case 'FINISH_FINAL': {
      const day = CALENDAR[state.dayIndex];
      if (!day?.exam || state.finals[day.semester]) return state;
      const { correct, total, skipped } = action;
      return {
        ...state,
        finals: { ...state.finals, [day.semester]: { correct, total, skipped: Boolean(skipped) } },
        slot: Math.min(ACTIONS_PER_DAY, state.slot + 1),
        lateNight: false,
      };
    }

    // The player closed the report card.
    case 'DISMISS_REPORT':
      return { ...state, reportPending: null };

    case 'APPLY_EFFECTS':
      return { ...state, stats: applyEffects(state.stats, action.effects) };

    case 'RESET':
      return createInitialState();

    // A saved game (already validated by state/save.js) replaces this one.
    case 'LOAD':
      return action.state;

    default:
      return state;
  }
}
