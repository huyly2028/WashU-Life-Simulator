// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { STATS } from '../data/stats.js';
import { asset } from '../assets.js';
import '../styles/EffectChips.css';

// Real minus sign, so "−8" lines up with "+8".
export const formatDelta = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);

/**
 * Stat changes as small chips: icon + signed number, green for gains and
 * red for losses. Used for action previews and, later, revealed encounter
 * effects. Stats are listed in HUD order.
 *
 * Built from spans (not a list) so it can sit inside a <button>. Each icon's
 * alt text is the stat name, so a screen reader hears "Smarts +10".
 */
export default function EffectChips({ effects = {} }) {
  const entries = STATS.filter((s) => effects[s.id]);
  if (!entries.length) return null;
  return (
    <span className="effect-chips">
      {entries.map(({ id, label }) => {
        const v = effects[id];
        return (
          <span key={id} className={`effect-chip ${v > 0 ? 'is-up' : 'is-down'}`}>
            <img src={asset(`icons/${id}.png`)} alt={label} width="32" height="32" />
            {formatDelta(v)}
          </span>
        );
      })}
    </span>
  );
}
