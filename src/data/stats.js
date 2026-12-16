// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// The four player stats. Order here is the order they render in the HUD.
export const STATS = [
  { id: 'smarts', label: 'Smarts' },
  { id: 'energy', label: 'Energy' },
  { id: 'mental', label: 'Mental Health' },
  { id: 'physical', label: 'Physical Health' },
];

export const STAT_MIN = 0;
export const STAT_MAX = 100;
export const STAT_START = 60;

// Below these values a stat bar changes color (and, later, gameplay reacts).
export const STAT_WARN_BELOW = 50;
export const STAT_LOW_BELOW = 25;
