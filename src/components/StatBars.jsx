import { STATS } from '../data/stats.js';
import { statLevel } from '../state/selectors.js';
import '../styles/StatBars.css';

const ICON_BASE = `${import.meta.env.BASE_URL}assets/icons/`;

/**
 * Renders the four stat meters. The fill width is driven by a CSS
 * custom property (--fill) so the browser animates it with a transition
 * whenever the value changes.
 */
export default function StatBars({ stats }) {
  return (
    <ul className="stat-bars" aria-label="Your stats">
      {STATS.map(({ id, label }) => {
        const value = stats[id];
        return (
          <li key={id} className="stat" data-level={statLevel(value)}>
            {/* 16px icon shown at 2x (32px) */}
            <img className="stat__icon" src={`${ICON_BASE}${id}.png`} alt="" width="32" height="32" />
            <div className="stat__body">
              <div className="stat__header">
                <span className="stat__label" id={`stat-${id}`}>
                  {label}
                </span>
                <span className="stat__value">{value}</span>
              </div>
              <div
                className="stat__track"
                role="meter"
                aria-labelledby={`stat-${id}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={value}
              >
                <div className="stat__fill" style={{ '--fill': value / 100 }} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
