// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useState } from 'react';
import { STATS } from '../data/stats.js';
import { statLevel } from '../state/selectors.js';
import '../styles/StatBars.css';

const ICON_BASE = `${import.meta.env.BASE_URL}assets/icons/`;

/**
 * Renders the four stat meters. The fill width is driven by a CSS
 * custom property (--fill) so the browser animates it with a transition
 * whenever the value changes, and a small "+8" / "−5" chip floats up by
 * the number for a moment.
 */
export default function StatBars({ stats }) {
  // The last stats seen, to work out what just changed. Comparing during
  // render (React's "store the previous value in state" pattern) avoids an
  // extra effect pass. Each delta gets a fresh key so its animation
  // restarts even if the same stat changes by the same amount twice.
  const [prev, setPrev] = useState(stats);
  const [deltas, setDeltas] = useState({}); // id -> { amount, key }
  if (stats !== prev) {
    const next = { ...deltas };
    for (const { id } of STATS) {
      const amount = stats[id] - prev[id];
      if (amount) next[id] = { amount, key: (deltas[id]?.key ?? 0) + 1 };
    }
    setPrev(stats);
    setDeltas(next);
  }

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
                <span className="stat__value">
                  {deltas[id] && (
                    <span
                      key={deltas[id].key}
                      className={`stat__delta ${deltas[id].amount > 0 ? 'is-up' : 'is-down'}`}
                      aria-hidden="true"
                    >
                      {deltas[id].amount > 0 ? '+' : '−'}
                      {Math.abs(deltas[id].amount)}
                    </span>
                  )}
                  {value}
                </span>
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
