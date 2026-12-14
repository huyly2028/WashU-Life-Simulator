import { useRef, useState } from 'react';
import { asset } from '../assets.js';
import { CONTROLS_HINT } from '../game/controls.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import '../styles/TitleScreen.css';

// A few of the cast standing in a row under the wordmark (map sprites,
// front-facing stand frame).
const CAST = ['sprites/player', 'npcs/friend_m', 'npcs/roommate', 'npcs/friend_f', 'npcs/ra'];

/**
 * Over the campus map at launch: Continue (only with a save, plus a short
 * summary of it) and New Year (asks first if it would replace a save).
 *
 * Props:
 *   saveStatus  readSave().status: 'none' | 'ok' | 'corrupt' | 'unavailable'
 *   summary     save.saveSummary() when there's a save, else null
 *   onContinue  load the save
 *   onNewYear   start fresh (already confirmed)
 */
export default function TitleScreen({ saveStatus, summary, onContinue, onNewYear }) {
  const ref = useRef(null);
  useFocusTrap(ref);
  const [confirming, setConfirming] = useState(false);
  const hasSave = saveStatus === 'ok';

  // Only a readable save is worth a warning; a corrupt one is replaced.
  const newYear = () => (hasSave ? setConfirming(true) : onNewYear());

  return (
    <div className="title-screen">
      <div className="title panel" ref={ref}>
        <p className="title__kicker">WashU · 2025–26</p>
        <h1 className="title__wordmark">
          Freshman <span>Year</span>
        </h1>

        <div className="title__cast" aria-hidden="true">
          {CAST.map((sheet, i) => (
            <span key={sheet} className="title__sprite" style={{ backgroundImage: `url(${asset(`${sheet}.png`)})`, '--i': i }} />
          ))}
        </div>

        <div className="title__buttons">
          {hasSave && (
            <button type="button" className="pixel-button title__button" onClick={onContinue} data-autofocus>
              <span>Continue</span>
              <span className="title__summary">{summary}</span>
            </button>
          )}
          <button
            type="button"
            className={`pixel-button title__button${hasSave ? ' pixel-button--quiet' : ''}`}
            onClick={newYear}
            data-autofocus={hasSave ? undefined : true}
          >
            New Year
          </button>
        </div>

        {saveStatus === 'corrupt' && (
          <p className="title__note">Your saved year couldn&apos;t be read. Starting a new year will replace it.</p>
        )}
        {saveStatus === 'unavailable' && (
          <p className="title__note">Saving is unavailable in this browser, so progress won&apos;t be kept.</p>
        )}

        <p className="title__controls">{CONTROLS_HINT}</p>
        <p className="title__credits">
          Real St. Louis weather from Open-Meteo · exam questions from Open Trivia DB
        </p>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Start a new year?"
          text="This replaces your saved year. It can't be undone."
          confirmLabel="Start new year"
          onConfirm={onNewYear}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
