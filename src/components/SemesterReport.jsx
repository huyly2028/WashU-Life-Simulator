// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useRef } from 'react';
import { STATS } from '../data/stats.js';
import { NPCS } from '../data/npcs.js';
import { REPORT_LINES } from '../data/reports.js';
import { GPA_HIGH_MIN, GPA_MID_MIN, STANDING_MAX } from '../data/rules.js';
import { asset } from '../assets.js';
import { orgName } from '../state/orgs.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import '../styles/Modal.css';
import '../styles/SemesterReport.css';

const band = (gpa) => (gpa >= GPA_HIGH_MIN ? 'high' : gpa >= GPA_MID_MIN ? 'mid' : 'low');

/**
 * The report card after each semester's last day (selectors.buildReport,
 * stored in state.semesters): GPA and what went into it, final stats, club
 * and chapter standing, and a short narrative line (data/reports.js).
 *
 * Props:
 *   report      one entry of state.semesters
 *   onContinue  close it (the next day card, or the ending, follows)
 */
export default function SemesterReport({ report, onContinue }) {
  const ref = useRef(null);
  useFocusTrap(ref, { onEscape: onContinue, restoreFocus: false });
  const term = report.semester === 'fall' ? 'Fall' : 'Spring';
  const final = report.final;

  const orgs = [
    report.club && { key: 'club', name: orgName(report.club.id), standing: report.club.standing, removed: report.club.removed },
    report.greek && { key: 'greek', name: orgName('greek'), standing: report.greek.standing, removed: report.greek.removed },
  ].filter(Boolean);

  return (
    <div className="modal-backdrop report-backdrop">
      <div className="modal report panel" role="dialog" aria-modal="true" aria-labelledby="report-title" ref={ref}>
        <p className="modal__kicker">{term} semester · Report card</p>
        <h2 id="report-title" className="modal__title">
          {term} semester
        </h2>

        <div className="report__gpa">
          <span className="report__gpa-label">GPA</span>
          <strong className="report__gpa-value">{report.gpa.toFixed(2)}</strong>
        </div>

        <dl className="report__rows">
          <div>
            <dt>Average Smarts</dt>
            <dd>{report.avgSmarts}</dd>
          </div>
          <div>
            <dt>Final exam</dt>
            <dd>
              {final ? `${final.correct} of ${final.total}${final.skipped ? ' (autopilot)' : ''}` : 'Not taken'}
            </dd>
          </div>
          {report.profDelta !== 0 && (
            <div>
              <dt>{NPCS.professor.name}</dt>
              <dd className={report.profDelta > 0 ? 'is-up' : 'is-down'}>
                {report.profDelta > 0 ? '+' : '−'}
                {Math.abs(report.profDelta).toFixed(1)} GPA
              </dd>
            </div>
          )}
          {orgs.map((o) => (
            <div key={o.key}>
              <dt>{o.name}</dt>
              <dd>{o.removed ? 'No longer a member' : `Standing ${o.standing} / ${STANDING_MAX}`}</dd>
            </div>
          ))}
        </dl>

        <ul className="report__stats" aria-label="Stats at the end of the semester">
          {STATS.map((s) => (
            <li key={s.id}>
              <img src={asset(`icons/${s.id}.png`)} alt="" width="32" height="32" />
              <span className="visually-hidden">{s.label}</span>
              <strong>{report.stats[s.id]}</strong>
            </li>
          ))}
        </ul>

        <p className="report__line">{REPORT_LINES[report.semester][band(report.gpa)]}</p>

        <div className="modal__actions">
          <button type="button" className="pixel-button" onClick={onContinue} data-autofocus>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
