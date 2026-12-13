import { STATS, STAT_MIN, STAT_MAX, STAT_START } from '../data/stats.js';
import { DAY_START_HOUR, ACTIONS_PER_DAY } from '../data/rules.js';
import { LOCATIONS } from '../data/locations.js';
import { actionBlocker, sleepOutcome } from './selectors.js';

export const clampStat = (value) => Math.min(STAT_MAX, Math.max(STAT_MIN, value));

/**
 * Builds a fresh game. A function (not a constant) so "Play Again" can
 * call it and never share nested objects with a previous run.
 */
export function createInitialState() {
  return {
    stats: Object.fromEntries(STATS.map((s) => [s.id, STAT_START])),
    dayIndex: 0, // index into CALENDAR (data/calendar.js)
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

    // Take one of the actions offered where the player is standing. It uses
    // one of the day's actions, advances the clock, and applies its effects.
    // Invalid requests (wrong place, no time, none left) change nothing.
    case 'DO_ACTION': {
      const chosen = LOCATIONS[state.location]?.actions.find((a) => a.id === action.actionId);
      if (!chosen || actionBlocker(state, chosen)) return state;
      return {
        ...state,
        stats: applyEffects(state.stats, chosen.effects),
        hour: state.hour + chosen.hours,
        actionsLeft: state.actionsLeft - 1,
      };
    }

    // Go to bed: apply sleep and the nightly drain, then wake up in your room
    // at 8 AM on the next calendar day with a fresh set of actions.
    case 'END_DAY':
      return {
        ...state,
        stats: applyEffects(state.stats, sleepOutcome(state).effects),
        dayIndex: state.dayIndex + 1,
        hour: DAY_START_HOUR,
        actionsLeft: ACTIONS_PER_DAY,
        location: 'room',
      };

    case 'APPLY_EFFECTS':
      return { ...state, stats: applyEffects(state.stats, action.effects) };

    case 'RESET':
      return createInitialState();

    default:
      return state;
  }
}
