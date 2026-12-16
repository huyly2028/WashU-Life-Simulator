# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""The Village: red brick collegiate gothic, slate roof with dormers, a crenellated
tower bay over a limestone double-arch porch, green Adirondack chairs. 112x80."""
from common import Canvas

c = Canvas(112, 80, seed=21)
X0, X1 = 2, 109
ROOF = (14, 27)
WALL = (28, 72)

# roof + dormers
c.slate_roof(X0, X1, *ROOF)
for dx in (10, 28, 74, 90):
    c.rect(dx, 9, dx + 6, 20, "rb_m")
    for y in range(6, 10):             # little gable peak
        k = y - 6
        c.rect(dx + 3 - k, y, dx + 3 + k, y, "roof_m")
    c.rect(dx, 9, dx + 6, 9, "roof_d")
    c.window(dx + 1, 12, 5, 6, frame="white", lit=dx % 3 == 0)

# wall
c.texture(X0, WALL[0], X1, WALL[1], "rb_m", "rb_l", "rb_d", courses=True)
c.rect(X0, WALL[0], X1, WALL[0], "lime_l")
c.rect(X0, WALL[0] + 1, X1, WALL[0] + 1, "lime_d")
c.rect(X0, 59, X1, 59, "lime_m")
c.rect(X0, 70, X1, 72, "lime_m")
c.rect(X0, 70, X1, 70, "lime_l")

# shaped end gable on the right (as at the far right of the photo)
for y in range(8, WALL[0]):
    k = (y - 8) // 2
    c.rect(102 - k, y, 102 + k, y, "rb_m")
    c.put(102 - k, y, "lime_l"); c.put(102 + k, y, "lime_l")
c.rect(101, 6, 103, 8, "lime_l")
c.window(100, 16, 5, 6, frame="lime_l")

# windows: regular sash windows plus wide limestone bay windows
cols = [6, 14, 22, 30, 38, 72, 80, 88, 96, 103]
bays = {14, 88}
for x in cols:
    if x in bays:
        for y in (32, 46):
            c.rect(x - 2, y - 1, x + 7, y + 9, "lime_l")
            c.rect(x - 1, y, x + 6, y + 6, "glass")
            for xx in (x + 1, x + 4):
                c.rect(xx, y, xx, y + 6, "lime_m")
            c.rect(x - 2, y + 8, x + 7, y + 9, "lime_m")
            c.put(x, y + 1, "glass_hi")
        c.window(x - 1, 61, 8, 8, frame="lime_l", lit=True, transom=True)
        continue
    for y in (32, 41, 50):
        c.window(x, y, 5, 6, frame="lime_l", lit=(x + y) % 7 == 0)
    c.window(x - 1, 61, 7, 8, frame="lime_l", lit=(x % 3 == 0), transom=True)

# crenellated tower bay
TX0, TX1 = 46, 65
c.texture(TX0, 9, TX1, 72, "rb_m", "rb_l", "rb_d", courses=True)
c.crenellate(TX0, TX1, 6, c="rb_l", cd="rb_d")
c.rect(TX0, 9, TX1, 10, "lime_l")
c.quoins(TX0, 11, 55, "L")
c.quoins(TX1, 11, 55, "R")
for y in (16, 30, 42):
    c.window(52, y, 8, 7, frame="lime_l", lit=y == 30, transom=True)
c.rect(53, 25, 58, 27, "lime_m")       # carved panel

# limestone gothic porch with two arches and pinnacles
PX0, PX1 = 42, 69
c.rect(PX0, 54, PX1, 72, "lime_l")
c.rect(PX0, 54, PX1, 55, "lime_m")
for x in range(PX0, PX1 + 1, 2):
    c.put(x, 53, "lime_l")
for px_ in (PX0, 55, PX1 - 1):
    c.rect(px_, 49, px_ + 1, 72, "lime_l")
    c.put(px_, 48, "lime_m")
    c.rect(px_, 60, px_ + 1, 60, "lime_d")
for ax0 in (45, 58):
    c.gothic_arch(ax0, ax0 + 8, 57, 72, fill="arch_dk", rise=4)
    c.rect(ax0 + 2, 64, ax0 + 6, 72, "wood_d")
    c.rect(ax0 + 4, 64, ax0 + 4, 72, "wood")
    for y in range(57, 73):
        k = y - 57
        inset = max(0, 4 - k) if k < 5 else 0
        c.put(ax0 - 1 + inset, y, "lime_d")
        c.put(ax0 + 9 - inset, y, "lime_d")

# wall lanterns
for lx in (36, 74):
    c.rect(lx, 62, lx + 1, 64, "warm")
    c.put(lx, 61, "outline"); c.put(lx + 1, 61, "outline")

# hedges along the base
for hx0, hx1 in ((4, 20), (24, 38), (74, 82)):
    c.rect(hx0, 67, hx1, 73, "leaf")
    for x in range(hx0, hx1 + 1, 2):
        c.put(x, 67, "leaf_d" if x % 4 else "leaf")
    c.rect(hx0, 73, hx1, 73, "leaf_d")


def adirondack(x, y, facing=1):
    """Tiny green Adirondack chair."""
    c.rect(x, y, x + 4, y + 1, "green")          # seat
    c.rect(x + (0 if facing > 0 else 4), y - 4, x + (0 if facing > 0 else 4), y, "green_l")
    c.rect(x + (1 if facing > 0 else 3), y - 5, x + (1 if facing > 0 else 3), y - 1, "green_l")
    c.put(x, y + 2, "green_d"); c.put(x + 4, y + 2, "green_d")
    c.put(x, y + 3, "green_d"); c.put(x + 4, y + 3, "green_d")
    c.rect(x, y - 1, x + 4, y - 1, "green_l")   # arm rests


adirondack(88, 74, 1)
adirondack(96, 74, -1)

c.finish("village", shadow_y=73)
