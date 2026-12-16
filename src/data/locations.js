// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { NPCS } from './npcs.js';

// Every visitable place and the actions offered there. Every action takes
// one of the day's three time slots (Morning, Afternoon, Evening).
//
// Action fields:
//   id       unique within the location
//   label    button text
//   late     true if doing it last makes tonight a late night (less sleep)
//   time     optional slot or list of slots ("morning", "afternoon",
//            "evening") it's offered in; hidden outside them. None = any.
//   effects  stat changes, shown to the player before they choose
//   text     one line shown with the action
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
    blurb: "Your little corner of the South 40. Twin XL bed, one window, zero storage.",
    actions: [
      { id: 'nap', time: 'afternoon', label: 'Take a nap', effects: { energy: 14, smarts: -4 }, text: "Twenty minutes. Just twenty minutes.", result: "It was two hours. You feel brand new and slightly unsure what year it is." },
      { id: 'rest', label: 'Stay in and recharge', effects: { mental: 10, energy: 5, physical: -6, smarts: -3 }, text: "Blanket. Snacks. One episode, max.", result: "It was five episodes. No regrets." },
      { id: 'call-home', label: 'Call home', effects: { mental: 7, smarts: -3, energy: -2 }, text: "Your family picks up on the first ring.", result: "You hear about the dog, the neighbors, and how proud they are of you. You needed that." },
      { id: 'sleep-in', time: 'morning', label: 'Sleep in', effects: { energy: 18, smarts: -7 }, text: "The snooze button is right there.", result: "You hit it eleven times. Each one felt incredible." },
      // Unlocked by the roommate's study offer (encounter huy-study-offer);
      // more Smarts than studying alone, smaller Mental Health cost. Gone if
      // they move out. Text from CLAUDE.md (Huy's arc); the name comes from
      // npcs.js.
      {
        id: 'studyWithHuy',
        study: true,
        label: `Study with ${NPCS.roommate.name}`,
        effects: { smarts: 12, energy: -10, mental: -2 },
        text: `${NPCS.roommate.name} points at the chair. You sit. Gerald supervises.`,
        result: 'Three hours of silence, one shared snack, and somehow you understand everything now.',
        requires: { unlocked: 'studyWithHuy', notFlag: 'huyMovedOut' },
      },
    ],
  },

  olin: {
    name: 'Olin Library',
    place: 'Main campus',
    blurb: "Silent floors, group-study rooms, and a coffee line that never ends.",
    actions: [
      { id: 'study', study: true, label: 'Study session', effects: { smarts: 10, energy: -12, mental: -6 }, text: "Find a desk, open the notes, highlight everything.", result: "Your highlighter is running low, and so are you. But you learned a lot." },
      { id: 'group-project', study: true, label: 'Group project', effects: { smarts: 8, mental: 2, energy: -12, physical: -3 }, text: "Four people, one group chat, zero agreement on the slides.", result: "The project is done. Somebody else did the slides. A miracle." },
      { id: 'cram', study: true, late: true, label: 'Cram', effects: { smarts: 16, energy: -20, mental: -10, physical: -4 }, text: "Coffee number one. Coffee number two. Coffee number three.", result: "You know everything. Your eyes are vibrating. Worth it?" },
    ],
  },

  bd: {
    name: "Bear's Den",
    place: 'South 40',
    blurb: "The South 40's dining hall. Open until midnight, the most important fact on campus.",
    actions: [
      { id: 'meal', label: 'Grab a meal', effects: { energy: 8, physical: 3, smarts: -3 }, text: "Tray, plate, the usual.", result: "Warm food and a full stomach. Everything's a little better now." },
      { id: 'late-night', time: 'evening', late: true, label: 'Late-night food', effects: { mental: 7, energy: 3, physical: -7 }, text: "11 PM. The fries are calling.", result: "Fries at midnight hit different. Your arteries disagree." },
      { id: 'coffee-study', study: true, label: 'Coffee and homework', effects: { smarts: 6, energy: 2, physical: -4, mental: -2 }, text: "A corner table, a coffee, and a stack of homework.", result: "Half studying, half people-watching. Still counts." },
    ],
  },

  village: {
    name: 'The Village',
    place: 'North side',
    blurb: "Common rooms, couches, and wherever the floor ends up after 10 PM.",
    actions: [
      { id: 'hang-out', label: 'Hang out with the floor', effects: { mental: 10, energy: -7, smarts: -5 }, text: "Someone brought a speaker. Someone brought snacks. Everyone's in the common room.", result: "Three hours of nothing in particular. The best three hours of the week." },
      { id: 'floor-event', label: 'Floor event', effects: { mental: 6, energy: -5, smarts: -3 }, text: "Name tags, pizza, and an icebreaker Jordan swears is fun.", result: "The icebreaker was not fun. The pizza was. You made a friend." },
      { id: 'party', time: 'evening', late: true, label: 'Go to a party', effects: { mental: 15, energy: -18, physical: -8, smarts: -5 }, text: "Music through the walls and a line out the door.", result: "You danced, you laughed, you lost your voice. Tomorrow-you will feel this." },
    ],
  },

  sumers: {
    name: 'Sumers Rec Center',
    place: 'West campus',
    blurb: "Treadmills, a pool, and people who make 6 AM look easy.",
    actions: [
      { id: 'workout', label: 'Work out', effects: { physical: 12, energy: -12, smarts: -3, mental: 2 }, text: "Leg day. Every day is leg day if you believe.", result: "You're sore, sweaty, and weirdly proud of yourself." },
      { id: 'intramurals', label: 'Intramurals', effects: { physical: 9, mental: 6, energy: -15, smarts: -3 }, text: "The intramural team is down a player. Today, that player is you.", result: "You lost by twenty. Your team still went out for food after." },
      { id: 'swim', label: 'Swim laps', effects: { physical: 8, mental: 4, energy: -10, smarts: -2 }, text: "Chlorine, quiet, and the one place nobody can text you.", result: "Forty laps of pure silence. Your brain feels rinsed." },
    ],
  },

  mudd: {
    outdoor: true,
    name: 'Brookings Quad',
    place: 'Mudd Field',
    blurb: "Brookings Hall's towers, the big lawn, and every frisbee on campus.",
    actions: [
      { id: 'walk', label: 'Walk the quad', effects: { mental: 5, physical: 3, smarts: -3 }, text: "A slow lap around the quad, past Brookings' towers.", result: "The trees, the towers, the frisbees. You remember why you picked this place." },
      { id: 'campus-event', label: 'Campus event', effects: { mental: 8, energy: -8, smarts: -3 }, text: "Tents on the lawn, free stuff, and somebody with a microphone.", result: "You leave with a T-shirt, a sticker, and three new club emails." },
      { id: 'read-lawn', study: true, label: 'Read on the lawn', effects: { smarts: 5, mental: 4, energy: -5, physical: -2 }, text: "A blanket, a book, and the best reading spot on campus.", result: "You read a chapter. You watched clouds for twenty minutes. Balanced." },
    ],
  },

  duc: {
    name: 'The DUC',
    place: 'Danforth University Center',
    blurb: "Tisch Commons, club meetings, and free food if you know where to look.",
    actions: [
      { id: 'tisch-study', study: true, label: 'Study in Tisch Commons', effects: { smarts: 8, energy: -10, mental: -4 }, text: "Big windows, busy tables, and the low hum of everyone studying.", result: "Being surrounded by people working makes you work too. It's science." },
      { id: 'hang-out', label: 'Hang out', effects: { mental: 7, energy: -5, smarts: -3 }, text: "You'll run into someone you know. You always do.", result: "You ran into four people you know and got nothing else done. Great day." },
      { id: 'flyers', label: 'Browse club flyers', effects: { mental: 3, energy: -2 }, text: "A whole wall of flyers: clubs, events, and one lost cat.", result: "You now know about a cappella auditions, a robotics demo, and the cat. The cat's name is Biscuit." },
    ],
  },

  chapter: {
    name: 'Chapter House',
    place: 'Fraternity Row',
    blurb: "Your chapter's house on Frat Row. Loud, warm, and it always smells like burgers.",
    actions: [], // filled in Phase 4 with Greek life
  },
};
