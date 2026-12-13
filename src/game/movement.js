// Free walking with the keyboard. Plain functions; the map's animation loop
// calls them every frame.

export const WALK_SPEED = 64; // map px per second (4 tiles/s)
export const RUN_MULTIPLIER = 1.6; // while Shift is held

// Held directions ('up', 'down', 'left', 'right') -> a unit vector, so
// diagonals aren't faster than straight lines. Opposite keys cancel.
export function directionFromKeys(held) {
  const x = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
  const y = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

// The sprite faces the way it's moving; on diagonals left/right wins
// (the side-view rows read better than the back or front).
export function facingFor(dir, previous) {
  if (dir.x) return dir.x > 0 ? 'right' : 'left';
  if (dir.y) return dir.y > 0 ? 'down' : 'up';
  return previous;
}

/**
 * Moves `pos` (mutated) `dist` map px along `dir`. X and Y are tried
 * separately, so walking diagonally into a wall slides along it instead of
 * stopping dead. `canMove(from, to)` says whether a step is allowed.
 * A blocked step is retried shorter so the player ends up touching the
 * obstacle instead of stopping a pixel short.
 */
export function moveWithCollision(pos, dir, dist, canMove = () => true) {
  const tryAxis = (axis, delta) => {
    if (!delta) return;
    for (const f of [1, 0.5, 0.25]) {
      const next = { x: pos.x, y: pos.y };
      next[axis] += delta * f;
      if (canMove(pos, next)) {
        pos[axis] = next[axis];
        return;
      }
    }
  };
  tryAxis('x', dir.x * dist);
  tryAxis('y', dir.y * dist);
}

// How close (map px, feet to door) the player must be to enter a building.
export const DOOR_RANGE = 14;

// The nearest building in `buildings` whose door is within DOOR_RANGE of
// point p, or null.
export function nearestDoor(p, buildings) {
  let best = null;
  let bestDist = DOOR_RANGE;
  for (const b of buildings) {
    const d = Math.hypot(b.door.x - p.x, b.door.y - p.y);
    if (d <= bestDist) {
      best = b;
      bestDist = d;
    }
  }
  return best;
}
