// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// What the player can't walk through, built once from the map layout.
// All boxes are { x, y, w, h } in map px (x, y = top-left corner).
//
// Only the player's feet collide: a small box at the bottom center of the
// sprite. That's what makes the 3/4 view work: the player can walk behind
// a roof or a tree crown (they're drawn on top, by the depth sort) but not
// through a wall or a trunk.

import { BUILDINGS, FILLER_BUILDINGS, SCENERY, MAP_WIDTH, MAP_HEIGHT } from '../data/mapLayout.js';

const FEET_W = 8;
const FEET_H = 4;

// The feet box for a player standing at (x, y) (the point between the feet).
export const feetBox = (x, y) => ({ x: x - FEET_W / 2, y: y - FEET_H, w: FEET_W, h: FEET_H });

// Buildings block their bottom FOOTPRINT_H px of wall.
const FOOTPRINT_H = 20;

// Some sprites have transparent columns at the sides and transparent rows
// (or a few px of shadow) under the wall. Measured from the PNGs, so the
// footprint matches the wall you can see: [left, right, below] in px.
const SPRITE_INSETS = {
  your_room: [2, 2, 7],
  bears_den: [2, 2, 7],
  brookings: [3, 3, 5],
  olin: [4, 4, 5],
  sumers: [2, 2, 7],
  village: [2, 2, 6],
  chapter_house: [4, 3, 6],
  duc: [2, 1, 1],
  dorm: [1, 1, 1],
  hall_a: [1, 1, 1],
  hall_b: [1, 1, 1],
  frat_house: [2, 2, 1],
};

/**
 * The y where a sprite visibly meets the ground: its bottom edge, minus any
 * empty rows under a building's wall. Used both for collision and for depth
 * sorting. If buildings sorted by their image's bottom edge instead, a player
 * standing against the front wall (feet just above that edge) would be drawn
 * behind the building, with only their feet showing below it.
 */
export function groundY(item) {
  return item.bottom - (SPRITE_INSETS[item.sprite]?.[2] ?? 0);
}

function footprint(b) {
  const [left, right] = SPRITE_INSETS[b.sprite] ?? [0, 0];
  const base = groundY(b);
  return { x: b.x + left, y: base - FOOTPRINT_H, w: b.w - left - right, h: FOOTPRINT_H };
}

// Small scenery: the solid part, relative to the sprite's bottom-left
// corner (dy counts up from the sprite's bottom edge). Also measured from
// the art. Bushes aren't in the spec's list but block like flower beds,
// since walking through one looks wrong.
const SCENERY_SOLID = {
  tree: { dx: 13, dy: 6, w: 6, h: 4 }, // trunk (two shadow rows below it stay walkable)
  tree_fall: { dx: 13, dy: 6, w: 6, h: 4 },
  pine: { dx: 6, dy: 5, w: 4, h: 4 },
  lamp: { dx: 5, dy: 4, w: 6, h: 4 }, // post base
  bench: { dx: 1, dy: 7, w: 14, h: 7 },
  flowers: { dx: 0, dy: 10, w: 16, h: 10 }, // flower bed
  bush: { dx: 1, dy: 7, w: 14, h: 6 },
};

function solidPart(item) {
  const s = SCENERY_SOLID[item.sprite];
  return s && { x: item.x + s.dx, y: item.bottom - s.dy, w: s.w, h: s.h };
}

export const COLLIDERS = [
  ...BUILDINGS.map(footprint),
  ...FILLER_BUILDINGS.map(footprint),
  ...SCENERY.map(solidPart).filter(Boolean),
];

// How far the feet may go: inside the map, with room for the head at the top.
const BOUNDS = { minX: FEET_W / 2, maxX: MAP_WIDTH - FEET_W / 2, minY: 20, maxY: MAP_HEIGHT };

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const inBounds = (p) => p.x >= BOUNDS.minX && p.x <= BOUNDS.maxX && p.y >= BOUNDS.minY && p.y <= BOUNDS.maxY;

// Whether the feet at point p touch anything solid.
export function isBlocked(p) {
  if (!inBounds(p)) return true;
  const box = feetBox(p.x, p.y);
  return COLLIDERS.some((c) => overlaps(box, c));
}

/**
 * Whether the player may step from `from` to `to`. A step is refused if it
 * makes the feet touch something they weren't already touching. Anything
 * already overlapped is ignored, so a player who somehow ends up inside a
 * collider (e.g. an auto-walk cancelled on its way to a path) can always
 * walk back out instead of getting stuck.
 */
export function canMove(from, to) {
  if (!inBounds(to) && inBounds(from)) return false;
  const before = feetBox(from.x, from.y);
  const after = feetBox(to.x, to.y);
  return COLLIDERS.every((c) => !overlaps(after, c) || overlaps(before, c));
}
