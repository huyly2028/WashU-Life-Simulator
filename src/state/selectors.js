import { STAT_WARN_BELOW, STAT_LOW_BELOW } from '../data/stats.js';

// 'good' | 'warn' | 'low' — drives the stat bar color.
export function statLevel(value) {
  if (value < STAT_LOW_BELOW) return 'low';
  if (value < STAT_WARN_BELOW) return 'warn';
  return 'good';
}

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
