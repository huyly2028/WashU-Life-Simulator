// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { NPCS } from '../data/npcs.js';
import { asset } from '../assets.js';
import '../styles/Portrait.css';

// Frame order in every portrait sheet (portraits/<id>.png, 192x64).
const FRAMES = ['neutral', 'happy', 'upset'];

/**
 * NPC portrait from its sheet: three 64x64 frames (neutral, happy, upset)
 * side by side, shown at 2x (128px) by default or 1x with size="small"
 * (the ending screen). The frame is picked with background-position, and a
 * change of expression gives a one-step hop so it reads as a reaction.
 */
export default function Portrait({ npcId, expression = 'neutral', size }) {
  const npc = NPCS[npcId];
  const frame = Math.max(0, FRAMES.indexOf(expression));
  return (
    <div
      // Re-keying on the expression restarts the hop animation.
      key={expression}
      className={`portrait portrait--${expression}${size === 'small' ? ' portrait--small' : ''}`}
      style={{
        backgroundImage: `url(${asset(`portraits/${npc?.portrait ?? npcId}.png`)})`,
        '--frame': frame,
      }}
      aria-hidden="true"
    />
  );
}

/**
 * A tiny face for lists and map arrows: a 32x32 crop of the neutral frame at
 * 1x (whole pixels, no scaling), centered on the face.
 */
export function MiniPortrait({ npcId }) {
  const npc = NPCS[npcId];
  return (
    <span
      className="mini-portrait"
      style={{ backgroundImage: `url(${asset(`portraits/${npc?.portrait ?? npcId}.png`)})` }}
      aria-hidden="true"
    />
  );
}
