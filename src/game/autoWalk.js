// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Click-to-travel walks: the player follows a list of points at a constant
// speed, but long routes speed up so no walk takes longer than MAX_WALK_MS.
// Plain functions; the map's animation loop advances the walk each frame.

const AUTO_WALK_SPEED = 320; // map px per second
const MAX_WALK_MS = 1500;

// Facing for a step from a to b (route segments are mostly straight, so
// the larger axis decides).
export function segmentFacing(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) return dx > 0 ? 'right' : 'left';
  return dy < 0 ? 'up' : 'down';
}

// A walk along `route` (array of {x, y}). `target` says what happens at the
// end: { kind: 'enter', location } or { kind: 'talk', npcId }.
export function createAutoWalk(route, target) {
  const cum = [0];
  for (let i = 1; i < route.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y));
  }
  const total = cum[cum.length - 1];
  return {
    route,
    cum,
    total,
    target,
    elapsed: 0,
    duration: Math.min((total / AUTO_WALK_SPEED) * 1000, MAX_WALK_MS),
  };
}

// Where the walker is `walk.elapsed` ms in: { x, y, dir, done }.
export function sampleAutoWalk(walk) {
  const { route, cum, total } = walk;
  const n = route.length;
  if (n < 2 || walk.elapsed >= walk.duration) {
    return { ...route[n - 1], dir: n >= 2 ? segmentFacing(route[n - 2], route[n - 1]) : null, done: true };
  }
  const dist = (walk.elapsed / walk.duration) * total;
  let i = 0;
  while (i < n - 2 && dist > cum[i + 1]) i++;
  const a = route[i];
  const b = route[i + 1];
  const f = (dist - cum[i]) / (cum[i + 1] - cum[i] || 1);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dir: segmentFacing(a, b), done: false };
}
