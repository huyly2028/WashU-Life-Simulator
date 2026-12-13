import { useRef } from 'react';
import { CALENDAR } from '../data/calendar.js';
import { formatDate } from '../format.js';
import { asset } from '../assets.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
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
 *   weather    describeWeather() for today, or null while it's loading
 *   onStart    close the card and start the day (button, Enter, Escape)
 */
export default function DayTransition({ day, dayIndex, weather, onStart }) {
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

        <div className="day-card__weather">
          {weather === null ? (
            <p className="day-card__weather-text">Checking the sky…</p>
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
            <p className="day-card__weather-text">Weather unavailable right now.</p>
          )}
        </div>

        <div className="modal__actions">
          <button type="button" className="pixel-button" onClick={onStart} data-autofocus>
            Start the day
          </button>
        </div>
      </div>
    </div>
  );
}
