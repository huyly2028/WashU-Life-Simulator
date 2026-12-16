// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useRef } from 'react';
import { CALENDAR } from '../data/calendar.js';
import { formatDate } from '../format.js';
import { asset } from '../assets.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import PixelLoader from './PixelLoader.jsx';
import EffectChips from './EffectChips.jsx';
import '../styles/Modal.css';
import '../styles/DayTransition.css';

/**
 * The card between days: which day it is, the date, its flavor line
 * (data/endings.js DAY_FLAVOR via calendar.js) and that date's real St. Louis
 * weather. Start-of-day encounters wait until it's closed.
 *
 * Props:
 *   day        today's calendar entry
 *   dayIndex   its index (for "Day 6 of 24")
 *   weather        describeWeather() for today (neutral until it loads)
 *   weatherStatus  'loading' | 'ok' | 'offline' (the request failed)
 *   perks      orgs.perksToday(state): high-standing bonuses added this
 *              morning, [{ org, name, effects }]
 *   onStart    close the card and start the day (button, Enter, Escape)
 */
export default function DayTransition({ day, dayIndex, weather, weatherStatus, perks = [], onStart }) {
  const ref = useRef(null);
  useFocusTrap(ref, { onEscape: onStart, restoreFocus: false });
  const year = day.date.slice(0, 4);

  return (
    <div className="modal-backdrop day-card-backdrop">
      <div className="modal day-card panel" role="dialog" aria-modal="true" aria-labelledby="day-card-title" ref={ref}>
        <p className="modal__kicker">
          {day.semester === 'fall' ? 'Fall' : 'Spring'} · Day {dayIndex + 1} of {CALENDAR.length}
        </p>
        <h2 id="day-card-title" className="modal__title">
          {day.name}
        </h2>
        <p className="day-card__date">
          {formatDate(day.date)}, {year}
        </p>

        <p className="day-card__flavor">{day.flavor}</p>

        <div className={`day-card__weather${weather.known || weatherStatus === 'loading' ? '' : ' day-card__weather--none'}`} aria-live="polite">
          {weatherStatus === 'loading' ? (
            <PixelLoader label="Checking the real St. Louis sky…" />
          ) : weather.known ? (
            <>
              <img src={asset(`icons/${weather.icon}.png`)} alt="" width="32" height="32" />
              <p className="day-card__weather-text">
                <strong>
                  {weather.label}, {weather.tempMax}°F
                </strong>
                <span>Real St. Louis weather on this date</span>
              </p>
            </>
          ) : (
            <>
              <img src={asset('icons/weather_cloud.png')} alt="" width="32" height="32" />
              <p className="day-card__weather-text">
                <strong>A mild, ordinary day</strong>
                <span>
                  {weatherStatus === 'offline'
                    ? "Open-Meteo didn't answer, so today's real weather is off. Everything else plays the same."
                    : 'No weather record for this date, so it plays as a mild day.'}
                </span>
              </p>
            </>
          )}
        </div>

        {perks.map((p) => (
          <div key={p.org} className="day-card__perk">
            <p>
              <strong>{p.name}</strong> High standing perk
            </p>
            <EffectChips effects={p.effects} />
          </div>
        ))}

        <div className="modal__actions">
          <button type="button" className="pixel-button" onClick={onStart} data-autofocus>
            Start the day
          </button>
        </div>
      </div>
    </div>
  );
}
