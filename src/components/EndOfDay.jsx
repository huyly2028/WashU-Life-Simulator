// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useRef, useState } from 'react';
import { CALENDAR } from '../data/calendar.js';
import { formatDate } from '../format.js';
import { windDownLine } from '../data/windDown.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import EffectChips, { formatDelta } from './EffectChips.jsx';
import { OBLIGATION_SKIP_STANDING } from '../data/rules.js';
import { orgName } from '../state/orgs.js';
import '../styles/Modal.css';

// The card's title for each kind of night (selectors.sleepOutcome).
const NIGHT_TITLES = { early: 'Early night', normal: 'Day over', late: 'Late night' };

/**
 * "Lights out" card at the end of a day. Shows the kind of night (early,
 * normal, late) and what sleep and the nightly drain will do (effects up
 * front, like actions), plus which day is next (its flavor line is on the
 * DayTransition card). The wind-down line (data/windDown.js) depends on the
 * kind of night and is picked once per card.
 *
 * Props:
 *   outcome     selectors.sleepOutcome(state): { night, effects }
 *   dayIndex    today's index, to name tomorrow
 *   missed      required club/chapter events skipped today (orgs.js
 *               obligationsToday, not done): each costs standing tonight
 *   early       true if the player chose to end the day with actions left;
 *               then "Not yet" (and Escape) can cancel
 *   onSleep     go to bed
 *   onCancel    back to the map (only when early)
 */
export default function EndOfDay({ outcome, dayIndex, missed = [], early, onSleep, onCancel }) {
  const ref = useRef(null);
  // Cancelling returns focus to where it was; sleeping lets App move focus
  // to Your Room, where the player wakes up.
  useFocusTrap(ref, { onEscape: early ? onCancel : undefined, restoreFocus: early });
  const tomorrow = CALENDAR[dayIndex + 1];
  // Picked when the card opens, so it doesn't change on every re-render.
  const [line] = useState(() => windDownLine(outcome.night));

  return (
    <div className={`modal-backdrop${early ? '' : ' modal-backdrop--delayed'}`}>
      <div className="modal panel" role="dialog" aria-modal="true" aria-labelledby="end-of-day-title" ref={ref}>
        <p className="modal__kicker">{early ? 'Calling it a night' : 'Lights out'}</p>
        <h2 id="end-of-day-title" className="modal__title">
          {NIGHT_TITLES[outcome.night]}
        </h2>
        <p className="modal__text">{line}</p>

        <div className="modal__section">
          <h3 className="modal__label">Overnight</h3>
          <EffectChips effects={outcome.effects} />
        </div>

        {missed.length > 0 && (
          <div className="modal__section modal__section--warn">
            <h3 className="modal__label">Skipped today</h3>
            <ul className="end-of-day__missed">
              {missed.map((o) => (
                <li key={o.action.id}>
                  {o.action.label}
                  <span className="end-of-day__penalty">
                    {orgName(o.org)} standing {formatDelta(-OBLIGATION_SKIP_STANDING)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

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
