"""Rooms, terraces and nests. `--view terrace|court|bedroom|living|garden|rafter|ledge|lintel|wire|mud`"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *  # noqa: F403

o = args()
view, night = o.get("view", "terrace"), bool(o.get("night"))
SIZE = dict(terrace=(1920, 2400), court=(1920, 2560), bedroom=(1920, 1280), living=(1920, 1440), garden=(1440, 1920), rafter=(1440, 1920), ledge=(1440, 1920), lintel=(1440, 1920), wire=(1920, 1248), mud=(1920, 1248))
s, stash = reset(*SIZE[view], 192, True, exposure=0.5)

lime = plaster()
trav = stone("trav", 1.3, 0.55)
floor = stone("floor", 1.2, 1.2, ("#cbbfaa", "#d9cfbd"), "#a3977f", 0.45)
steel = M("steel", "#2d2b29", 0.45, Metallic=0.7).m
beam = wood("beam", "#4a3220", "#8d6741", 0)
beamy = wood("beamy", "#4a3220", "#8d6741", 1)
oak = wood("oak", "#a27a4e", "#cfa878", 0, 0.45)
oaky = wood("oaky", "#a27a4e", "#cfa878", 1, 0.45)
linen = fabric("linen", "#ece5d6", dark="#dcd2bf")
sand = fabric("sand", "#bfae93", dark="#a99679")
white = M("ceramic", "#f1ece1", 0.25).m
clay = M("clay", "#b0674a", 0.85)
clay.bump(clay.noise(40), 0.25)
clay = clay.m
fruit = M("fruit", "#ee861a", 0.42)
fruit.bump(fruit.noise(160, 2), 0.2, 0.002)
fruit = fruit.m
pane = glass(mirror=0.02)
clear = glass("clear", "#f2fafa", 0.0, 0.02)
sheer = leaf_mat("sheer", [(0, "#f6f1e7"), (1, "#fffdf6")], 0.55, 0.9)
straw = M("straw", "#c9a75d", 0.8).m
MUD, bird, P = mud(), swallow_mats(), plants()
stem = P["mats"]["stem"]


def pot(x, y, z, r, plant="olive", size=0.5, extra=None, tall=0.0):
    lathe([(0, 0), (r * 0.7, 0), (r, r * 1.5), (r * 1.1, r * 1.55), (r * 1.08, r * 1.7), (r * 0.92, r * 1.7), (r * 0.9, r * 1.4), (0, r * 1.4)], clay, (x, y, z))
    if tall:
        tube([(x, y, z + r), (x + 0.03, y, z + r * 1.4 + tall)], [0.035, 0.02], stem)
    bush(P, (x, y, z + r * 1.5 + tall), size, plant, 420, extra)


def perch(at, yaw, k=1.0, flying=False, pitch=0.0, roll=0.0):
    b = swallow(bird, flying)
    b.location, b.scale, b.rotation_euler = at, (k,) * 3, (roll, pitch, yaw)
    return b


def chair(x, y, z, rot, cloth=linen):
    c = collection("chair")
    for sx in (-1, 1):
        for sy in (-1, 1):
            tube([(sx * 0.27, sy * 0.25, 0), (sx * 0.25, sy * 0.23, 0.64 if sy < 0 else 0.82)], 0.02, oak, 8, c)
        tube([(sx * 0.26, -0.24, 0.64), (sx * 0.27, 0.25, 0.66)], 0.022, oak, 8, c)
    box(-0.26, 0.26, -0.26, 0.25, 0.36, 0.48, cloth, soft=0.5, coll=c)
    q = box(-0.25, 0.25, 0.17, 0.27, 0.48, 0.86, cloth, soft=0.5, coll=c)
    q.rotation_euler = (-0.18, 0, 0)
    e = bpy.data.objects.new("chair", None)
    e.instance_type, e.instance_collection = "COLLECTION", c
    e.location, e.rotation_euler = (x, y, z), (0, 0, rot)
    return link(e)


def sofa(x0, x1, y0, y1, z, pillows=4):
    box(x0, x1, y0, y1, z, z + 0.22, oak, 0.02)
    n = max(1, round((x1 - x0) / 0.95))
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        box(a + 0.01, b - 0.01, y0, y1 - 0.12, z + 0.2, z + 0.42, linen, soft=0.7)
        box(a + 0.03, b - 0.03, y1 - 0.26, y1, z + 0.4, z + 0.84, linen, soft=1)
    for i in range(pillows):
        x = x0 + (x1 - x0) * (i + 0.5) / pillows + rng.normal(0, 0.06)
        q = box(-0.24, 0.24, -0.07, 0.07, -0.22, 0.22, [linen, sand][i % 2], soft=1)
        q.location, q.rotation_euler = (x, y1 - 0.36, z + 0.62), (-0.35, rng.uniform(-0.25, 0.25), rng.uniform(-0.3, 0.3))


def sea(y0=60, z=-28, a="#2f6f9d", b="#9dc3d8"):
    m = M("sea", rough=0.25)
    c = m.node("CameraData")
    r = m.node("MapRange")
    r.inputs[1].default_value, r.inputs[2].default_value = 60, 2600
    m.link(c.outputs["View Distance"], r.inputs[0])
    m.color(m.ramp(r.outputs[0], [(0.0, a), (0.35, "#6ea7c6"), (1.0, b)]))
    m.bump(m.noise(0.12, 6, 0.6), 0.5, 1.0)
    grid(-4000, 4000, y0, 6000, 2, 2, lambda x, y: 0 * x + z, m.m, False)


def town(y, z, n=70, spread=90):
    for _ in range(n):
        x, d = rng.normal(0, spread), rng.uniform(0, 60)
        w, h = rng.uniform(4, 11), rng.uniform(3, 9)
        box(x, x + w, y + d, y + d + 8, z - 6, z + h - d * 0.05, lime)


def nests(x0, x1, y, z, n, birds=0.6, size=1.7, rot=0):
    for i in range(n):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        nest((x, y, z), MUD, size, straw)
        if rng.random() < birds:
            perch((x + rng.uniform(-0.05, 0.05), y - 0.11, z), -math.pi / 2 + rng.uniform(-0.9, 0.9), 1.3)


if view == "terrace":
    grid(-6, 6, -4, 9, 2, 2, lambda x, y: 0 * x, floor, False)
    box(-6, 6, 6.6, 6.95, 0, 0.98, lime, 0.02)
    box(-3.9, -2.45, 5.4, 6.4, 0, 4.4, trav, 0.02)
    box(1.75, 2.25, 6.1, 6.6, 0, 4.4, trav, 0.02)
    box(3.4, 6, 2, 7, 0, 5.0, lime)
    box(-6, 6, 6.2, 6.4, 3.62, 3.86, beam)
    for x in np.linspace(-3.6, 3.4, 8):
        box(x - 0.05, x + 0.05, -1, 6.5, 3.86, 4.02, beamy)
    for x in np.linspace(-3.4, 3.4, 8):
        vine(P, [(x, 0.5, 4.05), (x + 0.2, 3, 4.1), (x, 6.4, 4.05)], 0.36, 260, 0.13, 0.3)
    vine(P, [(-2.5, 6.0, 0.5), (-2.42, 5.6, 2.2), (-2.5, 5.7, 4.0)], 0.3, 330, 0.3, 0.1)
    vine(P, [(2.0, 6.05, 0.4), (1.98, 6.0, 2.2), (2.0, 6.05, 4.0)], 0.27, 330, 0.35, 0.1)
    vine(P, [(-3.4, 6.1, 3.7), (0, 6.2, 3.72), (3.4, 6.1, 3.7)], 0.3, 300, 0.22, 0.45)
    sofa(0.5, 3.3, 4.9, 5.8, 0, 5)
    chair(2.7, 3.7, 0, math.pi * 0.72, sand)
    lathe([(0, 0), (0.24, 0), (0.33, 0.3), (0.36, 0.36), (0, 0.36)], trav, (1.75, 4.1, 0), 56)
    lathe([(0, 0), (0.05, 0), (0.07, 0.12), (0.04, 0.2), (0.05, 0.24)], white, (1.7, 4.1, 0.36))
    pot(-1.9, 5.9, 0, 0.32, "bush", 0.62, "bloom")
    pot(-1.0, 6.1, 0, 0.24, "olive", 0.45, None, 0.5)
    pot(0.2, 6.15, 0, 0.27, "bush", 0.5, "bloom")
    bush(P, (-3.0, 4.0, 0), (0.9, 0.8, 1.15), "bush", 460, "bloom")
    scatter([(-2.2, 3.1, 0)], [(0, 0, 1)], [1.2], P["agave"])
    # the table
    box(-1.55, 0.95, 1.15, 2.35, 0.7, 0.76, oak, 0.008)
    for x in (-1.3, 0.7):
        box(x - 0.05, x + 0.05, 1.3, 2.2, 0, 0.7, oak, 0.01)
    for x, y, r in ((-1.0, 2.75, 0.05), (0.0, 2.8, -0.12), (0.9, 2.7, -0.5), (-1.1, 0.65, 3.2), (0.15, 0.6, 3.0)):
        chair(x, y, 0, r)
    for x, y in ((-1.05, 2.05), (-0.05, 2.08), (0.6, 1.95), (-1.05, 1.42), (0.1, 1.4)):
        lathe([(0, 0.004), (0.09, 0.004), (0.145, 0.018), (0.15, 0.022), (0.14, 0.022), (0.088, 0.01), (0, 0.01)], white, (x, y, 0.76), 56)
        box(x - 0.05, x + 0.05, y - 0.08, y + 0.08, 0.773, 0.785, sand, soft=0.3, rot=0.4)
        lathe([(0, 0.004), (0.03, 0.004), (0.036, 0.1), (0.033, 0.1), (0.027, 0.01), (0, 0.01)], clear, (x + 0.19, y + 0.07, 0.76), 28)
    orange_bowl((-0.48, 1.74, 0.76), clay, fruit, 0.2, 12)
    lathe([(0, 0.0), (0.055, 0.0), (0.075, 0.08), (0.06, 0.2), (0.045, 0.24), (0.05, 0.27)], clear, (-0.86, 1.8, 0.76), 36)
    lathe([(0, 0.005), (0.05, 0.005), (0.07, 0.08), (0.062, 0.17), (0, 0.17)], M("juice", "#f2a02f", 0.1).m, (-0.86, 1.8, 0.76), 36)
    for x in (-1.7, -1.45, -0.5, -0.32, 0.5, 1.1):
        perch((x, 6.28, 3.52), rng.choice([-1.57, 1.4]) + rng.uniform(-0.4, 0.4), 1.5)
    for x, y, z, a, r in ((-1.0, 9, 3.4, 0.4, 0.5), (0.7, 10, 2.5, 2.7, -0.4), (1.1, 11, 3.9, 0.2, 0.3)):
        perch((x, y, z), a, 2.0, True, -0.2, r)
    tube([(-2.6, 6.28, 3.5), (0, 6.28, 3.49), (2, 6.28, 3.5)], 0.008, steel, 5)
    town(170, -20)
    if night:
        sea(60, -28, "#1b2b57", "#59609a")
        sky("#2c427f", "#9a97bd", 0.9, "#23252f")
        for x in np.linspace(-3, 3, 9):
            lamp((x, 3.2 + 0.5 * math.sin(x * 3), 3.2 + 0.12 * math.cos(x * 5)), 16, size=0.05)
            ball((x, 3.2 + 0.5 * math.sin(x * 3), 3.2 + 0.12 * math.cos(x * 5)), 0.035, glow("bulb", "#ffc27a", 25))
        lamp((-3.0, 5.2, 0.3), 40)
        lamp((2.0, 5.8, 0.3), 30)
        lamp((-0.3, 1.8, 1.0), 6, size=0.03)
    else:
        sea()
        sky("#5b8ed2", "#dbe7ef", 1.0)
        sun(-150, 40, 4.6, "#ffe3bd")
    camera((-0.15, -2.5, 1.72), (0, 6, 1.72), 27, shift_y=0.02)

elif view == "court":
    m = M("gravel", rough=1)
    v = m.node("TexVoronoi")
    v.inputs["Scale"].default_value = 34
    m.link(m.pos(), v.inputs["Vector"])
    m.color(m.ramp(v.outputs["Color"], [(0.2, "#b7aa92"), (0.8, "#e6dcc8")]))
    m.bump(v.outputs[0], 0.9, 0.02)
    grid(-5, 5, -5, 6, 2, 2, lambda x, y: 0 * x, m.m, False)
    box(-3.4, 3.4, 5.0, 5.3, 0, 5.6, lime)
    box(-3.5, -3.1, -5, 5.2, 0, 5.6, lime)
    box(3.1, 3.5, -5, 5.2, 0, 5.6, lime)
    for y in np.linspace(-2, 4.8, 9):
        box(-3.1, 3.1, y - 0.05, y + 0.05, 5.4, 5.6, beam)
    nests(-2.8, 2.8, 4.99, 5.2, 8, 0.6, 1.8)
    t = np.linspace(0, 1, 12)[:, None]
    tips = []
    for a, l, h in ((0.3, 1.0, 3.1), (1.5, 0.8, 3.5), (2.7, 1.2, 3.0), (3.9, 0.9, 3.4), (5.2, 1.1, 3.2)):
        q = np.array([0.0, 2.6, 0]) + t * (0, 0, h) + t**1.7 * (l * math.cos(a), l * 0.8 * math.sin(a), 0) + np.sin(t * 9 + a) * 0.05
        tube(q, np.linspace(0.075, 0.018, 12), stem, 9)
        for k in (5, 7, 9, 11):
            for _ in range(3):
                e = q[k] + rng.normal(0, 0.42, 3) + (0, 0, 0.35)
                tube([q[k], (q[k] + e) / 2 + (0, 0, 0.06), e], [0.016, 0.01, 0.005], stem, 5)
                tips.append(e)
    for e in tips:
        n = 120
        p = e + rng.normal(0, 0.3, (n, 3)) * (1, 1, 0.7)
        scatter(p, euler_from_z(rng.normal(0, 1, (n, 3)) + (0, 0, 0.5)), rng.uniform(0.7, 1.2, n), P["olive"] if rng.random() < 0.35 else P["vine"])
    curtain(P, -3.0, -0.9, 4.98, 2.2, 5.5, 210, 0.25, gaps=0.3)
    curtain(P, 1.2, 3.0, 4.98, 2.6, 5.5, 210, 0.25, gaps=0.3)
    curtain(P, 0.5, 4.8, -3.08, 1.8, 5.5, 160, 0.3, (1, 0, 0), along=(0, 1, 0), gaps=0.3)
    curtain(P, 0.5, 4.8, 3.08, 2.0, 5.5, 160, 0.3, (-1, 0, 0), along=(0, 1, 0), gaps=0.3)
    sofa(-2.3, 0.2, 3.9, 4.8, 0, 4)
    chair(1.8, 3.0, 0, -0.9, sand)
    lathe([(0, 0), (0.2, 0), (0.26, 0.3), (0.28, 0.36), (0, 0.36)], trav, (0.9, 3.3, 0), 48)
    lathe([(0, 0), (0.035, 0), (0.04, 0.09), (0.035, 0.09), (0.03, 0.01), (0, 0.01)], white, (0.92, 3.28, 0.36), 28)
    for x, y, r in ((1.9, 4.4, 0.6), (2.6, 3.9, 0.5), (-2.8, 2.9, 0.5), (0.4, 2.2, 0.35), (-0.5, 2.3, 0.3)):
        bush(P, (x, y, 0), (r, r, r * 1.1), "bush", 460, "bloom")
    scatter([(-2.5, 1.6, 0), (2.5, 1.9, 0)], [(0, 0, 0), (0, 0, 2)], [1.0, 1.2], P["agave"])
    for x, y, a, r in ((-0.3, 2.0, 2.0, 0.4), (0.9, 3.0, 0.4, -0.5)):
        perch((x, y, 2.6 + x), a, 1.6, True, -0.2, r)
    sky("#6d9bd6", "#e6edf0", 1.5)
    sun(-160, 62, 5.0, "#ffe6c4")
    camera((0.0, -4.2, 1.6), (0, 3, 2.05), 27, shift_y=0.1)

elif view in ("bedroom", "living"):
    D = 6.2
    grid(-6, 6, -6, D + 6, 2, 2, lambda x, y: 0 * x, floor, False)
    box(-6, 6, -6, D, 3.3, 3.5, lime)
    box(3.9, 4.2, -6, D, 0, 3.4, lime)
    for y in np.linspace(-4, D - 0.4, 12):
        box(-6, 6, y - 0.06, y + 0.06, 3.12, 3.3, beam)
    n = 3
    w = 1.75
    arch_wall(-5.4, 4.1, 0, 3.4, [(-4.9 + i * 2.2, -4.9 + i * 2.2 + w, 0, 1.55, True) for i in range(n if view == "bedroom" else 4)], 0.42, lime, (0, D, 0))
    # outside
    box(-9, 9, D + 3.4, D + 3.7, 0, 0.95, lime, 0.02)
    for x in (-7, -4, -1, 2):
        box(x - 0.2, x + 0.2, D + 3.0, D + 3.4, 0, 3.4, trav, 0.015)
    for y in np.linspace(D + 0.6, D + 3.3, 4):
        vine(P, [(-8, y, 3.3), (-3, y + 0.1, 3.35), (4, y, 3.3)], 0.36, 240, 0.4, 0.35)
    for x in np.arange(-7, 4, 1.1):
        pot(x, D + 3.0, 0, 0.22, rng.choice(["bush", "olive"]), 0.42, "bloom")
    chair(-3.7, D + 1.7, 0, 2.5)
    chair(-1.9, D + 1.8, 0, -2.4)
    lathe([(0, 0), (0.2, 0), (0.34, 0.4), (0.36, 0.42), (0, 0.42)], trav, (-2.8, D + 1.8, 0), 48)
    u = np.linspace(0, 1, 50)
    for x in ([-5.1, -2.95, -0.75, 1.55] if view == "bedroom" else [-5.1, 3.6]):
        q = [(x + 0.45 * (a - 0.5), D - 0.36 + 0.06 * math.sin(a * 40), z) for z in (0.02, 3.1) for a in u]
        mesh("drape", q, [(i, i + 1, 51 + i, 50 + i) for i in range(49)], sheer, smooth=True)
    if view == "bedroom":
        box(3.7, 3.9, 1.3, 5.2, 0, 1.25, oaky, 0.02)
        box(0.9, 3.4, 2.1, 4.3, 0.12, 0.34, oaky, 0.03)
        box(1.0, 3.6, 2.2, 4.2, 0.3, 0.6, linen, soft=0.3)
        g = grid(0.92, 2.9, 2.08, 4.32, 90, 90, lambda x, y: 0.63 + 0.02 * np.sin(x * 9 + 2 * np.sin(y * 4)) + 0.016 * np.sin(y * 13 + 3 * np.sin(x * 3)) - 2.6 * np.maximum(0, np.maximum(0.99 - x, np.maximum(2.17 - y, y - 4.23))), linen)
        g.modifiers.new("t", "SOLIDIFY").thickness = 0.03
        g2 = grid(0.88, 1.6, 2.03, 4.36, 60, 90, lambda x, y: 0.675 + 0.02 * np.sin(x * 14 + y * 3) - 2.8 * np.maximum(0, np.maximum(0.96 - x, np.maximum(2.13 - y, y - 4.27))), sand)
        g2.modifiers.new("t", "SOLIDIFY").thickness = 0.025
        for y in (2.7, 3.7):
            for dx, m2, k in ((0.0, linen, 0), (-0.28, sand if y < 3 else linen, 0.1)):
                q = box(-0.1, 0.1, -0.42, 0.42, -0.27, 0.27, m2, soft=1)
                q.location, q.rotation_euler = (3.42 + dx, y, 0.88 - k * 0.6), (0, 0.42 + k, rng.uniform(-0.08, 0.08))
        lathe([(0, 0), (0.22, 0), (0.24, 0.45), (0.24, 0.5), (0, 0.5)], trav, (3.4, 1.65, 0), 40)
        lathe([(0, 0), (0.06, 0), (0.1, 0.1), (0.05, 0.22), (0.06, 0.26)], clay, (3.4, 1.65, 0.5), 36)
        bush(P, (3.4, 1.65, 0.76), 0.26, "bloom", 600)
        grid(-0.6, 3.0, 1.2, 5.2, 2, 2, lambda x, y: 0 * x + 0.012, fabric("rug", "#cbbda3", 90), False)
        nests(-5.2, 3.8, D - 0.22, 3.0, 9, 0.7, 1.9)
        camera((-4.4, -3.2, 1.45), (0.55, 5.4, 1.45), 26, shift_y=0.02)
    else:
        box(-3.2, 0.6, 2.2, 3.5, 0.7, 0.77, oak, 0.01)
        for x in (-2.7, 0.1):
            lathe([(0, 0), (0.28, 0), (0.2, 0.3), (0.26, 0.7), (0, 0.7)], trav, (x, 2.85, 0), 40)
        for i, x in enumerate((-2.6, -1.7, -0.8, 0.1)):
            chair(x, 3.9, 0, 0.05 * (i - 1))
            chair(x, 1.8, 0, math.pi + 0.06 * (i - 2))
        orange_bowl((-1.3, 2.85, 0.77), clay, fruit, 0.22, 12)
        lathe([(0, 0), (0.08, 0), (0.12, 0.14), (0.06, 0.32), (0.07, 0.36)], white, (-2.1, 2.9, 0.77), 40)
        bush(P, (-2.1, 2.9, 1.2), (0.32, 0.32, 0.4), "olive", 520, "bloom")
        for x in (-2.1, -1.3, -0.5):
            tube([(x, 2.85, 3.2), (x, 2.85, 1.95)], 0.004, steel, 5)
            lathe([(0.03, 0.22), (0.12, 0.17), (0.2, 0.0), (0.195, 0.0), (0.115, 0.16), (0.03, 0.21)], straw, (x, 2.85, 1.75), 40)
        sofa(1.7, 3.7, 3.8, 4.8, 0, 3)
        box(3.55, 3.9, -1, 3.2, 0, 0.9, oaky, 0.01)
        box(3.5, 3.9, -1.05, 3.25, 0.9, 0.95, trav, 0.01)
        for i, y in enumerate((0.2, 0.7, 1.3, 2.2)):
            lathe([(0, 0), (0.07, 0), (0.11 - 0.02 * i, 0.12), (0.05, 0.22 + 0.04 * i), (0.06, 0.26 + 0.04 * i)], [clay, white][i % 2], (3.7, y, 0.95), 32)
        nests(-5.2, 3.8, D - 0.22, 3.0, 10, 0.7, 1.9)
        camera((-3.9, -3.6, 1.5), (0.1, 4.6, 1.5), 25, shift_y=0.03)
    for x, y, z, a in ((-2.7, D - 1.4, 2.35, 4.2), (-1.0, 3.0, 2.6, 3.7)):
        perch((x, y, z), a, 1.7, True, -0.1, 0.4)
    town(170, -20)
    sea()
    sky("#7fa9da", "#e6eef2", 1.9)
    sun(-42, 34, 6.0, "#ffe0b4")
    lamp((-1, -3, 2.6), 170, "#fff0dc", 3.0, (0.5, 0, 0), "AREA")

elif view == "garden":
    lawn(P, lambda x, y: np.abs(x) < 9, -3, 3, -2, 5, 900, 1.2)
    grid(-20, 20, -5, 40, 2, 2, lambda x, y: 0 * x - 0.02, M("g", "#5e7a2a", 1).m, False)
    for i, y in enumerate((4.2, 7.0, 10.2)):
        box(-1.2 - i * 0.5, 9, y, y + 0.4, 0, 1.9 + i * 0.9, trav, 0.02)
        curtain(P, -1.2 - i * 0.5, 6, y, 0, 2.1 + i * 0.9, 190, 0.35, gaps=0.25)
        box(-1.5 - i * 0.6, -1.0 - i * 0.6, y - 0.3, y + 0.5, 0, 3.3 + i * 1.2, lime, 0.02)
        vine(P, [(-1.3 - i * 0.6, y - 0.2, 3.3 + i * 1.2), (1.5, y - 0.1, 3.0 + i * 1.1), (5, y, 3.1 + i * 1.1)], 0.3, 260, 0.3, 0.3)
    for x, y, r in ((-2.4, 3.4, 0.8), (2.2, 3.5, 0.7), (1.1, 3.8, 0.5), (-0.4, 3.9, 0.45), (3.0, 2.6, 0.8)):
        bush(P, (x, y, 0), (r, r, r * 1.1), rng.choice(["bush", "vine"]), 420, "bloom")
    for x in (-1.6, 1.7):
        q = rng.normal(0, 0.25, (14, 2))
        scatter(np.c_[x + q[:, 0], 2.9 + q[:, 1], np.zeros(14)], np.c_[np.zeros((14, 2)), rng.uniform(0, 6, 14)], rng.uniform(0.8, 1.3, 14), P["spike"])
    chair(-0.62, 2.2, 0, 0.5)
    chair(0.75, 2.3, 0, -0.55)
    lathe([(0, 0), (0.18, 0), (0.24, 0.3), (0.26, 0.36), (0, 0.36)], trav, (0.05, 2.0, 0), 48)
    lathe([(0, 0), (0.035, 0), (0.04, 0.1), (0.037, 0.1), (0.03, 0.01), (0, 0.01)], M("juice", "#f2a02f", 0.1).m, (0.02, 1.95, 0.36), 28)
    perch((0.14, 2.05, 0.36), 2.4, 1.4)
    vine(P, [(1.0, -0.7, 0.2), (0.95, -0.6, 1.2), (0.8, -0.7, 2.5)], 0.22, 500, 0.9)
    palm(P, (-3.6, 8, 0), 5.6, (0.3, 0))
    cypress(P, (-4.6, 10, 0), 6.0)
    sky("#7ba4d8", "#f0e6d6", 1.0)
    sun(-118, 32, 5.0, "#ffd9a4")
    camera((0.1, -2.2, 1.3), (0.05, 3, 1.35), 32, shift_y=0.06, focus=4.5, fstop=1.4)

elif view in ("rafter", "ledge", "lintel"):
    box(-2, 2, 0, 0.3, -2, 2, lime if view != "lintel" else trav)
    if view == "rafter":
        box(-2, 2, -1.2, 0.1, 0.62, 0.68, oak)
        for x in np.arange(-1.4, 1.5, 0.56):
            box(x - 0.05, x + 0.05, -1.2, 0.05, 0.44, 0.62, beamy, 0.006)
        nest((-0.02, 0, 0.36), MUD, 1.7, straw)
        nest((0.56, 0, 0.38), MUD, 1.5, straw)
        nest((-0.56, 0, 0.38), MUD, 1.5, straw)
        perch((-0.04, -0.13, 0.355), -1.2, 1.35)
        perch((0.62, -0.1, 0.38), -2.2, 1.2)
        perch((0.27, -0.34, 0.15), 2.6, 1.5, True, -0.5, 0.5)
        curtain(P, -1.0, 1.0, -0.02, -1.3, -0.3, 420, 0.45, thickness=0.05, gaps=0.25)
        sun(-150, 34, 5.0, "#ffe0b8")
        camera((0.12, -2.1, -0.38), (0.02, 0, 0.05), 45, focus=2.05, fstop=3.2)
    elif view == "ledge":
        box(-2, 2, -0.24, 0.05, -0.16, -0.08, trav, 0.008)
        arch_wall(-1.6, 1.6, -0.08, 1.7, [(-0.42, 0.42, -0.08, 0.3, True)], 0.24, lime, (0, -0.12, 0))
        n0 = nest((0, -0.02, 0.0), MUD, 2.1, straw)
        n0.location[2] = 0.06
        perch((-0.02, -0.17, 0.06), -1.75, 1.5)
        perch((0.27, -0.18, -0.08), -2.5, 1.45)
        vine(P, [(-0.62, -0.28, -1.2), (-0.6, -0.27, 0), (-0.5, -0.27, 0.7), (0, -0.27, 0.98), (0.6, -0.27, 0.86)], 0.09, 620, 0.5)
        pot(0.62, -0.2, -0.08, 0.07, "olive", 0.14)
        sun(-125, 42, 5.0, "#ffe3bd")
        camera((0.1, -2.5, 0.22), (0.0, 0, 0.1), 46, focus=2.4, fstop=3.5)
    else:
        box(-2, 2, -0.35, 0.05, 0.5, 0.86, beam, 0.012)
        box(-0.75, 0.75, -0.03, 0.4, -2, 0.5, M("dark", "#29241e", 1).m)
        for x in (-0.95, 0.95):
            box(x - 0.2, x + 0.2, -0.22, 0.05, -2, 0.5, trav, 0.01)
        for x, k in ((-0.42, 1.6), (0.0, 1.7), (0.42, 1.6)):
            nest((x, -0.03, 0.42), MUD, k, straw)
        for x, a in ((-0.4, -1.3), (0.45, -1.9)):
            perch((x, -0.16, 0.415), a, 1.3)
        tube([(-1.2, -0.45, -0.18), (0, -0.45, -0.235), (1.2, -0.45, -0.18)], 0.005, steel, 6)
        for x, a in ((-0.3, -1.2), (-0.14, -1.5), (0.02, -1.9), (0.3, 1.4)):
            perch((x, -0.45, -0.23), a, 1.35)
        curtain(P, -1.2, -0.72, -0.24, -1.4, 0.9, 480, 0.45, thickness=0.05, gaps=0.2)
        curtain(P, 0.8, 1.2, -0.24, -1.4, 0.4, 480, 0.45, thickness=0.05, gaps=0.2)
        sun(-140, 36, 5.0, "#ffe0b8")
        camera((0.05, -2.6, -0.2), (0.0, 0, 0.0), 45, focus=2.3, fstop=3.5)
    sky("#7fa9da", "#efe8dc", 1.1)

elif view == "wire":
    for k, z in enumerate((1.9, 1.62, 1.3)):
        x = np.linspace(-6, 6, 60)
        y = 2.2 + 0.4 * k
        q = np.c_[x, np.full(60, y), z - 0.18 * np.cos(x / 6 * 1.57)]
        tube(q, 0.006, steel, 6)
        n = (11, 8, 5)[k]
        for a in np.sort(rng.uniform(-2.4, 2.2, n)):
            perch((a, y, z - 0.18 * math.cos(a / 6 * 1.57) + 0.004), rng.choice([-1.57, 1.57], p=[0.7, 0.3]) + rng.uniform(-0.6, 0.6), 1.45)
    for x, y, z, a, r in ((-2.1, 3.4, 2.7, 0.2, 0.4), (0.6, 4, 2.75, 2.8, -0.3), (2.3, 3.6, 2.3, 3.4, 0.5), (1.6, 3, 0.75, 0.1, 0.2)):
        perch((x, y, z), a, 1.7, True, -0.2, r)
    vine(P, [(2.6, 2.4, -0.5), (2.5, 2.4, 1.2), (2.7, 2.4, 3.0)], 0.3, 420, 0.6)
    box(2.45, 2.85, 2.5, 2.9, -2, 3, lime)
    sea()
    sky("#5b8ed2", "#e4ebef", 1.0)
    sun(-135, 36, 5.0, "#ffdcb0")
    camera((0, -1.6, 1.25), (0, 3, 1.38), 32, focus=3.9, fstop=2.8)

elif view == "mud":
    m = M("wet", "#6e5338", 0.35)
    m.color(m.ramp(m.noise(5, 6), [(0.3, "#4c3825"), (0.7, "#8b6c4a")]))
    m.bump(m.noise(22, 8, 0.7), 0.8, 0.02)
    grid(-3, 3, -1.5, 5, 220, 220, lambda x, y: 0.03 * np.sin(x * 3.1 + np.sin(y * 2)) + 0.03 * np.sin(y * 2.3 + x) + 0.008 * np.sin(x * 21 + y * 17) + 0.02 * np.maximum(0, y - 1.5) ** 2, m.m)
    grid(-3, 3, -1.5, 5, 2, 2, lambda x, y: 0 * x + 0.002, water("puddle", "#d8e6ea", 0.12, 2.5), False)
    for x, y, a in ((-0.42, 0.42, -0.5), (-0.05, 0.75, -2.4), (0.33, 0.35, 2.7), (0.62, 0.9, -2.0), (-0.8, 1.1, 0.2)):
        z = 0.03 * math.sin(x * 3.1 + math.sin(y * 2)) + 0.03 * math.sin(y * 2.3 + x)
        perch((x, y, max(z, 0) + 0.005), a, 1.5)
    perch((0.05, 0.5, 0.42), 2.9, 1.5, True, -0.2, 0.5)
    for x in np.arange(-2.6, 2.7, 0.36):
        bush(P, (x, 2.7 + rng.normal(0, 0.2), 0), rng.uniform(0.2, 0.42), rng.choice(["bush", "vine", "olive"]), 520, "bloom")
    lawn(P, lambda x, y: y > 1.7 + 0.2 * np.sin(x * 4), -2.6, 2.6, 1.5, 3.2, 2600, 1.2)
    box(-4, 4, 3.6, 3.9, -0.1, 1.5, trav, 0.01)
    sky("#7fa9da", "#efe6d6", 1.0)
    sun(-120, 30, 5.0, "#ffd7a2")
    camera((0, -1.25, 0.42), (0, 0.9, 0.12), 40, focus=1.85, fstop=2.2)

render(o, "/tmp/room.png")
