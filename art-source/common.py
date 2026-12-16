# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Shared palette and drawing helpers so every building matches."""
import random
from PIL import Image

P = {
    "outline": (42, 28, 30, 255),
    # red granite (Brookings, Sumers)
    "gran_d": (110, 62, 56, 255), "gran_m": (146, 88, 76, 255),
    "gran_l": (176, 116, 100, 255), "gran_hi": (196, 140, 120, 255),
    # red brick (Village)
    "rb_d": (112, 42, 36, 255), "rb_m": (146, 58, 46, 255),
    "rb_l": (168, 74, 58, 255), "rb_hi": (186, 96, 76, 255),
    # orange/tan brick (South 40)
    "brick_d": (160, 88, 46, 255), "brick_m": (200, 124, 68, 255),
    "brick_l": (220, 148, 88, 255), "brick_hi": (236, 178, 116, 255),
    # taupe stucco (South 40 middle blocks)
    "tau_d": (150, 128, 112, 255), "tau_m": (178, 158, 140, 255),
    "tau_l": (204, 188, 170, 255),
    # limestone
    "lime_l": (240, 228, 202, 255), "lime_m": (214, 196, 160, 255),
    "lime_d": (172, 152, 118, 255),
    "white": (246, 244, 236, 255), "white_d": (206, 204, 196, 255),
    # roofs
    "roof_l": (124, 126, 132, 255), "roof_m": (98, 100, 108, 255),
    "roof_d": (70, 72, 80, 255),
    # glass
    "glass": (52, 64, 86, 255), "glass_hi": (112, 138, 168, 255),
    "glass2": (120, 156, 186, 255), "glass2_d": (84, 114, 146, 255),
    "glass2_hi": (180, 210, 230, 255),
    "warm": (252, 214, 140, 255), "warm_d": (214, 160, 84, 255),
    # metal
    "metal_l": (210, 214, 218, 255), "metal_m": (168, 172, 180, 255),
    "metal_d": (120, 124, 132, 255),
    # accents
    "red": (165, 20, 23, 255), "red_d": (118, 14, 18, 255),
    "green": (46, 110, 70, 255), "green_d": (30, 78, 50, 255),
    "green_l": (72, 146, 96, 255),
    "yellow": (232, 186, 60, 255), "yellow_d": (186, 140, 36, 255),
    "bronze_l": (140, 118, 92, 255), "bronze_m": (98, 82, 66, 255),
    "bronze_d": (52, 46, 42, 255),
    "leaf": (70, 120, 64, 255), "leaf_d": (48, 90, 50, 255),
    "wood": (150, 104, 64, 255), "wood_d": (110, 74, 44, 255),
    "sky": (150, 188, 214, 255), "arch_dk": (28, 36, 34, 255),
    "clear": (0, 0, 0, 0),
}


class Canvas:
    def __init__(self, w, h, seed=1):
        self.W, self.H = w, h
        self.img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        self.px = self.img.load()
        self.rnd = random.Random(seed)

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.W and 0 <= y < self.H:
            self.px[x, y] = P[c] if isinstance(c, str) else c

    def get(self, x, y):
        return self.px[x, y]

    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.put(x, y, c)

    def texture(self, x0, y0, x1, y1, base, light, dark, pl=0.12, pd=0.08,
                courses=None):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                r = self.rnd.random()
                c = dark if r < pd else (light if r < pd + pl else base)
                self.put(x, y, c)
        if courses:
            for y in range(y0 + 1, y1 + 1, 2):
                for x in range(x0, x1 + 1):
                    if (x + (y // 2) * 2) % 4 == 0:
                        self.put(x, y, dark)

    def window(self, x, y, w=5, h=6, frame="white", lit=False, mullion=True,
               transom=False):
        self.rect(x, y, x + w - 1, y + h - 1, frame)
        self.rect(x + 1, y + 1, x + w - 2, y + h - 2, "warm" if lit else "glass")
        if mullion:
            for yy in range(y + 1, y + h - 1):
                self.put(x + w // 2, yy, "lime_m")
        if transom:
            for xx in range(x + 1, x + w - 1):
                self.put(xx, y + 2, "lime_m")
        self.put(x + 1, y + 1, "warm_d" if lit else "glass_hi")
        self.rect(x, y + h - 1, x + w - 1, y + h - 1, "lime_d")

    def crenellate(self, x0, x1, y, h=3, merlon=3, gap=2, c="lime_l", cd="lime_m"):
        x = x0
        while x <= x1:
            self.rect(x, y, min(x + merlon - 1, x1), y + h - 1, c)
            self.put(min(x + merlon - 1, x1), y + h - 1, cd)
            x += merlon + gap

    def quoins(self, x, y0, y1, side):
        long_, y = True, y0
        while y <= y1:
            w = 3 if long_ else 2
            for yy in range(y, min(y + 3, y1 + 1)):
                for i in range(w):
                    xx = x + i if side == "L" else x - i
                    self.put(xx, yy, "lime_m" if yy == y + 2 else "lime_l")
            long_ = not long_
            y += 3

    def slate_roof(self, x0, x1, y0, y1):
        for y in range(y0, y1 + 1):
            t = (y - y0) / max(1, y1 - y0)
            for x in range(x0, x1 + 1):
                self.put(x, y, "roof_l" if t < 0.35 else "roof_m")
            if (y - y0) % 2 == 1:
                off = ((y - y0) // 2) % 2
                for x in range(x0 + off, x1 + 1, 4):
                    self.put(x, y, "roof_d")
        self.rect(x0, y0, x1, y0, "roof_d")
        self.rect(x0, y1, x1, y1, "roof_d")

    def gothic_arch(self, x0, x1, y_apex, y_bot, fill="arch_dk", rise=5):
        for y in range(y_apex, y_bot + 1):
            k = y - y_apex
            inset = max(0, rise - k) if k < rise + 1 else 0
            for x in range(x0 + inset, x1 - inset + 1):
                self.put(x, y, fill)

    def finish(self, name, shadow_y=None):
        W, H, px = self.W, self.H, self.px
        alpha = [[px[x, y][3] for x in range(W)] for y in range(H)]
        for y in range(H):
            for x in range(W):
                if alpha[y][x] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < W and 0 <= ny < H and alpha[ny][nx] > 0:
                            px[x, y] = P["outline"]
                            break
        if shadow_y is not None:
            for x in range(1, W - 1):
                for dy, a in ((0, 70), (1, 35)):
                    y = shadow_y + dy
                    if y < H and px[x, y][3] == 0:
                        px[x, y] = (0, 0, 0, a)
        out = f"public/assets/buildings/{name}"
        self.img.save(out + ".png")
        self.img.resize((W * 4, H * 4), Image.NEAREST).save(out + "@4x.png")
        print("saved", name)
