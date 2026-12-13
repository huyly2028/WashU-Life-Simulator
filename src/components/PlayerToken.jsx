import { asset } from '../assets.js';

// Sprite sheet layout (public/assets/sprites/player.png, 48x96):
// 16x24 frames; rows top to bottom are down, left, right, up;
// columns are stand, walk A, walk B.
export const FRAME_W = 16;
export const FRAME_H = 24;
const ROWS = { down: 0, left: 1, right: 2, up: 3 };
const SHEET = asset('sprites/player.png');

/**
 * The player sprite. (x, y) is the point between its feet in map pixels;
 * the frame is drawn so its bottom center lands there. `frame` is the
 * sheet column (0 stand, 1 walk A, 2 walk B).
 *
 * z-index is the feet's y, the same rule the map uses for everything
 * else (z = bottom edge), so the player tucks behind things lower on the
 * screen and in front of things higher up, and re-sorts as it walks.
 */
export default function PlayerToken({ x, y, dir = 'down', frame = 0, scale }) {
  const s = scale;
  return (
    <div
      className="player"
      aria-hidden="true"
      style={{
        left: Math.round(x - FRAME_W / 2) * s,
        top: Math.round(y - FRAME_H) * s,
        width: FRAME_W * s,
        height: FRAME_H * s,
        zIndex: Math.round(y),
        backgroundImage: `url(${SHEET})`,
        backgroundSize: `${48 * s}px ${96 * s}px`,
        backgroundPosition: `${-frame * FRAME_W * s}px ${-ROWS[dir] * FRAME_H * s}px`,
      }}
    />
  );
}
