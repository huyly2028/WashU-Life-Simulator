// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Surprise events: random moments after an action (data/surpriseEvents.js).
// Which ones can happen is decided here, purely; the roll itself (random
// numbers) happens in App and is passed in, so the reducer stays pure.

import { SURPRISE_EVENTS } from '../data/surpriseEvents.js';
import { CALENDAR } from '../data/calendar.js';
import { fitsSlot } from '../data/slots.js';

export const EVENT_BY_ID = Object.fromEntries(SURPRISE_EVENTS.map((e) => [e.id, e]));

const asList = (v) => (Array.isArray(v) ? v : [v]);

// One checker per `filters` key; all must pass. `note` is a developer note,
// not a condition. Unknown keys count as unmet.
const FILTERS = {
  location: (ctx, value) => asList(value).includes(ctx.location),
  // 'snow' | 'rain' | 'warmClear' | 'freezing', from that day's real weather
  // (api/weather.js describeWeather). Unknown weather matches none.
  weather: (ctx, value) => Boolean(ctx.weather?.[value]),
  semester: (ctx, value) => ctx.semester === value,
  // The time slot of the action that rolled it.
  time: (ctx, value) => fitsSlot(value, ctx.slot),
  note: () => true,
};

// Rules the data only states in a note.
const EXTRA_RULES = {
  // The roommate's parents visit: only while Huy still lives in the room.
  'parents-weekend': (state) => !state.flags.huyMovedOut,
};

// Whether an event can fire now, after an action at `location` taken in
// time slot `slot` (its index), given today's weather (describeWeather
// output, passed in since it isn't game state). Each event fires at most
// once per playthrough, at most one a day.
export function canFireEvent(state, event, location, weather, slot) {
  const day = CALENDAR[state.dayIndex];
  if (!day || state.eventDay === state.dayIndex || state.firedEvents.includes(event.id)) return false;
  const ctx = { location, semester: day.semester, weather, slot };
  const filtersOk = Object.entries(event.filters ?? {}).every(([key, value]) => FILTERS[key]?.(ctx, value) ?? false);
  return filtersOk && (EXTRA_RULES[event.id]?.(state) ?? true);
}

export const eligibleEvents = (state, location, weather, slot) =>
  SURPRISE_EVENTS.filter((e) => canFireEvent(state, e, location, weather, slot));

/**
 * The roll after an action taken at `location` in time slot `slot`:
 * `chanceRoll` and `pickRoll` are random numbers in 0..1. Returns the event
 * to show, or null.
 */
export function rollSurpriseEvent(state, location, weather, slot, chance, chanceRoll, pickRoll) {
  if (chanceRoll >= chance) return null;
  const pool = eligibleEvents(state, location, weather, slot);
  return pool.length ? pool[Math.floor(pickRoll * pool.length)] : null;
}
