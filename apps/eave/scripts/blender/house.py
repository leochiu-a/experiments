"""The house and its pool. One set, three cameras: `--view hero|side|up`, and `--night` for the hero.

blender -b -P house.py -- --view hero --out hero.png [--night] [--scale 0.5] [--samples 64]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *  # noqa: F403

o = args()
view, night = o.get("view", "hero"), bool(o.get("night"))
W, H = {"hero": (1920, 1728), "side": (1920, 1440), "up": (1920, 2112)}[view]
s, stash = reset(W, H, 160, True, exposure=0.45 if not night else 0.55)

lime = plaster()
trav = stone("trav", 1.3, 0.55)
deck = stone("deck", 1.6, 1.6, ("#c3b69f", "#d3c8b2"), "#8a7f6c", 0.6)
steel = M("steel", "#2d2b29", 0.45, Metallic=0.7).m
beam = wood("beam", "#3f2a1a", "#7d5a39", 0)
teak = wood("teak", "#6b4425", "#a97646", 1)
linen = fabric("linen", "#e9e2d2", dark="#d8cfbb")
sheer = leaf_mat("sheer", [(0, "#f3efe6"), (1, "#fffdf6")], 0.5, 0.9)
pane = glass(mirror=0.06)
clay = M("clay", "#b0674a", 0.85)
clay.bump(clay.noise(40), 0.2)
fruit = M("fruit", "#e8861c", 0.45)
fruit.bump(fruit.noise(160, 2), 0.2, 0.002)
soil = M("soil", "#4a4a2c", 1).m
turf = M("turf", rough=1)
turf.color(turf.ramp(turf.noise(1.4, 6), [(0.3, "#4f6b25"), (0.7, "#7b9238")]))
room = glow("room", "#ffb45e", 5.5) if night else M("room", "#5e564b", 0.9).m
P = plants()
MUD = mud()
straw = M("straw", "#c9a75d", 0.8).m
bird = swallow_mats()

# ---- ground, pool
X0, X1, Y0, Y1 = -4.6, 4.6, -3.4, 13.0
B = 1.7
for a in ((-60, X0, -30, 90), (X1, 60, -30, 90), (X0, X1, -30, Y0), (X0, X1, Y1, 90)):
    grid(*a, 2, 2, lambda x, y: 0 * x - 0.12, turf.m, False)
for a in ((X0 - B, X0, Y0 - 9, Y1 + 4.2), (X1, X1 + B, Y0 - 9, Y1 + 13), (X0, X1, Y0 - 9, Y0), (X0, X1, Y1, Y1 + 4.2)):
    box(*a, -0.12, 0.0, deck, 0.015)
tile = pool_tile(emit=0.55 if night else 0)
for a in ((X0, X1, Y0, Y1, -1.5, -1.45), (X0 - 0.05, X0, Y0, Y1, -1.5, -0.02), (X1, X1 + 0.05, Y0, Y1, -1.5, -0.02), (X0, X1, Y0 - 0.05, Y0, -1.5, -0.02), (X0, X1, Y1, Y1 + 0.05, -1.5, -0.02)):
    box(*a, tile)
grid(X0, X1, Y0, Y1, 2, 2, lambda x, y: 0 * x - 0.1, water("water", "#d6f1f6"), False)
lathe([(0, 0.02), (2.5, 0.02), (2.5, 0.06), (2.85, 0.06), (2.85, -0.1)], deck, (-9.6, 11.6, -0.05), 72)
lathe([(0, 0), (2.48, 0)], water("w2", "#7fd0d3"), (-9.6, 11.6, -0.015), 72)


# ---- a house front: arches below, eaves with nests above
def eave(x0, x1, y, z, out=0.75, rot=0.0, at=(0, 0, 0), birds=True):
    """Roof slab on rafters over a wall whose face is y (facing -y), with nests in the corner of wall and roof."""
    c, sn = math.cos(rot), math.sin(rot)

    def go(p):
        return (at[0] + c * p[0] - sn * p[1], at[1] + sn * p[0] + c * p[1], at[2] + p[2])

    def rbox(a, b, cc, d, e, f, m):
        q = box(a, b, cc, d, e, f, m, 0.01, rot)
        q.location = go(((a + b) / 2, (cc + d) / 2, (e + f) / 2))

    rbox(x0 - 0.3, x1 + 0.3, y - out, y + 0.4, z + 0.13, z + 0.24, lime)
    n = int((x1 - x0) / 0.62)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        rbox(x - 0.045, x + 0.045, y - out + 0.05, y + 0.3, z, z + 0.13, beam)
        if birds and i < n and rng.random() < 0.72:
            q = nest(go((x + 0.31, y, z + 0.06)), MUD, 1.7, straw)
            q.rotation_euler = (0, 0, rot)
            if rng.random() < 0.5:
                b = swallow(bird)
                b.location, b.scale = go((x + 0.31 + rng.uniform(-0.05, 0.05), y - 0.11, z + 0.05)), (1.35,) * 3
                b.rotation_euler = (0, 0, rot - math.pi / 2 + rng.uniform(-0.8, 0.8))


def front(x0, x1, y, z1, arches, mat, spring=1.75, width=1.9, rot=0.0, at=(0, 0, 0), depth=0.55, inside=True, door=True):
    """Arcade wall facing -y; behind each arch a glazed recess."""
    pitch = (x1 - x0) / arches
    holes = [(x0 + pitch * (i + 0.5) - width / 2, x0 + pitch * (i + 0.5) + width / 2, 0.0, spring, True) for i in range(arches)]
    c, sn = math.cos(rot), math.sin(rot)
    arch_wall(x0, x1, 0, z1, holes, depth, mat, (at[0] - sn * (y + depth / 2), at[1] + c * (y + depth / 2), at[2]), rot)
    if inside:
        for a, b, *_ in holes:
            window(a - 0.1, b + 0.1, 0.0, spring + width / 2, y + 1.3, steel, pane, sheer, room, rot, at)


# end house, facing the pool
yE = 17.2
front(-9.6, 2.6, yE, 3.3, 4, trav, 1.5, 2.0)
box(-9.6, 2.6, yE + 1.25, yE + 1.3, 0, 0.02, deck)
box(-9.6, -9.3, yE + 0.5, yE + 7, 0, 3.3, trav)
box(2.3, 2.6, yE + 0.5, yE + 7, 0, 3.3, trav)
box(-9.6, 2.6, yE, yE + 7, 3.12, 3.32, trav)
box(-9.6, 2.6, yE + 4, yE + 4.1, 0, 3.1, lime)
# upper floor
front(-2.4, 2.6, yE + 1.6, 3.1, 2, lime, 1.35, 1.3, at=(0, 0, 3.32))
box(-2.4, 2.6, yE + 2.15, yE + 7, 6.2, 6.42, lime)
box(-2.4, -2.1, yE + 2.1, yE + 7, 3.32, 6.4, lime)
box(2.3, 2.6, yE + 2.1, yE + 7, 3.32, 6.4, lime)
eave(-2.4, 2.6, yE + 1.6, 6.3)
box(-0.6, 2.0, yE + 4, yE + 6.6, 6.4, 8.6, lime, 0.02)
arch_wall(-0.6, 2.0, 6.4, 8.7, [(0.2, 1.2, 7.0, 7.6, True)], 0.12, lime, (0, yE + 3.95, 0))
box(0.2, 1.2, yE + 3.99, yE + 4.0, 7.0, 8.2, room if night else steel)
# roof terrace with a pergola
for x in (-9.35, -6.0, -2.65):
    box(x - 0.24, x + 0.24, yE + 0.05, yE + 0.53, 3.32, 6.0, trav, 0.015)
    box(x - 0.24, x + 0.24, yE + 4.2, yE + 4.7, 3.32, 6.0, trav, 0.015)
box(-9.6, -2.4, yE, yE + 0.18, 3.32, 3.72, trav, 0.01)
for x in np.linspace(-9.3, -2.7, 9):
    box(x - 0.05, x + 0.05, yE + 0.1, yE + 4.6, 6.0, 6.16, beam)
for y in (yE + 0.29, yE + 4.45):
    box(-9.7, -2.3, y - 0.07, y + 0.07, 5.86, 6.02, beam)
for y in np.linspace(yE + 0.3, yE + 4.3, 5):
    vine(P, [(-9.5, y, 6.2), (-7, y + 0.2, 6.25), (-4.6, y - 0.2, 6.2), (-2.4, y, 6.25)], 0.36, 230, 0.2, 0.18)
vine(P, [(-9.35, yE - 0.02, 0), (-9.4, yE - 0.05, 3), (-9.3, yE, 6.1)], 0.24, 260, 0.25)
curtain(P, -3.6, -2.0, yE - 0.02, 0, 3.3, 200, 0.25)
curtain(P, 0.6, 2.6, yE - 0.02, 0.0, 3.2, 200, 0.25, gaps=0.35)
curtain(P, -9.5, 2.6, yE - 0.04, 2.7, 3.6, 130, 0.25, gaps=0.5)
# garden wall between the houses
box(2.6, 9.5, yE + 5.6, yE + 6.0, 0, 2.1, trav, 0.01)
curtain(P, 2.8, 9.3, yE + 5.6, 0, 2.3, 170, 0.3, gaps=0.3)

# ---- the long house on the right, stepping up towards the camera
R = -math.pi / 2  # faces -x
xR = 9.4


def right(y0, y1, z, upper, arches, w=1.7):
    """y0..y1 runs along the pool; the front plane is x = xR."""
    front(-y1, -y0, 0, 3.15, arches, trav, 1.45, w, R, (xR, 0, 0.45), 0.5)
    box(xR, xR + 7, y0, y0 + 0.3, 0.45, 3.6, trav)
    box(xR + 0.1, xR + 7, y0, y1, 3.42, 3.6, deck)
    box(xR, xR + 0.16, y0, y1, 3.6, 4.0, trav, 0.01)
    x2, ph = xR + 2.9, 2.5
    front(-y1 + 0.2, -y0 - 0.2, 0, upper, max(1, arches - 1), lime, 1.2, 1.15, R, (x2, 0, 3.6), 0.4)
    box(x2, x2 + 5, y0 + 0.2, y0 + 0.5, 3.6, 3.6 + upper, lime)
    box(x2 + 0.05, x2 + 5, y0 + 0.2, y1 - 0.2, 3.5 + upper, 3.6 + upper, lime)
    eave(-y1 + 0.2, -y0 - 0.2, 0, 3.6 + upper - 0.1, rot=R, at=(x2, 0, 0))
    for y in (y0 + 0.24, y1 - 0.24):
        box(xR, xR + 0.5, y - 0.25, y + 0.25, 3.6, 3.6 + ph, trav, 0.015)
        box(xR + 0.2, x2 + 0.2, y - 0.06, y + 0.06, 3.6 + ph - 0.2, 3.6 + ph, steel)
    zt = 3.6 + ph
    for x in np.linspace(xR + 0.2, x2 - 0.1, 6):
        tube([(x, y0, zt), (x, y1, zt)], 0.014, steel, 6)
        vine(P, [(x, y0 + 0.2, zt), (x + 0.1, (y0 + y1) / 2, zt - 0.08), (x, y1 - 0.2, zt)], 0.32, 240, 0.2, 0.22)
    vine(P, [(xR + 0.1, y0 + 0.1, 0.4), (xR - 0.02, y0 + 0.15, 2), (xR, y0 + 0.2, zt)], 0.26, 300, 0.3)


right(-3.2, 3.6, 0, 4.6, 3)
right(4.0, 10.2, 0, 3.5, 3, 1.6)
right(10.6, 16.4, 0, 4.0, 3, 1.5)
right(16.8, 24.0, 0, 3.0, 3, 1.5)
box(xR + 6, xR + 9, 0, 24, 6, 9.2, lime, 0.02)
# raised beds in front of the long house
box(X1 + B, xR - 1.3, -8, 26, -0.1, 0.42, trav, 0.01)
box(X1 + B + 0.14, xR + 0.1, -8, 26, 0.3, 0.4, soil)
box(xR - 1.4, xR + 0.1, -8, 26, 0.0, 0.44, deck)
for y in np.arange(-5, 25, 0.62):
    x = rng.uniform(X1 + B + 0.35, xR - 1.75)
    k = rng.random()
    if k < 0.42:
        bush(P, (x, y, 0.38), (rng.uniform(0.35, 0.6), rng.uniform(0.35, 0.6), rng.uniform(0.35, 0.75)), "bush" if k < 0.3 else "olive", 260)
    elif k < 0.78:
        q = rng.normal(0, 0.28, (12, 2))
        scatter(np.c_[x + q[:, 0], y + q[:, 1], np.full(12, 0.38)], np.c_[np.zeros((12, 2)), rng.uniform(0, 6, 12)], rng.uniform(0.7, 1.2, 12), P["spike"])
    else:
        scatter([(x, y, 0.4)], [(0, 0, rng.uniform(0, 6))], [rng.uniform(0.7, 1.05)], P["agave"])

# ---- garden on the left
box(-7.0, -6.8, 14.5, 14.7, 0, 0.1, deck)
in_lawn = lambda x, y: (x < X0 - B) & ((x + 9.6) ** 2 + (y - 11.6) ** 2 > 2.9**2)  # noqa: E731
lawn(P, in_lawn, -13.5, X0 - B, -7.5, 3, 1300, 1.0)
lawn(P, in_lawn, -16, X0 - B, 3, 17, 420, 1.5)
lawn(P, lambda x, y: x > 2.7, 2.7, 6.2, 17.2, 22.5, 420, 1.5)
for y in np.arange(-4, 26, 1.05):
    bush(P, (-15.2 + rng.normal(0, 0.4), y, -0.1), (1.1, 0.9, rng.uniform(0.9, 2.2)), rng.choice(["bush", "vine", "olive"]), 120, "bloom" if rng.random() < 0.6 else None)
for y in np.arange(-3, 16, 1.5):
    bush(P, (-13.4 + rng.normal(0, 0.3), y, -0.1), (0.7, 0.7, rng.uniform(0.35, 0.8)), "bush", 230, "bloom" if rng.random() < 0.4 else None)
    if rng.random() < 0.6:
        scatter([(-12.6 + rng.normal(0, 0.3), y + 0.6, 0)], [(0, 0, y)], [rng.uniform(0.8, 1.3)], P["agave"])
palm(P, (-13.4, 9.5, 0), 8.2, (0.5, 0.3), 1.12, 34)
palm(P, (-11.9, 14.6, 0), 5.4, (-0.3, 0.2), 0.95, 30)
palm(P, (7.4, 17.5, 0.3), 6.0, (-0.3, 0.2), 1.0, 30)
palm(P, (6.3, 25.5, 0.2), 5.0, (0.3, 0.1), 0.95, 28)
if view == "hero":
    palm(P, (8.9, -1.2, 0.3), 9.2, (-0.5, -0.4), 1.15, 32)
for x, y, h in ((-10.9, 18.6, 6.6), (-12.4, 21, 5.4), (-14.2, 23, 6.2), (4.2, 23.6, 5.8), (5.3, 27, 6.6), (8.2, 11.4, 3.4)):
    cypress(P, (x, y, 0), h, 0.6)
for x in np.arange(-34, 34, 2.6):
    bush(P, (x, 40 + rng.uniform(-3, 5), -0.5), (2.6, 2.2, rng.uniform(2.6, 4.6)), rng.choice(["bush", "olive", "vine"]), 22)
for x in (3.5, 4.6, 7.6, 8.6):
    bush(P, (x, yE + 5.0, 0), (0.7, 0.6, rng.uniform(0.5, 1.0)), "bush", 220, "bloom")
for x, y, z in ((-2.0, yE + 1.0, 3.32), (xR + 0.7, 3.8, 3.6), (xR + 0.8, 10.4, 3.6)):
    lathe([(0.0, 0), (0.2, 0), (0.3, 0.45), (0.33, 0.5), (0.29, 0.48), (0.0, 0.44)], clay.m, (x, y, z))
    bush(P, (x, y, z + 0.95), 0.55, "olive", 260)
    tube([(x, y, z + 0.4), (x + 0.03, y, z + 1.0)], 0.03, P["mats"]["stem"])

# ---- in the foreground, and swallows everywhere
if view == "hero":
    for x, r in ((-2.35, 0.32), (2.35, -0.32)):
        lounger((x, -6.0, 0), r, linen, teak)
        box(x - 0.34, x + 0.3, -5.42, -5.05, 0.5, 0.6, linen, soft=0.8, rot=r)
    st = M("stoneware", "#8a7763", 0.8)
    st.bump(st.noise(30, 6), 0.4, 0.01)
    lathe([(0, 0), (0.2, 0), (0.3, 0.1), (0.36, 0.22), (0.42, 0.36), (0.46, 0.42), (0.46, 0.46), (0, 0.46)], st.m, (0, -5.95, 0), 64)
    orange_bowl((-0.14, -6.0, 0.46), clay.m, fruit.m, 0.17)
    gl = glass("tumbler", "#f4fbfb", 0.0, 0.03)
    for x, y in ((0.18, -5.85), (0.24, -6.08)):
        lathe([(0, 0.005), (0.034, 0.005), (0.04, 0.13), (0.037, 0.13), (0.031, 0.012), (0, 0.012)], gl, (x, y, 0.46), 32)
        lathe([(0, 0.013), (0.031, 0.013), (0.035, 0.09), (0, 0.09)], M("juice", "#f0a43c", 0.1).m, (x, y, 0.46), 32)
ends = np.array([[xR + 0.1, 10.4, 6.2], [-5.9, yE + 0.2, 5.95]])
u = np.linspace(0, 1, 40)[:, None]
wire = ends[0] * (1 - u) + ends[1] * u - (0, 0, 1.0) * (4 * u * (1 - u))
tube(wire, 0.009, steel, 5)
wp = np.array(wire)
for t in (0.18, 0.21, 0.24, 0.36, 0.385, 0.41, 0.435, 0.52, 0.55, 0.7):
    q = t * (len(wp) - 1)
    i = int(q)
    b = swallow(bird)
    b.location, b.scale = wp[i] * (1 - q + i) + wp[i + 1] * (q - i) + (0, 0, 0.01), (1.9,) * 3
    b.rotation_euler = (0, 0, -math.pi / 2 + rng.uniform(-0.5, 0.5) + (math.pi if rng.random() < 0.3 else 0))
for x, y, z, a, k in () if view == "side" else ((-3.4, 9, 6.6, 0.4, 0.5), (-1.6, 12, 7.6, 2.6, -0.4), (1.4, 7, 3.3, 3.3, 0.6), (3.2, 13, 8.2, 0.2, 0.3), (-6.2, 8, 5.4, 5.6, -0.5), (0.5, 4, 1.1, 2.9, 0.2), (5.8, 14, 9.0, 1.0, 0.4)):
    b = swallow(bird, True)
    b.location, b.scale, b.rotation_euler = (x, y, z), (2.2,) * 3, (k, -0.2, a)

# ---- the open end of the garden, behind the hero camera
if view == "side":
    lawn(P, lambda x, y: y < -5.2, -16, 7, -13, -5.2, 420, 1.5)
    box(-18, 9.4, -14.2, -13.9, -0.1, 0.75, lime, 0.01)
    for x in np.arange(-17, 9, 1.15):
        bush(P, (x, -13.0 + rng.normal(0, 0.3), -0.1), (0.8, 0.7, rng.uniform(0.4, 1.2)), rng.choice(["bush", "olive", "vine"]), 200, "bloom" if rng.random() < 0.5 else None)
    for x, r in ((-2.2, 2.9), (0.4, 3.3)):
        lounger((x, -7.4, 0), r, linen, teak)
    for x, y, h, k in ((3.6, -12.4, 7.6, 1.1), (1.2, -14.8, 5.6, 0.95)):
        palm(P, (x, y, 0), h, (-0.4, 0.3), k, 32)
    for x, h in ((6.4, 5.4), (7.6, 6.6), (-0.6, 4.6)):
        cypress(P, (x, -12.6, 0), h, 0.6)

# ---- light
if night:
    sky("#2c427f", "#9a97bd", 1.0, "#23252f")
    for y in np.linspace(-1.5, 12, 4):
        lamp((X0 + 0.15, y, -0.7), 26, "#8ff0ee", 0.1)
        lamp((X1 - 0.15, y, -0.7), 26, "#8ff0ee", 0.1)
    for x in (-9.0, -6.5, -3.4, -0.4, 2.2):
        lamp((x, yE - 0.5, 0.15), 22, size=0.08)
    for y in (-2.9, 0.2, 3.7, 7, 10.4, 13.5, 16.6, 20):
        lamp((xR - 0.35, y, 0.6), 20, size=0.08)
        lamp((xR + 1.6, y, 4.2), 26, size=0.15)
    for x in (-8, -5.8, -3.6):
        lamp((x, yE + 2.2, 4.3), 34, size=0.15)
    for x in (-8, -5, -2, 1):
        lamp((x, yE + 0.95, 2.3), 26, size=0.1)
    lamp((0, yE + 1.1, 4.6), 26, size=0.1)
    for p in ((-13.2, 8.6, 0.2), (-11.6, 13.8, 0.2), (7.2, 16.8, 0.6), (-10.6, 17.8, 0.2), (4.2, 22.8, 0.2)):
        lamp(p, 45, size=0.1)
    lamp((0.06, -5.7, 0.62), 1.6, size=0.03)
elif view == "side":
    sky("#86a9cf", "#f2dcc0", 0.8)
    sun(-118, 20, 5.4, "#ffbd80", 1.0)
else:
    sky("#4a7fd0", "#d6e4ef", 0.95)
    sun(-128 if view == "hero" else -120, 46, 4.6, "#ffe6c4")

if view == "hero":
    camera((0, -10.7, 1.8), (0, 0, 1.8), 25, shift_y=0.2)
elif view == "side":
    camera((0.6, 13.4, 2.4), (6.6, -2.5, 3.2), 25, shift_y=0.05)
else:
    camera((3.2, -6.6, 1.0), (12.6, 7.6, 6.2), 27, shift_y=0.08)
render(o, "/tmp/house.png")
