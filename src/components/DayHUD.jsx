// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { SLOTS, SLOT_LABELS } from '../data/slots.js';
import { CALENDAR } from '../data/calendar.js';
import { formatDate } from '../format.js';
import PixelLoader from './PixelLoader.jsx';
import { asset } from '../assets.js';
import '../styles/DayHUD.css';

/**
 * The day at a glance: which day and date, that day's real St. Louis
 * weather, and the three time slots (Morning · Afternoon · Evening) as
 * steps: finished ones checked, the current one highlighted. `children`
 * holds the buttons ("Call it a night", Menu).
 *
 * Props:
 *   day       today's calendar entry
 *   dayIndex  its index (for "Day 3 of 24")
 *   slot      state.slot: time slots used today (0..3)
 *   weather   api/weather.js describeWeather
 *   weatherStatus  'loading' | 'ok' | 'offline'
 */
export default function DayHUD({ day, dayIndex, slot, weather, weatherStatus, children }) {
  const now = SLOTS[slot];
  return (
    <section className="panel day-hud" aria-label="Today">
      <p className="day-hud__meta">
        {day.semester === 'fall' ? 'Fall' : 'Spring'} · Day {dayIndex + 1} of {CALENDAR.length}
      </p>
      <h2 className="day-hud__day">{day.name}</h2>
      <div className="day-hud__date-row">
        <p className="day-hud__date">{formatDate(day.date)}</p>
        {weatherStatus === 'loading' ? (
          <PixelLoader small label="Weather" />
        ) : weather.known ? (
          <p className="day-hud__weather" title="Real St. Louis weather on this date">
            <img src={asset(`icons/${weather.icon}.png`)} alt="" width="32" height="32" />
            <span>
              {weather.tempMax}°F <span className="visually-hidden">{weather.label}, real St. Louis weather</span>
            </span>
          </p>
        ) : (
          <p className="day-hud__weather day-hud__weather--none" title="Real weather unavailable: playing as a mild day">
            <img src={asset('icons/weather_cloud.png')} alt="" width="32" height="32" />
            <span>
              Mild <span className="visually-hidden">day, real weather unavailable</span>
            </span>
          </p>
        )}
      </div>

      <ol className="day-hud__slots" aria-label="Time of day">
        {SLOTS.map((id, i) => {
          const state = i < slot ? 'is-done' : i === slot ? 'is-now' : '';
          return (
            <li key={id} className={`day-hud__slot ${state}`} aria-current={i === slot ? 'time' : undefined}>
              <span className="day-hud__check" aria-hidden="true">
                {i < slot ? '✓' : ''}
              </span>
              {SLOT_LABELS[id]}
              {i < slot && <span className="visually-hidden"> (done)</span>}
            </li>
          );
        })}
      </ol>
      <p className="visually-hidden" aria-live="polite">
        {now ? `Now: ${SLOT_LABELS[now]}` : 'The day is over'}
      </p>
      {children}
    </section>
  );
}
