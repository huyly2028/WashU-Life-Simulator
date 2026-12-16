# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Single source of truth for the campus map.
Builds the tile grid, places buildings/scenery, defines the walking graph,
validates it, then writes src/data/mapLayout.js, src/data/mapPaths.js and
preview images. Coordinates are map pixels (1x). North is up.

Real-campus reference (simplified):
  Forest Park Pkwy along the top; Village + Fraternity Row in the NW;
  Sumers + track in the W; Mudd Field centre-W; Olin centre; Brookings + its
  quad in the E; Forsyth Blvd across the middle; South 40 below it to the SW
  (Your Room, Bear's Den on the clock plaza); Wallace Dr on the S40's east edge,
  neighbourhood trees beyond; Wydown Blvd along the bottom.
"""
import json
import random
from PIL import Image, ImageDraw, ImageFont

A = "public/assets"
OUTJS = "src/data"
T = 16
COLS, ROWS = 56, 38
W, H = COLS * T, ROWS * T

# ---------------- ground grid ----------------
# g grass, f grass_flowers, F field, p path, b brick, z plaza,
# r road, n road_dash, c crosswalk
rnd = random.Random(2026)
G = [["f" if rnd.random() < 0.08 else "g" for _ in range(COLS)] for _ in range(ROWS)]


def fill(c0, c1, r0, r1, ch):
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1):
            G[r][c] = ch


# roads
fill(0, COLS - 1, 0, 0, "n"); fill(0, COLS - 1, 1, 1, "r")          # Forest Park Pkwy
fill(0, COLS - 1, 21, 21, "n"); fill(0, COLS - 1, 22, 22, "r")      # Forsyth Blvd
fill(0, COLS - 1, 36, 36, "n"); fill(0, COLS - 1, 37, 37, "r")      # Wydown Blvd
# sidewalks
fill(0, COLS - 1, 2, 2, "p")
fill(0, COLS - 1, 20, 20, "p")
fill(0, COLS - 1, 23, 23, "p")
fill(0, 27, 35, 35, "p")
fill(28, 29, 23, 35, "r")                                            # Wallace Dr
# main campus walks
fill(0, 42, 8, 8, "p"); fill(52, COLS - 1, 8, 8, "p")              # north walk
fill(12, 23, 10, 13, "F")                                            # Mudd Field
fill(43, 52, 13, 19, "F")                                            # Brookings Quad
fill(4, 46, 15, 15, "p")                                             # south walk
for col in (9, 35, 41):
    fill(col, col, 2, 20, "p")
fill(25, 25, 8, 20, "p")
fill(29, 29, 14, 14, "p")                                            # Olin door
fill(47, 48, 12, 20, "b")                                            # Brookings brick walk
# Forsyth crossing to the South 40
fill(9, 9, 21, 22, "c")
fill(9, 9, 23, 29, "p")
# South 40 clock plaza and stubs
fill(1, 26, 30, 31, "z")
fill(20, 20, 29, 29, "p"); fill(25, 25, 29, 29, "p")

WALKABLE = set("pbzc")

# ---------------- buildings ----------------
# x = left edge, bottom = bottom edge (sprites are anchored bottom-left)
SIZES = {
    "brookings": (128, 84), "olin": (112, 72), "sumers": (112, 84),
    "bears_den": (96, 84), "your_room": (96, 84), "village": (112, 80),
    "chapter_house": (84, 80), "duc": (128, 74), "hall_a": (64, 50), "hall_b": (48, 48),
    "dorm": (64, 50), "frat_house": (56, 58),
}
BUILDINGS = [  # interactive locations
    dict(id="village", location="village", name="The Village", sprite="village", x=32, bottom=128),
    dict(id="chapter", location="chapter", name="Chapter House", sprite="chapter_house", x=158, bottom=128,
         interactiveWhen="greekMember"),
    dict(id="duc", location="duc", name="The DUC", sprite="duc", x=420, bottom=320),
    dict(id="sumers", location="sumers", name="Sumers Rec Center", sprite="sumers", x=16, bottom=240),
    dict(id="olin", location="olin", name="Olin Library", sprite="olin", x=416, bottom=224),
    dict(id="mudd", location="mudd", name="Brookings Quad / Mudd Field", sprite="brookings", x=704, bottom=192),
    dict(id="room", location="room", name="Your Room (South 40)", sprite="your_room", x=24, bottom=480),
    dict(id="bd", location="bd", name="Bear's Den", sprite="bears_den", x=168, bottom=480),
]
FILLERS = [  # decorative, not clickable
    ("frat_house", 252, 128), ("frat_house", 318, 128),
    ("hall_a", 424, 128), ("hall_b", 500, 128), ("hall_b", 596, 128), ("hall_b", 844, 128),
    ("hall_b", 596, 320),
    ("dorm", 288, 464), ("dorm", 368, 464),
    ("dorm", 16, 560), ("dorm", 104, 560), ("dorm", 192, 560), ("dorm", 280, 560), ("dorm", 368, 560),
]
for b in BUILDINGS:
    w, h = SIZES[b["sprite"]]
    b.update(w=w, h=h, door=dict(x=b["x"] + w // 2, y=b["bottom"] + 8))

# ---------------- scenery ----------------
SC_SIZES = {"tree": (32, 36), "tree_fall": (32, 36), "pine": (16, 32), "lamp": (16, 32),
            "bench": (16, 16), "bush": (16, 16), "flowers": (16, 16), "track": (160, 64)}
SCENERY = [("track", 160, 320)]
for col in (14, 20, 34, 39):                     # lamps along the south walk
    SCENERY.append(("lamp", col * T, 240))
for col, bot in ((46, 240), (49, 240), (46, 304), (49, 304)):   # Brookings walk lamps
    SCENERY.append(("lamp", col * T, bot))
for col in (16, 18):
    SCENERY.append(("bench", col * T, 240))      # facing Mudd Field
for col, bot in ((44, 224), (51, 224), (44, 304), (51, 304)):
    SCENERY.append(("bench", col * T, bot))      # Brookings Quad
for col in (27, 31):
    SCENERY.append(("flowers", col * T, 240))    # Olin entrance beds
for col in (6, 18, 23):
    SCENERY.append(("bench", col * T, 512))      # clock plaza
for col in (12, 22):
    SCENERY.append(("flowers", col * T, 528))
for (col, bot) in ((2, 128), (10, 240), (22, 304), (26, 464)):
    SCENERY.append(("bush", col * T, bot))


def box(x, bottom, w, h, m=0):
    return (x - m, bottom - h - m, x + w + m, bottom + m)


def hit(a, b):
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


SOLID = [box(b["x"], b["bottom"], b["w"], b["h"], 2) for b in BUILDINGS]
SOLID += [box(x, bt, *SIZES[s], 2) for (s, x, bt) in FILLERS]
SOLID += [box(x, bt, *SC_SIZES[s], 1) for (s, x, bt) in SCENERY]
DOORS = [(b["door"]["x"], b["door"]["y"]) for b in BUILDINGS]

# trees: deliberate density per zone, rejection-sampled
trees = []


def zone_density(c, r):
    if 24 <= r <= 35 and c >= 30:
        return 0.55            # neighbourhood east of Wallace Dr
    if r <= 20:
        return 0.30            # main campus
    if 23 <= r <= 35:
        return 0.25            # South 40
    return 0


for r in range(3, ROWS - 2):
    for c in range(0, COLS):
        if rnd.random() > zone_density(c, r):
            continue
        east = c >= 30 and r >= 24
        kind = rnd.choice(["pine", "tree", "tree_fall"] if east else ["tree", "tree", "tree_fall"])
        w, h = SC_SIZES[kind]
        x = c * T + 8 - w // 2 + rnd.randint(-3, 3)
        bottom = r * T + 14
        bx = box(x + 3, bottom, w - 6, h)
        if G[r][c] not in "gf" or G[r - 1][c] not in "gf":
            continue
        # canopy must not cover roads or sit on top of walkways near its trunk
        tiles = {(tc, tr) for tc in range(max(0, bx[0] // T), min(COLS, bx[2] // T + 1))
                 for tr in range(max(0, bx[1] // T), min(ROWS, bx[3] // T + 1))}
        if any(G[tr][tc] in "rnc" for tc, tr in tiles):
            continue
        if any(G[min(ROWS - 1, r)][cc] in WALKABLE for cc in range(max(0, c - 1), min(COLS, c + 2))):
            continue
        if any(hit(bx, s) for s in SOLID):
            continue
        if any(bx[0] <= dx <= bx[2] and bx[1] <= dy <= bx[3] for dx, dy in DOORS):
            continue
        if any(abs(t[1] + SC_SIZES[t[0]][0] // 2 - (x + w // 2)) < (14 if east else 20)
               and abs(t[2] - bottom) < (10 if east else 14) for t in trees):
            continue
        trees.append((kind, x, bottom))
SCENERY += trees

# ---------------- walking graph ----------------
NODES = {
    # north walk (row 8, y=136)
    "village": (88, 136), "A9": (152, 136), "chapter": (200, 136), "A25": (408, 136),
    "A35": (568, 136), "A41": (664, 136),
    # south walk (row 15, y=248)
    "sumers": (72, 248), "B9": (152, 248), "B25": (408, 248), "B29": (472, 248),
    "B35": (568, 248), "B41": (664, 248), "B47": (768, 248),
    "olin": (472, 232), "mudd": (768, 200),
    # Forsyth sidewalk (row 20, y=328)
    "F9": (152, 328), "F25": (408, 328), "duc": (484, 328), "F35": (568, 328), "F41": (664, 328), "F47": (768, 328),
    # crossing and South 40
    "S9": (152, 376), "P9": (152, 488), "room": (72, 488), "bd": (216, 488),
}
EDGES = [
    ("village", "A9"), ("A9", "chapter"), ("chapter", "A25"), ("A25", "A35"), ("A35", "A41"),
    ("A9", "B9"), ("B9", "F9"), ("A25", "B25"), ("B25", "F25"), ("A35", "B35"), ("B35", "F35"),
    ("A41", "B41"), ("B41", "F41"),
    ("sumers", "B9"), ("B9", "B25"), ("B25", "B29"), ("B29", "B35"), ("B35", "B41"), ("B41", "B47"),
    ("B29", "olin"), ("B47", "mudd"), ("B47", "F47"),
    ("F9", "F25"), ("F25", "duc"), ("duc", "F35"), ("F35", "F41"), ("F41", "F47"),
    ("F9", "S9"), ("S9", "P9"), ("room", "P9"), ("P9", "bd"),
]
DOOR_NODE = {b["location"]: b["location"] for b in BUILDINGS}

# ---------------- validation ----------------
problems = []
for b in BUILDINGS:
    assert NODES[b["location"]] == (b["door"]["x"], b["door"]["y"]), (b["id"], NODES[b["location"]], b["door"])
for a, b in EDGES:
    (x0, y0), (x1, y1) = NODES[a], NODES[b]
    if x0 != x1 and y0 != y1:
        problems.append(f"diagonal edge {a}-{b}")
    steps = max(abs(x1 - x0), abs(y1 - y0)) // 2 or 1
    for i in range(steps + 1):
        x = x0 + (x1 - x0) * i / steps
        y = y0 + (y1 - y0) * i / steps
        ch = G[int(y) // T][int(x) // T]
        if ch not in WALKABLE:
            problems.append(f"edge {a}-{b} leaves the path at ({x:.0f},{y:.0f}) tile '{ch}'")
            break
        pt = (x, y)
        for s in SOLID[:len(BUILDINGS) + len(FILLERS)]:
            if s[0] + 2 < x < s[2] - 2 and s[3] - 22 < y < s[3] - 2:
                problems.append(f"edge {a}-{b} passes under a building at ({x:.0f},{y:.0f})")
                break
# connectivity
adj = {n: set() for n in NODES}
for a, b in EDGES:
    adj[a].add(b); adj[b].add(a)
seen, stack = set(), ["room"]
while stack:
    n = stack.pop()
    if n in seen:
        continue
    seen.add(n); stack += adj[n]
for loc in DOOR_NODE:
    if loc not in seen:
        problems.append(f"{loc} unreachable from room")
print("validation:", "OK" if not problems else problems)
assert not problems

# ---------------- write JS ----------------
import os
os.makedirs(OUTJS, exist_ok=True)
ground_rows = ["".join(row) for row in G]
layout_js = f"""// Campus map layout. Generated from art-source/build_map.py; edit there and
// re-run rather than hand-editing (or hand-edit freely and stop regenerating).
// All coordinates are 1x map pixels; scale the whole map by one whole number.
// Sprites are anchored by their bottom-left corner: top = bottom - h.

export const TILE = {T};
export const MAP_COLS = {COLS};
export const MAP_ROWS = {ROWS};
export const MAP_WIDTH = {W};
export const MAP_HEIGHT = {H};

// One character per 16x16 tile -> file in public/assets/tiles/
export const TILE_TYPES = {{
  g: "grass", f: "grass_flowers", F: "field", p: "path", b: "brick", z: "plaza",
  r: "road", n: "road_dash", c: "crosswalk",
}};

export const GROUND = [
{chr(10).join('  "' + r + '",' for r in ground_rows)}
];

// Locations. door = where the player stands (also a node in mapPaths.js).
// interactiveWhen: always drawn, but only hoverable/clickable (and only gets a door
// marker) once that condition is true in game state; until then treat it like a filler.
export const BUILDINGS = {json.dumps(BUILDINGS, indent=2)};

// Non-interactive buildings (muted colours so the clickable ones stand out).
export const FILLER_BUILDINGS = {json.dumps([dict(sprite=s, x=x, bottom=bt, w=SIZES[s][0], h=SIZES[s][1]) for s, x, bt in FILLERS], indent=2)};

// Trees, lamps, benches, etc. The track is a flat ground decal (draw it under everything else).
export const SCENERY = {json.dumps([dict(sprite=s, x=x, bottom=bt, w=SC_SIZES[s][0], h=SC_SIZES[s][1]) for s, x, bt in SCENERY])};

// Street names, drawn as small pixel-font text on the road (optional polish).
export const STREET_LABELS = [
  {{ text: "FOREST PARK PKWY", x: 600, y: 16 }},
  {{ text: "FORSYTH BLVD", x: 600, y: 352 }},
  {{ text: "WYDOWN BLVD", x: 600, y: 592 }},
  {{ text: "WALLACE DR", x: 464, y: 470, vertical: true }},
];
"""
open(f"{OUTJS}/mapLayout.js", "w").write(layout_js)

paths_js = f"""// Walking graph for click-to-travel. Generated from art-source/build_map.py.
// Every edge is a straight horizontal or vertical run along path tiles
// (validated at generation). Node ids that match a location id are doors.

export const NODES = {{
{chr(10).join(f'  {k}: {{ x: {v[0]}, y: {v[1]} }},' for k, v in NODES.items())}
}};

export const EDGES = [
{chr(10).join(f'  ["{a}", "{b}"],' for a, b in EDGES)}
];

// location id -> node id of its door
export const DOOR_NODE = {json.dumps(DOOR_NODE)};

// Shortest route between two doors (BFS over the graph, then by distance).
// Returns an array of {{x, y}} points from start to end, inclusive.
export function findRoute(fromLocation, toLocation) {{
  const start = DOOR_NODE[fromLocation];
  const goal = DOOR_NODE[toLocation];
  const adj = {{}};
  for (const [a, b] of EDGES) {{
    (adj[a] ||= []).push(b);
    (adj[b] ||= []).push(a);
  }}
  const dist = {{ [start]: 0 }};
  const prev = {{}};
  const queue = [start];
  while (queue.length) {{
    queue.sort((m, n) => dist[m] - dist[n]);
    const node = queue.shift();
    if (node === goal) break;
    for (const next of adj[node] || []) {{
      const a = NODES[node], b = NODES[next];
      const d = dist[node] + Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (dist[next] === undefined || d < dist[next]) {{
        dist[next] = d;
        prev[next] = node;
        queue.push(next);
      }}
    }}
  }}
  const route = [];
  for (let n = goal; n !== undefined; n = prev[n]) route.unshift(NODES[n]);
  return route[0] === NODES[start] ? route : [NODES[start], NODES[goal]];
}}
"""
open(f"{OUTJS}/mapPaths.js", "w").write(paths_js)

# ---------------- render previews ----------------
tiles = {k: Image.open(f"{A}/tiles/{v}.png") for k, v in
         dict(g="grass", f="grass_flowers", F="field", p="path", b="brick", z="plaza",
              r="road", n="road_dash", c="crosswalk").items()}
m = Image.new("RGBA", (W, H))
for r in range(ROWS):
    for c in range(COLS):
        m.alpha_composite(tiles[G[r][c]], (c * T, r * T))
draw = []
for s, x, bt in SCENERY:
    im = Image.open(f"{A}/scenery/{s}.png")
    draw.append((-1 if s == "track" else bt, im, x, bt))
for s, x, bt in FILLERS:
    draw.append((bt, Image.open(f"{A}/buildings/{s}.png"), x, bt))
for b in BUILDINGS:
    draw.append((b["bottom"], Image.open(f"{A}/buildings/{b['sprite']}.png"), b["x"], b["bottom"]))
player = Image.open(f"{A}/sprites/player.png").crop((0, 0, 16, 24))
rx, ry = NODES["room"]
draw.append((ry, player, rx - 8, ry))
for _, im, x, bt in sorted(draw, key=lambda d: d[0]):
    m.alpha_composite(im, (x, bt - im.height))

S = 2
big = m.resize((W * S, H * S), Image.NEAREST)
d = ImageDraw.Draw(big)
f = ImageFont.load_default(size=13)
for lab in (("FOREST PARK PARKWAY", 560, 10), ("FORSYTH BOULEVARD", 560, 345), ("WYDOWN BOULEVARD", 560, 585)):
    d.text((lab[1] * S, lab[2] * S), lab[0], font=f, fill=(236, 234, 226))
big.convert("RGB").save(f"{A}/campus_map_preview.png")

# labelled + graph overlay (for checking)
dbg = big.copy()
d = ImageDraw.Draw(dbg)
for a, b in EDGES:
    (x0, y0), (x1, y1) = NODES[a], NODES[b]
    d.line([(x0 * S, y0 * S), (x1 * S, y1 * S)], fill=(30, 140, 255), width=3)
fl = ImageFont.load_default(size=18)
for b in BUILDINGS:
    x, y = b["door"]["x"] * S, b["door"]["y"] * S
    d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 210, 0), outline=(0, 0, 0))
    tw = d.textlength(b["name"], font=fl)
    lx, ly = (b["x"] + b["w"] / 2) * S - tw / 2, (b["bottom"] - b["h"]) * S - 26
    d.rounded_rectangle([lx - 6, ly - 2, lx + tw + 6, ly + 22], radius=5, fill=(42, 28, 30))
    d.text((lx, ly), b["name"], font=fl, fill=(244, 238, 220))
dbg.convert("RGB").save(f"{A}/campus_map_labeled.png")
print("trees:", len(trees), "scenery total:", len(SCENERY))
