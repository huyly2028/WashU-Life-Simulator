import { NPCS } from './npcs.js';

// Every visitable place and the actions offered there.
//
// Action fields:
//   id       unique within the location
//   label    button text
//   hours    game time the action takes (the day runs 8:00 AM to midnight)
//   effects  stat changes, shown to the player before they choose
//   text     one line shown with the action (placeholder until real copy)
//   result   optional line shown after doing it
//   study    true for studying: half Smarts when Energy is low (rules.js)
//
// A location with `outdoor: true` feels the real weather: rain or snow make
// its actions cost more Energy and give less, warm clear days add Mental
// Health (state/selectors.js actionEffects).
//   requires optional; the action only shows when it's met:
//              { unlocked: id } needs that unlock from an encounter choice,
//              { notFlag: name } hides it once that story flag is set
//
// Effects are first-pass numbers for testing the loop; balancing happens in
// Phase 6. Each action should cost something so there's no free lunch.

export const LOCATIONS = {
  room: {
    name: 'Your Room',
    place: 'South 40',
    blurb: '[Placeholder: your dorm room]',
    actions: [
      { id: 'nap', label: 'Take a nap', hours: 2, effects: { energy: 12, smarts: -2 }, text: '[You crash for a bit]' },
      { id: 'rest', label: 'Stay in and recharge', hours: 3, effects: { mental: 10, energy: 4, physical: -3 }, text: '[Blanket, snacks, a show]' },
      { id: 'call-home', label: 'Call home', hours: 1, effects: { mental: 8, smarts: -1 }, text: '[Family catch-up]' },
      { id: 'sleep-in', label: 'Sleep in', hours: 4, effects: { energy: 20, smarts: -5 }, text: '[Snooze button wins]' },
      // Unlocked by the roommate's study offer (encounter huy-study-offer);
      // more Smarts than studying alone, smaller Mental Health cost. Gone if
      // they move out. Text from CLAUDE.md (Huy's arc); the name comes from
      // npcs.js.
      {
        id: 'studyWithHuy',
        study: true,
        label: `Study with ${NPCS.roommate.name}`,
        hours: 3,
        effects: { smarts: 12, energy: -7, mental: -1 },
        text: `${NPCS.roommate.name} points at the chair. You sit. Gerald supervises.`,
        result: 'Three hours of silence, one shared snack, and somehow you understand everything now.',
        requires: { unlocked: 'studyWithHuy', notFlag: 'huyMovedOut' },
      },
    ],
  },

  olin: {
    name: 'Olin Library',
    place: 'Main campus',
    blurb: '[Placeholder: the library]',
    actions: [
      { id: 'study', study: true, label: 'Study session', hours: 3, effects: { smarts: 10, energy: -8, mental: -3 }, text: '[Notes and highlighters]' },
      { id: 'group-project', study: true, label: 'Group project', hours: 4, effects: { smarts: 8, mental: 3, energy: -10 }, text: '[Group chat comes alive]' },
      { id: 'cram', study: true, label: 'Cram', hours: 6, effects: { smarts: 18, energy: -18, mental: -8 }, text: '[Coffee number three]' },
    ],
  },

  bd: {
    name: "Bear's Den",
    place: 'South 40',
    blurb: '[Placeholder: the dining hall]',
    actions: [
      { id: 'meal', label: 'Grab a meal', hours: 1, effects: { energy: 8, physical: 3 }, text: '[Tray of food]' },
      { id: 'late-night', label: 'Late-night food', hours: 1, effects: { mental: 5, energy: 4, physical: -4 }, text: '[Fries at 11 PM]' },
      { id: 'coffee-study', study: true, label: 'Coffee and homework', hours: 2, effects: { smarts: 5, energy: 3, physical: -1 }, text: '[Corner table]' },
    ],
  },

  village: {
    name: 'The Village',
    place: 'North side',
    blurb: '[Placeholder: upperclass housing and hangouts]',
    actions: [
      { id: 'hang-out', label: 'Hang out with the floor', hours: 3, effects: { mental: 10, energy: -5, smarts: -2 }, text: '[Someone brought a speaker]' },
      { id: 'floor-event', label: 'Floor event', hours: 2, effects: { mental: 6, energy: -3 }, text: '[Name tags and pizza]' },
      { id: 'party', label: 'Go to a party', hours: 5, effects: { mental: 15, energy: -15, physical: -5 }, text: '[Music through the walls]' },
    ],
  },

  sumers: {
    name: 'Sumers Rec Center',
    place: 'West campus',
    blurb: '[Placeholder: the gym]',
    actions: [
      { id: 'workout', label: 'Work out', hours: 2, effects: { physical: 12, energy: -8, mental: 3 }, text: '[Leg day]' },
      { id: 'intramurals', label: 'Intramurals', hours: 3, effects: { physical: 10, mental: 6, energy: -12 }, text: '[Pickup game]' },
      { id: 'swim', label: 'Swim laps', hours: 2, effects: { physical: 8, mental: 5, energy: -6 }, text: '[Chlorine and quiet]' },
    ],
  },

  mudd: {
    outdoor: true,
    name: 'Brookings Quad',
    place: 'Mudd Field',
    blurb: '[Placeholder: the quad and the big lawn]',
    actions: [
      { id: 'walk', label: 'Walk the quad', hours: 1, effects: { mental: 6, physical: 3 }, text: '[Leaves underfoot]' },
      { id: 'campus-event', label: 'Campus event', hours: 3, effects: { mental: 8, energy: -5 }, text: '[Tents on the lawn]' },
      { id: 'read-lawn', study: true, label: 'Read on the lawn', hours: 2, effects: { smarts: 5, mental: 5, energy: -2 }, text: '[Book and blanket]' },
    ],
  },

  duc: {
    name: 'The DUC',
    place: 'Danforth University Center',
    blurb: '[Placeholder: the student center]',
    actions: [
      { id: 'tisch-study', study: true, label: 'Study in Tisch Commons', hours: 3, effects: { smarts: 8, energy: -6, mental: -1 }, text: '[Big windows, busy tables]' },
      { id: 'hang-out', label: 'Hang out', hours: 2, effects: { mental: 7, energy: -3 }, text: '[Running into people]' },
      { id: 'flyers', label: 'Browse club flyers', hours: 1, effects: { mental: 2 }, text: '[A wall of flyers]' },
    ],
  },

  chapter: {
    name: 'Chapter House',
    place: 'Fraternity Row',
    blurb: '[Placeholder: your chapter house]',
    actions: [], // filled in Phase 4 with Greek life
  },
};
