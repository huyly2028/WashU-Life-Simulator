// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Saving: the game state (only the reducer's state, never UI or weather) in
// localStorage under one versioned key, plus transfer codes to move a save
// between browsers. Every storage call is wrapped in try/catch: private
// browsing and some embeds throw, and the game must still run without it.
//
// Saved shape: { version: 1, savedAt: ISO string, state }

import { CALENDAR } from '../data/calendar.js';
import { BUILDINGS } from '../data/mapLayout.js';
import { STATS } from '../data/stats.js';
import { ACTIONS_PER_DAY } from '../data/rules.js';
import { createInitialState } from './gameReducer.js';
import { hasDebugParams } from './debugStart.js';

export const SAVE_KEY = 'washu-sim-save-v1';
// A testing URL (state/debugStart.js) plays from its own save, so trying a
// story moment never overwrites the real year.
export const TEST_SAVE_KEY = 'washu-sim-save-v1-testing';
export const SAVE_VERSION = 1;

// The key this page saves under.
export const saveKey = () => (hasDebugParams() ? TEST_SAVE_KEY : SAVE_KEY);

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function serialize(state, now = new Date()) {
  return JSON.stringify({ version: SAVE_VERSION, savedAt: now.toISOString(), state });
}

/**
 * Checks a parsed save and returns { state, savedAt }, or null if it's from
 * another version or doesn't look like a game. Fields a slightly older v1
 * save doesn't have yet are filled in from a fresh game.
 */
export function validate(data) {
  if (!isObject(data) || data.version !== SAVE_VERSION || !isObject(data.state)) return null;
  const s = data.state;
  const ok =
    isObject(s.stats) &&
    STATS.every((stat) => Number.isFinite(s.stats[stat.id])) &&
    Number.isInteger(s.dayIndex) &&
    s.dayIndex >= 0 &&
    s.dayIndex <= CALENDAR.length &&
    (Number.isInteger(s.slot) || Number.isInteger(s.actionsLeft)) &&
    typeof s.location === 'string' &&
    isObject(s.relationships) &&
    Array.isArray(s.seenEncounters) &&
    isObject(s.greek) &&
    isObject(s.flags);
  if (!ok) return null;

  const fresh = createInitialState();
  // Saves from before time slots kept a clock (hour) and actionsLeft: the
  // slots used are the actions used.
  // (goalDone belonged to the old daily goals.)
  const { hour: _hour, actionsLeft, goalDone: _goalDone, ...rest } = s;
  const slot = Number.isInteger(s.slot) ? s.slot : ACTIONS_PER_DAY - actionsLeft;
  const state = {
    ...fresh,
    ...rest,
    slot: Math.min(ACTIONS_PER_DAY, Math.max(0, slot)),
    finals: { ...fresh.finals, ...(isObject(s.finals) ? s.finals : {}) },
    smartsLog: { ...fresh.smartsLog, ...(isObject(s.smartsLog) ? s.smartsLog : {}) },
    // The player appears at this location's door; unknown places mean home.
    location: BUILDINGS.some((b) => b.location === s.location) ? s.location : 'room',
  };
  return { state, savedAt: typeof data.savedAt === 'string' ? data.savedAt : null };
}

export function deserialize(text) {
  try {
    return validate(JSON.parse(text));
  } catch {
    return null;
  }
}

/**
 * What's in storage: { status: 'none' | 'ok' | 'corrupt' | 'unavailable',
 * save? } where save is { state, savedAt }.
 */
export function readSave() {
  try {
    const raw = localStorage.getItem(saveKey());
    if (raw === null) return { status: 'none' };
    const save = deserialize(raw);
    return save ? { status: 'ok', save } : { status: 'corrupt' };
  } catch {
    return { status: 'unavailable' };
  }
}

// Returns true if it was written.
export function writeSave(state) {
  try {
    localStorage.setItem(saveKey(), serialize(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(saveKey());
    return true;
  } catch {
    return false;
  }
}

// Whether localStorage works at all here (writes and removes a test key).
export function storageAvailable() {
  try {
    const key = 'washu-sim-storage-probe';
    localStorage.setItem(key, '1');
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// ---- Transfer codes ------------------------------------------------------------
// The save JSON, base64 encoded (through UTF-8 bytes, since btoa only takes
// Latin-1 and the state may hold any text). No server: the player copies the
// code and pastes it somewhere else.

export function encodeSaveCode(state) {
  const bytes = new TextEncoder().encode(serialize(state));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

// Returns { state, savedAt } or null if the code isn't a valid save.
export function decodeSaveCode(code) {
  try {
    const binary = atob(code.replace(/\s+/g, ''));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return deserialize(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

// ---- Summary ---------------------------------------------------------------------

// "5 min ago", from an ISO time.
function ago(iso, now) {
  const minutes = Math.round((now - new Date(iso).getTime()) / 60000);
  if (!Number.isFinite(minutes)) return null;
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

// For the title screen: "Fall: First Midterm, Day 6 · saved 2 min ago".
export function saveSummary(save, now = Date.now()) {
  const day = CALENDAR[save.state.dayIndex];
  const where = day
    ? `${day.semester === 'fall' ? 'Fall' : 'Spring'}: ${day.name}, Day ${save.state.dayIndex + 1}`
    : 'Year complete';
  const when = save.savedAt && ago(save.savedAt, now);
  return when ? `${where} · saved ${when}` : where;
}
