# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Danforth University Center (DUC): pinkish-tan granite collegiate gothic with
limestone trim, gray slate roofs with plum dormers, steep limestone-coped gables
with finials, the round crenellated tower, an oriel bay, an arched red-door
entrance on the left wing and an arcade on the right. 128x74."""
from common import Canvas, P

P.update({
    "dg_d": (150, 108, 92, 255), "dg_m": (184, 140, 118, 255),
    "dg_l": (202, 160, 136, 255), "dg_hi": (218, 182, 158, 255),
    "plum": (120, 86, 122, 255), "plum_d": (90, 62, 96, 255),
    "door_red": (150, 44, 34, 255), "door_red_d": (112, 30, 24, 255),
})
c = Canvas(128, 74, seed=88)
GROUND = 71


def stone(x0, y0, x1, y1):
    c.texture(x0, y0, x1, y1, "dg_m", "dg_l", "dg_d", pl=0.24, pd=0.10)
    for y in range(y0 + 2, y1 + 1, 3):
        for x in range(x0, x1 + 1):
            if c.rnd.random() < 0.2:
                c.put(x, y, "dg_d")


def gable(cx, peak, base, half):
    for y in range(peak, base + 1):
        k = (y - peak) * half // max(1, base - peak)
        stone(cx - k, y, cx + k, y)
        c.put(cx - k, y, "lime_l"); c.put(cx + k, y, "lime_l")
        c.put(cx - k - 1, y, "lime_m"); c.put(cx + k + 1, y, "lime_m")
    c.rect(cx, peak - 3, cx, peak - 1, "lime_l")       # finial
    c.put(cx, peak - 4, "lime_m")


def dormer(x, y):
    c.rect(x, y + 2, x + 6, y + 6, "lime_l")
    c.rect(x + 1, y + 3, x + 5, y + 6, "glass")
    c.put(x + 3, y + 3, "lime_m"); c.put(x + 3, y + 4, "lime_m")
    for k in range(3):
        c.rect(x - 1 + k, y + 2 - k, x + 7 - k, y + 2 - k, "plum" if k else "plum_d")


def mwin(x, y, w=8, h=8, lit=False):
    """Mullioned limestone window."""
    c.rect(x, y, x + w - 1, y + h - 1, "lime_l")
    c.rect(x + 1, y + 1, x + w - 2, y + h - 2, "warm" if lit else "glass")
    for xx in range(x + 1, x + w - 1, 3):
        c.rect(xx + 2, y + 1, xx + 2, y + h - 2, "lime_m")
    c.rect(x + 1, y + 3, x + w - 2, y + 3, "lime_m")
    c.put(x + 1, y + 1, "warm_d" if lit else "glass_hi")
    c.rect(x, y + h - 1, x + w - 1, y + h - 1, "lime_d")


# ---- left wing (2 storeys, central gable, arched red doors) ----
c.slate_roof(2, 52, 26, 36)
dormer(6, 25); dormer(38, 25)
stone(2, 37, 52, GROUND)
c.rect(2, 37, 52, 37, "lime_l")
gable(27, 14, 37, 12)
mwin(23, 22, 9, 9)
for x in (5, 14, 38, 45):
    mwin(x, 41, 7, 8, lit=x == 14)
    mwin(x, 54, 7, 9)
c.rect(21, 53, 33, GROUND, "lime_l")                 # limestone entrance surround
for y in range(56, GROUND + 1):
    k = y - 56
    inset = 2 if k == 0 else (1 if k == 1 else 0)
    c.rect(23 + inset, y, 31 - inset, y, "door_red")
c.rect(27, 58, 27, GROUND, "door_red_d")
c.rect(21, 51, 33, 52, "lime_m")
for x in (3, 52):
    for y in range(38, GROUND, 3):
        c.put(x, y, "lime_l"); c.put(x, y + 1, "lime_l")

# ---- right block (3 storeys, two gables, oriel bay, arcade) ----
c.slate_roof(62, 125, 20, 30)
dormer(84, 19); dormer(116, 19)
stone(62, 31, 125, GROUND)
c.rect(62, 31, 125, 31, "lime_l")
gable(76, 8, 31, 11)
gable(106, 10, 31, 11)
mwin(72, 16, 9, 9)
mwin(102, 18, 9, 8)
for x in (66, 86, 117):
    mwin(x, 35, 7, 8, lit=x == 86)
    mwin(x, 47, 7, 8)
mwin(72, 35, 9, 8, lit=True)
mwin(72, 47, 9, 8)
# oriel bay window on the right gable
c.rect(98, 33, 114, 49, "lime_l")
c.rect(99, 35, 113, 44, "glass")
for xx in (102, 106, 110):
    c.rect(xx, 35, xx, 44, "lime_m")
c.put(100, 36, "glass_hi")
c.rect(98, 45, 114, 49, "lime_m")
c.rect(100, 50, 112, 51, "lime_d")
# ground floor: big windows left, arcade right
mwin(66, 58, 8, 10, lit=True)
mwin(78, 58, 8, 10, lit=True)
for ax in (96, 104, 112, 120):
    c.rect(ax - 1, 56, ax + 6, GROUND, "lime_l")
    for y in range(58, GROUND + 1):
        k = y - 58
        inset = 2 if k == 0 else (1 if k == 1 else 0)
        c.rect(ax + inset, y, ax + 5 - inset, y, "arch_dk")
    c.rect(ax + 1, 64, ax + 4, GROUND, "warm_d")
for x in (62, 90, 125):
    for y in range(32, GROUND, 3):
        c.put(x, y, "lime_l"); c.put(x, y + 1, "lime_l")
        if x != 125:
            c.put(x + 1, y, "lime_l")

# ---- round crenellated tower between the wings ----
TX0, TX1 = 52, 63
stone(TX0, 6, TX1, GROUND)
for y in range(6, GROUND + 1):            # cylinder shading
    for x in (TX0, TX0 + 1):
        if c.rnd.random() < 0.6:
            c.put(x, y, "dg_hi")
    for x in (TX1 - 1, TX1):
        if c.rnd.random() < 0.6:
            c.put(x, y, "dg_d")
c.crenellate(TX0 - 1, TX1 + 1, 1, c="dg_l", cd="dg_d")
c.rect(TX0 - 1, 4, TX1 + 1, 6, "lime_l")
c.rect(TX0 - 1, 6, TX1 + 1, 6, "lime_d")
for y in (12, 26, 42):
    c.rect(57, y, 58, y + 5, "lime_l")
    c.rect(57, y + 1, 58, y + 4, "glass")
c.rect(TX0, 58, TX1, GROUND, "lime_m")
for y in range(59, GROUND + 1):
    k = y - 59
    inset = 2 if k == 0 else (1 if k == 1 else 0)
    c.rect(TX0 + 2 + inset, y, TX1 - 2 - inset, y, "door_red")

c.rect(2, GROUND - 1, 125, GROUND, "lime_m")
c.finish("duc", shadow_y=GROUND + 1)
