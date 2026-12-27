"""The floor under the bed at the end of the day, and the railway on it.

blender -b -P yard.py -- --view film|tall --out <folder> [--from 0 --to 96 --every 1] [--scale .5]
blender -b -P yard.py -- --view <picture> --out x.png [--scale .5]
blender -b -P yard.py -- --view wires --out <folder>     the scan: wires.bin, points.bin and scan.json
"""
import json
import math
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [here, os.path.join(here, "../../../eave/scripts/blender")]
import bpy
import numpy as np
from kit import *  # noqa: F403
from mathutils import Euler, Matrix, Vector
from toys import *  # noqa: F403

import flight

o = args()
view = o.get("view", "film")
SIZE = dict(film=(1440, 900), tall=(720, 1280), ground=(2400, 2400), sprites=(640, 256), loop=(1200, 800), shed=(1200, 800), floor=(1200, 800), night=(2000, 1200), signal=(1400, 1000), tunnel=(1400, 1000), buffers=(1400, 1000), wires=(8, 8))
FILMS, ABOVE = ("film", "tall", "wires"), ("ground", "loop", "shed", "floor")
s, stash = reset(*SIZE[view], 32, view == "sprites", exposure=0.35)
s.cycles.max_bounces = 5
s.render.use_persistent_data = True
r = np.random.default_rng(5)
p = paints()

# ---------------------------------------------------------------- the floor
b = M("boards", rough=0.42)
k = b.node("TexBrick", offset=0.37)
for q, v in {"Scale": 1, "Mortar Size": 0.018, "Brick Width": 17.0, "Row Height": 2.3, "Mortar Smooth": 0.3}.items():
    k.inputs[q].default_value = v
k.inputs["Color1"].default_value, k.inputs["Color2"].default_value, k.inputs["Mortar"].default_value = rgb("#85644c"), rgb("#9c7a5c"), rgb("#1f1612")
b.link(b.pos(), k.inputs["Vector"])
st = b.node("Mapping")
st.inputs["Scale"].default_value = (0.09, 1.5, 1)
b.link(b.pos(), st.inputs[0])
grain = b.noise(1.6, 8, 0.68, st.outputs[0], 1.3)
b.color(b.mul(k.outputs[0], b.ramp(grain, [(0.3, "#8a7468"), (0.62, "#ffffff")]), 0.9))
b.bump(grain, 0.16, 0.03)
dust = b.ramp(b.noise(0.5, 6, 0.7), [(0.35, "#555555"), (0.7, "#a0a0a0")])
b.link(dust, b.b.inputs["Roughness"])
mesh("floor", [(-90, -60, 0), (90, -60, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)], b.m)

ALL = []  # (toy, matrix, group) for the scan


def put(toy, at=(0, 0, 0), turn=0.0, group="still", bevel=0.018, scan=True, show=True):
    ob = toy.build(bevel) if show else None
    mat = Matrix.Translation(at) @ Euler((0, 0, turn)).to_matrix().to_4x4()
    if ob:
        ob.matrix_world = mat
    if scan:
        ALL.append((toy, np.array(mat), group))
    return ob


def block(x, y, z, l, w, h, turn, mat, face=None):
    t = Toy("block")
    t.box(-l / 2, l / 2, -w / 2, w / 2, 0, h, mat)
    if face:
        t.box(-l / 2 + 0.12, l / 2 - 0.12, -w / 2 - 0.012, -w / 2, 0.12, h - 0.12, face, wire=False)
        t.box(-l / 2 + 0.12, l / 2 - 0.12, -w / 2 + 0.12, w / 2 - 0.12, h, h + 0.012, face, wire=False)
    put(t, (x, y, z), turn, bevel=0.05)


PALE = [wood(f"pale{i}", a, c, 0, 0.6) for i, (a, c) in enumerate((("#a5764a", "#d6ac78"), ("#8f6440", "#c39a68"), ("#b98d5e", "#e2c08f")))]
SPOT = M("domino", "#1d1a1f", 0.3).m
PIP = M("pip", "#efe6d2", 0.5).m
LABEL = [M(f"label{i}", c, 0.7).m for i, c in enumerate(("#c0392b", "#e0a030", "#355c7d", "#4b7f5b"))]


