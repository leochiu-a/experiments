"""The lodge: a sheepfold grown into a building, on a hill at the end of the day.

blender -b -P lodge.py -- --view film --out <folder> --frames 72 [--from 0 --to 72]
blender -b -P lodge.py -- --view tall|terraces|court|ridge|night|gate|above|meadow --out x.png [--scale .5]
"""
import math
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [here, os.path.join(here, "../../../eave/scripts/blender")]
import numpy as np
from kit import *  # noqa: F403

import flock

o = args()
view = o.get("view", "film")
SIZE = dict(film=(1440, 900), tall=(1000, 1800), terraces=(1920, 1200), court=(1920, 760), ridge=(1920, 1000), night=(1920, 1000), gate=(1920, 1000), above=(1920, 1000), meadow=(1920, 1200), stones=(1100, 1500), pond=(1100, 1500))
CUT = view == "terraces"
NIGHT = view == "night"
s, stash = reset(*SIZE[view], 48, CUT, exposure=1.3 if NIGHT else 0.6)
s.cycles.max_bounces = 5
s.render.use_persistent_data = True
r = np.random.default_rng(3)

# ---------------------------------------------------------------- materials
larch = wood("larch", "#4a3226", "#8a6349", 2, 0.6)
larchx = wood("larchx", "#4a3226", "#7d5a43", 0, 0.6)
rubble = stone("rubble", 0.7, 0.28, ("#6d6468", "#8f8587"), "#3c3539", 0.9, 0.02)
slab = M("slab", "#6a5f5f", 0.8).m
pane = glass(mirror=0.12)
frame = M("frame", "#221b22", 0.5).m
lit = [glow(f"lit{i}", c, k * (1.5 if NIGHT else 1)) for i, (c, k) in enumerate((("#ffae5c", 3.2), ("#ffc27e", 1.6), ("#5a4a46", 0.05), ("#ff9d4d", 2.2)))]
sheer = leaf_mat("sheer", [(0, "#d9cfc6"), (1, "#f4ece2")], 0.5, 0.9)
P = plants(green=[(0.0, "#2f3d1f"), (0.4, "#55652c"), (0.75, "#8a8a45"), (1.0, "#b0a45e")])


def heath(name="heath"):
    """Grass and heather in patches."""
    m = M(name, rough=1)
    big = m.ramp(m.noise(0.09, 5, 0.6), [(0.36, "#626636"), (0.52, "#86804c"), (0.62, "#866a70"), (0.76, "#987a88")])
    fine = m.ramp(m.noise(3.0, 5, 0.7), [(0.3, "#6b6b6b"), (0.7, "#ffffff")])
    m.color(m.mul(big, fine, 0.8))
    m.bump(m.noise(2.2, 6, 0.7), 0.9, 0.35)
    return m.m


HEATH = heath()
grass = M("yard", rough=1)
grass.color(grass.ramp(grass.noise(0.5, 6), [(0.35, "#55642d"), (0.65, "#8a8a48")]))
grass.bump(grass.noise(12, 4), 0.7, 0.06)
path = stone("path", 0.8, 0.8, ("#85787a", "#a29496"), "#5a4f4f", 0.8, 0.02)

# ---------------------------------------------------------------- one bay, seen from the yard side (-y) and the hill side (+y)
RI, N, FLOOR = 21.0, 38, 3.2
BW = 2 * RI * math.tan(math.pi / N)  # width on the yard side
DEPTH = 9.0
WO = BW * (RI + DEPTH) / RI


