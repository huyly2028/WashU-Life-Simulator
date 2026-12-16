// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { CONTROLS_HINT, CONTROLS_HINT_TOUCH, isTouchOnly } from '../game/controls.js';
import '../styles/ControlsHint.css';

/**
 * One-time controls hint along the bottom of the screen on the first day.
 * App hides it once the player enters a building (they've got it by then)
 * or closes it.
 */
export default function ControlsHint({ onClose }) {
  return (
    <div className="controls-hint panel" role="note">
      <p className="controls-hint__text">{isTouchOnly() ? CONTROLS_HINT_TOUCH : CONTROLS_HINT}</p>
      <button type="button" className="pixel-button pixel-button--icon controls-hint__close" aria-label="Hide controls hint" onClick={onClose}>
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}
