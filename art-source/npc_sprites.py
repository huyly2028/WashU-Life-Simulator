# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Full-body map sprites for every NPC, matching the player sprite exactly:
16x24 frames, 48x96 sheet, rows down/left/right/up, columns stand/walkA/walkB,
1px dark outline and a foot shadow. Each NPC's look mirrors their portrait.
Output: public/assets/npcs/<portrait id>.png"""
import os
from PIL import Image

OUT = "public/assets/npcs"
os.makedirs(OUT, exist_ok=True)
O = (42, 28, 30, 255)
W, H = 16, 24


def rgba(c):
    return tuple(c) + (255,) if len(c) == 3 else tuple(c)


def sh(c, f=0.84):
    return (int(c[0] * f), int(c[1] * f), int(c[2] * f), 255)


def li(c, f=1.18):
    return (min(255, int(c[0] * f)), min(255, int(c[1] * f)), min(255, int(c[2] * f)), 255)


class G:
    def __init__(self):
        self.g = [[None] * W for _ in range(H)]

    def s(self, x, y, c):
        if 0 <= x < W and 0 <= y < H and c is not None:
            self.g[y][x] = rgba(c)

    def get(self, x, y):
        return self.g[y][x] if 0 <= x < W and 0 <= y < H else None

    def image(self):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        px = im.load()
        for y in range(H):
            for x in range(W):
                if self.g[y][x]:
                    px[x, y] = self.g[y][x]
        a = [[px[x, y][3] > 0 for x in range(W)] for y in range(H)]
        for y in range(H):
            for x in range(W):
                if not a[y][x]:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < W and 0 <= ny < H and a[ny][nx]:
                            px[x, y] = O
                            break
        for x in range(4, 12):
            if px[x, 22][3] == 0:
                px[x, 22] = (0, 0, 0, 60)
        return im


# head pixels per view (x ranges per row)
HEAD = {
    "front": {1: (5, 10), 2: (4, 11), 3: (4, 11), 4: (4, 11), 5: (4, 11), 6: (4, 11), 7: (4, 11), 8: (5, 10)},
    "back": {1: (5, 10), 2: (4, 11), 3: (4, 11), 4: (4, 11), 5: (4, 11), 6: (4, 11), 7: (4, 11), 8: (5, 10)},
    "side": {1: (5, 9), 2: (4, 10), 3: (4, 10), 4: (4, 10), 5: (4, 10), 6: (4, 10), 7: (4, 10), 8: (5, 9)},
}


def head_cells(view):
    return {(x, y) for y, (a, b) in HEAD[view].items() for x in range(a, b + 1)}


def hair_cells(style, view):
    """Return (hair pixel set, extra 'behind' pixels) for a style and view."""
    hc = head_cells(view)
    top = {(x, y) for (x, y) in hc if y <= 4}
    if view == "front":
        base = top | {(4, 5), (11, 5)}
    elif view == "back":
        base = {(x, y) for (x, y) in hc if y <= 7}
    else:  # side, facing left: hair over the back half of the head
        base = top | {(x, y) for (x, y) in hc if 5 <= y <= 7 and x >= 8}
    extra = set()
    if style == "messy":
        extra |= {(5, 0), (8, 0), (10, 0)} if view != "side" else {(5, 0), (8, 0)}
        if view == "front":
            base |= {(5, 5), (6, 5), (9, 5)}
        if view == "side":
            base |= {(4, 5), (5, 5)}
    elif style == "wavy_medium":
        if view == "front":
            base |= {(3, y) for y in range(4, 10)} | {(12, y) for y in range(4, 10)} | {(4, 8), (11, 8)}
            base -= {(7, 2), (8, 2)}  # middle part
        elif view == "back":
            base |= {(x, 8) for x in range(4, 12)} | {(3, y) for y in range(4, 10)} | {(12, y) for y in range(4, 10)} | {(x, 9) for x in range(5, 11)}
        else:
            base |= {(x, y) for y in range(5, 10) for x in range(8, 12)} | {(11, y) for y in range(3, 9)}
    elif style in ("curtain_long", "long_wavy"):
        L = 13
        if view == "front":
            base |= {(x, y) for y in range(4, L) for x in (3, 4)} | {(x, y) for y in range(4, L) for x in (11, 12)}
            base -= {(7, 4), (8, 4)} if style == "curtain_long" else set()
            base |= {(5, 5), (10, 5)}
        elif view == "back":
            base |= {(x, y) for y in range(8, L) for x in range(4, 12)} | {(3, y) for y in range(4, L)} | {(12, y) for y in range(4, L)}
        else:
            base |= {(x, y) for y in range(5, L) for x in range(8, 12)} | {(11, y) for y in range(3, L - 1)}
    elif style == "ponytail":
        if view == "back":
            base |= {(7, 8), (8, 8), (7, 9), (8, 9), (8, 10)}
        elif view == "side":
            base |= {(11, 4), (11, 5), (12, 5), (12, 6), (12, 7)}
    elif style == "bun":
        extra |= {(6, 0), (7, 0), (8, 0), (9, 0)} if view != "side" else {(7, 0), (8, 0), (9, 0)}
    elif style == "curly_short":
        if view in ("front", "back"):
            base |= {(3, y) for y in range(2, 6)} | {(12, y) for y in range(2, 6)}
            extra |= {(x, 0) for x in (4, 6, 8, 10)} | {(x, 1) for x in range(4, 12)}
        else:
            base |= {(11, y) for y in range(2, 7)}
            extra |= {(x, 0) for x in (5, 7, 9)} | {(x, 1) for x in range(4, 11)}
    elif style == "receding":
        if view == "front":
            base = {(4, y) for y in range(3, 7)} | {(11, y) for y in range(3, 7)}
        elif view == "back":
            base = {(x, y) for (x, y) in hc if 4 <= y <= 7}
        else:
            base = {(x, y) for (x, y) in hc if 3 <= y <= 7 and x >= 8}
    elif style == "slick":
        if view == "front":
            base -= {(4, 4), (11, 4)}
    elif style == "buzz":
        if view == "front":
            base = {(x, y) for (x, y) in hc if y <= 3} | {(4, 4), (11, 4)}
        elif view == "side":
            base = {(x, y) for (x, y) in hc if y <= 3} | {(x, y) for (x, y) in hc if 4 <= y <= 6 and x >= 9}
        else:
            base = {(x, y) for (x, y) in hc if y <= 6}
    elif style == "short_neat":
        pass
    elif style == "wavy_fringe":
        extra |= {(6, 0), (9, 0)}
        if view == "front":
            base |= {(5, 5), (6, 5), (3, 3), (12, 3)}
        elif view == "side":
            base |= {(4, 5), (11, 3)}
    elif style == "hood_fringe":
        if view == "front":
            base = {(x, 4) for x in range(5, 11) if x % 2} | {(x, 3) for x in range(5, 11)}
    return base, extra


def build(ch, view, legs):
    g = G()
    skin = ch["skin"]
    hair = ch["hair_color"]
    top = ch["top"]
    pants = ch.get("pants", (58, 74, 112))
    shoes = ch.get("shoes", (232, 232, 226))
    split = 10 if view != "side" else 9

    def tc(x, c):  # shade right side
        return sh(c) if x >= split else rgba(c)

    # hood behind head
    if ch.get("hood"):
        for y in range(1, 10):
            for x in range(3, 13):
                if view == "side" and x < 6 and y > 2:
                    continue
                g.s(x, y, tc(x, sh(top, 0.9)))
    # long hair behind the body (drawn first)
    hset, extra = hair_cells(ch["hair"], view)
    # head
    for (x, y) in head_cells(view):
        g.s(x, y, tc(x, skin) if y < 8 else sh(skin))
    if ch.get("hood") and view != "back":
        for (x, y) in head_cells(view):
            if y <= 2 or (view == "front" and x in (4, 11)) or (view == "side" and x >= 9):
                g.s(x, y, tc(x, top))

    # torso
    if view in ("front", "back"):
        for x in range(5, 11):
            g.s(x, 9, sh(top))
        for y in range(10, 15):
            for x in range(3, 13):
                g.s(x, y, tc(x, top))
        for x in range(4, 12):
            g.s(x, 15, sh(top))
        for x in range(5, 11):
            g.s(x, 16, pants)
        if ch.get("tank"):
            for y in range(10, 15):
                g.s(3, y, skin); g.s(12, y, sh(skin))
        g.s(3, 14, skin); g.s(12, 14, sh(skin))     # hands
        if view == "front":
            st = ch.get("style")
            if st == "hoodie":
                g.s(7, 10, (236, 234, 226)); g.s(8, 10, (236, 234, 226))
                g.s(7, 11, (236, 234, 226)); g.s(8, 11, (236, 234, 226))
            elif st == "open":                        # jacket / coat / cardigan / blazer
                inner = ch.get("inner", (246, 244, 236))
                for y in range(9, 15):
                    g.s(7, y, inner); g.s(8, y, inner)
                if ch.get("tie"):
                    for y in range(10, 15):
                        g.s(7 + (y % 2 == 0), y, ch["tie"])
            elif st == "vneck":
                g.s(7, 9, skin); g.s(8, 9, skin); g.s(7, 10, sh(skin))
    else:  # side
        for x in range(5, 10):
            g.s(x, 9, sh(top))
        for y in range(10, 15):
            for x in range(5, 11):
                g.s(x, y, tc(x, top))
        for y in range(10, 14):
            g.s(6, y, sh(top, 0.78)); g.s(7, y, sh(top, 0.78))     # arm
        g.s(6, 14, skin)
        if ch.get("tank"):
            for y in range(10, 14):
                g.s(6, y, skin); g.s(7, y, sh(skin))
        for x in range(5, 11):
            g.s(x, 15, sh(top))
        for x in range(6, 10):
            g.s(x, 16, pants)
        if ch.get("style") == "open":
            g.s(5, 11, ch.get("inner", (246, 244, 236))); g.s(5, 12, ch.get("inner", (246, 244, 236)))

    # skirt
    if ch.get("skirt"):
        sk = ch["skirt"]
        xs = range(4, 12) if view != "side" else range(5, 11)
        for y in (16, 17):
            for x in xs:
                g.s(x, y, tc(x, sk))

    # legs
    legs(g, pants if not ch.get("shorts") else ch["shorts"], shoes, skin, ch)

    # hair on top
    hl = li(hair, 1.25)
    for (x, y) in hset | extra:
        c = hl if (y <= 2 and x <= 6 and view != "back") else tc(x, hair)
        g.s(x, y, c)
    # face
    if view == "front":
        g.s(5, 6, O); g.s(10, 6, O)
    elif view == "side":
        g.s(5, 6, O)
        g.s(3, 6, skin) if ch.get("nose", True) else None

    acc = ch.get("acc", [])
    if ch.get("backpack"):
        bp = ch["backpack"]
        if view == "back":
            for y in range(10, 16):
                for x in range(4, 12):
                    g.s(x, y, tc(x, bp))
            for x in range(5, 11):
                g.s(x, 13, sh(bp, 0.75))
        elif view == "side":
            for y in range(10, 15):
                g.s(10, y, bp); g.s(11, y, sh(bp))
        else:
            g.s(4, 10, sh(bp)); g.s(11, 10, sh(bp)); g.s(4, 11, sh(bp)); g.s(11, 11, sh(bp))
    if "glasses" in acc and view != "back":
        gc = ch.get("glasses_color", (40, 34, 34))
        if view == "front":
            for x in (4, 5, 6, 9, 10, 11):
                g.s(x, 5, gc)
            g.s(7, 6, gc); g.s(8, 6, gc)
            g.s(4, 6, gc); g.s(11, 6, gc)
        else:
            g.s(4, 5, gc); g.s(5, 5, gc); g.s(6, 5, gc); g.s(6, 6, gc)
    if "cap" in acc:
        cc = ch["cap"]
        for (x, y) in head_cells(view):
            if y <= 3:
                g.s(x, y, tc(x, cc))
        if view == "back":
            g.s(6, 4, cc); g.s(7, 4, cc); g.s(8, 4, cc); g.s(9, 4, cc)   # brim (worn backwards)
        elif view == "side":
            g.s(11, 3, cc); g.s(12, 3, cc)
        else:
            g.s(7, 3, (236, 236, 236)); g.s(8, 3, (236, 236, 236))
    if "beret" in acc:
        bc = ch["beret"]
        for x in range(4, 13 if view != "side" else 12):
            g.s(x, 1, tc(x, bc))
        for x in range(5, 12 if view != "side" else 11):
            g.s(x, 0, bc)
    if "bow" in acc and view != "front":
        g.s(10 if view == "back" else 9, 1, ch["bow"]); g.s(11 if view == "back" else 10, 1, ch["bow"])
    if "bow" in acc and view == "front":
        g.s(10, 0, ch["bow"]); g.s(11, 1, ch["bow"]); g.s(12, 0, ch["bow"])
    if "lanyard" in acc and view == "front":
        g.s(6, 10, (165, 20, 23)); g.s(9, 10, (165, 20, 23))
        g.s(7, 11, (165, 20, 23)); g.s(8, 11, (165, 20, 23))
        g.s(7, 12, (246, 244, 236)); g.s(8, 12, (246, 244, 236)); g.s(7, 13, (46, 110, 70)); g.s(8, 13, (46, 110, 70))
    if "stethoscope" in acc and view == "front":
        for (x, y) in ((5, 10), (5, 11), (6, 12), (10, 10), (10, 11), (9, 12)):
            g.s(x, y, (60, 66, 76))
    if "bowtie" in acc and view == "front":
        g.s(6, 9, (165, 20, 23)); g.s(9, 9, (165, 20, 23)); g.s(7, 9, (120, 16, 20)); g.s(8, 9, (120, 16, 20))
    if "scarf" in acc and view != "back":
        sc = ch["scarf"]
        for x in range(5, 11 if view == "front" else 10):
            g.s(x, 9, sc)
        if view == "front":
            g.s(6, 10, sc); g.s(6, 11, sc)
    if "scarf" in acc and view == "back":
        for x in range(5, 11):
            g.s(x, 9, ch["scarf"])
    if "pearls" in acc and view == "front":
        for x in (6, 8, 10):
            g.s(x - 1, 9 + (x == 8), (250, 248, 240))
    if "chain" in acc and view == "front":
        g.s(6, 10, (214, 214, 220)); g.s(7, 11, (214, 214, 220)); g.s(8, 11, (214, 214, 220)); g.s(9, 10, (214, 214, 220))
    if "pendant" in acc and view == "front":
        g.s(7, 11, (226, 186, 90)); g.s(8, 11, (226, 186, 90))
    if "headset" in acc and view != "back":
        for x in range(5, 11 if view == "front" else 10):
            g.s(x, 9, (60, 62, 70))
    if "earbuds" in acc and view != "back":
        g.s(4 if view == "front" else 9, 7, (246, 246, 246))
    return g.image()


def legs_front(lshift, rshift):
    def f(g, pants, shoes, skin, ch):
        for (x0, s_) in ((5, lshift), (9, rshift)):
            end = 19 + s_
            for y in range(17, end + 1):
                c = pants
                if ch.get("shorts") and y >= 18:
                    c = skin
                if ch.get("skirt") and y >= 18:
                    c = skin
                g.s(x0, y, c); g.s(x0 + 1, y, sh(c))
            g.s(x0, end + 1, shoes); g.s(x0 + 1, end + 1, shoes)
    return f


def legs_side(phase):
    def f(g, pants, shoes, skin, ch):
        def leg(c, y):
            if (ch.get("shorts") or ch.get("skirt")) and y >= 18:
                return skin
            return c
        if phase == 0:
            for y in range(17, 20):
                for x in (6, 7, 8, 9):
                    g.s(x, y, leg(pants if x < 8 else sh(pants), y))
            for x in range(5, 10):
                g.s(x, 20, shoes)
        else:
            fx, bx = (5, 9) if phase == 1 else (7, 7)
            for y in range(17, 20):
                o = 0 if y > 17 else 1
                g.s(fx + o, y, leg(pants, y)); g.s(fx + 1 + o, y, leg(pants, y))
                o2 = 0 if y > 17 else -1
                g.s(bx + o2, y, leg(sh(pants), y)); g.s(bx + 1 + o2, y, leg(sh(pants), y))
            for x in (fx - 1, fx, fx + 1):
                g.s(x, 20, shoes)
            for x in (bx, bx + 1, bx + 2):
                g.s(x, 20, shoes)
    return f


SK = {"light": (242, 206, 178), "fair": (236, 196, 164), "tan": (222, 172, 130),
      "medium": (194, 140, 100), "brown": (150, 100, 68), "deep": (108, 70, 50)}

NPCS = {
    "roommate": dict(skin=SK["tan"], hair="wavy_medium", hair_color=(28, 24, 28), top=(58, 66, 84),
                     pants=(44, 44, 52), shoes=(230, 230, 226), acc=["earbuds"]),
    "ra": dict(skin=SK["brown"], hair="curly_short", hair_color=(40, 30, 28), top=(244, 190, 60),
               pants=(70, 86, 120), shoes=(232, 232, 226), acc=["lanyard"]),
    "friend_m": dict(skin=SK["fair"], hair="wavy_fringe", hair_color=(40, 30, 28), top=(176, 146, 108),
                     pants=(150, 100, 70), shoes=(40, 40, 44), acc=["glasses", "chain"],
                     glasses_color=(110, 72, 46)),
    "friend_f": dict(skin=SK["light"], hair="curtain_long", hair_color=(206, 140, 86), top=(108, 62, 46),
                     style="open", inner=(150, 148, 96), pants=(96, 128, 176), shoes=(236, 234, 228),
                     acc=["pendant"]),
    "professor": dict(skin=SK["fair"], hair="receding", hair_color=(176, 176, 180), top=(120, 96, 72),
                      style="open", inner=(246, 244, 236), pants=(90, 90, 96), shoes=(80, 52, 34),
                      acc=["bowtie"]),
    "lead_business": dict(skin=SK["light"], hair="slick", hair_color=(218, 186, 110), top=(36, 52, 92),
                          style="open", inner=(246, 244, 236), tie=(165, 20, 23), pants=(36, 52, 92),
                          shoes=(30, 28, 30)),
    "lead_premed": dict(skin=SK["fair"], hair="bun", hair_color=(150, 70, 40), top=(244, 244, 240),
                        style="open", inner=(90, 150, 170), pants=(90, 150, 170), shoes=(236, 236, 232),
                        acc=["stethoscope"]),
    "lead_humanities": dict(skin=SK["deep"], hair="short_neat", hair_color=(30, 24, 24), top=(196, 150, 60),
                            style="open", inner=(246, 244, 236), pants=(110, 80, 60), shoes=(60, 40, 30),
                            acc=["glasses", "beret", "scarf"], beret=(60, 50, 70), scarf=(150, 40, 60),
                            glasses_color=(140, 100, 40)),
    "lead_engineering": dict(skin=SK["fair"], hair="hood_fringe", hair_color=(70, 50, 40), top=(60, 70, 96),
                             hood=True, style="hoodie", pants=(50, 50, 60), shoes=(150, 150, 156),
                             acc=["glasses"]),
    "big_frat": dict(skin=SK["tan"], hair="buzz", hair_color=(70, 50, 36), top=(165, 20, 23), tank=True,
                     shorts=(120, 120, 128), shoes=(232, 232, 226), acc=["cap"], cap=(46, 110, 70)),
    "big_sorority": dict(skin=SK["light"], hair="long_wavy", hair_color=(120, 74, 48), top=(240, 150, 180),
                         skirt=(250, 214, 226), pants=(250, 214, 226), shoes=(246, 110, 150),
                         acc=["bow", "pearls"], bow=(246, 110, 150), style="vneck"),
}

STUDENT_HAIR = [(28, 24, 28), (60, 40, 30), (110, 74, 46), (214, 180, 112), (150, 70, 40), (40, 30, 28)]
STUDENTS = [  # non-interactive ambient students (varied, none of them the named cast)
    dict(skin=SK["medium"], hair="short_neat", hair_color=STUDENT_HAIR[0], top=(165, 20, 23), style="hoodie", pants=(58, 74, 112), backpack=(40, 44, 52)),
    dict(skin=SK["light"], hair="ponytail", hair_color=STUDENT_HAIR[3], top=(46, 110, 70), pants=(40, 40, 48), backpack=(200, 90, 60)),
    dict(skin=SK["deep"], hair="curly_short", hair_color=STUDENT_HAIR[0], top=(240, 238, 230), pants=(150, 130, 100), shoes=(40, 40, 44)),
    dict(skin=SK["tan"], hair="bun", hair_color=STUDENT_HAIR[1], top=(120, 96, 160), style="hoodie", pants=(70, 70, 80), backpack=(46, 110, 70)),
    dict(skin=SK["fair"], hair="messy", hair_color=STUDENT_HAIR[2], top=(130, 134, 144), style="hoodie", pants=(58, 74, 112), backpack=(165, 20, 23)),
    dict(skin=SK["brown"], hair="curtain_long", hair_color=STUDENT_HAIR[0], top=(232, 150, 60), pants=(96, 128, 176)),
    dict(skin=SK["light"], hair="buzz", hair_color=STUDENT_HAIR[3], top=(36, 52, 92), pants=(150, 130, 100), backpack=(130, 134, 144), acc=["cap"], cap=(165, 20, 23)),
    dict(skin=SK["medium"], hair="wavy_medium", hair_color=STUDENT_HAIR[5], top=(214, 196, 160), style="open", inner=(40, 40, 48), pants=(40, 40, 48)),
    dict(skin=SK["tan"], hair="long_wavy", hair_color=STUDENT_HAIR[4], top=(165, 20, 23), pants=(58, 74, 112), backpack=(240, 228, 202)),
    dict(skin=SK["deep"], hair="short_neat", hair_color=STUDENT_HAIR[0], top=(46, 110, 70), style="hoodie", pants=(150, 150, 156), acc=["glasses"]),
    dict(skin=SK["fair"], hair="curly_short", hair_color=STUDENT_HAIR[4], top=(60, 120, 170), pants=(58, 74, 112), backpack=(232, 186, 60)),
    dict(skin=SK["brown"], hair="ponytail", hair_color=STUDENT_HAIR[0], top=(130, 134, 144), style="hoodie", pants=(40, 40, 48), backpack=(46, 110, 70)),
]
SHEETS = dict(NPCS)
os.makedirs("public/assets/students", exist_ok=True)
for i, st in enumerate(STUDENTS, 1):
    SHEETS[f"../students/student_{i:02d}"] = st

for nid, ch in SHEETS.items():
    sheet = Image.new("RGBA", (48, 96), (0, 0, 0, 0))
    rows = [("front", [legs_front(0, 0), legs_front(1, -1), legs_front(-1, 1)]),
            ("side", [legs_side(0), legs_side(1), legs_side(2)]),
            None,
            ("back", [legs_front(0, 0), legs_front(1, -1), legs_front(-1, 1)])]
    lefts = []
    for ri, row in enumerate(rows):
        if row is None:
            continue
        view, legfns = row
        for ci, lf in enumerate(legfns):
            fr = build(ch, view, lf)
            sheet.alpha_composite(fr, (ci * 16, ri * 24))
            if view == "side":
                lefts.append(fr)
    for ci, fr in enumerate(lefts):
        sheet.alpha_composite(fr.transpose(Image.FLIP_LEFT_RIGHT), (ci * 16, 48))
    sheet.save(f"{OUT}/{nid}.png")
print("sheets:", len(SHEETS))
