// Standing at 0 in a club or the chapter: first a warning from the leader or
// your big, then, if standing hits 0 again, you're let go. They open by
// themselves at the start of a day (trigger: 'standingZero').
//
// TEXT IS PLACEHOLDER: no written copy exists for these yet. One warning and
// one removal per club leader and per big, built from npcs.js so names stay
// there. Numbers are first-pass (Phase 6).
//
// Extra choice fields used here (state/story.js applyChoiceToStory):
//   leaveClub: true    you're no longer in the club (the leader keeps an epilogue line)
//   leaveGreek: true   you're no longer in the chapter

import { NPCS } from './npcs.js';

function eventsFor(npcId) {
  const npc = NPCS[npcId];
  const org = npc.club ?? 'greek';
  const who = npc.name;
  const requires = npc.greek ? { greekTrack: npc.greek, standing: { greek: [0, 0] } } : { standing: { [org]: [0, 0] } };
  const warned = `${org}Warned`;
  const leave = npc.club ? { leaveClub: true } : { leaveGreek: true };
  return [
    {
      id: `${org}-${npcId}-warning`,
      npc: npcId,
      day: null,
      location: null,
      trigger: 'standingZero',
      requires,
      line: `[TODO: ${who} warns you that your standing has hit rock bottom]`,
      choices: [
        { text: '[TODO: promise to do better]', reply: `[TODO: ${who}'s reply]`, effects: { mental: -3 }, standing: { [org]: 2 }, setFlag: warned },
        { text: '[TODO: shrug it off]', reply: `[TODO: ${who}'s reply]`, effects: { mental: 2 }, setFlag: warned },
      ],
    },
    {
      id: `${org}-${npcId}-removed`,
      npc: npcId,
      day: null,
      location: null,
      trigger: 'standingZero',
      requires: { ...requires, flag: warned },
      line: `[TODO: ${who} tells you it isn't working out and lets you go]`,
      choices: [
        { text: '[TODO: accept it]', reply: `[TODO: ${who}'s reply]`, effects: { mental: -4 }, ...leave },
        { text: '[TODO: say it was fun while it lasted]', reply: `[TODO: ${who}'s reply]`, effects: { mental: -2, energy: 3 }, ...leave },
      ],
    },
  ];
}

export const ORG_EVENTS = Object.keys(NPCS)
  .filter((id) => NPCS[id].club || NPCS[id].greek)
  .flatMap(eventsFor);
