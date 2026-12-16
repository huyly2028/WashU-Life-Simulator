// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Tunable numbers for the daily loop. Kept in data (not components) so
// balancing never means hunting through UI code.

import { SLOTS } from './slots.js';

// Every day has three time slots (data/slots.js), and every action takes
// exactly one, so a day is three actions.
export const ACTIONS_PER_DAY = SLOTS.length;

// Sleep: Energy restored overnight, by the kind of night. A late night is
// one whose last action was a late one (late: true: parties, late-night
// food, cramming); an early night is ending the day with slots left.
export const SLEEP_ENERGY = { early: 32, normal: 26, late: 14 };

// Cost every night to every stat, so idling isn't free and nothing stays
// maxed out by itself. College stress builds fastest.
export const NIGHTLY_DRAIN = { smarts: 3, energy: 5, mental: 7, physical: 5 };

// Diminishing returns: any gain (actions, choices, specials, sleep) to a
// stat that's already at or above HIGH_STAT_AT is multiplied by
// HIGH_STAT_GAIN (rounded up), so staying near the top takes focus at the
// expense of the others.
export const HIGH_STAT_AT = 75;
export const HIGH_STAT_GAIN = 0.5;

// Hidden relationship score with each NPC.
export const RELATIONSHIP_MIN = -10;
export const RELATIONSHIP_MAX = 10;

// Huy's room change (spring): "try again" only keeps Huy if their score ends
// above this.
export const HUY_MOVES_OUT_AT = -5;

// Dating someone adds this much Mental Health at the start of each spring day.
export const ROMANCE_SPRING_MENTAL = 2;

// Club (and chapter) standing: 0..10, starting in the middle. Leaders and
// bigs look and talk by tier: low <= 3, neutral 4-6, high >= 7.
export const STANDING_MIN = 0;
export const STANDING_MAX = 10;
export const STANDING_START = 5;
export const STANDING_LOW_MAX = 3;
export const STANDING_HIGH_MIN = 7;
// Skipping a required club or chapter event (obligation day) costs this much
// standing at the end of the day.
export const OBLIGATION_SKIP_STANDING = 2;

// Bark tiers by relationship: low <= -4, neutral -3..3, high >= 4.
export const BARK_LOW_MAX = -4;
export const BARK_HIGH_MIN = 4;

// Stat interactions (state/selectors.js actionEffects, story.js TRIGGERS).
export const TIRED_ENERGY_BELOW = 20; // study actions give half Smarts
export const BURNOUT_MENTAL_BELOW = 25; // burnout event at the start of a day
export const SICK_PHYSICAL_BELOW = 25; // "you got sick" event: the day's actions are lost

// Real weather on outdoor actions (locations with outdoor: true).
export const WET_EXTRA_ENERGY = 4; // rain or snow: this much more Energy...
export const WET_BENEFIT_FACTOR = 0.5; // ...and gains scaled by this (rounded)
export const WARM_OUTDOOR_MENTAL = 4; // warm and clear: bonus Mental Health

// Start-of-day check for trigger: "lowMental" encounters (Poppy's check-in).
export const LOW_MENTAL_TRIGGER = 35;

// Random-pool NPC encounters (day: null, no trigger), rolled each morning:
// this chance on a normal day, always on a day with nothing scheduled.
export const RANDOM_POOL_CHANCE = 0.35;

// Chance of a surprise event after each action (at most one a day).
export const SURPRISE_EVENT_CHANCE = 0.2;

// Endings (data/endings.js), checked in this order on the final stats; the
// first that fits wins (state/selectors.js endingId).
export const ENDING_BURNOUT_AT = 10; // any stat at or below: Burnout
// Club + chapter + Energy below this. The ending is read after the last
// night's sleep, which gives back about 20 Energy, so "Slept Never" means
// ending under 60; it lines up with Balanced's floor, so they never overlap.
export const ENDING_EVERYTHING_ENERGY_BELOW = 60;
export const ENDING_BALANCED_MIN = 60; // every stat at least this: Balanced
export const ENDING_DEANS_SMARTS = 80; // Dean's List
export const ENDING_LEGEND_MENTAL = 70; // Social Legend: high Mental Health...
export const ENDING_LEGEND_SMARTS_BELOW = 60; // ...and Smarts below this

// Finals (the quiz on exam days, components/FinalsGame.jsx). More Energy
// means more time per question; more Smarts crosses out a wrong answer on
// more questions. Skipping ("Just take the exam") scores from Smarts.
export const FINAL_QUESTIONS = 5;
export const FINAL_SECONDS_BASE = 8; // seconds per question at 0 Energy...
export const FINAL_SECONDS_PER_ENERGY = 0.12; // ...plus this per point of Energy (60 -> 15 s)
export const FINAL_SMARTS_PER_HINT = 25; // one question with a wrong answer crossed out per this much Smarts
// The exam takes one time slot (the morning).

// GPA for a semester (state/selectors.js semesterGpa): a weighted mix of the
// semester's average end-of-day Smarts and the final exam score (both as
// 0..1), mapped onto GPA_BASE..GPA_BASE + GPA_SPAN and capped at 4.0.
// Average Smarts 60 and 3 of 5 on the final give about 2.9.
export const GPA_SMARTS_WEIGHT = 0.6;
export const GPA_FINAL_WEIGHT = 0.4;
export const GPA_BASE = 1.0;
export const GPA_SPAN = 3.2;
// Prof. Hargrove's opinion of you nudges each semester's GPA.
export const PROF_GPA_BONUS_AT = 5; // relationship >= this: +PROF_GPA_DELTA
export const PROF_GPA_PENALTY_AT = -5; // relationship <= this: -PROF_GPA_DELTA
export const PROF_GPA_DELTA = 0.1;
// Report card narrative bands (data/reports.js).
export const GPA_HIGH_MIN = 3.5;
export const GPA_MID_MIN = 2.5;
