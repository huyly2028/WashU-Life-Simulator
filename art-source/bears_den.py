# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Bear's Den (South 40 House), pixel art, 3/4 top-down view, 96x84.
Orange brick gabled wings with diamond brickwork, limestone ground floor with
arched windows, a stone-arch entrance with the green neon sign from inside BD,
and the green South 40 clock post out front.
"""
import random
from PIL import Image

W, H = 96, 84
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
px = img.load()
rnd = random.Random(11)

P = {
    "outline": (42, 28, 30, 255),
    "brick_d": (160, 88, 46, 255),
    "brick_m": (200, 124, 68, 255),
    "brick_l": (220, 148, 88, 255),
    "brick_hi": (236, 178, 116, 255),
    "lime_l": (240, 228, 202, 255),
    "lime_m": (214, 196, 160, 255),
    "lime_d": (172, 152, 118, 255),
    "white": (246, 244, 236, 255),
    "white_d": (206, 204, 196, 255),
    "roof_l": (124, 126, 132, 255),
    "roof_m": (98, 100, 108, 255),
    "roof_d": (70, 72, 80, 255),
    "glass": (52, 64, 86, 255),
    "glass_hi": (112, 138, 168, 255),
    "warm": (252, 214, 140, 255),
    "warm_d": (214, 160, 84, 255),
    "neon": (120, 255, 160, 255),
    "neon_d": (44, 170, 96, 255),
    "stone_l": (196, 186, 160, 255),
    "stone_m": (164, 154, 128, 255),
    "stone_d": (124, 114, 92, 255),
    "clock_l": (64, 126, 92, 255),
    "clock_m": (38, 90, 64, 255),
    "clock_d": (24, 60, 44, 255),
    "face": (244, 238, 220, 255),
    "planter": (176, 90, 60, 255),
    "planter_d": (136, 66, 44, 255),
    "flower_w": (250, 250, 244, 255),
    "leaf": (70, 120, 64, 255),
    "rail": (236, 234, 226, 255),
}


def put(x, y, c):
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = P[c] if isinstance(c, str) else c


def rect(x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            put(x, y, c)


def brick(x0, y0, x1, y1):
    """Running-bond brick: base with mortar-dark joints every 2 rows."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            r = rnd.random()
            c = "brick_m" if r > 0.10 else "brick_l"
            if y % 2 == 1:
                c = "brick_d" if (x + (y // 2) * 2) % 4 == 0 else c
            put(x, y, c)


def window(x, y, w=5, h=6, lit=False):
    rect(x, y, x + w - 1, y + h - 1, "white")
    rect(x + 1, y + 1, x + w - 2, y + h - 2, "warm" if lit else "glass")
    for yy in range(y + 1, y + h - 1):
        put(x + w // 2, yy, "white_d")
    put(x + 1, y + 1, "warm_d" if lit else "glass_hi")
    rect(x, y + h - 1, x + w - 1, y + h - 1, "lime_d")


def gable_wing(x0, x1, roof_top, wall_top, wall_bot, bay=None):
    cx = (x0 + x1) / 2
    half = (x1 - x0) / 2
    # roof slopes seen in 3/4: gray mass behind the gable
    for y in range(roof_top, wall_top + 1):
        t = (y - roof_top) / (wall_top - roof_top)
        spread = half * (0.35 + 0.65 * t) + 3
        for x in range(int(cx - spread), int(cx + spread) + 1):
            c = "roof_l" if x < cx else "roof_m"
            if (y - roof_top) % 3 == 2 and (x + y) % 3 == 0:
                c = "roof_d"
            put(x, y, c)
    # front gable triangle in brick
    peak = roof_top + 4
    for y in range(peak, wall_top + 1):
        t = (y - peak) / (wall_top - peak)
        spread = half * t
        brick(int(cx - spread), y, int(cx + spread), y)
        put(int(cx - spread), y, "lime_l")
        put(int(cx + spread), y, "lime_l")
    # diamond brickwork in the gable
    for (dx0, dy0) in ((-6, 14), (0, 10), (6, 14), (-3, 18), (3, 18), (0, 22)):
        ox, oy = int(cx) + dx0, roof_top + dy0
        if oy > wall_top:
            continue
        for (ddx, ddy) in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            put(ox + ddx, oy + ddy, "brick_hi")
    # louvered vent near the peak
    vx, vy = int(cx) - 3, peak + 7
    rect(vx, vy, vx + 6, vy + 4, "white")
    for yy in (vy + 1, vy + 3):
        rect(vx + 1, yy, vx + 5, yy, "white_d")
    # wall
    brick(x0, wall_top, x1, wall_bot)
    rect(x0, wall_top, x1, wall_top, "lime_l")
    # diamond band across the wall like the photo
    for x in range(x0 + 2, x1 - 1, 4):
        put(x, wall_top + 3, "brick_hi")
        put(x + 1, wall_top + 4, "brick_hi")
        put(x - 1, wall_top + 4, "brick_hi")
        put(x, wall_top + 5, "brick_hi")
    # windows, two floors
    cols = []
    x = x0 + 3
    while x + 4 <= x1 - 2:
        cols.append(x)
        x += 8
    for wx in cols:
        if bay and bay[0] - 5 <= wx <= bay[1]:
            continue
        for wy in (wall_top + 8, wall_top + 17):
            window(wx, wy, lit=(wx + wy) % 3 == 0)
    # white bay window column
    if bay:
        bx0, bx1 = bay
        rect(bx0, wall_top + 6, bx1, wall_bot, "white")
        rect(bx1, wall_top + 6, bx1, wall_bot, "white_d")
        for wy in (wall_top + 8, wall_top + 17):
            rect(bx0 + 1, wy, bx1 - 2, wy + 5, "glass")
            put(bx0 + 2, wy + 1, "glass_hi")
            for yy in range(wy, wy + 6):
                put((bx0 + bx1) // 2, yy, "white_d")


# ---- layout ---------------------------------------------------------------
BASE_TOP, BASE_BOT = 58, 75   # limestone ground floor

gable_wing(2, 35, 6, 30, 57, bay=(20, 27))
gable_wing(60, 93, 6, 30, 57)

# middle link: terrace with white railing over a limestone arcade
rect(36, 38, 59, 50, "brick_m")
brick(36, 38, 59, 50)
rect(36, 36, 59, 37, "roof_m")
for wx in (39, 51):
    window(wx, 41, lit=True)
rect(36, 51, 59, 53, "rail")
for x in range(37, 59, 3):
    put(x, 52, "lime_d")
rect(34, 54, 61, 56, "lime_m")  # terrace parapet posts
for x in (34, 47, 61):
    rect(x - 1, 49, x + 1, 56, "lime_l")

# limestone ground floor across the whole front
rect(2, BASE_TOP, 93, BASE_BOT, "lime_l")
rect(2, BASE_TOP, 93, BASE_TOP, "lime_m")
for y in range(BASE_TOP + 4, BASE_BOT, 4):
    for x in range(2, 94):
        if (x + y) % 7 == 0:
            put(x, y, "lime_m")
rect(2, BASE_BOT, 93, BASE_BOT, "lime_d")


def arched_window(x, y, w=8, h=12, lit=True):
    for yy in range(y, y + h):
        k = yy - y
        inset = 2 if k == 0 else (1 if k == 1 else 0)
        for xx in range(x + inset, x + w - inset):
            put(xx, yy, "warm" if lit else "glass")
    for yy in range(y + 2, y + h):
        put(x + w // 2, yy, "lime_m")
    for xx in range(x + 1, x + w - 1):
        put(xx, y + 5, "lime_m")
    put(x + 2, y + 3, "brick_hi" if lit else "glass_hi")


for ax in (6, 18, 66, 78):
    arched_window(ax, 61)

# Bear's Den entrance: rough stone arch (from the interior photo)
EX0, EX1 = 38, 57
for y in range(56, BASE_BOT + 1):
    for x in range(EX0, EX1 + 1):
        r = rnd.random()
        put(x, y, "stone_l" if r < 0.45 else ("stone_m" if r < 0.85 else "stone_d"))
# doorway with warm light
for y in range(62, BASE_BOT + 1):
    k = y - 62
    inset = max(0, 3 - k)
    for x in range(EX0 + 4 + inset, EX1 - 4 - inset + 1):
        put(x, y, "warm")
for y in range(66, BASE_BOT + 1):
    put(47, y, "warm_d")
    put(48, y, "warm_d")
# green neon "BD" sign above the arch
rect(38, 54, 57, 61, "clock_d")
rect(38, 54, 57, 54, "neon_d")
glyph_B = ["111.", "1..1", "111.", "1..1", "111."]
glyph_D = ["111.", "1..1", "1..1", "1..1", "111."]
for gi, glyph in enumerate((glyph_B, glyph_D)):
    gx = 42 + gi * 7
    for ry, row in enumerate(glyph):
        for rx, ch in enumerate(row):
            if ch == "1":
                put(gx + rx, 55 + ry, "neon")
rect(38, 61, 57, 61, "neon_d")

# ---- green South 40 clock post with flower planter --------------------------
CX = 82
# planter
for y in range(76, 82):
    for x in range(CX - 8, CX + 9):
        if abs(x - CX) <= 8 - (1 if y in (76, 81) else 0):
            put(x, y, "planter" if y > 77 else "planter_d" if y == 81 else "planter")
rect(CX - 7, 76, CX + 7, 77, "leaf")
for x in range(CX - 6, CX + 7, 2):
    put(x, 76, "flower_w")
# post
for y in range(46, 77):
    put(CX - 1, y, "clock_l")
    put(CX, y, "clock_m")
    put(CX + 1, y, "clock_d")
rect(CX - 2, 70, CX + 2, 76, "clock_m")
rect(CX - 2, 70, CX - 2, 76, "clock_l")
# clock head
rect(CX - 5, 38, CX + 5, 47, "clock_m")
rect(CX - 5, 38, CX - 5, 47, "clock_l")
for dy in range(-3, 4):
    for dx in range(-3, 4):
        if dx * dx + dy * dy <= 10:
            put(CX + dx, 42 + dy, "face")
put(CX, 40, "outline"); put(CX, 41, "outline"); put(CX, 42, "outline"); put(CX + 1, 42, "outline")
rect(CX - 1, 35, CX + 1, 37, "clock_m")
put(CX, 34, "clock_l")

# ---- outline pass -----------------------------------------------------------
alpha = [[px[x, y][3] for x in range(W)] for y in range(H)]
for y in range(H):
    for x in range(W):
        if alpha[y][x] == 0:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and alpha[ny][nx] > 0:
                    px[x, y] = P["outline"]
                    break
for x in range(1, 95):
    if px[x, BASE_BOT + 2][3] == 0:
        px[x, BASE_BOT + 2] = (0, 0, 0, 70)
    if px[x, BASE_BOT + 3][3] == 0:
        px[x, BASE_BOT + 3] = (0, 0, 0, 35)

img.save("public/assets/buildings/bears_den.png")
img.resize((W * 4, H * 4), Image.NEAREST).save(
    "public/assets/buildings/bears_den@4x.png")
print("ok")
