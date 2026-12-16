// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useRef, useState } from 'react';
import { CONTROLS_HINT, CONTROLS_HINT_TOUCH, isTouchOnly } from '../game/controls.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import '../styles/Modal.css';
import '../styles/GameMenu.css';

/**
 * The in-game menu (HUD button, or Escape on the map): resume, save and quit
 * to the title, restart the year (asks first), and transfer codes to move a
 * save to another browser.
 *
 * Props:
 *   storageOk    false if this browser can't save (shown as a note)
 *   testing      true on a testing URL: this year saves separately
 *   getCode      () => the current save as a transfer code
 *   onLoadCode   (text) => true if it was a valid save and is now loaded
 *   onResume, onSaveQuit, onRestart
 */
export default function GameMenu({ storageOk, testing, getCode, onLoadCode, onResume, onSaveQuit, onRestart }) {
  const ref = useRef(null);
  useFocusTrap(ref, { onEscape: onResume });
  const [confirmRestart, setConfirmRestart] = useState(false);
  // Transfer code: 'idle' | 'copied' | 'manual' (clipboard refused: show the
  // code to copy by hand); loading: the paste box and its error.
  const [copy, setCopy] = useState({ status: 'idle', code: '' });
  const [loading, setLoading] = useState(false);
  const [pasted, setPasted] = useState('');
  const [loadError, setLoadError] = useState(false);

  const copyCode = async () => {
    const code = getCode();
    try {
      await navigator.clipboard.writeText(code);
      setCopy({ status: 'copied', code });
    } catch {
      setCopy({ status: 'manual', code });
    }
  };

  const loadCode = (e) => {
    e.preventDefault();
    if (!onLoadCode(pasted)) setLoadError(true);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal game-menu panel" role="dialog" aria-modal="true" aria-labelledby="menu-title" ref={ref}>
        <p className="modal__kicker">Paused</p>
        <h2 id="menu-title" className="modal__title">
          Menu
        </h2>

        <div className="game-menu__main">
          <button type="button" className="pixel-button" onClick={onResume} data-autofocus>
            Resume
          </button>
          <button type="button" className="pixel-button pixel-button--quiet" onClick={onSaveQuit}>
            {storageOk ? 'Save & quit to title' : 'Quit to title'}
          </button>
          <button type="button" className="pixel-button pixel-button--quiet" onClick={() => setConfirmRestart(true)}>
            Restart year
          </button>
        </div>
        {!storageOk && <p className="game-menu__note">Saving is unavailable in this browser.</p>}
        {storageOk && testing && (
          <p className="game-menu__note">Testing URL: this year saves separately and won&apos;t touch your real save.</p>
        )}

        <div className="modal__section">
          <h3 className="modal__label">Move your save</h3>
          <p className="game-menu__help">Copy a code here, then load it in another browser or device.</p>
          <div className="game-menu__row">
            <button type="button" className="pixel-button pixel-button--quiet" onClick={copyCode}>
              {copy.status === 'copied' ? 'Copied ✓' : 'Copy save code'}
            </button>
            <button
              type="button"
              className="pixel-button pixel-button--quiet"
              aria-expanded={loading}
              onClick={() => setLoading((l) => !l)}
            >
              Load save code
            </button>
          </div>
          {copy.status === 'manual' && (
            <label className="game-menu__field">
              <span>Copy this code:</span>
              <textarea readOnly rows={3} value={copy.code} onFocus={(e) => e.target.select()} />
            </label>
          )}
          {loading && (
            <form className="game-menu__field" onSubmit={loadCode}>
              <label htmlFor="save-code">Paste a save code:</label>
              <textarea
                id="save-code"
                rows={3}
                value={pasted}
                spellCheck={false}
                autoComplete="off"
                aria-invalid={loadError}
                aria-describedby={loadError ? 'save-code-error' : undefined}
                onChange={(e) => {
                  setPasted(e.target.value);
                  setLoadError(false);
                }}
              />
              {loadError && (
                <p id="save-code-error" className="game-menu__error" role="alert">
                  That code doesn&apos;t look like a save from this game.
                </p>
              )}
              <button type="submit" className="pixel-button" disabled={!pasted.trim()}>
                Load
              </button>
            </form>
          )}
        </div>

        <p className="game-menu__controls">{isTouchOnly() ? CONTROLS_HINT_TOUCH : CONTROLS_HINT}</p>
      </div>

      {confirmRestart && (
        <ConfirmDialog
          title="Restart the year?"
          text="You'll go back to Move-In Day and lose this year's progress."
          confirmLabel="Restart"
          onConfirm={onRestart}
          onCancel={() => setConfirmRestart(false)}
        />
      )}
    </div>
  );
}
