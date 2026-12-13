import { useRef } from 'react';
import useFocusTrap from '../hooks/useFocusTrap.js';
import '../styles/Modal.css';

/**
 * Shown after the last calendar day. Placeholder until the endings screen
 * (Ending.jsx) arrives in Phase 4.
 */
export default function YearOver({ onRestart }) {
  const ref = useRef(null);
  useFocusTrap(ref);
  return (
    <div className="modal-backdrop">
      <div className="modal panel" role="dialog" aria-modal="true" aria-labelledby="year-over-title" ref={ref}>
        <p className="modal__kicker">Freshman year</p>
        <h2 id="year-over-title" className="modal__title">
          That&rsquo;s a wrap
        </h2>
        <p className="modal__text">[Placeholder: endings and epilogues arrive in Phase 4]</p>
        <div className="modal__actions">
          <button type="button" className="pixel-button" onClick={onRestart} data-autofocus>
            Start a new year
          </button>
        </div>
      </div>
    </div>
  );
}
