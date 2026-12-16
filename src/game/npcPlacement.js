// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Where NPCs stand: just beside a building's door so they don't block it.
import { BUILDINGS } from '../data/mapLayout.js';

const SIDE_OFFSET = 20; // map px left or right of the door
const EXTRA_OFFSET = 18; // a third or fourth NPC at the same door stands farther out

/**
 * people: [{ npcId, location, waiting }] in priority order (waiting first).
 * Returns the same entries with { x, y, side }: the first at a door stands
 * to its right, the next to its left, then farther out. An NPC appears once.
 */
export function placeNpcs(people) {
  const seen = new Set();
  const perDoor = {};
  const placed = [];
  for (const person of people) {
    if (seen.has(person.npcId)) continue;
    const building = BUILDINGS.find((b) => b.location === person.location);
    if (!building) continue;
    seen.add(person.npcId);
    const n = (perDoor[person.location] = (perDoor[person.location] ?? 0) + 1) - 1;
    const side = n % 2 === 0 ? 1 : -1;
    const distance = SIDE_OFFSET + Math.floor(n / 2) * EXTRA_OFFSET;
    placed.push({ ...person, x: building.door.x + side * distance, y: building.door.y, side });
  }
  return placed;
}