def stack(x, y, n, turn=0.0, seed=0):
    """Matchboxes and bricks, piled like freight."""
    q = np.random.default_rng(seed)
    z = 0.0
    for i in range(n):
        l, w, h = (3.4, 1.7, 1.15) if q.random() < 0.6 else (2.6, 1.7, 1.3)
        match = q.random() < 0.45
        block(x + q.uniform(-0.15, 0.15), y + q.uniform(-0.12, 0.12), z, l, w, h, turn + q.uniform(-0.09, 0.09), p["card"] if match else PALE[q.integers(3)], LABEL[q.integers(4)] if match else None)
        z += h


def domino(x, y, turn, z=0.0):
    t = Toy("domino")
    t.box(-0.8, 0.8, -0.4, 0.4, 0, 0.26, SPOT)
    q = np.random.default_rng(int(abs(x * 77 + y * 31)))
    for side in (-0.4, 0.4):
        for dx, dy in [(0, 0), (-0.2, -0.2), (0.2, 0.2), (-0.2, 0.2), (0.2, -0.2)][: q.integers(1, 6)]:
            t.cyl(0.06, 0.255, 0.265, (side + dx, dy, 0), "z", PIP, n=12, wire=False)
    t.box(-0.015, 0.015, -0.32, 0.32, 0.26, 0.265, PIP, wire=False)
    put(t, (x, y, z), turn, bevel=0.05)


def marble(x, y, q, color):
    t = Toy("marble")
    t.turned([(q * math.sin(a), q - q * math.cos(a)) for a in np.linspace(0.04, math.pi - 0.04, 17)], (0, 0, 0), "z", M("glass" + color, color, 0.03, Transmission_Weight=0.85, IOR=1.5).m, n=36, rings=(4, 8, 12), ribs=6)
    put(t, (x, y, 0), bevel=0)


