// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Camera math for the map viewport. Plain functions with no React, called
// from the map's single animation loop.
//
// The camera position is the top-left corner of the visible area, in screen
// px of the scaled map. `view` describes the viewport:
//   { scale, w, h, worldW, worldH, insets: { top, right, bottom, left }, cover }
// `insets` is how much of the screen the HUD and the open panel cover.
// "Centered" means centered in the uncovered area, and the camera may push
// the map past its edge by up to that inset, so nothing on the map is ever
// stuck under UI.

// How far behind the player the camera trails. It covers ~63% of the
// remaining distance every SMOOTH_MS, which feels the same at any frame rate.
const SMOOTH_MS = 110;

export function clampCamera(x, y, view) {
  const { w, h, worldW, worldH, insets: i } = view;
  // From showing the map's start just past the near inset to showing its
  // end just before the far inset. If the map is smaller than the uncovered
  // area, center it there.
  const axis = (pos, viewSize, worldSize, near, far) => {
    const min = -near;
    const max = worldSize - viewSize + far;
    return max < min ? (min + max) / 2 : Math.min(Math.max(pos, min), max);
  };
  return { x: axis(x, w, worldW, i.left, i.right), y: axis(y, h, worldH, i.top, i.bottom) };
}

// How far right of a covering panel a point is kept (screen px): room for a
// sprite and a little air.
const COVER_GAP = 40;

// Camera position that puts a map point in the middle of the uncovered view.
// `view.cover` (optional) is a panel in the top-left corner that doesn't
// span the whole side (the Today list), as { right, top, bottom } in screen
// px: if the point would end up under it, the camera slides so the point
// sits just right of it, even past the map's edge. Otherwise the map keeps
// its usual edges.
export function centeredOn(point, view) {
  const { scale, w, h, insets: i, cover } = view;
  const cx = i.left + (w - i.left - i.right) / 2;
  const cy = i.top + (h - i.top - i.bottom) / 2;
  const cam = clampCamera(point.x * scale - cx, point.y * scale - cy, view);
  if (cover) {
    const sx = point.x * scale - cam.x;
    const sy = point.y * scale - cam.y;
    if (sy > cover.top - COVER_GAP && sy < cover.bottom + COVER_GAP && sx < cover.right + COVER_GAP) {
      cam.x = point.x * scale - (cover.right + COVER_GAP);
    }
  }
  return cam;
}

// Move `cam` (mutated) part of the way toward `target` for a frame of dt ms.
export function easeToward(cam, target, dt) {
  const k = 1 - Math.exp(-dt / SMOOTH_MS);
  cam.x += (target.x - cam.x) * k;
  cam.y += (target.y - cam.y) * k;
  if (Math.abs(target.x - cam.x) < 0.25) cam.x = target.x;
  if (Math.abs(target.y - cam.y) < 0.25) cam.y = target.y;
}
