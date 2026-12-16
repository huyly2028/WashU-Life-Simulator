// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Campus map layout. Generated from art-source/build_map.py; edit there and
// re-run rather than hand-editing (or hand-edit freely and stop regenerating).
// All coordinates are 1x map pixels; scale the whole map by one whole number.
// Sprites are anchored by their bottom-left corner: top = bottom - h.

export const TILE = 16;
export const MAP_COLS = 56;
export const MAP_ROWS = 38;
export const MAP_WIDTH = 896;
export const MAP_HEIGHT = 608;

// One character per 16x16 tile -> file in public/assets/tiles/
export const TILE_TYPES = {
  g: "grass", f: "grass_flowers", F: "field", p: "path", b: "brick", z: "plaza",
  r: "road", n: "road_dash", c: "crosswalk",
};

export const GROUND = [
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
  "pppppppppppppppppppppppppppppppppppppppppppppppppppppppp",
  "gggggfgggpgggggggggggggggggfgggggggpgggggpgggggggggggggg",
  "gggggggggpgggggggggggggfggggfgfggggpgggggpgggggggggggggf",
  "gggggggggpgggggggggfggggggggggggggfpgggggpgggggggggfgggg",
  "gggggggggpggggggggggggggggggggggfggpgggggpggggggfggggggg",
  "ggfggggggpgggggggggfgggggggggggggggpgggggpgggggggggggggg",
  "pppppppppppppppppppppppppppppppppppppppppppgggggggggpppp",
  "gfggggfggpgggggggggggggggpgggggggggpfgfggpgggggfgfgggggg",
  "gggggggggpggFFFFFFFFFFFFgpgggggggggpgggggpgfggggggggfggg",
  "ggfggggggpgfFFFFFFFFFFFFgpgggggggggpgggggpggfggggggggfgg",
  "ggggfggggpggFFFFFFFFFFFFgpggfgfggggpggfggpgggggbbggggggg",
  "gggggggggpggFFFFFFFFFFFFfpgggggfgggpggfggpgFFFFbbFFFFfgg",
  "gggggggggpgggfgfgfggggggfpgggpgggggpgggggpgFFFFbbFFFFggf",
  "ggggpppppppppppppppppppppppppppppppppppppppppppbbFFFFggg",
  "ggfggggggpgggggggggggggggpggggggggfpfggggpgFFFFbbFFFFggg",
  "ggggggggfpggggggfggggggggpgggfgggggpgggggpgFFFFbbFFFFggf",
  "gggggfgggpgggggggggggggggpggggggfggpgggggpgFFFFbbFFFFggg",
  "gggggggggpgggggggggggggggpgggfgfgggpgggggpgFFFFbbFFFFggf",
  "pppppppppppppppppppppppppppppppppppppppppppppppbbppppppp",
  "nnnnnnnnncnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "rrrrrrrrrcrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
  "pppppppppppppppppppppppppppprrpppppppppppppppppppppppppp",
  "ggggggfgfpgfggfffggfggggfgggrrggggggggggffggfggffggggggg",
  "ggggggfggpggfgggggggfgggggggrrgggggggggggggfgggggggggggg",
  "gggggggggpggggfgggfgggggggggrrgggggffgggggfgggfggggggggg",
  "ggggggfggpgggggffgggggggggggrrfgggggfgggfgggggggggfggggg",
  "gggggfgggpggggggggggggggggggrrgggggggggggggggggfgggggggg",
  "ggfggggggpgfggggggggpggfgpggrrgggggggggggggfgggggggggfgg",
  "gzzzzzzzzzzzzzzzzzzzzzzzzzzgrrfggggggggggggggggfgggggggg",
  "gzzzzzzzzzzzzzzzzzzzzzzzzzzgrrggggggggfggggggggggggggggg",
  "ggggfgfgggfgggggggfggggggggfrrgggggggggggggffgggggggfggg",
  "ggggfggggggggggggggggfggggggrrggggggggfggggggggggggggfgg",
  "ggggggggggggggggfggggfggggggrrggggfgfgggfggggggggggggggg",
  "pppppppppppppppppppppppppppprrgggggggggggfgggggggggggfgg",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
];