def fluff(x, y, size, seed, strands=260):
    """What lives under beds."""
    q = np.random.default_rng(seed)
    c = bpy.data.curves.new("fluff", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution = "3D", 0.0045, 0
    for _ in range(strands):
        n = 26
        a = np.cumsum(q.normal(0, 0.5, (n, 3)), 0) * 0.17
        a = (a - a.mean(0) + q.normal(0, 0.28, 3)) * size
        a[:, 2] = np.abs(a[:, 2] * 0.7) + 0.03
        sp = c.splines.new("POLY")
        sp.points.add(n - 1)
        sp.points.foreach_set("co", np.c_[a, np.ones(n)].ravel())
    ob = link(bpy.data.objects.new("fluff", c))
    ob.location = (x, y, 0)
    m = bpy.data.materials.get("fluff") or M("fluff", "#cfc4bd", 0.95).m
    c.materials.append(m)


def shoebox(x0, x1, y0, y1, doors):
    """The engine shed: a shoebox with doors cut in it, the lid for a roof."""
    t = Toy("shed")
    h, card = 4.0, M("shoebox", "#7f5a45", 0.88).m
    lid = M("lid", "#8c3b2c", 0.75)
    lid.bump(lid.noise(2, 4), 0.2, 0.05)
    edges = [x0] + [e for d in doors for e in (d - 1.35, d + 1.35)] + [x1]
    for a, c in zip(edges[::2], edges[1::2]):
        t.box(a, c, y0, y0 + 0.12, 0, h, card)
    for d in doors:
        t.box(d - 1.35, d + 1.35, y0, y0 + 0.12, 3.05, h, card)
        t.box(d - 1.35 - 0.05, d - 1.3, y0 - 1.3, y0, 0, 3.0, card)  # the flap, folded out
    for a, c in ((x0, x0 + 0.12), (x1 - 0.12, x1)):
        t.box(a, c, y0, y1, 0, h, card)
    t.box(x0, x1, y1 - 0.12, y1, 0, h, card)
    t.box(x0 - 0.2, x1 + 0.2, y0 - 0.35, y1 + 0.2, h, h + 0.1, lid.m)
    for a, c, d, e in ((x0 - 0.2, x1 + 0.2, y0 - 0.35, y0 - 0.23), (x0 - 0.2, x1 + 0.2, y1 + 0.1, y1 + 0.2), (x0 - 0.2, x0 - 0.1, y0 - 0.35, y1 + 0.2), (x1 + 0.1, x1 + 0.2, y0 - 0.35, y1 + 0.2)):
        t.box(a, c, d, e, h - 0.7, h + 0.1, lid.m)
    put(t, bevel=0.02)
    for d in doors:
        if view not in ABOVE:
            lamp((d, y0 + 1.4, 3.2), 26, "#ffb562", 0.3)


def signal(x, y, up=True, turn=0.0):
    t = Toy("signal")
    t.box(-0.35, 0.35, -0.35, 0.35, 0, 0.12, p["black"])
    t.cyl(0.07, 0.1, 4.0, (0, 0, 0), "z", p["cream"], n=16, ribs=2)
    t.turned([(0.1, 0), (0.12, 0.1), (0.02, 0.32)], (0, 0, 4.0), "z", p["red"], n=16, ribs=0)
    t.box(0, 1.5, -0.12, -0.06, -0.14, 0.14, p["red"], at=(0, 0, 3.6), tilt=0.6 if up else 0)
    t.box(1.15, 1.3, -0.13, -0.05, -0.141, 0.141, p["cream"], at=(0, 0, 3.6), tilt=0.6 if up else 0, wire=False)
    t.cyl(0.13, -0.2, 0.05, (-0.2, 0, 3.6), "y", p["lamp"], n=20, ribs=0)
    put(t, (x, y, 0), turn, bevel=0.01)


def stop(x, y, turn):
    """Buffers: two matches and a pencil end."""
    t = Toy("stop")
    for d in (-0.5, 0.5):
        t.box(-0.09, 0.09, d - 0.09, d + 0.09, 0, 1.0, PALE[0])
        t.box(-0.07, 0.07, d - 0.07, d + 0.07, -0.9, 0.35, PALE[1], tilt=0.8, at=(-0.45, 0, 0.35))
    t.box(0.09, 0.3, -0.95, 0.95, 0.5, 0.85, p["red"])
    put(t, (x, y, 0), turn)


def book(x, y, z, l, w, h, turn, color):
    t = Toy("book")
    cover = fabric("cloth" + color, color, 60)
    t.box(-l / 2, l / 2, -w / 2, w / 2, 0, 0.09, cover)
    t.box(-l / 2, l / 2, -w / 2, w / 2, h - 0.09, h, cover)
    t.box(-l / 2, -l / 2 + 0.09, -w / 2, w / 2, 0, h, cover)
    pages = M("pages", "#d9c9a8", 0.95)
    pages.bump(pages.noise(3, 2, vec=None), 0.1)
    t.box(-l / 2 + 0.09, l / 2 - 0.12, -w / 2 + 0.12, w / 2 - 0.12, 0.09, h - 0.09, pages.m, wire=False)
    put(t, (x, y, z), turn, bevel=0.03)


def rug(x0, x1, y0, y1, a="#7c2f2a", c="#d6b98a"):
    m = M("rug", a, 0.98, Sheen_Weight=0.4)
    w = m.node("TexWave", bands_direction="Y")
    w.inputs["Scale"].default_value = 0.34
    m.link(m.pos(), w.inputs["Vector"])
    m.color(m.mul(m.ramp(w.outputs[0], [(0.42, a), (0.5, c), (0.6, "#2f3b55"), (0.72, a)]), m.ramp(m.noise(9, 4), [(0.3, "#8a8a8a"), (0.7, "#ffffff")]), 0.8))
    m.bump(m.noise(26, 3), 0.9, 0.05)
    mesh("rug", [(x, y, z) for z in (0, 0.14) for y in (y0, y1) for x in (x0, x1)], [(4, 5, 7, 6), (0, 1, 5, 4), (0, 4, 6, 2), (1, 3, 7, 5)], m.m)
    v, f = [], []
    for y in np.arange(y0, y1, 0.09):
        for x, d in ((x0, -1), (x1, 1)):
            e = (x + d * r.uniform(0.6, 1.0), y + r.uniform(-0.15, 0.15))
            q = len(v)
            v += [(x, y, 0.1), (x, y + 0.05, 0.1), (e[0], e[1] + 0.03, 0.03), (e[0], e[1], 0.03)]
            f.append((q, q + 1, q + 2, q + 3))
    mesh("fringe", v, f, M("fringe", c, 0.95).m)


# ---------------------------------------------------------------- the yard
DOORS, SHED = (0.5, 5.5, 10.5), (-2.2, 13.2, 15.0, 24.0)
KINDS = dict(loco=loco, tender=tender, van=van, wagon=wagon, reel=reel)
TRAIN = [("loco", "red", 0.0), ("tender", "red", -4.2), ("van", "cream", -7.95), ("wagon", "blue", -12.0), ("reel", "green", -16.05), ("van", "yellow", -20.1)]
moving = []


def yard(trains=True):
    put(track([(-85, 0), (85, 0)], p), bevel=0)
    put(track([(-85, 4.2), (85, 4.2)], p), bevel=0)
    for d in DOORS:
        put(track(np.vstack([arc(d - 3.4, 7.6, 3.4, -90, 0), [(d, SHED[2] + 4)]]), p), bevel=0)
    put(track([(-16, 10.5), (-7, 10.5)], p), bevel=0)
    shoebox(*SHED, DOORS)
    stop(-6.8, 10.5, math.pi)
    signal(9.4, -1.9, True)
    signal(-4.6, 2.1, False)
    for x, y, n, a, q in ((-9.5, 15.0, 3, 0.1, 1), (-13.6, 15.6, 4, -0.05, 2), (-17.8, 15.2, 2, 0.2, 3), (-12.0, 19.5, 3, 1.5, 4), (-20.5, 9.5, 3, 1.45, 9), (-24.5, 12.5, 2, 0.4, 6), (17.6, 12.0, 2, 1.4, 7), (19.2, 17.0, 4, 0.1, 8), (-26, 18, 4, 0.2, 21), (24, 13, 2, 0.3, 22)):
        stack(x, y, n, a, q)
    for x, y, n, a, q in ((-7.6, -8.2, 1, 0.12, 11), (-3.4, -8.8, 1, 0.04, 12), (0.9, -9.6, 1, -0.1, 13), (11.4, -8.6, 1, 0.35, 14), (16.4, -7.0, 1, 1.2, 15)):
        stack(x, y, n, a, q)
    for x, y, a in ((6.0, -5.2, 0.5), (7.7, -6.1, -0.3), (-14, -4.4, 1.2), (14.6, 7.0, 0.2), (16.4, 7.6, 1.0), (-5.0, 7.4, 0.7), (4.3, -10.6, 2.0)):
        domino(x, y, a)
    for x, y, q, c in ((12.8, -4.8, 0.55, "#7fb6c9"), (14.1, -4.1, 0.42, "#d9843b"), (-8.6, -4.9, 0.5, "#7fae7a"), (-3.0, 12.3, 0.5, "#c9574a"), (16.0, 3.0 + 6.2, 0.4, "#7fb6c9")):
        marble(x, y, q, c)
    for x, y, q, seed in ((8.6, -11.5, 1.1, 1), (-6.2, 9.0 + 4, 0.7, 2), (19, -4.5, 1.2, 3), (-18, -7.5, 1.3, 4), (14.6, 14.5, 0.8, 5), (-1.0, -12.5, 0.8, 6)):
        fluff(x, y, q, seed)
    if trains:
        for d, kind, coat, y in ((0.5, "loco", "green", 12.1), (5.5, "loco", "blue", 13.4), (5.5, "tender", "blue", 17.6)):
            put(KINDS[kind](p, coat, **({"key": False} if kind == "loco" else {})), (d, y, 0.15), -math.pi / 2, "parked")
        put(van(p, "green"), (-13.2, 10.5, 0.15), group="parked")
        put(wagon(p, "yellow"), (-9.2, 10.5, 0.15), group="parked")
        put(van(p, "blue"), (19.5, 4.2, 0.15), group="parked")
        put(reel(p, "cream"), (15.4, 4.2, 0.15), group="parked")


def train(x, y=0.0):
    for kind, coat, dx in TRAIN:
        ob = put(KINDS[kind](p, coat), (x + dx, y, 0.15), group="train")
        moving.append((ob, dx))


def room():
    """The hem of the bed's valance, its legs, and the evening beyond."""
    x = np.linspace(-110, 90, 2000)
    fold = np.sin(x * 1.9) * 0.5 + np.sin(x * 0.63 + 1) * 0.35
    rows = [(9.2, 1.0), (9.9, 0.98), (13, 0.8), (26, 0.5)]
    v = [(a, 30 + g * k, z + (0.16 * abs(math.sin(a * 1.9)) if i == 0 else 0)) for i, (z, k) in enumerate(rows) for a, g in zip(x, fold)]
    n = len(x)
    f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(3) for j in range(n - 1)]
    c = fabric("valance", "#7a5a62", 40)
    ob = mesh("valance", v, f, c, smooth=True)
    ob.visible_shadow = False
    for a in (-23, 33):
        t = Toy("leg")
        t.turned([(1.0, 0), (1.25, 0.3), (0.9, 1.0), (1.5, 2.4), (1.7, 3.6), (1.2, 4.8), (1.6, 5.2), (1.6, 14)], (a, 25, 0), "z", wood("leg", "#2a160e", "#4a2a1a", 2, 0.35), n=48, rings=(0, 2, 4, 5))
        put(t, bevel=0)


