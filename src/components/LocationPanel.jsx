// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect, useRef } from 'react';
import { LOCATIONS } from '../data/locations.js';
import EffectChips, { formatDelta } from './EffectChips.jsx';
import { orgName, orgOfAction } from '../state/orgs.js';
import { timePhrase } from '../data/slots.js';
import '../styles/LocationPanel.css';

/**
 * Side panel (bottom sheet on phones) for the building the player is at.
 * Lists that location's actions with their effects up front so the player
 * can plan; each takes one time slot. Late actions get a small moon. Not a modal: the map stays usable behind it. Club and
 * chapter actions carry a badge with the org and the standing they add;
 * today's required event is marked with a red "!" stripe.
 *
 * Props:
 *   locationId  which location to show
 *   actions     from selectors.locationActions(): each action plus
 *               { available, reason }
 *   special     today's Today-only special if it's here and still on offer
 *               (selectors.specialAt: the special plus { status: 'open' |
 *               'later' }), else null. Shown first, starred; while it's
 *               'later' it's disabled with when it opens.
 *   onChoose    called with an action id
 *   onSpecial   called when the special is chosen
 *   onClose     close the panel
 *   ref         forwarded to the panel element (App measures it)
 */
export default function LocationPanel({ locationId, actions, special, onChoose, onSpecial, onClose, ref }) {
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

      {actions.length || special ? (
        <ul className="action-list">
          {special && (
            <li>
              <button
                type="button"
                className="action-card action-card--special"
                disabled={special.status !== 'open'}
                onClick={onSpecial}
              >
                <span className="action-card__badge action-card__badge--special">
                  <span aria-hidden="true">★ </span>Today only
                </span>
                <span className="action-card__top">
                  <span className="action-card__label">{special.label}</span>
                  {special.late && <LateMoon />}
                </span>
                {special.status === 'later' && (
                  <span className="action-card__reason">Available {timePhrase(special.time)}</span>
                )}
              </button>
            </li>
          )}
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
                    {a.late && <LateMoon />}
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

// A tiny pixel crescent on late actions (doing one last means less sleep).
function LateMoon() {
  return (
    <span className="action-card__late" title="Late night: you'll sleep less">
      <svg viewBox="0 0 6 8" width="12" height="16" aria-hidden="true" shapeRendering="crispEdges">
        <path d="M2 0h4v1h-4zM1 1h3v1h-3zM0 2h3v1h-3zM0 3h2v1h-2zM0 4h2v1h-2zM0 5h3v1h-3zM1 6h3v1h-3zM2 7h4v1h-4z" fill="currentColor" />
      </svg>
      <span className="visually-hidden">Late night: you&apos;ll sleep less</span>
    </span>
  );
}
