"""The animals, plants and weather that the page weaves out of bars.

blender -b -P flock.py -- --out <folder> [--only trio,birds] [--every 8]

Every sprite is a short loop in grey with a transparent ground, written as <folder>/<name>/000.png…
scripts/sprites.mjs then shrinks each frame until one pixel is one bar. The small size is why these can
be so plain: a sheep is an ellipsoid under a few hundred curls.
"""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../eave/scripts/blender"))
import numpy as np
from kit import *  # noqa: F403

o = args()
OUT = o.get("out", "/tmp/tethera/sprites")
ONLY = o["only"].split(",") if "only" in o else None
EVERY = int(o.get("every", 1))

# name: cells across, cells down, the box it fills on the page (px), frames
SPRITES = {
    "walker": (170, 118, 680, 472, 24),
    "flock": (200, 150, 1037, 576, 48),
    "tree": (150, 100, 626, 936, 24),
    "ricks": (100, 100, 202, 216, 1),
    "clouda": (100, 100, 936, 648, 24),
    "cloudb": (100, 100, 936, 648, 24),
    "birds": (100, 100, 480, 480, 16),
    "owl": (100, 100, 576, 518, 16),
    "thistle": (125, 150, 634, 979, 36),
    "ewes": (136, 136, 1166, 1420, 32),
    "knoll": (150, 50, 979, 450, 32),
    "branch": (150, 100, 1094, 864, 32),
    "shorn": (100, 100, 1210, 1020, 32),
    "woolly": (100, 100, 720, 1020, 32),
    "crossing": (100, 100, 864, 384, 32),
    "boat": (100, 100, 504, 480, 32),
    "trio": (150, 125, 576, 855, 48),
}


# ---------------------------------------------------------------- parts
def ico(n=1):
    import bmesh

    b = bmesh.new()
    bmesh.ops.create_icosphere(b, subdivisions=n, radius=1)
    v = np.array([p.co[:] for p in b.verts])
    f = np.array([[q.index for q in t.verts] for t in b.faces])
    b.free()
    return v, f


ICO1, ICO2, ICO3 = ico(1), ico(2), ico(3)


def blobs(name, centers, radii, mat, shape=ICO1, squash=None):
    """Many spheres as one mesh."""
    v, f = shape
    c, r = np.asarray(centers, float), np.asarray(radii, float).reshape(-1, 1, 1)
    q = v[None] * r
    if squash is not None:
        q = q * np.asarray(squash).reshape(-1, 1, 3)
    q = q + c[:, None]
    g = (f[None] + (np.arange(len(c)) * len(v))[:, None, None]).reshape(-1, 3)
    return mesh(name, q.reshape(-1, 3), g, mat, smooth=True)


def on_ellipsoid(n, center, radii, seed, jitter=0.03):
    r = np.random.default_rng(seed)
    i = np.arange(n) + 0.5
    z = 1 - 2 * i / n
    a = i * 2.399963
    p = np.c_[np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z]
    return p * radii + r.normal(0, jitter, (n, 3)) + center