def light(night=False):
    sky("#8478c8", "#ff9440", 1.0, "#6a4a3c")
    e = bpy.context.scene.world.node_tree.nodes["Color Ramp"].color_ramp.elements
    e[2].position = 0.64  # the whole evening fits under the hem
    if night:
        bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.02
        lamp((0, 34, 12), 9000, "#5c74b0", 14, (math.radians(-60), 0, 0), "AREA")
        return
    sun(48, 11, 8.0, "#ffac6a", 1.4)
    lamp((0, -34, 18), 2300, "#a893c0", 30, (math.radians(62), 0, 0), "AREA")


# ---------------------------------------------------------------- what is asked for
def aim(cam, loc, to, lens):
    loc, to = Vector(loc), Vector(to)
    cam.location, cam.rotation_euler, cam.data.lens = loc, (to - loc).to_track_quat("-Z", "Y").to_euler(), lens


if view in FILMS:
    yard()
    train(0)
    room()
    light()
    if view == "wires":
        flight.write(o["out"], ALL, [d for _, _, d in TRAIN])
    else:
        s.render.resolution_percentage = int(float(o.get("scale", 1)) * 100)
        s.cycles.samples = int(o.get("samples", 40))
        cam = camera((0, -16, 1), (0, 0, 1), 50)
        os.makedirs(o["out"], exist_ok=True)
        for i in range(int(o.get("from", 0)), int(o.get("to", flight.FILM)), int(o.get("every", 1))):
            f = flight.at(i / (flight.ALL - 1), view == "tall")
            w = 36 if view == "film" else 36 * 720 / 1280
            cam.data.sensor_width = w
            aim(cam, f["eye"], f["to"], 18 / math.tan(f["fov"] / 2) * (900 / 1440 if view == "film" else 1))
            for ob, dx in moving:
                ob.location.x = f["train"] + dx
            s.render.filepath = f"{o['out']}/{i:03d}.png"
            bpy.ops.render.render(write_still=True)
