// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Testing shortcut: start partway through the year from the page URL, so a
// story moment can be reached without playing up to it. Ignored without
// parameters, and Restart always starts a normal new year.
//
//   ?day=valentines              jump to a calendar day id
//   &rel=luke:8,poppy:7          relationship scores
//   &mental=30                   any stat: smarts, energy, mental, physical
//   &club=premed:7               club id and standing
//   &greek=frat:5                rush track and impression (frat, sorority, none)
//   &greek=frat:member           ...or already a member of that chapter
//   &romance=poppy               dating someone
//   &flags=huyMovedOut,raRec     story flags
//   &unlock=studyWithHuy         unlocked actions
//   &random=luke-pizza           force today's random-pool encounter
//   &random=none                 ...or none today
//   &slot=evening                start later in the day: afternoon or evening
//                                (the earlier slots count as used)
//
// Two NPCs waiting off-screen (Today list arrows):
//   ?day=first-day&random=none   Poppy at Sumers and Prof. Hargrove at Olin
//                                (Luke at Bear's Den is on screen: no arrow)
//
// Phase 4:
//   ?day=halloween&club=premed:5         club obligation day (required event at the DUC)
//   ?day=spring-midterm&club=premed:5&greek=sorority:member
//                                        club and chapter obligations on the same day
//   ?day=halloween&club=premed:2         skip the event, sleep: standing 0, warning next morning
//   ?day=regular-fall&club=engineering:8 high-standing perk on the next day card
//   ?day=fall-finals                     the finals quiz
//   ?day=last-final&rel=professor:6      sleep for the fall report card (+0.1 from the professor)
//   ?day=bid-day&greek=frat:5            accept the bid: the Chapter House unlocks
//   ?day=last-day                        sleep for the spring report, then the ending
// Testing URLs skip the title screen and autosave under their own key
// (state/save.js TEST_SAVE_KEY), so they never touch the real saved year.
//
// Example: ?day=bid-day&greek=sorority:4

import { CALENDAR } from '../data/calendar.js';
import { createInitialState, startDay } from './gameReducer.js';
import { STANDING_START } from '../data/rules.js';
import { SLOTS } from '../data/slots.js';

// Whether the page URL asks for a testing start (then the title screen is
// skipped).
export const hasDebugParams = (search = typeof window === 'undefined' ? '' : window.location.search) =>
  [...new URLSearchParams(search).keys()].length > 0;

export function createStartState(search = typeof window === 'undefined' ? '' : window.location.search) {
  const params = new URLSearchParams(search);
  const fresh = createInitialState();
  if (![...params.keys()].length) return fresh;

  let s = { ...fresh, relationships: { ...fresh.relationships }, stats: { ...fresh.stats } };
  const list = (key) => (params.get(key) ?? '').split(',').filter(Boolean);

  const dayIndex = CALENDAR.findIndex((d) => d.id === params.get('day'));
  if (dayIndex >= 0) s.dayIndex = dayIndex;

  for (const pair of list('rel')) {
    const [npc, value] = pair.split(':');
    s.relationships[npc] = Number(value);
  }
  for (const stat of Object.keys(s.stats)) {
    if (params.has(stat)) s.stats[stat] = Number(params.get(stat));
  }
  if (params.get('club')) {
    const [id, standing] = params.get('club').split(':');
    s.club = { id, standing: standing ? Number(standing) : STANDING_START };
  }
  if (params.get('greek') && s.greek) {
    const [track, value] = params.get('greek').split(':');
    s.greek = value === 'member'
      ? { ...s.greek, track, member: true, standing: STANDING_START }
      : { ...s.greek, track, impression: Number(value ?? 0) };
  }
  if (params.get('romance')) s.romance = params.get('romance');
  for (const flag of list('flags')) s.flags = { ...s.flags, [flag]: true };
  if (list('unlock').length) s.unlocked = [...s.unlocked, ...list('unlock')];

  // Recompute the morning for the day we landed on (rolling the random pool
  // as a real morning would, unless one is asked for).
  const started = startDay(s, { randomChance: Math.random(), randomPick: Math.random() });
  const slot = SLOTS.indexOf(params.get('slot'));
  const timed = slot > 0 ? { ...started, slot } : started;
  const random = params.get('random');
  if (!random) return timed;
  return { ...timed, randomEncounter: random === 'none' ? null : random };
}
