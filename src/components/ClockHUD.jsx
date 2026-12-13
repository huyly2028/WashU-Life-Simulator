import { ACTIONS_PER_DAY, DAY_START_HOUR, DAY_END_HOUR } from '../data/rules.js';
import { CALENDAR } from '../data/calendar.js';
import { formatClock, formatDate } from '../format.js';
import '../styles/ClockHUD.css';

/**
 * Date, time of day, and the day's remaining actions as three pips.
 * A thin bar under the time shows how much of 8 AM to midnight is used.
 * (The real-weather icon joins this card in Phase 3.)
 */
export default function ClockHUD({ day, dayIndex, hour, actionsLeft, children }) {
  const dayProgress = (hour - DAY_START_HOUR) / (DAY_END_HOUR - DAY_START_HOUR);
  return (
    <section className="panel clock" aria-label="Today">
      <p className="clock__meta">
        {day.semester === 'fall' ? 'Fall' : 'Spring'} · Day {dayIndex + 1} of {CALENDAR.length}
      </p>
      <h2 className="clock__day">{day.name}</h2>
      <p className="clock__date">{formatDate(day.date)}</p>

      <div className="clock__row">
        <p className="clock__time" aria-live="polite">
          {formatClock(hour)}
        </p>
        <div
          className="clock__pips"
          role="img"
          aria-label={`${actionsLeft} of ${ACTIONS_PER_DAY} actions left today`}
        >
          {Array.from({ length: ACTIONS_PER_DAY }, (_, i) => (
            <span key={i} className={`clock__pip${i < actionsLeft ? ' is-full' : ''}`} />
          ))}
        </div>
      </div>
      <div className="clock__bar" aria-hidden="true">
        <div className="clock__bar-fill" style={{ '--fill': dayProgress }} />
      </div>
      {children}
    </section>
  );
}
