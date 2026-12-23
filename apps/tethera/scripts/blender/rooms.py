"""Inside the lodge, and the fire on the hill.

blender -b -P rooms.py -- --view bath|table|loft|hearth|bunks|fire|felt|yan|tan|methera|pip|yan2|tan2|methera2|pip2 --out x.png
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
view = o.get("view", "bath")
OUTDOORS = view == "fire"
s, stash = reset(1100, 1520, 96, True, exposure=0.55)
r = np.random.default_rng(sum(map(ord, view)))

larch = wood("larch", "#54423a", "#947762", 2, 0.5)
larchx = wood("larchx", "#54423a", "#8d705c", 0, 0.5)
larchy = wood("larchy", "#54423a", "#8d705c", 1, 0.5)
oak = wood("oak", "#7d5a3d", "#b98d63", 0, 0.42)
rubble = stone("rubble", 0.62, 0.24, ("#7d7376", "#a2989a"), "#4a4246", 0.9, 0.02)
flags = stone("flags", 0.9, 0.9, ("#6f6569", "#8b8084"), "#4b4347", 0.55)
lime = plaster("lime", ("#c9bcb8", "#e2d8d2"))
wool = fabric("wool", "#d9cec4", 90, "#b9aca2")
mauve = fabric("mauve", "#8f6b80", 90, "#6f4f64")
plum = fabric("plum", "#4a3346", 110, "#35233a")
linen = fabric("linen", "#e6ddd4", dark="#cfc3b8")
iron = M("iron", "#221c22", 0.45, Metallic=0.6).m
glaze = M("glaze", "#d8cfc8", 0.25).m
dark = M("darkpot", "#3b2d38", 0.4).m
pane = glass(mirror=0.03)
clear = glass("clear", "#f2f5fa", 0.0, 0.02)
P = plants(green=[(0.0, "#2f3d1f"), (0.4, "#55652c"), (0.75, "#8a8a45"), (1.0, "#b0a45e")])
E3 = lambda c: (c, c, c)  # noqa: E731


def curls(n, center, radii, size, mat, seed=1):
    return flock.blobs("curls", flock.on_ellipsoid(n, center, radii, seed, 0.02), r.uniform(0.6, 1.2, n) * size, mat, flock.ICO2)


def fleece(x0, x1, y0, y1, z, k=0.045):
    """A sheepskin lying flat."""
    n = int((x1 - x0) * (y1 - y0) * 900)
    p = np.c_[r.uniform(x0, x1, n), r.uniform(y0, y1, n), np.full(n, z)]
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
    e = ((p[:, 0] - c[0]) / (x1 - x0) * 2) ** 4 + ((p[:, 1] - c[1]) / (y1 - y0) * 2) ** 4
    p = p[e < 0.9 + 0.2 * np.sin(p[:, 0] * 9 + p[:, 1] * 7)[: len(e)]]
    flock.blobs("fleece", p, r.uniform(0.6, 1.3, len(p)) * k, M("fl", "#e0d6cb", 1).m)


def dish(at, rad, mat, deep=0.35):
    lathe([(0, 0.01), (rad * 0.5, 0.0), (rad, rad * deep), (rad * 0.94, rad * deep), (rad * 0.46, 0.02), (0, 0.02)], mat, at, 48)


def jug(at, h, mat):
    lathe([(0, 0), (h * 0.26, 0), (h * 0.36, h * 0.35), (h * 0.2, h * 0.8), (h * 0.23, h), (h * 0.2, h), (h * 0.16, h * 0.8), (0, h * 0.5)], mat, at, 40)


def pendant(x, y, z, top, rad=0.2, power=30):
    tube([(x, y, z), (x, y, top)], 0.006, iron, 5)
    lathe([(0.02, rad * 0.9), (rad * 0.6, rad * 0.75), (rad, 0), (rad * 0.97, 0), (rad * 0.55, rad * 0.7), (0.02, rad * 0.84)], mauve, (x, y, z - rad), 40)
    lathe([(0, 0), (0.05, 0.03), (0.05, 0.08), (0, 0.11)], glow("bulb", "#ffcf94", 16), (x, y, z - rad * 0.8), 16)
    lamp((x, y, z - rad - 0.05), power, "#ffbf7c", 0.08)


def hills(y=9.0):
    """What the windows look at: three ridges of heather going pale, and spruces."""
    for i, (d, h, c) in enumerate(((0, 1.6, "#5f5a45"), (14, 5.0, "#8b6f80"), (34, 10.5, "#ab8fa3"), (70, 19.0, "#c6adb9"))):
        q = np.random.default_rng(i + 3)
        a, b = q.uniform(0, 6, 2)
        grid(-90, 90, y + d, y + d + 12, 120, 6, lambda x, yy, h=h, a=a, b=b, d=d: -2.2 + h * (0.6 + 0.25 * np.sin(x * 0.11 + a) + 0.15 * np.sin(x * 0.31 + b)) * np.clip((yy - y - d) / 11, 0, 1), M(f"ridge{i}", c, 1).m)
    for _ in range(34):
        x, d = r.uniform(-14, 14), r.uniform(4, 13)
        h = r.uniform(2.6, 5.4)
        for k in np.linspace(0, 1, 9):
            lathe([(0.02, h * 0.16), (h * 0.17 * (1.05 - k), 0)], leaf, (x, y + d, -1.6 + h * k * 0.86), 9, smooth=False)


leaf = M("spruce", "#3a4632", 1).m


def light(az=-35, el=24, power=5.0, fill=1.5, color="#ffcfa2"):
    sky("#a99ac2", "#f0d9cf", fill)
    sun(az, el, power, color, 1.0)


def bedroom(w=4.4, cover=mauve, window="wide", wall=lime, up=3.0, head=larch):
    """The bed under a woven headboard; daylight from the left."""
    d = 5.0
    grid(-w, w, -4, d, 2, 2, lambda x, y: 0 * x, larchy, False)
    box(-w, w, -4, d, up, up + 0.2, lime)
    for x in np.arange(-w, w, 0.7):
        box(x - 0.06, x + 0.06, -4, d, up - 0.18, up, larchy)
    arch_wall(-w, w, 0, up, [], 0.3, wall, (0, d, 0))
    holes = dict(wide=[(-3.2, 2.2, 0.35, 2.4, False)], arch=[(-2.6, -0.7, 0, 1.6, True), (0.2, 2.1, 0, 1.6, True)], round=[(-1.3, 1.3, 1.45, 1.451, True)])[window]
    arch_wall(-4, d, 0, up, holes, 0.35, wall, (-w * 0.6, 0, 0), math.pi / 2)
    if window == "round":  # the lower half of the circle
        lathe([(1.31, -0.2), (1.31, 0.2), (1.5, 0.2), (1.5, -0.2)], larch, (-w * 0.6, 0, 1.45), 64).rotation_euler = (0, math.pi / 2, 0)
    x0 = -0.35
    box(x0 - 0.35, x0 + 2.75, d - 0.34, d - 0.14, 0, 1.5, head, 0.01)
    for i in range(30):
        x = x0 - 0.3 + i * 0.1
        box(x, x + 0.045, d - 0.4, d - 0.32, 0.05, 1.5, larch, 0.006)
    box(x0, x0 + 2.3, d - 2.6, d - 0.3, 0.12, 0.34, larchx, 0.02)
    box(x0 + 0.05, x0 + 2.25, d - 2.5, d - 0.35, 0.32, 0.62, linen, soft=0.3)
    fold = lambda x, y: 0.655 + 0.014 * np.sin(x * 11 + 2 * np.sin(y * 4)) + 0.014 * np.sin(y * 9 + 3 * np.sin(x * 3)) - 2.4 * np.maximum(0, np.maximum(np.maximum(x0 + 0.02 - x, x - x0 - 2.28), d - 2.56 - y))  # noqa: E731
    grid(x0 - 0.1, x0 + 2.4, d - 2.72, d - 1.0, 100, 80, fold, linen).modifiers.new("t", "SOLIDIFY").thickness = 0.03
    grid(x0 - 0.13, x0 + 2.43, d - 2.75, d - 1.75, 100, 60, lambda x, y: fold(x, y) + 0.03, cover).modifiers.new("t", "SOLIDIFY").thickness = 0.03
    for x in (x0 + 0.58, x0 + 1.72):
        for dy, m, k in ((0, linen, 0), (-0.24, cover if x < 1 else wool, 0.12)):
            q = box(-0.44, 0.44, -0.1, 0.1, -0.27, 0.27, m, soft=1)
            q.location, q.rotation_euler = (x, d - 0.55 + dy, 0.92 - k * 0.6), (-0.4 - k, 0, r.uniform(-0.08, 0.08))
    lathe([(0, 0), (0.2, 0), (0.24, 0.42), (0.25, 0.5), (0, 0.5)], larch, (x0 - 0.62, d - 0.7, 0), 40)
    jug((x0 - 0.62, d - 0.7, 0.5), 0.26, dark)
    for i in range(7):
        a = r.uniform(0, 6)
        tube([(x0 - 0.62, d - 0.7, 0.7), (x0 - 0.62 + 0.08 * math.cos(a), d - 0.7 + 0.08 * math.sin(a), 1.0), (x0 - 0.62 + 0.22 * math.cos(a), d - 0.7 + 0.2 * math.sin(a), 1.2 + r.uniform(0, 0.2))], 0.005, P["mats"]["stem"], 5)
        bush(P, (x0 - 0.62 + 0.22 * math.cos(a), d - 0.7 + 0.2 * math.sin(a), 1.25), 0.07, "olive", 900)
    pendant(x0 + 2.55, d - 0.75, 1.75, up, 0.17, 16)
    fleece(-1.6, 0.4, 0.9, 2.2, 0.03)
    hills()
    light(-62, 26, 6.0, 1.6)
    lamp((2.5, -2.5, 2.5), 90, "#ffeadb", 2.5, (0.5, 0.4, 0), "AREA")
    camera((2.0, 0.1, 1.42), (0.0, d, 0.98), 25, shift_y=0.0)


def nook(kind):
    """The other half of each room: a window seat, a bath, a ladder, a stove."""
    d, up = 3.6, 3.0
    grid(-3, 3, -4, d, 2, 2, lambda x, y: 0 * x, larchy, False)
    box(-3, 3, -4, d + 0.4, up, up + 0.2, lime)
    box(-3.2, -2.1, -4, d, 0, up, larch)
    box(2.1, 3.2, -4, d, 0, up, lime)
    hole = dict(seat=(-1.4, 1.4, 0.62, 1.3, True), bath=(-1.2, 1.2, 0.95, 1.35, True), ladder=(-1.9, 0.4, 0.4, 2.2, False), stove=(-0.4, 1.7, 0.0, 1.55, True))[kind]
    arch_wall(-3, 3, 0, up, [hole], 0.6, larchy if kind == "seat" else rubble if kind == "bath" else lime, (0, d, 0))
    if kind == "seat":
        box(-1.4, 1.4, d - 0.75, d + 0.3, 0.0, 0.5, larchx, 0.02)
        box(-1.36, 1.36, d - 0.72, d + 0.25, 0.48, 0.66, mauve, soft=0.6)
        for x, m, a in ((-1.12, wool, 0.35), (-0.8, plum, 0.5), (1.12, wool, -0.4)):
            q = box(-0.09, 0.09, -0.26, 0.26, -0.26, 0.26, m, soft=1)
            q.location, q.rotation_euler = (x, d - 0.2, 0.92), (0, a, 0)
        jug((0.45, d - 0.35, 0.66), 0.2, glaze)
        dish((0.72, d - 0.45, 0.66), 0.09, dark)
        fleece(-0.9, 0.9, 1.2, 2.5, 0.03)
    if kind == "bath":
        lathe([(0, 0.02), (0.62, 0.0), (0.92, 0.3), (0.98, 0.66), (0.9, 0.68), (0.82, 0.32), (0.5, 0.12), (0, 0.12)], M("tub", "#8a7f86", 0.6).m, (0, 2.2, 0), 80)
        lathe([(0.87, 0.55), (0, 0.55)], water("w", "#cfd8e2", 0.12, 1.5), (0, 2.2, 0), 60, smooth=False)
        box(-1.85, -1.3, 1.8, 2.3, 0, 0.45, larchx, 0.02)
        for i in range(3):
            box(-1.8, -1.36, 1.86, 2.24, 0.45 + 0.09 * i, 0.53 + 0.09 * i, [wool, mauve, wool][i], soft=0.6)
        for x, y in ((1.3, 2.9), (1.45, 2.6), (-1.2, 3.0)):
            lathe([(0, 0), (0.05, 0), (0.05, 0.18), (0, 0.18)], M("wax", "#efe4d6", 0.6).m, (x, y, 0), 20)
            lathe([(0, 0), (0.012, 0.02), (0, 0.06)], glow("flame", "#ffc070", 40), (x, y, 0.19), 10)
            lamp((x, y, 0.3), 5, size=0.02)
    if kind == "ladder":
        box(-3, 3, 2.0, d, 2.05, 2.2, larchx, 0.01)
        box(0.5, 2.1, 1.9, d, 0, 0.5, larchx, 0.02)
        box(0.55, 2.05, 1.95, d - 0.05, 0.46, 0.68, mauve, soft=0.4)
        for x, m in ((0.95, wool), (1.65, plum)):
            q = box(-0.3, 0.3, -0.09, 0.09, -0.22, 0.22, m, soft=1)
            q.location, q.rotation_euler = (x, d - 0.42, 0.9), (-0.35, 0, r.uniform(-0.1, 0.1))
        for x in (-0.05, 0.42):
            tube([(x, 1.15, 0), (x, 1.95, 2.75)], 0.028, larch, 10)
        for k in np.linspace(0.12, 0.9, 7):
            tube([(-0.05, 1.15 + 0.8 * k, 2.75 * k), (0.42, 1.15 + 0.8 * k, 2.75 * k)], 0.02, larch, 8)
        box(-2.9, 2.9, 2.05, 2.1, 2.2, 2.75, larch, 0.01)
        fleece(-1.7, -0.4, 1.0, 2.2, 0.03)
        pendant(1.3, 2.7, 1.75, 2.05, 0.14, 14)
    if kind == "stove":
        box(-2.0, -0.6, 2.5, d, 0, 0.12, flags, 0.01)
        lathe([(0, 0.2), (0.34, 0.2), (0.4, 0.3), (0.4, 1.0), (0.3, 1.12), (0.09, 1.16), (0.09, 3.0)], iron, (-1.3, 3.0, 0.0), 56)
        q = lathe([(0, 0.0), (0.2, 0.0), (0.2, 0.02), (0, 0.02)], glow("ember", "#ff8b3a", 10), (-1.22, 2.6, 0.66), 40)
        q.rotation_euler = (math.pi / 2, 0, 0.18)
        lamp((-1.15, 2.3, 0.6), 22, "#ff9a4a", 0.1)
        for i in range(16):
            q = lathe([(0, 0), (0.06, 0), (0.06, 0.34), (0, 0.34)], larch, (-1.95 + 0.13 * (i % 4), 2.3, 0.08 + 0.12 * (i // 4)), 12, smooth=False)
            q.rotation_euler = (math.pi / 2, 0, 0)
        box(0.3, 1.25, 1.5, 2.4, 0.18, 0.42, wool, soft=0.8)
        q = box(0.3, 1.25, 2.2, 2.45, 0.4, 0.98, wool, soft=1)
        q.rotation_euler = (-0.25, 0, 0)
        for x in (0.32, 1.23):
            box(x - 0.05, x + 0.05, 1.5, 2.4, 0, 0.62, larchy, 0.02)
        fleece(-0.7, 1.0, 0.6, 1.6, 0.03)
    if kind != "stove":
        mesh("pane", [(hole[0] - 0.1, d + 0.2, hole[2]), (hole[1] + 0.1, d + 0.2, hole[2]), (hole[1] + 0.1, d + 0.2, up), (hole[0] - 0.1, d + 0.2, up)], [(0, 1, 2, 3)], pane)
    hills(8)
    light(18, 20, 6.0, 1.7)
    lamp((0, -2.5, 2.6), 110, "#ffeadb", 2.5, (0.6, 0, 0), "AREA")
    camera((0.3, -1.5, 1.45), (0, d, 1.2), 27, shift_y=0.0)


# ---------------------------------------------------------------- the cards
if view in ("yan", "tan", "methera", "pip"):
    bedroom(**dict(yan=dict(), tan=dict(cover=plum, window="arch"), methera=dict(cover=wool, window="round", wall=larchy), pip=dict(cover=mauve, window="wide", wall=rubble, up=3.5))[view])
elif view in ("yan2", "tan2", "methera2", "pip2"):
    nook(dict(yan2="seat", tan2="bath", methera2="ladder", pip2="stove")[view])

elif view == "bath":
    # a round pool under a cone of boards with a hole at the top
    grid(-6, 6, -4, 9, 2, 2, lambda x, y: 0 * x, flags, False)
    lathe([(5.0, 0), (5.0, 3.2)], rubble, (0, 4, 0), 64, smooth=False)
    lathe([(5.0, 3.2), (1.1, 6.2), (1.1, 6.6)], larch, (0, 4, 0), 64, smooth=False)
    lathe([(2.35, 0.5), (2.75, 0.5), (2.75, 0), (2.35, -0.6)], M("rim", "#6f6469", 0.5).m, (0, 4, 0), 96)
    lathe([(2.36, 0.36), (0, 0.36)], water("w", "#a9bccb", 0.14, 1.2), (0, 4, 0), 80, smooth=False)
    lathe([(2.4, -0.6), (0, -0.62)], pool_tile("t", "#4a3a52", "#6d5569", 0.8, 0.15), (0, 4, 0), 48)
    for i in range(9):
        a = math.pi * (0.1 + 0.1 * i)
        x, y = 4.75 * math.cos(a), 4 + 4.75 * math.sin(a)
        box(x - 0.22, x + 0.22, y - 0.12, y + 0.12, 1.5, 1.54, larchx)
        lathe([(0, 0), (0.04, 0), (0.04, 0.14), (0, 0.14)], M("wax", "#efe4d6", 0.6).m, (x, y - 0.02, 1.54), 16)
        lathe([(0, 0), (0.012, 0.02), (0, 0.06)], glow("flame", "#ffc070", 50), (x, y - 0.02, 1.7), 8)
        lamp((x * 0.94, 4 + (y - 4) * 0.92, 1.85), 22, size=0.04)
    box(-2.5, -1.5, 0.5, 1.0, 0, 0.45, larchx, 0.02)
    for i in range(4):
        box(-2.4 + 0.02 * i, -1.75, 0.56, 0.94, 0.45 + 0.08 * i, 0.52 + 0.08 * i, [wool, mauve][i % 2], soft=0.6)
    sky("#b9a9cf", "#f0d9cf", 1.0)
    lamp((0, 4, 6.8), 900, "#ffe6cf", 1.8, (0, 0, 0), "AREA")
    camera((0.5, -0.75, 1.75), (0, 5, 1.9), 20, shift_y=0.05)

elif view == "table":
    grid(-6, 6, -4, 6, 2, 2, lambda x, y: 0 * x, flags, False)
    box(-6, 6, -4, 6, 3.4, 3.6, lime)
    for y in np.linspace(-2, 5.4, 8):
        box(-6, 6, y - 0.09, y + 0.09, 3.1, 3.4, larchx, 0.01)
    arch_wall(-5, 5, 0, 3.4, [(-3.9, -1.6, 0.5, 1.7, True), (-1.15, 1.15, 0.5, 1.7, True), (1.6, 3.9, 0.5, 1.7, True)], 0.6, rubble, (0, 6, 0))
    for x in (-2.75, 0, 2.75):
        box(x - 0.03, x + 0.03, 6, 6.05, 0.5, 2.85, iron)
        box(x - 1.15, x + 1.15, 6, 6.05, 1.68, 1.74, iron)
    box(-0.75, 0.75, 0.2, 4.6, 0.72, 0.79, larchy, 0.015)
    for y in (0.7, 4.1):
        box(-0.55, 0.55, y - 0.06, y + 0.06, 0, 0.72, larch, 0.01)
    for sx in (-1, 1):
        box(sx * 1.15 - 0.17, sx * 1.15 + 0.17, 0.3, 4.5, 0.4, 0.46, larchy, 0.01)
        for y in (0.6, 2.4, 4.2):
            box(sx * 1.15 - 0.13, sx * 1.15 + 0.13, y - 0.04, y + 0.04, 0, 0.4, larch)
        fleece(sx * 1.15 - 0.2, sx * 1.15 + 0.2, 1.0, 1.7, 0.47, 0.035)
    crust = M("crust", "#a8703d", 0.9)
    crust.color(crust.ramp(crust.noise(9, 6), [(0.35, "#7a4824"), (0.65, "#d3a169")]))
    crust.bump(crust.noise(14, 5), 0.6, 0.02)
    for x, y, k in ((-0.1, 1.5, 0.19), (0.18, 1.95, 0.15), (-0.2, 2.9, 0.17)):
        flock.blobs("loaf", [(x, y, 0.79 + k * 0.4)], [k], crust.m, flock.ICO3, [(1, 1.05, 0.55)])
    for x, y in ((-0.5, 0.75), (0.5, 0.9), (-0.52, 2.0), (0.52, 2.2), (-0.5, 3.3), (0.5, 3.5)):
        dish((x, y, 0.79), 0.13, glaze, 0.14)
        dish((x * 0.55, y + 0.24, 0.79), 0.055, dark, 1.2)
    jug((0.22, 1.2, 0.79), 0.3, glaze)
    jug((0.05, 3.6, 0.79), 0.4, dark)
    bush(P, (0.05, 3.6, 1.35), (0.34, 0.34, 0.4), "olive", 520)
    q = r.normal(0, 0.12, (9, 2))
    scatter(np.c_[0.05 + q[:, 0] * 0.4, 3.6 + q[:, 1] * 0.4, np.full(9, 1.1)], np.c_[q * 3, r.uniform(0, 6, 9)], r.uniform(0.7, 1.1, 9), P["spike"])
    cheese = M("cheese", "#e2c48a", 0.6).m
    lathe([(0, 0), (0.13, 0), (0.14, 0.03), (0.13, 0.09), (0, 0.09)], cheese, (0.2, 2.55, 0.8), 40)
    for y in (1.4, 3.2):
        pendant(0, y, 2.35, 3.1, 0.26, 26)
    hills(11)
    light(20, 18, 6.5, 1.8)
    lamp((0, -2.8, 2.9), 160, "#ffeadb", 3, (0.6, 0, 0), "AREA")
    camera((0.55, -1.2, 1.7), (-0.05, 5, 1.1), 26, shift_y=0.02)

elif view == "loft":
    # wool sorted by the evening it was shorn on
    grid(-4, 4, -4, 5, 2, 2, lambda x, y: 0 * x, larchy, False)
    box(-4, 4, 4.6, 4.8, 0, 6, larch)
    for sx in (-1, 1):
        box(sx * 2.95 - 0.05, sx * 2.95 + 0.05, -4, 5, 0, 3, larch)
    box(-0.5, 0.5, -4, 5, 4.95, 5.05, glow("sky", "#d9b9c4", 1.2))
    for sx in (-1, 1):
        q = box(-2.4, 2.4, -4, 5, -0.06, 0.06, larchy)
        q.location, q.rotation_euler = (sx * 1.7, 0.5, 3.6), (0, sx * 0.95, 0)
        for y in np.linspace(-1.5, 4.4, 5):
            q = box(-2.4, 2.4, -0.07, 0.07, -0.14, 0.06, larchx)
            q.location, q.rotation_euler = (sx * 1.62, y, 3.5), (0, sx * 0.95, 0)
    tones = [M(f"y{i}", c, 1).m for i, c in enumerate(("#d8cbbd", "#a98598", "#6c4a62", "#c7a58f", "#8d8f98", "#efe5da", "#b89aa8"))]
    for z in (0.35, 1.05, 1.75, 2.45):
        w = 2.5 - 0.35 * max(0, z - 1.2)
        box(-w, w, 3.9, 4.6, z - 0.05, z, larchx, 0.006)
        x = -w + 0.2
        while x < w - 0.15:
            k = r.uniform(0.13, 0.2)
            t = tones[r.integers(0, 7)]
            if r.random() < 0.55:
                for i in range(7):  # a wound ball
                    a, b = r.uniform(0, 3.1, 2)
                    ring = [(k * math.cos(u), k * math.sin(u) * math.cos(a), k * math.sin(u) * math.sin(a)) for u in np.linspace(0, TAU, 22)]
                    tube([(x + p[0], 4.1 + p[1], z + k + p[2]) for p in ring], 0.02, t, 6)
                flock.blobs("ball", [(x, 4.1, z + k)], [k], t, flock.ICO2)
            else:
                curls(90, (x, 4.15, z + k), (k, 0.24, k * 0.9), 0.05, t, r.integers(0, 99))
            x += k * 2.15
    for sx in (-1, 1):
        box(sx * 2.45 - 0.05, sx * 2.45 + 0.05, 3.9, 4.6, 0, 2.6, larch)
    # skeins drying on a rail
    tube([(-1.9, 1.6, 2.55), (1.9, 1.6, 2.55)], 0.025, larchx, 8)
    for i, x in enumerate(np.linspace(-1.7, 1.7, 9)):
        t = tones[i % 7]
        L = r.uniform(0.7, 1.1)
        for q in range(16):
            dx, dy = r.normal(0, 0.035, 2)
            tube([(x + dx, 1.6 - 0.04 + dy * 0.4, 2.57), (x + dx * 1.7, 1.56 + dy, 2.55 - L * 0.5), (x + dx * 0.8, 1.6 + dy, 2.55 - L)], 0.012, t, 5)
    # a basket and a stool
    for z in np.linspace(0, 0.42, 12):
        k = 0.36 + 0.09 * math.sin(z * 5)
        tube([(-0.9 + k * math.cos(u), 1.2 + k * math.sin(u), z + 0.02) for u in np.linspace(0, TAU, 40)], 0.022, larchx, 6)
    curls(420, (-0.9, 1.2, 0.42), (0.36, 0.36, 0.24), 0.06, tones[5])
    lathe([(0, 0.42), (0.22, 0.42), (0.23, 0.46), (0, 0.47)], larchx, (0.95, 1.3, 0), 40)
    for a in (0.3, 2.4, 4.5):
        tube([(0.95 + 0.14 * math.cos(a), 1.3 + 0.14 * math.sin(a), 0.43), (0.95 + 0.24 * math.cos(a), 1.3 + 0.24 * math.sin(a), 0)], 0.022, larch, 8)
    flock.blobs("ball", [(0.95, 1.3, 0.62)], [0.15], tones[1], flock.ICO3)
    sky("#b9a9cf", "#f0d9cf", 1.0)
    lamp((-2.6, -1.8, 3.2), 420, "#ffdcb8", 1.6, (0.9, -0.6, 0), "AREA")
    lamp((0, 2.8, 3.0), 45, "#ffbf7c", 0.15)
    camera((0.15, -1.5, 1.5), (0, 4, 1.55), 27, shift_y=0.02)

elif view == "hearth":
    grid(-6, 6, -4, 10, 2, 2, lambda x, y: 0 * x, flags, False)
    lathe([(5.2, 0), (5.2, 3.0)], lime, (0, 4.6, 0), 64)
    lathe([(5.2, 3.0), (0.9, 6.0)], larch, (0, 4.6, 0), 30, smooth=False)
    for i in range(15):
        a = i * TAU / 15
        tube([(5.1 * math.cos(a), 4.6 + 5.1 * math.sin(a), 2.95), (0.9 * math.cos(a), 4.6 + 0.9 * math.sin(a), 5.85)], 0.075, larchx, 6)
        if 0 < math.sin(a) and abs(math.cos(a)) < 0.9:
            box(5.05 * math.cos(a) - 0.5, 5.05 * math.cos(a) + 0.5, 4.6 + 5.0 * math.sin(a), 4.6 + 5.05 * math.sin(a), 0.9, 2.5, glow("dusk", "#a8809a", 1.0), rot=a - math.pi / 2)
    lathe([(0.8, 0), (1.0, 0), (1.05, 0.38), (0.78, 0.38), (0.7, 0.1), (0, 0.1)], rubble, (0, 4.6, 0), 56)
    lathe([(0.75, 2.1), (0.3, 2.7), (0.22, 5.9)], iron, (0, 4.6, 0), 56)
    emb = [glow("e1", "#ff7a28", 14), glow("e2", "#ffb45a", 26)]
    for i in range(16):
        a = r.uniform(0, 6)
        q = r.uniform(0.0, 0.45)
        x, y = q * math.cos(a), 4.6 + q * math.sin(a)
        h = r.uniform(0.35, 0.85) * (1 - q)
        lathe([(0.0, 0), (0.06, 0.08), (0.045, h * 0.5), (0.0, h)], emb[i % 2], (x, y, 0.22), 10)
    for i in range(7):
        a = i * 0.9
        tube([(0.5 * math.cos(a), 4.6 + 0.5 * math.sin(a), 0.16), (0.1 * math.cos(a), 4.6 + 0.1 * math.sin(a), 0.4)], 0.06, M("log", "#2a1d1a", 1).m, 8)
    lamp((0, 4.6, 0.9), 200, "#ffb884", 0.25)
    for i in range(9):  # one long seat, bent round the fire
        a = math.pi * (0.04 + 0.115 * i)
        x, y = 2.9 * math.cos(a), 4.6 + 2.9 * math.sin(a)
        q = box(-0.52, 0.52, -0.42, 0.42, 0.14, 0.46, [mauve, plum][i % 2] if i % 3 else wool, soft=0.7, rot=a - math.pi / 2)
        q.location = (x, y, 0.3)
        q = box(-0.52, 0.52, -0.14, 0.14, -0.3, 0.3, mauve, soft=0.9, rot=a - math.pi / 2)
        q.location = (3.3 * math.cos(a), 4.6 + 3.3 * math.sin(a), 0.72)
    fleece(-1.5, 0.6, 1.4, 2.7, 0.03, 0.05)
    curls(460, (1.75, 2.4, 0.27), (0.42, 0.42, 0.26), 0.06, M("pouf", "#d6cabf", 1).m)
    sky("#7d6d96", "#c6a3b0", 0.5)
    lamp((0, -0.8, 3.8), 260, "#e9d6e6", 2.5, (0.7, 0, 0), "AREA")
    camera((-0.6, -0.35, 1.6), (0.1, 5, 1.6), 20, shift_y=0.04)

elif view == "bunks":
    grid(-4, 4, -4, 5, 2, 2, lambda x, y: 0 * x, larchy, False)
    box(-4, 4, -4, 5, 3.6, 3.8, lime)
    # a wall of round sleeping holes, each with a curtain of wool light
    cu = [(-1.25, 0.95), (1.05, 0.85), (-0.1, 2.45), (2.35, 2.35), (-2.45, 2.55)]
    bm = bpy.data.curves.new("holes", "CURVE")
    bm.dimensions, bm.fill_mode, bm.extrude, bm.bevel_depth = "2D", "BOTH", 0.12, 0.02

    def spline(p):
        q = bm.splines.new("POLY")
        q.points.add(len(p) - 1)
        for a, (x, y) in zip(q.points, p):
            a.co = (x, y, 0, 1)
        q.use_cyclic_u = True

    spline([(-4, 0), (4, 0), (4, 3.6), (-4, 3.6)])
    R0 = 0.78
    for x, z in cu:
        spline([(x + R0 * math.cos(t), z + R0 * math.sin(t)) for t in np.linspace(0, TAU, 56, endpoint=False)])
    bm.materials.append(larchy)
    w = link(bpy.data.objects.new("holes", bm))
    w.location, w.rotation_euler = (0, 3.2, 0), (math.pi / 2, 0, 0)
    for i, (x, z) in enumerate(cu):
        lathe([(R0, 0), (R0, 1.6), (0, 1.6)], [lime, mauve][i % 2], (x, 3.2, z), 56).rotation_euler = (-math.pi / 2, 0, 0)
        box(x - 0.62, x + 0.62, 3.25, 4.6, z - 0.62, z - 0.42, linen, soft=0.5)
        grid(x - 0.68, x + 0.68, 3.2, 4.4, 40, 40, lambda a, b, z=z: z - 0.38 + 0.02 * np.sin(a * 13 + b * 5), [plum, wool, mauve][i % 3]).modifiers.new("t", "SOLIDIFY").thickness = 0.04
        q = box(-0.26, 0.26, -0.1, 0.1, -0.17, 0.17, [wool, linen][i % 2], soft=1)
        q.location, q.rotation_euler = (x + 0.2, 4.2, z - 0.18), (-0.5, 0, 0.2)
        lamp((x, 3.9, z + 0.5), 11, "#ffb56a", 0.08)
        lathe([(R0 - 0.02, -0.05), (R0 + 0.07, -0.05), (R0 + 0.07, 0.03), (R0 - 0.02, 0.03)], larchx, (x, 3.06, z), 64).rotation_euler = (-math.pi / 2, 0, 0)
    for x in (0.98, 1.5):
        tube([(x, 2.35, 0), (x, 3.0, 2.3)], 0.03, larch, 8)
    for k in np.linspace(0.12, 0.95, 7):
        tube([(0.98, 2.35 + 0.65 * k, 2.3 * k), (1.5, 2.35 + 0.65 * k, 2.3 * k)], 0.022, larch, 8)
    a = flock.Sheep((M("w", "#e4dace", 1).m, M("f", "#57474a", 0.8).m, dark), (-0.75, 1.35, 0), 0.5, 0.62, 1.2, 3)  # a stool, really
    a.pose(graze=0.0, look=-0.5)
    fleece(-0.2, 1.6, 0.6, 1.8, 0.03)
    sky("#b9a9cf", "#f0d9cf", 0.9)
    lamp((-2.6, -1.8, 3.0), 380, "#ffdcc0", 1.8, (0.9, -0.6, 0), "AREA")
    camera((0.3, -1.6, 1.6), (0, 4, 1.6), 26, shift_y=0.02)

elif view == "fire":
    s.view_settings.exposure = 1.0
    h = lambda x, y: 0.09 * np.sin(x * 1.3) * np.cos(y * 0.9) + 0.05 * np.maximum(0, y - 6) - 0.02 * x  # noqa: E731
    g = M("turf", rough=1)
    g.color(g.ramp(g.noise(1.4, 6), [(0.3, "#4a4a2a"), (0.7, "#7a6a48")]))
    g.bump(g.noise(9, 5), 0.9, 0.1)
    grid(-30, 30, -6, 60, 120, 120, h, g.m)
    n = 16000
    p = np.c_[r.uniform(-7, 7, n), r.uniform(-3, 13, n)]
    p = p[(p[:, 0] ** 2 + (p[:, 1] - 4) ** 2) > 1.4]
    scatter(np.c_[p, h(p[:, 0], p[:, 1])], np.c_[np.zeros((len(p), 2)), r.uniform(0, 6, len(p))], r.uniform(1.2, 3.0, len(p)), P["grass"])
    logs = M("log", "#2a1d1a", 1).m
    for i in range(11):
        a = i * TAU / 11
        tube([(0.75 * math.cos(a), 4 + 0.75 * math.sin(a), 0), (0.07 * math.cos(a), 4 + 0.07 * math.sin(a), 1.9)], 0.065, logs, 8)
    for i in range(26):
        a, q = r.uniform(0, 6), r.uniform(0, 0.42)
        H = r.uniform(1.0, 2.9) * (1 - q)
        x, y = q * math.cos(a), 4 + q * math.sin(a)
        b = r.uniform(-0.25, 0.25)
        tube([(x, y, 0.1), (x * 0.9 + b * 0.3, y, H * 0.4), (x * 0.5 + b, y, H * 0.75), (x * 0.3 + b * 0.8, y, H)], [0.13, 0.12, 0.06, 0.004], glow(f"fl{i}", ["#ff6a1c", "#ff9a3a", "#ffc870"][i % 3], [9, 16, 28][i % 3]), 9)
    n = 520
    t = r.uniform(0, 1, n) ** 0.8
    x = r.normal(0, 0.25 + 1.1 * t) + 0.9 * t**1.5
    flock.blobs("sparks", np.c_[x, 4 + r.normal(0, 0.3 + 0.7 * t), 1.5 + 5.2 * t], r.uniform(0.006, 0.019, n), glow("spark", "#ffa24d", 40))
    lamp((0, 3.9, 1.3), 1500, "#ff8c3c", 0.4)
    lamp((0, 3.0, 0.4), 160, "#ff8c3c", 0.4)
    m = (M("w", "#dccfc4", 1).m, M("f", "#4a3b3d", 0.8).m, logs)
    for i, (x, y, yaw, k) in enumerate(((-2.1, 5.2, -0.5, 1.0), (2.0, 5.7, 3.5, 1.05), (-1.5, 1.7, 0.95, 0.95), (3.3, 8.6, 3.6, 1.0), (-3.6, 8.2, -0.4, 1.0))):
        flock.Sheep(m, (x, y, float(h(np.array(x), np.array(y)))), yaw, k, 1.15, i).pose(graze=0.0, look=0.15 * (-1) ** i)
    for i in range(60):
        x, y = r.uniform(-24, 24), r.uniform(20, 46)
        k = r.uniform(5, 10)
        for q in np.linspace(0, 1, 11):
            lathe([(0.02, k * 0.13), (k * 0.17 * (1.05 - q), 0)], leaf, (x, y, k * q * 0.88), 9, smooth=False)
    flock.blobs("stars", np.c_[r.uniform(-60, 60, 420), np.full(420, 90.0), r.uniform(12, 95, 420)], r.uniform(0.04, 0.13, 420), glow("star", "#efe3f5", 12))
    s.render.film_transparent = False
    sky("#17142e", "#4a3557", 0.55, "#120d16")
    camera((0.1, -2.7, 1.5), (0, 4, 2.0), 25, shift_y=0.06)

elif view == "felt":
    # three stitches on heather cloth: yan, tan, tethera
    c = fabric("cloth", "#6a4460", 210, "#4d2f48")
    grid(-1.4, 1.4, -1.9, 1.9, 220, 280, lambda x, y: 0.012 * np.sin(x * 5 + 2 * np.sin(y * 2.2)) + 0.009 * np.sin(y * 7 + 3 * np.sin(x * 1.7)), c)
    yarn = M("yarn", "#e7dccf", 1)
    yarn.bump(yarn.noise(130, 3), 0.8, 0.01)
    for i in range(3):  # each stitch is a fat strand lying on the cloth, a little out of true
        x = (i - 1) * 0.22
        n = 46
        t = np.linspace(-1, 1, n)
        for q in range(5):
            a = q * TAU / 5
            tube(np.c_[x + 0.03 * np.sin(t * 2 + i) + 0.022 * np.cos(a + t * 9), 0.42 * t + 0.03 * (i - 1), 0.05 + 0.022 * np.sin(a + t * 9) - 0.07 * np.abs(t) ** 6], 0.026 * np.ones(n), yarn.m, 8)
    n = 46
    t = np.linspace(-1, 1, n)
    for q in range(5):
        a = q * TAU / 5
        tube(np.c_[0.52 * t, 0.13 * t + 0.02, 0.09 + 0.03 * np.cos(t * 9) + 0.02 * np.sin(a + t * 9) - 0.09 * np.abs(t) ** 6], 0.024 * np.ones(n), yarn.m, 8)
    sky("#9a8bb0", "#d9c4cf", 0.55)
    sun(-60, 32, 3.4, "#ffe2c8", 3)
    c = camera((0.0, -0.25, 3.0), (0, 0.0, 0), 52)

render(o, "/tmp/room.png")
