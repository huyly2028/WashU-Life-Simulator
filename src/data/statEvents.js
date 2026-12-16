// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Stat-interaction events (CLAUDE.md "Stat interactions"). Same shape as an
// encounter in encounters.js, with an icon instead of an NPC. Each opens by
// itself at the start of a day when its trigger holds (rules.js thresholds)
// and, unlike story encounters, can happen again whenever it does
// (`repeatable`). A choice's `costsActions` takes that many of today's
// actions away.
//
// Text is final. The numbers are first-pass and get tuned in Phase 6.
import { ACTIONS_PER_DAY } from './rules.js';

export const STAT_EVENTS = [
  {
    id: 'burnout',
    npc: null,
    icon: 'mental',
    day: null,
    location: null,
    trigger: 'burnout', // Mental Health below 25
    repeatable: true,
    line: "[Your alarm goes off. You stare at the ceiling. You've been running on empty for a while, and today the tank is just... empty.]",
    choices: [
      {
        text: "[Take the morning off. Turn your phone over. Breathe.]",
        reply: "[You make tea, sit by the window, and do absolutely nothing for a few hours. It's not a fix, but it's a start.]",
        effects: { mental: 12, smarts: -3 },
        costsActions: 1,
      },
      {
        text: "[Push through. You can rest when the semester's over.]",
        reply: "[You get through the day. Barely. Something has to give eventually.]",
        effects: { mental: 4, energy: -8 },
      },
    ],
  },
  {
    id: 'sick',
    npc: null,
    icon: 'physical',
    day: null,
    location: null,
    trigger: 'sick', // Physical Health below 25: the whole day is lost
    repeatable: true,
    line: "[You wake up with a fever, a sore throat, and the deep certainty that your bed is the only safe place in the world.]",
    choices: [
      {
        text: "[Sleep it off. All of it. The whole day.]",
        reply: "[You sleep for fourteen hours. Someone left a Gatorade outside your door. You'll never know who. (It was Jordan.)]",
        effects: { physical: 15, energy: 10, smarts: -4 },
        costsActions: ACTIONS_PER_DAY,
      },
      {
        text: "[Drag yourself to Habif Health and Wellness.]",
        reply: "[The nurse says it's 'just a virus,' gives you a lollipop, and sends you back to bed. The lollipop helps more than it should.]",
        effects: { physical: 20, mental: -3, smarts: -4 },
        costsActions: ACTIONS_PER_DAY,
      },
    ],
  },
];
