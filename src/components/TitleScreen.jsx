// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { Fragment, useRef, useState } from 'react';
import { asset } from '../assets.js';
import { CONTROLS_HINT } from '../game/controls.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import '../styles/TitleScreen.css';

/*
 * The title scene is laid out in 1x "scene pixels" around a center line
 * (x = 0 is the middle of the screen, y = 0 is the top of the scene strip)
 * and scaled by one whole number, --s in TitleScreen.css, so the art stays
 * crisp. Each piece is { src, x, y, w, h } with (x, y) its top-left corner;
 * the scene sorts them by their bottom edge, like the campus map.
 */
const HORIZON = 48; // grass starts here; sky above
const PATH_Y = 100; // top of the path running across in front of Brookings
const SCENE_H = 116;

const BROOKINGS = { src: 'buildings/brookings.png', x: -64, y: PATH_Y - 84, w: 128, h: 84 };

// Two rows of trees on each side of Brookings, out past the widest screen.
// Positions come from a tiny fixed sequence (not Math.random) so the scene
// is the same every visit.
function makeTrees() {
  const kinds = [
    { src: 'scenery/tree_fall.png', w: 32, h: 36 },
    { src: 'scenery/tree.png', w: 32, h: 36 },
    { src: 'scenery/pine.png', w: 16, h: 32 },
    { src: 'scenery/tree.png', w: 32, h: 36 },
    { src: 'scenery/tree_fall.png', w: 32, h: 36 },
  ];
  const jitter = [0, 5, -3, 7, -6, 2, -4, 6];
  const trees = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const k = kinds[(i + (side > 0 ? 2 : 0)) % kinds.length];
      const front = i % 2 === 0;
      const cx = side * (86 + i * 22 + jitter[i % jitter.length]);
      const bottom = front ? 92 + (i % 3) * 2 : 66 + ((i * 3) % 4) * 3;
      trees.push({ ...k, x: Math.round(cx - k.w / 2), y: bottom - k.h });
    }
  }
  return trees;
}

const PROPS = [
  ...makeTrees(),
  { src: 'scenery/bush.png', x: -120, y: PATH_Y - 16, w: 16, h: 16 },
  { src: 'scenery/bush.png', x: 104, y: PATH_Y - 16, w: 16, h: 16 },
  { src: 'scenery/flowers.png', x: -100, y: PATH_Y - 14, w: 16, h: 16 },
  { src: 'scenery/flowers.png', x: 84, y: PATH_Y - 14, w: 16, h: 16 },
  { src: 'scenery/lamp.png', x: -76, y: SCENE_H - 30, w: 16, h: 32 },
  { src: 'scenery/lamp.png', x: 60, y: SCENE_H - 30, w: 16, h: 32 },
  { src: 'scenery/lamp.png', x: -168, y: SCENE_H - 30, w: 16, h: 32 },
  { src: 'scenery/lamp.png', x: 152, y: SCENE_H - 30, w: 16, h: 32 },
  { src: 'scenery/bench.png', x: -144, y: SCENE_H - 18, w: 16, h: 16 },
  { src: 'scenery/bench.png', x: 128, y: SCENE_H - 18, w: 16, h: 16 },
  BROOKINGS,
];

// The cast on the walk in front of the door (front-facing stand frames).
const CAST = ['npcs/friend_m', 'npcs/roommate', 'sprites/player', 'npcs/friend_f', 'npcs/ra'];

// Students crossing along the path: sheet, direction, lane (feet y),
// timing, and where they stand instead with reduced motion.
const WALKERS = [
  { sheet: 'students/student_03', dir: 'right', feet: PATH_Y + 8, dur: 34, delay: -4, rest: -196 },
  { sheet: 'students/student_08', dir: 'left', feet: PATH_Y + 11, dur: 40, delay: -22, rest: 176 },
  { sheet: 'students/student_11', dir: 'right', feet: PATH_Y + 10, dur: 46, delay: -31, rest: 230 },
];

// A "a · b · c" line that only wraps between its parts, with each "·" kept
// at the end of a line (never starting one).
function Segments({ text }) {
  const parts = text.split(' · ');
  // The space between parts sits outside the no-wrap spans: that's where a
  // line may break.
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="title__segment">{i < parts.length - 1 ? `${part} ·` : part}</span>
    </Fragment>
  ));
}

// Layered by the bottom edge, like everything on the campus map.
const px = (n) => ({ '--x': n.x, '--y': n.y, '--w': n.w, '--h': n.h, zIndex: n.y + n.h });

/**
 * The first screen: a pixel scene of Brookings Hall on an early-fall
 * afternoon, the wordmark in the sky, and Continue (only with a save, with a
 * short summary of it) and New Year (asks first if it would replace a save).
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
    <div
      className="title-screen"
      ref={ref}
      style={{
        '--tile-grass': `url(${asset('tiles/grass.png')})`,
        '--tile-path': `url(${asset('tiles/path.png')})`,
        '--tile-brick': `url(${asset('tiles/brick.png')})`,
      }}
    >
      <header className="title__sky">
        <span className="title__cloud title__cloud--a" aria-hidden="true" />
        <span className="title__cloud title__cloud--b" aria-hidden="true" />
        <p className="title__kicker">WashU · 2025–26</p>
        <h1 className="title__wordmark">
          Freshman <span>Year</span>
        </h1>
      </header>

      <div className="title__scene" aria-hidden="true" style={{ '--horizon': HORIZON, '--scene-h': SCENE_H, '--path-y': PATH_Y }}>
        <div className="title__grass" />
        <div className="title__path" />
        <div className="title__anchor">
          {PROPS.map((p, i) => (
            <img key={i} className="title__prop" src={asset(p.src)} alt="" style={px(p)} />
          ))}
          {CAST.map((sheet, i) => (
            <span
              key={sheet}
              className="title__sprite title__cast"
              style={{ backgroundImage: `url(${asset(`${sheet}.png`)})`, '--x': -54 + i * 22, '--y': PATH_Y + 15 - 24, '--i': i, zIndex: PATH_Y + 15 }}
            />
          ))}
          {WALKERS.map((w) => (
            <span
              key={w.sheet}
              className={`title__sprite title__walker title__walker--${w.dir}`}
              style={{ backgroundImage: `url(${asset(`${w.sheet}.png`)})`, '--y': w.feet - 24, '--dur': `${w.dur}s`, '--delay': `${w.delay}s`, '--rest': w.rest, zIndex: w.feet }}
            />
          ))}
        </div>
      </div>

      <div className="title__ground">
        <div className="title panel">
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

          <p className="title__controls">
            <Segments text={CONTROLS_HINT} />
          </p>
          <p className="title__credits">
            <Segments text="Real St. Louis weather from Open-Meteo · exam questions from Open Trivia DB" />
          </p>
        </div>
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