def side(coll, y, out, w, lamp_mat, seed, base):
    """Everything on one face. out is -1 for the yard and 1 for the hill."""
    q = np.random.default_rng(seed)
    f = lambda a, b, z0, z1, x0, x1, m: box(x0, x1, min(y + out * a, y + out * b), max(y + out * a, y + out * b), z0, z1, m, coll=coll)  # noqa: E731
    h = w / 2
    f(-1.5, -1.4, 0.0, FLOOR, -0.8 * h, 0.8 * h, lamp_mat)
    if base:
        arch_wall(-h - 0.02, h + 0.02, 0, FLOOR, [(-h + 0.45, h - 0.45, 0, 1.25, True)], 0.7, rubble, (0, y - out * 0.35, 0), coll=coll)
        f(-0.75, -0.7, 0, FLOOR, -0.04, 0.04, frame)
        f(-0.76, -0.75, 0, FLOOR, -h, h, pane)
        f(-0.78, -0.7, 1.9, 1.98, -h, h, frame)
        return
    f(0.95, -0.2, -0.22, 0.02, -h - 0.02, h + 0.02, larchx)
    f(-0.3, -0.29, 0.05, FLOOR - 0.2, -h, h, pane)
    for x in (-h + 0.05, -h / 3, h / 3, h - 0.05):
        f(-0.34, -0.26, 0, FLOOR - 0.2, x - 0.04, x + 0.04, frame)
    if q.random() < 0.7:
        c = q.uniform(-0.5, 0.5) * h
        n = 14
        v = [(c - 0.55 + 1.1 * i / n, y - out * (0.55 + 0.07 * (i % 2)), z) for z in (0.05, FLOOR - 0.2) for i in range(n + 1)]
        mesh("cloth", v, [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)], sheer, coll=coll)
    # deep timber fins and a woven screen of battens that covers part of each opening
    for x in (-h, h):
        f(1.0, -0.35, 0, FLOOR, x - 0.09, x + 0.09, larch)
    part = q.uniform(0.25, 0.5)
    left = q.random() < 0.5
    for i in range(int(w * part / 0.15)):
        x = -h + 0.12 + 0.15 * i if left else h - 0.12 - 0.15 * i
        f(0.92, 0.84, 0, FLOOR - 0.2, x - 0.03, x + 0.03, larch)
    f(0.95, 0.88, 0.95, 1.02, -h, h, frame)
    for i in range(int(w / 0.12)):
        f(0.93, 0.915, 0.05, 0.95, -h + 0.12 * i, -h + 0.12 * i + 0.012, frame)


def bay(i, base):
    c = bpy.data.collections.new(f"bay{i}{base}")
    side(c, 0, -1, BW, lit[i % 4], i, base)
    side(c, DEPTH, 1, WO, lit[(i + 1) % 4], i + 20, base)
    v = [(-BW / 2, 0, FLOOR - 0.2), (BW / 2, 0, FLOOR - 0.2), (WO / 2, DEPTH, FLOOR - 0.2), (-WO / 2, DEPTH, FLOOR - 0.2)]
    v += [(x, y, FLOOR) for x, y, _ in v]
    v += [(x, y, 0.0) for x, y, _ in v[:4]] + [(x, y, 0.02) for x, y, _ in v[:4]]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (8, 11, 10, 9), (12, 13, 14, 15)]
    mesh("plates", v, f, slab, coll=c)
    for sx in (-1, 1):  # party walls, boarded: a folded sheet, so the ends of the building catch the light
        v = []
        for i in range(57):
            t = i / 56
            x, y = sx * (BW + (WO - BW) * t) / 2 + sx * 0.07 * (i % 2), 0.3 + (DEPTH - 0.6) * t
            v += [(x, y, 0), (x, y, FLOOR)]
        mesh("party", v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(56)], larch, coll=c)
    return c


ROOMS = [bay(i, False) for i in range(8)]
BASES = [bay(i, True) for i in range(4)]


def put(coll, a, z, rad=RI):
    e = bpy.data.objects.new("i", None)
    e.instance_type, e.instance_collection = "COLLECTION", coll
    e.location, e.rotation_euler = (math.sin(a) * rad, math.cos(a) * rad, z), (0, 0, -a)
    return link(e)


def storeys(k):
    """k: 0 at the gate, once round clockwise to 1. High on the hill side, one storey at the gate."""
    return 1 + 5.2 * math.sin(math.pi * k) ** 0.8 + 1.1 * math.sin(3 * math.pi * k + 0.4)


