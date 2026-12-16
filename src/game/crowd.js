// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Ambient students: purely decorative people who wander the path network
// (data/mapPaths.js) so campus feels lived in. Never game state, never
// saved. Plain functions over plain objects so the map's animation loop can
// advance them without React.

import { NODES, EDGES } from '../data/mapPaths.js';
import { SCENERY } from '../data/mapLayout.js';

export const STUDENT_SHEETS = 12; // students/student_01 .. student_12
const WALK_SPEED = 24; // map px per second (the player walks 80)
const PAUSE_CHANCE = 0.3; // at a node, chance to stop for a moment
const PAUSE_MS = [1000, 3000];
const FRAME_MS = 160; // a slower walk cycle to match the slower walk
const WALK_CYCLE = [0, 1, 0, 2];

// How many are out: about 10 to 14 by day, half in the Evening, a handful on
// break days and real snow days, more on event days.
const BREAK_DAYS = new Set(['fall-break', 'thanksgiving', 'spring-break']);
const EVENT_DAYS = new Set(['club-fair', 'thurtene', 'wild']);

export function crowdSize({ dayIndex, dayId, slot, snow }) {
  // 10..14, steady for the whole day (no dice needed: varies by day).
  let n = 10 + ((dayIndex * 7) % 5);
  if (EVENT_DAYS.has(dayId)) n = 18;
  if (BREAK_DAYS.has(dayId)) n = 3;
  if (snow) n = Math.min(n, 3);
  if (slot === 'evening') n = Math.ceil(n / 2);
  return n;
}

const neighbors = {};
for (const [a, b] of EDGES) {
  (neighbors[a] ||= []).push(b);
  (neighbors[b] ||= []).push(a);
}

// Spots to hang out instead of walking: just beside the benches on the
// clock plaza (South 40) and around Mudd Field.
const HANGOUTS = SCENERY.filter(
  (s) => s.sprite === 'bench' && (s.bottom > 480 || (s.x >= 700 && s.bottom >= 200 && s.bottom <= 320)),
).map((b) => ({ x: b.x + b.w + 6, y: b.bottom }));

const pick = (list, random) => list[Math.floor(random() * list.length)];

/**
 * A fresh crowd of `count`. A few (about one in five, at most one per
 * bench) stand around; the rest start somewhere along a path. Sheets go
 * round a shuffled list so neighbors in the list never share a look.
 */
export function createCrowd(count, random = Math.random) {
  const sheets = Array.from({ length: STUDENT_SHEETS }, (_, i) => i + 1).sort(() => random() - 0.5);
  const spots = [...HANGOUTS].sort(() => random() - 0.5);
  const standers = Math.min(spots.length, Math.round(count / 5));
  return Array.from({ length: count }, (_, i) => {
    const sheet = sheets[i % sheets.length];
    if (i < standers) {
      const spot = spots[i];
      return { id: i, sheet, x: spot.x, y: spot.y, dir: 'down', frame: 0, anim: 0, standing: true };
    }
    // Somewhere along a random edge, heading for one end.
    const [a, b] = pick(EDGES, random);
    const [from, to] = random() < 0.5 ? [a, b] : [b, a];
    const t = random();
    return {
      id: i,
      sheet,
      x: NODES[from].x + (NODES[to].x - NODES[from].x) * t,
      y: NODES[from].y + (NODES[to].y - NODES[from].y) * t,
      from,
      to,
      pause: 0,
      dir: 'down',
      frame: 0,
      anim: 0,
      standing: false,
    };
  });
}

/** Advances one student by dt ms: walk toward the next node, sometimes pause. */
export function stepStudent(st, dt, random = Math.random) {
  if (st.standing) return;
  if (st.pause > 0) {
    st.pause -= dt;
    st.frame = 0;
    return;
  }
  const target = NODES[st.to];
  const dx = target.x - st.x;
  const dy = target.y - st.y;
  const dist = Math.hypot(dx, dy);
  const stepLen = (WALK_SPEED * dt) / 1000;
  if (dist <= stepLen) {
    // Arrived: maybe stop facing down for a bit, then pick a neighbor
    // (not straight back, unless it's a dead end).
    st.x = target.x;
    st.y = target.y;
    const options = neighbors[st.to].filter((n) => n !== st.from);
    const next = pick(options.length ? options : neighbors[st.to], random);
    st.from = st.to;
    st.to = next;
    if (random() < PAUSE_CHANCE) {
      st.pause = PAUSE_MS[0] + random() * (PAUSE_MS[1] - PAUSE_MS[0]);
      st.dir = 'down';
      st.frame = 0;
      st.anim = 0;
    }
    return;
  }
  st.x += (dx / dist) * stepLen;
  st.y += (dy / dist) * stepLen;
  st.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  st.anim += dt;
  st.frame = WALK_CYCLE[Math.floor(st.anim / FRAME_MS) % WALK_CYCLE.length];
}
