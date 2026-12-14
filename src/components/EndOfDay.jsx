import { useRef, useState } from 'react';
import { CALENDAR } from '../data/calendar.js';
import { formatClock, formatDate } from '../format.js';
import { windDownLine } from '../data/windDown.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import EffectChips from './EffectChips.jsx';
import '../styles/Modal.css';

/**
 * "Lights out" card at the end of a day. Shows bedtime and what sleep and
 * the nightly drain will do (effects up front, like actions), plus which
 * day is next (its flavor line is on the DayTransition card). The wind-down
 * line (data/windDown.js) depends on bedtime and is picked once per card.
 *
 * Props:
 *   outcome     selectors.sleepOutcome(state): { bedtime, effects }
 *   dayIndex    today's index, to name tomorrow
 *   early       true if the player chose to end the day with actions left;
 *               then "Not yet" (and Escape) can cancel
 *   onSleep     go to bed
 *   onCancel    back to the map (only when early)
 */
export default function EndOfDay({ outcome, dayIndex, early, onSleep, onCancel }) {
  const ref = useRef(null);
  // Cancelling returns focus to where it was; sleeping lets App move focus
  // to Your Room, where the player wakes up.
  useFocusTrap(ref, { onEscape: early ? onCancel : undefined, restoreFocus: early });
  const tomorrow = CALENDAR[dayIndex + 1];
  // Picked when the card opens, so it doesn't change on every re-render.
  const [line] = useState(() => windDownLine(outcome.bedtime));

  return (
    <div className={`modal-backdrop${early ? '' : ' modal-backdrop--delayed'}`}>
      <div className="modal panel" role="dialog" aria-modal="true" aria-labelledby="end-of-day-title" ref={ref}>
        <p className="modal__kicker">{early ? 'Calling it a night' : 'Day over'}</p>
        <h2 id="end-of-day-title" className="modal__title">
          Lights out at {formatClock(outcome.bedtime)}
        </h2>
        <p className="modal__text">{line}</p>

        <div className="modal__section">
          <h3 className="modal__label">Overnight</h3>
          <EffectChips effects={outcome.effects} />
        </div>

        {tomorrow && (
          <p className="modal__next">
            Tomorrow: <strong>{tomorrow.name}</strong> · {formatDate(tomorrow.date)}
          </p>
        )}

        <div className="modal__actions">
          {early && (
            <button type="button" className="pixel-button pixel-button--quiet" onClick={onCancel}>
              Not yet
            </button>
          )}
          <button type="button" className="pixel-button" onClick={onSleep} data-autofocus>
            Sleep
          </button>
        </div>
      </div>
    </div>
  );
}