STEP = 1.9  # each floor stands back from the one below, so every room has a garden
greens = []
GATE = 5
for j in range(N - GATE):
    k = (j + 0.5) / (N - GATE)
    a = math.pi + (GATE / 2 + j + 0.5) * TAU / N
    n = max(1, round(storeys(k)))
    for q in range(n):
        rad = RI + STEP * q
        c = (BASES if q == 0 else ROOMS)[r.integers(0, 4 if q == 0 else 8)]
        e = put(c, a, q * FLOOR, rad)
        g = rad / RI
        e.scale = (g, 1, 1)
        greens.append((a, q + 1, RI + STEP * q, STEP if q + 1 < n else DEPTH))
    # the back of each floor slides out with it, so the hill side steps like a stair too
for a, q, rad, dep in greens:
    z = q * FLOOR
    top = dep > STEP
    m = 90 if top else 26
    t = r.uniform(-0.5, 0.5, m) * TAU / N
    rr = rad + r.uniform(0.0 if top else -0.7, dep if top else -0.25, m)
    pts = np.c_[np.sin(a + t) * rr, np.cos(a + t) * rr, np.full(m, z + 0.02)]
    kind = r.random(m)
    for lo, hi, name, sc in ((0, 0.55, "tuft", (0.7, 1.5)), (0.55, 0.8, "bush", (1.6, 3.4)), (0.8, 1, "spike", (0.8, 1.4))):
        w = (kind >= lo) & (kind < hi)
        if name == "tuft":
            continue
        scatter(pts[w], np.c_[np.zeros((w.sum(), 2)), r.uniform(0, 6, w.sum())], r.uniform(*sc, w.sum()), P[name])
    if top or r.random() < 0.6:
        for _ in range(5 if top else 2):
            t = r.uniform(-0.45, 0.45) * TAU / N
            q_ = rad + (r.uniform(0.6, dep - 0.6) if top else -0.45)
            bush(P, (math.sin(a + t) * q_, math.cos(a + t) * q_, z), (r.uniform(0.5, 0.9), r.uniform(0.4, 0.7), r.uniform(0.35, 0.8)), r.choice(["bush", "olive", "vine"]), 90)
    # grass over the whole roof
    if top:
        v = [(math.sin(a + sx * math.pi / N) * q2, math.cos(a + sx * math.pi / N) * q2, z + 0.12) for sx, q2 in ((-1, rad), (1, rad), (1, rad + dep), (-1, rad + dep))]
        mesh("turf", v, [(0, 3, 2, 1)], grass.m)


# ---------------------------------------------------------------- the hill
def wave(x, y, k, seed):
    q = np.random.default_rng(seed)
    z = 0
    for i in range(6):
        a, p, f = q.uniform(0, TAU), q.uniform(0, TAU), k * 1.9**i
        z = z + np.sin((x * math.cos(a) + y * math.sin(a)) * f + p + 1.3 * np.sin((x * math.sin(a) - y * math.cos(a)) * f * 0.7 + p)) * 0.55**i
    return z


def ground(x, y):
    d = np.sqrt(x * x + y * y)
    z = 0.075 * (y + 10) + 2.2 * wave(x, y, 0.035, 5) + 16 / (1 + np.exp(-(y - 95) / 22)) + 6 / (1 + np.exp(-(np.abs(x) - 75) / 14))
    flat = 1 / (1 + np.exp(-(d - 39) / 4.0))
    return z * flat - 0.05


def far(x, y):
    return -8 + 0.42 * np.clip(y - 150, 0, 900) * (0.55 + 0.45 * wave(x, y, 0.0085, 9) * 0.6) * np.exp(-np.clip(y - 620, 0, 1e4) / 420) + 3 * wave(x, y, 0.03, 4)


if not CUT:
    grid(-190, 190, -120, 170, 260, 200, ground, HEATH)
    grid(-1500, 1500, 150, 1500, 260, 120, far, HEATH)
