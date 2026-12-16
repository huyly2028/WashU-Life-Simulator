// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { STATS, STAT_WARN_BELOW, STAT_LOW_BELOW } from '../data/stats.js';

const STAT_NAMES = Object.fromEntries(STATS.map((s) => [s.id, s.label]));
import { LOCATIONS } from '../data/locations.js';
import { CALENDAR } from '../data/calendar.js';
import { DAY_SPECIALS } from '../data/endings.js';
import { todaysTalks } from './story.js';
import { activeClub, isGreekMember, obligationsToday, orgActionsAt } from './orgs.js';
import {
  GPA_SMARTS_WEIGHT,
  GPA_FINAL_WEIGHT,
  GPA_BASE,
  GPA_SPAN,
  PROF_GPA_BONUS_AT,
  PROF_GPA_PENALTY_AT,
  PROF_GPA_DELTA,
  ENDING_BURNOUT_AT,
  ENDING_EVERYTHING_ENERGY_BELOW,
  ENDING_DEANS_SMARTS,
  ENDING_BALANCED_MIN,
  ENDING_LEGEND_MENTAL,
  ENDING_LEGEND_SMARTS_BELOW,
} from '../data/rules.js';
import { SLOTS, fitsSlot, opensAt } from '../data/slots.js';
import {
  ACTIONS_PER_DAY,
  SLEEP_ENERGY,
  NIGHTLY_DRAIN,
  TIRED_ENERGY_BELOW,
  WET_EXTRA_ENERGY,
  WET_BENEFIT_FACTOR,
  WARM_OUTDOOR_MENTAL,
  HIGH_STAT_AT,
  HIGH_STAT_GAIN,
} from '../data/rules.js';

// 'good' | 'warn' | 'low' — drives the stat bar color.
export function statLevel(value) {
  if (value < STAT_LOW_BELOW) return 'low';
  if (value < STAT_WARN_BELOW) return 'warn';
  return 'good';
}

// Today's calendar entry, or null once the year is over.
export const currentDay = (state) => CALENDAR[state.dayIndex] ?? null;

// Whether a map building can be hovered and clicked. Buildings with an
// `interactiveWhen` condition (the Chapter House) are drawn from the start
// but act like scenery until the condition is true.
const BUILDING_CONDITIONS = {
  greekMember: (state) => Boolean(state.greek?.member), // set by accepting a bid (joinGreek)
};

export function isBuildingInteractive(state, building) {
  const condition = building.interactiveWhen;
  return !condition || Boolean(BUILDING_CONDITIONS[condition]?.(state));
}

// Every action offered at a location right now: its own (data/locations.js)
// plus club and chapter ones for members (state/orgs.js). Today's required
// event comes first so it can't be missed.
export function actionsAt(state, locationId) {
  const own = (LOCATIONS[locationId]?.actions ?? []).filter((a) => isActionVisible(state, a));
  const org = orgActionsAt(state, locationId);
  return [...org.filter((a) => a.obligation), ...own, ...org.filter((a) => !a.obligation)];
}

// Why an action can't be taken right now, or null if it can.
export function actionBlocker(state, action) {
  if (!isActionVisible(state, action)) return 'Not available';
  if (action.obligation && state.attended.includes(action.id)) return 'Done for today';
  if (state.slot >= ACTIONS_PER_DAY) return 'No time left today';
  return null;
}

// Whether an action is offered at all right now: some only in certain time
// slots (`time`), some unlocked by story choices.
export function isActionVisible(state, action) {
  if (!fitsSlot(action.time, state.slot)) return false;
  const req = action.requires;
  if (!req) return true;
  if (req.unlocked && !state.unlocked.includes(req.unlocked)) return false;
  if (req.notFlag && state.flags[req.notFlag]) return false;
  return true;
}

// Stats an effect would raise that are already high (rules.js HIGH_STAT_AT).
const highStats = (stats, effects) =>
  Object.keys(effects).filter((stat) => effects[stat] > 0 && stats[stat] >= HIGH_STAT_AT);

/**
 * Diminishing returns on any set of stat changes: a gain to a stat that's
 * already high is cut to HIGH_STAT_GAIN of it (rounded up); costs are
 * unchanged. Used for actions, encounter and event choices, specials and
 * sleep, so stats don't sit at 100. The dialogue shows these numbers.
 */
export function diminish(stats, effects = {}) {
  const out = { ...effects };
  for (const stat of highStats(stats, effects)) out[stat] = Math.ceil(out[stat] * HIGH_STAT_GAIN);
  return out;
}

/**
 * What an action at `locationId` will actually do right now: its listed
 * effects adjusted by the stat interactions and today's real weather
 * (api/weather.js describeWeather; not game state, so it's passed in).
 * Returns { effects, notes }, where notes say why the numbers changed. The
 * location panel previews exactly this and DO_ACTION applies exactly this,
 * so the preview never lies.
 */
