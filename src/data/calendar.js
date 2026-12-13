// The year, compressed into key days. `date` is a real ISO date in the
// 2025-26 academic year; Phase 3 uses it to look up that day's actual
// St. Louis weather. Dates are approximate but realistic.
//
// Phase 3 adds flavor text for the transition card; `flavor` is a
// placeholder until then.

export const CALENDAR = [
  // Fall
  { id: 'move-in', name: 'Move-In Day', semester: 'fall', date: '2025-08-20', flavor: '[Move-in flavor]' },
  { id: 'first-day', name: 'First Day of Classes', semester: 'fall', date: '2025-08-25', flavor: '[First day flavor]' },
  { id: 'club-fair', name: 'Club Fair', semester: 'fall', date: '2025-08-29', flavor: '[Club fair flavor]' },
  { id: 'labor-day', name: 'Labor Day', semester: 'fall', date: '2025-09-01', flavor: '[Labor Day flavor]' },
  { id: 'regular-week', name: 'Just a Wednesday', semester: 'fall', date: '2025-09-17', flavor: '[Regular day flavor]' },
  { id: 'first-midterm', name: 'First Midterm', semester: 'fall', date: '2025-09-30', flavor: '[Midterm flavor]' },
  { id: 'fall-break', name: 'Fall Break', semester: 'fall', date: '2025-10-13', flavor: '[Fall break flavor]' },
  { id: 'halloween', name: 'Halloween', semester: 'fall', date: '2025-10-31', flavor: '[Halloween flavor]' },
  { id: 'second-midterm', name: 'Second Midterm', semester: 'fall', date: '2025-11-12', flavor: '[Second midterm flavor]' },
  { id: 'thanksgiving', name: 'Thanksgiving Break', semester: 'fall', date: '2025-11-26', flavor: '[Thanksgiving flavor]' },
  { id: 'last-day-fall', name: 'Last Day of Classes', semester: 'fall', date: '2025-12-05', flavor: '[Last day flavor]' },
  { id: 'fall-finals', name: 'Fall Finals', semester: 'fall', date: '2025-12-10', flavor: '[Finals flavor]' },
  { id: 'last-final', name: 'Last Final', semester: 'fall', date: '2025-12-16', flavor: '[Last final flavor]' },

  // Spring
  { id: 'first-day-spring', name: 'First Day of Spring', semester: 'spring', date: '2026-01-12', flavor: '[Spring start flavor]' },
  { id: 'recruitment-1', name: 'Recruitment, Day 1', semester: 'spring', date: '2026-01-16', flavor: '[Recruitment flavor]' },
  { id: 'recruitment-2', name: 'Recruitment, Day 2', semester: 'spring', date: '2026-01-20', flavor: '[Recruitment flavor]' },
  { id: 'bid-day', name: 'Bid Day', semester: 'spring', date: '2026-01-24', flavor: '[Bid day flavor]' },
  { id: 'valentines', name: "Valentine's Day", semester: 'spring', date: '2026-02-14', flavor: "[Valentine's flavor]" },
  { id: 'spring-midterm', name: 'Spring Midterm', semester: 'spring', date: '2026-02-25', flavor: '[Midterm flavor]' },
  { id: 'spring-break', name: 'Spring Break', semester: 'spring', date: '2026-03-09', flavor: '[Spring break flavor]' },
  { id: 'thurtene', name: 'Thurtene', semester: 'spring', date: '2026-04-11', flavor: '[Thurtene flavor]' },
  { id: 'wild', name: 'WILD', semester: 'spring', date: '2026-04-24', flavor: '[WILD flavor]' },
  { id: 'spring-finals', name: 'Spring Finals', semester: 'spring', date: '2026-05-05', flavor: '[Finals flavor]' },
  { id: 'last-day', name: 'Last Day of Freshman Year', semester: 'spring', date: '2026-05-12', flavor: '[Last day flavor]' },
];