mesh("yard", [(math.sin(t) * (RI + 1), math.cos(t) * (RI + 1), 0) for t in np.linspace(0, TAU, 80, endpoint=False)], [tuple(range(80))[::-1]], grass.m)
lathe([(8.2, 0.0), (8.2, 0.09), (6.6, 0.09), (6.5, -0.2)], path, (0, 2, 0), 72)
lathe([(6.6, 0.02), (0, 0.02)], water("pond", "#8fa3b8", 0.12, 0.8), (0, 2, 0), 72, smooth=False)
lathe([(6.6, -0.5), (0, -0.7)], M("bed", "#2f2a35", 1).m, (0, 2, 0), 40)
# the way in: flags from the gate to the pond and round the foot of the wall
for y in np.arange(-46 if not CUT else -20, -6, 0.9):
    for x in (-0.95, 0, 0.95):
        z = float(ground(np.array(x), np.array(y))) if y < -RI else 0
        box(x - 0.43, x + 0.43, y, y + 0.8, z - 0.1, z + 0.08, path, 0.02)
lathe([(RI - 0.6, 0.0), (RI - 0.6, 0.06), (RI - 2.6, 0.06), (RI - 2.6, 0)], path, (0, 0, 0), 96)


# ---------------------------------------------------------------- trees
def spruce(coll, h, seed):
    q = np.random.default_rng(seed)
    j = Joiner()
    z = 0.12 * h
    while z < h * 0.985:
        k = z / h
        rad = 0.21 * h * (1 - k) ** 0.85 + 0.06
        n = int(7 + 5 * (1 - k))
        for i in range(n):
            a = i * TAU / n + q.uniform(-0.3, 0.3) + z * 3
            L = rad * q.uniform(0.7, 1.15)
            for u in np.linspace(0.12, 1, 7):
                for sd in (-1, 0, 1):
                    v, f = blade(L * 0.36 * (1.15 - 0.6 * u), 0.055 * h / 10, 0.25, 0.7, 2)
                    j.add(place(v, a + sd * 0.8, -0.25, 0, (math.cos(a) * L * u, math.sin(a) * L * u, z - 0.28 * L * u**1.4)), f)
        z += 0.026 * h
    j.make("spruce", [SPR], coll, smooth=False)
    tube([(0, 0, -1), (0, 0, h)], [0.016 * h, 0.01], P["mats"]["stem"], 6, coll)


SPR = leaf_mat("spr", [(0, "#1a2a1e"), (0.6, "#2c3f26"), (1, "#4a552f")], 0.15, 0.7)
TREES = collection("trees")
for i in range(4):
    c = bpy.data.collections.new(f"t{i}")
    spruce(c, 11.0, i)
    j = [q for q in c.objects]
    # one mesh per tree so that the scatter can pick it
    a, b = j[0], j[1]
    v = np.concatenate([[tuple(p.co) for p in q.data.vertices] for q in (a, b)])
    k = len(a.data.vertices)
    f = [tuple(p.vertices) for p in a.data.polygons] + [tuple(x + k for x in p.vertices) for p in b.data.polygons]
    mesh(f"tree{i}", v, f, [SPR, P["mats"]["stem"]], [0] * len(a.data.polygons) + [1] * len(b.data.polygons), coll=TREES)


def wood_on(n, test, h, lo=0.6, hi=1.35, box_=(-190, 190, -110, 168)):
    x, y = r.uniform(box_[0], box_[1], n), r.uniform(box_[2], box_[3], n)
    w = test(x, y)
    x, y = x[w], y[w]
    scatter(np.c_[x, y, h(x, y) - 0.2], np.c_[r.normal(0, 0.03, (len(x), 2)), r.uniform(0, 6, len(x))], r.uniform(lo, hi, len(x)), TREES)


