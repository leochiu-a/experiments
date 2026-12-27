"""What the still lifes are made of. One unit is about 10 cm; z is up, the table top is z = 0 and the painter sits at -y.

Everything is tagged with the layer it belongs to (`with layer("front"):`), so one scene can be rendered layer by layer:
a layer's own things are seen, the rest only throws light and shadow on them. The kit under this one is Eave's."""
import math
import sys
from contextlib import contextmanager
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "eave" / "scripts" / "blender"))
import kit  # noqa: E402
from kit import M, TAU, Joiner, blade, box, lathe, mesh, place, rgb, tube  # noqa: E402

R = np.random.default_rng(16)
ACID = "#c8f000"
_tag = ["back"]


@contextmanager
def layer(name):
    before = set(bpy.context.scene.objects)
    yield
    for ob in bpy.context.scene.objects:
        if ob not in before and "layer" not in ob:
            ob["layer"] = name


def obj(m):
    return m.node("TexCoord").outputs["Object"]


def mix(m, fac, a, b):
    x = m.node("Mix", data_type="RGBA")
    m.link(fac, x.inputs[0]).link(a, x.inputs[6]).link(b, x.inputs[7])
    return x.outputs[2]


def grey(m, fac, lo, hi):
    """A 0..1 mask that rises between lo and hi."""
    return m.ramp(fac, [(lo, "#000000"), (hi, "#ffffff")])


# ------------------------------------------------------------------ materials
def skin(name, stops, scale=1.6, rough=0.38, sss=0.12, spots=None, coat=0.15, bump=0.05):
    """Fruit and wax: a colour that drifts, a little light inside."""
    m = M(name, rough=rough, Subsurface_Weight=sss, Subsurface_Scale=0.12, Coat_Weight=coat, Coat_Roughness=0.3)
    m.b.inputs["Subsurface Radius"].default_value = (1.0, 0.45, 0.2)
    c = m.ramp(m.noise(scale, 6, 0.62, obj(m), 0.3), stops)
    if spots:
        c = m.mul(c, m.ramp(m.noise(26, 2, 0.6, obj(m)), [(0.28, spots), (0.4, "#ffffff")]), 0.8)
    m.color(c)
    if bump:
        m.bump(m.noise(22, 4, 0.6, obj(m)), bump, 0.02)
    return m.m


def plastic(name="acid", color=ACID, rough=0.18):
    return M(name, color, rough, Coat_Weight=0.6, Coat_Roughness=0.05, Subsurface_Weight=0.08).m


def metal(name, color="#b58a3c", rough=0.28, dent=0.12):
    m = M(name, color, rough, Metallic=1.0)
    m.color(m.ramp(m.noise(1.8, 6, 0.65, obj(m)), [(0.3, color), (0.75, "#%02x%02x%02x" % tuple(min(255, int(int(color[i : i + 2], 16) * 1.3)) for i in (1, 3, 5)))]))
    m.bump(m.noise(5, 5, 0.6, obj(m)), dent, 0.03)
    return m.m


def linen(name="linen", a="#b9ad97", b="#efe8d8", weave=0.3):
    m = M(name, b, 0.92, Sheen_Weight=0.25)
    m.color(m.ramp(m.noise(1.1, 5, 0.6), [(0.25, a), (0.65, b)]))
    m.bump(m.noise(90, 2), weave, 0.004)
    return m.m


def velvet(name, a, b, sheen=0.8):
    m = M(name, b, 0.85, Sheen_Weight=sheen, Sheen_Roughness=0.35)
    m.b.inputs["Sheen Tint"].default_value = rgb(b)
    m.color(m.ramp(m.noise(0.9, 5, 0.6), [(0.3, a), (0.7, b)]))
    m.bump(m.noise(60, 2), 0.2, 0.004)
    return m.m


def clear(name="clear", tint="#dfeadb", rough=0.0, ior=1.45):
    m = M(name, tint, rough, IOR=ior, Transmission_Weight=1.0)
    m.bump(m.noise(2.2, 2, 0.5, obj(m)), 0.08, 0.02)
    return m.m


