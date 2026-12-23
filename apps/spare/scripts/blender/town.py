"""The town of the last act, seen from above: blocks, a river, a beach, and nine places to spend an
hour. Writes the picture, and where each place landed in it.
blender -b -P scripts/blender/town.py -- out.png places.json"""
import json
import math
import os
import sys

sys.path.append(os.path.dirname(__file__))
import bpy_extras
from common import *
from mathutils import Vector

W, H = 3600, 2250
s = reset(W, H, 90)
world("#a9c6ee", 0.85)
sun((math.radians(47), math.radians(12), math.radians(28)), 4.6, 0.012, "#ffe2b4")
BOX = box()


def m(c, rough=0.75, **k):
    key = (c, rough, tuple(k.items()))
    if key not in m.made:
        m.made[key] = material(c, c, rough, **k)
    return m.made[key]


m.made = {}


def put(mesh, mat, x, y, z=0, sx=1, sy=1, sz=1, r=0, smooth=False):
    me = mesh.copy()
    me.materials.clear()
    me.materials.append(mat)
    return add(me, None, (x, y, z), (0, 0, r), (sx, sy, sz), smooth)


def glazed(wall, glass, floors, bays, name, lit=0.0):
    """A facade drawn by the shader: a grid of windows on the four sides, plain on top."""
    mt = material(name, wall, 0.6)
    n, l = mt.node_tree.nodes, mt.node_tree.links
    b = n["Principled BSDF"]
    co, geo, sep, sepn = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeSeparateXYZ")
    l.new(co.outputs["Object"], sep.inputs[0])
    l.new(co.outputs["Normal"], sepn.inputs[0])

    def op(kind, a, bb=None):
        x = n.new("ShaderNodeMath")
        x.operation = kind
        for i, v in enumerate((a, bb)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                x.inputs[i].default_value = v
            else:
                l.new(v, x.inputs[i])
        return x.outputs[0]

    ax = op("ABSOLUTE", sepn.outputs[0])
    along = op("ADD", op("MULTIPLY", sep.outputs[1], op("GREATER_THAN", ax, 0.5)), op("MULTIPLY", sep.outputs[0], op("LESS_THAN", ax, 0.5)))
    u = op("FRACT", op("MULTIPLY", op("ADD", along, 0.5), bays))
    v = op("FRACT", op("MULTIPLY", sep.outputs[2], floors))
    win = op("MULTIPLY", op("MULTIPLY", op("GREATER_THAN", u, 0.16), op("LESS_THAN", u, 0.84)), op("MULTIPLY", op("GREATER_THAN", v, 0.28), op("LESS_THAN", v, 0.82)))
    win = op("MULTIPLY", win, op("LESS_THAN", op("ABSOLUTE", sepn.outputs[2]), 0.5))
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    l.new(win, mix.inputs["Factor"])
    mix.inputs["A"].default_value, mix.inputs["B"].default_value = rgb(wall), rgb(glass)
    l.new(mix.outputs["Result"], b.inputs["Base Color"])
    l.new(op("SUBTRACT", 0.75, op("MULTIPLY", win, 0.65)), b.inputs["Roughness"])
    if lit:
        cell = n.new("ShaderNodeTexWhiteNoise")
        comb = n.new("ShaderNodeCombineXYZ")
        l.new(op("FLOOR", op("MULTIPLY", along, bays)), comb.inputs[0])
        l.new(op("FLOOR", op("MULTIPLY", sep.outputs[2], floors)), comb.inputs[1])
        l.new(comb.outputs[0], cell.inputs[0])
        b.inputs["Emission Color"].default_value = rgb("#ffcf80")
        l.new(op("MULTIPLY", op("MULTIPLY", win, op("GREATER_THAN", cell.outputs[0], 1 - lit)), 1.1), b.inputs["Emission Strength"])
    return mt


FACADES = [
    glazed(a, b, f, w, f"fac{i}", 0.12)
    for i, (a, b, f, w) in enumerate(
        [
            ("#c9c4bb", "#33475c", 12, 7), ("#a9a7a3", "#27384a", 16, 9), ("#d8cdbb", "#4a5a66", 8, 6),
            ("#8d7a6b", "#2c3640", 9, 7), ("#b06a4c", "#2f3a42", 7, 6), ("#6f8494", "#1d2c3c", 18, 10),
            ("#e4dfd4", "#5b7183", 6, 8), ("#5d6b75", "#a9c4d2", 14, 5), ("#c2996c", "#3b444a", 6, 7),
        ]
    )
]

# --- the lie of the land: streets on a grid, a river, a coast
CELL = 6.0
ROAD = 1.25
N = 13


def river(x):
    return 13.5 + 3.4 * math.sin(x * 0.085 + 0.4) + 1.2 * math.sin(x * 0.21)


def coast(y):
    return 34 + 3.2 * math.sin(y * 0.09) + 1.2 * math.sin(y * 0.23 + 1)


def strip(name, f, half, z, mat, along="x", a=-90, b=90):
    v, q = [], []
    for i in range(160):
        t = a + (b - a) * i / 159
        c = f(t)
        for o in (-half, half):
            v.append((t, c + o, z) if along == "x" else (c + o, t, z))
    for i in range(159):
        q.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
    add(mesh_np(name, v, q), mat)


asphalt = m("#4b4d50", 0.9)
put(BOX, asphalt, 0, 0, -1.0, 260, 260, 1.0)
sea = m("#2f6d92", 0.12)
strip("river-bank", river, 2.5, 0.035, m("#b8b0a0", 0.9))
strip("river", river, 2.05, 0.05, sea, a=-90, b=60)
strip("sand", lambda y: coast(y) + 1.2, 3.0, 0.06, m("#e3cc9a", 1.0), along="y")
strip("foam", lambda y: coast(y) + 4.0 + 0.25 * math.sin(y * 1.3), 0.5, 0.07, m("#e9f3f2", 0.6), along="y")
strip("sea", lambda y: coast(y) + 44, 39.9, 0.08, sea, along="y")
strip("shallow", lambda y: coast(y) + 5.6, 1.6, 0.085, m("#5aa7b4", 0.15), along="y")

# --- trees, by the thousand
BALL = lathe("crown", [(0.01, 0), (0.7, 0.22), (1, 0.75), (0.86, 1.3), (0.45, 1.72), (0.01, 1.85)], 9)
greens = [m(c, 0.95) for c in ("#4f7a35", "#3f6a2e", "#6b8d3f", "#7f9a48", "#55803f")]
trees = []


def tree(x, y, size=None):
    if abs(y - river(x)) < 2.3 or x > coast(y) - 1.6:
        return
    k = size or 0.26 + 0.2 * rng.random()
    trees.append((x, y, k))


places = {}


def place(key, x, y, z=0.0):
    places[key] = (x, y, z)


def lawn(x, y, w=CELL - ROAD, d=None, c="#7d9a4d"):
    d = d or w
    put(BOX, m("#c9c2b4", 0.9), x, y, 0, w, d, 0.1)
    put(BOX, m(c, 1.0), x, y, 0.1, w - 0.35, d - 0.35, 0.05)


def ring_of_trees(x, y, r, n, size=None):
    for i in range(n):
        a = 2 * math.pi * i / n
        tree(x + math.cos(a) * r, y + math.sin(a) * r, size)


def at(i, j):
    return (i * CELL, j * CELL)


taken = set()


def claim(i, j, w=1, d=1):
    for a in range(w):
        for b in range(d):
            taken.add((i + a, j + b))
    return ((i + (w - 1) / 2) * CELL, (j + (d - 1) / 2) * CELL)


CREAM, WHITE = m("#eee6d6", 0.6), m("#f4f2ec", 0.45)

# The hall in the middle: folded shells round a glass drum, a round lawn, a moat of reflecting pools.
x, y = claim(-1, -1, 3, 3)
put(lathe("disc", [(0.01, 0.16), (1, 0.16), (1, 0)], 96), m("#d7d0c1", 0.85), x, y, 0, 8.6, 8.6, 1)
put(lathe("disc2", [(0.01, 0.2), (1, 0.2), (1, 0)], 96), m("#86a657", 1.0), x, y, 0, 6.9, 6.9, 1)
for k in range(8):
    a = math.pi / 8 + k * math.pi / 4
    put(BOX, m("#cfc8b8", 0.9), x + math.cos(a) * 6.1, y + math.sin(a) * 6.1, 0.13, 2.4, 0.5, 0.1, a)
    put(lathe("pool", [(0.01, 0.23), (1, 0.23), (1, 0.0)], 32), m("#78bcc4", 0.08), x + math.cos(a + 0.39) * 5.5, y + math.sin(a + 0.39) * 5.5, 0, 0.95, 0.95, 1)
put(lathe("drum", [(3.4, 0.2), (3.4, 1.3), (3.0, 1.5), (0.01, 1.7)], 64), m("#9fd3cf", 0.1), x, y, 0)
for k in range(9):
    a = 2 * math.pi * k / 9
    v, f = [], []
    for i in range(13):
        t = i / 12
        rad = 4.3 * (1 - t) + 0.25 * t
        top = 0.2 + 3.5 * math.sin(t * math.pi / 2) ** 0.85
        for j in range(9):
            w = j / 8 * 2 - 1
            wide = 0.43 * (1 - t * 0.35)
            swirl = a + t * 0.75
            v.append((x + math.cos(swirl + w * wide) * rad, y + math.sin(swirl + w * wide) * rad, top * (1 - 0.13 * w * w) + 0.34 * (1 - w * w)))
    for i in range(12):
        for j in range(8):
            f.append((i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1))
    o = add(mesh_np("shell", v, f), WHITE, smooth=True)
    mod = o.modifiers.new("t", "SOLIDIFY")
    mod.thickness = 0.12
ring_of_trees(x, y, 7.7, 46, 0.34)
place("hall", x, y, 2)

# The lido.
x, y = claim(3, 0, 2, 1)
lawn(x, y, 2 * CELL - ROAD, CELL - ROAD, "#d9cfba")
put(BOX, WHITE, x, y, 0.12, 8.4, 3.4, 0.1)
put(BOX, m("#49b7c6", 0.06), x, y, 0.19, 7.9, 2.9, 0.05)
for k in range(5):
    put(BOX, m("#e8f6f4", 0.3), x, y - 1.2 + k * 0.6, 0.235, 7.7, 0.05, 0.02)
for k in range(12):
    c = m(["#d8553a", "#f0ece2", "#e8b440"][k % 3], 0.9)
    put(lathe("umb", [(0.01, 0.75), (0.42, 0.52)], 10), c, x - 4.8 + k * 0.87, y + 2.05, 0)
    put(BOX, WHITE, x - 4.8 + k * 0.87, y + 2.2, 0.12, 0.22, 0.55, 0.12)
place("lido", x, y, 0.4)

# The late library: a stack of books.
x, y = claim(-4, 0)
lawn(x, y)
z = 0.15
for k, (c, t, r) in enumerate([("#8f2f2a", 1.0, 0.06), ("#d9a83c", 0.75, -0.14), ("#2f5a55", 1.15, 0.1), ("#e6ddca", 0.65, -0.05), ("#31466b", 0.95, 0.2)]):
    w, d = 3.7 - k * 0.22, 2.8 - k * 0.16
    put(BOX, m(c, 0.5), x, y, z, w, d, 0.09, r)
    put(BOX, m("#efe7d3", 0.95), x + 0.08, y, z + 0.09, w - 0.3, d - 0.22, t - 0.18, r)
    put(BOX, m(c, 0.5), x, y, z + t - 0.09, w, d, 0.09, r)
    put(BOX, m(c, 0.5), x - math.cos(r) * (w / 2 - 0.05), y - math.sin(r) * (w / 2 - 0.05), z, 0.12, d, t, r)
    z += t
place("library", x, y, 3)

# The teapot.
x, y = claim(1, -4)
lawn(x, y)
pot = m("#d9603b", 0.22)
put(lathe("pot", [(0.9, 0.15), (1.5, 0.5), (1.85, 1.2), (1.75, 1.95), (1.2, 2.5), (0.85, 2.62), (0.9, 2.72), (0.5, 2.98), (0.12, 3.08), (0.24, 3.24), (0.2, 3.42), (0.01, 3.5)], 48), pot, x, y, 0, 0.95, 0.95, 0.95, smooth=True)
add(tube("spout", [(x + 1.4, y - 0.1, 0.95), (x + 2.1, y - 0.12, 1.25), (x + 2.35, y - 0.12, 1.85), (x + 2.75, y - 0.12, 2.3)], [0.42, 0.3, 0.22, 0.17], 14), pot, smooth=True)
add(tube("handle", [(x - 1.3 - 0.95 * math.sin(a), y, 1.4 + 0.85 * math.cos(a)) for a in np.linspace(0.1, 3.0, 12)], [0.14] * 12, 10), pot, smooth=True)
for k in range(9):
    a = -2.4 + k * 0.3
    put(BOX, m("#ffd98c", 0.4, emit=1.6), x + math.cos(a) * 1.7, y + math.sin(a) * 1.7, 0.95, 0.12, 0.22, 0.45, a)
place("teahouse", x, y, 2.4)

# The armchair.
x, y = claim(-3, -3)
lawn(x, y)
felt, seam = m("#3d6b5a", 1.0), m("#4f8370", 1.0)
put(BOX, felt, x, y, 0.35, 3.1, 2.9, 0.75)
put(BOX, seam, x + 0.05, y - 0.2, 1.1, 1.95, 2.3, 0.42)
put(BOX, felt, x, y + 1.25, 1.0, 3.1, 0.75, 2.3)
for q in (-1, 1):
    put(BOX, felt, x + q * 1.3, y - 0.1, 0.9, 0.62, 2.7, 0.95)
    put(BOX, m("#6e4b2e", 0.5), x + q * 1.3, y - 1.3, 0.1, 0.25, 0.25, 0.4)
put(BOX, m("#e2a93f", 0.9), x + 0.3, y + 0.62, 1.5, 1.1, 0.35, 0.95, 0.1)
place("armchair", x, y, 1.6)

# The record: a turntable for a roof.
x, y = claim(2, 1)
put(BOX, m("#9a6b45", 0.5), x, y, 0, 4.6, 4.6, 1.5)
put(BOX, m("#e8e1d2", 0.4), x, y, 1.5, 4.4, 4.4, 0.08)
put(lathe("vinyl", [(0.01, 0.1), (1, 0.1), (1, 0)], 64), m("#17181a", 0.22), x - 0.35, y, 1.6, 1.85, 1.85, 1)
for k in range(5):
    put(lathe("groove", [(0.985, 0.105), (1, 0.105)], 64), m("#45484c", 0.3), x - 0.35, y, 1.6, 0.8 + k * 0.22, 0.8 + k * 0.22, 1)
put(lathe("label", [(0.01, 0.13), (1, 0.13), (1, 0)], 40), m("#d8462f", 0.6), x - 0.35, y, 1.6, 0.6, 0.6, 1)
add(tube("arm", [(x + 1.85, y + 1.8, 2.0), (x + 1.8, y - 0.3, 2.0), (x + 0.95, y - 1.1, 1.85)], [0.09, 0.07, 0.08], 8), m("#d5d8da", 0.2, metal=1.0), smooth=True)
place("listening", x, y, 1.9)

# The observatory.
x, y = claim(-3, 3)
lawn(x, y, c="#6f8f4a")
put(lathe("base", [(1.9, 0.1), (1.9, 1.3), (2.05, 1.3), (2.05, 1.45), (0.01, 1.45)], 48), CREAM, x, y, 0)
put(lathe("dome", [(1.75 * math.cos(t), 1.45 + 1.75 * math.sin(t)) for t in np.linspace(0, 1.55, 14)], 48), m("#7fa79a", 0.25, metal=0.7), x, y, 0, smooth=True)
put(BOX, m("#1b2530", 0.5), x + 0.55, y - 0.95, 1.8, 0.42, 1.0, 1.35, 0.5)
add(tube("scope", [(x + 0.3, y - 0.5, 2.3), (x + 1.15, y - 1.9, 3.5)], [0.25, 0.3], 14), m("#e9e6df", 0.3))
ring_of_trees(x, y, 2.3, 9, 0.3)
place("observatory", x, y, 2.6)

# The slow wheel, by the sea.
x, y = claim(4, 4)
lawn(x, y, c="#c9b98d")
steel = m("#f1eee6", 0.3)
for d in (-0.35, 0.35):
    add(tube("rim", [(x + 2.5 * math.cos(a), y + d, 3.1 + 2.5 * math.sin(a)) for a in np.linspace(0, 6.284, 49)], [0.05] * 49, 6), steel)
    for a in (0.62, -0.62):
        add(tube("leg", [(x + math.sin(a) * 2.7, y + d * 2.2, 0.1), (x, y + d, 3.1)], [0.09, 0.07], 8), steel)
for k in range(12):
    a = k * math.pi / 6
    add(tube("spoke", [(x, y, 3.1), (x + 2.5 * math.cos(a), y, 3.1 + 2.5 * math.sin(a))], [0.03, 0.03], 5), steel)
    put(lathe("cab", [(0.01, 0), (0.26, 0.05), (0.3, 0.32), (0.2, 0.52), (0.01, 0.56)], 12), m(["#d8553a", "#e8b440", "#3d7a8c"][k % 3], 0.4), x + 2.5 * math.cos(a), y, 2.65 + 2.5 * math.sin(a))
place("wheel", x, y, 3.4)

# The stopped clock.
x, y = claim(-1, 4)
lawn(x, y)
put(BOX, m("#b98d62", 0.8), x, y, 0.1, 1.7, 1.7, 5.2)
put(BOX, CREAM, x, y, 5.3, 2.0, 2.0, 0.25)
put(BOX, CREAM, x, y, 5.5, 1.75, 1.75, 1.75)
put(lathe("spire", [(1.35, 7.2), (0.01, 9.2)], 4), m("#3f5f63", 0.5), x, y, 0, r=math.pi / 4)
for r, (dx, dy) in ((0, (0, -0.9)), (math.pi / 2, (0.9, 0))):
    o = put(lathe("face", [(0.01, 0.04), (0.72, 0.04), (0.72, 0)], 40), m("#fbf7ea", 0.4), x + dx, y + dy, 6.38)
    o.rotation_euler = (math.pi / 2, 0, r)
    for ang, l in ((0.0, 0.55), (1.05, 0.38)):
        h = put(BOX, m("#20262a", 0.5), x + dx * 1.07, y + dy * 1.07, 6.38, 0.07, 0.03, l)
        h.rotation_euler = (0, ang, r)
place("clock", x, y, 6)

# --- the rest of the town
def tower(x, y, w, d, h, mat, r=0):
    put(BOX, mat, x, y, 0.1, w, d, h, r)
    put(BOX, m("#8b8d8c", 0.9), x, y, 0.1 + h, w * 0.96, d * 0.96, 0.05, r)
    for _ in range(int(rng.integers(2, 5))):
        put(BOX, m(["#b9bbb8", "#76797a", "#d4d0c5"][rng.integers(0, 3)], 0.8), x + (rng.random() - 0.5) * w * 0.6, y + (rng.random() - 0.5) * d * 0.6, 0.12 + h, 0.2 + 0.4 * rng.random(), 0.2 + 0.35 * rng.random(), 0.12 + 0.25 * rng.random(), r)


def block(x, y, far):
    lawn(x, y, c=["#7d9a4d", "#b9b3a4", "#8ea35a"][rng.integers(0, 3)])
    kind = rng.random()
    f = FACADES[rng.integers(0, len(FACADES))]
    high = 1.0 + 0.9 * math.exp(-far / 16)
    if kind < 0.3:
        tower(x + rng.normal(0, 0.2), y + rng.normal(0, 0.2), 2.4 + rng.random(), 2.2 + rng.random(), (2.4 + 3.6 * rng.random()) * high, f)
        if rng.random() < 0.5:
            tower(x + 1.2, y - 1.2, 1.7, 1.7, 1.1 + rng.random(), FACADES[rng.integers(0, len(FACADES))])
    elif kind < 0.5:
        for q in (-1, 1):
            tower(x + q * 1.15, y + q * 0.35, 1.55, 2.6, (1.3 + 2.4 * rng.random()) * high, FACADES[rng.integers(0, len(FACADES))])
    elif kind < 0.63:
        n = 40
        r, h = 1.35 + 0.4 * rng.random(), (2.2 + 3 * rng.random()) * high
        c = ["#d6dbdc", "#cdb89b", "#8fa5b0"][rng.integers(0, 3)]
        for k in range(int(h / 0.34)):
            q = r * (1 - 0.18 * (k * 0.34 / h) ** 2)
            put(lathe("plate", [(q, 0), (q, 0.13), (0.01, 0.13)], n), m(c, 0.5), x, y, 0.1 + k * 0.34)
            put(lathe("glass", [(q * 0.93, 0.13), (q * 0.93, 0.34)], n), m("#2f4656", 0.12), x, y, 0.1 + k * 0.34)
    elif kind < 0.86:
        for a in (-1.35, 0, 1.35):
            for b in (-1.2, 1.2):
                if rng.random() < 0.12:
                    tree(x + a, y + b, 0.5)
                    continue
                h, w, d = 0.6 + 0.5 * rng.random(), 1.05, 1.5
                put(BOX, m(["#e5dccb", "#d2b48f", "#c9d0cf", "#dba98a"][rng.integers(0, 4)], 0.8), x + a, y + b, 0.12, w, d, h)
                t = 0.42
                v = [(-w / 2 - 0.08, -d / 2 - 0.08, 0), (w / 2 + 0.08, -d / 2 - 0.08, 0), (w / 2 + 0.08, d / 2 + 0.08, 0), (-w / 2 - 0.08, d / 2 + 0.08, 0), (0, -d / 2 - 0.08, t), (0, d / 2 + 0.08, t)]
                add(mesh_np("roof", v[:], [(0, 4, 5, 3), (1, 2, 5, 4)]), m(["#a5523a", "#7c4a3a", "#5a6068", "#b5693f"][rng.integers(0, 4)], 0.9), (x + a, y + b, 0.12 + h))
                add(mesh_np("gable", v[:], [(0, 1, 4), (2, 3, 5)]), CREAM, (x + a, y + b, 0.12 + h))
    else:
        for _ in range(17):
            tree(x + (rng.random() - 0.5) * 4.2, y + (rng.random() - 0.5) * 4.2, 0.3 + 0.28 * rng.random())
        put(lathe("fount", [(0.8, 0.1), (0.8, 0.3), (0.7, 0.3), (0.7, 0.22), (0.01, 0.22)], 28), m("#d8d2c4", 0.7), x, y)
        put(lathe("wet", [(0.01, 0.26), (0.7, 0.26)], 28), m("#6fb6c0", 0.08), x, y)


for i in range(-N, N + 1):
    for j in range(-N, N + 1):
        x, y = at(i, j)
        if (i, j) in taken or abs(x) + abs(y) > 78:
            continue
        if x > coast(y) - 3.2 or abs(y - river(x)) < 5.0:
            for _ in range(9):
                tree(x + (rng.random() - 0.5) * 5, y + (rng.random() - 0.5) * 5)
            continue
        block(x, y, math.hypot(x, y))
        for q in (-1, 1):
            for k in range(6):
                tree(x + q * 2.62, y - 2.2 + k * 0.88)
                tree(x - 2.2 + k * 0.88, y + q * 2.62)

# Road paint and traffic.
paint = m("#d9d6cc", 0.9)
cars = [m(c, 0.25) for c in ("#e9e7e1", "#2b2f33", "#c8452f", "#e2b13e", "#4d7ea0")]
for i in range(-N, N):
    p = (i + 0.5) * CELL
    for t in np.arange(-70, 70, 1.0):
        for px, py, r in ((p, t, 0), (t, p, 1)):
            if abs(py - river(px)) < 2.6 or px > coast(py) - 1.5 or (abs(px) < 8.7 and abs(py) < 8.7) or abs(px) + abs(py) > 70:
                continue
            if abs((t / CELL) % 1 - 0.5) > 0.12:
                put(BOX, paint, px, py, 0.0, 0.05 if not r else 0.5, 0.5 if not r else 0.05, 0.012)
            if rng.random() < 0.13:
                o = 0.27 if rng.random() < 0.5 else -0.27
                c = cars[rng.integers(0, len(cars))]
                cx, cy = (px + o, py) if not r else (px, py + o)
                put(BOX, c, cx, cy, 0.05, 0.24 if not r else 0.52, 0.52 if not r else 0.24, 0.13)
                put(BOX, m("#22282d", 0.15), cx, cy, 0.18, 0.2 if not r else 0.27, 0.27 if not r else 0.2, 0.09)

# Bridges.
for i in range(-N, 6, 2):
    p = (i + 0.5) * CELL
    put(BOX, m("#cfc8b9", 0.8), p, river(p), 0.05, 1.5, 6.0, 0.28)

# All the trees as one mesh.
base = np.empty(len(BALL.vertices) * 3, np.float32)
BALL.vertices.foreach_get("co", base)
base = base.reshape(-1, 3)
faces = np.array([p.vertices[:] for p in BALL.polygons])
for g in range(len(greens)):
    some = trees[g :: len(greens)]
    v = np.concatenate([base * (k, k, k * (0.9 + 0.5 * rng.random())) + (a, b, 0.05) for a, b, k in some])
    f = np.concatenate([faces + n * len(base) for n in range(len(some))])
    add(mesh_np("trees", v, f), greens[g])
print("trees", len(trees), "objects", len(bpy.data.objects))

cam = bpy.data.cameras.new("cam")
cam.type = "ORTHO"
cam.ortho_scale = 70
cam.clip_end = 400
co = bpy.data.objects.new("cam", cam)
co.rotation_euler = (math.radians(50), 0, math.radians(38))
bpy.context.collection.objects.link(co)
bpy.context.view_layer.update()
co.location = co.matrix_world.to_3x3() @ Vector((3.2, 0.5, 150))
bpy.context.view_layer.update()
s.camera = co
render("//town.png")

out = {}
for key, p in places.items():
    c = bpy_extras.object_utils.world_to_camera_view(s, co, Vector(p))
    out[key] = [round(c.x, 4), round(c.y, 4)]
# The hall's round lawn on the picture: half its width and height, for the light that stands on it.
c = [bpy_extras.object_utils.world_to_camera_view(s, co, Vector((math.cos(a) * 7.2, math.sin(a) * 7.2, 0.2))) for a in np.linspace(0, 6.28, 90)]
out["lawn"] = [round((max(q.x for q in c) + min(q.x for q in c)) / 2, 4), round((max(q.y for q in c) + min(q.y for q in c)) / 2, 4), round((max(q.x for q in c) - min(q.x for q in c)) / 2, 4), round((max(q.y for q in c) - min(q.y for q in c)) / 2, 4)]
args = sys.argv[sys.argv.index("--") + 1 :]
json.dump(out, open(args[1], "w"), indent=2)
