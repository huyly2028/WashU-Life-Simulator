# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Brookings Hall, pixel art, 3/4 top-down view.
Drawn pixel by pixel on a 128x80 canvas (8x5 tiles of 16px), then exported
at 1x (for the game, scaled with image-rendering: pixelated) and 4x (preview).
"""
import random
from PIL import Image

W, H = 128, 84
OY = 4  # headroom so the flags are not clipped
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
px = img.load()
rnd = random.Random(7)

# ---- palette -------------------------------------------------------------
P = {
    "outline": (42, 28, 30, 255),
    "gran_d": (110, 62, 56, 255),
    "gran_m": (146, 88, 76, 255),
    "gran_l": (176, 116, 100, 255),
    "gran_hi": (196, 140, 120, 255),
    "lime_l": (240, 228, 202, 255),
    "lime_m": (214, 196, 160, 255),
    "lime_d": (172, 152, 118, 255),
    "roof_l": (138, 146, 152, 255),
    "roof_m": (108, 114, 122, 255),
    "roof_d": (78, 82, 92, 255),
    "glass": (52, 64, 86, 255),
    "glass_hi": (112, 138, 168, 255),
    "arch_dk": (28, 36, 34, 255),
    "tree_d": (52, 92, 58, 255),
    "tree_l": (86, 132, 74, 255),
    "sky": (150, 188, 214, 255),
    "red": (165, 20, 23, 255),
    "red_d": (118, 14, 18, 255),
    "white": (244, 240, 230, 255),
    "blue": (44, 74, 122, 255),
    "pole": (120, 120, 128, 255),
    "chim": (120, 70, 62, 255),
}


def put(x, y, c):
    y += OY
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = P[c] if isinstance(c, str) else c


def rect(x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            put(x, y, c)


def granite(x0, y0, x1, y1, light_left=0, dark_right=0):
    """Rubble-stone texture: mid base with irregular light and dark stones."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            r = rnd.random()
            c = "gran_m"
            if r < 0.10:
                c = "gran_d"
            elif r < 0.32:
                c = "gran_l"
            if x - x0 < light_left and r > 0.3:
                c = "gran_hi"
            if x1 - x < dark_right and r > 0.25:
                c = "gran_d"
            put(x, y, c)
    # mortar-ish horizontal courses every 3 rows to suggest coursed stone
    for y in range(y0 + 2, y1 + 1, 3):
        for x in range(x0, x1 + 1):
            if rnd.random() < 0.22:
                put(x, y, "gran_d")


def quoins(x, y0, y1, side):
    """Alternating long/short limestone corner blocks."""
    long_ = True
    y = y0
    while y <= y1:
        w = 3 if long_ else 2
        for yy in range(y, min(y + 3, y1 + 1)):
            for i in range(w):
                xx = x + i if side == "L" else x - i
                put(xx, yy, "lime_m" if yy == y + 2 else "lime_l")
        long_ = not long_
        y += 3


def crenellate(x0, x1, y_top, h=3, merlon=3, gap=2):
    x = x0
    while x <= x1:
        rect(x, y_top, min(x + merlon - 1, x1), y_top + h - 1, "lime_l")
        put(min(x + merlon - 1, x1), y_top + h - 1, "lime_m")
        x += merlon + gap


def window(x, y, w=7, h=7):
    """Limestone-framed window with mullion, transom and a glint."""
    rect(x, y, x + w - 1, y + h - 1, "lime_l")
    rect(x + 1, y + 1, x + w - 2, y + h - 2, "glass")
    mid = x + w // 2
    for yy in range(y + 1, y + h - 1):
        put(mid, yy, "lime_m")
    for xx in range(x + 1, x + w - 1):
        put(xx, y + 2, "lime_m")
    put(x + 1, y + 3, "glass_hi")
    put(mid + 1, y + 3, "glass_hi")
    rect(x, y + h - 1, x + w - 1, y + h - 1, "lime_d")  # sill shadow


