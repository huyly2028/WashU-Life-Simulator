// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Keyboard controls for walking the campus.

// Movement keys -> direction. WASD uses `code` (the physical key), so it
// sits in the same place on any keyboard layout; arrows use `key`.
const MOVE_CODES = { KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right' };
const MOVE_KEYS = { ArrowUp: 'up', ArrowLeft: 'left', ArrowDown: 'down', ArrowRight: 'right' };

export const moveDirectionOf = (e) => MOVE_CODES[e.code] ?? MOVE_KEYS[e.key] ?? null;

// Keys that enter the building whose door the player is standing at.
export const isEnterKey = (e) => e.code === 'KeyE' || e.key === 'Enter' || e.key === ' ';

// Enter and Space already activate a focused button, link or field, so
// they only mean "enter the building" when focus is on the page itself.
export const isNativeControl = (el) => Boolean(el?.closest?.('button, a[href], input, textarea, select, [contenteditable="true"]'));

// Typing in a text field (the save code box, later) never moves the player.
export const isTextField = (el) => Boolean(el?.closest?.('input, textarea, select, [contenteditable="true"]'));

// The controls in one line: the first-day hint, and (Phase 4) the in-game
// menu, so the two never drift apart. Touch screens get their own line.
export const CONTROLS_HINT = 'WASD / arrow keys to move · E to enter · or click a building';
export const CONTROLS_HINT_TOUCH = 'Tap a building to walk there · tap the sign at a door to go in';
export const isTouchOnly = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches;
