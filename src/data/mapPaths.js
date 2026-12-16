// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Walking graph for click-to-travel. Generated from art-source/build_map.py.
// Every edge is a straight horizontal or vertical run along path tiles
// (validated at generation). Node ids that match a location id are doors.

export const NODES = {
  village: { x: 88, y: 136 },
  A9: { x: 152, y: 136 },
  chapter: { x: 200, y: 136 },
  A25: { x: 408, y: 136 },
  A35: { x: 568, y: 136 },
  A41: { x: 664, y: 136 },
  sumers: { x: 72, y: 248 },
  B9: { x: 152, y: 248 },
  B25: { x: 408, y: 248 },
  B29: { x: 472, y: 248 },
  B35: { x: 568, y: 248 },
  B41: { x: 664, y: 248 },
  B47: { x: 768, y: 248 },
  olin: { x: 472, y: 232 },
  mudd: { x: 768, y: 200 },
  F9: { x: 152, y: 328 },
  F25: { x: 408, y: 328 },
  duc: { x: 484, y: 328 },
  F35: { x: 568, y: 328 },
  F41: { x: 664, y: 328 },
  F47: { x: 768, y: 328 },
  S9: { x: 152, y: 376 },
  P9: { x: 152, y: 488 },
  room: { x: 72, y: 488 },
  bd: { x: 216, y: 488 },
};

export const EDGES = [
  ["village", "A9"],
  ["A9", "chapter"],
  ["chapter", "A25"],
  ["A25", "A35"],
  ["A35", "A41"],
  ["A9", "B9"],
  ["B9", "F9"],
  ["A25", "B25"],
  ["B25", "F25"],
  ["A35", "B35"],
  ["B35", "F35"],
  ["A41", "B41"],
  ["B41", "F41"],
  ["sumers", "B9"],
  ["B9", "B25"],
  ["B25", "B29"],
  ["B29", "B35"],
  ["B35", "B41"],
  ["B41", "B47"],
  ["B29", "olin"],
  ["B47", "mudd"],
  ["B47", "F47"],
  ["F9", "F25"],
  ["F25", "duc"],
  ["duc", "F35"],
  ["F35", "F41"],
  ["F41", "F47"],
  ["F9", "S9"],
  ["S9", "P9"],
  ["room", "P9"],
  ["P9", "bd"],
];

// location id -> node id of its door
export const DOOR_NODE = {"village": "village", "chapter": "chapter", "duc": "duc", "sumers": "sumers", "olin": "olin", "mudd": "mudd", "room": "room", "bd": "bd"};

// Shortest route between two doors (BFS over the graph, then by distance).
// Returns an array of {x, y} points from start to end, inclusive.
export function findRoute(fromLocation, toLocation) {
  const start = DOOR_NODE[fromLocation];
  const goal = DOOR_NODE[toLocation];
  const adj = {};
  for (const [a, b] of EDGES) {
    (adj[a] ||= []).push(b);
    (adj[b] ||= []).push(a);
  }
  const dist = { [start]: 0 };
  const prev = {};
  const queue = [start];
  while (queue.length) {
    queue.sort((m, n) => dist[m] - dist[n]);
    const node = queue.shift();
    if (node === goal) break;
    for (const next of adj[node] || []) {
      const a = NODES[node], b = NODES[next];
      const d = dist[node] + Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (dist[next] === undefined || d < dist[next]) {
        dist[next] = d;
        prev[next] = node;
        queue.push(next);
      }
    }
  }
  const route = [];
  for (let n = goal; n !== undefined; n = prev[n]) route.unshift(NODES[n]);
  return route[0] === NODES[start] ? route : [NODES[start], NODES[goal]];
}
