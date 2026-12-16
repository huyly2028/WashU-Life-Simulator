// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { NPCS } from '../data/npcs.js';
import { asset } from '../assets.js';
import { FRAME_W, FRAME_H } from './PlayerToken.jsx';

const ROWS = { down: 0, left: 1, right: 2, up: 3 };

// Which way the NPC faces, as a background-position (stand frame).
export const npcFacing = (dir, s) => `0px ${-ROWS[dir] * FRAME_H * s}px`;

/**
 * A named NPC standing on the map: a real <button> ("Talk to Poppy") with
 * their map sprite (same sheet layout as the player). (x, y) is the point
 * between their feet in map px. Their "!" and speech bubble are drawn
 * separately by NpcOverhead, above the time-of-day tint.
 *
 * Facing is painted by the map's animation loop through `ref` (they turn to
 * the player while the talk prompt shows), so it isn't a prop.
 */
export default function NpcToken({ npcId, x, y, scale: s, onActivate, ref }) {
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
    />
  );
}

/**
 * What floats over an NPC's head: the bouncing "!" when they have something
 * to say (`waiting`) and the speech bubble for a bark. A box the size of
 * their sprite, drawn in a layer above the map's lighting so bubbles keep
 * their colors in the evening. Never clickable.
 */
export function NpcOverhead({ x, y, waiting, bark, scale: s }) {
  if (!waiting && !bark) return null;
  return (
    <div
      className="npc-overhead"
      style={{
        left: Math.round(x - FRAME_W / 2) * s,
        top: Math.round(y - FRAME_H) * s,
        width: FRAME_W * s,
        height: FRAME_H * s,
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
    </div>
  );
}
