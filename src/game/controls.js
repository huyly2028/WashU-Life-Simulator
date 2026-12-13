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
