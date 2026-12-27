"""The railway's toys. Every part is written twice: as a mesh to photograph and as the wires the scan draws."""
import math

import bpy
import numpy as np
from kit import M, fabric, glow, link, rgb, wood  # noqa: F401

TAU = 2 * math.pi
AXES = {"x": (1, 2, 0), "y": (2, 0, 1), "z": (0, 1, 2)}  # which coordinates run round, and which runs along


class Toy:
    """Meshes and wires of one thing in its own space: it faces +x and stands on z = 0."""

    def __init__(self, name):
        self.name, self.v, self.f, self.m, self.mats, self.wires = name, [], [], [], [], []

    def add(self, v, f, mat):
        base = sum(len(x) for x in self.v)
        if mat not in self.mats:
            self.mats.append(mat)
        self.v.append(np.asarray(v, float))
        self.f += [[i + base for i in q] for q in f]
        self.m += [self.mats.index(mat)] * len(f)

    def wire(self, *lines):
        for line in lines:
            line = np.asarray(line, float)
            self.wires += [(a, b) for a, b in zip(line[:-1], line[1:])]

    def box(self, x0, x1, y0, y1, z0, z1, mat, wire=True, turn=0.0, at=(0, 0, 0), tilt=0.0):
        v = np.array([(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)], float)
        ca, sa = math.cos(tilt), math.sin(tilt)
        v = v @ np.array([(ca, 0, sa), (0, 1, 0), (-sa, 0, ca)]).T
        c, s = math.cos(turn), math.sin(turn)
        v = v @ np.array([(c, -s, 0), (s, c, 0), (0, 0, 1)]).T + np.array(at, float)
        self.add(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], mat)
        if wire:
            self.wire(*[(v[a], v[b]) for a, b in ((0, 1), (2, 3), (4, 5), (6, 7), (0, 2), (1, 3), (4, 6), (5, 7), (0, 4), (1, 5), (2, 6), (3, 7))])

    def turned(self, profile, at, axis, mat, n=36, rings=None, ribs=8, wire=True, caps=True):
        """A profile of (radius, place along the axis) turned round it."""
        a, b, c = AXES[axis]
        p = np.asarray(profile, float)
        t = np.arange(n) / n * TAU
        v = np.zeros((len(p), n, 3))
        v[..., a], v[..., b], v[..., c] = p[:, :1] * np.cos(t), p[:, :1] * np.sin(t), p[:, 1:]
        v += np.array(at, float)
        f = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(p) - 1) for k in range(n)]
        if caps:
            f += [tuple(range(n))[::-1], tuple((len(p) - 1) * n + k for k in range(n))]
        self.add(v.reshape(-1, 3), f, mat)
        if wire:
            step = max(1, n // 18)
            for i in range(len(p)) if rings is None else rings:
                if p[i, 0] > 0.03:
                    self.wire(np.vstack([v[i, ::step], v[i, :1]]))
            for k in range(ribs):
                self.wire(v[:, k * n // ribs])

    def cyl(self, r, a, b, at, axis, mat, **kw):
        self.turned([(r, a), (r, b)], at, axis, mat, **kw)

    def ring(self, r, w, thick, at, axis, mat, n=36, wire=True):
        """A tyre: radius r, width w, thickness thick."""
        self.turned([(r - thick, -w / 2), (r, -w / 2), (r, w / 2), (r - thick, w / 2), (r - thick, -w / 2)], at, axis, mat, n, rings=(1, 2), ribs=0, wire=wire, caps=False)

    def arch(self, x0, x1, half, z, rise, thick, mat, n=14):
        """A roof bent over y."""
        y = np.linspace(-half, half, n)
        zz = z + rise * (1 - (y / half) ** 2)
        v = [(x, yy, q + d) for x in (x0, x1) for d in (0, thick) for yy, q in zip(y, zz)]
        g = lambda i, d, k: (i * 2 + d) * n + k  # noqa: E731
        f = []
        for k in range(n - 1):
            f += [(g(0, 1, k), g(1, 1, k), g(1, 1, k + 1), g(0, 1, k + 1)), (g(0, 0, k), g(0, 0, k + 1), g(1, 0, k + 1), g(1, 0, k))]
            for i in (0, 1):
                q = (g(i, 0, k), g(i, 1, k), g(i, 1, k + 1), g(i, 0, k + 1))
                f.append(q if i == 0 else q[::-1])
        for i in (0, n - 1):
            f.append((g(0, 0, i), g(1, 0, i), g(1, 1, i), g(0, 1, i)))
        self.add(v, f, mat)
        v = np.array(v)
        for x in np.linspace(x0, x1, 5):
            self.wire(np.c_[np.full(n, x), y, zz + thick])
        for k in (0, n // 3, n - 1 - n // 3, n - 1):
            self.wire((v[g(0, 1, k)], v[g(1, 1, k)]))

    def build(self, bevel=0.018, coll=None):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata([tuple(p) for p in np.vstack(self.v)], [], self.f)
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", np.array(self.m, np.int32))
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.validate()
        me.set_sharp_from_angle(angle=math.radians(38))
        o = link(bpy.data.objects.new(self.name, me), coll)
        if bevel:
            b = o.modifiers.new("b", "BEVEL")
            b.width, b.segments, b.limit_method, b.angle_limit = bevel, 2, "ANGLE", math.radians(50)
            b.harden_normals = True
        return o


# ---------------------------------------------------------------- paint
def enamel(name, color, rough=0.32):
    m = M(name, color, rough, Coat_Weight=0.35, Coat_Roughness=0.15)
    worn = m.ramp(m.noise(3.1, 6, 0.7, m.node("TexCoord").outputs["Object"]), [(0.28, "#6a5a50"), (0.42, "#ffffff")])
    base = m.node("RGB")
    base.outputs[0].default_value = rgb(color)
    m.color(m.mul(base.outputs[0], worn, 0.55))
    m.bump(m.noise(14, 4), 0.08, 0.01)
    return m.m


def paints():
    p = {}
    for name, color in dict(red="#a8281f", cream="#d9c6a0", blue="#2d4d78", green="#2f5a48", yellow="#d19a2c", black="#1c1a1c", roof="#5c5450").items():
        p[name] = enamel(name, color)
    p["brass"] = M("brass", "#d9a441", 0.28, Metallic=1.0).m
    p["tin"] = M("tin", "#b9b4ac", 0.35, Metallic=1.0).m
    p["lamp"] = glow("lamp", "#ffe2a8", 9)
    p["coal"] = M("coal", "#17151a", 0.35).m
    p["glass"] = M("marble", "#5b8fae", 0.05, Transmission_Weight=0.7).m
    p["sugar"] = M("sugar", "#efe8dc", 0.8, Subsurface_Weight=0.2).m
    p["pale"] = wood("pale", "#a8794a", "#d3a873", 0, 0.55)
    p["thread"] = fabric("thread", "#b5402f", 90)
    p["card"] = M("card", "#a68763", 0.9).m
    return p


# ---------------------------------------------------------------- rolling stock
def wheel(t, x, z, r, side, p, spokes=8):
    y = side * 0.62
    t.ring(r, 0.16, 0.09, (x, y, z), "y", p["red"] if r > 0.4 else p["black"])
    t.ring(r + 0.05, 0.04, 0.08, (x, y - side * 0.09, z), "y", p["tin"], wire=False)
    t.cyl(0.1, -0.12, 0.12, (x, y, z), "y", p["tin"], n=16, ribs=0)
    for k in range(spokes):
        a = k / spokes * TAU
        t.box(0.06, r - 0.05, -0.03, 0.03, -0.025, 0.025, p["red"] if r > 0.4 else p["black"], at=(x, y, z), tilt=a, wire=k % 2 == 0)


def buffers(t, x, way, p):
    for y in (-0.42, 0.42):
        t.cyl(0.06, 0, 0.2, (x if way > 0 else x - 0.2, y, 0.64), "x", p["tin"], n=12, ribs=0)
        t.cyl(0.15, 0, 0.05, (x + way * 0.2 - 0.025, y, 0.64), "x", p["tin"], n=20, ribs=0)
    t.box(min(x, x + way * 0.42), max(x, x + way * 0.42), -0.05, 0.05, 0.56, 0.64, p["brass"], wire=False)


def loco(p, coat="red", key=True):
    t = Toy("loco-" + coat)
    body, z = p[coat], 1.36
    t.box(-2.2, 2.25, -0.5, 0.5, 0.46, 0.7, p["black"])
    t.box(-2.25, 2.3, -0.78, 0.78, 0.7, 0.78, p["black"])
    t.box(2.18, 2.3, -0.78, 0.78, 0.46, 0.84, p["red"])
    t.cyl(0.6, -0.6, 1.78, (0, 0, z), "x", body, n=48, ribs=10, rings=())
    for x in (-0.45, 0.2, 0.95, 1.7):
        t.cyl(0.618, x - 0.035, x + 0.035, (0, 0, z), "x", p["brass"], n=48, ribs=0, rings=(0,))
    t.turned([(0.62, 1.78), (0.62, 2.12), (0.56, 2.16), (0.5, 2.19), (0.25, 2.27), (0.02, 2.29)], (0, 0, z), "x", p["black"], n=48, rings=(0, 1, 3))
    t.box(2.2, 2.3, -0.03, 0.03, 1.1, 1.62, p["tin"], wire=False)
    t.turned([(0.2, 0), (0.17, 0.12), (0.16, 0.5), (0.2, 0.62), (0.31, 0.76), (0.31, 0.84), (0.24, 0.84), (0.2, 0.7), (0.05, 0.6)], (1.92, 0, z + 0.5), "z", p["black"], rings=(0, 2, 4, 5), n=32)
    t.cyl(0.325, 0.75, 0.83, (1.92, 0, z + 0.5), "z", p["brass"], n=32, ribs=0, wire=False)
    t.turned([(0.34, 0), (0.29, 0.08), (0.27, 0.26), (0.2, 0.4), (0.1, 0.47), (0.02, 0.49)], (0.62, 0, z + 0.53), "z", p["brass"], rings=(0, 2, 3), n=32)
    t.turned([(0.17, 0), (0.12, 0.05), (0.1, 0.22), (0.13, 0.26), (0.13, 0.31), (0.03, 0.33)], (-0.2, 0, z + 0.56), "z", p["brass"], rings=(0, 3), n=20, ribs=4)
    # cab: posts and panels round open windows
    for y in (-0.76, 0.7):
        t.box(-2.15, -0.6, y, y + 0.06, 0.78, 1.42, body)
        t.box(-2.15, -0.6, y, y + 0.06, 1.98, 2.14, body)
        for x0, x1 in ((-2.15, -2.0), (-1.45, -1.33), (-0.75, -0.6)):
            t.box(x0, x1, y, y + 0.06, 1.42, 1.98, body)
    t.box(-0.66, -0.6, -0.76, 0.76, 0.78, 2.14, body)
    t.box(-2.15, -2.09, -0.76, 0.76, 0.78, 1.3, body)
    t.arch(-2.35, -0.42, 0.88, 2.12, 0.22, 0.05, p["black"])
    # lamp
    t.cyl(0.15, 2.12, 2.34, (0, 0, 2.0), "x", p["brass"], n=24, ribs=4)
    t.cyl(0.12, 2.34, 2.355, (0, 0, 2.0), "x", p["lamp"], n=24, ribs=0, wire=False)
    for side in (-1, 1):
        for x in (-1.3, -0.1, 1.1):
            wheel(t, x, 0.62, 0.5, side, p)
        wheel(t, 1.95, 0.42, 0.3, side, p, 6)
        y = side * 0.76
        t.box(-1.35, 1.15, y - 0.025, y + 0.025, 0.38, 0.47, p["tin"])
        t.cyl(0.17, 1.5, 2.05, (0, side * 0.72, 0.68), "x", p["brass"], n=20, ribs=4)
    buffers(t, 2.3, 1, p)
    buffers(t, -2.2, -1, p)
    if key:  # it winds up
        y, x = -0.6, 0.3
        t.cyl(0.05, -0.62, 0, (x, y, z), "y", p["brass"], n=12, ribs=0)
        for d in (-1, 1):
            t.ring(0.24, 0.07, 0.09, (x + d * 0.27, y - 0.6, z + 0.02), "y", p["brass"], 28)
    return t


def chassis(t, p, half=1.7):
    t.box(-half, half, -0.5, 0.5, 0.48, 0.66, p["black"])
    for side in (-1, 1):
        for x in (-half * 0.62, half * 0.62):
            wheel(t, x, 0.42, 0.32, side, p, 6)
    buffers(t, half, 1, p)
    buffers(t, -half, -1, p)


def tender(p, coat="red"):
    t = Toy("tender-" + coat)
    chassis(t, p, 1.35)
    b = p[coat]
    t.box(-1.35, 1.35, -0.76, -0.7, 0.66, 1.55, b)
    t.box(-1.35, 1.35, 0.7, 0.76, 0.66, 1.55, b)
    t.box(-1.35, -1.29, -0.7, 0.7, 0.66, 1.55, b)
    t.box(1.29, 1.35, -0.7, 0.7, 0.66, 1.3, b)
    t.box(-1.3, 1.3, -0.7, 0.7, 0.66, 1.1, p["black"], wire=False)
    r = np.random.default_rng(4)
    for x in np.linspace(-1.05, 1.05, 6):
        for y in (-0.42, 0, 0.42):
            q = 0.2 + r.uniform(0, 0.05)
            t.turned([(q * math.sin(a), -q * math.cos(a)) for a in np.linspace(0.05, math.pi - 0.05, 9)], (x + r.uniform(-0.06, 0.06), y, 1.32 + r.uniform(-0.06, 0.14)), "z", p["glass"], n=20, rings=(2, 4), ribs=0)
    return t


def van(p, coat="cream"):
    t = Toy("van-" + coat)
    chassis(t, p)
    b = p[coat]
    t.box(-1.75, 1.75, -0.78, 0.78, 0.66, 2.05, b)
    for side in (-1, 1):
        y = side * 0.8
        for x in np.linspace(-1.7, 1.7, 9):
            t.box(x - 0.03, x + 0.03, min(y, y - side * 0.04), max(y, y - side * 0.04), 0.68, 2.03, b)
        t.box(-0.5, 0.5, y - 0.03, y + 0.03, 0.72, 1.98, p["brass"] if coat == "x" else b)
        t.box(-0.75, 0.75, y - 0.04, y + 0.04, 1.98, 2.02, p["tin"], wire=False)
        t.box(0.36, 0.42, y - 0.06, y + 0.06, 1.2, 1.5, p["tin"], wire=False)
    t.arch(-1.9, 1.9, 0.9, 2.04, 0.26, 0.05, p["roof"])
    return t


def wagon(p, coat="blue"):
    """Open, and full of sugar."""
    t = Toy("wagon-" + coat)
    chassis(t, p)
    b = p[coat]
    for y in (-0.78, 0.72):
        t.box(-1.75, 1.75, y, y + 0.06, 0.66, 1.4, b)
        for x in np.linspace(-1.6, 1.6, 6):
            t.box(x - 0.035, x + 0.035, y - 0.03, y + 0.09, 0.66, 1.42, b)
    for x in (-1.75, 1.69):
        t.box(x, x + 0.06, -0.72, 0.72, 0.66, 1.4, b)
    r = np.random.default_rng(8)
    for i, x in enumerate(np.linspace(-1.36, 1.36, 6)):
        for y in (-0.38, 0.02, 0.42):
            h = 0.24
            t.box(-h, h, -h * 0.8, h * 0.8, -h * 0.8, h * 0.8, p["sugar"], turn=r.uniform(-0.5, 0.5), at=(x, y - 0.02, 1.32 + r.uniform(-0.05, 0.12)), tilt=r.uniform(-0.25, 0.25))
    return t


def reel(p, coat="green"):
    """A flat wagon with a reel of thread on it."""
    t = Toy("reel-" + coat)
    chassis(t, p)
    t.box(-1.75, 1.75, -0.76, 0.76, 0.66, 0.78, p[coat])
    z = 1.55
    for x in (-1.0, 0.84):
        t.cyl(0.76, x, x + 0.16, (0, 0, z), "x", p["pale"], n=40, ribs=8)
    t.turned([(0.55, -0.84), (0.6, -0.5), (0.61, 0.4), (0.55, 0.84)], (0, 0, z), "x", p["thread"], n=40, ribs=12)
    for x in (-0.6, 0.6):
        for y in (-0.56, 0.46):
            t.box(x - 0.1, x + 0.1, y, y + 0.1, 0.78, 1.05, p["pale"])
    return t


# ---------------------------------------------------------------- the line
def track(points, p, tie=0.62, gauge=0.62):
    """Tin rails on wooden sleepers along a line of points."""
    pts = np.asarray(points, float)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    at = lambda s: np.array([np.interp(s, d, pts[:, 0]), np.interp(s, d, pts[:, 1])])  # noqa: E731
    t = Toy("track")
    n = max(2, int(d[-1] / tie))
    for i in range(n + 1):
        s = d[-1] * i / n
        a, b = at(max(0, s - 0.05)), at(min(d[-1], s + 0.05))
        ang = math.atan2(*(b - a)[::-1])
        c = at(s)
        t.box(-0.13, 0.13, -0.98, 0.98, 0.0, 0.07, p["pale"], turn=ang, at=(c[0], c[1], 0), wire=i % 2 == 0)
    m = max(2, int(d[-1] / 0.4)) if np.ptp(np.arctan2(*np.diff(pts, axis=0).T[::-1])) > 1e-3 else 2
    s = np.linspace(0, d[-1], m)
    line = np.array([at(x) for x in s])
    tan = np.gradient(line, axis=0)
    nor = np.c_[-tan[:, 1], tan[:, 0]] / np.linalg.norm(tan, axis=1)[:, None]
    for side in (-1, 1):
        lo, hi = line + nor * (side * gauge - 0.04), line + nor * (side * gauge + 0.04)
        v = np.vstack([np.c_[q, np.full(m, z)] for q, z in ((lo, 0.07), (hi, 0.07), (hi, 0.15), (lo, 0.15))])
        f = [(k * m + i, k * m + i + 1, ((k + 1) % 4) * m + i + 1, ((k + 1) % 4) * m + i) for k in range(4) for i in range(m - 1)]
        f += [(0, m, 2 * m, 3 * m), (m - 1, 4 * m - 1, 3 * m - 1, 2 * m - 1)]
        t.add(v, f, p["tin"])
        t.wire(np.c_[line + nor * side * gauge, np.full(m, 0.15)])
    return t


def arc(cx, cy, r, a0, a1, n=24):
    a = np.radians(np.linspace(a0, a1, n))
    return np.c_[cx + r * np.cos(a), cy + r * np.sin(a)]
