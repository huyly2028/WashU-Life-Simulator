// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
import { useEffect, useRef, useState } from 'react';
import { fetchExamQuestions } from '../api/trivia.js';
import {
  FINAL_QUESTIONS,
  FINAL_SECONDS_BASE,
  FINAL_SECONDS_PER_ENERGY,
  FINAL_SMARTS_PER_HINT,
} from '../data/rules.js';
import useFocusTrap from '../hooks/useFocusTrap.js';
import PixelLoader from './PixelLoader.jsx';
import '../styles/Modal.css';
import '../styles/DialogueModal.css'; // the number-key badge (.dialogue__key)
import '../styles/FinalsGame.css';

// How long a question stays up, and how many questions get a wrong answer
// crossed out, from the stats you walk in with (numbers in rules.js).
const secondsFor = (energy) => Math.round(FINAL_SECONDS_BASE + energy * FINAL_SECONDS_PER_ENERGY);
const hintsFor = (smarts) => Math.min(FINAL_QUESTIONS, Math.floor(smarts / FINAL_SMARTS_PER_HINT));
// "Just take the exam": the share of questions your Smarts would get right.
const autoCorrect = (smarts, count) => Math.round((smarts / 100) * count);

const REVEAL_MS = 1100; // how long the right answer shows before the next question

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Shuffle each question's answers and pick which questions get a hint (one
// wrong answer ruled out). Random, so it's done here in the UI, once.
function prepare(questions, hints) {
  const hinted = new Set(shuffle(questions.map((_, i) => i)).slice(0, hints));
  return questions.map((q, i) => ({
    ...q,
    answers: shuffle([q.correct, ...q.incorrect]),
    ruledOut: hinted.has(i) ? q.incorrect[Math.floor(Math.random() * q.incorrect.length)] : null,
  }));
}

/**
 * The final exam: five timed multiple-choice questions from Open Trivia DB
 * (api/trivia.js, with an offline fallback). Answer with the mouse or the
 * 1-4 keys. "Just take the exam" skips the quiz at any point and scores the
 * rest from Smarts, so nobody gets stuck.
 *
 * Props:
 *   semester  'fall' | 'spring' (for the title, and one fetch per exam)
 *   stats     current stats: Energy sets the clock, Smarts the hints
 *   onDone    called with { correct, total, skipped } after the results
 */
