# Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
"""Olin Library: modern long block, ground-floor glass under a deep white slab,
vertical limestone fins on the upper floor, inscription panel, and the
octagonal glass cupola with its wide overhanging cap. Bikes out front. 112x72."""
from common import Canvas

c = Canvas(112, 72, seed=44)
X0, X1 = 4, 107

# flat roof seen from above (3/4 view)
c.rect(X0, 15, X1, 21, "metal_l")
for y in (17, 19):
    for x in range(X0 + 1, X1, 6):
        c.put(x, y, "metal_m")
c.rect(X0, 21, X1, 21, "metal_d")

# cupola
c.rect(56, 3, 88, 5, "metal_d")
c.rect(58, 2, 86, 2, "metal_m")
c.rect(56, 5, 88, 5, "outline")
c.rect(61, 6, 83, 16, "glass2")
for x in range(61, 84, 4):
    c.rect(x, 6, x, 16, "metal_l")
c.rect(61, 11, 83, 11, "metal_l")
for x in (63, 67):
    c.put(x, 8, "glass2_hi"); c.put(x + 1, 7, "glass2_hi")
c.rect(60, 16, 84, 16, "metal_d")

# upper floor: limestone fins over glass (left), louvered glass (right)
c.rect(X0, 22, X1, 40, "glass2_d")
for x in range(X0, 76):
    if (x - X0) % 3 != 2:
        for y in range(22, 41):
            c.put(x, y, "lime_l" if (x - X0) % 3 == 0 else "lime_m")
for y in range(22, 41):
    for x in range(76, X1 + 1):
        if y % 3 == 0:
            c.put(x, y, "metal_l")
        elif (x - 76) % 6 == 0:
            c.put(x, y, "metal_m")
        else:
            c.put(x, y, "glass2")
c.rect(X0, 22, X1, 22, "lime_l")
# inscription panel
c.rect(14, 26, 32, 36, "lime_l")
c.rect(14, 36, 32, 36, "lime_d")
for x in range(16, 31, 2):
    c.put(x, 29, "lime_d")
for x in range(17, 30, 2):
    c.put(x, 32, "lime_d")

# deep white slab and its shadow
c.rect(X0 - 2, 41, X1 + 2, 43, "white")
c.rect(X0 - 2, 43, X1 + 2, 43, "white_d")
c.rect(X0, 44, X1, 45, "outline")

# ground floor glass curtain wall with columns
c.rect(X0 + 2, 46, X1 - 2, 63, "glass")
for x in range(X0 + 2, X1 - 1):
    for y in range(46, 64):
        if (x - X0) % 6 == 0 or y in (52, 58):
            c.put(x, y, "metal_m")
        elif (((x - X0) // 6) + (0 if y < 52 else 1 if y < 58 else 2)) % 4 == 0:
            c.put(x, y, "warm_d" if y > 58 else "warm")
for x in (X0 + 2, 26, 50, 74, 98):
    c.rect(x, 46, x + 1, 64, "white")
    c.rect(x + 1, 46, x + 1, 64, "white_d")
# entrance
c.rect(55, 50, 64, 64, "warm")
c.rect(59, 50, 60, 64, "metal_m")
c.rect(54, 49, 65, 49, "metal_d")
c.rect(X0, 64, X1, 65, "lime_d")

# low stone planter with shrubs
c.rect(30, 60, 50, 66, "lime_m")
c.rect(30, 60, 50, 60, "lime_l")
for x in range(31, 50, 3):
    c.rect(x, 57, x + 2, 59, "leaf")
    c.put(x + 1, 57, "leaf_d")


def bike(x, y):
    for (dx, dy) in ((0, 1), (1, 0), (2, 1), (1, 2)):
        c.put(x + dx, y + dy, "outline")
        c.put(x + 5 + dx, y + dy, "outline")
    c.rect(x + 1, y - 1, x + 6, y - 1, "red")
    c.put(x + 2, y - 2, "outline"); c.put(x + 6, y - 2, "outline")


bike(8, 64)
bike(16, 64)
c.rect(7, 63, 24, 63, "metal_d")   # rack rail

c.finish("olin", shadow_y=66)
