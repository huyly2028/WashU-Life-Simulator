// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Click-to-travel routes from wherever the player is standing.
//
// mapPaths.js's findRoute() goes door to door. Now that the player can be
// anywhere, the route first snaps to the nearest point on the path graph
// (one the player can reach in a straight line without walking through
// anything), then takes the shortest way along the same graph (NODES and
// EDGES from mapPaths.js) to the target door.

import { NODES, EDGES, DOOR_NODE, findRoute } from '../data/mapPaths.js';
import { canMove } from './collision.js';

// Closest point to p on the segment a-b.
function closestOnSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return { x: a.x + dx * t, y: a.y + dy * t };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Whether the feet can go straight from `from` to `to` (sampled every 2 px).
function clearLine(from, to) {
  const steps = Math.ceil(dist(from, to) / 2);
  for (let i = 1; i <= steps; i++) {
    const q = { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps };
    if (!canMove(from, q)) return false;
  }
  return true;
}

const ADJ = {};
for (const [a, b] of EDGES) {
  (ADJ[a] ||= []).push(b);
  (ADJ[b] ||= []).push(a);
}

// Shortest path (Dijkstra) from a point on edge (a, b) to node `goal`.
// Returns node ids, starting with a or b.
function pathFromEdge(snap, a, b, goal) {
  const d = { [a]: dist(snap, NODES[a]), [b]: dist(snap, NODES[b]) };
  const prev = {};
  const queue = [a, b];
  const done = new Set();
  while (queue.length) {
    queue.sort((m, n) => d[m] - d[n]);
    const node = queue.shift();
    if (done.has(node)) continue;
    done.add(node);
    if (node === goal) break;
    for (const next of ADJ[node] ?? []) {
      const nd = d[node] + dist(NODES[node], NODES[next]);
      if (d[next] === undefined || nd < d[next]) {
        d[next] = nd;
        prev[next] = node;
        queue.push(next);
      }
    }
  }
  const path = [];
  for (let n = goal; n !== undefined; n = prev[n]) path.unshift(n);
  return path;
}

/**
 * Points to walk through from p to the door of `toLocation`, starting at p.
 * Standing exactly at a door, this is the same route findRoute() gives.
 */
export function routeFrom(p, toLocation) {
  const atDoor = Object.keys(DOOR_NODE).find((loc) => dist(p, NODES[DOOR_NODE[loc]]) < 0.5);
  if (atDoor) return findRoute(atDoor, toLocation);

  const candidates = EDGES.map(([a, b]) => {
    const q = closestOnSegment(p, NODES[a], NODES[b]);
    return { a, b, q, d: dist(p, q) };
  }).sort((m, n) => m.d - n.d);
  const snap = candidates.find((c) => clearLine(p, c.q)) ?? candidates[0];

  const points = [p, snap.q, ...pathFromEdge(snap.q, snap.a, snap.b, DOOR_NODE[toLocation]).map((id) => NODES[id])];
  // Drop near-repeated points (e.g. when the snap point is a node itself),
  // keeping the later one so the route always ends exactly at the door.
  const route = points.filter((pt, i) => i === 0 || i === points.length - 1 || dist(pt, points[i + 1]) > 0.5);
  return route.map(({ x, y }) => ({ x, y }));
}
