import { STAT_WARN_BELOW, STAT_LOW_BELOW } from '../data/stats.js';
import { LOCATIONS } from '../data/locations.js';
import { CALENDAR } from '../data/calendar.js';
import { DAY_END_HOUR } from '../data/rules.js';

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
  greekMember: (state) => Boolean(state.greek?.member), // set in Phase 4
};

export function isBuildingInteractive(state, building) {
  const condition = building.interactiveWhen;
  return !condition || Boolean(BUILDING_CONDITIONS[condition]?.(state));
}

// Why an action can't be taken right now, or null if it can.
export function actionBlocker(state, action) {
  if (state.actionsLeft <= 0) return 'No actions left today';
  if (state.hour + action.hours > DAY_END_HOUR) return 'Not enough time left today';
  return null;
}

// The actions at a location, each with { available, reason } attached.
export function locationActions(state, locationId) {
  return (LOCATIONS[locationId]?.actions ?? []).map((action) => {
    const reason = actionBlocker(state, action);
    return { ...action, available: reason === null, reason };
  });
}
