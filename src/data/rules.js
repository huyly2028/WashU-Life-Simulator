// Tunable numbers for the daily loop. Kept in data (not components) so
// balancing never means hunting through UI code.

export const DAY_START_HOUR = 8; // 8:00 AM
export const DAY_END_HOUR = 24; // midnight: every action must finish by then
export const ACTIONS_PER_DAY = 3;

// Sleep. Bedtime is when your last action ended, but never earlier than
// EARLIEST_BEDTIME (you don't go to bed at 2 PM just because you're done).
// Going to bed later restores less Energy.
export const EARLIEST_BEDTIME = 22; // 10:00 PM
export const SLEEP_ENERGY_BASE = 36; // Energy restored for a 10 PM bedtime
export const SLEEP_ENERGY_LOST_PER_HOUR = 6; // ...minus this per hour later

// Small cost every night to every stat, so idling isn't free.
export const NIGHTLY_DRAIN = 3;

// Hidden relationship score with each NPC.
export const RELATIONSHIP_MIN = -10;
export const RELATIONSHIP_MAX = 10;

// Huy's room change (spring): "try again" only keeps Huy if their score ends
// above this.
export const HUY_MOVES_OUT_AT = -5;

// Dating someone adds this much Mental Health at the start of each spring day.
export const ROMANCE_SPRING_MENTAL = 2;
