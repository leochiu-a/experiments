"""What Orlo's pictures and its bench are made of. One unit is the radius of the saucer (80 mm); z is up and the
front faces -y. The kit of materials and shapes is Eave's."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "eave" / "scripts" / "blender"))
import kit  # noqa: E402
from kit import M, TAU, ball, box, lathe, mesh, rgb, tube  # noqa: E402

ART = Path(__file__).resolve().parents[1] / "art" / "out"
R = np.random.default_rng(8)

# Radius and height, from the middle of the underside round to the middle of the dish. src/engine/saucer.ts has the
# same numbers.
PROFILE = [
    (0.0, 0.03), (0.6, 0.03), (0.63, 0.0), (0.79, 0.0), (0.82, 0.02), (0.845, 0.06), (0.915, 0.235), (0.925, 0.25),
    (0.965, 0.255), (0.985, 0.275), (0.995, 0.31), (1.0, 0.4), (0.985, 0.43), (0.955, 0.442), (0.915, 0.436),
    (0.89, 0.415), (0.875, 0.38), (0.83, 0.17), (0.8, 0.115), (0.74, 0.09), (0.5, 0.084), (0.0, 0.08),
]


def obj(m):
    return m.node("TexCoord").outputs["Object"]


def clay(name="clay", a="#a3502b", b="#cf7a48", bloom="#e6b591", rough=0.92):
    """Fired earth: mottled, sandy, with pits and a little lime where water has dried."""
    m = M(name, rough=rough)
    v = obj(m)
    base = m.ramp(m.noise(2.2, 6, 0.6, v), [(0.3, a), (0.68, b)])
    lime = m.ramp(m.noise(1.7, 7, 0.7, v, 0.4), [(0.56, "#ffffff"), (0.8, bloom)])
    specks = m.ramp(m.noise(46, 3, 0.6, v), [(0.3, "#7a3a20"), (0.42, "#ffffff")])
    m.color(m.mul(m.mul(base, lime, 0.0), specks, 0.65))
    mix = m.node("Mix", data_type="RGBA")
    m.link(m.ramp(m.noise(1.7, 7, 0.7, v, 0.4), [(0.55, "#000000"), (0.85, "#5a5a5a")]), mix.inputs[0])
    m.link(m.b.inputs["Base Color"].links[0].from_socket, mix.inputs[6])
    mix.inputs[7].default_value = rgb(bloom)
    m.color(mix.outputs[2])
    m.bump(m.noise(60, 5, 0.75, v), 0.5, 0.014)
    m.bump(m.noise(17, 4, 0.7, v), 0.3, 0.02)
    return m.m


def plain(name, color, rough=0.6, grain=0.12, **k):
    m = M(name, color, rough, **k)
    m.bump(m.noise(40, 4, 0.7, obj(m)), grain, 0.01)
    return m.m


def soft(o, w=0.02, seg=2):
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = w, seg
    return o


def saucer(mat, at=(0, 0, 0), rot=(0, 0, 0), s=1.0, n=128):
    p = np.array(PROFILE)
    # Rounder than the points: a curve through them.
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    k = np.unique(np.r_[np.linspace(0, t[-1], 90), t])
    q = np.c_[np.interp(k, t, p[:, 0]), np.interp(k, t, p[:, 1])]
    q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
    o = lathe([tuple(x) for x in q], mat, (0, 0, 0), n)
    o.matrix_world = Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(s, 4)
    return o


def cap(name, file, rough=0.5, uv="UV", **k):
    """A material that is a picture from scripts/art."""
    m = M(name, rough=rough, **k)
    t = m.node("TexImage")
    t.image = bpy.data.images.load(str(ART / file))
    m.link(m.node("TexCoord").outputs[uv], t.inputs[0])
    m.color(t.outputs[0])
    return m


def sheet(x0, x1, y0, y1, z, mat, thick=0.0, rot=0.0, at=(0, 0, 0), n=1):
    """A flat piece with its picture laid over it once."""
    X, Y = np.meshgrid(np.linspace(x0, x1, n + 1), np.linspace(y0, y1, n + 1))
    v = np.c_[X.ravel(), Y.ravel(), np.full(X.size, z)]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    o = mesh("sheet", v, f, mat)
    uv = o.data.uv_layers.new(name="UV")
    for loop in o.data.loops:
        q = o.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = ((q.x - x0) / (x1 - x0), (q.y - y0) / (y1 - y0))
    o.location, o.rotation_euler = at, (0, 0, rot)
    if thick:
        d = o.modifiers.new("s", "SOLIDIFY")
        d.thickness, d.offset = thick, -1
    return o


def turned(profile, mat, at=(0, 0, 0), n=64, s=1.0, uv=False):
    o = lathe(profile, mat, at, n)
    o.scale = (s, s, s)
    if uv:
        hi, lo = max(p[1] for p in profile), min(p[1] for p in profile)
        layer = o.data.uv_layers.new(name="UV")
        for poly in o.data.polygons:
            a = [math.atan2(o.data.vertices[o.data.loops[i].vertex_index].co.y, o.data.vertices[o.data.loops[i].vertex_index].co.x) / TAU + 0.5 for i in poly.loop_indices]
            if max(a) - min(a) > 0.5:
                a = [x + 1 if x < 0.5 else x for x in a]
            for i, x in zip(poly.loop_indices, a):
                z = o.data.vertices[o.data.loops[i].vertex_index].co.z
                layer.data[i].uv = (x, (z - lo) / (hi - lo))
    return o


def pot(at=(0, 0, 0), s=1.0, mat=None, h=1.5, soil=True):
    """A flower pot with a collar, standing at `at`."""
    p = [(0, 0), (0.6, 0), (0.63, 0.03), (0.63 + 0.17 * 0.74, h * 0.74), (0.86, h * 0.75), (0.9, h - 0.04), (0.88, h), (0.82, h),
         (0.79, h - 0.05), (0.76, h * 0.8), (0.0, h * 0.8)]
    made = [turned(p, mat or clay("pot"), at, 72, s)]
    if soil:
        d = M("soil", rough=1)
        d.color(d.ramp(d.noise(9, 6, 0.7), [(0.3, "#1d130d"), (0.7, "#4a3423")]))
        d.bump(d.noise(22, 5, 0.8), 1.0, 0.06)
        made.append(turned([(0, h * 0.86), (0.4, h * 0.87), (0.78, h * 0.83)], d.m, at, 40, s))
    return made


def cactus(at, height=1.5, r=0.62, ribs=13, mat=None, flower=True, spines=True, s=1.0, tuft="#f3e3bb"):
    """A barrel with ribs. Returns its parts."""
    if not mat:
        c = M("cactus", rough=0.55, Subsurface_Weight=0.05)
        a = c.node("Attribute", attribute_name="Col")
        c.color(c.mul(a.outputs[0], c.ramp(c.noise(6, 4, 0.6, obj(c)), [(0.3, "#b9c7a0"), (0.7, "#ffffff")]), 0.7))
        c.bump(c.noise(30, 4, 0.7, obj(c)), 0.12, 0.01)
        mat = c.m
    nu, nv = ribs * 12, 40
    u = np.arange(nu) / nu * TAU
    t = np.linspace(0, 1, nv)
    prof = r * (np.sin(np.pi * (0.13 + 0.87 * t) ** 0.8) ** 0.55)
    prof[-1] = 0.015
    v, col, tips = [], [], []
    deep, high = np.array(rgb("#2f5a34")[:3]), np.array(rgb("#7fa75c")[:3])
    for i, z in enumerate(t):
        w = 0.5 + 0.5 * np.cos(u * ribs)
        rad = prof[i] * (0.83 + 0.17 * w**0.7)
        for a, q, k in zip(u, rad, w):
            v.append((q * math.cos(a), q * math.sin(a), z * height))
            col.append(deep + (high - deep) * k**1.4 * (0.7 + 0.3 * z))
    f = [(i * nu + j, i * nu + (j + 1) % nu, (i + 1) * nu + (j + 1) % nu, (i + 1) * nu + j) for i in range(nv - 1) for j in range(nu)]
    body = mesh("cactus", v, f, mat, smooth=True, colors=col)
    body.location, body.scale = at, (s, s, s)
    made = [body]
    if spines:
        sp = M("spine", tuft, 0.5).m
        for k in range(ribs):
            a = k * TAU / ribs
            for z in np.linspace(0.08, 0.95, 15):
                q = np.interp(z, t, prof)
                base = Vector((q * math.cos(a), q * math.sin(a), z * height))
                out = Vector((math.cos(a), math.sin(a), (z - 0.45) * 1.3)).normalized()
                for _ in range(7):
                    d = (out + Vector(R.normal(0, 0.55, 3))).normalized()
                    side = d.cross(Vector((0.3, 0.2, 1))).normalized() * 0.007
                    up = d.cross(side).normalized() * 0.007
                    e = base + d * R.uniform(0.1, 0.19)
                    tips.append((base + side, base - side * 0.5 + up, base - side * 0.5 - up, e))
        v = [tuple(p) for q in tips for p in q]
        f = [g for i in range(len(tips)) for g in ((i * 4, i * 4 + 1, i * 4 + 3), (i * 4 + 1, i * 4 + 2, i * 4 + 3), (i * 4 + 2, i * 4, i * 4 + 3))]
        o = mesh("spines", v, f, sp)
        o.location, o.scale = at, (s, s, s)
        made.append(o)
    if flower:
        top = Vector(at) + Vector((0, 0, height * 0.985 * s))
        pet = plain("petal", "#e2445a", 0.5, 0.02)
        for ring, (n, l, lift) in enumerate([(14, 0.34, 0.55), (11, 0.27, 0.95), (7, 0.18, 1.25)]):
            for i in range(n):
                a = i * TAU / n + ring * 0.3
                g = np.linspace(0, 1, 6)
                w = 0.075 * np.sin(np.pi * np.clip(g * 0.9 + 0.08, 0, 1)) ** 0.7
                pts, fc = [], []
                for q, ww in zip(g, w):
                    e = lift + 0.35 * q
                    c = np.array([l * q * math.cos(e), 0, l * q * math.sin(e)])
                    pts += [c + [0, -ww, 0.02], c, c + [0, ww, 0.02]]
                for j in range(5):
                    fc += [(j * 3, j * 3 + 1, j * 3 + 4, j * 3 + 3), (j * 3 + 1, j * 3 + 2, j * 3 + 5, j * 3 + 4)]
                o = mesh("petal", pts, fc, pet, smooth=True)
                o.matrix_world = Matrix.Translation(top) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Scale(s, 4)
                made.append(o)
        made.append(ball(tuple(top + Vector((0, 0, 0.08 * s))), 0.075 * s, plain("stamen", "#f2c14b", 0.8)))
    return made


def label(at, text_mat, rot=0.0, lie=True, long=1.5):
    """A wooden plant marker."""
    w = 0.13
    v = [(-long / 2, -w, 0), (long / 2 - 0.25, -w, 0), (long / 2, 0, 0), (long / 2 - 0.25, w, 0), (-long / 2, w, 0)]
    o = mesh("label", v, [(0, 1, 2, 3, 4)], text_mat)
    d = o.modifiers.new("s", "SOLIDIFY")
    d.thickness, d.offset = 0.035, 1
    soft(o, 0.008, 1)
    o.location = at
    o.rotation_euler = (0, 0, rot) if lie else (0, math.pi / 2, rot)
    return o


def trowel(at, rot, handle="#e07b25", s=1.0):
    """Lies on its back; the blade points along +x."""
    steel = M("steel", "#aeb4b3", 0.34, Metallic=0.85)
    steel.bump(steel.noise(30, 4), 0.06, 0.01)
    made = []
    nu, nv = 22, 13
    v = []
    for i in range(nu):
        t = i / (nu - 1)
        w = 0.33 * (math.sin(min(1, t * 1.9 + 0.22) * math.pi / 2)) * (1 - max(0, (t - 0.45) / 0.55) ** 2.2)
        for j in range(nv):
            q = j / (nv - 1) * 2 - 1
            v.append((t * 1.7, q * w, 0.03 + 0.24 * (q * q) * w / 0.33 + 0.12 * (1 - t) ** 3))
    f = [(i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1) for i in range(nu - 1) for j in range(nv - 1)]
    blade = mesh("blade", v, f, steel.m, smooth=True)
    d = blade.modifiers.new("s", "SOLIDIFY")
    d.thickness = 0.03
    made.append(blade)
    made.append(tube([(0.1, 0, 0.17), (-0.15, 0, 0.26), (-0.45, 0, 0.22), (-0.7, 0, 0.17)], [0.05, 0.045, 0.045, 0.045], steel.m, 12))
    hp = [(0.0, -2.3), (0.08, -2.28), (0.14, -2.2), (0.15, -2.0), (0.125, -1.6), (0.15, -1.1), (0.145, -0.85), (0.1, -0.72), (0.0, -0.7)]
    h = lathe(hp, plain("handle", handle, 0.42, 0.03, Coat_Weight=0.3), (0, 0, 0), 32)
    h.matrix_world = Matrix.Translation((0, 0, 0.16)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
    made.append(h)
    ring = lathe([(0.1, -0.9), (0.155, -0.88), (0.155, -0.8), (0.1, -0.78)], steel.m, (0, 0, 0), 24)
    ring.matrix_world = Matrix.Translation((0, 0, 0.16)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
    made.append(ring)
    turn = Matrix.Translation(at) @ Matrix.Rotation(rot, 4, "Z") @ Matrix.Scale(s, 4)
    bpy.context.view_layer.update()
    for o in made:
        o.matrix_world = turn @ o.matrix_world
    return made


def pencil(at, rot, color="#3f7a4c", long=3.2, r=0.075):
    paint = M("lacquer", color, 0.3, Coat_Weight=0.4).m
    bare, lead = plain("bare", "#e2bd8a", 0.8), M("lead", "#2b2a2c", 0.5).m
    x = long / 2
    a = lathe([(0, -x), (r * 0.9, -x), (r, -x + 0.02), (r, x - 0.42), (0, x - 0.42)], paint, (0, 0, 0), 6, smooth=False)
    b = lathe([(r * 1.0, x - 0.44), (r * 0.98, x - 0.41), (0.022, x - 0.07), (0, x - 0.07)], bare, (0, 0, 0), 24)
    c = lathe([(0.023, x - 0.075), (0.004, x), (0, x)], lead, (0, 0, 0), 12)
    for o in (a, b, c):
        o.matrix_world = Matrix.Translation(Vector(at) + Vector((0, 0, r))) @ Matrix.Rotation(rot, 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "Y")
    return [a, b, c]


def twine(at, r=0.42, color="#c9a26a"):
    m = M("twine", color, 0.95)
    m.bump(m.noise(60, 4, 0.7), 0.5, 0.02)
    pts = []
    n = 1500
    for i in range(n):
        a = i * 0.21
        tilt = i * 0.0131
        p = Vector((math.cos(a), math.sin(a), 0)) * r
        p = Euler((math.sin(tilt * 2.3) * 1.3, tilt * 1.7, tilt)).to_matrix() @ p
        pts.append(Vector(at) + p * (0.94 + 0.05 * math.sin(i * 0.37)) + Vector((0, 0, r)))
    return [tube(pts, 0.026, m.m, 5), ball((at[0], at[1], at[2] + r), r * 0.93, m.m)]


def seeds(points, mat, size=0.06):
    v, f = [], []
    k = [(1.6, 0, 0), (0.6, 0.7, 0), (-1, 0.5, 0), (-1, -0.5, 0), (0.6, -0.7, 0), (0.2, 0, 0.45), (0.2, 0, -0.45)]
    g = [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5), (1, 0, 6), (2, 1, 6), (3, 2, 6), (4, 3, 6), (0, 4, 6)]
    for p in points:
        a = Euler((R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), R.uniform(0, TAU))).to_matrix()
        b = len(v)
        v += [tuple(Vector(p) + a @ (Vector(q) * size * 0.6)) for q in k]
        f += [tuple(b + i for i in t) for t in g]
    return mesh("seeds", v, f, mat, smooth=True)


def join(name, objects):
    """One mesh out of many, with modifiers applied."""
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.convert(target="MESH")
    if len(objects) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply()
    o.name = o.data.name = name
    return o


def terracottas():
    """Five clays from pale to dark."""
    return [clay(f"clay{i}", a, b) for i, (a, b) in enumerate([("#a3502b", "#cf7a48"), ("#93472a", "#bd6a40"), ("#b2633a", "#dc9160"), ("#8a3d24", "#b35a37"), ("#a95a3a", "#d58a63")])]


def view(o, w, h, samples=96, exposure=0.0, transparent=False):
    s, _ = kit.reset(w, h, samples, transparent, exposure)
    s.cycles.max_bounces = 6
    return s