export function actionEffects(state, action, weather, locationId = state.location) {
  const effects = { ...action.effects };
  const notes = [];
  if (LOCATIONS[locationId]?.outdoor) {
    if (weather?.rain || weather?.snow) {
      // Wet outside: every gain shrinks, and it's more tiring.
      for (const [stat, v] of Object.entries(effects)) {
        if (v > 0) effects[stat] = Math.round(v * WET_BENEFIT_FACTOR);
      }
      effects.energy = (effects.energy ?? 0) - WET_EXTRA_ENERGY;
      notes.push(weather.snow ? 'Snow: less benefit, more tiring' : 'Rain: less benefit, more tiring');
    } else if (weather?.warmClear) {
      effects.mental = (effects.mental ?? 0) + WARM_OUTDOOR_MENTAL;
      notes.push('Warm and clear: bonus Mental Health');
    }
  }
  // Too tired to focus: studying gives half the Smarts (rounded down).
  if (action.study && effects.smarts > 0 && state.stats.energy < TIRED_ENERGY_BELOW) {
    effects.smarts = Math.floor(effects.smarts / 2);
    notes.push('Too tired to focus: half Smarts');
  }
  // Diminishing returns: smaller gains to a stat that's already high.
  const high = highStats(state.stats, effects);
  if (high.length) notes.push(`Already high: smaller ${high.map((s) => STAT_NAMES[s]).join(' and ')} gain`);
  return { effects: diminish(state.stats, effects), notes };
}

// The actions at a location, each with { available, reason } attached and
// `effects` adjusted for right now and today's `weather` (`notes` say how).
export function locationActions(state, locationId, weather) {
  return actionsAt(state, locationId).map((action) => {
    const reason = actionBlocker(state, action);
    return { ...action, ...actionEffects(state, action, weather, locationId), available: reason === null, reason };
  });
}

// 'morning' | 'afternoon' | 'evening' right now ('evening' once the day is
// over, for the map's lighting).
export const currentSlot = (state) => SLOTS[Math.min(state.slot, SLOTS.length - 1)];

// The day is over once all three time slots are used.
export const isDayOver = (state) => state.slot >= ACTIONS_PER_DAY;

/**
 * What tonight's sleep will do: the kind of night and the stat changes.
 * A late night (the day's last action was late) restores less Energy, an
 * early night (ending with slots left) a little more; every stat pays a
 * small nightly drain. Shown to the player before they sleep, then applied
 * by END_DAY, so preview and result can never disagree.
 *   { night: 'early' | 'normal' | 'late', effects }
 */
export function sleepOutcome(state) {
  const night = state.lateNight ? 'late' : state.slot < ACTIONS_PER_DAY ? 'early' : 'normal';
  // Already well rested: sleep tops you up by less.
  const restored = diminish(state.stats, { energy: SLEEP_ENERGY[night] }).energy;
  return {
    night,
    effects: {
      smarts: -NIGHTLY_DRAIN.smarts,
      energy: restored - NIGHTLY_DRAIN.energy,
      mental: -NIGHTLY_DRAIN.mental,
      physical: -NIGHTLY_DRAIN.physical,
    },
  };
}

// ---- Today list -------------------------------------------------------------

// ---- Today-only specials ------------------------------------------------------
// One per calendar day (data/endings.js DAY_SPECIALS): a one-time event at a
// location, done like an action (one time slot, late if `late`), then played
// as a scene in the dialogue modal. state.specialDone marks it done today.

const SPECIAL_BY_DAY = Object.fromEntries(DAY_SPECIALS.map((sp) => [sp.day, sp]));

// Today's special: { day, location, label, line, choices, icon, time?, late? }.
export const todaysSpecial = (state) => SPECIAL_BY_DAY[CALENDAR[state.dayIndex]?.id] ?? null;

/**
 * Where today's special stands: 'open' (can be done now), 'later' (its
 * time hasn't come yet), 'done', 'missed' (its time passed, or the day
 * ended), or null if there's none today.
 */
export function specialStatus(state) {
  const special = todaysSpecial(state);
  if (!special) return null;
  if (state.specialDone) return 'done';
  if (state.slot >= ACTIONS_PER_DAY) return 'missed';
  if (fitsSlot(special.time, state.slot)) return 'open';
  return state.slot < opensAt(special.time) ? 'later' : 'missed';
}

// The special for a location's panel, with { status }, or null if it isn't
// there or isn't on offer (done or missed).
export function specialAt(state, locationId) {
  const special = todaysSpecial(state);
  const status = specialStatus(state);
  return special?.location === locationId && (status === 'open' || status === 'later') ? { ...special, status } : null;
}

// Club and chapter events required today (state/orgs.js), as Today items.
const todaysObligations = (state) =>
  obligationsToday(state).map((o) => ({ key: o.action.id, label: o.action.label, location: o.location, done: o.done }));