if not CUT:
    clump = lambda x, y: wave(x, y, 0.05, 77) > -0.1  # noqa: E731
    wood_on(5200, lambda x, y: (x * x + y * y > 47**2) & clump(x, y) & ((y > 22) | (np.abs(x) > 56 - 0.15 * y)), ground)
    wood_on(9000, lambda x, y: wave(x, y, 0.02, 12) > 0.15, far, 1.0, 2.2, (-700, 700, 160, 700))
    if view in ("meadow", "gate"):
        for x, y, k in ((-15, -62, 1.7), (-19, -57, 1.5), (13, -60, 1.8), (22, -55, 1.35), (-30, -50, 1.4)):
            scatter([(x, y, float(ground(np.array(x), np.array(y))))], [(0, 0, x)], [k], TREES)

    # rough grass and heather standing on the hill in front
    n = 26000
    x, y = r.uniform(-60, 60, n), r.uniform(-78, -22, n)
    w = (x * x + y * y > 32**2) & ((np.abs(x) > 1.8) | (y > -20))
    x, y = x[w], y[w]
    pts, rot = np.c_[x, y, ground(x, y) - 0.03], np.c_[np.zeros((len(x), 2)), r.uniform(0, 6, len(x))]
    w = wave(x, y, 0.12, 31) + r.normal(0, 0.5, len(x)) > 0.45
    scatter(pts[~w], rot[~w], r.uniform(3, 6.5, (~w).sum()), P["grass"])
    scatter(pts[w], rot[w], r.uniform(0.5, 1.0, w.sum()), P["spike"])

# ---------------------------------------------------------------- the flock
wool = M("wool", "#d8cdc4", 1).m, M("face", "#4a3f3f", 0.8).m, M("hoof", "#1c1719", 0.6).m
FLOCK = []
for i in range(4):
    c = bpy.data.collections.new(f"sheep{i}")
    before = set(bpy.context.scene.collection.objects)
    a = flock.Sheep(wool, seed=i)
    a.pose(graze=(1, 0.95, 0.05, 1)[i], look=(0, 0.3, 0.5, -0.3)[i])
    for q in set(bpy.context.scene.collection.objects) - before:
        bpy.context.scene.collection.objects.unlink(q)
        c.objects.link(q)
    FLOCK.append(c)


def graze(x, y, k=1.0, kind=None, yaw=None):
    e = bpy.data.objects.new("s", None)
    kind = r.integers(0, 4) if kind is None else kind
    e.instance_type, e.instance_collection = "COLLECTION", FLOCK[kind]
    z = float(ground(np.array(x), np.array(y))) if math.hypot(x, y) > RI else 0.0
    e.location, e.scale, e.rotation_euler = (x, y, z), (k,) * 3, (0, 0, r.uniform(0, 6) if yaw is None else yaw)
    link(e)


for x, y in ((-9, -9), (-11, -7.5), (-7.5, -12), (10, -4), (12, 6), (-12, 8), (-24, -44), (-20, -47), (-27, -48), (20, -46), (25, -42), (16, -50), (-40, -42), (36, -40)):
    graze(x, y, 1.05)
if view in ("meadow", "gate"):
    for x, y in ((-6, -57), (-3.5, -55), (5, -58), (8, -54), (1.5, -52), (-10, -53)):
        graze(x, y, 1.05)

if view == "stones":  # seven of them, and nobody has counted the same number twice
    lichen = M("lichen", rough=1)
    lichen.color(lichen.ramp(lichen.noise(2.4, 8, 0.7), [(0.35, "#5c5358"), (0.55, "#8d8285"), (0.7, "#b3a58e")]))
    lichen.bump(lichen.noise(3, 8, 0.7), 0.8, 0.12)
    for i in range(7):
        a = i * TAU / 7 + 0.3
        x, y = -62 + 6.5 * math.cos(a), -52 + 6.5 * math.sin(a)
        h, w = r.uniform(2.2, 4.4), r.uniform(0.55, 1.0)
        v, f, m = [], [], 14
        for j in range(12):
            t = j / 11
            for q in range(m):
                b = q * TAU / m
                k = w * (1 - 0.35 * t) * (0.9 + 0.12 * math.sin(3 * b + i + 4 * t)) * (1 if j < 11 else 0.55)
                v.append((k * math.cos(b), 0.5 * k * math.sin(b), h * t + 0.18 * math.sin(b + i) * t))
        for j in range(11):
            f += [(j * m + q, j * m + (q + 1) % m, (j + 1) * m + (q + 1) % m, (j + 1) * m + q) for q in range(m)]
        f.append(tuple(range(11 * m, 12 * m)))
        e = mesh("stone", v, f, lichen.m, smooth=True)
        e.location = (x, y, float(ground(np.array(x), np.array(y))) - 0.2)
        e.rotation_euler = (r.normal(0, 0.07), r.normal(0, 0.07), a)
    for x, y in ((-60, -57), (-57.5, -60), (-64, -54)):
        graze(x, y, 1.05)

