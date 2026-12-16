// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// The year, compressed into key days. `date` is a real ISO date in the
// 2025-26 academic year, used to look up that day's actual St. Louis
// weather. Dates are approximate but realistic.
//
// Ids must match the ones the dialogue data uses (encounters.js `day`,
// endings.js DAY_FLAVOR). Each day's transition-card line comes from
// DAY_FLAVOR and is attached here as `flavor`. `exam: true` marks the two
// finals days: the final exam (FinalsGame) opens after the day card.

import { DAY_FLAVOR } from './endings.js';

const DAYS = [
  // Fall
  { id: 'move-in', name: 'Move-In Day', semester: 'fall', date: '2025-08-20' },
  { id: 'first-day', name: 'First Day of Classes', semester: 'fall', date: '2025-08-25' },
  { id: 'club-fair', name: 'Club Fair', semester: 'fall', date: '2025-08-29' },
  { id: 'labor-day', name: 'Labor Day', semester: 'fall', date: '2025-09-01' },
  { id: 'regular-fall', name: 'Just a Wednesday', semester: 'fall', date: '2025-09-17' },
  { id: 'first-midterm', name: 'First Midterm', semester: 'fall', date: '2025-09-30' },
  { id: 'fall-break', name: 'Fall Break', semester: 'fall', date: '2025-10-13' },
  { id: 'halloween', name: 'Halloween', semester: 'fall', date: '2025-10-31' },
  { id: 'second-midterm', name: 'Second Midterm', semester: 'fall', date: '2025-11-12' },
  { id: 'thanksgiving', name: 'Thanksgiving Break', semester: 'fall', date: '2025-11-26' },
  { id: 'last-day-classes', name: 'Last Day of Classes', semester: 'fall', date: '2025-12-05' },
  { id: 'fall-finals', name: 'Fall Finals', semester: 'fall', date: '2025-12-10', exam: true },
  { id: 'last-final', name: 'Last Final', semester: 'fall', date: '2025-12-16' },

  // Spring
  { id: 'spring-first-day', name: 'First Day of Spring', semester: 'spring', date: '2026-01-12' },
  { id: 'recruitment-1', name: 'Recruitment, Day 1', semester: 'spring', date: '2026-01-16' },
  { id: 'recruitment-2', name: 'Recruitment, Day 2', semester: 'spring', date: '2026-01-20' },
  { id: 'bid-day', name: 'Bid Day', semester: 'spring', date: '2026-01-24' },
  { id: 'valentines', name: "Valentine's Day", semester: 'spring', date: '2026-02-14' },
  { id: 'spring-midterm', name: 'Spring Midterm', semester: 'spring', date: '2026-02-25' },
  { id: 'spring-break', name: 'Spring Break', semester: 'spring', date: '2026-03-09' },
  { id: 'thurtene', name: 'Thurtene', semester: 'spring', date: '2026-04-11' },
  { id: 'wild', name: 'WILD', semester: 'spring', date: '2026-04-24' },
  { id: 'spring-finals', name: 'Spring Finals', semester: 'spring', date: '2026-05-05', exam: true },
  { id: 'last-day', name: 'Last Day of Freshman Year', semester: 'spring', date: '2026-05-12' },
];

export const CALENDAR = DAYS.map((day) => ({ ...day, flavor: DAY_FLAVOR[day.id] ?? '[TODO: flavor]' }));
