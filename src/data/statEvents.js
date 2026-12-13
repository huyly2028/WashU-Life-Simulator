// Stat-interaction events (CLAUDE.md "Stat interactions"). Same shape as an
// encounter in encounters.js, with an icon instead of an NPC. Each opens by
// itself at the start of a day when its trigger holds (rules.js thresholds)
// and, unlike story encounters, can happen again whenever it does
// (`repeatable`). A choice's `costsActions` takes that many of today's
// actions away.
//
// TEXT IS PLACEHOLDER: no written copy exists for these yet. The numbers are
// first-pass and get tuned in Phase 6.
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
    line: '[TODO: burnout event line]',
    choices: [
      {
        text: '[TODO: take the morning off]',
        reply: '[TODO: reply]',
        effects: { mental: 12, smarts: -3 },
        costsActions: 1,
      },
      {
        text: '[TODO: push through]',
        reply: '[TODO: reply]',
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
    line: '[TODO: you got sick line]',
    choices: [
      {
        text: '[TODO: sleep it off]',
        reply: '[TODO: reply]',
        effects: { physical: 15, energy: 10, smarts: -4 },
        costsActions: ACTIONS_PER_DAY,
      },
      {
        text: '[TODO: see a doctor]',
        reply: '[TODO: reply]',
        effects: { physical: 20, mental: -3, smarts: -4 },
        costsActions: ACTIONS_PER_DAY,
      },
    ],
  },
];
