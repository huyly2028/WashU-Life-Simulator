# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Chapter House in the WashU Fraternity Row style: brown-orange brick with steep
gables, a tall chimney, gray stone quoin trim down the corners and centre,
stone-framed windows, a curved parapet on the left wing with an arched door,
and lower wings either side. 84x80. No real chapter's letters (blank banner)."""
from common import Canvas, P

P.update({
    "fr_d": (138, 80, 56, 255), "fr_m": (172, 106, 74, 255),
    "fr_l": (190, 124, 88, 255),
    "st_l": (196, 192, 184, 255), "st_m": (160, 156, 150, 255),
    "st_d": (120, 116, 112, 255),
    "rf_l": (110, 82, 70, 255), "rf_m": (86, 62, 54, 255), "rf_d": (62, 44, 40, 255),
})

c = Canvas(84, 80, seed=77)
GROUND = 72


def brick(x0, y0, x1, y1):
    c.texture(x0, y0, x1, y1, "fr_m", "fr_l", "fr_d", pl=0.12, pd=0.05, courses=True)


def stone_trim(x, y0, y1):
    """Vertical band of gray quoins, alternating wide/narrow, centred on x."""
    wide = True
    for y in range(y0, y1 + 1, 3):
        hw = 2 if wide else 1
        for yy in range(y, min(y + 3, y1 + 1)):
            c.rect(x - hw, yy, x + hw, yy, "st_m" if yy == y + 2 else "st_l")
        wide = not wide


def gable(cx, peak, base, half):
    """Steep gable: dark roof edge with stone coping, brick face below."""
    for y in range(peak, base + 1):
        k = (y - peak) * half // (base - peak)
        brick(cx - k, y, cx + k, y)
        c.put(cx - k, y, "st_l"); c.put(cx - k - 1, y, "st_m")
        c.put(cx + k, y, "st_l"); c.put(cx + k + 1, y, "st_m")


def stone_window(x, y, w=7, h=7, lit=True):
    c.rect(x - 1, y - 1, x + w, y + h, "st_l")
    for yy in range(y - 1, y + h + 1, 2):          # wavy quoined surround
        c.put(x - 2, yy, "st_m"); c.put(x + w + 1, yy, "st_m")
    c.rect(x, y, x + w - 1, y + h - 1, "warm" if lit else "glass")
    c.rect(x + w // 2, y, x + w // 2, y + h - 1, "warm_d" if lit else "lime_m")
    c.rect(x, y + h // 2, x + w - 1, y + h // 2, "warm_d" if lit else "lime_m")
    c.rect(x - 1, y + h, x + w, y + h, "st_d")


# --- roofs behind the gables (dark brown slate) -------------------------------
for y in range(18, 34):
    c.rect(8, y, 26, y, "rf_m" if y % 2 else "rf_l")
for y in range(22, 38):
    c.rect(58, y, 80, y, "rf_m" if y % 2 else "rf_l")

# --- right wing: lower, with a small gable dormer ------------------------------
brick(60, 34, 80, GROUND)
c.rect(60, 34, 80, 34, "st_l")
gable(72, 18, 34, 6)
stone_window(69, 25, 5, 6)
for y in (39, 52):
    for x in (62, 73):
        stone_window(x, y, 5, 7, lit=(x + y) % 3 != 0)
stone_trim(60, 34, GROUND)

# --- main central gable --------------------------------------------------------
gable(42, 8, 32, 16)
brick(26, 32, 58, GROUND)
# stone V coping detail under the peak, like the reference
for i in range(6):
    c.put(42 - i, 14 + i, "st_d"); c.put(42 + i, 14 + i, "st_d")
c.rect(36, 20, 48, 21, "rf_d")
stone_trim(42, 22, GROUND)       # centre stone band
stone_trim(58, 28, GROUND)       # right corner of main block
stone_window(47, 26, 6, 9)
stone_window(48, 41, 7, 9)
stone_window(48, 56, 7, 9)

# projecting entry bay with stone frame and stacked windows
c.rect(28, 38, 40, GROUND, "fr_l")
brick(29, 39, 39, GROUND)
c.rect(28, 37, 40, 38, "st_l")
for x in (28, 40):
    for y in range(39, GROUND - 2, 3):
        c.rect(x - 1, y, x, y + 1, "st_l")
        c.put(x - 1, y + 2, "st_m")
stone_window(31, 43, 6, 7)
stone_window(31, 57, 6, 7)

# --- left wing: curved parapet, arched door --------------------------------------
brick(6, 30, 25, GROUND)
# curved stone parapet sweeping down to the door side
for i in range(0, 22):
    y = 30 + i
    x = 6 + int((i / 21) ** 2 * 10)
    for xx in range(4, x):
        c.put(xx, y, "clear")
    c.put(x, y, "st_l"); c.put(x + 1, y, "st_m")
c.rect(4, 52, 25, GROUND, "fr_m")
brick(5, 52, 25, GROUND)
c.rect(14, 30, 25, 30, "st_l")
stone_window(17, 36, 5, 7)
# arched door with stone surround
for y in range(56, GROUND + 1):
    k = y - 56
    inset = 2 if k == 0 else (1 if k == 1 else 0)
    c.rect(8 + inset, y, 17 - inset, y, "st_l")
for y in range(58, GROUND + 1):
    k = y - 58
    inset = 2 if k == 0 else (1 if k == 1 else 0)
    c.rect(10 + inset, y, 15 - inset, y, "wood_d")
c.rect(10, 59, 15, 60, "warm")     # fanlight
c.put(14, 66, "yellow")
# blank vertical banner where a chapter's letters would hang
c.rect(21, 46, 23, 58, "red")
c.rect(21, 46, 23, 46, "red_d")
c.put(22, 59, "red")

# --- tall chimney with a puff of smoke ----------------------------------------
c.texture(18, 4, 23, 30, "fr_m", "fr_l", "fr_d", pl=0.12, pd=0.05, courses=True)
c.rect(17, 3, 24, 4, "st_l")
c.rect(18, 4, 18, 30, "fr_l")
for (dx, dy) in ((0, 0), (1, -1), (2, 0), (1, 1), (0, -2), (2, -2), (1, -3), (-1, -1), (3, -1)):
    c.put(20 + dx, 0 + dy + 2, "white")

# base course
c.rect(4, GROUND, 80, GROUND, "st_d")

c.finish("chapter_house", shadow_y=GROUND + 1)
