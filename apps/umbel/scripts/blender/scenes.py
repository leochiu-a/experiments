"""The photographs: blender -b -P scenes.py -- --view lawn --out lawn.png [--scale 0.3 --samples 32]"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import garden as g  # noqa: E402
from furniture import PIECES, Shop, build, kit  # noqa: E402
from kit import TAU  # noqa: E402

o = kit.args()
view = o["view"]
WIDE = (2400, 1500)
SIZE = dict(lawn=WIDE, border=WIDE, pond=WIDE, compost=WIDE, signs=WIDE, bench=(728, 1008), portrait=(720, 720), leader=(1328, 1386),
            draw=(1320, 752), build=(1320, 752), fit=(1320, 752), note_reading=(900, 1100), note_bridge=(900, 1100))
s, _ = kit.reset(*SIZE[view], 110, False, float(o.get("exposure", 0.35)))
s.cycles.max_bounces = 6


def put(name, *a, **k):
    return build(name, *a, **k)


if view == "lawn":
    kit.sky("#8fb7dd", "#e9eed8", 0.9, "#5b6a3a")
    kit.sun(-62, 34, 4.6, "#ffe7bd", 1.2)
    h = g.ground("#2b2d16", "#4d5a26", 1.0, flat=[(0.3, 0, 1.4)])
    clear = [(0.3, 0, 1.15), (0.2, -1.6, 0.7), (0.0, -3.4, 0.9)]
    g.strew(g.moss(), 26000, (-9, 9), (-4, 12), h, (0.8, 1.6), near=1.4)
    g.strew(g.grass(), 2600, (-11, 11), (1.4, 16), h, (0.7, 1.25), clear, near=1.5)
    g.strew(g.grass("front", long=(0.7, 1.5)), 220, (-5, 5), (-2.6, 1.4), h, (0.6, 1.1), [(0.3, 0, 1.5), (0.1, -2, 1.5)])
    g.strew(g.clover(), 420, (-6, 6), (-2.4, 6), h, (0.7, 1.2), [(0.3, 0, 1.3), (0.2, -1.8, 0.9)])
    g.strew(g.daisy(), 26, (-5, 6), (1.2, 7), h, (0.8, 1.1), clear, tilt=0.12)
    put("longlegs-bench", (0.3, 0, 0), 0.32)
    g.ladybird((0.62, 0.06, 0.48), 0.5, 0.14)
    kit.camera((-0.5, -4.6, 0.95), (0.25, 0, 0.72), 44, focus=4.6, fstop=0.9)

if view == "border":
    kit.sky("#4a5a92", "#eda58c", 0.95, "#2a2622")
    kit.sun(-140, 14, 3.2, "#ffa873", 3)
    h = g.ground("#1d1712", "#3b2c20", 0.8, flat=[(0, 0, 1.8)])
    clear = [(0, 0, 1.5), (0, -1.5, 1.2), (0, -3, 1.0)]
    g.strew(g.pebbles("#6d665d", "#a79c8c"), 2600, (-5, 5), (-4, 3), h, (0.25, 1.0), near=1.2)
    g.strew(g.moss(), 6000, (-9, 9), (0.6, 10), h, (0.8, 1.7))
    g.strew(g.grass("stems", [(0, "#24451f"), (1, "#5a7f3a")], (1.8, 3.4), 0.09), 900, (-10, 10), (1.1, 13), h, (0.7, 1.3), clear)
    g.strew(g.daisy("#e8654a", "#3a1d1d", "coral", (1.8, 3.1), 16, 0.42), 46, (-8, 8), (1.4, 9), h, (0.8, 1.25), clear, tilt=0.1)
    g.strew(g.daisy("#f3c5a4", "#8a4a20", "peach", (1.2, 2.4), 12, 0.3), 40, (-8, 8), (1.2, 8), h, (0.8, 1.2), clear, tilt=0.12)
    put("bee-shelter", (0.35, 0.2, 0), 0.25)
    put("moth-lamp", (-1.35, -0.35, 0), 0.2)
    kit.lamp((-1.03, -0.42, 1.76), 26, "#ffc06a", 0.09)
    kit.lamp((0.35, 0.1, 1.45), 9, "#ffb562", 0.2)
    g.snail((1.75, -0.95, 0.02), 0.35, 0.3)
    kit.camera((-0.75, -5.6, 0.85), (0.1, 0, 1.12), 42, focus=5.6, fstop=1.1)

if view == "pond":
    kit.sky("#6fa3cf", "#dfe9ec", 0.9, "#1f3a40")
    kit.sun(58, 36, 3.8, "#fff0d2", 1)
    kit.box(-30, 30, -10, 60, -2, -1.2, kit.M("bed", "#16302f", 1).m)
    h = lambda X, Y: np.asarray(X) * 0.0
    kit.box(-30, 30, -10, 60, -0.01, 0.0, kit.water("pond", "#9fd0cf", 0.22, 0.7))
    bank = lambda X, Y: np.asarray(X) * 0 + 0.0
    g.strew(g.grass("reeds", [(0, "#35602a"), (0.6, "#6f9a40"), (1, "#a9b765")], (2.4, 4.6), 0.1), 900, (-14, 14), (6, 13), bank, (0.8, 1.3), near=0.8)
    g.strew(g.grass("edge", [(0, "#35602a"), (1, "#7fa948")], (1.6, 3.0), 0.09), 60, (-5, -2.4), (-0.6, 3), bank, (0.8, 1.2))
    for i in range(34):
        x, y = g.r.uniform(-7, 7), g.r.uniform(-2.2, 6)
        if abs(x - 0.4) > 1.75 or y > 1.5 or y < -1.3:
            g.lily((x, y, 0.005), g.r.uniform(0.3, 0.85), g.r.uniform(0, TAU))
    fl = g.daisy("#f6dfe6", "#f0c23c", "lotus", (0.12, 0.2), 22, 0.36)
    g.strew(fl, 9, (-5, 5), (0.8, 5.5), h, (0.9, 1.3), [(0.4, 0.2, 1.9)])
    put("newt-jetty", (0.4, 0, -0.12), 0.18)
    put("frog-chair", (0.2, 0.0, 0.46), 0.18 + 0.5, paint="#e2512f", size=0.78)
    put("lifebuoy-post", (1.95, 0.75, -0.1), 0.1)
    kit.camera((-0.7, -5.2, 1.5), (0.3, 0, 0.72), 44, focus=5.3, fstop=1.4)

if view == "compost":
    kit.sky("#b9c0b4", "#efdcb4", 0.75, "#3a2a1c")
    kit.sun(52, 24, 4.4, "#ffcf8e", 1.2)
    h = g.ground("#22170f", "#4a3422", 1.4, flat=[(-0.5, 0.2, 1.1), (1.0, 0.4, 0.8)])
    clear = [(-0.5, 0, 0.8), (0.95, 0.3, 0.7), (0.7, -0.7, 0.75), (0.5, -1.7, 0.7), (0.3, -2.7, 0.7)]
    d = g.dead_leaves()
    g.strew(d, 900, (-9, 9), (-3.2, 11), h, (0.35, 1.0), clear, 0.05, 0.55, 1.1)
    g.strew(d, 700, (-5, 5), (-3, 3), h, (0.15, 0.4), [(-0.5, 0, 0.6), (0.95, 0.3, 0.5)], 0.03, 0.5)
    g.strew(g.moss(), 5000, (-7, 7), (-3, 8), h, (0.7, 1.4))
    g.strew(g.grass("dry", [(0, "#7f6a35"), (1, "#c7ae6a")], (1.4, 2.8)), 420, (-10, 10), (2.2, 12), h, (0.7, 1.2))
    for q in ((-2.0, 0.9, 1.25, "#b4472a", (0.1, 0)), (-2.45, 0.6, 0.75, "#c15a35", (-0.12, 0)), (2.45, 1.3, 1.6, "#a8683a", (0.15, 0.1)), (-1.75, 0.2, 0.42, "#c96a40", (0.05, 0))):
        g.mushroom((q[0], q[1], float(h(q[0], q[1]))), q[2], q[3], q[4])
    put("beetle-hotel", (-0.5, 0.2, 0), 0.22, size=1.15)
    put("leaf-bin", (1.0, 0.4, 0), 0.2, paint="#e2512f")
    g.ladybird((-0.02, -0.75, float(h(0, -0.75)) + 0.02), 2.6, 0.15)
    kit.camera((0.2, -4.7, 0.9), (0.15, 0, 0.82), 42, focus=4.8, fstop=1.0)

if view == "signs":
    kit.sky("#a9b9b9", "#e4e6d6", 1.0, "#2f3a2c")
    kit.sun(38, 30, 3.6, "#fff0cf", 1.5)
    h = g.ground("#24281a", "#46482c", 1.6, flat=[(0.9, 0.2, 0.9), (-1.3, 0.5, 0.4)])
    clear = [(0.9, 0, 0.9), (0.5, -1.6, 0.9), (0.2, -3, 0.9)]
    g.strew(g.moss(), 24000, (-9, 9), (-3.6, 10), h, (0.9, 1.9), near=1.3)
    P = kit.plants()
    g.strew(P["frond"], 70, (-9, 9), (1.4, 11), h, (0.55, 1.0), clear, 0.0, 0.5)
    g.strew(P["frond"], 7, (-4.2, -2.4), (-1.2, 1), h, (0.45, 0.7), clear, 0.0, 0.4)
    g.strew(g.pebbles("#7c8078", "#b9bcae"), 160, (-5, 5), (-2.8, 4), h, (0.8, 4.2), [(0.9, 0, 1.0), (-1.3, 0.5, 0.5)])
    g.strew(g.clover(), 160, (-6, 6), (-2, 5), h, (0.6, 1.0), clear)
    g.strew(g.grass("wood", [(0, "#2f4a2c"), (1, "#7d955c")], (3.0, 5.2), 0.16), 420, (-16, 16), (8, 16), h, (0.8, 1.3))
    put("map-board", (0.9, 0.2, 0), 0.1)
    put("finger-post", (-1.3, 0.5, 0), 0.12)
    kit.camera((-0.3, -5.0, 1.0), (0.15, 0, 1.2), 42, focus=5.1, fstop=1.0)

if view == "leader":
    kit.sky("#8fa3ad", "#dfe0d3", 0.95, "#39443c")
    kit.sun(70, 30, 2.6, "#fff0d6", 3)
    kit.box(-60, 60, 1.5, 120, -0.61, -0.6, kit.water("lake", "#a9c4c4", 0.5, 0.5))
    kit.box(-60, 60, 1.5, 120, -2.6, -2.5, kit.M("bed", "#2c4848", 1).m)
    base = g.ground("#3a3322", "#6a6038", 1.5, (-9, 9), (-6, 3.4), 0.0, [(0.55, 0.1, 0.6)])
    h = lambda X, Y: base(X, Y)
    clear = [(0.55, 0, 0.6), (0.4, -1.4, 0.5)]
    g.strew(g.moss(), 15000, (-5, 5), (-3.6, 3.3), h, (0.9, 1.7), near=1.2)
    g.strew(g.grass("low", [(0, "#5b7430"), (1, "#c0b765")], (0.5, 1.1)), 420, (-5, 5), (-2.5, 3.2), h, (0.5, 1.0), clear)
    g.strew(g.pebbles(), 90, (-4, 4), (-2.6, 3.2), h, (0.8, 4.5), clear)
    g.strew(g.grass("far", [(0, "#46603a"), (1, "#8a9a5c")], (2.2, 4.4), 0.12), 900, (-32, 32), (26, 34), lambda X, Y: np.asarray(X) * 0 - 0.6, (0.8, 1.5))
    put("pond-lectern", (0.55, 0.1, 0), -0.42)
    g.snail((-0.62, -0.7, float(h(-0.62, -0.7)) + 0.08), math.pi - 0.3, 0.3)
    kit.camera((-0.45, -3.7, 1.45), (0.14, 0, 0.86), 38, focus=3.8, fstop=1.8)

if view == "portrait":
    kit.sky("#9db98a", "#e2e6c6", 0.8, "#2f3f24")
    kit.sun(-140, 42, 4.0, "#fff0d2", 3)
    h = g.ground("#2b3018", "#4c5a28", 0.4)
    g.strew(g.moss(), 9000, (-4, 4), (-1.4, 6), h, (0.7, 1.4))
    g.strew(g.grass(), 700, (-7, 7), (2.4, 9), h, (0.8, 1.3))
    g.snail((0.25, 0, float(h(0, 0)) + 0.03), 0.55, 1.0)
    kit.camera((-1.0, -4.4, 1.15), (-0.12, -0.1, 0.86), 62, focus=4.35, fstop=1.4)

if view in ("bench", "draw", "build"):
    kit.sky("#cfd8dd", "#f3ece0", 0.55, "#5b4a3a")
    kit.sun(-120, 38, 3.4, "#ffeed2", 2)
    shop = Shop("#e2512f")
    shop.glow = None
    top = kit.wood("table", "#8d6a4b", "#c6a079", 0, 0.6) if view != "draw" else kit.fabric("mat", "#1f5240", 90, "#1a4636")
    kit.box(-6, 6, -4, 6, -0.4, 0, top)
if view in ("bench", "build"):
    # Slats on the bench, a drill at work on the first of them.
    for i in range(5):
        shop.slab((0.1 * (i % 2), 0.02 + i * 0.47, 0.13), (5.2, 0.42, 0.26), shop.wood, (0, 0, 0.015 * (i % 3 - 1)))
    for x in (-1.6, -0.55):
        shop.turned([(0, 0.004), (0.075, 0.004), (0.075, 0.0)], shop.ink, (x, 0.02, 0.262), 24)
    steel = shop.steel
    turns = np.linspace(0, 1, 80)
    kit.lathe([(0.012, 0.0), (0.05, 0.07), (0.05, 0.62), (0, 0.62)], steel, (0.5, 0.02, 0.2), 20)
    for q in (0, math.pi):
        kit.tube(np.c_[0.5 + 0.052 * np.cos(turns * 22 + q), 0.02 + 0.052 * np.sin(turns * 22 + q), 0.24 + turns * 0.5], 0.02, steel, 8)
    kit.lathe([(0.06, 0.0), (0.13, 0.12), (0.17, 0.2), (0.17, 0.62), (0.24, 0.66), (0.24, 1.6), (0, 1.6)], shop.ink, (0.5, 0.02, 0.8), 36)
    for a in range(3):
        kit.box(-0.012, 0.012, -0.18, -0.16, 1.05, 1.36, steel, 0, 0).location.x += 0.5
    # what comes out of the hole
    c = kit.collection("chips")
    for i in range(5):
        t = np.linspace(0, 1, 12)
        a = t * g.r.uniform(4, 9)
        p = np.c_[0.045 * np.cos(a), 0.045 * np.sin(a), t * 0.12]
        w = np.array([0, 0, 0.028])
        v = np.r_[p - w, p + w]
        kit.mesh(f"chip{i}", v, [(k, k + 1, 13 + k, 12 + k) for k in range(11)], kit.M("chip", "#a97a62", 0.8).m, smooth=True, coll=c)
    n = 420
    a, d = g.r.uniform(0, TAU, n), np.abs(g.r.normal(0, 0.26, n)) + 0.06
    kit.scatter(np.c_[0.5 + d * np.cos(a), 0.02 + d * np.sin(a) * 0.72, np.full(n, 0.275) + 0.05 * np.exp(-d * 9)], g.r.uniform(0, TAU, (n, 3)), g.r.uniform(0.35, 1.1, n), c)
    if view == "build":
        kit.camera((-0.5, -2.7, 1.35), (0.28, 0.1, 0.45), 48, focus=2.95, fstop=1.2)
    else:
        kit.camera((-0.75, -2.3, 1.5), (0.4, 0.1, 0.36), 38, focus=2.9, fstop=1.4)

if view == "draw":
    paper = kit.M("paper", "#f3eee2", 0.85).m
    line = kit.M("line", "#2b2b2f", 0.7).m
    kit.box(-0.92, 1.5, -0.95, 0.85, 0.0, 0.008, paper, rot=-0.16)
    import json

    d = json.loads(Path(o["drawings"]).read_text())["longlegs-bench"]["views"]["whole"]
    import re

    from mathutils import Matrix

    spin = Matrix.Translation((0.27, 0.0, 0.012)) @ Matrix.Rotation(-0.16, 4, "Z") @ Matrix.Scale(0.0105, 4)
    pen = [(c, float(x), float(y)) for c, x, y in re.findall(r"([ML])([-\d.]+) ([-\d.]+)", d["d"])]
    last = None
    for c, x, y in pen:
        p = spin @ __import__("mathutils").Vector((x - d["w"] / 2, d["h"] / 2 - y, 0))
        if c == "L":
            kit.tube([last, p], 0.0042, line, 5)
        last = p
    # a pencil, and badges cut out for a sign system
    body = kit.M("pencil", "#f0b429", 0.35).m
    a = kit.lathe([(0, 0), (0.02, 0.06), (0.062, 0.26), (0.062, 2.2), (0, 2.2)], body, (0.45, -0.72, 0.075), 6, smooth=False)
    a.rotation_euler = (0, math.pi / 2, 0.62)
    b = kit.lathe([(0, 0), (0.021, 0.065)], line, (0.45, -0.72, 0.075), 6, smooth=False)
    b.rotation_euler = a.rotation_euler
    b.scale = (1.06, 1.06, 1.0)
    white = shop.cream
    for i in range(13):
        x, y = -1.3 + g.r.normal(0, 0.24), 0.15 + g.r.normal(0, 0.34)
        z = 0.02 + 0.052 * (i % 4)
        old = shop.turn
        shop.turn = Matrix.Translation((x, y, z)) @ Matrix.Rotation(g.r.uniform(-0.1, 0.1), 4, "X") @ Matrix.Rotation(g.r.uniform(0, TAU), 4, "Z")
        shop.turned([(0, 0), (0.24, 0), (0.25, 0.01), (0.25, 0.04), (0.24, 0.05), (0, 0.05)], white, n=44)
        for q in (-0.7, 0.7):
            shop.slab((0.04 * (1 if q > 0 else -1), 0.05, 0.053), (0.035, 0.16, 0.006), shop.ink, (0, 0, q))
        shop.slab((0, -0.01, 0.053), (0.035, 0.24, 0.006), shop.ink)
        shop.turn = old
    kit.camera((-0.45, -2.7, 2.3), (-0.2, -0.05, 0.0), 40, focus=3.5, fstop=1.6)

if view == "fit":
    kit.sky("#a9c0c9", "#ecebdc", 0.8, "#40382a")
    kit.sun(-120, 40, 4.0, "#ffeccb", 1.5)
    h = g.ground("#33281b", "#5f4c33", 0.5, flat=[(0, 0, 0.6)])
    g.strew(g.pebbles("#7d786c", "#c9c2b2"), 5200, (-3, 3.4), (-2.4, 4), h, (0.25, 0.9), near=1.2)
    g.strew(g.moss(), 1800, (-5, 5), (0.9, 5), h, (0.8, 1.5))
    g.strew(g.grass("behind", long=(0.8, 1.7)), 900, (-7, 7), (1.8, 9), h, (0.7, 1.4))
    put("longlegs-bench", (0.75, 0.55, 0.0), 0.72, paint="#3f78ad", size=1.5)
    for x, y in ((-0.2, -0.45), (-0.05, -0.3)):
        kit.lathe([(0.03, 0), (0.03, 0.14), (0.085, 0.14), (0.085, 0.2), (0.05, 0.215), (0, 0.215)], kit.M("bolt", "#c4c6c6", 0.28, Metallic=0.95).m, (x, y, 0.02 + float(h(x, y))), 6, smooth=False)
    g.ladybird((-0.75, -0.42, float(h(-0.75, -0.42)) + 0.07), -2.2, 0.17)
    kit.camera((-0.9, -3.1, 1.15), (-0.05, 0.1, 0.42), 46, focus=3.2, fstop=1.3)

if view == "note_reading":
    kit.sky("#5f97c9", "#cfe0ea", 1.0, "#334238")
    kit.sun(-60, 40, 4.2, "#fff0d0", 1)
    h = g.ground("#6b4a26", "#a9793a", 1.2, y=(-6, 3.4), flat=[(0, 0, 0.7)])
    kit.box(-60, 60, 2.6, 90, -0.12, -0.11, kit.water("lake", "#5f9ac0", 0.5, 0.6))
    kit.box(-60, 60, 3, 90, -2.6, -2.5, kit.M("bed", "#123f5c", 1).m)
    g.strew(g.pebbles("#8a6a43", "#c79a5a"), 1400, (-4, 4), (-2.6, 3), h, (0.4, 2.6), [(0, 0, 0.7)])
    g.strew(g.moss("rust", [(0, "#7d5a1f"), (1, "#c99a3c")]), 4200, (-4, 4), (-3, 3), h, (0.6, 1.4))
    put("pond-lectern", (0, 0.1, 0), 0.45)
    kit.camera((-0.4, -4.0, 1.65), (0.0, 0, 0.72), 44, focus=4.2, fstop=2)

if view == "note_bridge":
    kit.sky("#93a79c", "#dfe4d0", 0.8, "#26301f")
    kit.sun(30, 38, 3.4, "#fff1d0", 2)
    h = g.ground("#23251a", "#454a2f", 1.2)
    g.strew(g.moss(), 15000, (-6, 6), (-3, 9), h, (0.8, 1.7))
    P = kit.plants()
    g.strew(P["frond"], 46, (-7, 7), (1.9, 9), h, (0.5, 0.95), (), 0, 0.5)
    g.strew(g.pebbles(), 900, (-3, 3), (-3, 1), h, (0.4, 2.4))
    g.strew(g.grass("wood", [(0, "#2f4a2c"), (1, "#8aa060")], (3.0, 5.4), 0.16), 460, (-14, 14), (7, 14), h, (0.8, 1.3))
    g.mushroom((1.35, 1.0, 0), 1.5, "#b9542f", (0.1, 0))
    g.mushroom((1.75, 0.6, 0), 0.8, "#c96a40", (-0.05, 0))
    put("root-bridge", (-0.1, 0.1, 0.0), 0.95, paint="#e2512f")
    kit.camera((-0.7, -5.0, 1.35), (0.05, 0, 0.78), 48, focus=4.9, fstop=1.3)

kit.render(o, f"{view}.png")