// Locations. door = where the player stands (also a node in mapPaths.js).
// interactiveWhen: always drawn, but only hoverable/clickable (and only gets a door
// marker) once that condition is true in game state; until then treat it like a filler.
export const BUILDINGS = [
  {
    "id": "village",
    "location": "village",
    "name": "The Village",
    "sprite": "village",
    "x": 32,
    "bottom": 128,
    "w": 112,
    "h": 80,
    "door": {
      "x": 88,
      "y": 136
    }
  },
  {
    "id": "chapter",
    "location": "chapter",
    "name": "Chapter House",
    "sprite": "chapter_house",
    "x": 158,
    "bottom": 128,
    "interactiveWhen": "greekMember",
    "w": 84,
    "h": 80,
    "door": {
      "x": 200,
      "y": 136
    }
  },
  {
    "id": "duc",
    "location": "duc",
    "name": "The DUC",
    "sprite": "duc",
    "x": 420,
    "bottom": 320,
    "w": 128,
    "h": 74,
    "door": {
      "x": 484,
      "y": 328
    }
  },
  {
    "id": "sumers",
    "location": "sumers",
    "name": "Sumers Rec Center",
    "sprite": "sumers",
    "x": 16,
    "bottom": 240,
    "w": 112,
    "h": 84,
    "door": {
      "x": 72,
      "y": 248
    }
  },
  {
    "id": "olin",
    "location": "olin",
    "name": "Olin Library",
    "sprite": "olin",
    "x": 416,
    "bottom": 224,
    "w": 112,
    "h": 72,
    "door": {
      "x": 472,
      "y": 232
    }
  },
  {
    "id": "mudd",
    "location": "mudd",
    "name": "Brookings Quad / Mudd Field",
    "sprite": "brookings",
    "x": 704,
    "bottom": 192,
    "w": 128,
    "h": 84,
    "door": {
      "x": 768,
      "y": 200
    }
  },
  {
    "id": "room",
    "location": "room",
    "name": "Your Room (South 40)",
    "sprite": "your_room",
    "x": 24,
    "bottom": 480,
    "w": 96,
    "h": 84,
    "door": {
      "x": 72,
      "y": 488
    }
  },
  {
    "id": "bd",
    "location": "bd",
    "name": "Bear's Den",
    "sprite": "bears_den",
    "x": 168,
    "bottom": 480,
    "w": 96,
    "h": 84,
    "door": {
      "x": 216,
      "y": 488
    }
  }
];

// Non-interactive buildings (muted colours so the clickable ones stand out).
export const FILLER_BUILDINGS = [
  {
    "sprite": "frat_house",
    "x": 252,
    "bottom": 128,
    "w": 56,
    "h": 58
  },
  {
    "sprite": "frat_house",
    "x": 318,
    "bottom": 128,
    "w": 56,
    "h": 58
  },
  {
    "sprite": "hall_a",
    "x": 424,
    "bottom": 128,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "hall_b",
    "x": 500,
    "bottom": 128,
    "w": 48,
    "h": 48
  },
  {
    "sprite": "hall_b",
    "x": 596,
    "bottom": 128,
    "w": 48,
    "h": 48
  },
  {
    "sprite": "hall_b",
    "x": 844,
    "bottom": 128,
    "w": 48,
    "h": 48
  },
  {
    "sprite": "hall_b",
    "x": 596,
    "bottom": 320,
    "w": 48,
    "h": 48
  },
  {
    "sprite": "dorm",
    "x": 288,
    "bottom": 464,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "dorm",
    "x": 368,
    "bottom": 464,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "dorm",
    "x": 16,
    "bottom": 560,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "dorm",
    "x": 104,
    "bottom": 560,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "dorm",
    "x": 192,
    "bottom": 560,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "dorm",
    "x": 280,
    "bottom": 560,
    "w": 64,
    "h": 50
  },
  {
    "sprite": "dorm",
    "x": 368,
    "bottom": 560,
    "w": 64,
    "h": 50
  }
];