/**
 * The Today panel, derived entirely from game state (only specialDone is
 * stored). Items in order: people who want to talk (one per NPC with a "!"
 * today, or one later today), required obligations, then today's special.
 * Each item:
 *   { key, kind: 'person' | 'obligation' | 'special', location, done,
 *     npcId and later (person), label (obligation, special),
 *     time and missed (special) }
 * Plus `remaining` (unfinished items that can still be done) and `allDone`
 * (everything done; a missed special counts as finished).
 */
export function selectTodayList(state) {
  const people = todaysTalks(state).map((t) => ({ key: `person:${t.npcId}`, kind: 'person', ...t }));
  const obligations = todaysObligations(state).map((o) => ({ ...o, key: `obligation:${o.key}`, kind: 'obligation' }));
  const special = todaysSpecial(state);
  const status = specialStatus(state);
  const items = [
    ...people,
    ...obligations,
    ...(special
      ? [{
          key: 'special',
          kind: 'special',
          location: special.location,
          label: special.label,
          time: special.time ?? null,
          done: status === 'done',
          missed: status === 'missed',
        }]
      : []),
  ];
  const remaining = items.filter((i) => !i.done && !i.missed).length;
  return { items, remaining, allDone: items.length > 0 && items.every((i) => i.done || i.missed) };
}

/**
 * Which ending (an id in data/endings.js) the final state earns. Checked in
 * order, first match wins; thresholds live in data/rules.js. If nothing fits
 * cleanly, the stronger of Smarts and Mental Health decides between Dean's
 * List and Social Legend.
 */
export function endingId(state) {
  const { smarts, energy, mental, physical } = state.stats;
  const all = [smarts, energy, mental, physical];
  if (Math.min(...all) <= ENDING_BURNOUT_AT) return 'burnout';
  if (activeClub(state) && isGreekMember(state) && energy < ENDING_EVERYTHING_ENERGY_BELOW) return 'joined-everything';
  if (Math.min(...all) >= ENDING_BALANCED_MIN) return 'balanced';
  if (smarts >= ENDING_DEANS_SMARTS) return 'deans-list';
  if (mental >= ENDING_LEGEND_MENTAL && smarts < ENDING_LEGEND_SMARTS_BELOW) return 'social-legend';
  return smarts >= mental ? 'deans-list' : 'social-legend';
}

// ---- Grades -------------------------------------------------------------------

// Whether today is the last calendar day of its semester.
export const isSemesterEnd = (state) => {
  const day = CALENDAR[state.dayIndex];
  return Boolean(day) && CALENDAR[state.dayIndex + 1]?.semester !== day.semester;
};

/**
 * A semester's GPA and what went into it (numbers in rules.js):
 *   { gpa, avgSmarts, finalShare, profDelta }
 * Average Smarts comes from state.smartsLog (end-of-day Smarts for each day
 * of the semester so far; today's current Smarts if there's none yet). The
 * final counts as its share of right answers; if it was never taken, Smarts
 * stands in for it.
 */
export function semesterGpa(state, semester) {
  const log = state.smartsLog?.[semester] ?? [];
  const avgSmarts = log.length ? log.reduce((a, b) => a + b, 0) / log.length : state.stats.smarts;
  const final = state.finals?.[semester];
  const finalShare = final ? final.correct / final.total : avgSmarts / 100;
  const prof = state.relationships.professor ?? 0;
  const profDelta = prof >= PROF_GPA_BONUS_AT ? PROF_GPA_DELTA : prof <= PROF_GPA_PENALTY_AT ? -PROF_GPA_DELTA : 0;
  const raw = GPA_BASE + GPA_SPAN * (GPA_SMARTS_WEIGHT * (avgSmarts / 100) + GPA_FINAL_WEIGHT * finalShare) + profDelta;
  return {
    gpa: Math.round(Math.min(4, Math.max(0, raw)) * 100) / 100,
    avgSmarts: Math.round(avgSmarts),
    finalShare,
    profDelta,
  };
}

/**
 * The report card for the semester that ends today, built at bedtime on its
 * last day and stored in state.semesters (so it survives a reload):
 *   { semester, gpa, avgSmarts, profDelta, final, stats, club, greek }
 */
export function buildReport(state) {
  const semester = CALENDAR[state.dayIndex].semester;
  const { gpa, avgSmarts, profDelta } = semesterGpa(state, semester);
  return {
    semester,
    gpa,
    avgSmarts,
    profDelta,
    final: state.finals?.[semester] ?? null,
    stats: { ...state.stats },
    club: state.club ? { ...state.club } : null,
    greek: state.greek.member || state.greek.removed ? { standing: state.greek.standing, removed: Boolean(state.greek.removed) } : null,
  };
}