def empty(name, at=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.location = at
    bpy.context.scene.collection.objects.link(e)
    if parent:
        e.parent = parent
    return e


class Sheep:
    """Faces +x and stands on z = 0, 1.2 tall. `wool` is how much of it there is: 0 is freshly shorn."""

    def __init__(self, mats, at=(0, 0, 0), yaw=0.0, size=1.0, wool=1.0, seed=1):
        fleece, face, dark = mats
        self.root = empty("sheep", at)
        self.root.rotation_euler = (0, 0, yaw)
        self.root.scale = (size,) * 3
        k = 0.72 + 0.28 * wool
        body = np.array([0.56, 0.3, 0.33]) * (k if wool <= 1 else 1)
        body = body + max(0, wool - 1) * np.array([0.13, 0.2, 0.2])
        self.trunk = empty("trunk", (0, 0, 0.7), self.root)
        n = int(620 * max(0.5, wool))
        r = np.random.default_rng(seed)
        curls = blobs("curls", on_ellipsoid(n, (0, 0, 0), body, seed, 0.018 + 0.012 * wool), r.uniform(0.035, 0.075, n) * (0.55 + 0.45 * wool), fleece)
        core = blobs("core", [(0, 0, 0)], [1], fleece, ICO3, [body])
        tail = blobs("tail", [(-body[0] - 0.01, 0, 0.08 - i * 0.05) for i in range(5)], [0.06, 0.06, 0.055, 0.05, 0.035], fleece)
        for q in (curls, core, tail):
            q.parent = self.trunk
        # neck and head turn together about the shoulder
        self.neck = empty("neck", (body[0] * 0.72, 0, 0.12), self.trunk)
        t = np.linspace(0, 1, 7)
        nc = np.concatenate([on_ellipsoid(34, (0.02 + 0.19 * q, 0, 0.03 + 0.15 * q), (0.2 - 0.07 * q,) * 3, seed + i, 0.012) for i, q in enumerate(t)])
        neck = blobs("neckwool", nc, r.uniform(0.03, 0.055, len(nc)) * (0.5 + 0.5 * wool), fleece)
        neck.parent = self.neck
        self.head = empty("head", (0.24, 0, 0.2), self.neck)
        self.head.scale = (1.18,) * 3
        skull = blobs("skull", [(0.07, 0, 0.02), (0.16, 0, -0.045), (0.245, 0, -0.1), (0.285, 0, -0.125)], [0.105, 0.088, 0.066, 0.055], face, ICO2, [(1.1, 0.82, 1), (1.2, 0.8, 0.95), (1.1, 0.85, 0.9), (0.9, 0.95, 0.85)])
        cap = blobs("cap", on_ellipsoid(46, (0.02, 0, 0.09), (0.1, 0.085, 0.06), seed + 9, 0.008), r.uniform(0.024, 0.04, 46) * (0.6 + 0.4 * wool), fleece)
        eyes = blobs("eyes", [(0.13, s * 0.078, 0.035) for s in (-1, 1)] + [(0.33, s * 0.03, -0.12) for s in (-1, 1)], [0.018, 0.018, 0.012, 0.012], dark)
        for q in (skull, cap, eyes):
            q.parent = self.head
        self.ears = []
        for s_ in (-1, 1):
            e = empty("ear", (0.02, s_ * 0.085, 0.05), self.head)
            q = blobs("lobe", [(0, s_ * 0.085, -0.01)], [1], face, ICO2, [(0.022, 0.1, 0.045)])
            q.parent = e
            self.ears.append(e)
        self.legs = []
        for x, y in ((body[0] * 0.66, -0.13), (body[0] * 0.66, 0.13), (-body[0] * 0.66, -0.13), (-body[0] * 0.66, 0.13)):
            hip = empty("hip", (x, y, 0.61), self.root)
            thigh = blobs("thigh", [(0, 0, -0.08 - 0.05 * i) for i in range(5)], [0.125, 0.12, 0.1, 0.078, 0.056], fleece)
            knee = empty("knee", (0, 0, -0.27), hip)
            shin = blobs("shin", [(0, 0, -0.024 * i) for i in range(13)], [0.041 - 0.0012 * i for i in range(13)], face)
            hoof = blobs("hoof", [(0.012, 0, -0.31)], [1], dark, ICO2, [(0.052, 0.042, 0.036)])
            thigh.parent, shin.parent, hoof.parent = hip, knee, knee
            self.legs.append((hip, knee))

    def pose(self, graze=0.0, nod=0.0, look=0.0, ear=0.0, walk=None, breathe=0.0):
        """graze 0..1 lowers the head to the grass; walk is the phase of a stride."""
        self.neck.rotation_euler = (0, 0.08 + 1.5 * graze + 0.1 * nod, look * 0.5)
        self.head.rotation_euler = (0, -0.22 + 0.1 * graze + 0.25 * nod, look)
        for e, s_ in zip(self.ears, (-1, 1)):
            e.rotation_euler = (s_ * (-0.35 - 0.7 * ear), 0, 0)
        self.trunk.scale = (1, 1 + 0.02 * breathe, 1 + 0.02 * breathe)
        if walk is not None:
            for (hip, knee), p in zip(self.legs, (0.0, 0.5, 0.75, 0.25)):
                a = TAU * (walk + p)
                hip.rotation_euler = (0, 0.42 * math.sin(a), 0)
                knee.rotation_euler = (0, 0.75 * max(0, math.cos(a)) ** 1.5, 0)
            self.trunk.location.z = 0.7 + 0.018 * math.sin(2 * TAU * walk)


def mats():
    f = M("fleece", "#d9d4cc", 0.95)
    k = M("face", "#a39c93", 0.8)
    d = M("dark", "#1c1a18", 0.5)
    return f.m, k.m, d.m


def pulse(t, at, width):
    """A soft bump at `at` on a loop of length 1."""
    d = abs((t - at + 0.5) % 1 - 0.5) / width
    return 0.5 + 0.5 * math.cos(math.pi * d) if d < 1 else 0.0


def ortho(cx, cz, width, y=-20):
    c = camera((cx, y, cz), (cx, 0, cz), 50)
    c.data.type, c.data.ortho_scale = "ORTHO", width
    bpy.context.scene.render.resolution_percentage = 100
    r = bpy.context.scene.render
    c.data.sensor_fit = "HORIZONTAL"
    return c, width * r.resolution_y / r.resolution_x


def light(az=-125, el=42, power=2.5, fill=0.16):
    sky("#ffffff", "#ffffff", fill, "#8a8a8a")
    sun(az, el, power, "#ffffff", 3)


# ---------------------------------------------------------------- sprites: each returns frame(t)
def walker():
    light()
    a = Sheep(mats(), size=1, seed=3)
    ortho(0.12, 0.68, 2.05)
    return lambda t: a.pose(nod=0.35 * math.sin(2 * TAU * t), walk=-t, ear=0.2 * math.sin(TAU * t))


def flock():
    light(-115, 48)
    m = mats()
    ss = [Sheep(m, (-1.9, 0.5, 0.18), 0.15, 1.12, 1.15, 1), Sheep(m, (0.1, -0.4, -0.05), 2.9, 1.0, 1.0, 2), Sheep(m, (1.55, 0.2, 0.12), 0.1, 1.05, 1.1, 3)]
    ortho(-0.1, 0.62, 5.3)

    def frame(t):
        ss[0].pose(graze=0.15 + 0.1 * pulse(t, 0.3, 0.2), look=0.5 * pulse(t, 0.55, 0.3), ear=pulse(t, 0.62, 0.05) + pulse(t, 0.72, 0.05), breathe=math.sin(TAU * t))
        ss[1].pose(graze=0.95 - 0.12 * pulse(t, 0.4, 0.2), nod=0.3 * math.sin(3 * TAU * t), breathe=math.sin(TAU * t + 1))
        ss[2].pose(graze=1.0 - 0.1 * pulse(t, 0.8, 0.2), nod=0.3 * math.sin(4 * TAU * t + 1), breathe=math.sin(TAU * t + 2))

    return frame


def tree():
    light(-120, 40, 2.45, 0.16)
    m = M("needles", "#c8c8c8", 1).m
    bark = M("bark", "#5a5a5a", 1).m
    r = np.random.default_rng(4)
    tiers = []
    for i in range(26):
        k = i / 25
        z, rad = 0.5 + 6.6 * k, 2.25 * (1 - k) ** 0.8 + 0.08
        e = empty("tier", (0, 0, z))
        n = int(26 * (1 - k) + 6)
        c, rr = [], []
        for j in range(n):
            a = TAU * (j / n) + r.uniform(-0.15, 0.15) + i
            L = rad * r.uniform(0.72, 1.1)
            for s_ in np.linspace(0.1, 1, 9):
                c.append((math.cos(a) * L * s_, math.sin(a) * L * s_, -0.42 * s_**1.4 * rad * 0.5 + r.normal(0, 0.025)))
                rr.append(0.15 * (1 - 0.6 * s_) + 0.03)
        blobs("needle", c, rr, m).parent = e
        tiers.append(e)
    tube([(0, 0, -1), (0, 0, 7)], 0.12, bark)
    ortho(0.0, 3.4, 5.2)

    def frame(t):
        for i, e in enumerate(tiers):
            k = i / 25
            e.location.x = 0.16 * k * k * math.sin(TAU * t) + 0.05 * k * math.sin(2 * TAU * t + 1)
            e.rotation_euler = (0, 0.03 * math.sin(TAU * t - 2 * k), 0.05 * math.sin(TAU * t + i))

    return frame


def ricks():
    light()
    hay = M("hay", "#cfcfcf", 1).m
    r = np.random.default_rng(2)
    for x, y, h in ((-0.55, 0, 1.5), (0.62, 0.3, 1.75)):
        c = []
        for q in range(900):
            z, a = r.uniform(0, 1) ** 1.2, r.uniform(0, TAU)
            rad = 0.56 * (1 - z**1.7) ** 0.75 * (0.86 + 0.14 * min(1, z * 5)) + 0.02
            c.append((x + math.cos(a) * rad, y + math.sin(a) * rad, z * h))
        blobs("rick", c, r.uniform(0.05, 0.09, 900), hay)
        tube([(x, y, h - 0.2), (x + 0.02, y, h + 0.35)], 0.025, hay)
    ortho(0.05, 0.98, 2.5)
    return lambda t: None


def cloud(seed, az):
    light(az, 38, 3.2, 0.35)
    m = M("cloud", "#e6e6e6", 1).m
    r = np.random.default_rng(seed)
    heaps = []
    for i in range(30):
        x = r.normal(0, 1.15)
        top = 1.45 * math.exp(-((x - 0.3) ** 2) / 1.6)
        heaps.append((x, r.normal(0, 0.4), r.uniform(0, max(0.15, top)), r.uniform(0.32, 0.6), r.uniform(0, 1)))
    es = []
    for i, (x, y, z, rad, ph) in enumerate(heaps):
        e = empty("heap", (x, y, z))
        n = 60
        blobs("puff", on_ellipsoid(n, (0, 0, 0), (rad, rad, rad * 0.8), i, 0.05), r.uniform(0.1, 0.24, n), m).parent = e
        blobs("puffcore", [(0, 0, 0)], [rad * 0.95], m, ICO3).parent = e
        es.append((e, ph, x, z))
    ortho(0.1, 0.75, 5.4)

    def frame(t):
        for e, ph, x, z in es:
            k = 1 + 0.12 * math.sin(TAU * (t + ph))
            e.scale = (k, k, k)
            e.location.x, e.location.z = x + 0.08 * math.sin(TAU * (t + ph)), z + 0.05 * math.cos(TAU * (t + ph))
            e.rotation_euler = (0.1 * math.sin(TAU * t), 0.12 * math.sin(TAU * (t + ph)), 0)

    return frame


def bird(mat, span=1.0, head=0.11, face=False):
    """Two-jointed wings on a body flying to +x."""
    root = empty("bird")
    blobs("body", [(-0.3, 0, 0.0), (-0.12, 0, 0), (0.06, 0, 0.01), (0.24, 0, 0.03), (0.4, 0, 0.05)], [0.05, 0.1, 0.13, 0.12, head], mat, ICO2).parent = root
    v = [(-0.28, -0.03, 0), (-0.28, 0.03, 0), (-0.62, 0.12, 0), (-0.62, -0.12, 0)]
    mesh("tail", np.array(v), np.array([[0, 1, 2, 3]]), mat).parent = root
    wings = []
    for s_ in (-1, 1):
        a = empty("shoulder", (0.1, s_ * 0.08, 0.05), root)
        c = 0.36 if face else 0.27
        q = mesh("inner", np.array([(c * 0.5, 0, 0), (-c * 0.75, 0, 0), (-c * 0.8, s_ * 0.55 * span, 0), (c * 0.65, s_ * 0.5 * span, 0)]), np.array([[0, 1, 2, 3]]), mat)
        q.parent = a
        b = empty("wrist", (0, s_ * 0.52 * span, 0), a)
        ty = 0.75 * span
        pts = [(c * 0.65, 0, 0)] + [(c * (0.55 - 0.45 * k) - (0.0 if k < 1 else 0.05), s_ * ty * k, 0) for k in (0.5, 0.85, 1)] + [(-c * (0.4 + 0.5 * (1 - k)), s_ * ty * k, 0) for k in (0.86, 0.6, 0.3)] + [(-c * 0.8, 0, 0)]
        q = mesh("outer", np.array(pts), np.array([list(range(len(pts)))]), mat)
        q.parent = b
        wings.append((a, b, s_))

    def flap(t):
        u = math.sin(TAU * t)
        for a, b, s_ in wings:
            a.rotation_euler = (s_ * (0.2 + 0.75 * u), 0.12 * math.cos(TAU * t), 0)
            b.rotation_euler = (s_ * (-0.2 + 0.65 * math.sin(TAU * t - 1.1)), 0, -s_ * 0.2 * max(0, -u))
        root.location.z = root["z"] - 0.07 * u

    root["z"] = 0.0
    return root, flap


def birds():
    light(-120, 60, 0.72, 0.09)
    m = M("wing", "#e0e0e0", 1).m
    fl = []
    for x, z, y, ph, k in ((1.5, 0.9, 0, 0.0, 0.72), (0.2, 1.5, 1, 0.35, 0.62), (-0.35, 0.25, 0.5, 0.6, 0.7), (-1.5, 1.05, 1, 0.15, 0.56), (-1.55, -0.6, 0, 0.8, 0.6)):
        b, f = bird(m)
        b.location, b["z"], b.scale = (x, y, z), z, (k,) * 3
        b.rotation_euler = (0.55, 0, 0.35)
        fl.append((f, ph))
    ortho(0, 0.4, 5.2)
    return lambda t: [f(t + ph) for f, ph in fl]


def owl():
    light(-110, 45, 1.73, 0.16)
    m = M("feather", "#d8d8d8", 1).m
    d = M("eye", "#0a0a0a", 1).m
    b, f = bird(m, 1.25, 0.2, True)
    q = blobs("disc", [(0.52, -0.07, 0.07), (0.52, 0.07, 0.07)], [0.09, 0.09], m, ICO2)
    q.parent = b
    q = blobs("eyes", [(0.58, -0.09, 0.09), (0.58, 0.07, 0.09)], [0.035, 0.035], d, ICO2)
    q.parent = b
    b["z"] = 0.0
    b.scale = (1.25,) * 3
    b.rotation_euler = (0.75, -0.1, math.pi + 0.45)
    ortho(0, 0.1, 3.9)
    return f


def thistle():
    light(-150, 40, 2.30, 0.23)
    stem, bloom = M("stem", "#8d8d8d", 1).m, M("bloom", "#f2f2f2", 1).m
    r = np.random.default_rng(8)
    parts = []  # (object, when it opens, how long it takes)

    def leaf(at, a, size, when):
        e = empty("leaf", at)
        e.rotation_euler = (r.uniform(-0.6, 0.6), 0, 0)
        v, f = [], []
        n = 13
        for i in range(n):
            k = i / (n - 1)
            w = size * 0.26 * math.sin(math.pi * min(1, k * 0.92 + 0.08)) * (1 if i % 2 else 0.42)
            c = np.array([math.cos(a + 0.35 * k) * size * k, 0, math.sin(a - 0.8 * k) * size * k])
            nrm = np.array([-math.sin(a), 0, math.cos(a)])
            v += [c - nrm * w - at * 0, c + np.array((0, -0.03, 0)), c + nrm * w]
            if i:
                q = 3 * i
                f += [[q - 3, q - 2, q + 1, q], [q - 2, q - 1, q + 2, q + 1]]
        mesh("blade", np.array(v), np.array(f), stem).parent = e
        parts.append((e, when, 0.3))

    def plant(x, h, lean, seed, when):
        zs = np.linspace(-0.3, h, 40)
        path = np.c_[x + lean * (zs / h) ** 2 + 0.05 * np.sin(zs * 2 + seed), np.full(40, r.uniform(-0.5, 0.5)), zs]
        n = 90
        t_ = np.linspace(0, 1, n)
        p = np.c_[np.interp(t_, np.linspace(0, 1, 40), path[:, 0]), np.interp(t_, np.linspace(0, 1, 40), path[:, 1]), np.interp(t_, np.linspace(0, 1, 40), path[:, 2])]
        for i in range(n):  # the stem comes up bead by bead
            e = empty("bead", p[i])
            blobs("b", [(0, 0, 0)], [0.05 - 0.018 * i / n], stem).parent = e
            parts.append((e, when + 0.42 * i / n, 0.05))
        for i in range(int(h * 3.2)):
            k = (i + 1) / (h * 3.2 + 1)
            j = int(k * (n - 1))
            leaf(p[j], (0.35 + r.uniform(0, 0.5)) if i % 2 else math.pi - 0.35 - r.uniform(0, 0.5), 1.05 * (1 - 0.55 * k) * r.uniform(0.8, 1.15), when + 0.42 * k)
        head(p[-1], 0.33 * r.uniform(0.9, 1.2), when + 0.42)

    def head(at, size, when):
        e = empty("head", at)
        bulb = on_ellipsoid(120, (0, 0, size * 0.55), (size * 0.62, size * 0.62, size * 0.6), 3, 0.01)
        blobs("bulb", bulb, r.uniform(0.03, 0.06, 120), stem).parent = e
        parts.append((e, when, 0.2))
        e2 = empty("bloom", at + np.array((0, 0, size * 0.9)))
        c = []
        for q in range(170):
            a, s_ = r.uniform(0, TAU), r.uniform(0, 1) ** 0.6
            d = np.array([math.cos(a) * s_ * 1.0, math.sin(a) * s_ * 1.0, 1.15 - 0.35 * s_])
            c += [d * size * u * 1.25 for u in np.linspace(0.12, 1, 7)]
        blobs("rays", c, np.full(len(c), 0.022), bloom).parent = e2
        parts.append((e2, when + 0.1, 0.34))

    plant(-0.25, 4.6, 0.35, 1, 0.0)
    plant(0.35, 3.1, 0.45, 2, 0.08)
    plant(-0.75, 2.2, -0.2, 3, 0.16)
    plant(0.95, 1.5, 0.3, 4, 0.2)
    ortho(0.05, 2.72, 3.62)

    def frame(t):
        t = t * 36 / 35
        for e, at, d in parts:
            k = max(0.0001, min(1, (t - at) / d))
            k = 1 - (1 - k) ** 3
            e.scale = (k, k, k)

    return frame


def ewes():
    light(-60, 24, 2.45, 0.11)
    m = mats()
    a, b = Sheep(m, (0.35, 0, 0), 2.6, 1.0, 1.2, 5), Sheep(m, (1.5, 1.2, -0.05), 3.3, 1.0, 1.1, 6)
    ortho(0.2, 0.78, 1.8)

    def frame(t):
        a.pose(graze=0.02, look=0.35 * pulse(t, 0.4, 0.35), ear=pulse(t, 0.2, 0.08) + pulse(t, 0.7, 0.08), breathe=math.sin(TAU * t), nod=0.2 * math.sin(TAU * t))
        b.pose(graze=0.1, look=-0.3 * pulse(t, 0.6, 0.3), ear=pulse(t, 0.5, 0.06), breathe=math.sin(TAU * t + 2))

    return frame


def knoll():
    light(-125, 46)
    m = mats()
    grass = M("turf", "#c4c4c4", 1).m
    r = np.random.default_rng(5)
    h = lambda x: -0.035 * (x + 1.6) ** 2 - 0.05 * (x + 1.6)  # noqa: E731
    c, rr = [], []
    for q in range(9000):
        x, d = r.uniform(-6.5, 5.6), r.uniform(0, 1) ** 1.4
        c.append((x, 1 + d, h(x) - d * (1.5 - 0.19 * abs(x + 0.8)) + r.normal(0, 0.03)))
        rr.append(r.uniform(0.03, 0.08))
    blobs("turf", c, rr, grass)
    ss = [Sheep(m, (x, 0, h(x) - 0.02), a, 0.8, 1.05, i) for i, (x, a) in enumerate(((-3.3, 0.2), (-1.1, 2.8), (2.2, 0.1)))]
    ortho(-0.45, -0.35, 11.4)

    def frame(t):
        for i, a in enumerate(ss):
            a.pose(graze=0.9 - 0.5 * pulse(t, 0.2 + 0.3 * i, 0.2), nod=0.3 * math.sin((2 + i) * TAU * t), breathe=math.sin(TAU * t + i))

    return frame


def branch():
    light(-120, 40, 1.87, 0.18)
    bark = M("bark", "#cccccc", 1).m
    r = np.random.default_rng(21)
    parts = []

    def grow(p, a, length, rad, t0, depth):
        n = int(length / 0.055)
        for i in range(n):
            k = i / n
            a += r.normal(0, 0.12)
            p = p + np.array([math.cos(a), 0, math.sin(a)]) * 0.055
            e = empty("bead", p)
            blobs("b", [(0, 0, 0)], [rad * (1 - 0.6 * k) + 0.012], bark).parent = e
            t = t0 + 0.5 * k * length / 6
            parts.append((e, t))
            if depth < 3 and i > 5 and r.random() < (0.055 if depth == 0 else 0.07):
                grow(p.copy(), a + r.choice((-1, 1)) * r.uniform(0.6, 1.1), length * (1 - k) * r.uniform(0.35, 0.65) + 0.25, rad * (1 - 0.6 * k) * 0.65, t + 0.02, depth + 1)

    grow(np.array([-4.2, 0, 5.2]), -0.75, 7.6, 0.17, 0.0, 0)
    grow(np.array([-3.6, 0, 5.0]), -1.35, 4.6, 0.12, 0.05, 0)
    last = max(t for _, t in parts)
    ortho(-0.2, 1.7, 8.4)

    def frame(t):
        t = t * 32 / 31 * (last + 0.06)
        for e, at in parts:
            k = max(0.0001, min(1, (t - at) / 0.05))
            e.scale = (k, k, k)

    return frame


def shorn():
    light(-65, 50, 2.59, 0.10)
    rock = M("rock", "#a8a8a8", 1).m
    r = np.random.default_rng(12)
    c, rr = [], []
    for q in range(2600):  # a crag of stacked slabs
        z = r.uniform(-1.3, 1.5)
        w = 0.62 + 0.42 * (1.5 - z) ** 0.9 * 0.62
        c.append((1.5 + r.uniform(-1, 1) * w + 0.12 * math.sin(4 * z), r.uniform(-0.5, 0.6), z))
        rr.append(r.uniform(0.07, 0.17))
    blobs("crag", c, rr, rock, ICO1, r.uniform(0.6, 1.5, (2600, 3)))
    c = []
    for q in range(5200):
        x = r.uniform(-4, 4)
        c.append((x, r.uniform(-1.2, 0.4), -1.35 + 0.12 * math.sin(x * 1.3) + r.uniform(-0.3, 0.05)))
    blobs("grass", c, r.uniform(0.03, 0.07, 5200), rock)
    a = Sheep(mats(), (1.42, -0.1, 1.55), 2.75, 0.98, 0.0, 4)
    ortho(0.35, 1.03, 5.05)
    return lambda t: a.pose(graze=0.05, look=0.4 * pulse(t, 0.5, 0.35), ear=pulse(t, 0.3, 0.07) + pulse(t, 0.8, 0.07), breathe=math.sin(TAU * t), nod=0.15 * math.sin(TAU * t))


def woolly():
    light(-80, 40, 3.2, 0.2)
    a = Sheep(mats(), (0, 0, 0), 0.5, 1.15, 2.6, 4)
    snow = M("snow", "#ffffff", 1).m
    r = np.random.default_rng(3)
    c = np.c_[r.uniform(-1.6, 1.6, 60), r.uniform(-1, 1, 60), r.uniform(0.1, 3.6, 60)]
    flakes = []
    for p in c:
        e = empty("flake", p)
        blobs("f", [(0, 0, 0)], [r.uniform(0.016, 0.032)], snow).parent = e
        flakes.append((e, p.copy(), r.uniform(0, TAU)))
    ortho(0.05, 1.35, 2.7)

    def frame(t):
        a.pose(graze=0.1, look=-0.35 * pulse(t, 0.5, 0.35), ear=pulse(t, 0.3, 0.07), breathe=math.sin(TAU * t), nod=0.15 * math.sin(TAU * t))
        for e, p, ph in flakes:
            e.location = (p[0] + 0.12 * math.sin(TAU * t + ph), p[1], (p[2] - 3.7 * t) % 3.7)

    return frame


def crossing():
    light(-120, 40)
    m = mats()
    ss = [(Sheep(m, (x, y, -0.55), a, 1.0, 1.0, i), x, i) for i, (x, y, a) in enumerate(((-2.4, 0.3, 0.05), (-0.8, 0, 0.1), (0.85, 0.4, 0.0), (2.3, 0.1, 0.08)))]
    ortho(0.1, 0.42, 6.6)

    def frame(t):
        for a, x, i in ss:
            a.root.location.z = -0.55 + 0.05 * math.sin(TAU * t + 1.4 * i)
            a.root.location.x = x + 0.07 * math.sin(TAU * t + i)
            a.pose(graze=0.02, nod=0.3 * math.sin(TAU * t + i), look=0.2 * math.sin(TAU * t + 2 * i), ear=pulse(t, 0.2 * i + 0.1, 0.08))

    return frame


def boat():
    light(-120, 44)
    plank = M("plank", "#8a8a8a", 1).m
    hull = empty("hull")
    v, f = [], []
    n, k = 22, 7
    for i in range(n):
        u = i / (n - 1) * 2 - 1
        w = 0.42 * (1 - u**4) ** 0.6 + 0.015
        for j in range(k):
            a = math.pi * j / (k - 1)
            v.append((1.25 * u, -math.cos(a) * w, 0.34 + 0.16 * u * u - math.sin(a) * 0.42))
    for i in range(n - 1):
        for j in range(k - 1):
            q = i * k + j
            f.append([q, q + 1, q + k + 1, q + k])
    mesh("boat", np.array(v), np.array(f), plank, smooth=True).parent = hull
    a = Sheep(mats(), (-0.12, 0, 0.16), 0.12, 0.92, 1.1, 7)
    a.root.parent = hull
    tube([(0.95, 0, 0.2), (0.97, 0, 1.5), (1.12, 0, 1.62), (1.26, 0, 1.5)], 0.02, plank).parent = hull
    blobs("lantern", [(1.26, 0, 1.36)], [0.1], glow("lantern", "#ffffff", 4), ICO2).parent = hull
    ortho(0.05, 0.72, 3.1)

    def frame(t):
        hull.rotation_euler = (0, 0.05 * math.sin(TAU * t), 0)
        hull.location.z = 0.04 * math.sin(TAU * t + 1)
        a.pose(graze=0.0, look=0.35 * math.sin(TAU * t), ear=pulse(t, 0.4, 0.08), nod=0.2 * math.sin(TAU * t + 1))

    return frame


def trio():
    light(-125, 40, 2.74, 0.18)
    m = mats()
    # tethera stands on tan, tan on yan; a lamb keeps count
    yan, tan = Sheep(m, (0.0, 0, 0.0), math.pi - 0.12, 1.12, 1.15, 1), Sheep(m, (-0.05, 0, 1.07), math.pi + 0.1, 1.0, 1.05, 2)
    tethera = Sheep(m, (0.02, 0, 2.04), math.pi / 2 + math.pi, 0.86, 1.05, 3)
    lamb = Sheep(m, (0.86, -0.75, -0.06), 0.45, 0.58, 0.95, 4)
    ortho(0.16, 1.47, 2.42)

    def frame(t):
        w = math.sin(TAU * t)
        yan.pose(graze=0.0, nod=0.25 * math.sin(TAU * t), look=0.3 * pulse(t, 0.7, 0.2), ear=pulse(t, 0.15, 0.05), breathe=w)
        tan.root.rotation_euler = (0, 0.02 * w, math.pi + 0.1)
        tan.pose(graze=0.05, look=0.45 * pulse(t, 0.35, 0.25), ear=pulse(t, 0.4, 0.05) + pulse(t, 0.5, 0.05), breathe=-w)
        tethera.root.location.x = 0.02 + 0.035 * w
        tethera.root.rotation_euler = (0, 0.045 * w, -math.pi / 2)
        tethera.pose(graze=0.12, look=0.5 * math.sin(TAU * t), nod=0.2 * math.sin(2 * TAU * t), ear=pulse(t, 0.6, 0.05) + pulse(t, 0.85, 0.05))
        lamb.pose(graze=0.0, look=-0.4 * pulse(t, 0.5, 0.25), nod=0.4 * math.sin(2 * TAU * t), ear=pulse(t, 0.25, 0.05) + pulse(t, 0.75, 0.05))

    return frame


if __name__ == "__main__":
    MAKERS = {**{k: globals()[k] for k in SPRITES if k in globals()}, "clouda": lambda: cloud(3, -120), "cloudb": lambda: cloud(9, -70)}

    for name, (cx, cy, w, h, n) in SPRITES.items():
        if ONLY and name not in ONLY:
            continue
        k = max(1.0, 3.2 * cx / w)
        s, stash = reset(int(w * k), int(h * k), int(o.get("samples", 24)), True, 0.0, "None")
        s.view_settings.view_transform = "Standard"
        s.cycles.max_bounces = 2
        s.render.use_persistent_data = True
        frame = MAKERS[name]()
        os.makedirs(f"{OUT}/{name}", exist_ok=True)
        for i in range(0, n, EVERY):
            frame(i / n)
            s.render.filepath = f"{OUT}/{name}/{i:03d}.png"
            bpy.ops.render.render(write_still=True)
        print("SPRITE", name, n)
