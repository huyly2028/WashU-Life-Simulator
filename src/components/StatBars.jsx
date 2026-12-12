import { STATS } from '../data/stats.js';
import { statLevel } from '../state/selectors.js';
import '../styles/StatBars.css';

// Small hand-drawn-style icons, one per stat (24x24 viewBox, stroked).
const ICONS = {
  smarts: (
    <path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5zM12 6v13.5" />
  ),
  energy: <path d="M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z" />,
  mental: (
    <path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />
  ),
  physical: (
    <>
      <circle cx="14.5" cy="4.5" r="2" />
      <path d="M9 21l2.5-5.5 3 2.5V22M7 12l3-3.5h4l2.5 3.5 3 .5M11.5 15.5 13 9" />
    </>
  ),
};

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
            <div className="stat__header">
              <svg className="stat__icon" viewBox="0 0 24 24" aria-hidden="true">
                {ICONS[id]}
              </svg>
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
          </li>
        );
      })}
    </ul>
  );
}
