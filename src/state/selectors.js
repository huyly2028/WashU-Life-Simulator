import { STAT_WARN_BELOW, STAT_LOW_BELOW } from '../data/stats.js';

// 'good' | 'warn' | 'low' — drives the stat bar color.
export function statLevel(value) {
  if (value < STAT_LOW_BELOW) return 'low';
  if (value < STAT_WARN_BELOW) return 'warn';
  return 'good';
}
