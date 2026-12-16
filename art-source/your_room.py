# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Your Room (South 40 residence hall): pale stucco and taupe blocks with green
shutters, yellow and striped awnings, black balconies, and the orange tower with
the dark diamond lattice and arched limestone base. 96x84."""
from common import Canvas

c = Canvas(96, 84, seed=33)
BASE = (58, 75)

# --- left block: pale stucco with a limestone bay column ---------------------
c.texture(2, 20, 30, 57, "tau_l", "lime_l", "tau_m", pl=0.1, pd=0.06)
c.rect(2, 17, 30, 19, "lime_l"); c.rect(2, 19, 30, 19, "lime_d")
c.rect(1, 16, 31, 16, "lime_m")
c.rect(11, 22, 21, 57, "lime_l")
c.rect(21, 22, 21, 57, "lime_d")
for y in (25, 36, 47):
    c.rect(12, y, 20, y + 6, "glass")
    for xx in (14, 18):
        c.rect(xx, y, xx, y + 6, "lime_m")
    c.put(13, y + 1, "glass_hi")
    c.rect(11, y + 8, 21, y + 8, "lime_m")
for y in (24, 35, 46):
    c.window(4, y, 5, 7, frame="white", lit=y == 35)
    c.rect(3, y, 3, y + 6, "green"); c.rect(9, y, 9, y + 6, "green")
    c.window(24, y, 5, 7, frame="white")
    c.rect(23, y, 23, y + 6, "green"); c.rect(29, y, 29, y + 6, "green")
# red-and-green banner hanging off the bay
# (banner removed: it crowded the shutters at this size)

# --- middle block: taupe with shutters, yellow awnings, balconies ----------
c.texture(31, 24, 58, 57, "tau_m", "tau_l", "tau_d", pl=0.1, pd=0.06)
c.rect(31, 21, 58, 23, "lime_l"); c.rect(31, 23, 58, 23, "lime_d")
c.rect(30, 20, 59, 20, "lime_m")
for i, x in enumerate((34, 44, 52)):
    for j, y in enumerate((28, 39, 49)):
        if x == 44 and j < 2:
            # French door with yellow awning and black balcony
            c.rect(x - 1, y - 2, x + 5, y - 1, "yellow")
            c.rect(x - 1, y - 1, x + 5, y - 1, "yellow_d")
            c.window(x, y, 5, 7, frame="white", lit=True)
            c.rect(x - 1, y + 4, x + 5, y + 4, "outline")
            for xx in range(x - 1, x + 6, 2):
                c.rect(xx, y + 5, xx, y + 6, "outline")
            continue
        c.window(x, y, 5, 6, frame="white", lit=(i + j) % 3 == 0)
        c.rect(x - 1, y, x - 1, y + 5, "green")
        c.rect(x + 5, y, x + 5, y + 5, "green")

# --- diamond-lattice tower ---------------------------------------------------
TX0, TX1 = 59, 80
c.texture(TX0, 10, TX1, 57, "brick_m", "brick_l", "brick_d", pl=0.1, pd=0.05)
for y in range(10, 44):
    for x in range(TX0, TX1 + 1):
        if (x - TX0 + y) % 8 == 0 or (x - TX0 - y) % 8 == 0:
            c.put(x, y, "bronze_m")
# cornice cap
c.rect(TX0 - 2, 6, TX1 + 2, 9, "lime_l")
c.rect(TX0 - 2, 9, TX1 + 2, 9, "lime_d")
c.rect(TX0 + 1, 3, TX1 - 1, 5, "lime_m")
c.rect(TX0 + 1, 3, TX1 - 1, 3, "lime_l")
c.rect(TX0, 43, TX1, 45, "lime_l"); c.rect(TX0, 45, TX1, 45, "lime_d")
c.window(66, 18, 7, 8, frame="lime_l", transom=True)
# tall bay window running down the lower tower
c.rect(64, 46, 75, 57, "lime_l")
for y in (47, 52):
    c.rect(65, y, 74, y + 3, "glass")
    for xx in (67, 70, 72):
        c.rect(xx, y, xx, y + 3, "lime_m")
    c.put(66, y, "glass_hi")

# --- right edge: orange brick with steep dark roof --------------------------
c.rect(81, 12, 93, 22, "roof_m")
for y in range(12, 23):
    for x in range(81, 94):
        if (x + y) % 4 == 0:
            c.put(x, y, "roof_d")
c.rect(81, 12, 93, 12, "roof_l")
c.texture(81, 23, 93, 57, "brick_m", "brick_l", "brick_d", pl=0.1, pd=0.05, courses=True)
c.rect(81, 23, 93, 23, "lime_l")
for y in (27, 37, 47):
    c.window(84, y, 7, 7, frame="lime_l", lit=y == 37, transom=True)

# --- limestone ground floor with arches and striped awnings ------------------
c.rect(2, BASE[0], 93, BASE[1], "lime_l")
c.rect(2, BASE[0], 93, BASE[0], "lime_m")
c.rect(2, BASE[1], 93, BASE[1], "lime_d")


def round_arch(x0, x1, y0, y1, fill):
    for y in range(y0, y1 + 1):
        k = y - y0
        inset = 2 if k == 0 else (1 if k == 1 else 0)
        c.rect(x0 + inset, y, x1 - inset, y, fill)


# entry arch (warm, lit) and tower arcade
round_arch(6, 17, 61, 75, "warm")
c.rect(11, 66, 12, 75, "warm_d")
for ax in (61, 71):
    round_arch(ax, ax + 7, 62, 75, "warm")
    c.rect(ax + 3, 68, ax + 4, 75, "warm_d")
# shop windows with striped awnings
for x0, col in ((24, "red"), (35, "green"), (46, "green"), (83, "green")):
    c.window(x0 + 1, 64, 7, 9, frame="lime_l", lit=True)
    for xx in range(x0, x0 + 9):
        c.rect(xx, 61, xx, 62, col if (xx - x0) % 2 == 0 else "white")
    c.rect(x0, 63, x0 + 8, 63, "red_d" if col == "red" else "green_d")
# lantern posts
for lx in (21, 57):
    c.rect(lx, 64, lx, 75, "outline")
    c.rect(lx - 1, 62, lx + 1, 63, "warm")

c.finish("your_room", shadow_y=76)
