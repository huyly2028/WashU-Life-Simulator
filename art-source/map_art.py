# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Extra art for the full campus map: road + crosswalk tiles, smaller
non-interactive 'filler' buildings, and the running track."""
import random
from PIL import Image
from common import Canvas, P

OUT = "public/assets"


# ---------------- tiles ----------------
def road(dash):
    im = Image.new("RGBA", (16, 16))
    px = im.load()
    r = random.Random(12 + dash)
    for y in range(16):
        for x in range(16):
            px[x, y] = r.choices([(80, 82, 90, 255), (72, 74, 82, 255), (90, 92, 100, 255)], [70, 18, 12])[0]
    if dash:  # dashed centre line along the bottom edge (2-row roads)
        for x in range(3, 11):
            px[x, 15] = (232, 196, 80, 255)
    return im


road(False).save(f"{OUT}/tiles/road.png")
road(True).save(f"{OUT}/tiles/road_dash.png")
cw = road(False)
px = cw.load()
for x in (1, 2, 3, 6, 7, 8, 11, 12, 13):        # zebra stripes for N-S crossing
    for y in range(16):
        px[x, y] = (236, 234, 226, 255)
cw.save(f"{OUT}/tiles/crosswalk.png")


# ---------------- filler buildings ----------------
def mute(name):
    """Slightly desaturate filler buildings so the 6 interactive ones pop."""
    path = f"{OUT}/buildings/{name}.png"
    im = Image.open(path)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) != P["outline"][:3]:
                gray = (r + g + b) / 3
                px[x, y] = (int(r * .78 + gray * .22), int(g * .78 + gray * .22), int(b * .78 + gray * .22), a)
    im.save(path)


def granite(c, x0, y0, x1, y1):
    c.texture(x0, y0, x1, y1, "gran_m", "gran_l", "gran_d", pl=0.2, pd=0.08)


# hall_a: 64x48 granite hall with a small crenellated centre bay
c = Canvas(64, 50, seed=101)
c.slate_roof(1, 62, 10, 19)
granite(c, 1, 20, 62, 47)
c.rect(1, 20, 62, 20, "lime_l")
c.rect(1, 45, 62, 47, "lime_m")
c.rect(26, 4, 37, 47, "gran_m"); granite(c, 26, 7, 37, 47)
c.crenellate(26, 37, 4)
c.rect(26, 7, 37, 7, "lime_l")
c.quoins(26, 8, 44, "L"); c.quoins(37, 8, 44, "R")
for x in (4, 13, 42, 51):
    for y in (24, 35):
        c.window(x, y, 6, 7, frame="lime_l", transom=True)
c.window(29, 12, 6, 7, frame="lime_l", transom=True)
c.gothic_arch(29, 34, 33, 47, rise=3)
c.finish("hall_a", shadow_y=48)
mute("hall_a")

# hall_b: 48x46 granite hall with front gable
c = Canvas(48, 48, seed=102)
c.slate_roof(1, 46, 14, 21)
for y in range(4, 22):
    k = (y - 4) * 14 // 17
    granite(c, 24 - k, y, 24 + k, y)
    c.put(24 - k, y, "lime_l"); c.put(24 + k, y, "lime_l")
granite(c, 1, 22, 46, 45)
c.rect(1, 22, 46, 22, "lime_l")
c.rect(1, 43, 46, 45, "lime_m")
c.window(20, 12, 8, 8, frame="lime_l", transom=True)
for x in (4, 12, 31, 39):
    for y in (26, 35):
        c.window(x, y, 5, 6, frame="lime_l")
c.rect(20, 33, 27, 45, "lime_l")
c.gothic_arch(21, 26, 35, 45, rise=2)
c.finish("hall_b", shadow_y=46)
mute("hall_b")

# dorm: 64x48 South 40 style, orange brick, steep gray roof with dormers
c = Canvas(64, 50, seed=103)
for y in range(4, 19):
    inset = max(0, (18 - y) // 3)
    c.rect(1 + inset, y, 62 - inset, y, "roof_l" if y < 10 else "roof_m")
    if y % 2:
        for x in range(1 + inset + (y // 2) % 2, 63 - inset, 4):
            c.put(x, y, "roof_d")
for dx in (12, 44):
    c.rect(dx, 7, dx + 7, 15, "white")
    c.window(dx + 1, 9, 6, 5, frame="white")
c.texture(1, 19, 62, 47, "brick_m", "brick_l", "brick_d", pl=0.1, pd=0.05, courses=True)
c.rect(1, 19, 62, 19, "lime_l")
for x in range(4, 60, 4):
    c.put(x, 22, "brick_hi"); c.put(x - 1, 23, "brick_hi"); c.put(x + 1, 23, "brick_hi"); c.put(x, 24, "brick_hi")
for x in (4, 12, 20, 38, 46, 54):
    for y in (26, 36):
        c.window(x, y, 5, 6, frame="white", lit=(x + y) % 5 == 0)
c.rect(27, 25, 36, 47, "white")
for y in (27, 33):
    c.rect(28, y, 35, y + 4, "glass")
c.rect(29, 40, 34, 47, "wood_d")
c.rect(1, 46, 62, 47, "lime_m")
c.finish("dorm", shadow_y=48)
mute("dorm")

# frat_house: 56x56 brown-brick Fraternity Row house (simplified chapter style)
P.update({"fr_d": (138, 80, 56, 255), "fr_m": (172, 106, 74, 255), "fr_l": (190, 124, 88, 255),
          "st_l": (196, 192, 184, 255), "st_m": (160, 156, 150, 255)})
c = Canvas(56, 58, seed=104)
for y in range(16, 28):
    c.rect(2, y, 53, y, "roof_m" if y % 2 else "roof_l")
for y in range(4, 28):
    k = (y - 4) * 13 // 23
    c.texture(28 - k, y, 28 + k, y, "fr_m", "fr_l", "fr_d", pl=0.12, pd=0.05)
    c.put(28 - k, y, "st_l"); c.put(28 + k, y, "st_l")
c.texture(2, 28, 53, 55, "fr_m", "fr_l", "fr_d", pl=0.12, pd=0.05, courses=True)
c.rect(2, 28, 53, 28, "st_l")
c.texture(42, 2, 46, 20, "fr_m", "fr_l", "fr_d", pl=0.12, pd=0.05)
c.rect(41, 1, 47, 2, "st_l")
for x in (2, 53):
    for y in range(29, 55, 3):
        c.put(x, y, "st_l"); c.put(x, y + 1, "st_l")
c.window(25, 14, 7, 8, frame="lime_l", lit=True, transom=True)
for x in (6, 15, 36, 45):
    for y in (32, 43):
        c.window(x, y, 6, 7, frame="lime_l", lit=(x + y) % 3 == 0, transom=True)
for y in range(44, 56):
    k = y - 44
    inset = 2 if k == 0 else (1 if k == 1 else 0)
    c.rect(24 + inset, y, 31 - inset, y, "st_l")
c.rect(26, 47, 29, 55, "wood_d")
c.rect(2, 55, 53, 55, "st_m")
c.finish("frat_house", shadow_y=56)
mute("frat_house")

# ---------------- running track 160x64 ----------------
im = Image.new("RGBA", (160, 64), (0, 0, 0, 0))
px = im.load()
TRACK = [(176, 84, 64, 255), (160, 74, 56, 255)]
for y in range(64):
    for x in range(160):
        # stadium shape: rectangle with semicircle ends, radius 32
        cx = min(max(x, 32), 127)
        d = ((x - cx) ** 2 + (y - 32) ** 2) ** 0.5
        if d <= 31.5:
            if d <= 19:                       # infield, mowed stripes
                px[x, y] = (104, 158, 76, 255) if (x // 8) % 2 else (92, 144, 68, 255)
            else:
                px[x, y] = TRACK[(x + y) % 7 == 0]
                if abs(d - 23.5) < 0.6 or abs(d - 27.5) < 0.6:
                    px[x, y] = (236, 230, 220, 255)
            if d > 30.6:
                px[x, y] = (42, 28, 30, 255)
for y in range(1, 13):                          # start/finish line
    px[96, y] = (246, 244, 236, 255)
im.save(f"{OUT}/scenery/track.png")
print("map art done")
