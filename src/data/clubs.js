// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Clubs (fall, joined at the Club Fair) and the chapter (spring, joined on
// Bid Day). Their actions are in clubActions.js; their people (leaders and
// bigs) in npcs.js; their story moments in encounters.js.
//
// Numbers and days are first-pass; tune in Phase 6.
//   name        shown in the HUD, reports and the location panel badge
//   perk        small stat bonus every morning while standing is high
//               (>= STANDING_HIGH_MIN in rules.js), leaning the club's way

export const CLUBS = {
  business: { name: 'Business Club', perk: { smarts: 1, mental: 1 } },
  premed: { name: 'Pre-Med Club', perk: { smarts: 2 } },
  humanities: { name: 'Humanities Club', perk: { mental: 2 } },
  engineering: { name: 'Engineering Club', perk: { smarts: 1, energy: 1 } },
};

// The chapter has no name of its own on screen ("your chapter"): fictional,
// and no Greek letters.
export const CHAPTER = { name: 'Your chapter', perk: { mental: 1, physical: 1 } };

// Calendar days with a required event (an action with `obligation: true` in
// clubActions.js). Attending uses one of the day's actions; skipping it
// lowers standing at the end of the day (rules.js OBLIGATION_SKIP_STANDING).
// A club day and a chapter day can land on the same day: that clash is on
// purpose.
export const CLUB_OBLIGATION_DAYS = ['first-midterm', 'halloween', 'second-midterm', 'spring-midterm', 'thurtene'];
export const CHAPTER_OBLIGATION_DAYS = ['valentines', 'spring-midterm', 'wild'];
