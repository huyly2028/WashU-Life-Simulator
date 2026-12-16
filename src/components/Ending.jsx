// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useRef } from 'react';
import { ENDINGS } from '../data/endings.js';
import { NPCS } from '../data/npcs.js';
import { STATS } from '../data/stats.js';
import { asset } from '../assets.js';
import { endingId } from '../state/selectors.js';
import { epilogues } from '../state/story.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import Portrait from './Portrait.jsx';
import '../styles/Modal.css';
import '../styles/Ending.css';

/**
 * Shown after the last calendar day, over a darkened campus with the HUD
 * gone: the ending earned (selectors.js endingId), the final stats and both
 * semesters' GPAs (state.semesters), and one epilogue line per NPC who
 * belongs in this year's story (story.js epilogues), each with their small
 * portrait. Wide screens: summary on the left, epilogues scrolling on the
 * right, Play again pinned along the bottom.
 */
export default function Ending({ state, onRestart }) {
  const ref = useRef(null);
  useFocusTrap(ref);
  const ending = ENDINGS[endingId(state)];
  const lines = epilogues(state);

  return (
    <div className="modal-backdrop ending-backdrop">
      <div className="modal ending panel" role="dialog" aria-modal="true" aria-labelledby="ending-title" ref={ref}>
        <div className="ending__summary">
          <p className="modal__kicker">Freshman year · The end</p>
          <h2 id="ending-title" className="modal__title ending__title">
            {ending.title}
          </h2>
          <p className="ending__text">{ending.text}</p>

          <ul className="ending__stats" aria-label="Final stats">
            {STATS.map((s) => (
              <li key={s.id}>
                <img src={asset(`icons/${s.id}.png`)} alt="" width="32" height="32" />
                <span className="ending__stat-label">{s.label}</span>
                <strong>{state.stats[s.id]}</strong>
              </li>
            ))}
          </ul>

          {state.semesters.length > 0 && (
            <ul className="ending__grades" aria-label="GPA by semester">
              {state.semesters.map((r) => (
                <li key={r.semester}>
                  <span>{r.semester === 'fall' ? 'Fall' : 'Spring'} GPA</span>
                  <strong>{r.gpa.toFixed(2)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <section className="ending__people" aria-labelledby="ending-people">
          <h3 id="ending-people" className="modal__label ending__heading">
            Where everyone ended up
          </h3>
          <ul className="ending__epilogues">
            {lines.map((e) => (
              <li key={e.npcId} className="ending__epilogue">
                <Portrait npcId={e.npcId} expression={e.expression} size="small" />
                <p>
                  <span className="ending__name">{NPCS[e.npcId].name}</span>
                  {e.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div className="modal__actions ending__footer">
          <button type="button" className="pixel-button" onClick={onRestart} data-autofocus>
            Play again
          </button>
        </div>
      </div>
    </div>
  );
}
