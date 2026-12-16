# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Phase 2 art: ground tiles, scenery, player walk sheet, stat + weather icons.
Same palette and 1px dark outline as the buildings."""
import math
import os
import random
from PIL import Image

OUT = "public/assets"
for d in ("tiles", "scenery", "sprites", "icons"):
    os.makedirs(f"{OUT}/{d}", exist_ok=True)

C = {
    "o": (42, 28, 30, 255),
    "g1": (98, 150, 72, 255), "g2": (88, 138, 64, 255), "g3": (112, 164, 82, 255),
    "g4": (74, 122, 56, 255),
    "f1": (104, 158, 76, 255), "f2": (92, 144, 68, 255),
    "p1": (204, 182, 140, 255), "p2": (188, 164, 122, 255), "p3": (218, 200, 160, 255),
    "b1": (150, 70, 60, 255), "b2": (132, 60, 52, 255), "bm": (110, 52, 46, 255),
    "t1": (214, 150, 96, 255), "t2": (196, 132, 82, 255), "tm": (170, 112, 70, 255),
    "leaf_d": (40, 84, 50, 255), "leaf": (62, 112, 62, 255), "leaf_l": (92, 146, 78, 255),
    "leaf_hi": (130, 178, 96, 255),
    "fall_d": (158, 66, 32, 255), "fall": (204, 104, 40, 255), "fall_l": (232, 150, 58, 255),
    "fall_hi": (246, 196, 92, 255),
    "pine_d": (28, 64, 52, 255), "pine": (42, 88, 68, 255), "pine_l": (62, 116, 86, 255),
    "wood": (150, 104, 64, 255), "wood_d": (110, 74, 44, 255), "wood_l": (178, 130, 84, 255),
    "iron": (52, 52, 58, 255), "iron_l": (84, 84, 92, 255),
    "warm": (252, 214, 140, 255), "warm_hi": (255, 240, 196, 255),
    "soil": (110, 76, 52, 255), "soil_d": (86, 58, 40, 255),
    "red": (196, 40, 44, 255), "red_d": (150, 24, 28, 255), "white": (246, 244, 236, 255),
    "lime_l": (240, 228, 202, 255), "lime_m": (214, 196, 160, 255),
    "yellow": (246, 200, 60, 255), "yellow_d": (214, 150, 30, 255), "yellow_l": (255, 232, 130, 255),
    "pink": (226, 84, 110, 255), "pink_d": (180, 52, 80, 255), "pink_l": (248, 150, 168, 255),
    "steel": (150, 156, 168, 255), "steel_d": (102, 108, 120, 255), "steel_l": (200, 206, 214, 255),
    "cloud": (236, 240, 246, 255), "cloud_d": (186, 196, 212, 255),
    "rain": (78, 140, 214, 255), "rain_l": (140, 190, 240, 255),
    "cream": (240, 228, 202, 255), "cream_d": (208, 192, 160, 255),
    "book": (165, 20, 23, 255), "book_d": (118, 14, 18, 255),
}


def new(w, h):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    return im, im.load()


def outline(im, color=C["o"]):
    px = im.load()
    W, H = im.size
    a = [[px[x, y][3] > 0 for x in range(W)] for y in range(H)]
    for y in range(H):
        for x in range(W):
            if not a[y][x]:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and a[ny][nx]:
                        px[x, y] = color
                        break


def save(im, path, scale=4):
    im.save(f"{OUT}/{path}.png")


def disc(px, cx, cy, r, col, W, H):
    for y in range(H):
        for x in range(W):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                px[x, y] = col


# ============================ TILES (16x16) ================================
def tile_noise(cols, weights, seed):
    im, px = new(16, 16)
    r = random.Random(seed)
    for y in range(16):
        for x in range(16):
            px[x, y] = r.choices(cols, weights)[0]
    return im, px, r


# grass: plain
im, px, r = tile_noise([C["g1"], C["g2"], C["g3"]], [75, 15, 10], 1)
for (x, y) in ((3, 4), (11, 10), (7, 13)):                  # little tufts
    px[x, y] = C["g4"]; px[x + 1, y - 1] = C["g4"]; px[x + 2, y] = C["g4"]
save(im, "tiles/grass")
# grass with tiny flowers
im, px, r = tile_noise([C["g1"], C["g2"], C["g3"]], [75, 15, 10], 2)
for (x, y, c) in ((3, 3, "white"), (12, 6, "yellow"), (6, 11, "white"), (13, 13, "pink_l")):
    px[x, y] = C[c]; px[x, y + 1] = C["g4"]
save(im, "tiles/grass_flowers")
# mowed field (Mudd Field / Brookings Quad): stripes that tile seamlessly
im, px, r = tile_noise([C["f1"]], [1], 3)
for y in range(16):
    for x in range(16):
        base = C["f1"] if x < 8 else C["f2"]
        px[x, y] = base if r.random() > 0.1 else C["g3"]
save(im, "tiles/field")
# concrete/aggregate path
im, px, r = tile_noise([C["p1"], C["p2"], C["p3"]], [70, 18, 12], 4)
save(im, "tiles/path")
# red brick walk (running bond, seamless)
im, px = new(16, 16)
for y in range(16):
    for x in range(16):
        row = y // 4
        off = 4 if row % 2 else 0
        mortar = (y % 4 == 3) or ((x + off) % 8 == 7)
        px[x, y] = C["bm"] if mortar else (C["b1"] if ((x + off) // 8 + row) % 2 else C["b2"])
save(im, "tiles/brick")
# tan plaza brick (South 40 clock plaza), herringbone-ish basket weave
im, px = new(16, 16)
for y in range(16):
    for x in range(16):
        cell = ((x // 4) + (y // 4)) % 2
        line = (y % 4 == 3) if cell else (x % 4 == 3)
        px[x, y] = C["tm"] if line else (C["t1"] if cell else C["t2"])
save(im, "tiles/plaza")
# soil for planting beds
im, px, r = tile_noise([C["soil"], C["soil_d"]], [80, 20], 5)
save(im, "tiles/soil")

# ============================ SCENERY ======================================
def tree(name, pal):
    d, m, l, hi = pal
    im, px = new(32, 36)
    # trunk
    for y in range(22, 33):
        for x in range(14, 18):
            px[x, y] = C["wood_d"] if x >= 16 else C["wood"]
    px[13, 32] = C["wood_d"]; px[18, 32] = C["wood_d"]
    blobs = [(16, 12, 10), (9, 16, 7), (23, 16, 7), (16, 20, 8), (12, 8, 6), (20, 8, 6)]
    for (cx, cy, rr) in blobs:
        for y in range(36):
            for x in range(32):
                if (x - cx) ** 2 + (y - cy) ** 2 <= rr * rr:
                    # light from top-left
                    shade = (x - 16) * 0.6 + (y - 12)
                    px[x, y] = hi if shade < -9 else l if shade < -2 else m if shade < 6 else d
    rr = random.Random(hash(name) & 0xFFFF)
    for _ in range(28):           # leaf clusters for texture
        x, y = rr.randint(4, 27), rr.randint(2, 26)
        if px[x, y][3] and px[x, y] not in (C["wood"], C["wood_d"]):
            px[x, y] = d if px[x, y] in (m, l) and rr.random() < 0.5 else l
    outline(im)
    # soft ground shadow
    for y in range(32, 36):
        for x in range(32):
            if ((x - 16) / 11) ** 2 + ((y - 33.5) / 2.2) ** 2 <= 1 and px[x, y][3] == 0:
                px[x, y] = (0, 0, 0, 60)
    save(im, f"scenery/{name}")


tree("tree", (C["leaf_d"], C["leaf"], C["leaf_l"], C["leaf_hi"]))
tree("tree_fall", (C["fall_d"], C["fall"], C["fall_l"], C["fall_hi"]))

# conifer 16x32
im, px = new(16, 32)
for tier, (top, bot, half) in enumerate(((1, 11, 4), (7, 18, 6), (13, 25, 7))):
    for y in range(top, bot + 1):
        k = int((y - top) / (bot - top) * half) + 1
        for x in range(8 - k, 8 + k):
            px[x, y] = C["pine_l"] if x < 7 else (C["pine"] if x < 9 else C["pine_d"])
for y in range(25, 30):
    px[7, y] = C["wood"]; px[8, y] = C["wood_d"]
outline(im)
save(im, "scenery/pine")

# bush 16x16
im, px = new(16, 16)
for (cx, cy, rr) in ((5, 9, 4), (10, 9, 4), (8, 6, 4)):
    for y in range(16):
        for x in range(16):
            if (x - cx) ** 2 + (y - cy) ** 2 <= rr * rr:
                s = (x - 8) * 0.6 + (y - 7)
                px[x, y] = C["leaf_hi"] if s < -4 else C["leaf_l"] if s < 0 else C["leaf"] if s < 4 else C["leaf_d"]
outline(im)
save(im, "scenery/bush")

# bench 16x16 (3/4 view: backrest slats, seat, iron legs)
im, px = new(16, 16)
for x in range(1, 15):
    for y in (3, 5):
        px[x, y] = C["wood_l"]; px[x, y + 1] = C["wood"]
    for y in (9, 10):
        px[x, y] = C["wood_l"] if y == 9 else C["wood"]
    px[x, 11] = C["wood_d"]
for x in (2, 13):
    for y in range(3, 15):
        px[x, y] = C["iron"] if y > 2 else px[x, y]
    px[x, 8] = C["iron_l"]
outline(im)
save(im, "scenery/bench")

# lamp post 16x32
im, px = new(16, 32)
for y in range(8, 30):
    px[7, y] = C["iron_l"]; px[8, y] = C["iron"]
for x in range(5, 11):
    px[x, 29] = C["iron"]; px[x, 30] = C["iron"]
for y in range(2, 8):
    for x in range(5, 11):
        px[x, y] = C["warm_hi"] if x in (6, 7) and y in (3, 4) else C["warm"]
for x in range(4, 12):
    px[x, 1] = C["iron"]; px[x, 8] = C["iron"]
px[7, 0] = C["iron"]; px[8, 0] = C["iron"]
outline(im)
save(im, "scenery/lamp")

# flower bed 16x16 with stone edge, red and white flowers
im, px = new(16, 16)
for y in range(4, 15):
    for x in range(1, 15):
        px[x, y] = C["soil"] if (x + y) % 5 else C["soil_d"]
for x in range(1, 15):
    px[x, 13] = C["lime_m"]; px[x, 14] = C["lime_m"]; px[x, 12] = C["lime_l"]
fr = random.Random(9)
for i in range(12):
    x, y = fr.randint(2, 13), fr.randint(3, 10)
    px[x, y + 1] = C["leaf"]
    px[x, y] = C["red"] if i % 2 else C["white"]
outline(im)
save(im, "scenery/flowers")

# ============================ PLAYER (16x24 frames) =======================
# palette keys for ASCII art
K = {
    ".": None, "o": C["o"], "h": (92, 58, 40, 255), "H": (128, 86, 56, 255),
    "s": (240, 196, 160, 255), "S": (214, 164, 128, 255), "e": C["o"],
    "r": (165, 20, 23, 255), "R": (118, 14, 18, 255), "w": C["white"],
    "j": (58, 74, 112, 255), "J": (40, 52, 82, 255),
    "b": (46, 110, 70, 255), "B": (30, 78, 50, 255), "k": (232, 232, 226, 255),
}
UP_FRONT = [
    "................",
    ".....oooooo.....",
    "....ohhhhhho....",
    "...ohHHhhhhho...",
    "...ohhhhhhhho...",
    "...ohssssssho...",
    "...osesssseso...",
    "...osssssssso...",
    "....oSSSSSSo....",
    "...ooRrrrrRoo...",
    "..orrrrwwrrrro..",
    "..orrrrwwrrrro..",
    "..orRrrrrrrRro..",
    "..orRrrrrrrRro..",
    "..osRrrrrrrRso..",
    "...oRRRRRRRRo...",
    "....ojjjjjjo....",
]
UP_BACK = [
    "................",
    ".....oooooo.....",
    "....ohhhhhho....",
    "...ohhhHHhhho...",
    "...ohhhhhhhho...",
    "...ohhhhhhhho...",
    "...ohhhhhhhho...",
    "...ohhhhhhhho...",
    "....ohhhhhho....",
    "...ooRrrrrRoo...",
    "..orbbbbbbbbro..",
    "..orbBbbbbBbro..",
    "..orbbbbbbbbro..",
    "..orbBBBBBBbro..",
    "..osbbbbbbbbso..",
    "...oRbbbbbbRo...",
    "....ojjjjjjo....",
]
UP_LEFT = [
    "................",
    ".....ooooo......",
    "....ohhhhho.....",
    "...ohHHhhhho....",
    "...ohhhhhhho....",
    "...osshhhhho....",
    "...oseshhhho....",
    "..osssshhhho....",
    "...oSSSSSSo.....",
    "....oRrrrRoo....",
    "....orrrrrbbo...",
    "....orrrrrbBo...",
    "....orrrrrbbo...",
    "....orrrrrbBo...",
    "....osrrrrbbo...",
    "....oRRRRRRo....",
    ".....ojjjjo.....",
]


def legs_front(px, lshift, rshift):
    """Legs at cols 5-6 and 9-10. shift>0 = leg reaches 1px lower (forward)."""
    for (x0, sh) in ((5, lshift), (9, rshift)):
        end = 19 + sh
        for y in range(17, end + 1):
            px[x0, y] = K["j"]; px[x0 + 1, y] = K["J"]
        px[x0, end + 1] = K["k"]; px[x0 + 1, end + 1] = K["k"]


def legs_side(px, phase):
    if phase == 0:
        for y in range(17, 20):
            for x in (6, 7, 8, 9):
                px[x, y] = K["j"] if x < 8 else K["J"]
        for x in range(5, 10):
            px[x, 20] = K["k"]
    else:
        f, b = (5, 9) if phase == 1 else (7, 7)
        # front leg angled toward facing (left), back leg trailing
        for y in range(17, 20):
            px[f + (0 if y > 17 else 1), y] = K["j"]; px[f + 1 + (0 if y > 17 else 1), y] = K["j"]
            px[b + (0 if y > 17 else -1), y] = K["J"]; px[b + 1 + (0 if y > 17 else -1), y] = K["J"]
        for x in (f - 1, f, f + 1):
            px[x, 20] = K["k"]
        for x in (b, b + 1, b + 2):
            px[x, 20] = K["k"]


def frame(art, legs, bob=0):
    im, px = new(16, 24)
    for y, row in enumerate(art):
        for x, ch in enumerate(row[:16]):
            col = K.get(ch)
            if col:
                px[x, y + bob] = col
    legs(px)
    outline(im)
    for x in range(4, 12):                       # foot shadow
        if px[x, 22][3] == 0:
            px[x, 22] = (0, 0, 0, 60)
    return im


sheet = Image.new("RGBA", (48, 96), (0, 0, 0, 0))
rows = [
    (UP_FRONT, [lambda p: legs_front(p, 0, 0), lambda p: legs_front(p, 1, -1), lambda p: legs_front(p, -1, 1)]),
    (UP_LEFT, [lambda p: legs_side(p, 0), lambda p: legs_side(p, 1), lambda p: legs_side(p, 2)]),
    (None, None),  # right = mirrored left
    (UP_BACK, [lambda p: legs_front(p, 0, 0), lambda p: legs_front(p, 1, -1), lambda p: legs_front(p, -1, 1)]),
]
left_frames = []
for ri, (art, legfns) in enumerate(rows):
    if art is None:
        continue
    for ci, lf in enumerate(legfns):
        f = frame(art, lf, bob=0)
        sheet.alpha_composite(f, (ci * 16, ri * 24))
        if ri == 1:
            left_frames.append(f)
for ci, f in enumerate(left_frames):
    sheet.alpha_composite(f.transpose(Image.FLIP_LEFT_RIGHT), (ci * 16, 2 * 24))
sheet.save(f"{OUT}/sprites/player.png")

# ============================ ICONS (16x16) ===============================
def icon_from(art, name, keymap):
    im, px = new(16, 16)
    for y, row in enumerate(art):
        for x, ch in enumerate(row[:16]):
            if ch in keymap:
                px[x, y] = keymap[ch]
    outline(im)
    save(im, f"icons/{name}")


icon_from([
    "................",
    "................",
    "...bbbbbbbbbbb..",
    "..bBBBBBBBBBBBb.",
    "..bBbbbbbbbbbBb.",
    "..bBbyyyyyybbBb.",
    "..bBbbbbbbbbbBb.",
    "..bBbbbbbbbbbBb.",
    "..bBbbbbbbbbbBb.",
    "..bBbbbbbbbbbBb.",
    "..bBbbbbbbbbbBb.",
    "..bwwwwwwwwwwwb.",
    "..bccccccccccc..",
    "................",
], "smarts", {"b": C["book"], "B": C["book_d"], "y": C["yellow"], "w": C["cream"], "c": C["cream_d"]})

icon_from([
    "................",
    "........yyyy....",
    ".......yYYy.....",
    "......yYYy......",
    ".....yYYy.......",
    "....yYYYyyyy....",
    "...yYYYYYYYy....",
    "...yyyyYYYy.....",
    "......yYYy......",
    ".....yYYy.......",
    "....yYYy........",
    "....yYy.........",
    "....yy..........",
    "................",
], "energy", {"y": C["yellow_d"], "Y": C["yellow"]})

icon_from([
    "................",
    "................",
    "..pppp...pppp...",
    ".pPPPPp.pPPPPp..",
    "pPlPPPPpPPPPPPp.",
    "pPlPPPPPPPPPPPp.",
    "pPPPPPPPPPPPPPp.",
    ".pPPPPPPPPPPPp..",
    "..pPPPPPPPPPp...",
    "...pPPPPPPPp....",
    "....pPPPPPp.....",
    ".....pPPPp......",
    "......pPp.......",
    ".......p........",
], "mental", {"p": C["pink_d"], "P": C["pink"], "l": C["pink_l"]})

icon_from([
    "................",
    "................",
    "................",
    "..mm........mm..",
    ".mMMm......mMMm.",
    ".mMMm......mMMm.",
    ".mMMmbbbbbbmMMm.",
    ".mMMmBBBBBBmMMm.",
    ".mMMm......mMMm.",
    ".mMMm......mMMm.",
    "..mm........mm..",
    "................",
], "physical", {"m": C["steel_d"], "M": C["steel_l"], "b": C["steel"], "B": C["steel_d"]})

# weather
def weather(name, sun=False, cloud=False, drops=None, flakes=False, dark=False):
    im, px = new(16, 16)
    if sun:
        cx, cy = (8, 8) if not cloud else (10, 5)
        rr = 4 if not cloud else 3
        for a in range(8):
            ang = a * math.pi / 4
            for d in (rr + 2, rr + 3):
                x, y = round(cx + math.cos(ang) * d), round(cy + math.sin(ang) * d)
                if 0 <= x < 16 and 0 <= y < 16:
                    px[x, y] = C["yellow_d"]
        disc(px, cx, cy, rr, C["yellow"], 16, 16)
        px[cx - 1, cy - 1] = C["yellow_l"]
    if cloud:
        body = C["cloud_d"] if dark else C["cloud"]
        shade = (150, 160, 178, 255) if dark else C["cloud_d"]
        for (cx, cy, rr) in ((5, 8, 3), (9, 6, 4), (12, 9, 2.6)):
            disc(px, cx, cy, rr, body, 16, 16)
        for x in range(3, 15):
            for y in (10, 11):
                if px[x, y][3]:
                    px[x, y] = shade
    if drops:
        for (x, y) in drops:
            px[x, y] = C["rain"]; px[x, y + 1] = C["rain_l"]
    if flakes:
        for (x, y) in ((4, 13), (8, 14), (12, 13)):
            px[x, y] = C["white"]
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                px[x + dx, y + dy] = C["cloud_d"]
    outline(im)
    save(im, f"icons/{name}")


weather("weather_sun", sun=True)
weather("weather_cloud", sun=True, cloud=True)
weather("weather_rain", cloud=True, dark=True, drops=[(4, 13), (8, 13), (12, 13), (6, 14), (10, 14)])
weather("weather_snow", cloud=True, flakes=True)
print("done")
