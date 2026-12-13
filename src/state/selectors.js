import { STAT_WARN_BELOW, STAT_LOW_BELOW } from '../data/stats.js';
import { LOCATIONS } from '../data/locations.js';
import { CALENDAR } from '../data/calendar.js';
import { BUILDINGS } from '../data/mapLayout.js';
import {
  ENDING_BURNOUT_AT,
  ENDING_EVERYTHING_ENERGY_BELOW,
  ENDING_DEANS_SMARTS,
  ENDING_BALANCED_MIN,
  ENDING_LEGEND_MENTAL,
  ENDING_LEGEND_SMARTS_BELOW,
} from '../data/rules.js';
import {
  DAY_END_HOUR,
  EARLIEST_BEDTIME,
  SLEEP_ENERGY_BASE,
  SLEEP_ENERGY_LOST_PER_HOUR,
  NIGHTLY_DRAIN,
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

// Why an action can't be taken right now, or null if it can.
export function actionBlocker(state, action) {
  if (!isActionVisible(state, action)) return 'Not available';
  if (state.actionsLeft <= 0) return 'No actions left today';
  if (state.hour + action.hours > DAY_END_HOUR) return 'Not enough time left today';
  return null;
}

// Whether an action is offered at all (some are unlocked by story choices).
export function isActionVisible(state, action) {
  const req = action.requires;
  if (!req) return true;
  if (req.unlocked && !state.unlocked.includes(req.unlocked)) return false;
  if (req.notFlag && state.flags[req.notFlag]) return false;
  return true;
}

// The actions at a location, each with { available, reason } attached.
export function locationActions(state, locationId) {
  return (LOCATIONS[locationId]?.actions ?? []).filter((a) => isActionVisible(state, a)).map((action) => {
    const reason = actionBlocker(state, action);
    return { ...action, available: reason === null, reason };
  });
}

// The day is over once all actions are used, or when nothing anywhere the
// player can go still fits before midnight.
export function isDayOver(state) {
  if (state.actionsLeft <= 0) return true;
  return !BUILDINGS.filter((b) => isBuildingInteractive(state, b)).some((b) =>
    locationActions(state, b.location).some((a) => a.available),
  );
}

// What tonight's sleep will do: bedtime (in hours, 22 to 24) and the stat
// changes. Later bedtimes restore less Energy, and every stat pays a small
// nightly drain. Shown to the player before they sleep, then applied by
// END_DAY, so preview and result can never disagree.
export function sleepOutcome(state) {
  const bedtime = Math.max(state.hour, EARLIEST_BEDTIME);
  const restored = SLEEP_ENERGY_BASE - (bedtime - EARLIEST_BEDTIME) * SLEEP_ENERGY_LOST_PER_HOUR;
  return {
    bedtime,
    effects: {
      smarts: -NIGHTLY_DRAIN,
      energy: Math.round(restored) - NIGHTLY_DRAIN,
      mental: -NIGHTLY_DRAIN,
      physical: -NIGHTLY_DRAIN,
    },
  };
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
  if (state.club && state.greek?.member && energy < ENDING_EVERYTHING_ENERGY_BELOW) return 'joined-everything';
  if (smarts >= ENDING_DEANS_SMARTS) return 'deans-list';
  if (Math.min(...all) >= ENDING_BALANCED_MIN) return 'balanced';
  if (mental >= ENDING_LEGEND_MENTAL && smarts < ENDING_LEGEND_SMARTS_BELOW) return 'social-legend';
  return smarts >= mental ? 'deans-list' : 'social-legend';
}
