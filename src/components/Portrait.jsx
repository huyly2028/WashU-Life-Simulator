import { NPCS } from '../data/npcs.js';
import '../styles/Portrait.css';

/**
 * NPC portrait at its final size (64x64 art shown at 2x). The portrait
 * sheets aren't drawn yet, so this is the placeholder from the spec: a
 * colored square with the NPC's initial. `expression` ('neutral', 'happy',
 * 'upset') already drives it, as a border color and a small mark, so the
 * real sheets can drop in by switching to background-position frames.
 * `size="small"` is the 1x (64px) version used on the ending screen.
 */
export default function Portrait({ npcId, expression = 'neutral', size }) {
  const npc = NPCS[npcId];
  const sizeClass = size === 'small' ? ' portrait--small' : '';
  return (
    <div className={`portrait portrait--${expression}${sizeClass}`} data-npc={npcId} aria-hidden="true">
      <span className="portrait__initial">{npc?.name?.[0] ?? '?'}</span>
      {expression !== 'neutral' && <span className="portrait__mark">{expression === 'happy' ? '♥' : '!'}</span>}
    </div>
  );
}