def pane(name="pane"):
    """Blown glass seen as what lies behind it plus a rim and highlights; light passes straight through."""
    m = M(name)
    tr, gl, w, x = m.node("BsdfTransparent"), m.node("BsdfGlossy"), m.node("LayerWeight"), m.node("MixShader")
    tr.inputs[0].default_value = rgb("#f3f6f1")
    gl.inputs["Roughness"].default_value = 0.03
    w.inputs[0].default_value = 0.25
    m.link(m.ramp(w.outputs[1], [(0.0, "#1c1c1c"), (0.55, "#2c2c2c"), (1.0, "#b0b0b0")]), x.inputs[0])
    m.link(tr.outputs[0], x.inputs[1]).link(gl.outputs[0], x.inputs[2]).link(x.outputs[0], m.n["Material Output"].inputs[0])
    return m.m


def oak(name="oak", a="#2a160b", b="#6d4222", rough=0.42):
    return kit.wood(name, a, b, 0, rough)


# ------------------------------------------------------------------ shapes
def turn(profile, mat, at=(0, 0, 0), rot=(0, 0, 0), s=1.0, n=96, sub=True):
    """A lathed thing; the profile is smoothed unless `sub` is off."""
    o = lathe(profile, mat, at, n, scale=s)
    if sub:
        d = o.modifiers.new("s", "SUBSURF")
        d.levels = d.render_levels = 2
    o.rotation_euler = rot
    return o


