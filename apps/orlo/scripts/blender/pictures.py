"""The photographs. blender -b -P pictures.py -- --view gnome --out gnome.png [--scale 0.3 --samples 32]
A view with a `front` can also be rendered with --mask: only what stands before the headline, on nothing."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
import clay as c  # noqa: E402
from clay import M, R, TAU, ball, box, cactus, cap, clay, kit, lathe, mesh, obj, plain, pot, rgb, saucer, seeds, sheet, soft, tube, turned  # noqa: E402

o = kit.args()
view = o["view"]
TALL, WIDE, SMALL = (850, 1100), (1920, 1080), (640, 480)
SIZE = dict(gnome=TALL, flamingo=TALL, snowman=TALL, bald=TALL, hair=TALL, shades=TALL, snail=TALL, pocket=TALL,
            moon=SMALL, island=SMALL, stream=SMALL, mirror=SMALL, lecture=SMALL,
            edge=(1700, 1080), stickers=(900, 1080), night=WIDE, colours=(900, 1080), radiator=(2250, 1080), rim=(900, 1080),
            drop=(2135, 1080), patches=(900, 1080), legacy=(2250, 1080), crust=(2048, 1280))
s, _ = kit.reset(*SIZE[view], int(o.get("samples", 72)), False, float(o.get("exposure", 0.2)))
s.cycles.max_bounces = 6
X, Y = (math.pi / 2, 0, 0), (0, math.pi / 2, 0)
FRONT = []  # what the headline goes behind


def studio(color, floor=None, z=0.0, back=5.0, light=1.0):
    """A sweep of one colour."""
    m = plain("sweep", color, 0.9, 0.02)
    u = np.linspace(0, math.pi / 2, 14)
    prof = [(-14, 0), *[(back - 2 + 2 * math.sin(a), 2 - 2 * math.cos(a)) for a in u], (back, 14)]
    v = [(x, y, q + z) for y, q in prof for x in (-26, 26)]
    f = [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(prof) - 1)]
    mesh("sweep", v, f, m, smooth=True)
    kit.sky("#cfd6dd", "#e8e2d8", 0.35 * light, "#777066")


def key(loc, energy, size=3, color="#fff1dc", at=(0, 0, 0.5)):
    l = kit.lamp(loc, energy, color, size, None, "AREA")
    l.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return l


def bent(points, n=8):
    """A smooth line through points."""
    p = np.array(points, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        a, b, d, e = q[i - 1 : i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t**2 + (3 * b - a - 3 * d + e) * t**3))
    return np.array([*out, p[-1]])


def eye(at, r=0.07):
    return ball(at, r, M("eye", "#0d0b0b", 0.08).m)


def rock(at, size, mat, k=3, rough=0.35):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=k, radius=size, location=at)
    q = bpy.context.object
    n = R.normal(0, 1, 3)
    for w in q.data.vertices:
        d = Vector(w.co).normalized()
        w.co *= 1 + rough * (math.sin(d.x * 3 + n[0] * 5) * math.sin(d.y * 3.3 + n[1] * 5) + 0.4 * math.sin(d.z * 7 + n[2] * 9)) * 0.6
    q.scale = (R.uniform(0.8, 1.2), R.uniform(0.8, 1.2), R.uniform(0.6, 0.95))
    q.rotation_euler = R.uniform(0, TAU, 3)
    q.data.materials.append(mat)
    q.data.polygons.foreach_set("use_smooth", [k > 2] * len(q.data.polygons))
    return q


def stick_on(m, file="stickers.png", scale=0.42, at=(0.5, 0.5), rough=0.18):
    """Lays the sheet of stickers over a material from straight above."""
    t = m.node("TexImage", extension="REPEAT")
    t.image = bpy.data.images.load(str(c.ART / file))
    mp = m.node("Mapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    mp.inputs["Location"].default_value = (*at, 0)
    m.link(obj(m), mp.inputs[0]).link(mp.outputs[0], t.inputs[0])
    x = m.node("Mix", data_type="RGBA")
    m.link(t.outputs[1], x.inputs[0]).link(m.b.inputs["Base Color"].links[0].from_socket, x.inputs[6]).link(t.outputs[0], x.inputs[7])
    m.color(x.outputs[2])
    r = m.node("Mix", data_type="FLOAT")
    r.inputs[2].default_value, r.inputs[3].default_value = 0.92, rough
    m.link(t.outputs[1], r.inputs[0]).link(r.outputs[0], m.b.inputs["Roughness"])
    m.bump(t.outputs[1], 0.8, 0.02)
    return m


def raw(name="clay", *a, **k):
    """clay(), but as something that more can be wired to."""
    m = clay(name, *a, **k)
    w = M.__new__(M)
    w.m, w.n, w.l = m, m.node_tree.nodes, m.node_tree.links
    w.b = w.n["Principled BSDF"]
    return w


def sprouts(n, r, z, mat, stem, tall=(0.45, 0.8), lean=0.16):
    v, f, sv, sf = [], [], [], []
    for _ in range(n):
        a, q = R.uniform(0, TAU), r * math.sqrt(R.uniform(0, 1))
        b = Vector((q * math.cos(a), q * math.sin(a), z))
        h = R.uniform(*tall) * (1.05 - 0.35 * (q / r) ** 2)
        t = b + Vector((R.normal(0, lean) + math.cos(a) * q * 0.25, R.normal(0, lean) + math.sin(a) * q * 0.25, h))
        side = Vector((math.cos(a + 1), math.sin(a + 1), 0)) * 0.008
        k = len(sv)
        sv += [b - side, b + side, t + side, t - side]
        sf.append((k, k + 1, k + 2, k + 3))
        g = R.uniform(0, TAU)
        for w in (0, math.pi):
            d = Vector((math.cos(g + w), math.sin(g + w), 0.35)).normalized()
            p = d.cross(Vector((0, 0, 1))).normalized()
            l = R.uniform(0.06, 0.1)
            k = len(v)
            v += [t, t + d * l * 0.6 + p * l * 0.42, t + d * l * 1.25 + p * l * 0.2, t + d * l * 1.25 - p * l * 0.2, t + d * l * 0.6 - p * l * 0.42]
            f.append((k, k + 1, k + 2, k + 3, k + 4))
    return [mesh("leaves", v, f, mat), mesh("stems", sv, sf, stem)]


# ---------------------------------------------------------------- worn
if view == "gnome":
    # The saucer itself is live on the page: it lands where the buckle would be.
    studio("#5a1f0d", z=-1.62, back=3.4, light=0.6)
    coat = kit.fabric("coat", "#5b3a22", 120, "#3f2716")
    turned([(0, -1.6), (1.55, -1.6), (1.62, -0.6), (1.5, 0.4), (1.2, 1.2), (0.86, 1.75), (0.5, 2.05), (0, 2.1)], coat, (0, 0, 0), 96)
    trim = kit.fabric("trim", "#2f1c10", 120)
    turned([(1.52, -0.46), (1.68, -0.44), (1.68, -0.14), (1.5, -0.12)], trim, (0, 0, 0), 96)
    skin = plain("skin", "#d08a63", 0.55, 0.06, Subsurface_Weight=0.2)
    ball((0, -0.1, 2.35), 0.72, skin)
    nose = ball((0, -0.86, 2.34), 0.27, skin)
    nose.scale = (1, 0.95, 0.85)
    for q in (-1, 1):
        ball((q * 0.42, -0.62, 2.22), 0.2, skin)
    hair = M("beard", "#efe6d6", 0.85, Subsurface_Weight=0.1)
    pts = []
    for i in range(420):
        a = R.uniform(-1.35, 1.35)
        t = np.linspace(0, 1, 9)
        l = 1.75 * math.cos(a * 0.75) * R.uniform(0.8, 1.05)
        x0, y0, z0 = 0.62 * math.sin(a), -0.1 - 0.62 * math.cos(a), 2.22 - 0.1 * math.cos(a) + 0.28 * abs(math.sin(a))
        wob = R.uniform(0, 6)
        xs = x0 * (1 + 0.55 * np.sin(t * 2.6)) * (1 - 0.55 * t**2) + 0.035 * np.sin(t * 9 + wob)
        ys = y0 - 0.42 * np.sin(t * 2.4) - 0.14 * t + 0.03 * np.cos(t * 8 + wob) + R.uniform(-0.12, 0.06)
        zs = z0 - l * t
        tube(np.c_[xs, ys, zs], 0.075 * np.sin(np.pi * np.clip(t * 0.9 + 0.1, 0, 1)) ** 0.6 + 0.008, hair.m, 6)
    for q in (-1, 1):
        for k in range(26):
            t = np.linspace(0, 1, 8)
            tube(np.c_[q * (0.05 + 0.62 * t), -0.86 - 0.12 * np.sin(t * 3) - 0.02 * k / 26, 2.2 - 0.26 * t**1.6 + R.normal(0, 0.05) * t + 0.05 * math.sin(k)], 0.055 * np.sin(np.pi * np.clip(t * 0.9 + 0.08, 0, 1)) + 0.006, hair.m, 6)
    for q in (-1, 1):
        eye((q * 0.26, -0.74, 2.58), 0.075)
    felt = kit.fabric("felt", "#a62a14", 160, "#6d190a")
    hat = [(0.94, 2.62), (0.98, 2.7), (0.9, 2.86), (0.74, 3.3), (0.52, 3.9), (0.3, 4.6), (0.0, 5.2)]
    turned([(0.8, 2.66), *hat], felt, (0, -0.02, 0), 72)
    for q in (-1, 1):
        arm = tube([(q * 1.15, 0, 1.45), (q * 1.75, -0.35, 0.6), (q * 1.72, -1.0, 0.0), (q * 1.12, -1.55, 0.12)], [0.36, 0.42, 0.38, 0.32], coat, 24)
        ball((q * 0.98, -1.68, 0.16), 0.33, plain("mitten", "#d9a441", 0.9, 0.3))
    key((4, -6, 6), 900, 2.2, "#ffd6a0", (0, 0, 1.4))
    key((-6, 1, 3), 260, 3, "#ff6a2a", (0, 0, 1.4))
    if "worn" in o:
        saucer(clay(), (0, -1.58, 0.35), (math.pi / 2 + 0.04, 0, 0), 0.6)
    kit.camera((0, -11, 1.0), (0, 0, 0.95), 80, focus=9.6, fstop=1.4)

if view == "flamingo":
    studio("#8a7a66", light=0.8)
    pink = M("pink", "#f0567e", 0.28, Coat_Weight=0.6, Subsurface_Weight=0.15)
    pink.color(pink.ramp(pink.noise(2.2, 3), [(0.3, "#e23e6c"), (0.7, "#ff8aa3")]))
    k = -0.12
    body = ball((0, 0, 0), 1, pink.m)
    body.scale, body.location, body.rotation_euler = (1.02, 0.52, 0.62), (0.12, 0, 2.5), (0, 0.32, 0)
    for i in range(9):
        a = i / 8
        l = tube([(0.35 + 0.1 * a, -0.42 + 0.02 * i, 2.75 - 0.08 * i), (0.9, -0.38 + 0.04 * i, 2.45 - 0.06 * i), (1.55 - 0.1 * a, -0.16 + 0.03 * i, 2.02 - 0.03 * i)], [0.05, 0.17, 0.02], pink.m, 10)
    neck = [(-0.7, 0, 2.62), (-1.12, 0, 2.95), (-1.05, 0, 3.45), (-0.62, 0, 3.85), (-0.5, 0, 4.35), (-0.85, 0, 4.72), (-1.22, 0, 4.62)]
    t = np.linspace(0, len(neck) - 1, 40)
    P = np.array(neck)
    sm = np.c_[[np.interp(t, range(len(neck)), P[:, i]) for i in range(3)]].T
    for _ in range(6):
        sm[1:-1] = (sm[:-2] + sm[1:-1] * 2 + sm[2:]) / 4
    for a in np.linspace(0, len(neck) - 1, 150):
        at = tuple(np.interp(a, t, sm[:, i]) for i in range(3))
        ball(at, np.interp(a, [0, 1.2, 5, 6], [0.4, 0.22, 0.17, 0.2]), pink.m)
    head = ball(tuple(sm[-1]), 0.27, pink.m)
    head.scale = (1.15, 0.9, 0.95)
    tube([(-1.42, 0, 4.6), (-1.68, 0, 4.42), (-1.74, 0, 4.16)], [0.15, 0.12, 0.02], plain("beak", "#f7e3c8", 0.3, 0), 16)
    tube([(-1.66, 0, 4.44), (-1.75, 0, 4.26), (-1.735, 0, 4.1)], [0.128, 0.105, 0.012], plain("tip", "#171313", 0.3, 0), 16)
    eye((-1.3, -0.23, 4.68), 0.045)
    leg = plain("leg", "#3a3432", 0.4, 0)
    tube([(0.1, 0, 2.0), (0.12, 0, 1.2), (0.0, 0, 0.16)], 0.05, leg, 12)
    ball((0.12, 0, 1.18), 0.09, leg)
    tube([(0.35, -0.12, 2.05), (0.75, -0.3, 1.42), (0.1, -0.2, 1.22)], 0.05, leg, 12)
    saucer(clay(), (0, 0, 0), (0.0, 0.09, 0), 0.95)
    key((5, -5, 7), 900, 2.5, at=(0, 0, 2.4))
    key((-6, -3, 3), 220, 4, "#ffd0b0", (0, 0, 2.4))
    kit.camera((0, -13, 2.6), (0, 0, 2.42), 72)

if view == "snowman":
    kit.sky("#a9c3da", "#e6eaf0", 0.9, "#cfd8e2")
    kit.sun(60, 26, 3.2, "#ffe0b4", 2)
    sn = M("snow", "#f3f6fa", 0.6, Subsurface_Weight=0.4)
    sn.b.inputs["Subsurface Radius"].default_value = (0.2, 0.3, 0.4)
    sn.bump(sn.noise(9, 6, 0.7), 0.35, 0.06)
    kit.grid(-16, 16, -6, 26, 80, 80, lambda x, y: 0.25 * np.sin(x * 0.5) * np.cos(y * 0.35), sn.m)
    for z, r in [(0.9, 1.55), (2.75, 1.05)]:
        ball((0, 0, z), r, sn.m)
    for z in (2.2, 2.65, 3.1):
        rock((0, -0.98 + 0.12 * abs(z - 2.65), z), 0.1, plain("coal", "#121113", 0.6), 2)
    ball((0, 0, 4.2), 0.78, sn.m)
    for q in (-1, 1):
        rock((q * 0.27, -0.7, 4.38), 0.1, plain("coal", "#121113", 0.6), 2)
    for i in range(5):
        a = -0.5 + i * 0.25
        rock((math.sin(a) * 0.42, -0.68, 3.92 + 0.1 * (a * 2) ** 2), 0.05, plain("coal", "#121113", 0.6), 2)
    tube([(0, -0.72, 4.2), (0.06, -1.2, 4.16), (0.1, -1.62, 4.08)], [0.14, 0.09, 0.01], plain("carrot", "#e8741e", 0.7, 0.3), 18)
    knit = kit.fabric("scarf", "#b3271c", 90, "#7e160f")
    tube([(0.72 * math.cos(a), 0.72 * math.sin(a), 3.52 + 0.06 * math.sin(a * 2)) for a in np.linspace(0, TAU, 40)], 0.2, knit, 18)
    tube([(0.35, -0.72, 3.45), (0.5, -1.05, 3.0), (0.58, -1.12, 2.3)], [0.17, 0.2, 0.16], knit, 16)
    saucer(clay(), (0.14, -0.06, 5.2), (math.pi - 0.06, 0.2, 0), 0.84)
    wood = kit.wood("twig", "#3a2618", "#6e4c30", 2)
    tube([(1.0, 0, 3.0), (1.75, -0.1, 3.5), (2.2, -0.1, 4.25)], [0.05, 0.04, 0.025], wood, 8)
    tube([(1.9, -0.1, 3.75), (2.35, -0.2, 3.85)], [0.03, 0.015], wood, 8)
    tube([(-1.0, 0, 3.0), (-1.75, -0.1, 3.2), (-2.35, -0.3, 2.9)], [0.05, 0.04, 0.025], wood, 8)
    for _ in range(26):
        x, y = R.uniform(-13, 13), R.uniform(9, 22)
        for j in range(4):
            turned([(1.3 - 0.27 * j, 0), (0.05, 1.6)], plain("fir", "#2b4034", 0.9), (x, y, 0.7 + j * 0.85), 9)
    kit.camera((0.3, -11, 3.7), (0.05, 0, 3.75), 66, focus=10.4, fstop=0.8)

if view in ("bald", "hair"):
    studio("#a5140f", light=0.7)
    turn = Matrix.Translation((0, 0, 1.55)) @ Matrix.Rotation(1.18, 4, "X")
    d = saucer(clay("dish", "#a9572f", "#d88850"), s=1.45)
    parts = [d]
    if view == "hair":
        earth = M("earth", rough=1)
        earth.color(earth.ramp(earth.noise(9, 6, 0.7), [(0.3, "#1d130d"), (0.7, "#4a3423")]))
        earth.bump(earth.noise(22, 5, 0.8), 1.0, 0.06)
        parts.append(turned([(0, 0.36), (0.86, 0.33)], earth.m, (0, 0, 0), 48, 1.45))
        parts += sprouts(2600, 1.2, 0.48, plain("cress", "#7dbb35", 0.5, 0, Subsurface_Weight=0.1), plain("stem", "#e3ecc2", 0.6, 0))
    bpy.context.view_layer.update()
    for p in parts:
        p.matrix_world = turn @ p.matrix_world
    key((4, -6, 6.5), 800, 2.2, at=(0, 0, 1.4))
    key((-5, -5, 2), 160, 3, "#ff9a70", (0, 0, 1.4))
    kit.camera((0, -11, 1.9), (0, 0, 1.42), 78)

if view in ("shades", "mirror"):
    studio("#0f0f12" if view == "shades" else "#2b5d52", light=0.25 if view == "shades" else 0.8)
    big = view == "shades"
    cactus((0, 0, -1.4), 4.4, 1.9, 17, flower=not big)
    for q in ([-1, 1]):
        saucer(clay(), (q * 0.86, -1.86, 1.32), (math.pi / 2 + 0.12, 0, q * 0.22), 0.72)
    tube([(-0.3, -2.12, 1.42), (0, -2.16, 1.5), (0.3, -2.12, 1.42)], 0.045, M("wire", "#c99a4a", 0.25, Metallic=0.9).m, 10)
    if not big:
        tube([(0.5 * math.sin(a), -1.9 - 0.06 * math.cos(a), 0.32 - 0.24 * math.cos(a)) for a in np.linspace(-1.2, 1.2, 14)], 0.05, plain("grin", "#f5ead4", 0.4, 0), 8)
    key((4.5, -5, 4), 900, 1.6, "#ffe6c4", (0, 0, 1))
    key((-5, 0, 3), 200 if big else 300, 3, "#ff8a4a", (0, 0, 1))
    kit.camera((-0.9 if big else 0, -9, 1.3), (-0.5 if big else 0, 0, 1.1), 74 if big else 54)

if view == "snail":
    kit.sky("#9db98a", "#e6dcae", 0.7, "#39431f")
    kit.sun(150, 34, 4.4, "#ffd9a0", 1.5)
    moss = M("moss", rough=1)
    moss.color(moss.ramp(moss.noise(2.4, 7, 0.7), [(0.3, "#26340f"), (0.6, "#59722a"), (0.8, "#8e9a3f")]))
    moss.bump(moss.noise(26, 6, 0.85), 1.0, 0.12)
    kit.grid(-14, 14, -6, 22, 160, 160, lambda x, y: 0.16 * np.sin(x * 1.1 + 1) * np.cos(y * 0.9) + 0.05 * np.sin(x * 4) * np.sin(y * 5) - 0.12, moss.m)
    skin = M("skin", "#b59a78", 0.32, Subsurface_Weight=0.25, Coat_Weight=0.5)
    skin.color(skin.ramp(skin.noise(5, 6), [(0.3, "#8d7355"), (0.7, "#d2ba94")]))
    skin.bump(skin.noise(17, 4, 0.75), 0.6, 0.05)
    u = np.linspace(0, 1, 60)
    x = 2.0 - 3.6 * u
    z = 0.16 + 1.5 * np.clip((u - 0.68) / 0.32, 0, 1) ** 1.4
    rad = 0.05 + 0.4 * np.sin(np.pi * np.clip(u * 0.93 + 0.02, 0, 1)) ** 0.6
    rad[-5:] *= [0.99, 0.95, 0.86, 0.68, 0.32]
    tube(np.c_[x, x * 0, z], rad, skin.m, 32)
    foot = tube(np.c_[x[:46], x[:46] * 0, x[:46] * 0 + 0.09], rad[:46] * 1.4, skin.m, 24)
    foot.scale = (1, 1, 0.4)
    for q in (-1, 1):
        tube([(-1.45, q * 0.16, 1.75), (-1.66, q * 0.3, 2.3), (-1.8, q * 0.42, 2.72)], [0.1, 0.065, 0.06], skin.m, 16)
        eye((-1.82, q * 0.43, 2.78), 0.105)
        tube([(-1.66, q * 0.14, 1.36), (-1.95, q * 0.25, 1.18)], [0.07, 0.04], skin.m, 12)
    saucer(clay(), (0.5, 0.3, 1.34), (math.pi / 2 + 0.05, 0.0, -0.3), 1.12)
    for _ in range(90):
        x0, y0 = R.uniform(-8, 8), R.uniform(2.5, 14)
        tube([(x0, y0, 0), (x0 + R.normal(0, 0.2), y0, R.uniform(0.8, 1.6)), (x0 + R.normal(0, 0.7), y0, R.uniform(1.8, 3.6))], [0.05, 0.04, 0.005], plain("grass", "#5d7a2c", 0.6, 0), 5)
    for _ in range(14):
        a, b = R.uniform(-2.2, 2.2), R.uniform(-2.4, -1.2)
        ball((a, b, 0.05), R.uniform(0.03, 0.07), M("dew", "#ffffff", 0.0, Transmission_Weight=1.0, IOR=1.33).m)
    kit.camera((-0.7, -9.5, 2.1), (-0.05, 0, 1.55), 66, focus=9.4, fstop=0.7)

if view == "pocket":
    kit.sky("#cfd6dd", "#e8e2d8", 0.35, "#777066")
    yarn = M("yarn", "#c01510", 0.95, Sheen_Weight=0.5)
    rnd = yarn.node("ObjectInfo").outputs["Random"]
    yarn.color(yarn.ramp(rnd, [(0, "#8f0d0a"), (0.5, "#c2160f"), (1, "#dd2c1c")]))
    yarn.bump(yarn.noise(70, 3, 0.7, None, 1.5), 0.8, 0.02)
    st = tube([(0.02, 0, -0.16), (0.075, -0.05, -0.02), (0.06, -0.035, 0.1), (0.0, 0.01, 0.17)], [0.035, 0.062, 0.058, 0.02], yarn.m, 8)
    st2 = tube([(-0.02, 0, -0.16), (-0.075, -0.05, -0.02), (-0.06, -0.035, 0.1), (0.0, 0.01, 0.17)], [0.035, 0.062, 0.058, 0.02], yarn.m, 8)
    mm = (st.data, st2.data)
    bpy.data.objects.remove(st), bpy.data.objects.remove(st2)

    def knit(x0, x1, z0, z1, y, turn=0.0, at=(0, 0), top=None):
        nx, nz = round((x1 - x0) / 0.165), round((z1 - z0) / 0.19)
        ca, sa = math.cos(turn), math.sin(turn)
        for i in range(nx):
            for j in range(nz):
                a, b = x0 + (i + 0.5) * 0.165, z0 + (j + 0.5) * 0.19
                rib = 0.05 * math.sin(i * math.pi / 2)
                yy = y(a, b) if callable(y) else y
                for d in mm:
                    q = bpy.data.objects.new("st", d)
                    q.location = (at[0] + a * ca - b * sa, yy + rib, at[1] + a * sa + b * ca)
                    q.rotation_euler = (0, -turn, 0)
                    q.scale = (1.15, 1.2, 1.15)
                    s.collection.objects.link(q)

    back = lambda a, b: 0.35 + 0.28 * math.sin(a * 0.5 + b * 0.3)
    knit(-3.4, 3.4, -3.6, 4.0, back, 0.5, (0, 0))
    bulge = lambda a, b: -0.35 - 0.42 * math.exp(-((a / 1.3) ** 2) - ((b + 0.6) / 1.4) ** 2)
    knit(-1.75, 1.75, -3.2, 0.1, bulge, -0.32, (0.25, -0.15))
    box(-6, 6, 0.75, 0.8, -6, 6, plain("under", "#5c0806", 1))
    saucer(clay("dish", "#b06a3a", "#e0a064"), (0.0, 0.02, 0.35), (math.pi / 2 - 0.12, 0.35, 0.0), 1.15)
    key((-5, -6, 5), 900, 2.2, at=(0, 0, 0))
    key((5, -3, -1), 90, 3, "#ff8060", (0, 0, 0))
    kit.camera((0, -10, 0.3), (0, 0, -0.05), 78)

# ---------------------------------------------------------------- reviews
if view == "moon":
    kit.sky("#000003", "#000003", 0.02, "#000000")
    kit.sun(228, 24, 6, "#ffffff", 0.3)
    d = M("dust", "#8d8a86", 1)
    d.bump(d.noise(14, 8, 0.8), 0.8, 0.08)
    cr = [(R.uniform(-14, 14), R.uniform(-2, 24), R.uniform(0.4, 2.4)) for _ in range(46)]

    def h(x, y):
        z = 0.1 * np.sin(x * 0.6) * np.sin(y * 0.4) + 0.0022 * np.maximum(0, y - 8) ** 2
        for a, b, r in cr:
            if math.hypot(a, b) < r + 1.2:
                continue
            q = np.hypot(x - a, y - b) / r
            z = z + r * 0.2 * (np.exp(-((q - 1) ** 2) * 14) - 0.9 * np.clip(1 - q**2, 0, 1))
        return z

    kit.grid(-18, 18, -7, 32, 420, 420, h, d.m)
    e = M("earth", rough=0.6)
    e.color(e.ramp(e.noise(0.42, 9, 0.62), [(0.42, "#123a86"), (0.52, "#1f5fae"), (0.56, "#4e6b34"), (0.62, "#8f7f4a"), (0.68, "#eef4fa")]))
    e.link(e.b.inputs["Base Color"].links[0].from_socket, e.b.inputs["Emission Color"])
    e.b.inputs["Emission Strength"].default_value = 0.12
    ball((9.5, 34, 13.5), 4.6, e.m)
    saucer(clay(), (0, 0, 0.1), (0.1, 0.05, 0), 1.0)
    ast = pot((0, 0, 0.18), 0.72, clay("p2"))
    cactus((0, 0, 1.05), 0.95, 0.42, 11, flower=False, s=1)
    hel = ball((0, 0, 1.62), 0.86, M("visor", "#ffffff", 0.02, Transmission_Weight=1.0, IOR=1.03, Coat_Weight=1.0).m)
    turned([(0.7, 0.98), (0.76, 1.0), (0.76, 1.12), (0.7, 1.14)], plain("ring", "#e8e6e0", 0.3, 0), (0, 0, 0.12), 48)
    tube([(3.2, 3.5, 0), (3.2, 3.5, 3.4)], 0.05, M("pole", "#cfd2d4", 0.3, Metallic=0.9).m, 10)
    fl = sheet(0, 2.1, -0.65, 0.65, 0, plain("flag", "#e2512f", 0.7, 0.2), n=12)
    for w in fl.data.vertices:
        w.co.z += 0.12 * math.sin(w.co.x * 4)
    fl.rotation_euler, fl.location = X, (3.2, 3.5, 2.7)
    kit.camera((-1.0, -7.4, 1.5), (0.7, 0, 1.4), 38)

if view == "island":
    kit.sky("#5aa7cf", "#f3e2b8", 1.0, "#c9a566")
    kit.sun(220, 38, 4.2, "#ffe2ae", 1)
    sand = M("sand", "#e2c48c", 1)
    sand.bump(sand.noise(30, 7, 0.8), 0.5, 0.04)
    kit.grid(-16, 16, -7, 9, 150, 90, lambda x, y: 0.1 * np.sin(x * 0.9 + y * 0.4) + 0.05 * np.sin(y * 3 + x) - 0.022 * np.maximum(0, y) ** 1.8, sand.m)
    sea = kit.water("sea", "#58c3c9", 0.3, 0.8)
    box(-60, 60, 1, 120, -0.75, -0.55, sea)
    box(-60, 60, 1, 120, -2, -1.9, plain("deep", "#1c7f95", 1))
    wood = kit.wood("chest", "#4a2a16", "#8a5a30", 0)
    brass = M("brass", "#d19a3c", 0.25, Metallic=0.95).m
    box(-1.7, 0.9, 0.4, 2.0, -0.1, 1.0, wood, 0.03)
    lid = lathe([(0.0, -1.3), (0.82, -1.3), (0.82, 1.3), (0, 1.3)], wood, (0, 0, 0), 32)
    lid.matrix_world = Matrix.Translation((-0.4, 2.35, 1.6)) @ Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Scale(0.9, 4)
    for q in (-1.72, -0.42, 0.84):
        box(q, q + 0.09, 0.36, 2.03, -0.1, 1.03, brass, 0.01)
    for i in range(300):
        a, b = R.uniform(-1.6, 0.8), R.uniform(0.45, 1.9)
        g = lathe([(0, 0), (0.13, 0), (0.13, 0.03), (0, 0.03)], brass, (a, b, 0.95 + 0.42 * math.cos((a + 0.4) * 1.1) * math.cos((b - 1.2) * 1.4) + R.uniform(-0.05, 0.05)), 14)
        g.rotation_euler = R.normal(0, 0.5, 3)
    saucer(clay(), (-0.4, 0.85, 1.72), (1.05, 0.12, 0), 0.95)
    for q in (-1, 1):
        w = box(-0.62, 0.62, -0.09, 0.09, -0.02, 0.04, plain("x", "#b3271c", 0.8), 0.01)
        w.rotation_euler, w.location = (0, 0, q * 0.8), (2.4, -0.6, 0.12)
    kit.camera((0.5, -6.6, 2.5), (0.45, 1.2, 0.95), 36)

if view == "stream":
    kit.sky("#1b1030", "#2a1040", 0.35, "#0b0714")
    w = plain("wall", "#241a3a", 0.8)
    box(-9, 9, 4, 4.2, -2, 8, w)
    for a, b, k, q in [(-4.2, 3.4, "#ff2f8e", 1.5), (-2.4, 2.2, "#25c6ff", 1.1), (3.9, 3.6, "#25c6ff", 1.3), (2.6, 1.6, "#ff2f8e", 0.8)]:
        tube([(a + q * math.cos(t), 3.8, b + q * math.sin(t)) for t in np.linspace(0, TAU, 5)], 0.06, kit.glow("neon", k, 14), 8)
    p = pot((0.6, 0, 0), 1.0, clay())
    cactus((0.6, 0, 1.2), 2.0, 0.85, 13, flower=False)
    for q in (-1, 1):
        ball((0.6 + q * 0.33, -0.76, 2.35), 0.27, plain("white", "#ffffff", 0.3, 0))
        eye((0.6 + q * 0.33 - 0.05, -1.0, 2.36), 0.12)
    mouth = ball((0.6, -0.86, 1.72), 0.22, plain("mouth", "#3b0a0e", 0.5, 0))
    mouth.scale = (0.9, 0.5, 1.3)
    hs = plain("set", "#16151a", 0.4, 0)
    tube([(0.6 + 0.98 * math.cos(a), 0, 2.15 + 1.22 * math.sin(a)) for a in np.linspace(0, math.pi, 24)], 0.08, hs, 10)
    for q in (-1, 1):
        e = lathe([(0, -0.12), (0.36, -0.12), (0.4, 0), (0.36, 0.12), (0, 0.12)], hs, (0, 0, 0), 32)
        e.rotation_euler, e.location = Y, (0.6 + q * 0.96, 0, 2.1)
    saucer(clay(), (-1.35, -1.0, 1.75), (math.pi / 2 - 0.05, 0.0, 0.25), 0.82)
    box(-9, 9, -3, 2, -0.2, 0, plain("desk", "#151019", 0.35))
    m = tube([(2.2, -0.9, 0), (2.2, -0.9, 1.0), (1.75, -1.0, 1.35)], 0.05, hs, 10)
    mic = ball((1.65, -1.02, 1.42), 0.2, plain("foam", "#c0202a", 1, 0.4))
    key((-4, -5, 4), 420, 1.4, "#ff66b0", (0, 0, 1.6))
    key((5, -5, 4), 420, 1.4, "#6fd4ff", (0, 0, 1.6))
    key((0, -8, 4), 260, 2, "#ffffff", (0, 0, 1.6))
    kit.camera((-0.1, -8.6, 1.9), (-0.1, 0, 1.75), 48)

if view == "lecture":
    kit.sky("#3b4650", "#4a5560", 0.25, "#1a1512")
    s.view_settings.exposure = 1.3
    fl = kit.wood("floor", "#4a2f1c", "#80573a", 0)
    box(-14, 14, -8, 9, -0.2, 0, fl)
    cu = M("curtain", "#17394a", 0.95)
    v = [(x, 6 + 0.28 * math.sin(x * 6), z) for z in (0, 9) for x in np.linspace(-14, 14, 300)]
    mesh("curtain", v, [(i, i + 1, i + 301, i + 300) for i in range(299)], cu.m, smooth=True)
    box(-5, 5, 2.4, 6, 0, 0.7, kit.wood("stage", "#6b4527", "#a8784c", 0), 0.02)
    box(-0.75, 0.75, 2.9, 3.7, 0.7, 2.2, kit.wood("stand", "#3a2214", "#6b4527", 2), 0.03)
    saucer(clay(), (0, 3.2, 2.2), (0.5, 0, 0), 0.62)
    p = pot((0, 4.4, 0.7), 1.0, clay("p"))
    cactus((0, 4.4, 1.9), 1.7, 0.66, 13, spines=False)
    greens = [plain(f"g{i}", k, 0.6) for i, k in enumerate(["#3f6b34", "#5b8a3e", "#2f5a34", "#7d9a45"])]
    n = 0
    for row in range(3):
        for i in range(8):
            x = -5.6 + i * 1.6 + 0.4 * (row % 2)
            if abs(x) < 1.0:
                continue
            y0 = 0.4 - row * 1.75
            pot((x, y0, 0), 0.66, clay(f"q{n % 3}"))
            n += 1
            if i % 3 == 0:
                cactus((x, y0, 0.78), R.uniform(0.9, 1.4), 0.42, 9, flower=i % 2 == 0, spines=False)
            else:
                for k in range(11):
                    a, l = k * 2.4, R.uniform(0.7, 1.3)
                    J = [(x, y0, 0.8), (x + 0.22 * math.cos(a), y0 + 0.22 * math.sin(a), 0.8 + l * 0.7), (x + 0.55 * math.cos(a), y0 + 0.55 * math.sin(a), 0.8 + l)]
                    tube(J, [0.05, 0.12, 0.01], greens[n % 4], 6)
    kit.lamp((0, -1, 9), 1500, "#ffe2b8", 0.3, (math.radians(27), 0, 0), "SPOT", 0.6)
    key((-7, -3, 7), 260, 3, "#9fc4e0", (0, 2, 1))
    kit.camera((-0.2, -9, 3.3), (0, 2.5, 1.55), 38)

# ---------------------------------------------------------------- the long row
if view == "edge":
    studio("#a72407", z=-8, back=9, light=0.6)
    t = kit.wood("table", "#6b4020", "#b27a45", 1, 0.45)
    box(-1.7, 14, -1.6, 6, -0.45, 0, t, 0.05)
    box(-1.3, -0.7, -1.2, -0.6, -8, -0.45, t, 0.04)
    saucer(clay(), (0.1, -0.35, 0.0), (0, 0, 0), 1.75, 160)
    for i, (w, k) in enumerate([(3.6, "#8a6a35"), (3.1, "#5a3a22"), (2.7, "#a98b55")]):
        a = R.uniform(-0.12, 0.12)
        z = i * 0.62
        box(3.6 - w / 2, 3.6 + w / 2, 3.2, 5.4, z, z + 0.08, plain(f"b{i}", k, 0.7), 0.02, a)
        box(3.6 - w / 2 + 0.1, 3.6 + w / 2 - 0.08, 3.3, 5.35, z + 0.08, z + 0.52, plain("pages", "#dfcb9f", 0.9), 0, a)
        box(3.6 - w / 2, 3.6 + w / 2, 3.2, 5.4, z + 0.52, z + 0.6, plain(f"b{i}", k, 0.7), 0.02, a)
    key((6, -5, 7), 1500, 1.6, "#ffcf90", (0.5, 0, 0))
    key((-6, 3, 1), 320, 5, "#ff5a14", (-6, 9, -1))
    kit.camera((-0.7, -13, 2.7), (-0.5, 0, 0.55), 62, focus=13, fstop=0.55)

if view == "stickers":
    studio("#b8ad9b", light=1.0)
    m = stick_on(raw(), scale=0.62, at=(0.1, 0.32))
    d = saucer(m.m, s=3.1, n=200)
    # Held up so that one looks into the dish.
    d.matrix_world = Matrix.Translation((-1.75, 0, 3.0)) @ Matrix.Rotation(1.16, 4, "X") @ Matrix.Rotation(0.2, 4, "Y") @ Matrix.Scale(3.1, 4)
    key((4, -6, 8), 1300, 2.6, at=(0, 0, 2.4))
    key((-6, -5, 3), 300, 3, at=(0, 0, 2.4))
    kit.camera((0, -13, 2.4), (0, 0, 2.2), 78)

if view == "night":
    kit.sky("#060a14", "#25405c", 0.55, "#05080c")
    s.view_settings.exposure = 0.75
    kit.sun(215, 40, 0.8, "#8fb4ff", 1)
    g = M("ground", rough=1)
    g.color(g.ramp(g.noise(3, 7, 0.7), [(0.3, "#0e130c"), (0.7, "#2a3320")]))
    g.bump(g.noise(20, 6, 0.8), 0.9, 0.08)
    kit.grid(-22, 22, -4, 40, 160, 160, lambda x, y: 0.12 * np.sin(x * 0.7) * np.sin(y * 0.5) - 0.1, g.m)
    hill = plain("hill", "#1a2c44", 1, 0)
    xs = np.linspace(-44, 44, 160)
    for y0, k, h0 in [(46, 5.0, 5.5), (40, 3.0, 3.2)]:
        zs = h0 + k * (0.5 * np.sin(xs * 0.17 + y0) + 0.3 * np.sin(xs * 0.41 + 2 * y0) + 0.1 * np.sin(xs * 1.3))
        v = [(x, y0, z) for x, z in zip(xs, zs)] + [(x, y0, -3) for x in xs]
        mesh("hills", v, [(i, i + 160, i + 161, i + 1) for i in range(159)], hill)
    # A greenhouse with one warm lamp.
    bar = plain("bar", "#1b2320", 0.5, 0)
    gx, gy = 3.0, 9.0
    for i in range(7):
        x = gx + i * 1.0
        tube([(x, gy, 0), (x, gy, 3.0), (x, gy + 2.4, 4.7), (x, gy + 4.8, 3.0), (x, gy + 4.8, 0)], 0.05, bar, 6)
    for z, y0 in [(1.5, gy), (3.0, gy), (4.7, gy + 2.4)]:
        tube([(gx, y0, z), (gx + 6, y0, z)], 0.045, bar, 6)
    box(gx + 0.5, gx + 5.5, gy + 2.5, gy + 3.3, 1.1, 1.2, plain("shelf", "#3a2a1c"))
    for i in range(6):
        pot((gx + 0.9 + i * 0.8, gy + 2.9, 1.2), 0.4, clay("gp"))
        tube([(gx + 0.9 + i * 0.8, gy + 2.9, 1.7), (gx + 1.0 + i * 0.8, gy + 2.9, 2.5)], [0.3, 0.02], plain("gg", "#4b7a35"), 7)
    kit.lamp((gx + 3, gy + 2.4, 3.6), 260, "#ffb050", 0.15)
    wood = kit.wood("stool", "#4a3320", "#8c6640", 0)
    tx = 4.35
    parts = [box(tx - 1.75 + i * 0.7, tx - 1.1 + i * 0.7, -1.1, 1.1, 0.95, 1.1, wood, 0.03) for i in range(5)]
    for q in (-1.3, 1.3):
        for r in (-0.8, 0.8):
            parts.append(box(tx + q - 0.12, tx + q + 0.12, r - 0.12, r + 0.12, -0.2, 0.95, wood, 0.02))
    blue = M("enamel", "#1d3f6b", 0.25, Coat_Weight=0.6)
    blue.color(blue.ramp(blue.noise(26, 2), [(0.32, "#c4d2dc"), (0.37, "#1b3b66")]))
    FRONT += parts
    FRONT += [saucer(clay(), (tx - 0.1, -0.1, 1.1), s=1.1)]
    FRONT += [turned([(0, 0), (0.72, 0), (0.76, 0.05), (0.92, 1.5), (0.98, 1.54), (0.98, 1.62), (0.88, 1.62), (0.7, 0.2), (0, 0.2)], blue.m, (tx - 0.1, -0.1, 1.24), 64)]
    FRONT += cactus((tx - 0.1, -0.1, 2.5), 1.5, 0.68, 12, flower=True)
    key((-3, -7, 5.5), 420, 1.2, "#ffcf98", (4, 0, 2))
    if "mask" not in o:
        stars = kit.glow("star", "#dfe9ff", 9)
        for _ in range(520):
            a, b = R.uniform(-1.05, 1.05), abs(R.normal(0, 0.5)) + 0.07
            dv = Vector((math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b))) * 90
            ball(tuple(dv), 0.035 + 0.12 * R.uniform(0, 1) ** 6, stars)
    kit.camera((0, -13, 2.2), (0, 0, 2.55), 46, focus=13, fstop=1.6)

if view == "colours":
    studio("#bdb9b1", light=1.1)
    z = 0.0
    for i, k in enumerate(["#4d5458", "#c9cac8", "#a7b4bd", "#4b6a86", "#5d7332", "#c9633a", "#e3cdb0"]):
        g = plain(f"glaze{i}", k, 0.5, 0.05, Coat_Weight=0.15)
        saucer(g, (0.12 * math.sin(i * 2.1), 0.1 * math.cos(i * 1.7), z), (0.07 * math.sin(i * 1.9), (0.1 if i > 2 else 0.05) * math.cos(i * 2.3 + 1), 0), 1.35 - 0.02 * i)
        z += 0.47
    saucer(plain("g8", "#e8e6df", 0.5, 0.05), (2.0, 0.7, 0.35), (0.25, -0.6, 0), 1.3)
    saucer(plain("g9", "#5a5d5c", 0.5, 0.05), (2.1, -1.3, 0.0), (0, 0, 0), 1.3)
    key((5, -6, 8), 1200, 2.6, at=(0, 0, 1.4))
    kit.camera((0.45, -14, 3.6), (0.72, 0, 1.6), 92)

if view == "radiator":
    studio("#a12208", z=-5, back=4, light=0.6)
    iron = M("iron", "#dcd6c8", 0.42, Coat_Weight=0.2)
    iron.bump(iron.noise(20, 5, 0.7), 0.12, 0.02)
    fr = []
    for i in range(15):
        x = -1.2 + i * 0.78
        for q in (-0.5, 0.5):
            fr.append(tube([(x, q, -5), (x, q, -0.75), (x, q * 0.8, -0.42), (x, 0, -0.3), (x, 0, -0.29)], [0.3, 0.3, 0.31, 0.33, 0.33], iron.m, 20))
        e = ball((x, 0, -0.45), 0.43, iron.m)
        e.scale = (0.86, 1.75, 1.0)
        fr.append(e)
    fr.append(box(-1.65, 10.2, -0.2, 0.2, -0.62, -0.4, iron.m, 0.08))
    v = turned([(0, 0), (0.5, 0), (0.5, 0.15), (0.3, 0.2), (0.3, 0.55), (0, 0.55)], M("brass", "#c08a3a", 0.3, Metallic=0.95).m, (0, 0, 0), 24)
    v.rotation_euler, v.location = (0, -math.pi / 2, 0), (-1.55, 0, -1.3)
    fr.append(v)
    fr.append(box(-1.0, 3.9, -0.95, 0.95, -0.05, 0.06, M("slab", "#e8e2d4", 0.3).m, 0.04))
    x = 0.55
    fr.append(saucer(clay(), (x, 0, 0.06), s=1.42))
    g = cap("shapes", "shapes.png", 0.3, Coat_Weight=0.6)
    fr.append(turned([(0.98, 0), (1.02, 0.03), (1.36, 2.35), (1.38, 2.4)], g.m, (x, 0, 0.19), 96, uv=True))
    fr.append(turned([(1.38, 2.38), (1.42, 2.4), (1.42, 2.47), (1.34, 2.5), (1.26, 2.4), (1.2, 1.9)], plain("rimc", "#15395c", 0.3, 0, Coat_Weight=0.5), (x, 0, 0.19), 96))
    earth = plain("earth", "#2c1d13", 1, 0.6)
    fr.append(turned([(0, 2.2), (1.28, 2.15)], earth, (x, 0, 0.19), 48))
    fr += cactus((x, 0, 2.35), 1.35, 0.95, 15, flower=True)
    FRONT += fr
    key((-6, -8, 7), 1700, 2.4, at=(0.5, 0, 0.8))
    key((7, 1, 3), 260, 4, "#ff6a20", (3, 5, 1))
    kit.camera((0, -17, 1.2), (0, 0, 1.75), 58)

if view == "rim":
    studio("#a99f91", z=-5, light=0.8)
    d = saucer(clay(), n=320)
    d.matrix_world = Matrix.Translation((1.6, 0, 1.55)) @ Matrix.Rotation(-0.6, 4, "Y") @ Matrix.Rotation(1.05, 4, "X") @ Matrix.Scale(3.4, 4)
    key((-6, -5, 6), 1500, 1.6, "#ffe0b8", (0, 0, 1.5))
    kit.camera((-0.3, -10, 1.6), (-0.3, 0, 1.4), 88, focus=8.4, fstop=0.5)

if view == "drop":
    studio("#3f360a", z=-0.8, back=7, light=0.7)
    con = M("concrete", rough=0.9)
    con.color(con.ramp(con.noise(1.2, 9, 0.7), [(0.3, "#77736b"), (0.7, "#b9b4a8")]))
    con.bump(con.noise(9, 8, 0.8), 0.6, 0.05)
    cx, cz = 0.0, 0.0
    ring = [(R.uniform(0.2, 2.2), R.uniform(0, TAU)) for _ in range(7)]

    def h(x, y):
        q = np.hypot(x - 0.55, (y + 0.2) * 1.4)
        a = np.arctan2(y + 0.2, x - 0.55)
        z = -0.16 * np.exp(-((q / 0.8) ** 2)) + 0.1 * np.exp(-((q - 1.1) ** 2) * 7) * (0.6 + 0.4 * np.sin(a * 5))
        for i in range(9):
            t = i * TAU / 9 + 0.35
            d = np.abs(np.sin((a - t) / 2)) * 2 * q + 0.03 * np.sin(q * 7 + i)
            z = z - 0.12 * np.exp(-((d / 0.035) ** 2)) * np.exp(-q * 0.42) * (q > 0.4)
        return z

    kit.grid(-13, 13, -5.5, 7, 620, 320, h, con.m)
    cl = clay("dish", "#a9572f", "#d88850")
    FRONT.append(saucer(cl, (0.1, -0.15, 1.86), (math.pi / 2 - 0.5, 0.35, 0.18), 1.85, 180))
    chip, stone_ = clay("chip"), con.m
    v, f = [], []
    for i in range(3600):
        a = R.uniform(0.0, math.pi)
        sp = R.gamma(1.6, 0.75)
        p = Vector((0.55 + math.cos(a) * (0.5 + sp * 1.5), -0.2 + R.normal(0, 0.8), max(0.03, math.sin(a) * sp * 0.85 + R.normal(0, 0.1))))
        if p.z < 2.4 and abs(p.x - 0.1) < 0.9 and R.random() < 0.6:
            p.y = 0.9 + R.uniform(0, 0.6)
        z = 0.012 + 0.05 * R.uniform(0, 1) ** 5
        k = len(v)
        v += [p + Vector(R.normal(0, z, 3)) for _ in range(4)]
        f += [(k, k + 1, k + 2), (k, k + 2, k + 3), (k, k + 3, k + 1), (k + 1, k + 3, k + 2)]
    mesh("bits", v, f, chip)
    for i in range(90):
        a, q = R.uniform(0, TAU), R.gamma(2.2, 0.8)
        rock((0.55 + math.cos(a) * q * 1.5, -0.2 + math.sin(a) * q * 0.8, R.uniform(0.02, 0.5) if R.random() < 0.3 else 0.04), R.uniform(0.03, 0.13), stone_ if i % 2 else chip, 1)
    dust = M("puff", "#c9a884", 1)
    vol = dust.node("VolumePrincipled")
    vol.inputs["Color"].default_value = rgb("#d6b48e")
    n = dust.ramp(dust.noise(1.5, 7, 0.65, None, 0.6), [(0.48, "#000000"), (0.75, "#ffffff")])
    mu = dust.node("Math", operation="MULTIPLY")
    mu.inputs[1].default_value = 0.55
    dust.link(n, mu.inputs[0]).link(mu.outputs[0], vol.inputs["Density"])
    dust.link(vol.outputs[0], dust.n["Material Output"].inputs["Volume"])
    dust.l.remove(dust.n["Material Output"].inputs["Surface"].links[0])
    for x, r in [(-2.3, 1.5), (3.1, 1.6)]:
        q = ball((x, 1.0, 0.35), r, dust.m)
        q.scale = (1.5, 0.7, 0.72)
    key((-6, -6, 8), 1700, 1.6, "#ffe3b8", (0, 0, 1))
    key((8, 1, 3), 500, 2, "#ffc47a", (0, 0, 1))
    kit.camera((0.05, -13, 1.5), (0.05, 0, 2.05), 52, focus=12.8, fstop=2)

if view == "patches":
    studio("#a99f91", z=-0.65, light=0.8)
    m = stick_on(raw(), scale=0.95, at=(0.3, 0.1))
    d = saucer(m.m, n=240)
    d.matrix_world = Matrix.Translation((0.5, 0.6, -0.6)) @ Matrix.Scale(5.2, 4)
    key((-6, -3, 6), 1300, 1.0, "#ffe6c0", (0, 1, 0))
    kit.camera((-0.4, -5.2, 5.6), (0.4, 0.6, 0.0), 60, focus=7.6, fstop=0.5)

if view == "legacy":
    studio("#b23a10", z=-6, back=4.5, light=0.7)
    box(-16, 16, -3, 2.2, -5, 0, plain("ledge", "#cfc8ba", 0.6, 0.03), 0.02)
    fr = []
    black, red = "#16110f", "#b4572c"

    def figured(name, bands):
        """Black figures on red: bands of keys, rays and tongues, by height and angle."""
        m = M(name, rough=0.3, Coat_Weight=0.3)
        a = m.node("Attribute", attribute_name="Col")
        m.color(m.mul(a.outputs[0], m.ramp(m.noise(5, 6), [(0.3, "#bda894"), (0.65, "#ffffff")]), 0.7))
        return m.m

    def vase(profile, x, s_, draw, n=360):
        p = np.array(profile, float)
        t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        q = np.linspace(0, t[-1], 260)
        r, z = np.interp(q, t, p[:, 0]), np.interp(q, t, p[:, 1])
        for _ in range(9):
            r[1:-1] = (r[:-2] + 2 * r[1:-1] + r[2:]) / 4
        a = np.linspace(0, TAU, n, endpoint=False)
        A, I = np.meshgrid(a, np.arange(260))
        v = np.c_[(r[I] * np.cos(A)).ravel(), (r[I] * np.sin(A)).ravel(), z[I].ravel()] * s_
        k1, k2 = np.array(rgb(black)[:3]), np.array(rgb(red)[:3])
        on = draw((A + math.pi / 2) % TAU, z[I] / z.max())
        col = np.where(on.ravel()[:, None], k2, k1)
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(259) for j in range(n)]
        ob = mesh("vase", v, f, figured("fig", 0), smooth=True, colors=col)
        ob.location = (x, 0, 0.13)
        fr.append(ob)

    greek = lambda a, z: ((z > 0.42) & (z < 0.72) & ((np.sin(a * 9) > 0.55 - 1.2 * np.abs(z - 0.57)) | (np.abs(z - 0.57 - 0.05 * np.sin(a * 18)) < 0.012))) | ((z > 0.34) & (z < 0.38) & (np.sin(a * 60) > 0)) | ((z > 0.76) & (z < 0.8)) | ((z < 0.24) & (z > 0.08) & (np.abs(np.sin(a * 11)) < (0.24 - z) * 4))
    xs = [-5.4, -1.75, 1.75, 5.3]
    # A kylix, a bronze cup, an alabaster jar and a ritual vessel.
    vase([(0, 0), (0.62, 0), (0.62, 0.08), (0.16, 0.16), (0.14, 0.42), (0.7, 0.66), (1.25, 1.0), (1.42, 1.45), (1.36, 1.45), (1.18, 1.05), (0, 0.72)], xs[0], 1.0, greek)
    paint = plain("handle", black, 0.3, 0.02)
    for q in (-1, 1):
        fr.append(tube(bent([(xs[0] + q * 1.25, 0, 1.2), (xs[0] + q * 1.85, 0, 1.28), (xs[0] + q * 2.05, 0, 1.5), (xs[0] + q * 1.75, 0, 1.52), (xs[0] + q * 1.36, 0, 1.4)]), 0.075, paint, 10))
    br = M("bronze", rough=0.55, Metallic=0.55)
    br.color(br.ramp(br.noise(3.2, 8, 0.7), [(0.35, "#33261a"), (0.5, "#3f6a58"), (0.7, "#7fb39a")]))
    br.bump(br.noise(16, 6, 0.75), 0.5, 0.03)
    fr.append(turned([(0, 0), (0.58, 0), (0.6, 0.1), (0.2, 0.22), (0.16, 0.62), (0.24, 0.72), (0.62, 1.0), (0.78, 1.6), (0.7, 2.1), (0.98, 2.45), (0.92, 2.46), (0.62, 2.1), (0.5, 1.2), (0, 0.9)], br.m, (xs[1], 0, 0.13), 72))
    for q in (-1, 1):
        fr.append(tube(bent([(xs[1] + q * 0.68, 0, 1.25), (xs[1] + q * 1.25, 0, 1.4), (xs[1] + q * 1.5, 0, 2.1), (xs[1] + q * 1.35, 0, 2.75), (xs[1] + q * 1.05, 0, 2.85), (xs[1] + q * 0.95, 0, 2.5)]), 0.08, br.m, 12))
    al = M("alabaster", rough=0.4, Subsurface_Weight=0.25)
    w = al.node("Mapping")
    w.inputs["Scale"].default_value = (0.5, 0.5, 2.6)
    al.link(obj(al), w.inputs[0])
    al.color(al.ramp(al.noise(1.6, 8, 0.65, w.outputs[0], 1.2), [(0.3, "#b08d60"), (0.5, "#e6d6b8"), (0.7, "#f6efe0")]))
    fr.append(turned([(0, 0), (0.5, 0), (0.62, 0.06), (1.0, 0.9), (1.04, 1.5), (0.86, 1.98), (0.62, 2.12), (0.6, 2.25), (0.86, 2.36), (0.86, 2.44), (0.5, 2.4), (0.5, 2.1), (0, 1.9)], al.m, (xs[2], 0, 0.13), 96))
    di = M("ding", rough=0.6, Metallic=0.5)
    di.color(di.ramp(di.noise(4, 8, 0.7), [(0.35, "#1d2a22"), (0.55, "#3d6d5a"), (0.75, "#6fae97")]))
    b = di.node("TexBrick", offset=0.0)
    for k, q in {"Scale": 1, "Mortar Size": 0.03, "Brick Width": 0.33, "Row Height": 0.2}.items():
        b.inputs[k].default_value = q
    di.link(di.wall_uv(), b.inputs["Vector"])
    di.bump(b.outputs[1], 0.9, 0.05)
    di.bump(di.noise(16, 6, 0.75), 0.5, 0.03)
    fr.append(turned([(0, 0), (0.7, 0), (0.72, 0.3), (0.52, 0.72), (0.72, 1.0), (0.76, 1.5), (0.56, 1.8), (0.62, 2.3), (1.12, 2.85), (1.06, 2.88), (0.52, 2.3), (0, 2.0)], di.m, (xs[3], 0, 0.13), 72))
    for i in range(4):
        a = i * math.pi / 2 + math.pi / 4
        g = box(-0.05, 0.05, -0.1, 0.1, 0.95, 1.55, di.m, 0.02)
        g.matrix_world = Matrix.Translation((xs[3], 0, 0.13)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((0.76, 0, 1.25)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
        fr.append(g)
    for x in xs:
        fr.append(saucer(clay(), (x, 0, 0), s=1.16))
    FRONT += fr
    key((-7, -9, 9), 2300, 2.6, at=(0, 0, 1))
    key((9, 1, 5), 260, 4, "#ff8a40", (4, 4, 2))
    kit.camera((0, -21, 3.0), (0, 0, 2.0), 47)

if view == "crust":
    kit.sky("#7f8c96", "#d9b48a", 0.8, "#2a1c12")
    kit.sun(-60, 34, 5.0, "#ffd7a4", 2)
    P = R.uniform((-11, -7), (11, 7), (230, 2))
    N = 1100
    M_ = 690
    xs, ys = np.linspace(-8.2, 8.2, N), np.linspace(-5.2, 5.2, M_)
    gx, gy = np.meshgrid(xs, ys)

    def fbm(x, y, f0, n, seed):
        r = np.random.default_rng(seed)
        z = 0
        for i in range(n):
            a = r.uniform(0, TAU, 5)
            for t in a:
                z = z + np.sin((x * math.cos(t) + y * math.sin(t)) * f0 * 2**i * r.uniform(0.8, 1.3) + r.uniform(0, 9)) * 0.55**i / 2.2
        return z

    wx, wy = gx + 0.22 * fbm(gx, gy, 1.6, 4, 1), gy + 0.22 * fbm(gx, gy, 1.6, 4, 2)
    d1, d2, who = np.full(gx.shape, 1e9), np.full(gx.shape, 1e9), np.zeros(gx.shape, int)
    for i, (a, b) in enumerate(P):
        d = np.hypot(wx - a, wy - b)
        n1 = d < d1
        d2 = np.where(n1, d1, np.minimum(d2, d))
        who = np.where(n1, i, who)
        d1 = np.where(n1, d, d1)
    gap = d2 - d1
    tilt = R.normal(0, 0.16, (230, 3))
    plate = tilt[who, 0] * (gx - P[who, 0]) + tilt[who, 1] * (gy - P[who, 1]) + tilt[who, 2]
    edge = np.clip(gap / 0.16, 0, 1)
    z = 0.55 * edge**0.45 + 0.24 * np.exp(-((gap - 0.12) ** 2) * 40) + plate + 0.1 * fbm(gx, gy, 2.2, 6, 3) + 0.03 * fbm(gx, gy, 22, 3, 4)
    m = M("crust", rough=0.95)
    m.color(m.mul(m.ramp(m.noise(1.4, 8, 0.68), [(0.28, "#4a2616"), (0.5, "#8a4a29"), (0.68, "#b97a48"), (0.8, "#d8ab7a")]), m.ramp(m.noise(0.5, 4), [(0.35, "#7d6a58"), (0.65, "#ffffff")]), 0.8))
    m.bump(m.noise(26, 7, 0.8), 0.7, 0.04)
    v = np.c_[gx.ravel(), gy.ravel(), z.ravel()]
    f = [(j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i) for j in range(M_ - 1) for i in range(N - 1)]
    mesh("crust", v, f, m.m, smooth=True)
    cam = kit.camera((0, 0, 20), (0, 0, 0), 50)
    cam.rotation_euler = (0, 0, 0)
    cam.data.type, cam.data.ortho_scale = "ORTHO", 16

if "mask" in o:
    s.render.film_transparent = True
    s.render.image_settings.color_mode = "RGBA"
    for q in list(s.collection.objects):
        if q.type == "MESH" and q not in FRONT:
            q.visible_camera = False
    s.cycles.samples = 24
kit.render(o, f"/tmp/{view}.png")