elif view == "sprites":
    s.cycles.samples = 64
    sky("#d8b8b0", "#f0b070", 0.9)
    sun(48, 34, 2.6, "#ffb070", 4)
    cam = camera((0, 0, 40), (0, 0, 0), 50)
    cam.rotation_euler = (0, 0, 0)
    cam.data.type, cam.data.ortho_scale = "ORTHO", 6.4
    os.makedirs(o["out"], exist_ok=True)
    bpy.data.objects["floor"].hide_render = True
    for kind, coat in (("loco", "red"), ("loco", "blue"), ("tender", "red"), ("van", "cream"), ("van", "yellow"), ("wagon", "blue"), ("reel", "green")):
        ob = KINDS[kind](p, coat).build()
        s.render.filepath = f"{o['out']}/{kind}-{coat}.png"
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(ob)
elif view in ABOVE:
    s.cycles.samples = 64
    if view == "ground":
        yard(False)
        cam = camera((0, 0, 60), (0, 0, 0), 50)
        cam.location, cam.rotation_euler = (0, 5, 60), (0, 0, 0)
        cam.data.type, cam.data.ortho_scale = "ORTHO", 48
        sun(48, 17, 8.0, "#ffae70", 1.4)
        sky("#9d94bc", "#f0a860", 0.9, "#50342a")
    else:
        sun(48, 24, 4.6, "#ffb070", 1.2)
        sky("#a89fb8", "#f0b878", 0.8, "#50342a")
        if view == "loop":
            rug(-11.5, 12, -7.6, 7.2)
            ring = np.vstack([arc(4.5, 0, 4.6, -90, 90), arc(-4.5, 0, 4.6, 90, 270), [(4.5, -4.6)]])
            t = track(ring, p)
            put(t, (0, 0, 0.14), bevel=0)
            put(loco(p, "red"), (1.6, 4.6, 0.29), math.pi)
            for dx, kind, coat in ((-2.6 + 8.4, "tender", "red"),):
                a = math.radians(66)
                put(tender(p, "red"), (4.5 + 4.6 * math.cos(a), 4.6 * math.sin(a), 0.29), a + math.pi / 2)
            put(van(p, "cream"), (4.5 + 4.6 * math.cos(0.2), 4.6 * math.sin(0.2), 0.29), 0.2 + math.pi / 2)
            put(wagon(p, "blue"), (4.5 + 4.6 * math.cos(-0.72), 4.6 * math.sin(-0.72), 0.29), -0.72 + math.pi / 2)
            domino(-3, 0.6, 0.4, 0.14)
            domino(-1.2, -0.7, 1.9, 0.14)
            stack(-14.4, 3, 2, 1.4, 5)
            stack(14.8, -5, 1, 0.3, 6)
            camera((1.5, -5, 30), (0.3, 0.1, 0), 50)
        elif view == "shed":
            yard()
            camera((2, 2, 32), (3.6, 9.4, 0), 50)
        else:
            coats = list(dict(red=1, cream=1, blue=1, green=1, yellow=1))
            for i in range(9):
                y = -13 + i * 3.1
                put(track([(-60, y), (60, y)], p), bevel=0)
                x = -30 + r.uniform(0, 5)
                while x < 32:
                    kind = ("van", "wagon", "reel", "van", "tender", "loco")[r.integers(6)]
                    put(KINDS[kind](p, coats[r.integers(5)]), (x, y, 0.15), 0)
                    x += {"loco": 5.2, "tender": 3.6}.get(kind, 4.15) + (r.uniform(2, 7) if r.random() < 0.25 else 0)
            camera((4, -9, 40), (1, -0.5, 0), 50)
    render(o, "/tmp/yard.png")
