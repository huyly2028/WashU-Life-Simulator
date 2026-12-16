// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useRef } from 'react';
import useFocusTrap from '../hooks/useFocusTrap.js';
import '../styles/Modal.css';

/**
 * "Are you sure?" before something that throws progress away (a new year
 * over a save, restarting). Sits above every other modal. Escape and Cancel
 * back out; focus starts on Cancel so Enter never destroys anything.
 */
export default function ConfirmDialog({ title, text, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null);
  useFocusTrap(ref, { onEscape: onCancel });
  return (
    <div className="modal-backdrop modal-backdrop--top">
      <div className="modal panel" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text" ref={ref}>
        <h2 id="confirm-title" className="modal__title">
          {title}
        </h2>
        <p id="confirm-text" className="modal__text">
          {text}
        </p>
        <div className="modal__actions">
          <button type="button" className="pixel-button pixel-button--quiet" onClick={onCancel} data-autofocus>
            Cancel
          </button>
          <button type="button" className="pixel-button" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
