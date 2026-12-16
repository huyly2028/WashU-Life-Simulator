// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { asset } from '../assets.js';

// Sprite sheet layout (public/assets/sprites/player.png, 48x96):
// 16x24 frames; rows top to bottom are down, left, right, up;
// columns are stand, walk A, walk B.
export const FRAME_W = 16;
export const FRAME_H = 24;
const ROWS = { down: 0, left: 1, right: 2, up: 3 };
const SHEET = asset('sprites/player.png');

// Position and frame styles for a player state { x, y, dir, frame } (x, y
// is the point between the feet in map px). Whole map pixels only, so the
// sprite never lands between pixels. z-index is the feet's y, the same rule
// as everything else on the map (z = bottom edge), so the player tucks
// behind things lower on the screen and re-sorts as it walks.
export function playerStyle(p, s) {
  return {
    left: `${Math.round(p.x - FRAME_W / 2) * s}px`,
    top: `${Math.round(p.y - FRAME_H) * s}px`,
    zIndex: String(Math.round(p.y)),
    backgroundPosition: `${-p.frame * FRAME_W * s}px ${-ROWS[p.dir] * FRAME_H * s}px`,
  };
}

// Writes those styles straight to the element. The map's animation loop
// calls this every frame instead of re-rendering React.
export function paintPlayer(el, p, s) {
  const style = playerStyle(p, s);
  for (const key in style) if (el.style[key] !== style[key]) el.style[key] = style[key];
}

/**
 * The player sprite, animated with background-position steps. `player` is
 * read when React renders (scale changes, etc.); between renders the
 * animation loop paints it through `ref`.
 */
export default function PlayerToken({ player, scale: s, ref }) {
  return (
    <div
      className="player"
      aria-hidden="true"
      ref={ref}
      style={{
        width: FRAME_W * s,
        height: FRAME_H * s,
        backgroundImage: `url(${SHEET})`,
        backgroundSize: `${48 * s}px ${96 * s}px`,
        ...playerStyle(player, s),
      }}
    />
  );
}
