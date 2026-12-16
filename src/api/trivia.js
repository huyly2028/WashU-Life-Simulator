// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Open Trivia DB: five multiple-choice questions for a final exam.
// https://opentdb.com/api.php?amount=5&type=multiple&category=<id>
//
// - Answers come HTML-entity encoded ("&quot;", "&#039;"), so they're decoded
//   before display.
// - `response_code` other than 0 means no questions (e.g. 5 = rate limited:
//   about one request per 5 seconds), so we fetch once per exam and cache it.
// - Anything that goes wrong (offline, slow, rate limited, bad data) falls
//   back to the local bank in data/fallbackQuestions.js, so an exam always
//   has questions.

import { FALLBACK_QUESTIONS } from '../data/fallbackQuestions.js';

const ENDPOINT = 'https://opentdb.com/api.php';
const COUNT = 5;
const TIMEOUT_MS = 6000;

// Academic categories: Science & Nature, Computers, Mathematics, Geography,
// History.
export const TRIVIA_CATEGORIES = [17, 18, 19, 22, 23];

// Turns "&quot;Hello&quot; &amp; bye" into "\"Hello\" & bye". The parser
// only builds an inert document (no scripts run), and we read text back.
function decode(text) {
  return new DOMParser().parseFromString(`<!doctype html><body>${text}`, 'text/html').body.textContent ?? '';
}

const shuffled = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const fallback = () => ({ source: 'fallback', questions: shuffled(FALLBACK_QUESTIONS).slice(0, COUNT) });

async function load() {
  const category = TRIVIA_CATEGORIES[Math.floor(Math.random() * TRIVIA_CATEGORIES.length)];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${ENDPOINT}?amount=${COUNT}&type=multiple&category=${category}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.response_code !== 0 || !Array.isArray(data.results) || data.results.length < COUNT) {
      throw new Error(`response_code ${data.response_code}`);
    }
    const questions = data.results.slice(0, COUNT).map((r) => ({
      category: decode(r.category),
      question: decode(r.question),
      correct: decode(r.correct_answer),
      incorrect: r.incorrect_answers.map(decode),
    }));
    if (questions.some((q) => q.incorrect.length !== 3)) throw new Error('unexpected answers');
    return { source: 'api', questions };
  } catch {
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}

// One request per exam: `key` names the exam (e.g. 'fall'), and asking again
// for the same key returns the same promise (React's dev mode mounts twice).
const cache = new Map();
export function fetchExamQuestions(key) {
  if (!cache.has(key)) cache.set(key, load());
  return cache.get(key);
}