# ---------------------------------------------------------------- lights along the wall and the path
for j in range(0, N - GATE, 2):
    a = math.pi + (GATE / 2 + j + 0.5) * TAU / N
    lamp((math.sin(a) * (RI - 0.7), math.cos(a) * (RI - 0.7), 0.7), 45 if NIGHT else 26, "#ffb066", 0.12)
for y in (-40, -34, -28, -22, -16):
    for x in (-1.9, 1.9):
        z = float(ground(np.array(x), np.array(y))) if y < -RI else 0
        tube([(x, y, z), (x, y, z + 0.7)], 0.05, frame)
        lathe([(0, 0), (0.09, 0), (0.09, 0.16), (0, 0.16)], glow("lantern", "#ffc37a", 14), (x, y, z + 0.7), 12)
        if not CUT:
            lamp((x, y, z + 1.1), 14, "#ffb066", 0.08)

# ---------------------------------------------------------------- sky, haze
SUN_AZ, SUN_EL = 42, 7
sa, se = math.radians(SUN_AZ), math.radians(SUN_EL)
SUN_DIR = (math.sin(sa) * math.cos(se), math.cos(sa) * math.cos(se), math.sin(se))


def dusk(strength):
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    co = n.new("ShaderNodeTexCoord").outputs["Generated"]
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(co, sep.inputs[0])

    def ramp(src, stops):
        x = n.new("ShaderNodeValToRGB")
        e = x.color_ramp.elements
        e[0].position, e[0].color = stops[0][0], rgb(stops[0][1])
        e[1].position, e[1].color = stops[-1][0], rgb(stops[-1][1])
        for p, c in stops[1:-1]:
            e.new(p).color = rgb(c)
        l.new(src, x.inputs[0])
        return x.outputs[0]

    stops = [(0.0, "#6b5668"), (0.02, "#e9b9a6"), (0.1, "#dba9ab"), (0.28, "#a88fae"), (0.7, "#5f5f8c")] if not NIGHT else [(0.0, "#2a2340"), (0.04, "#6a4f74"), (0.16, "#40386a"), (0.6, "#161633")]
    base = ramp(sep.outputs[2], stops)
    # streaked cloud: noise stretched along the horizon
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.1, 1.1, 6.5)
    l.new(co, mp.inputs[0])
    tn = n.new("ShaderNodeTexNoise")
    tn.inputs["Scale"].default_value, tn.inputs["Detail"].default_value, tn.inputs["Roughness"].default_value = 2.1, 9, 0.62
    l.new(mp.outputs[0], tn.inputs["Vector"])
    c = ramp(tn.outputs[0], [(0.47, "#000000"), (0.72, "#ffffff")])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    l.new(c, mix.inputs[0])
    l.new(base, mix.inputs[6])
    mix.inputs[7].default_value = rgb("#f6cdb6" if not NIGHT else "#5a4a70")
    # glow round the sun
    dot = n.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = SUN_DIR
    l.new(co, dot.inputs[0])
    g = ramp(dot.outputs["Value"], [(0.72, "#000000"), (0.95, "#7a4326"), (0.996, "#ffb877"), (1.0, "#fff1d8")])
    add = n.new("ShaderNodeMix")
    add.data_type, add.blend_type = "RGBA", "ADD"
    add.inputs[0].default_value = 0.0 if NIGHT else 1.0
    l.new(mix.outputs[2], add.inputs[6])
    l.new(g, add.inputs[7])
    b = n["Background"]
    l.new(add.outputs[2], b.inputs[0])
    b.inputs[1].default_value = strength
    bpy.context.scene.world = w


