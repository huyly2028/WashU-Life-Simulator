import { STATS, STAT_MIN, STAT_MAX, STAT_START } from '../data/stats.js';

export const DAY_START_HOUR = 8; // 8:00 AM
export const ACTIONS_PER_DAY = 3;

export const clampStat = (value) => Math.min(STAT_MAX, Math.max(STAT_MIN, value));

/**
 * Builds a fresh game. A function (not a constant) so "Play Again" can
 * call it and never share nested objects with a previous run.
 */
export function createInitialState() {
  return {
    stats: Object.fromEntries(STATS.map((s) => [s.id, STAT_START])),
    dayIndex: 0, // index into the calendar (Phase 3)
    hour: DAY_START_HOUR, // fractional hours, 8 = 8:00 AM, 24 = midnight
    actionsLeft: ACTIONS_PER_DAY,
    location: 'room', // where the player token stands
  };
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

    case 'APPLY_EFFECTS':
      return { ...state, stats: applyEffects(state.stats, action.effects) };

    case 'RESET':
      return createInitialState();

    default:
      return state;
  }
}