export default function FinalsGame({ semester, stats, onDone }) {
  const ref = useRef(null);
  useFocusTrap(ref, { restoreFocus: false });
  const seconds = secondsFor(stats.energy);
  const hints = hintsFor(stats.smarts);
  const total = FINAL_QUESTIONS;
  const term = semester === 'fall' ? 'Fall' : 'Spring';

  // Questions load in the background while the intro is up.
  const [examKey] = useState(() => `${semester}:${Date.now()}`);
  const [exam, setExam] = useState(null); // { source, questions }
  useEffect(() => {
    let live = true;
    fetchExamQuestions(examKey).then((r) => {
      if (live) setExam({ source: r.source, questions: prepare(r.questions, hints) });
    });
    return () => {
      live = false;
    };
    // Prepared once per exam with the hints from when it opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examKey]);

  const [phase, setPhase] = useState('intro'); // 'intro' | 'quiz' | 'result'
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // the chosen answer, '' on time out, null while open
  const [correct, setCorrect] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(seconds);

  const q = phase === 'quiz' ? exam.questions[index] : null;

  const answer = (choice) => {
    if (picked !== null || !q) return;
    setPicked(choice);
    if (choice === q.correct) setCorrect((c) => c + 1);
  };

  // The clock for the open question; running out counts as a wrong answer.
  useEffect(() => {
    if (phase !== 'quiz' || picked !== null) return;
    const deadline = performance.now() + seconds * 1000;
    setTimeLeft(seconds);
    const id = setInterval(() => {
      const left = Math.max(0, (deadline - performance.now()) / 1000);
      setTimeLeft(left);
      if (left === 0) setPicked('');
    }, 100);
    return () => clearInterval(id);
  }, [phase, index, picked, seconds]);

  // After an answer, show the right one for a moment, then move on.
  useEffect(() => {
    if (picked === null) return;
    const t = setTimeout(() => {
      if (index + 1 < total) {
        setIndex(index + 1);
        setPicked(null);
      } else {
        setPhase('result');
      }
    }, REVEAL_MS);
    return () => clearTimeout(t);
  }, [picked, index, total]);

  // 1-4 pick an answer.
  useEffect(() => {
    if (phase !== 'quiz') return;
    const onKey = (e) => {
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > 4 || e.metaKey || e.ctrlKey || e.altKey) return;
      const choice = q?.answers[n - 1];
      if (choice !== undefined && choice !== q.ruledOut) {
        e.preventDefault();
        answer(choice);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Keep keyboard focus useful: the first answer of each question, the
  // Continue button on the results, Start once questions are ready.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const target =
      phase === 'quiz'
        ? root.querySelector('.finals__answer:not(:disabled)')
        : root.querySelector('[data-autofocus]:not(:disabled)');
    target?.focus({ preventScroll: true });
  }, [phase, index, exam]);

  // Skip: whatever's left is scored from Smarts.
  const skip = () => {
    // `correct` already counts every answered question (including one
    // that's showing its reveal right now).
    const answered = phase === 'quiz' ? index + (picked !== null ? 1 : 0) : 0;
    setCorrect((c) => (phase === 'quiz' ? c : 0) + autoCorrect(stats.smarts, total - answered));
    setSkipped(true);
    setPhase('result');
  };

  return (
    <div className="modal-backdrop finals-backdrop">
      <div className="modal finals panel" role="dialog" aria-modal="true" aria-labelledby="finals-title" ref={ref}>
        <p className="modal__kicker">{term} finals</p>

        {phase === 'intro' && (
          <>
            <h2 id="finals-title" className="modal__title">
              Final exam
            </h2>
            <ul className="finals__rules">
              <li>
                {total} questions, <strong>{seconds} seconds</strong> each. Your Energy sets the clock.
              </li>
              <li>
                {hints > 0 ? (
                  <>
                    <strong>
                      {hints} of them {hints === 1 ? 'has' : 'have'} a wrong answer crossed out
                    </strong>
                    , thanks to your Smarts.
                  </>
                ) : (
                  'Your Smarts are too low for any hints this time.'
                )}
              </li>
              <li>Your score counts toward your {term.toLowerCase()} GPA.</li>
            </ul>
            <div className={`finals__source${exam?.source === 'fallback' ? ' finals__source--offline' : ''}`} aria-live="polite">
              {exam === null ? (
                <PixelLoader label="Fetching questions from Open Trivia DB…" />
              ) : exam.source === 'api' ? (
                'Questions from Open Trivia DB.'
              ) : (
                "Open Trivia DB didn't answer, so this exam comes from the offline question bank. Same rules, same GPA."
              )}
            </div>
            <div className="modal__actions">
              <button type="button" className="pixel-button pixel-button--quiet" onClick={skip}>
                Just take the exam
              </button>
              <button
                type="button"
                className="pixel-button"
                disabled={exam === null}
                onClick={() => setPhase('quiz')}
                data-autofocus
              >
                {exam === null ? 'Loading…' : 'Start exam'}
              </button>
            </div>
          </>
        )}

        {phase === 'quiz' && q && (
          <>
            <div className="finals__progress">
              <h2 id="finals-title" className="finals__count">
                Question {index + 1} of {total}
              </h2>
              <span className="finals__category">{q.category}</span>
            </div>
            <div
              className={`finals__timer${timeLeft / seconds < 0.3 ? ' is-low' : ''}`}
              role="timer"
              aria-label={`${Math.ceil(timeLeft)} seconds left`}
            >
              <span style={{ transform: `scaleX(${timeLeft / seconds})` }} />
            </div>
            <p className="finals__question">{q.question}</p>
            <ol className="finals__answers">
              {q.answers.map((a, i) => {
                const out = a === q.ruledOut;
                const state =
                  picked === null ? '' : a === q.correct ? ' is-correct' : a === picked ? ' is-wrong' : ' is-dim';
                return (
                  <li key={a}>
                    <button
                      type="button"
                      className={`finals__answer${out ? ' is-out' : ''}${state}`}
                      disabled={out || picked !== null}
                      onClick={() => answer(a)}
                    >
                      <span className="dialogue__key" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span>
                        {a}
                        {out && <span className="visually-hidden"> (ruled out)</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="finals__feedback" aria-live="polite">
              {picked === null
                ? ' '
                : picked === q.correct
                  ? 'Correct!'
                  : `${picked === '' ? "Time's up!" : 'Not quite.'} The answer was ${q.correct}.`}
            </p>
            <div className="finals__footer">
              <span className="finals__keys">Keys 1 to 4 to answer</span>
              <button type="button" className="pixel-button pixel-button--quiet" onClick={skip}>
                Just take the exam
              </button>
            </div>
          </>
        )}

        {phase === 'result' && (
          <>
            <h2 id="finals-title" className="modal__title">
              {correct} of {total} correct
            </h2>
            <p className="finals__score" aria-hidden="true">
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={i < correct ? 'is-on' : ''} />
              ))}
            </p>
            <p className="modal__text">
              {skipped
                ? 'You took the exam on autopilot. Your Smarts filled in the rest.'
                : 'Pencils down.'}{' '}
              The score goes into your {term.toLowerCase()} GPA.
            </p>
            <div className="modal__actions">
              <button
                type="button"
                className="pixel-button"
                onClick={() => onDone({ correct, total, skipped })}
                data-autofocus
              >
                Continue
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