def roof(x0, x1, y0, y1):
    for y in range(y0, y1 + 1):
        t = (y - y0) / max(1, (y1 - y0))
        base = "roof_l" if t < 0.35 else "roof_m"
        for x in range(x0, x1 + 1):
            put(x, y, base)
        if (y - y0) % 2 == 1:  # shingle courses
            off = ((y - y0) // 2) % 2
            for x in range(x0 + off, x1 + 1, 4):
                put(x, y, "roof_d")
    rect(x0, y0, x1, y0, "roof_d")  # ridge
    rect(x0, y1, x1, y1, "roof_d")  # eave shadow


# ---- layout --------------------------------------------------------------
WING_L = (3, 41)
WING_R = (86, 124)
ROOF_Y = (29, 39)
WALL_Y = (40, 73)
TOWER_L = (40, 53)
TOWER_R = (74, 87)
CENTER = (54, 73)

# Wings ---------------------------------------------------------------------
for (x0, x1) in (WING_L, WING_R):
    roof(x0, x1, *ROOF_Y)
    granite(x0, WALL_Y[0], x1, WALL_Y[1])
    rect(x0, WALL_Y[0], x1, WALL_Y[0], "lime_l")       # cornice
    rect(x0, WALL_Y[0] + 1, x1, WALL_Y[0] + 1, "lime_d")
    rect(x0, 56, x1, 56, "lime_m")                      # string course
    rect(x0, 71, x1, 73, "lime_m")                      # base course
    rect(x0, 71, x1, 71, "lime_l")
    # windows, laid out from the tower outwards so spacing is symmetric
    xs = []
    if x0 == WING_L[0]:
        x = WING_L[1] - 9
        while x >= x0 + 1:
            xs.append(x)
            x -= 9
    else:
        x = WING_R[0] + 3
        while x + 6 <= x1 - 1:
            xs.append(x)
            x += 9
    for x in xs:
        window(x, 44, 7, 8)
        window(x, 59, 7, 9)

# Chimney on right wing (it's in the photo)
rect(112, 22, 116, 31, "chim")
rect(112, 22, 116, 22, "lime_m")
for y in range(24, 31, 2):
    put(113 + (y // 2) % 3, y, "gran_d")

# Center gatehouse block ---------------------------------------------------
cx0, cx1 = CENTER
crenellate(cx0, cx1, 17)
granite(cx0, 20, cx1, 73)
rect(cx0, 20, cx1, 21, "lime_l")                         # parapet coping
rect(cx0, 22, cx1, 22, "lime_d")
# clock
clock_cx, clock_cy = 64, 27
for dy in range(-3, 4):
    for dx in range(-3, 4):
        d = dx * dx + dy * dy
        if d <= 9:
            put(clock_cx + dx, clock_cy + dy, "lime_l" if d <= 5 else "lime_d")
put(clock_cx, clock_cy - 1, "outline")
put(clock_cx, clock_cy - 2, "outline")
put(clock_cx + 1, clock_cy, "outline")
put(clock_cx, clock_cy, "outline")
# two tall oriel windows in limestone panel
rect(cx0 + 1, 32, cx1 - 1, 49, "lime_m")
rect(cx0 + 1, 32, cx1 - 1, 32, "lime_l")
for wx in (56, 65):
    rect(wx, 34, wx + 7, 47, "lime_l")
    rect(wx + 1, 35, wx + 6, 46, "glass")
    for yy in range(35, 47):
        put(wx + 3, yy, "lime_m")
        put(wx + 4, yy, "lime_m") if False else None
    for xx in range(wx + 1, wx + 7):
        put(xx, 38, "lime_m")
        put(xx, 42, "lime_m")
    for yy in (36, 40, 44):
        put(wx + 1, yy, "glass_hi")
        put(wx + 4, yy, "glass_hi")
# carved string course
rect(cx0, 50, cx1, 51, "lime_l")
for x in range(cx0, cx1 + 1, 2):
    put(x, 51, "lime_d")
# arch surround and opening
rect(cx0 + 1, 52, cx1 - 1, 73, "lime_l")
AX0, AX1 = 58, 69  # opening width 12
apex_y = 55
for y in range(apex_y, 74):
    # pointed (Tudor/Gothic) arch: narrows near the top
    k = y - apex_y
    inset = max(0, 5 - k) if k < 6 else 0
    for x in range(AX0 + inset, AX1 - inset + 1):
        put(x, y, "arch_dk")
# view through the arch: trees and sky, like the photo
for y in range(60, 74):
    for x in range(AX0, AX1 + 1):
        if px[x, y + OY] == P["arch_dk"]:
            if y < 64:
                put(x, y, "sky")
            elif y < 70:
                put(x, y, "tree_l" if (x + y) % 3 else "tree_d")
            else:
                put(x, y, "tree_d")
# hanging lantern in arch
put(63, 57, "outline"); put(64, 57, "outline")
put(63, 58, "lime_d"); put(64, 58, "lime_d")
# arch moulding
for y in range(apex_y - 1, 74):
    k = y - (apex_y - 1)
    inset = max(0, 5 - k) if k < 6 else 0
    put(AX0 - 1 + inset, y, "lime_d")
    put(AX1 + 1 - inset, y, "lime_d")

# Towers ---------------------------------------------------------------------
for (x0, x1) in (TOWER_L, TOWER_R):
    crenellate(x0, x1, 4)
    rect(x0, 7, x1, 9, "lime_l")          # corbelled cornice
    rect(x0, 9, x1, 9, "lime_d")
    granite(x0, 10, x1, 73, light_left=3, dark_right=3)
    quoins(x0, 10, 70, "L")
    quoins(x1, 10, 70, "R")
    for y in (30, 50):                     # tower string courses
        rect(x0, y, x1, y, "lime_l")
        rect(x0, y + 1, x1, y + 1, "lime_d")
    # slit windows
    sx = (x0 + x1) // 2 - 1
    for y in (15, 34):
        rect(sx, y, sx + 2, y + 5, "lime_l")
        rect(sx + 1, y + 1, sx + 1, y + 4, "glass")
    rect(x0, 71, x1, 73, "lime_m")
    rect(x0, 71, x1, 71, "lime_l")
    # red banner
    bx = sx - 1
    rect(bx, 53, bx + 4, 65, "red")
    rect(bx, 53, bx + 4, 53, "red_d")
    for y in (56, 59, 62):
        rect(bx + 1, y, bx + 3, y, "white")
    put(bx, 65, (0, 0, 0, 0)); put(bx + 4, 65, (0, 0, 0, 0))
    put(bx + 2, 66, "red")

# Flags on tower tops --------------------------------------------------------
for (fx, kind) in ((46, "dc"), (80, "us")):
    for y in range(-4, 5):
        put(fx, y, "pole")
    if kind == "us":
        rect(fx + 1, -4, fx + 5, -1, "white")
        for y in (-4, -2):
            rect(fx + 1, y, fx + 5, y, "red")
        rect(fx + 1, -4, fx + 2, -3, "blue")
    else:
        rect(fx + 1, -4, fx + 5, -1, "white")
        rect(fx + 1, -2, fx + 5, -2, "red")
        put(fx + 2, -4, "red"); put(fx + 4, -4, "red")

# ---- outline pass: 1px dark outline around the silhouette -----------------
alpha = [[px[x, y][3] for x in range(W)] for y in range(H)]
for y in range(H):
    for x in range(W):
        if alpha[y][x] == 0:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and alpha[ny][nx] > 0:
                    px[x, y] = P["outline"]
                    break

# contact shadow along the base
for x in range(2, 126):
    if px[x, 74 + OY][3] == 0:
        px[x, 74 + OY] = (0, 0, 0, 70)
    if px[x, 75 + OY][3] == 0:
        px[x, 75 + OY] = (0, 0, 0, 35)

img.save("public/assets/buildings/brookings.png")
img.resize((W * 4, H * 4), Image.NEAREST).save(
    "public/assets/buildings/brookings@4x.png")
print("ok")
