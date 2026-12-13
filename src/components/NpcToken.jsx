import { NPCS } from '../data/npcs.js';
import { asset } from '../assets.js';
import { FRAME_W, FRAME_H } from './PlayerToken.jsx';

const ROWS = { down: 0, left: 1, right: 2, up: 3 };

// Which way the NPC faces, as a background-position (stand frame).
export const npcFacing = (dir, s) => `0px ${-ROWS[dir] * FRAME_H * s}px`;

/**
 * A named NPC standing on the map: a real <button> ("Talk to Poppy") with
 * their map sprite (same sheet layout as the player). (x, y) is the point
 * between their feet in map px. `waiting` shows the bouncing "!" bubble;
 * `bark` is a line to show in a speech bubble over their head.
 *
 * Facing is painted by the map's animation loop through `ref` (they turn to
 * the player while the talk prompt shows), so it isn't a prop.
 */
export default function NpcToken({ npcId, x, y, waiting, bark, scale: s, onActivate, ref }) {
  const npc = NPCS[npcId];
  return (
    <button
      type="button"
      className="npc"
      aria-label={`Talk to ${npc.name}`}
      data-npc={npcId}
      ref={ref}
      onClick={() => onActivate(npcId)}
      style={{
        left: Math.round(x - FRAME_W / 2) * s,
        top: Math.round(y - FRAME_H) * s,
        width: FRAME_W * s,
        height: FRAME_H * s,
        zIndex: Math.round(y),
        backgroundImage: `url(${asset(`npcs/${npc.sprite}.png`)})`,
        backgroundSize: `${48 * s}px ${96 * s}px`,
      }}
    >
      {waiting && (
        <span className="npc__alert" aria-hidden="true">
          !
        </span>
      )}
      {bark && (
        <span className="npc__bark" key={bark.key} role="status">
          {bark.text}
        </span>
      )}
    </button>
  );
}
