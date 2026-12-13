// Keyboard controls for walking the campus.

// Movement keys -> direction. WASD uses `code` (the physical key), so it
// sits in the same place on any keyboard layout; arrows use `key`.
const MOVE_CODES = { KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right' };
const MOVE_KEYS = { ArrowUp: 'up', ArrowLeft: 'left', ArrowDown: 'down', ArrowRight: 'right' };

export const moveDirectionOf = (e) => MOVE_CODES[e.code] ?? MOVE_KEYS[e.key] ?? null;
