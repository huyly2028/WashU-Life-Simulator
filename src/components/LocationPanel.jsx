import { useEffect, useRef } from 'react';
import { LOCATIONS } from '../data/locations.js';
import EffectChips, { formatDelta } from './EffectChips.jsx';
import { orgName, orgOfAction } from '../state/orgs.js';
import '../styles/LocationPanel.css';

const formatHours = (h) => `${h} hr${h === 1 ? '' : 's'}`;

/**
 * Side panel (bottom sheet on phones) for the building the player is at.
 * Lists that location's actions with duration and effects up front so the
 * player can plan. Not a modal: the map stays usable behind it. Club and
 * chapter actions carry a badge with the org and the standing they add;
 * today's required event is marked with a red "!" stripe.
 *
 * Props:
 *   locationId  which location to show
 *   actions     from selectors.locationActions(): each action plus
 *               { available, reason }
 *   goal        today's daily goal (DAY_GOALS) if it's here and not done
 *               yet, else null: any action here completes it
 *   onChoose    called with an action id
 *   onClose     close the panel
 *   ref         forwarded to the panel element (App measures it)
 */
export default function LocationPanel({ locationId, actions, goal, onChoose, onClose, ref }) {
  const loc = LOCATIONS[locationId];
  const titleRef = useRef(null);

  // Move focus into the panel when it opens (or switches location) so
  // keyboard and screen-reader users land on the new content.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [locationId]);

  return (
    <aside className="location-panel panel" aria-labelledby="location-panel-title" ref={ref}>
      <header className="location-panel__header">
        <div>
          <p className="location-panel__place">{loc.place}</p>
          <h2 id="location-panel-title" className="location-panel__title" tabIndex={-1} ref={titleRef}>
            {loc.name}
          </h2>
        </div>
        <button type="button" className="pixel-button pixel-button--icon" aria-label="Close" onClick={onClose}>
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <p className="location-panel__blurb">{loc.blurb}</p>

      {goal && (
        <div className="location-panel__goal">
          <p>
            <strong>Today's goal:</strong> {goal.text}. Any action here completes it.
          </p>
          <EffectChips effects={goal.reward} />
        </div>
      )}

      {actions.length ? (
        <ul className="action-list">
          {actions.map((a) => {
            const org = orgOfAction(a);
            return (
              <li key={a.id}>
                <button
                  type="button"
                  className={`action-card${org ? ' action-card--org' : ''}${a.obligation ? ' action-card--required' : ''}`}
                  disabled={!a.available}
                  onClick={() => onChoose(a.id)}
                >
                  {org && (
                    <span className="action-card__badge">
                      {orgName(org)}
                      {a.standing ? <span className="action-card__standing"> · {formatDelta(a.standing)} standing</span> : null}
                    </span>
                  )}
                  <span className="action-card__top">
                    <span className="action-card__label">{a.label}</span>
                    <span className="action-card__hours">{formatHours(a.hours)}</span>
                  </span>
                  <span className="action-card__text">{a.text}</span>
                  <EffectChips effects={a.effects} />
                  {a.notes?.map((n) => (
                    <span key={n} className="action-card__note">
                      {n}
                    </span>
                  ))}
                  {!a.available && <span className="action-card__reason">{a.reason}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="location-panel__empty">Nothing to do here yet.</p>
      )}
    </aside>
  );
}