def warp(o, fn):
    v = np.zeros(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get("co", v)
    v = fn(v.reshape(-1, 3))
    o.data.vertices.foreach_set("co", np.asarray(v, np.float32).ravel())
    o.data.update()
    return o


def wave(v, k, seed=0):
    """Cheap smooth noise for uneven fruit."""
    r = np.random.default_rng(seed)
    out = np.zeros(len(v))
    for i in range(6):
        out += np.sin(v @ (r.normal(0, 1, 3) * k * (1 + i * 0.35)) + r.uniform(0, 6)) / (1 + i * 0.6)
    return out / 3


def ball(at, r, mat, squash=1.0, bumpy=0.0, seed=0, rot=(0, 0, 0), n=48):
    a = np.linspace(0, math.pi, n)
    o = turn([(max(1e-4, math.sin(t)) * r, -math.cos(t) * r * squash) for t in a], mat, at, rot, n=n * 2, sub=False)
    if bumpy:
        warp(o, lambda v: v * (1 + bumpy * wave(v / r, 2.2, seed))[:, None])
    return o


def stem(base, tip, r, mat, bend=0.1):
    a, b = np.asarray(base, float), np.asarray(tip, float)
    t = np.linspace(0, 1, 9)[:, None]
    side = np.array([0.7, -0.3, 0.2]) * bend
    return tube(a + (b - a) * t + side * np.sin(t * math.pi), np.linspace(r, r * 0.7, 9), mat, 10)


def group(objects, at=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    e = bpy.data.objects.new("group", None)
    bpy.context.scene.collection.objects.link(e)
    for o in objects:
        if o.parent is None:
            o.parent = e
    e.location, e.rotation_euler, e.scale = at, rot, (s, s, s)
    return e


def pear(at, s=1.0, rot=(0, 0, 0), tint=0, seed=0):
    looks = [
        [(0.25, "#5f6a1e"), (0.5, "#a69a37"), (0.75, "#c98b3a")],
        [(0.25, "#7d2f1a"), (0.5, "#b4622a"), (0.8, "#b99b3f")],
        [(0.25, "#6f7a28"), (0.55, "#b7ad4a"), (0.8, "#d5b552")],
    ]
    m = skin(f"pear{tint}{seed}", looks[tint % 3], 1.0, 0.42, spots="#6b4a1c")
    p = [(0.02, 0.05), (0.2, 0.0), (0.48, 0.08), (0.62, 0.36), (0.6, 0.66), (0.45, 0.98), (0.31, 1.25), (0.25, 1.45), (0.17, 1.58), (0.03, 1.56)]
    o = warp(turn(p, m), lambda v: v + np.c_[0.1 * (v[:, 2] / 1.6) ** 2, 0 * v[:, 0], 0 * v[:, 0]] + 0.02 * wave(v, 2.4, seed)[:, None])
    k = stem((0.1, 0, 1.53), (0.28, 0.02, 1.95), 0.045, oak("stalk", "#1e120a", "#4b3018"))
    return group([o, k], at, rot, s)


def lemon(at, s=1.0, rot=(0, 0, 0), seed=0):
    m = skin("lemon", [(0.2, "#b98a12"), (0.55, "#e6c02a"), (0.85, "#ecd65a")], 1.2, 0.33, 0.1, None, 0.3, 0.0)
    b = bpy.data.materials["lemon"] if False else m
    n = [(0.01, -0.72), (0.09, -0.68), (0.14, -0.6), (0.32, -0.47), (0.47, -0.2), (0.5, 0.05), (0.43, 0.3), (0.26, 0.5), (0.13, 0.58), (0.05, 0.62), (0.01, 0.62)]
    o = warp(turn(n, b), lambda v: v * (1 + 0.03 * wave(v, 3, seed))[:, None])
    pores = bpy.data.textures.new("pores", "STUCCI")
    pores.noise_scale = 0.05
    d = o.modifiers.new("d", "DISPLACE")
    d.texture, d.strength, d.mid_level = pores, 0.018, 0.5
    return group([o], at, rot, s)


def pomegranate(at, s=1.0, rot=(0, 0, 0), seed=0):
    m = skin(f"pom{seed}", [(0.2, "#4d0f0b"), (0.5, "#96261a"), (0.8, "#c4652c")], 1.4, 0.4, 0.05, "#3a120a", 0.2)
    o = ball((0, 0, 0), 0.8, m, 0.93, 0.035, seed)
    crown = Joiner()
    for i in range(6):
        v, f = blade(0.42, 0.22, 0.3, -0.35, 5)
        crown.add(place(v, i * TAU / 6, 1.15, 0, (0.1 * math.cos(i * TAU / 6), 0.1 * math.sin(i * TAU / 6), 0.68)), f)
    c = crown.make("crown", [m])
    c.modifiers.new("t", "SOLIDIFY").thickness = 0.04
    return group([o, c], at, rot, s)


def grapes(at, s=1.0, n=60, dark=True, seed=0, rot=(0, 0, 0), long=1.7, fat=0.75):
    r = np.random.default_rng(seed)
    m = M("grape" + str(dark), rough=0.3, Subsurface_Weight=0.35, Subsurface_Scale=0.12, Coat_Weight=0.25)
    tone = m.node("ObjectInfo").outputs["Random"]
    body = m.ramp(tone, [(0, "#14060f"), (0.5, "#2c0d22"), (1, "#4a1730")] if dark else [(0, "#5f7020"), (0.5, "#93a03c"), (1, "#b9b45a")])
    bloom = grey(m, m.noise(3.2, 5, 0.6, obj(m)), 0.42, 0.75)
    hue = m.ramp(tone, [(0, "#5a5a78"), (1, "#7d7890")] if dark else [(0, "#b8c08a"), (1, "#cfcf9a")])
    m.color(mix(m, m.mul(bloom, m.ramp(tone, [(0, "#555555"), (1, "#999999")])), body, hue))
    put, out = [], []
    for _ in range(4000):
        if len(put) == n:
            break
        z = -long * r.random() ** 0.8
        w = fat * (1 - abs(z) / long) ** 0.55 * (0.75 + 0.25 * math.sin(z * 5))
        a, q = r.uniform(0, TAU), math.sqrt(r.random())
        p = np.array([math.cos(a) * w * q, math.sin(a) * w * q, z])
        if all(np.linalg.norm(p - k) > 0.235 for k in put):
            put.append(p)
    for p in put:
        out.append(ball(p, r.uniform(0.145, 0.17), m.m, 1.08, 0, 0, tuple(r.uniform(0, 3, 3)), 20))
    wood = oak("vine", "#2b1a0c", "#5b4020")
    out.append(tube([(0, 0, -long * 0.7), (0.03, 0, -long * 0.3), (0, 0, 0.1), (0.05, 0, 0.35)], 0.04, wood))
    return group(out, at, rot, s)


def leaves(points, s=0.8, dark=True, seed=0, droop=0.35, wide=0.55):
    """Broad leaves standing off a branch. points: (x, y, z, yaw, pitch)."""
    m = M("leaf" + str(dark), rough=0.45, Subsurface_Weight=0.1, Subsurface_Scale=0.05)
    m.color(m.ramp(m.noise(1.4, 5, 0.6), [(0.25, "#141d0c"), (0.5, "#2c3d17"), (0.75, "#57622a")] if dark else [(0.25, "#3f5220"), (0.6, "#7c8a3a"), (0.85, "#a98f3c")]))
    r = np.random.default_rng(seed)
    j = Joiner()
    for x, y, z, yaw, pitch in points:
        k = s * r.uniform(0.75, 1.15)
        v, f = blade(k, k * wide, 0.16, droop * r.uniform(0.6, 1.5), 12)
        v[:, 2] += 0.03 * k * np.sin(v[:, 0] * 22 / k) * np.abs(v[:, 1]) / k
        j.add(place(v, yaw, pitch, r.uniform(-0.5, 0.5), (x, y, z)), f)
    o = j.make("leaves", [m.m])
    d = o.modifiers.new("s", "SUBSURF")
    d.levels = d.render_levels = 2
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.012
    return o


def book(at, w, d, h, rot, color, pages="#c9b68c"):
    skinm = M("cover" + color, color, 0.55)
    skinm.color(skinm.ramp(skinm.noise(2.6, 7, 0.7, obj(skinm)), [(0.3, "#1a0f08"), (0.42, color), (0.8, color)]))
    skinm.bump(skinm.noise(18, 5, 0.6, obj(skinm)), 0.25, 0.01)
    pg = M("pages", pages, 0.9)
    mp = pg.node("Mapping")
    mp.inputs["Scale"].default_value = (0.2, 0.2, 40)
    pg.link(obj(pg), mp.inputs[0])
    pg.color(pg.ramp(pg.noise(2.4, 3, 0.7, mp.outputs[0]), [(0.3, "#6e5a36"), (0.55, pages)]))
    t = 0.05
    parts = [
        box(-w / 2, w / 2, -d / 2, d / 2, 0, t, skinm.m, 0.015),
        box(-w / 2, w / 2, -d / 2, d / 2, h - t, h, skinm.m, 0.015),
        box(-w / 2 + 0.05, w / 2 - 0.08, -d / 2 + 0.08, d / 2 - 0.08, t, h - t, pg.m),
    ]
    a = np.linspace(-math.pi / 2, math.pi / 2, 14)
    prof = [(-w / 2 - 0.1 * math.cos(q), h / 2 + h / 2 * math.sin(q)) for q in a]
    v = [(x, y, z) for y in np.linspace(-d / 2, d / 2, 2) for x, z in prof]
    f = [(i, i + 1, i + 15, i + 14) for i in range(13)]
    spine = mesh("spine", v, f, skinm.m, smooth=True)
    spine.modifiers.new("t", "SOLIDIFY").thickness = 0.05
    for y in np.linspace(-d / 2 + 0.25, d / 2 - 0.25, 4):
        parts.append(tube([(x - 0.03, y, z) for x, z in prof], 0.028, skinm.m, 8))
    return group(parts + [spine], at, (0, 0, rot))


def candlestick(at, mat, s=1.0):
    p = [(0.0, 0.0), (0.95, 0.0), (1.0, 0.05), (0.92, 0.1), (0.6, 0.16), (0.34, 0.24), (0.2, 0.4), (0.17, 0.5), (0.34, 0.62), (0.34, 0.7), (0.16, 0.82), (0.12, 1.1),
         (0.26, 1.35), (0.28, 1.5), (0.13, 1.7), (0.12, 1.85), (0.24, 1.95), (0.55, 2.0), (0.58, 2.05), (0.5, 2.07), (0.26, 2.06), (0.25, 2.35), (0.29, 2.38), (0.21, 2.4), (0.2, 2.2), (0, 2.2)]
    return turn(p, mat, at, s=s)


def candle(at, h=1.9, r=0.19):
    """Tallow with its runs, the wick bent. The flame itself is drawn in the browser."""
    m = skin("wax", [(0.3, "#c9b27c"), (0.7, "#e9dcb4")], 1.4, 0.4, 0.5, None, 0.1, 0.0)
    parts = [turn([(0.0, 0), (r, 0), (r * 1.02, h * 0.5), (r, h - 0.1), (r * 0.92, h), (r * 0.6, h - 0.05), (0, h - 0.08)], m)]
    q = np.random.default_rng(3)
    for a, l in ((-1.9, 0.9), (-1.2, 1.35), (-2.6, 0.55), (-0.5, 0.7)):
        z = np.linspace(h - 0.02, h - l, 12)
        w = 0.035 + 0.035 * np.linspace(0, 1, 12) ** 3
        parts.append(tube(np.c_[math.cos(a) * r + q.normal(0, 0.003, 12), math.sin(a) * r + q.normal(0, 0.003, 12), z], w, m, 10))
        parts.append(ball((math.cos(a) * r, math.sin(a) * r, h - l), 0.075, m, 1.3, n=16))
    parts.append(tube([(0, 0, h - 0.1), (0.0, 0, h + 0.06), (0.03, 0, h + 0.16), (0.08, 0, h + 0.2)], 0.018, M("wick", "#120c08", 0.9).m))
    return group(parts, at)


def loop(points, r, mat, res=12):
    """A smooth cable or ribbon of round section through a few points."""
    c = bpy.data.curves.new("loop", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", r, 6, res
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(points) - 1)
    for b, p in zip(s.bezier_points, points):
        b.co, b.handle_left_type, b.handle_right_type = p, "AUTO", "AUTO"
    c.materials.append(mat)
    o = bpy.data.objects.new("loop", c)
    bpy.context.scene.collection.objects.link(o)
    return o


# ------------------------------------------------------------------ cloth
def drape(x0, x1, y0, y1, z, mat, solids, n=170, frames=70, seed=1, crumple=0.35, thick=0.02):
    """A real cloth let fall over `solids`, then frozen."""
    r = np.random.default_rng(seed)
    ny = int(n * (y1 - y0) / (x1 - x0))
    ph = r.uniform(0, TAU, 8)
    k = r.normal(0, 1.6, (8, 2))

    def height(X, Y):
        h = np.zeros_like(X)
        for i in range(8):
            h += np.sin(X * k[i, 0] + Y * k[i, 1] + ph[i]) / 8
        return z + crumple * h

    o = kit.grid(x0, x1, y0, y1, n, ny, height, mat)
    c = o.modifiers.new("cloth", "CLOTH")
    q = c.settings
    q.quality, q.mass, q.tension_stiffness, q.compression_stiffness, q.shear_stiffness, q.bending_stiffness = 6, 0.4, 15, 15, 5, 3.0
    q.shrink_min = -0.22
    c.collision_settings.use_self_collision = False
    c.collision_settings.distance_min = 0.02
    c.point_cache.frame_end = frames
    for b in solids:
        if "Collision" not in b.modifiers:
            b.modifiers.new("Collision", "COLLISION")
            b.collision.thickness_outer = 0.02
            b.collision.cloth_friction = 18
    s = bpy.context.scene
    for f in range(1, frames + 1):
        s.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = me
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    sm = o.modifiers.new("m", "SMOOTH")
    sm.factor, sm.iterations = 0.5, 4
    u = o.modifiers.new("s", "SUBSURF")
    u.levels = u.render_levels = 1
    o.modifiers.new("t", "SOLIDIFY").thickness = thick
    s.frame_set(1)
    return o


def hanging(x0, x1, z1, y, mat, drop, folds=9, seed=0, swag=0.0, n=260, m=160, depth=0.45, lean=0.0):
    """A curtain gathered at the top. drop(u) is where it ends below z1; swag pulls the folds to one side."""
    r = np.random.default_rng(seed)
    u, t = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m))
    ph = u * folds * TAU + 0.8 * np.sin(u * 7 + r.uniform(0, 6)) + 0.5 * np.sin(t * 3 + u * 11)
    fold = np.sin(ph) + 0.35 * np.sin(ph * 2.3 + 1.7 * t + 1) + 0.15 * np.sin(ph * 4.1 + 5 * t)
    X = x0 + (x1 - x0) * u + swag * t**1.4 * (1 - u) + 0.07 * np.cos(ph)
    Z = z1 - t * drop(u) - 0.35 * swag * np.sin(math.pi * u) * t
    Y = y + depth * fold * (0.35 + 0.65 * t) + lean * t
    f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1)]
    o = mesh("curtain", np.c_[X.ravel(), Y.ravel(), Z.ravel()], f, mat, smooth=True)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.03
    return o


