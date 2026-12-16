// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Clubs and the chapter: membership, standing, their actions, obligation
// days and perks. Pure functions over game state; content lives in
// data/clubs.js and data/clubActions.js.
//
// state.club   { id, standing, removed? } once you join one at the Club Fair.
//              `removed` means you were let go: you're no longer a member,
//              but the leader still gets an epilogue line.
// state.greek  { track, impression, member, standing, removed? }

import { CLUB_ACTIONS } from '../data/clubActions.js';
import { CLUBS, CHAPTER, CLUB_OBLIGATION_DAYS, CHAPTER_OBLIGATION_DAYS } from '../data/clubs.js';
import { CALENDAR } from '../data/calendar.js';
import { STANDING_MIN, STANDING_MAX, STANDING_HIGH_MIN } from '../data/rules.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// The club you're currently in (an id), or null.
export const activeClub = (state) => (state.club && !state.club.removed ? state.club.id : null);
export const isGreekMember = (state) => Boolean(state.greek?.member);

// Your standing in a club (or 'greek' for your chapter), or null if you
// aren't a member.
export function standingIn(state, org) {
  if (org === 'greek') return isGreekMember(state) ? state.greek.standing : null;
  return activeClub(state) === org ? state.club.standing : null;
}

// Change standing in a club or the chapter (clamped to 0..10). Does nothing
// if you aren't a member.
export function addStanding(state, org, delta) {
  if (!delta || standingIn(state, org) === null) return state;
  if (org === 'greek') {
    return { ...state, greek: { ...state.greek, standing: clamp(state.greek.standing + delta, STANDING_MIN, STANDING_MAX) } };
  }
  return { ...state, club: { ...state.club, standing: clamp(state.club.standing + delta, STANDING_MIN, STANDING_MAX) } };
}

// Display name: 'Pre-Med Club', or 'Your chapter'.
export const orgName = (org) => (org === 'greek' ? CHAPTER.name : (CLUBS[org]?.name ?? org));

// Which org an action belongs to: a club id, 'greek', or null.
export const orgOfAction = (action) => action.club ?? (action.greek ? 'greek' : null);

const todayId = (state) => CALENDAR[state.dayIndex]?.id;

export function isObligationDay(state, org) {
  const days = org === 'greek' ? CHAPTER_OBLIGATION_DAYS : CLUB_OBLIGATION_DAYS;
  return days.includes(todayId(state));
}

// Whether the player belongs to the org an action is for. `greek` is
// 'member' (any member) or a track ('frat' / 'sorority').
function belongs(state, action) {
  if (action.club) return activeClub(state) === action.club;
  if (action.greek) return isGreekMember(state) && (action.greek === 'member' || state.greek.track === action.greek);
  return false;
}

// The club and chapter actions offered at a location today. At the DUC, on
// a club obligation day the required event replaces the usual meeting;
// other obligation actions (the chapter meeting) only show on their days.
export function orgActionsAt(state, locationId) {
  const list =
    locationId === 'duc' && activeClub(state) && isObligationDay(state, activeClub(state))
      ? CLUB_ACTIONS.ducObligations
      : (CLUB_ACTIONS[locationId] ?? []);
  return list.filter((a) => belongs(state, a) && (!a.obligation || isObligationDay(state, orgOfAction(a))));
}

// Where each set of club actions is offered (ducObligations is the DUC too).
const ORG_LOCATIONS = Object.keys(CLUB_ACTIONS).filter((key) => key !== 'ducObligations');

// Today's required events: [{ action, location, org, done }].
export function obligationsToday(state) {
  return ORG_LOCATIONS.flatMap((location) =>
    orgActionsAt(state, location)
      .filter((a) => a.obligation)
      .map((action) => ({ action, location, org: orgOfAction(action), done: state.attended.includes(action.id) })),
  );
}

// Small daily bonus for each org where your standing is high:
// [{ org, name, effects }].
export function perksToday(state) {
  const orgs = [activeClub(state), isGreekMember(state) ? 'greek' : null].filter(Boolean);
  return orgs
    .filter((org) => standingIn(state, org) >= STANDING_HIGH_MIN)
    .map((org) => ({ org, name: orgName(org), effects: org === 'greek' ? CHAPTER.perk : CLUBS[org].perk }));
}
