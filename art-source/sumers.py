# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Sumers Recreation Center: red-granite gothic front with crenellated towers,
limestone arch entrance and red banners, a glass addition to the right, a brick
pier colonnade to the left, and the bronze bears statue out front. 112x84."""
from common import Canvas

c = Canvas(112, 84, seed=55)
GROUND = 75


def granite(x0, y0, x1, y1):
    c.texture(x0, y0, x1, y1, "gran_m", "gran_l", "gran_d", pl=0.22, pd=0.10)
    for y in range(y0 + 2, y1 + 1, 3):
        for x in range(x0, x1 + 1):
            if c.rnd.random() < 0.22:
                c.put(x, y, "gran_d")


# --- brick pier colonnade on the left -----------------------------------
c.rect(2, 38, 23, 40, "lime_m")
c.rect(2, 38, 23, 38, "lime_l")
c.rect(2, 41, 23, GROUND, "glass2_d")
for x in range(2, 24, 5):
    c.texture(x, 41, x + 2, GROUND, "rb_m", "rb_l", "rb_d", courses=True)

# --- glass addition on the right ----------------------------------------
GX0, GX1 = 78, 109
c.rect(GX0, 30, GX1, 33, "metal_l")
c.rect(GX0, 33, GX1, 33, "metal_d")
c.rect(GX0, 34, GX1, GROUND, "glass2")
for y in range(34, GROUND + 1):
    for x in range(GX0, GX1 + 1):
        if (x - GX0) % 6 == 0 or (y - 34) % 10 == 0:
            c.put(x, y, "metal_m")
        elif (x - GX0) % 6 == 1 and (y - 34) % 10 < 4:
            c.put(x, y, "glass2_hi")
c.rect(GX0, 34, GX0 + 2, GROUND, "lime_l")

# --- gothic granite block ---------------------------------------------
LT = (22, 41)     # left tower (tallest)
CB = (42, 61)     # centre, with the entrance
RT = (62, 77)     # right tower
granite(LT[0], 12, LT[1], GROUND)
c.crenellate(LT[0], LT[1], 8, c="gran_l", cd="gran_d")
c.rect(LT[0], 11, LT[1], 12, "lime_l")
granite(CB[0], 26, CB[1], GROUND)
c.crenellate(CB[0], CB[1], 22, c="gran_l", cd="gran_d")
c.rect(CB[0], 25, CB[1], 26, "lime_l")
granite(RT[0], 18, RT[1], GROUND)
c.crenellate(RT[0], RT[1], 14, c="gran_l", cd="gran_d")
c.rect(RT[0], 17, RT[1], 18, "lime_l")
for (x0, x1) in (LT, RT):
    c.quoins(x0, 19, GROUND - 3, "L")
    c.quoins(x1, 19, GROUND - 3, "R")
# string courses
for y in (44, 60):
    c.rect(LT[0], y, RT[1], y, "lime_l")
    c.rect(LT[0], y + 1, RT[1], y + 1, "lime_d")
c.rect(LT[0], GROUND - 2, RT[1], GROUND, "lime_m")

# carved stone plaques
c.rect(28, 16, 34, 21, "lime_l"); c.rect(29, 17, 33, 20, "lime_m")
c.rect(66, 22, 72, 26, "lime_l"); c.rect(67, 23, 71, 25, "lime_m")

# tall mullioned windows
for (x, y) in ((26, 29), (26, 47), (65, 30), (65, 47)):
    c.window(x, y, 11, 11, frame="lime_l", transom=True, mullion=False)
    for xx in (x + 3, x + 7):
        c.rect(xx, y + 1, xx, y + 9, "lime_m")
c.window(46, 30, 12, 10, frame="lime_l", transom=True, mullion=False)
for xx in (49, 52, 55):
    c.rect(xx, 31, xx, 38, "lime_m")
# name panel over the entrance
c.rect(46, 47, 57, 49, "lime_l")
for x in range(47, 57, 2):
    c.put(x, 48, "lime_d")

# limestone arch entrance
c.rect(44, 52, 59, GROUND, "lime_l")
c.gothic_arch(47, 56, 55, GROUND, fill="arch_dk", rise=4)
c.rect(49, 62, 54, GROUND, "warm")
c.rect(51, 62, 52, GROUND, "warm_d")

# red banners either side of the door
for bx in (38, 61):
    c.rect(bx, 61, bx + 3, 72, "red")
    c.rect(bx, 61, bx + 3, 61, "red_d")
    for y in (63, 65, 67):
        c.rect(bx + 1, y, bx + 2, y, "white")

# --- bronze bears on a granite pedestal ----------------------------------
SX = 94
c.rect(SX - 6, 66, SX + 8, 81, "gran_m")
granite(SX - 6, 66, SX + 8, 81)
c.rect(SX - 7, 65, SX + 9, 65, "gran_l")
c.rect(SX - 4, 70, SX + 6, 76, "gran_l")     # inscription plate
for x in range(SX - 3, SX + 6, 2):
    c.put(x, 72, "gran_d"); c.put(x, 74, "gran_d")


BEAR_A = [  # standing, one paw raised in a wave
    "..........#.",
    ".##.##....#.",
    ".#####....#.",
    ".#o#o#...##.",
    ".##n##..##..",
    "..###..##...",
    ".########...",
    ".#######....",
    ".######.....",
    ".######.....",
    ".######.....",
    ".##..##.....",
    ".##..##.....",
]
BEAR_B = [  # smaller bear leaning in
    ".##.##.",
    ".#####.",
    ".#o#o#.",
    ".##n##.",
    "..###..",
    "#######",
    "#.###.#",
    "..###..",
    "..###..",
    ".##.##.",
    ".##.##.",
]


def bear(sprite, ox, oy):
    pts = {(x, y) for y, row in enumerate(sprite) for x, ch in enumerate(row) if ch != "."}
    for (x, y) in pts:                      # 1px outline so it reads on glass
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in pts:
                c.put(ox + x + dx, oy + y + dy, "outline")
    w = max(len(r) for r in sprite)
    for y, row in enumerate(sprite):
        for x, ch in enumerate(row):
            if ch == "#":
                c.put(ox + x, oy + y, "bronze_l" if x < w // 2 else "bronze_m")
            elif ch == "o":
                c.put(ox + x, oy + y, "outline")
            elif ch == "n":
                c.put(ox + x, oy + y, "bronze_d")


bear(BEAR_A, SX - 7, 52)
bear(BEAR_B, SX + 3, 54)

c.finish("sumers", shadow_y=GROUND + 1)