else:
    s.cycles.samples = 96
    if view == "tunnel":
        put(track([(-60, 0), (60, 0)], p), bevel=0)
        for y, z, c, h in ((-2.6, 0, "#2d4a5e", 1.5), (-2.5, 1.5, "#7a2f2a", 1.35), (2.6, 0, "#6b5a2c", 1.6), (2.5, 1.6, "#33513f", 1.25)):
            book(-3 + r.uniform(-0.4, 0.4), y, z, 9, 2.4, h, r.uniform(-0.04, 0.04), c)
        book(-3, 0, 2.86, 9.6, 7.6, 1.2, 0.05, "#a8452f")
        put(loco(p, "red"), (4.2, 0, 0.15))
        put(tender(p, "red"), (0.0, 0, 0.15))
        lamp((-3, 0, 2.4), 40, "#ffb562", 0.4)
        marble(5.4, -3.2, 0.5, "#7fb6c9")
        domino(7.6, -2.8, 0.5)
        fluff(9, 3.4, 0.9, 5)
        room()
        light()
        camera((12.5, -9.5, 2.7), (1.6, 0, 1.75), 40, focus=12, fstop=0.12)
    elif view == "signal":
        yard()
        train(-1)
        room()
        light()
        camera((14.2, -9.6, 2.2), (6.8, 0, 2.2), 36, focus=9.5, fstop=0.12)
    elif view == "buffers":
        yard()
        room()
        light()
        camera((-2.2, 5.6, 2.2), (-8.6, 10.6, 1.0), 38, focus=8, fstop=0.12)
    else:  # night
        yard()
        train(1)
        room()
        light(True)
        lamp((-6, -16, 9), 500, "#4a5c94", 8, (math.radians(55), 0, math.radians(-20)), "AREA")
        l = lamp((3.7, 0, 2.15), 2600, "#ffd9a0", 0.12, None, "SPOT", 0.85)
        l.rotation_euler = (Vector((1, -0.18, -0.07))).to_track_quat("-Z", "Y").to_euler()
        s.view_settings.exposure = 0.7
        camera((9.6, -5.4, 1.25), (1.2, 1.6, 2.5), 26, focus=8, fstop=0.12)
    render(o, "/tmp/yard.png")