# ------------------------------------------------------------------ fields
class Field:
    """Shapes joined with a smooth minimum on a grid, then meshed (OpenVDB)."""

    def __init__(self, lo, hi, h):
        self.lo, self.h = np.asarray(lo, float), h
        n = np.ceil((np.asarray(hi, float) - self.lo) / h).astype(int)
        self.p = np.stack(np.meshgrid(*[self.lo[i] + np.arange(n[i]) * h for i in range(3)], indexing="ij"), -1)
        self.d = np.full(n, 9.0)

    def egg(self, at, r, rot=(0, 0, 0)):
        q = (self.p - np.asarray(at)) @ np.array(Euler(rot).to_matrix())
        r = np.asarray(r, float)
        k0 = np.linalg.norm(q / r, axis=-1)
        k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-9
        return k0 * (k0 - 1) / k1

    def rod(self, a, b, ra, rb=None):
        a, b = np.asarray(a, float), np.asarray(b, float)
        t = np.clip(((self.p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        return np.linalg.norm(self.p - a - t[..., None] * (b - a), axis=-1) - (ra + ((ra if rb is None else rb) - ra) * t)

    def add(self, d, k=0.06):
        h = np.clip(0.5 + 0.5 * (self.d - d) / k, 0, 1)
        self.d = self.d * (1 - h) + d * h - k * h * (1 - h)
        return self

    def cut(self, d, k=0.06):
        h = np.clip(0.5 - 0.5 * (self.d + d) / k, 0, 1)
        self.d = self.d * (1 - h) + (-d) * h + k * h * (1 - h)
        return self

    def mesh(self, name, mat):
        import openvdb

        g = openvdb.FloatGrid(background=float(self.h * 3))
        g.copyFromArray(np.clip(self.d / self.h, -3, 3).astype(np.float32))
        v, q = g.convertToQuads(0.0)
        o = mesh(name, np.asarray(v) * self.h + self.lo, np.asarray(q)[:, ::-1], mat, smooth=True)
        return o


# ------------------------------------------------------------------ light, lens, picture
def studio(frame=(2400, 1500), samples=110, exposure=0.0, look="AgX - Medium High Contrast"):
    s, _ = kit.reset(frame[0], frame[1], samples, True, exposure, look)
    s.cycles.max_bounces = 9
    s.cycles.transmission_bounces = 9
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = rgb("#5f5a52")
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.16
    s.world = w
    return s


def window_light(at=(-9, -6, 9), to=(0, 0, 1), size=4.0, power=1500, color="#ffe9c9"):
    l = bpy.data.lights.new("window", "AREA")
    l.energy, l.size, l.color = power, size, rgb(color)[:3]
    o = bpy.data.objects.new("window", l)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def wall(y=3.2, a="#1a1510", b="#4a3d2c", hot=(-2.5, 3.0), spread=6.0):
    """Dark plaster, lighter where the light grazes it."""
    m = M("wall", rough=0.95)
    m.color(m.mul(m.ramp(m.noise(0.55, 7, 0.65), [(0.3, a), (0.72, b)]), m.ramp(m.noise(9, 4, 0.7), [(0.2, "#9a9a9a"), (0.7, "#ffffff")])))
    m.bump(m.noise(6, 8, 0.7), 0.35, 0.05)
    return box(-20, 20, y, y + 0.2, -6, 16, m.m)


def paint_filter(size):
    """Flat strokes that follow the form: Blender's anisotropic Kuwahara filter over the render."""
    s = bpy.context.scene
    t = bpy.data.node_groups.new("paint", "CompositorNodeTree")
    t.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl, k, out = t.nodes.new("CompositorNodeRLayers"), t.nodes.new("CompositorNodeKuwahara"), t.nodes.new("NodeGroupOutput")
    k.inputs["Type"].default_value = "Anisotropic"
    k.inputs["Size"].default_value = size
    k.inputs["Uniformity"].default_value = 3
    k.inputs["Sharpness"].default_value = 0.75
    k.inputs["Eccentricity"].default_value = 1.2
    t.links.new(rl.outputs["Image"], k.inputs["Image"])
    t.links.new(k.outputs[0], out.inputs[0])
    s.compositing_node_group = t


def shoot(names, folder, scale=1.0, samples=None, stroke=6.0, only=None):
    """One picture per layer. The first is the ground: it keeps the shadows of everything that stands on it."""
    s = bpy.context.scene
    s.render.resolution_percentage = int(scale * 100)
    if samples:
        s.cycles.samples = samples
    if stroke:
        paint_filter(stroke * scale)
    Path(folder).mkdir(parents=True, exist_ok=True)
    for name in names:
        if only and name not in only:
            continue
        for ob in s.objects:
            ob.visible_camera = ob.type != "LIGHT" and ob.get("layer", names[0]) == name
            if ob.type == "LIGHT":
                ob.visible_transmission = False
        s.render.film_transparent = name != names[0]
        s.render.filepath = f"{folder}/{name}.png"
        bpy.ops.render.render(write_still=True)


def spots(marks):
    """Where points of the scene land in the picture, 0..1 from its top left corner."""
    from bpy_extras.object_utils import world_to_camera_view

    s = bpy.context.scene
    bpy.context.view_layer.update()
    out = {}
    for k, p in marks.items():
        c = world_to_camera_view(s, s.camera, Vector(p))
        out[k] = [round(c.x, 4), round(1 - c.y, 4)]
    return out
