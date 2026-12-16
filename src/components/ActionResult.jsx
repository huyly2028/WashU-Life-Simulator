// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import EffectChips from './EffectChips.jsx';
import '../styles/ActionResult.css';

/**
 * A short card at the bottom of the screen after an action that has a result
 * line (data/locations.js `result`) or a note about what changed its effects
 * (too tired, weather). Fades away by itself; it never blocks the map.
 *
 * Props:
 *   result  { key, label, text, notes: [string], effects } or null
 */
export default function ActionResult({ result }) {
  return (
    <div className="action-result-region" aria-live="polite">
      {result && (
        <div className="action-result panel" key={result.key}>
          <p className="action-result__label">{result.label}</p>
          {result.text && <p className="action-result__text">{result.text}</p>}
          {result.notes?.map((n) => (
            <p key={n} className="action-result__note">
              {n}
            </p>
          ))}
          <EffectChips effects={result.effects} />
        </div>
      )}
    </div>
  );
}