def haze(color, near, length, most=0.9):
    """Distance eats every material: cheaper than a volume and it never flickers."""
    for m in bpy.data.materials:
        if not m.use_nodes:
            continue
        n, l = m.node_tree.nodes, m.node_tree.links
        out = n.get("Material Output")
        if not out or not out.inputs[0].links:
            continue
        src = out.inputs[0].links[0].from_socket
        cd, g = n.new("ShaderNodeCameraData"), n.new("ShaderNodeNewGeometry")
        mr = n.new("ShaderNodeMapRange")
        mr.interpolation_type = "SMOOTHSTEP"
        mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[4].default_value = near, near + length, most
        em, mx = n.new("ShaderNodeEmission"), n.new("ShaderNodeMixShader")
        em.inputs[0].default_value = rgb(color)
        em.inputs[1].default_value = 0.85 if not NIGHT else 0.5
        l.new(cd.outputs["View Distance"], mr.inputs[0])
        l.new(mr.outputs[0], mx.inputs[0])
        l.new(src, mx.inputs[1])
        l.new(em.outputs[0], mx.inputs[2])
        l.new(mx.outputs[0], out.inputs[0])


if CUT:
    sky("#9fb0cf", "#e6dcdc", 0.75, "#6b6460")
    sun(-60, 38, 3.0, "#ffe2c4", 2)
else:
    dusk(0.85 if not NIGHT else 0.7)
    if NIGHT:
        sun(-40, 40, 0.35, "#8c9be0", 2)
    else:
        sun(SUN_AZ, SUN_EL + 5, 5.0, "#ffa566", 1.2)
        sun(-115, 30, 1.0, "#e6c6d2", 30)
    haze("#d3a3ab" if not NIGHT else "#4a3f66", 62, 560)

# ---------------------------------------------------------------- cameras
smooth = lambda t: t * t * (3 - 2 * t)  # noqa: E731
if view == "film":
    n = int(o.get("frames", 72))
    s.render.resolution_percentage = int(float(o.get("scale", 1)) * 100)
    s.cycles.samples = int(o.get("samples", 24))
    cam = camera((0, -70, 9), (0, 0, 9), 28)
    from mathutils import Vector

    os.makedirs(o["out"], exist_ok=True)
    for i in range(int(o.get("from", 0)), int(o.get("to", n)), int(o.get("every", 1))):
        t = i / (n - 1)
        e = 0.35 * t + 0.65 * smooth(t)
        a = -0.2 + 0.32 * e  # it drifts round as it climbs
        d = 77 - 9 * e
        loc = Vector((math.sin(a) * d, -math.cos(a) * d, 7.5 + 39 * e))
        aim = Vector((0, 0, 12.5 - 9.5 * e))
        cam.location, cam.rotation_euler = loc, (aim - loc).to_track_quat("-Z", "Y").to_euler()
        s.render.filepath = f"{o['out']}/{i:03d}.png"
        bpy.ops.render.render(write_still=True)
else:
    dict(
        tall=lambda: camera((-12, -66, 13), (0, 0, 13.5), 23),
        terraces=lambda: camera((0, -15, 7.0), (0, 20, 8.2), 19),
        court=lambda: camera((-6, -17.5, 1.9), (2.5, 14, 4.4), 20),
        ridge=lambda: camera((-86, 62, 34), (4, -4, 2), 30),
        night=lambda: camera((26, -58, 19), (-2, 2, 6), 27),
        gate=lambda: camera((6, -66, 3.4), (-1, 0, 8.5), 30),
        above=lambda: camera((8, -34, 62), (0, 5, 2), 28),
        stones=lambda: camera((-49, -73, 5.0), (-64, -46, 3.4), 30),
        pond=lambda: camera((5.5, -9.5, 1.5), (-2, 14, 3.6), 24),
        meadow=lambda: camera((-3, -72, 3.0), (-1, 0, 11.5), 24),
    )[view]()
    render(o, "/tmp/lodge.png")