// Trees, lamps, benches, etc. The track is a flat ground decal (draw it under everything else).
export const SCENERY = [{"sprite": "track", "x": 160, "bottom": 320, "w": 160, "h": 64}, {"sprite": "lamp", "x": 224, "bottom": 240, "w": 16, "h": 32}, {"sprite": "lamp", "x": 320, "bottom": 240, "w": 16, "h": 32}, {"sprite": "lamp", "x": 544, "bottom": 240, "w": 16, "h": 32}, {"sprite": "lamp", "x": 624, "bottom": 240, "w": 16, "h": 32}, {"sprite": "lamp", "x": 736, "bottom": 240, "w": 16, "h": 32}, {"sprite": "lamp", "x": 784, "bottom": 240, "w": 16, "h": 32}, {"sprite": "lamp", "x": 736, "bottom": 304, "w": 16, "h": 32}, {"sprite": "lamp", "x": 784, "bottom": 304, "w": 16, "h": 32}, {"sprite": "bench", "x": 256, "bottom": 240, "w": 16, "h": 16}, {"sprite": "bench", "x": 288, "bottom": 240, "w": 16, "h": 16}, {"sprite": "bench", "x": 704, "bottom": 224, "w": 16, "h": 16}, {"sprite": "bench", "x": 816, "bottom": 224, "w": 16, "h": 16}, {"sprite": "bench", "x": 704, "bottom": 304, "w": 16, "h": 16}, {"sprite": "bench", "x": 816, "bottom": 304, "w": 16, "h": 16}, {"sprite": "flowers", "x": 432, "bottom": 240, "w": 16, "h": 16}, {"sprite": "flowers", "x": 496, "bottom": 240, "w": 16, "h": 16}, {"sprite": "bench", "x": 96, "bottom": 512, "w": 16, "h": 16}, {"sprite": "bench", "x": 288, "bottom": 512, "w": 16, "h": 16}, {"sprite": "bench", "x": 368, "bottom": 512, "w": 16, "h": 16}, {"sprite": "flowers", "x": 192, "bottom": 528, "w": 16, "h": 16}, {"sprite": "flowers", "x": 352, "bottom": 528, "w": 16, "h": 16}, {"sprite": "bush", "x": 32, "bottom": 128, "w": 16, "h": 16}, {"sprite": "bush", "x": 160, "bottom": 240, "w": 16, "h": 16}, {"sprite": "bush", "x": 352, "bottom": 304, "w": 16, "h": 16}, {"sprite": "bush", "x": 416, "bottom": 464, "w": 16, "h": 16}, {"sprite": "tree_fall", "x": -5, "bottom": 78, "w": 32, "h": 36}, {"sprite": "tree", "x": 519, "bottom": 78, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 682, "bottom": 78, "w": 32, "h": 36}, {"sprite": "tree", "x": 728, "bottom": 78, "w": 32, "h": 36}, {"sprite": "tree", "x": 837, "bottom": 78, "w": 32, "h": 36}, {"sprite": "tree", "x": 775, "bottom": 94, "w": 32, "h": 36}, {"sprite": "tree", "x": 582, "bottom": 174, "w": 32, "h": 36}, {"sprite": "tree", "x": 839, "bottom": 174, "w": 32, "h": 36}, {"sprite": "tree", "x": 875, "bottom": 174, "w": 32, "h": 36}, {"sprite": "tree", "x": 598, "bottom": 190, "w": 32, "h": 36}, {"sprite": "tree", "x": 602, "bottom": 206, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 838, "bottom": 206, "w": 32, "h": 36}, {"sprite": "tree", "x": 875, "bottom": 206, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 165, "bottom": 222, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 585, "bottom": 238, "w": 32, "h": 36}, {"sprite": "tree", "x": 870, "bottom": 238, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 856, "bottom": 270, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 42, "bottom": 286, "w": 32, "h": 36}, {"sprite": "tree", "x": 328, "bottom": 286, "w": 32, "h": 36}, {"sprite": "tree", "x": 839, "bottom": 286, "w": 32, "h": 36}, {"sprite": "tree", "x": -6, "bottom": 302, "w": 32, "h": 36}, {"sprite": "tree", "x": 38, "bottom": 302, "w": 32, "h": 36}, {"sprite": "tree", "x": 59, "bottom": 302, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 102, "bottom": 302, "w": 32, "h": 36}, {"sprite": "tree", "x": 840, "bottom": 302, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 869, "bottom": 302, "w": 32, "h": 36}, {"sprite": "tree", "x": 5, "bottom": 318, "w": 32, "h": 36}, {"sprite": "tree", "x": 101, "bottom": 318, "w": 32, "h": 36}, {"sprite": "tree", "x": 538, "bottom": 414, "w": 32, "h": 36}, {"sprite": "pine", "x": 563, "bottom": 414, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 597, "bottom": 414, "w": 32, "h": 36}, {"sprite": "tree", "x": 616, "bottom": 414, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 633, "bottom": 414, "w": 32, "h": 36}, {"sprite": "pine", "x": 659, "bottom": 414, "w": 16, "h": 32}, {"sprite": "tree", "x": 683, "bottom": 414, "w": 32, "h": 36}, {"sprite": "tree", "x": 709, "bottom": 414, "w": 32, "h": 36}, {"sprite": "pine", "x": 784, "bottom": 414, "w": 16, "h": 32}, {"sprite": "tree", "x": 794, "bottom": 414, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 856, "bottom": 414, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 488, "bottom": 430, "w": 32, "h": 36}, {"sprite": "tree", "x": 507, "bottom": 430, "w": 32, "h": 36}, {"sprite": "pine", "x": 531, "bottom": 430, "w": 16, "h": 32}, {"sprite": "tree", "x": 632, "bottom": 430, "w": 32, "h": 36}, {"sprite": "tree", "x": 647, "bottom": 430, "w": 32, "h": 36}, {"sprite": "tree", "x": 663, "bottom": 430, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 711, "bottom": 430, "w": 32, "h": 36}, {"sprite": "tree", "x": 728, "bottom": 430, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 773, "bottom": 430, "w": 32, "h": 36}, {"sprite": "pine", "x": 832, "bottom": 430, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 855, "bottom": 430, "w": 32, "h": 36}, {"sprite": "pine", "x": 878, "bottom": 430, "w": 16, "h": 32}, {"sprite": "tree", "x": -11, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 485, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 504, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 521, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 535, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 568, "bottom": 446, "w": 32, "h": 36}, {"sprite": "pine", "x": 591, "bottom": 446, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 603, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 651, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 712, "bottom": 446, "w": 32, "h": 36}, {"sprite": "tree", "x": 773, "bottom": 446, "w": 32, "h": 36}, {"sprite": "pine", "x": 832, "bottom": 446, "w": 16, "h": 32}, {"sprite": "tree", "x": 874, "bottom": 446, "w": 32, "h": 36}, {"sprite": "pine", "x": 493, "bottom": 462, "w": 16, "h": 32}, {"sprite": "pine", "x": 514, "bottom": 462, "w": 16, "h": 32}, {"sprite": "pine", "x": 579, "bottom": 462, "w": 16, "h": 32}, {"sprite": "pine", "x": 609, "bottom": 462, "w": 16, "h": 32}, {"sprite": "pine", "x": 625, "bottom": 462, "w": 16, "h": 32}, {"sprite": "tree", "x": 646, "bottom": 462, "w": 32, "h": 36}, {"sprite": "pine", "x": 738, "bottom": 462, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 757, "bottom": 462, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 775, "bottom": 462, "w": 32, "h": 36}, {"sprite": "tree", "x": 807, "bottom": 462, "w": 32, "h": 36}, {"sprite": "tree", "x": 821, "bottom": 462, "w": 32, "h": 36}, {"sprite": "tree", "x": 840, "bottom": 462, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 871, "bottom": 462, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 485, "bottom": 478, "w": 32, "h": 36}, {"sprite": "pine", "x": 510, "bottom": 478, "w": 16, "h": 32}, {"sprite": "tree", "x": 518, "bottom": 478, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 550, "bottom": 478, "w": 32, "h": 36}, {"sprite": "tree", "x": 587, "bottom": 478, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 619, "bottom": 478, "w": 32, "h": 36}, {"sprite": "pine", "x": 654, "bottom": 478, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 667, "bottom": 478, "w": 32, "h": 36}, {"sprite": "tree", "x": 699, "bottom": 478, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 727, "bottom": 478, "w": 32, "h": 36}, {"sprite": "pine", "x": 771, "bottom": 478, "w": 16, "h": 32}, {"sprite": "pine", "x": 818, "bottom": 478, "w": 16, "h": 32}, {"sprite": "pine", "x": 882, "bottom": 478, "w": 16, "h": 32}, {"sprite": "pine", "x": 494, "bottom": 494, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 502, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree", "x": 517, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree", "x": 570, "bottom": 494, "w": 32, "h": 36}, {"sprite": "pine", "x": 592, "bottom": 494, "w": 16, "h": 32}, {"sprite": "pine", "x": 609, "bottom": 494, "w": 16, "h": 32}, {"sprite": "pine", "x": 624, "bottom": 494, "w": 16, "h": 32}, {"sprite": "pine", "x": 639, "bottom": 494, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 665, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 699, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree", "x": 744, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 779, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree", "x": 811, "bottom": 494, "w": 32, "h": 36}, {"sprite": "tree", "x": 840, "bottom": 494, "w": 32, "h": 36}, {"sprite": "pine", "x": 495, "bottom": 510, "w": 16, "h": 32}, {"sprite": "tree", "x": 519, "bottom": 510, "w": 32, "h": 36}, {"sprite": "pine", "x": 573, "bottom": 510, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 646, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 666, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 680, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree", "x": 714, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 730, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree", "x": 773, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree", "x": 826, "bottom": 510, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 841, "bottom": 510, "w": 32, "h": 36}, {"sprite": "pine", "x": 863, "bottom": 510, "w": 16, "h": 32}, {"sprite": "pine", "x": 529, "bottom": 526, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 554, "bottom": 526, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 569, "bottom": 526, "w": 32, "h": 36}, {"sprite": "pine", "x": 611, "bottom": 526, "w": 16, "h": 32}, {"sprite": "tree", "x": 634, "bottom": 526, "w": 32, "h": 36}, {"sprite": "pine", "x": 691, "bottom": 526, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 741, "bottom": 526, "w": 32, "h": 36}, {"sprite": "tree", "x": 523, "bottom": 542, "w": 32, "h": 36}, {"sprite": "pine", "x": 562, "bottom": 542, "w": 16, "h": 32}, {"sprite": "pine", "x": 589, "bottom": 542, "w": 16, "h": 32}, {"sprite": "tree", "x": 599, "bottom": 542, "w": 32, "h": 36}, {"sprite": "pine", "x": 638, "bottom": 542, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 651, "bottom": 542, "w": 32, "h": 36}, {"sprite": "pine", "x": 701, "bottom": 542, "w": 16, "h": 32}, {"sprite": "pine", "x": 722, "bottom": 542, "w": 16, "h": 32}, {"sprite": "tree", "x": 761, "bottom": 542, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 777, "bottom": 542, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 795, "bottom": 542, "w": 32, "h": 36}, {"sprite": "tree", "x": 841, "bottom": 542, "w": 32, "h": 36}, {"sprite": "pine", "x": 878, "bottom": 542, "w": 16, "h": 32}, {"sprite": "tree", "x": 504, "bottom": 558, "w": 32, "h": 36}, {"sprite": "pine", "x": 527, "bottom": 558, "w": 16, "h": 32}, {"sprite": "pine", "x": 559, "bottom": 558, "w": 16, "h": 32}, {"sprite": "tree", "x": 586, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 632, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 647, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree", "x": 664, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree", "x": 694, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree", "x": 774, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree", "x": 789, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 805, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree", "x": 826, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 870, "bottom": 558, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 501, "bottom": 574, "w": 32, "h": 36}, {"sprite": "pine", "x": 543, "bottom": 574, "w": 16, "h": 32}, {"sprite": "tree_fall", "x": 571, "bottom": 574, "w": 32, "h": 36}, {"sprite": "pine", "x": 594, "bottom": 574, "w": 16, "h": 32}, {"sprite": "tree", "x": 614, "bottom": 574, "w": 32, "h": 36}, {"sprite": "pine", "x": 643, "bottom": 574, "w": 16, "h": 32}, {"sprite": "pine", "x": 674, "bottom": 574, "w": 16, "h": 32}, {"sprite": "pine", "x": 720, "bottom": 574, "w": 16, "h": 32}, {"sprite": "tree", "x": 730, "bottom": 574, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 789, "bottom": 574, "w": 32, "h": 36}, {"sprite": "tree_fall", "x": 811, "bottom": 574, "w": 32, "h": 36}, {"sprite": "tree", "x": 841, "bottom": 574, "w": 32, "h": 36}, {"sprite": "tree", "x": 869, "bottom": 574, "w": 32, "h": 36}];

// Street names, drawn as small pixel-font text on the road (optional polish).
export const STREET_LABELS = [
  { text: "FOREST PARK PKWY", x: 600, y: 16 },
  { text: "FORSYTH BLVD", x: 600, y: 352 },
  { text: "WYDOWN BLVD", x: 600, y: 592 },
  { text: "WALLACE DR", x: 464, y: 470, vertical: true },
];
