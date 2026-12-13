import { useCallback, useEffect, useRef, useState } from 'react';

// How quickly a gliding camera closes the gap to its target. The camera
// covers ~63% of the remaining distance every SMOOTH_MS, so it eases out
// regardless of frame rate.
const SMOOTH_MS = 90;

/**
 * The map camera. The camera position is the top-left corner of the visible
 * area, in screen px of the scaled map. It can:
 *   - jumpTo(point): center on a map point instantly
 *   - glideTo(point): ease toward a map point
 *   - follow(getPoint): keep easing toward a moving point (the walking player)
 *   - panBy(dx, dy): move directly (drag to pan); cancels any glide/follow
 * Positions are always clamped, and rounded to whole pixels for rendering
 * so the pixel art doesn't shimmer.
 *
 * `insets` ({ top, right, bottom, left }, screen px) is how much of the view
 * is covered by UI (the HUD, the open location panel). "Centered" means
 * centered in the uncovered area, and the camera may push the map past its
 * edge by up to that inset, so nothing on the map is ever stuck under UI.
 */
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

export default function useCamera({ scale, view, worldW, worldH, insets = NO_INSETS, reducedMotion = false }) {
  const [cam, setCam] = useState({ x: 0, y: 0 });
  const camRef = useRef({ x: 0, y: 0 }); // exact (float) position
  const targetRef = useRef(null); // where a glide is heading
  const followRef = useRef(null); // () => map point, while following
  const rafRef = useRef(0);
  const lastTimeRef = useRef(0);

  // Latest sizes, readable from the animation loop without re-subscribing.
  const sizes = useRef({ scale, view, worldW, worldH, insets });
  sizes.current = { scale, view, worldW, worldH, insets };

  const clamp = useCallback((x, y) => {
    const { view: v, worldW: ww, worldH: wh, insets: i } = sizes.current;
    // Allowed range: from showing the map's start just past the near inset
    // to showing its end just before the far inset. If the map is smaller
    // than the uncovered area, center it there.
    const axis = (pos, viewSize, worldSize, near, far) => {
      const min = -near;
      const max = worldSize - viewSize + far;
      return max < min ? (min + max) / 2 : Math.min(Math.max(pos, min), max);
    };
    return { x: axis(x, v.w, ww, i.left, i.right), y: axis(y, v.h, wh, i.top, i.bottom) };
  }, []);

  // Camera position that puts a map point in the middle of the uncovered view.
  const centeredOn = useCallback(
    (p) => {
      const { scale: s, view: v, insets: i } = sizes.current;
      const cx = i.left + (v.w - i.left - i.right) / 2;
      const cy = i.top + (v.h - i.top - i.bottom) / 2;
      return clamp(p.x * s - cx, p.y * s - cy);
    },
    [clamp],
  );

  const commit = useCallback(() => {
    const { x, y } = camRef.current;
    setCam((prev) => {
      const next = { x: Math.round(x), y: Math.round(y) };
      return prev.x === next.x && prev.y === next.y ? prev : next;
    });
  }, []);

  const tick = useCallback(
    (now) => {
      const dt = Math.min(64, now - (lastTimeRef.current || now));
      lastTimeRef.current = now;
      if (followRef.current) targetRef.current = centeredOn(followRef.current());

      const target = targetRef.current;
      if (target) {
        const k = 1 - Math.exp(-dt / SMOOTH_MS);
        const c = camRef.current;
        c.x += (target.x - c.x) * k;
        c.y += (target.y - c.y) * k;
        if (!followRef.current && Math.abs(target.x - c.x) < 0.5 && Math.abs(target.y - c.y) < 0.5) {
          camRef.current = { ...target };
          targetRef.current = null;
        }
        commit();
      }

      if (targetRef.current || followRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    },
    [centeredOn, commit],
  );

  const ensureLoop = useCallback(() => {
    if (!rafRef.current) {
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const jumpTo = useCallback(
    (p) => {
      targetRef.current = null;
      camRef.current = centeredOn(p);
      commit();
    },
    [centeredOn, commit],
  );

  const glideTo = useCallback(
    (p) => {
      if (reducedMotion) return jumpTo(p);
      targetRef.current = centeredOn(p);
      ensureLoop();
    },
    [centeredOn, ensureLoop, jumpTo, reducedMotion],
  );

  const follow = useCallback(
    (getPoint) => {
      followRef.current = getPoint;
      ensureLoop();
    },
    [ensureLoop],
  );

  // Stop following but finish easing to the last target.
  const stopFollow = useCallback(() => {
    if (followRef.current) targetRef.current = centeredOn(followRef.current());
    followRef.current = null;
  }, [centeredOn]);

  const panBy = useCallback(
    (dx, dy) => {
      followRef.current = null;
      targetRef.current = null;
      const c = camRef.current;
      camRef.current = clamp(c.x - dx, c.y - dy);
      commit();
    },
    [clamp, commit],
  );

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return { cam, jumpTo, glideTo, follow, stopFollow, panBy };
}
