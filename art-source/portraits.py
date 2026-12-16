# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""NPC portraits: 64x64 busts with three expressions (neutral, happy, upset),
built from parts (skin, hair style, outfit, accessories) so every character
shares proportions, outline and palette with the rest of the game.
Output: public/assets/portraits/<id>.png = 192x64 sheet [neutral | happy | upset]."""
import os
from PIL import Image

OUT = "public/assets/portraits"
os.makedirs(OUT, exist_ok=True)
S = 64
OUTLINE = (42, 28, 30, 255)


def shade(c, f):
    return (max(0, min(255, int(c[0] * f))), max(0, min(255, int(c[1] * f))),
            max(0, min(255, int(c[2] * f))), 255)


SKIN = {
    "light": (242, 206, 178), "fair": (236, 196, 164), "tan": (222, 172, 130),
    "medium": (194, 140, 100), "brown": (150, 100, 68), "deep": (108, 70, 50),
}


class P:
    def __init__(self, bg):
        self.im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        self.px = self.im.load()
        self.bg = bg

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < S and 0 <= y < S:
            self.px[x, y] = c if len(c) == 4 else c + (255,)

    def get(self, x, y):
        return self.px[x, y]

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.put(x, y, c)

    def ellipse(self, cx, cy, rx, ry, c, cond=lambda x, y: True):
        for y in range(S):
            for x in range(S):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and cond(x, y):
                    self.put(x, y, c)


def in_face(x, y):
    rx = 11.5 if y <= 30 else 11.5 - (y - 30) * 0.55
    return rx > 0 and ((x - 32) / rx) ** 2 + ((y - 27) / 14) ** 2 <= 1


def draw(ch, expr):
    p = P(ch["bg"])
    skin = SKIN[ch["skin"]]
    sk_d = shade(skin, 0.86)
    hair = ch["hair_color"]
    hair_d = shade(hair, 0.75)
    hair_l = shade(hair, 1.25)
    cloth = ch["cloth"]
    cl_d = shade(cloth, 0.78)
    cl_l = shade(cloth, 1.15)

    # --- hair behind the head (long styles, ponytail) ---
    style = ch["hair"]
    if style == "long_wavy":
        for y in range(18, 56):
            wob = 1 if (y // 5) % 2 else 0
            for x in list(range(16 + wob, 23)) + list(range(41, 48 - wob)):
                p.put(x, y, hair if x < 32 else hair_d)
    if style == "curtain_long":
        for y in range(18, 60):
            taper = max(0, (y - 54))
            for x in list(range(15 + taper, 23)) + list(range(41, 49 - taper)):
                p.put(x, y, hair if x < 32 else hair_d)
            if y > 56 and y % 2:
                p.put(15 + taper, y, (0, 0, 0, 0)); p.put(48 - taper, y, (0, 0, 0, 0))
    if style == "wavy_medium":
        for y in range(18, 45):
            flip = 2 if 38 <= y <= 42 else (1 if 35 <= y <= 43 else 0)
            for x in list(range(17 - flip, 23)) + list(range(41, 47 + flip)):
                p.put(x, y, hair if x < 32 else hair_d)
    if style == "ponytail":
        for y in range(16, 40):
            w = 3 if y < 22 else (4 if y < 34 else 3 - (y - 34) // 2)
            for x in range(44, 44 + max(1, w)):
                p.put(x, y, hair_d if x > 45 else hair)
        p.rect(43, 17, 45, 19, ch.get("tie", (200, 60, 80)))

    # --- hood behind head ---
    if ch["outfit"] == "hood_up":
        p.ellipse(32, 26, 17, 18, cl_d)
        p.ellipse(32, 26, 15, 16, cloth, lambda x, y: x < 34)

    # --- shoulders / outfit base ---
    for y in range(47, S):
        half = min(30, 19 + (y - 47) * 1.1)
        for x in range(int(32 - half), int(32 + half) + 1):
            c = cloth if x < 40 else cl_d
            if ch["outfit"] == "tank" and abs(x - 32) > 9 and y < 58:
                c = skin if x < 40 else sk_d
            p.put(x, y, c)
    # neck
    p.rect(28, 38, 36, 48, sk_d)
    p.rect(28, 38, 30, 46, skin)

    outfit = ch["outfit"]
    if outfit in ("hoodie", "hood_up"):
        for y in range(47, 52):
            p.put(26 + (y - 47), y, cl_d); p.put(38 - (y - 47), y, cl_d)
        for y in range(51, 58):
            p.put(30, y, ch.get("string", (236, 234, 226))); p.put(34, y, ch.get("string", (236, 234, 226)))
    elif outfit == "tshirt":
        p.rect(27, 47, 37, 48, cl_d)
    elif outfit == "zip":
        p.rect(26, 45, 38, 48, cl_l)
        for y in range(48, S):
            p.put(32, y, (220, 220, 220))
        p.rect(26, 45, 38, 45, cl_d)
    elif outfit in ("blazer", "tweed"):
        shirt = (246, 244, 236)
        for y in range(47, S):
            k = (y - 47)
            for x in range(32 - max(0, 6 - k // 3), 33 + max(0, 6 - k // 3)):
                p.put(x, y, shirt)
        for y in range(47, S):          # lapels
            k = y - 47
            p.put(25 + k // 2, y, cl_l); p.put(39 - k // 2, y, cl_d)
        if outfit == "tweed":
            for y in range(48, S, 2):
                for x in range(4, 60, 3):
                    if p.get(x, y)[:3] in (cloth[:3], cl_d[:3]):
                        p.put(x, y, shade(cloth, 0.9))
    elif outfit == "coat":
        white = (244, 244, 240)
        for y in range(47, S):
            half = min(30, 19 + (y - 47) * 1.1)
            for x in range(int(32 - half), int(32 + half) + 1):
                if abs(x - 32) > 4:
                    p.put(x, y, white if x < 40 else (210, 212, 214))
        for y in range(47, S):
            p.put(27 + (y - 47) // 3, y, (190, 192, 196)); p.put(37 - (y - 47) // 3, y, (190, 192, 196))
    elif outfit == "cardigan":
        p.rect(28, 46, 36, S - 1, ch.get("inner", (246, 244, 236)))
        for y in range(48, S, 3):
            p.put(27, y, cl_d); p.put(37, y, cl_d)
    elif outfit == "tank":
        p.rect(27, 49, 37, S - 1, cloth)
        for y in range(47, 58):
            p.put(22 + (y - 47) // 4, y, cloth); p.put(42 - (y - 47) // 4, y, cl_d)
    elif outfit == "sweater":
        p.rect(27, 45, 37, 48, (176, 178, 184))        # gray tee peeking out
        for x in range(26, 39):
            p.put(x, 48 + (1 if 28 < x < 36 else 0), cl_d)   # ribbed neckline
        for y in range(52, S, 2):
            p.put(10, y, cl_d); p.put(54, y, cl_d)
    elif outfit == "jacket":
        inner = ch.get("inner", (150, 148, 96))
        for y in range(47, S):
            half = max(1, 6 - (y - 47) // 3)
            for x in range(32 - half, 33 + half):
                p.put(x, y, inner)
            p.put(32 - half - 1, y, (170, 166, 160)); p.put(32 + half + 1, y, (150, 146, 140))
        for y in range(43, 49):                        # popped collar
            p.put(24 + (y - 43) // 2, y, cl_l); p.put(25 + (y - 43) // 2, y, cl_l)
            p.put(40 - (y - 43) // 2, y, cl_d); p.put(39 - (y - 43) // 2, y, cl_d)
        p.rect(14, 54, 16, 56, (180, 176, 170))       # snap button
    elif outfit == "blouse":
        for y in range(47, 51):
            for x in range(27, 38):
                if abs(x - 32) <= 5 - (y - 47):
                    p.put(x, y, sk_d)

    # --- head ---
    for y in range(S):
        for x in range(S):
            if in_face(x, y):
                p.put(x, y, skin if x < 39 else sk_d)
    for ex in (19, 44):                              # ears
        p.rect(ex, 25, ex + 1, 30, skin if ex < 32 else sk_d)

    # --- face details ---
    eye_y = 28
    lx, rx = 26, 37
    look = ch.get("look", 0)
    ec = ch.get("eye", (40, 30, 30))
    if expr == "happy" and ch.get("happy_eyes", True):
        for (ox, oy) in ((0, 1), (1, 0), (2, 1)):
            p.put(lx + ox, eye_y + oy, ec); p.put(rx + ox, eye_y + oy, ec)
    else:
        for x0 in (lx, rx):
            p.rect(x0, eye_y - 1, x0 + 2, eye_y + 1, (250, 248, 244))
            p.rect(x0 + 1 + look, eye_y - 1, x0 + 1 + look + 1 if look else x0 + 2, eye_y + 1, ec)
            if not look:
                p.rect(x0 + 1, eye_y - 1, x0 + 2, eye_y + 1, ec)
            p.put(x0 + 1 + look, eye_y - 1, (250, 248, 244))
    if ch.get("lashes"):
        p.put(lx - 1, eye_y - 2, OUTLINE); p.put(rx + 3, eye_y - 2, OUTLINE)
    if ch.get("bags"):
        for x0 in (lx, rx):
            p.rect(x0, eye_y + 2, x0 + 2, eye_y + 2, shade(skin, 0.75))
    # brows
    bc = hair_d if ch["hair"] not in ("receding",) else (120, 120, 124)
    if expr == "upset":
        for i in range(4):
            p.put(lx - 1 + i, eye_y - 4 + i // 2, bc); p.put(rx + 3 - i, eye_y - 4 + i // 2, bc)
    elif expr == "happy":
        for i in range(4):
            p.put(lx - 1 + i, eye_y - 4 - (1 if i in (1, 2) else 0), bc)
            p.put(rx + i, eye_y - 4 - (1 if i in (1, 2) else 0), bc)
    else:
        tilt = ch.get("brow_tilt", 0)
        for i in range(4):
            p.put(lx - 1 + i, eye_y - 4 + (i * tilt) // 3, bc); p.put(rx + 3 - i, eye_y - 4 + (i * tilt) // 3, bc)
    # nose
    p.put(32, 31, sk_d); p.put(33, 32, sk_d)
    # blush
    if ch.get("blush") or expr == "happy":
        for x0 in (23, 39):
            p.put(x0, 32, shade(skin, 0.92) if not ch.get("blush") else (230, 140, 140))
            p.put(x0 + 1, 32, shade(skin, 0.92) if not ch.get("blush") else (230, 140, 140))
    # mouth
    mc = ch.get("lip", (150, 60, 60))
    my = 36
    if expr == "happy":
        if ch.get("smirk"):
            for x in range(31, 36):
                p.put(x, my - (1 if x == 35 else 0), mc)
        else:
            p.put(29, my - 1, mc); p.put(35, my - 1, mc)
            p.rect(30, my, 34, my + 1, mc)
            p.rect(31, my, 33, my, (250, 248, 244))
    elif expr == "upset":
        p.rect(30, my, 34, my, mc); p.put(29, my + 1, mc); p.put(35, my + 1, mc)
    else:
        m = ch.get("mouth", "line")
        if m == "smile":
            p.put(29, my - 1, mc); p.rect(30, my, 34, my, mc); p.put(35, my - 1, mc)
        elif m == "smirk":
            p.rect(30, my, 34, my, mc); p.put(35, my - 1, mc)
        elif m == "frown":
            p.rect(30, my, 34, my, mc); p.put(29, my + 1, mc); p.put(35, my + 1, mc)
        else:
            p.rect(30, my, 34, my, mc)
    if ch.get("wrinkles"):
        p.put(27, 34, sk_d); p.put(37, 34, sk_d); p.put(28, 23, sk_d); p.put(36, 23, sk_d)
    if ch.get("stubble"):
        for y in range(34, 41):
            for x in range(23, 42):
                if in_face(x, y) and (x + y) % 3 == 0 and not (29 <= x <= 35 and 35 <= y <= 37):
                    p.put(x, y, shade(skin, 0.8))

    # --- hair on top ---
    def cap(bottom_front=21, side=29, bulk=0):
        for y in range(9, S):
            for x in range(S):
                inside = ((x - 32) / (13 + bulk)) ** 2 + ((y - 25) / (15 + bulk)) ** 2 <= 1
                if not inside:
                    continue
                if y <= bottom_front or (abs(x - 32) >= 10 and y <= side):
                    p.put(x, y, hair_l if (x < 28 and y < 15) else (hair if x < 38 else hair_d))

    if style == "messy":
        cap(19, 27, 1)
        for x in range(21, 44):                       # jagged fringe
            d = 4 if x % 4 in (0, 1) else 2
            if x in (30, 31, 37): d = 6
            for y in range(19, 19 + d):
                p.put(x, y, hair if x < 38 else hair_d)
        if ch.get("tufts", True):
            for (x, y) in ((24, 8), (25, 7), (31, 7), (32, 6), (38, 8), (39, 9)):
                p.put(x, y, hair); p.put(x, y + 1, hair)
    elif style == "curly_short":
        for (cx, cy) in ((24, 15), (29, 12), (35, 12), (40, 15), (21, 20), (43, 20), (32, 14), (26, 17), (38, 17)):
            p.ellipse(cx, cy, 4.2, 4.2, hair_d)
            p.ellipse(cx - 0.5, cy - 0.5, 3, 3, hair)
        for (cx, cy) in ((27, 11), (33, 10), (24, 13)):
            p.put(cx, cy, hair_l)
    elif style == "ponytail":
        cap(18, 24)
        for x in range(22, 42):
            p.put(x, 19 + (1 if x > 32 else 0), hair_d)
        if ch.get("headband"):
            p.rect(20, 17, 44, 18, ch["headband"])
    elif style == "bun":
        cap(19, 25)
        p.ellipse(32, 9, 5.5, 4.5, hair)
        p.ellipse(33, 10, 4, 3, hair_d, lambda x, y: x > 33)
        p.put(30, 7, hair_l); p.put(31, 7, hair_l)
        for x in range(23, 33):
            p.put(x, 16 + (32 - x) // 4, hair_l)
    elif style == "receding":
        for y in range(16, 30):
            for x in list(range(19, 23)) + list(range(42, 46)):
                if ((x - 32) / 14) ** 2 + ((y - 25) / 15) ** 2 <= 1:
                    p.put(x, y, hair if x < 32 else hair_d)
        p.put(27, 16, (255, 240, 230)); p.put(28, 15, (255, 240, 230))     # scalp shine
        for x in range(24, 41):
            if p.get(x, 13)[3] == 0 and ((x - 32) / 11.5) ** 2 + ((13 - 27) / 14) ** 2 <= 1:
                pass
    elif style == "slick":
        cap(17, 24)
        for x in range(21, 44):
            y = 17 + (1 if x > 36 else 0)
            p.put(x, y, hair); p.put(x, y + 1, hair if x < 30 else hair_d)
        for i in range(8):                            # side part swoop
            p.put(27 + i, 11 + i // 3, hair_d)
        for i in range(10):
            p.put(30 + i, 10 + i // 4, hair_l)
    elif style == "buzz":
        for y in range(11, 22):
            for x in range(S):
                if ((x - 32) / 12) ** 2 + ((y - 25) / 14.2) ** 2 <= 1 and in_face(x, y) or (
                        ((x - 32) / 12.3) ** 2 + ((y - 25) / 14.4) ** 2 <= 1 and y < 18):
                    p.put(x, y, hair if (x + y) % 2 else hair_d)
    elif style == "long_wavy":
        cap(18, 30, 1)
        for x in range(26, 41):
            p.put(x, 19 + (x - 26) // 5, hair_d)      # side-swept fringe
        if ch.get("bow"):
            bx, by = 40, 11
            p.rect(bx, by, bx + 2, by + 2, ch["bow"]); p.rect(bx + 4, by, bx + 6, by + 2, ch["bow"])
            p.put(bx + 3, by + 1, shade(ch["bow"], 0.8))
    elif style == "wavy_fringe":                      # Luke: volume, fringe swept to one side
        cap(18, 28, 1.5)
        for (x, y) in ((22, 10), (23, 9), (28, 8), (29, 8), (34, 8), (35, 9), (40, 11), (41, 12), (19, 14), (44, 15)):
            p.put(x, y, hair)                          # wavy, uneven top silhouette
        for x in range(21, 34):
            depth = 22 - abs(x - 26) // 3
            for y in range(18, depth + 1):
                p.put(x, y, hair if (x + y) % 5 else hair_l)
        for (x, y) in ((22, 25), (23, 26), (29, 25), (30, 24)):
            p.put(x, y, hair)
        for x in range(34, 43):
            p.put(x, 19 + (x - 34) // 4, hair_d)
        for (x, y) in ((25, 13), (27, 12), (33, 12), (36, 13), (29, 14), (38, 15)):
            p.put(x, y, hair_d)
    elif style == "curtain_long":                     # Poppy: long hair, curtain bangs
        cap(16, 31, 1)
        for y in range(15, 30):
            for x in range(19, 46):
                if not in_face(x, y) and not (19 <= x <= 45 and y <= 17):
                    continue
                if abs(x - 31.5) >= (y - 15) * 0.95 + 1 and (y <= 26 or abs(x - 32) >= 9):
                    p.put(x, y, hair_l if x < 27 and y < 22 else (hair if x < 38 else hair_d))
        for y in range(17, 29):                        # define the curtain bang edges
            k = int((y - 15) * 0.95 + 1)
            p.put(32 - k, y, hair_d); p.put(31 + k, y, hair_d)
        for y in range(20, 44, 3):                     # a few strands for texture
            p.put(18, y, hair_l); p.put(19, y + 1, hair_l)
    elif style == "wavy_medium":                      # Huy: middle part, waves to the jaw
        cap(17, 36, 1)
        for y in range(15, 26):
            for x in range(19, 46):
                if (in_face(x, y) or y <= 17) and abs(x - 31.5) >= (y - 15) * 1.25 + 0.5:
                    p.put(x, y, hair if x < 38 else hair_d)
        for (x0, y0) in ((22, 20), (40, 21), (21, 30), (42, 31), (26, 13), (37, 14)):
            p.put(x0, y0, hair_l); p.put(x0 + 1, y0 + 1, hair_l)
    elif style == "short_neat":
        cap(18, 26)
        for x in range(21, 44):
            p.put(x, 18 + (1 if x % 5 == 0 else 0), hair_d)
    elif style == "hood_fringe":
        cap(19, 26)
        for x in range(22, 42):
            if x % 3:
                p.put(x, 20, hair); p.put(x, 21, hair_d)

    # hood front rim
    if outfit == "hood_up":
        for y in range(10, 44):
            for x in range(S):
                d = ((x - 32) / 16) ** 2 + ((y - 26) / 17) ** 2
                if 0.78 <= d <= 1 and not in_face(x, y):
                    p.put(x, y, cloth if x < 36 else cl_d)

    # --- accessories ---
    acc = ch.get("acc", [])
    if "glasses_round" in acc or "glasses_rect" in acc:
        gc = ch.get("glasses_color", (40, 34, 34))
        rnd_ = "glasses_round" in acc
        for x0 in (lx - 2, rx - 2):
            if rnd_:
                for (dx, dy) in ((1, -3), (2, -3), (3, -3), (5 - 1, -3), (0, -2), (0, -1), (0, 0), (0, 1), (5, -2),
                                 (5, -1), (5, 0), (5, 1), (1, 2), (2, 2), (3, 2), (4, 2), (4, -3)):
                    p.put(x0 + dx, eye_y + dy, gc)
            else:
                p.rect(x0, eye_y - 3, x0 + 6, eye_y - 3, gc); p.rect(x0, eye_y + 2, x0 + 6, eye_y + 2, gc)
                p.rect(x0, eye_y - 3, x0, eye_y + 2, gc); p.rect(x0 + 6, eye_y - 3, x0 + 6, eye_y + 2, gc)
        p.rect(lx + 4 if rnd_ else lx + 5, eye_y - 1, rx - 3 if rnd_ else rx - 3, eye_y - 1, gc)
        p.put(lx - 3, eye_y - 1, gc); p.put(rx + 5, eye_y - 1, gc)
    if "headset" in acc:
        hc = (60, 62, 70)
        for y in range(36, 46):
            p.put(21 + (y - 36) // 3, y, hc)
        for y in range(43, 49):
            for x in range(19, 25):
                p.put(x, y, hc)
        for y in range(43, 49):
            for x in range(40, 46):
                p.put(x, y, shade(hc, 0.8))
        p.rect(22, 46, 42, 47, hc)
    if "earbuds" in acc:
        p.rect(18, 28, 19, 29, (246, 246, 246))
        for y in range(30, 47):
            p.put(19 + (y - 30) // 6, y, (230, 230, 230))
    if "lanyard" in acc:
        for y in range(47, 58):
            p.put(27 + (y - 47) // 3, y, (165, 20, 23)); p.put(37 - (y - 47) // 3, y, (165, 20, 23))
        p.rect(29, 57, 35, S - 1, (246, 244, 236))
        p.rect(30, 58, 34, 59, (46, 110, 70))
    if "stethoscope" in acc:
        sc = (60, 66, 76)
        for y in range(46, 56):
            p.put(25 + (y - 46) // 4, y, sc); p.put(39 - (y - 46) // 4, y, sc)
        for x in range(27, 38):
            p.put(x, 56 + (1 if 29 < x < 35 else 0), sc)
        p.rect(36, 57, 38, 59, (180, 184, 190))
    if "bowtie" in acc:
        bt = ch.get("bowtie", (120, 30, 40))
        p.rect(28, 47, 30, 49, bt); p.rect(34, 47, 36, 49, bt); p.rect(31, 47, 33, 48, shade(bt, 0.8))
    if "tie" in acc:
        p.rect(31, 48, 33, 49, (165, 20, 23)); p.rect(31, 50, 33, S - 1, (140, 16, 20))
    if "beret" in acc:
        bc2 = ch.get("beret", (120, 40, 50))
        p.ellipse(30, 13, 12, 4.5, bc2)
        p.ellipse(31, 14, 11, 3, shade(bc2, 0.8), lambda x, y: y > 14)
        p.put(32, 8, bc2)
    if "scarf" in acc:
        sc = ch.get("scarf", (196, 150, 60))
        p.rect(25, 44, 39, 48, sc)
        for x in range(25, 40, 3):
            p.put(x, 46, shade(sc, 0.8))
        p.rect(26, 49, 29, 58, sc)
    if "cap_back" in acc:
        cc = ch.get("cap", (40, 60, 110))
        p.ellipse(32, 15, 13.5, 6.5, cc, lambda x, y: y < 19)
        p.rect(19, 17, 45, 19, shade(cc, 0.8))
        p.rect(29, 18, 35, 19, (236, 236, 236))          # adjuster strap at front (cap worn backwards)
    if "chain" in acc:
        for i in range(6):
            p.put(27 + i, 49 + i // 2, (214, 214, 220)); p.put(37 - i, 49 + i // 2, (196, 196, 204))
    if "pendant" in acc:
        for i in range(7):
            p.put(27 + i * 5 // 6, 47 + i, (226, 186, 90)); p.put(37 - i * 5 // 6, 47 + i, (206, 166, 76))
        p.rect(32, 54, 33, 56, (70, 90, 70)); p.put(32, 53, (226, 186, 90))
    if "freckles" in acc:
        for (x, y) in ((25, 31), (27, 32), (24, 33), (38, 31), (36, 32), (39, 33)):
            p.put(x, y, shade(skin, 0.82))
    if "pearls" in acc:
        for x in range(25, 40, 2):
            y = 47 + (2 if 28 <= x <= 36 else 1)
            p.put(x, y, (250, 248, 240))
    if "earrings" in acc:
        p.put(20, 32, (240, 200, 90)); p.put(44, 32, (240, 200, 90))
    if "hoops" in acc:
        for (x, y) in ((19, 31), (19, 32), (20, 33), (21, 32)):
            p.put(x, y, (236, 190, 80))
    if "mug" in acc:
        p.rect(44, 52, 52, S - 1, (236, 232, 220)); p.rect(53, 54, 55, 58, (236, 232, 220))
        p.rect(45, 53, 51, 53, (110, 70, 44))
        p.put(47, 49, (220, 220, 220)); p.put(48, 48, (220, 220, 220)); p.put(49, 50, (220, 220, 220))
    if "pencil" in acc:
        for i in range(9):
            p.put(44 + i // 3, 18 + i, (232, 190, 60))
        p.put(47, 27, (40, 30, 30))
    if "sweat" in acc and expr != "happy":
        p.put(44, 21, (150, 200, 240)); p.put(44, 22, (120, 180, 230))
    if "sparkle" in acc and expr == "happy":
        for (x, y) in ((50, 10), (12, 16)):
            p.put(x, y, (255, 244, 180)); p.put(x - 1, y, (255, 230, 140)); p.put(x + 1, y, (255, 230, 140))
            p.put(x, y - 1, (255, 230, 140)); p.put(x, y + 1, (255, 230, 140))

    # --- outline the figure, then lay on the background ---
    fig = p.im
    fpx = fig.load()
    alpha = [[fpx[x, y][3] > 0 for x in range(S)] for y in range(S)]
    for y in range(S):
        for x in range(S):
            if not alpha[y][x]:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < S and 0 <= ny < S and alpha[ny][nx]:
                        fpx[x, y] = OUTLINE
                        break
    bg = Image.new("RGBA", (S, S), ch["bg"] + (255,))
    bpx = bg.load()
    bg_l = shade(ch["bg"], 1.08)
    for y in range(S):
        for x in range(S):
            if (x + y) % 8 < 2:
                bpx[x, y] = bg_l
            if y > 52:
                bpx[x, y] = shade(ch["bg"], 0.92)
    bg.alpha_composite(fig)
    return bg


CAST = {
    # ---- main cast ----
    # Huy: black wavy middle-parted hair to the jaw, tan skin, dark crewneck, earbuds,
    # avoids eye contact. Kept gender neutral (no suit/tie, soft features).
    "roommate": dict(skin="tan", hair="wavy_medium", hair_color=(28, 24, 28), outfit="tshirt",
                     cloth=(58, 66, 84), bg=(150, 170, 190), mouth="line", look=1,
                     acc=["earbuds"], happy_eyes=False),
    "ra": dict(skin="brown", hair="curly_short", hair_color=(40, 30, 28), outfit="tshirt",
               cloth=(244, 190, 60), bg=(240, 210, 150), mouth="smile", acc=["lanyard"]),
    # Luke: dark wavy hair with a swept fringe, fair skin, tortoiseshell glasses,
    # camel crewneck over a gray tee, thin silver chain, relaxed half-smile.
    "friend_m": dict(skin="fair", hair="wavy_fringe", hair_color=(40, 30, 28), outfit="sweater",
                     cloth=(176, 146, 108), bg=(150, 190, 160), mouth="smirk",
                     acc=["glasses_rect", "chain"], glasses_color=(110, 72, 46)),
    # Poppy: long strawberry-blonde hair with curtain bangs, fair skin, freckles,
    # brown zip jacket over an olive top, gold pendant and hoops, big smile.
    "friend_f": dict(skin="light", hair="curtain_long", hair_color=(206, 140, 86), outfit="jacket",
                     cloth=(108, 62, 46), bg=(240, 200, 170), mouth="smile", inner=(150, 148, 96),
                     acc=["pendant", "hoops", "freckles"], lashes=True, lip=(190, 86, 80)),
    "professor": dict(skin="fair", hair="receding", hair_color=(176, 176, 180), outfit="tweed",
                      cloth=(120, 96, 72), bg=(170, 160, 150), mouth="frown", brow_tilt=1,
                      acc=["bowtie", "mug"], bags=True, wrinkles=True, smirk=True, happy_eyes=False),
    # ---- club leaders ----
    "lead_business": dict(skin="light", hair="slick", hair_color=(218, 186, 110), outfit="blazer",
                          cloth=(36, 52, 92), bg=(196, 206, 226), mouth="smirk", brow_tilt=-1,
                          acc=["tie"], smirk=True, happy_eyes=False),
    "lead_premed": dict(skin="fair", hair="bun", hair_color=(150, 70, 40), outfit="coat",
                        cloth=(244, 244, 240), bg=(190, 220, 210), mouth="smile",
                        acc=["stethoscope"], lashes=True, blush=True),
    "lead_humanities": dict(skin="deep", hair="short_neat", hair_color=(30, 24, 24), outfit="cardigan",
                            cloth=(196, 150, 60), bg=(214, 196, 230), mouth="smile",
                            acc=["glasses_round", "beret", "scarf"], scarf=(150, 40, 60),
                            beret=(60, 50, 70), glasses_color=(140, 100, 40)),
    "lead_engineering": dict(skin="fair", hair="hood_fringe", hair_color=(70, 50, 40), outfit="hood_up",
                             cloth=(60, 70, 96), bg=(170, 196, 200), mouth="line", look=1,
                             acc=["glasses_rect", "pencil"], string=(200, 200, 200)),
    # ---- Greek bigs ----
    "big_frat": dict(skin="tan", hair="buzz", hair_color=(70, 50, 36), outfit="tank",
                     cloth=(165, 20, 23), bg=(200, 220, 240), mouth="smile",
                     acc=["cap_back"], cap=(46, 110, 70), stubble=True),
    "big_sorority": dict(skin="light", hair="long_wavy", hair_color=(120, 74, 48), outfit="blouse",
                         cloth=(240, 150, 180), bg=(252, 214, 226), mouth="smile", bow=(246, 110, 150),
                         acc=["pearls", "earrings", "sparkle"], lashes=True, blush=True, lip=(210, 80, 110)),
}

for cid, ch in CAST.items():
    ch["bg"] = tuple(ch["bg"])
    sheet = Image.new("RGBA", (S * 3, S))
    for i, expr in enumerate(("neutral", "happy", "upset")):
        sheet.alpha_composite(draw(ch, expr), (i * S, 0))
    sheet.save(f"{OUT}/{cid}.png")
print("portraits:", len(CAST))
