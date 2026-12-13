import { useCallback, useEffect, useRef, useState } from 'react';
import { findRoute } from '../data/mapPaths.js';

const WALK_SPEED = 320; // map px per second
const MAX_WALK_MS = 1500; // long routes speed up so no walk takes longer
const FRAME_MS = 125; // walk cycle at 8 fps
const WALK_CYCLE = [0, 1, 0, 2]; // sheet columns: stand, A, stand, B

// Facing for a segment from a to b. Edges are always straight, so one of
// dx or dy is zero.
function facing(a, b) {
  if (b.x > a.x) return 'right';
  if (b.x < a.x) return 'left';
  return b.y < a.y ? 'up' : 'down';
}

/**
 * Animates the player along a route between two building doors.
 *
 * Returns:
 *   walkPos  {x, y} in whole map px while walking, else null
 *   pose     {dir, frame} for the sprite sheet
 *   walking  boolean
 *   start(from, to, onArrive)   begin a walk (instant if reduced motion)
 *   skip()                      jump to the end of the current walk
 *   posRef   ref to the latest position, for the camera to follow
 */
export default function useWalk({ reducedMotion }) {
  const [walkPos, setWalkPos] = useState(null);
  const [pose, setPose] = useState({ dir: 'down', frame: 0 });
  const walkRef = useRef(null);
  const posRef = useRef(null);

  const finish = useCallback(() => {
    const w = walkRef.current;
    if (!w) return;
    cancelAnimationFrame(w.raf);
    walkRef.current = null;
    posRef.current = null;
    setWalkPos(null);
    // Face along the last segment (matters when the walk was skipped).
    const n = w.route.length;
    setPose({ dir: facing(w.route[n - 2], w.route[n - 1]), frame: 0 });
    w.onArrive(w.to);
  }, []);

  const step = useCallback(
    (now) => {
      const w = walkRef.current;
      if (!w) return;
      const elapsed = now - w.start;
      const dist = Math.min(1, elapsed / w.duration) * w.total;

      // Find the segment that contains `dist` and interpolate along it.
      let i = 0;
      while (i < w.cum.length - 2 && dist > w.cum[i + 1]) i++;
      const a = w.route[i];
      const b = w.route[i + 1];
      const segLen = w.cum[i + 1] - w.cum[i] || 1;
      const f = (dist - w.cum[i]) / segLen;
      // Whole map pixels only, so the sprite never lands between pixels.
      const pos = { x: Math.round(a.x + (b.x - a.x) * f), y: Math.round(a.y + (b.y - a.y) * f) };

      posRef.current = pos;
      setWalkPos(pos);
      setPose({ dir: facing(a, b), frame: WALK_CYCLE[Math.floor(elapsed / FRAME_MS) % WALK_CYCLE.length] });

      if (elapsed >= w.duration) finish();
      else w.raf = requestAnimationFrame(step);
    },
    [finish],
  );

  const start = useCallback(
    (from, to, onArrive) => {
      const route = findRoute(from, to);
      const last = route[route.length - 1];
      if (reducedMotion || route.length < 2) {
        if (route.length >= 2) setPose({ dir: facing(route[route.length - 2], last), frame: 0 });
        onArrive(to);
        return;
      }
      // Cumulative distance at each route point.
      const cum = [0];
      for (let i = 1; i < route.length; i++) {
        cum.push(cum[i - 1] + Math.abs(route[i].x - route[i - 1].x) + Math.abs(route[i].y - route[i - 1].y));
      }
      const total = cum[cum.length - 1];
      walkRef.current = {
        route,
        cum,
        total,
        duration: Math.min((total / WALK_SPEED) * 1000, MAX_WALK_MS),
        start: performance.now(),
        to,
        onArrive,
        raf: 0,
      };
      posRef.current = { ...route[0] };
      setWalkPos({ ...route[0] });
      walkRef.current.raf = requestAnimationFrame(step);
    },
    [reducedMotion, step],
  );

  const isWalking = useCallback(() => walkRef.current !== null, []);

  useEffect(() => () => cancelAnimationFrame(walkRef.current?.raf), []);

  return { walkPos, pose, walking: walkPos !== null, start, skip: finish, isWalking, posRef };
}
