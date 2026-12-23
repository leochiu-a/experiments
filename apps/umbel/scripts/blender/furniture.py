"""Umbel's furniture, built from boxes, tubes and turned shapes. One unit is 100 mm; z is up and the front
faces -y. The same builders make the photographs, the line drawings and the models on the product pages."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "eave" / "scripts" / "blender"))
import kit  # noqa: E402

CORAL, GREEN, BLUE, YELLOW, INK, CREAM = "#e2512f", "#5f8f5a", "#3f78ad", "#f0b429", "#26262a", "#ece4d2"


class Shop:
    """What a piece is made of, and how fine. `plain` leaves out textures (for a GLB), `sharp` leaves out bevels
    (for a drawing)."""

    def __init__(self, paint=CORAL, plain=False, sharp=False):
        self.plain, self.sharp, self.made, self.turn = plain, sharp, [], Matrix()
        self.rng = np.random.default_rng(4)
        tones = [("#54392e", "#7b584a"), ("#5c4033", "#866152"), ("#4c342a", "#6f4f42")]
        if plain:
            self.woods = [kit.M(f"wood{i}", b, 0.72).m for i, (_, b) in enumerate(tones)]
        else:
            self.woods = [kit.wood(f"wood{i}", a, b, 0, 0.68) for i, (a, b) in enumerate(tones)]
        self.paint = self._paint("paint", paint)
        self.ink = self._paint("ink", INK)
        self.cream = kit.M("cream", CREAM, 0.55).m
        self.steel = kit.M("steel", "#b9bcbc", 0.32, Metallic=0.9).m
        self.colors = {}

    def _paint(self, name, c):
        m = kit.M(name, c, 0.42)
        if not self.plain:
            m.bump(m.noise(90, 3), 0.05, 0.004)
        return m.m

    def color(self, c):
        if c not in self.colors:
            self.colors[c] = kit.M(f"c{c[1:]}", c, 0.55).m
        return self.colors[c]

    @property
    def wood(self):
        return self.woods[self.rng.integers(0, 3)]

    def keep(self, o):
        o.matrix_world = self.turn @ o.matrix_basis
        self.made.append(o)
        return o

    # -- parts
    def slab(self, at, size, mat, rot=(0, 0, 0), bevel=0.018):
        """A box by its centre and size."""
        o = kit.box(-size[0] / 2, size[0] / 2, -size[1] / 2, size[1] / 2, -size[2] / 2, size[2] / 2, mat,
                    0 if self.sharp else min(bevel, min(size) * 0.3))
        o.location, o.rotation_euler = at, rot
        o.matrix_basis = Matrix.Translation(at) @ o.rotation_euler.to_matrix().to_4x4()
        return self.keep(o)

    def beam(self, a, b, w, h, mat, up=(0, 0, 1)):
        """A bar of section w × h from a to b."""
        a, b = Vector(a), Vector(b)
        x = (b - a).normalized()
        y = Vector(up).cross(x)
        y = y.normalized() if y.length > 1e-4 else Vector((0, 1, 0))
        z = x.cross(y)
        o = kit.box(-(b - a).length / 2, (b - a).length / 2, -w / 2, w / 2, -h / 2, h / 2, mat,
                    0 if self.sharp else min(0.018, min(w, h) * 0.3))
        m = Matrix((x, y, z)).transposed().to_4x4()
        m.translation = (a + b) / 2
        o.matrix_basis = m
        return self.keep(o)

    def loop(self, pts, w, h, mat, axis="x"):
        """A closed frame of flat bar with mitred corners: the points lie in a plane across `axis`."""
        p = np.array(pts, float)
        n = len(p)
        v = []
        for i in range(n):
            a, b = p[i] - p[i - 1], p[(i + 1) % n] - p[i]
            na, nb = np.array([-a[1], a[0]]) / np.hypot(*a), np.array([-b[1], b[0]]) / np.hypot(*b)
            m = (na + nb) / (1 + na @ nb)
            for s in (0, 1):
                q = p[i] + m * h * s
                for t in (-w / 2, w / 2):
                    v.append((t, *q) if axis == "x" else (q[0], t, q[1]))
        f = []
        for i in range(n):
            a, b = i * 4, (i + 1) % n * 4
            f += [(a, b, b + 1, a + 1), (a + 3, b + 3, b + 2, a + 2), (a + 2, b + 2, b, a), (a + 1, b + 1, b + 3, a + 3)]
        o = kit.mesh("loop", v, f, mat)
        self._soften(o)
        return self.keep(o)

    def _soften(self, o, w=0.014):
        import bmesh

        b = bmesh.new()
        b.from_mesh(o.data)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        b.to_mesh(o.data)
        b.free()
        if not self.sharp:
            m = o.modifiers.new("b", "BEVEL")
            m.width, m.segments, m.limit_method = w, 2, "ANGLE"

    def plate(self, outline, depth, mat, at=(0, 0, 0), rot=(0, 0, 0)):
        """A flat shape in the xz plane, `depth` thick, its face towards -y."""
        n = len(outline)
        v = [(x, -depth / 2, z) for x, z in outline] + [(x, depth / 2, z) for x, z in outline]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
        o = kit.mesh("plate", v, f, mat)
        self._soften(o, min(0.012, depth * 0.3))
        from mathutils import Euler

        o.matrix_basis = Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4()
        return self.keep(o)

    def turned(self, profile, mat, at=(0, 0, 0), n=40, rot=(0, 0, 0)):
        from mathutils import Euler

        o = kit.lathe(profile, mat, n=n)
        o.location = (0, 0, 0)
        if not self.sharp:
            o.data.set_sharp_from_angle(angle=0.6)
        o.matrix_basis = Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4()
        return self.keep(o)

    def rod(self, a, b, r, mat, n=16):
        a, b = Vector(a), Vector(b)
        o = kit.lathe([(0, 0), (r, 0), (r, (b - a).length), (0, (b - a).length)], mat, n=n)
        o.data.set_sharp_from_angle(angle=0.6)
        m = (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4()
        m.translation = a
        o.matrix_basis = m
        return self.keep(o)

    def pipe(self, pts, r, mat, n=12):
        return self.keep(kit.tube(pts, r, mat, n))

    def text(self, s, size, at, mat, rot=(math.pi / 2, 0, 0), align="CENTER"):
        if self.sharp:
            return None
        c = bpy.data.curves.new("text", "FONT")
        c.body, c.size, c.align_x, c.align_y, c.extrude = s, size, align, "CENTER", 0.003
        c.resolution_u = 3
        c.materials.append(mat)
        o = bpy.data.objects.new("text", c)
        bpy.context.scene.collection.objects.link(o)
        from mathutils import Euler

        o.matrix_basis = Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4()
        return self.keep(o)

    def map(self, w, h, at, tilt=0.0):
        """A garden from above, printed on a board: beds, a pond, a dotted path."""
        if self.sharp:
            return
        old = self.turn
        self.turn = old @ Matrix.Translation(at) @ Matrix.Rotation(tilt, 4, "X")
        c, y = self.color, -0.03
        self.plate([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], 0.03, c("#efe9d8"), (0, y, 0))
        blob = lambda cx, cz, rx, rz, k: [(cx * w + rx * w * (1 + 0.16 * math.sin(3 * t + k)) * math.cos(t), cz * h + rz * h * (1 + 0.2 * math.cos(2 * t + k)) * math.sin(t)) for t in np.linspace(0, kit.TAU, 26, endpoint=False)]
        for i, (cx, cz, rx, rz, col) in enumerate([(-0.24, 0.14, 0.18, 0.2, "#9dbb7e"), (0.2, 0.22, 0.2, 0.13, "#c9d79f"), (0.18, -0.2, 0.17, 0.14, "#8fb4cf"), (-0.22, -0.24, 0.15, 0.1, "#dba678")]):
            self.plate(blob(cx, cz, rx, rz, i), 0.012, c(col), (0, y - 0.018, 0))
        for i in range(17):
            t = i / 16
            self.plate(blob((t - 0.5) * 0.86, 0.02 + 0.13 * math.sin(t * 7), 0.009, 0.009 * w / h, 0), 0.012, c("#c2452a"), (0, y - 0.024, 0))
        self.plate([(-w / 2, h / 2 - h * 0.13), (w / 2, h / 2 - h * 0.13), (w / 2, h / 2), (-w / 2, h / 2)], 0.012, c("#2c4a3b"), (0, y - 0.03, 0))
        self.text("YOU ARE SMALL AND HERE", h * 0.062, (0, y - 0.045, h / 2 - h * 0.068), c("#efe9d8"))
        self.turn = old


# ---------------------------------------------------------------- lawn
def longlegs(s):
    for x in (-0.82, 0, 0.82):
        s.loop([(-0.3, 0), (0.3, 0), (0.22, 0.4), (-0.22, 0.4)], 0.07, 0.03, s.paint)
        s.made[-1].matrix_world = s.turn @ Matrix.Translation((x, 0, 0))
    for i in range(5):
        s.slab((0, -0.2 + i * 0.1, 0.44), (1.86, 0.086, 0.075), s.wood)


def cricket_stand(s):
    for x in (-0.95, 0, 0.95):
        for i in range(3):
            y, z = -0.5 + i * 0.5, 0.3 + i * 0.3
            s.beam((x, y - 0.18, 0), (x, y - 0.18, z), 0.06, 0.06, s.paint)
        s.beam((x, 0.72, 0), (x, 0.72, 1.24), 0.06, 0.06, s.paint)
        s.beam((x, -0.7, 0.03), (x, 0.74, 0.03), 0.06, 0.06, s.paint)
        s.beam((x, -0.66, 0.28), (x, 0.72, 1.1), 0.06, 0.05, s.paint)
    for i in range(3):
        y, z = -0.5 + i * 0.5, 0.33 + i * 0.3
        for j in range(3):
            s.slab((0, y - 0.14 + j * 0.13, z), (2.1, 0.115, 0.06), s.wood)
    for z in (1.12, 1.24):
        s.slab((0, 0.76, z + 0.05), (2.1, 0.05, 0.09), s.wood)


def clover_table(s):
    for x in (-0.55, 0.55):
        s.loop([(-0.36, 0), (0.36, 0), (0.27, 0.68), (-0.27, 0.68)], 0.08, 0.035, s.paint)
        s.made[-1].matrix_world = s.turn @ Matrix.Translation((x, 0, 0))
        s.beam((x, -0.78, 0.22), (x, 0.78, 0.22), 0.08, 0.035, s.paint)
        for y in (-0.68, 0.68):
            s.beam((x, y - 0.1, 0), (x, y - 0.1, 0.4), 0.08, 0.035, s.paint, up=(1, 0, 0))
            s.beam((x, y + 0.1, 0), (x, y + 0.1, 0.4), 0.08, 0.035, s.paint, up=(1, 0, 0))
            s.beam((x, y - 0.12, 0.4), (x, y + 0.12, 0.4), 0.08, 0.035, s.paint)
    for i in range(6):
        s.slab((0, -0.3 + i * 0.12, 0.72), (1.8, 0.106, 0.07), s.wood)
    for y in (-0.68, 0.68):
        for j in (-0.065, 0.065):
            s.slab((0, y + j, 0.45), (1.8, 0.115, 0.07), s.wood)


def dew_fountain(s):
    s.slab((0, 0.05, 0.5), (0.3, 0.26, 1.0), s.paint, bevel=0.03)
    for i in range(3):
        s.slab((-0.095 + i * 0.095, -0.095, 0.45), (0.082, 0.03, 0.82), s.wood)
    s.slab((0, 0.02, 1.02), (0.36, 0.38, 0.05), s.ink)
    s.turned([(0, 0.0), (0.11, 0.01), (0.17, 0.05), (0.19, 0.11), (0.175, 0.11), (0.15, 0.06), (0, 0.03)], s.steel, (0, -0.24, 0.62))
    s.pipe([(0, -0.02, 1.04), (0, -0.02, 1.16), (0, -0.06, 1.2), (0, -0.16, 1.2), (0, -0.2, 1.16), (0, -0.2, 1.12)], 0.022, s.steel)
    s.pipe([(0, -0.08, 0.68), (0, -0.2, 0.655)], 0.03, s.steel)
    s.turned([(0, -0.001), (0.042, 0.02), (0.05, 0.05), (0.03, 0.1), (0, 0.14)], s.color("#cfe6ea"), (0, -0.2, 0.97), rot=(0, 0, 0))


# ---------------------------------------------------------------- border
def moth_lamp(s):
    s.turned([(0, 0), (0.17, 0), (0.17, 0.03), (0.05, 0.05), (0.04, 0.09), (0.03, 0.12), (0.03, 1.72), (0, 1.72)], s.paint)
    s.pipe([(0, 0, 1.6), (0, 0, 1.85), (0.04, 0, 1.98), (0.14, 0, 2.05), (0.26, 0, 2.03), (0.32, 0, 1.96)], 0.024, s.paint)
    s.turned([(0.015, 0.1), (0.05, 0.09), (0.16, 0.05), (0.235, 0), (0.225, -0.004), (0.15, 0.035), (0, 0.06)], s.paint, (0.32, 0, 1.86))
    s.turned([(0, -0.13), (0.05, -0.12), (0.085, -0.08), (0.095, -0.03), (0.08, 0.02), (0.04, 0.05), (0, 0.055)], s.glow, (0.32, 0, 1.86))
    for i in range(4):
        s.slab((0.055 * math.cos(i * math.pi / 2), 0.055 * math.sin(i * math.pi / 2), 0.55), (0.06, 0.06, 0.62), s.wood)


def bee_shelter(s):
    for x in (-0.9, 0.9):
        for y in (-0.32, 0.34):
            s.slab((x, y, 0.8 + 0.05 * (y < 0)), (0.07, 0.07, 1.6 + 0.1 * (y < 0)), s.paint)
        s.beam((x, -0.5, 1.67), (x, 0.46, 1.585), 0.07, 0.06, s.paint)
    for i in range(7):
        t = i / 6
        s.slab((0, -0.48 + 0.92 * t, 1.735 - 0.082 * t), (2.1, 0.145, 0.045), s.wood, rot=(-0.088, 0, 0))
    for i in range(8):
        s.slab((0, 0.39, 0.42 + i * 0.13), (1.86, 0.04, 0.112), s.wood)
    for x in (-0.55, 0.55):
        s.beam((x, 0.1, 0), (x, 0.1, 0.38), 0.06, 0.06, s.paint)
        s.beam((x, -0.06, 0.38), (x, 0.36, 0.38), 0.06, 0.04, s.paint)
    for j in range(3):
        s.slab((0, 0.0 + j * 0.12, 0.43), (1.5, 0.106, 0.055), s.wood)
    s.slab((-0.9, -0.42, 1.36), (0.03, 0.3, 0.3), s.color(YELLOW))
    s.text("B", 0.22, (-0.92, -0.42, 1.36), s.ink, rot=(math.pi / 2, 0, -math.pi / 2))


def bud_planter(s):
    for x in (-0.5, 0.5):
        for y in (-0.32, 0.32):
            s.slab((x, y, 0.28), (0.07, 0.07, 0.56), s.paint)
    for i in range(4):
        z = 0.12 + i * 0.12
        for y in (-0.37, 0.37):
            s.slab((0, y, z), (1.14, 0.04, 0.105), s.wood)
        for x in (-0.55, 0.55):
            s.slab((x, 0, z), (0.04, 0.7, 0.105), s.wood)
    s.slab((0, 0, 0.46), (1.02, 0.68, 0.04), s.color("#3a2c22"))
    if s.sharp:
        return
    leaf = s.color("#5d7f3c")
    r = np.random.default_rng(3)
    for i in range(34):
        v, f = kit.blade(r.uniform(0.4, 0.75), 0.075, 0.25, r.uniform(0.2, 0.7), 6)
        o = kit.mesh("leaf", kit.place(v, r.uniform(0, kit.TAU), r.uniform(0.6, 1.4), 0, (r.uniform(-0.38, 0.38), r.uniform(-0.22, 0.22), 0.47)), f, leaf, smooth=True)
        s.keep(o)
    for i in range(6):
        x, y, h = r.uniform(-0.35, 0.35), r.uniform(-0.2, 0.2), r.uniform(0.75, 1.05)
        s.pipe([(x, y, 0.45), (x * 1.1, y, 0.45 + h * 0.6), (x * 1.3, y * 1.2, 0.45 + h)], 0.011, leaf, 6)
        s.turned([(0, -0.09), (0.05, -0.05), (0.065, 0), (0.04, 0.06), (0, 0.09)], s.color("#e8795a"), (x * 1.3, y * 1.2, 0.45 + h + 0.05), 12)


def butterfly_rack(s):
    s.turned([(0, 0), (0.22, 0), (0.22, 0.03), (0.06, 0.05), (0, 0.05)], s.paint)
    s.slab((0, 0, 0.72), (0.1, 0.1, 1.4), s.wood)
    for i in range(6):
        a, z = i * 1.05, 0.72 + i * 0.12
        d = Vector((math.cos(a), math.sin(a), 0))
        s.rod(Vector((0, 0, z)), Vector((0, 0, z + 0.05)) + d * 0.26, 0.018, s.paint)
        s.turned([(0, -0.035), (0.03, -0.02), (0.036, 0), (0.03, 0.02), (0, 0.035)], s.paint, Vector((0, 0, z + 0.05)) + d * 0.27, 16)
    s.turned([(0, 0), (0.07, 0), (0.07, 0.03), (0, 0.06)], s.paint, (0, 0, 1.42))


# ---------------------------------------------------------------- pond
def frog_chair(s):
    for x in (-0.3, 0.3):
        s.beam((x, -0.5, 0.36), (x, 0.42, 0.24), 0.05, 0.07, s.paint)
        s.beam((x, 0.3, 0.2), (x, 0.74, 0.92), 0.05, 0.07, s.paint, up=(0, -1, 0))
        s.beam((x, -0.46, 0), (x, -0.42, 0.4), 0.05, 0.06, s.paint, up=(0, 1, 0))
        s.beam((x, 0.46, 0), (x, 0.3, 0.3), 0.05, 0.06, s.paint, up=(0, 1, 0))
        s.beam((x * 1.12, -0.42, 0), (x * 1.12, -0.38, 0.56), 0.04, 0.06, s.paint, up=(0, 1, 0))
        s.slab((x * 1.14, 0.02, 0.58), (0.12, 0.95, 0.045), s.wood)
    for i in range(7):
        t = i / 6
        s.slab((0, -0.48 + 0.78 * t, 0.42 - 0.1 * t), (0.68, 0.11, 0.045), s.wood, rot=(-0.13, 0, 0))
    for i in range(6):
        t = i / 5
        s.slab((0, 0.34 + 0.36 * t, 0.38 + 0.58 * t), (0.68, 0.045, 0.108), s.wood, rot=(-0.56, 0, 0))


def newt_jetty(s):
    for x in (-1.05, 0, 1.05):
        for y in (-0.5, 0.5):
            s.slab((x, y, 0.3), (0.1, 0.1, 0.9 if y < 0 else 1.5), s.wood)
            s.made[-1].matrix_world.translation.z = 0.15 if y < 0 else 0.55
            s.slab((x, y, 0.62 if y < 0 else 1.32), (0.12, 0.12, 0.04), s.paint)
        s.beam((x, -0.6, 0.46), (x, 0.6, 0.46), 0.08, 0.1, s.wood)
    for i in range(17):
        s.slab((-1.12 + i * 0.14, 0, 0.545), (0.126, 1.3, 0.06), s.wood)
    for z in (0.9, 1.2):
        s.beam((-1.15, 0.5, z), (1.15, 0.5, z), 0.05, 0.07, s.paint)


def lifebuoy_post(s):
    s.slab((0, 0, 0.72), (0.14, 0.12, 1.44), s.wood)
    s.slab((0, 0, 1.47), (0.19, 0.17, 0.05), s.paint)
    s.slab((0, -0.08, 1.0), (0.62, 0.03, 0.62), s.cream)
    for k in range(8):
        q = np.linspace(k * math.pi / 4 - 0.4, k * math.pi / 4 + 0.4, 12)
        s.pipe([(0.2 * math.cos(u), -0.16, 1.0 + 0.2 * math.sin(u)) for u in q], 0.062, s.cream if k % 2 else s.paint, 14)
    s.slab((0, -0.08, 0.5), (0.3, 0.03, 0.2), s.paint)
    s.text("FOR ANTS", 0.055, (0, -0.099, 0.5), s.cream)


def reed_screen(s):
    for x in (-0.95, 0, 0.95):
        s.slab((x, 0, 0.66), (0.08, 0.08, 1.32), s.paint)
    for i in range(27):
        s.slab((-0.91 + i * 0.07, -0.06 if i % 2 else 0.06, 0.68), (0.05, 0.035, 1.1 + 0.12 * math.sin(i * 1.7)), s.wood)
    for z in (0.3, 1.05):
        s.beam((-0.95, 0, z), (0.95, 0, z), 0.05, 0.06, s.paint)


# ---------------------------------------------------------------- compost
def leaf_bin(s):
    s.turned([(0, 0.06), (0.25, 0.06), (0.25, 0.86), (0.235, 0.86), (0.235, 0.1), (0, 0.1)], s.ink, n=48)
    for i in range(16):
        a = i * kit.TAU / 16
        s.slab((0.28 * math.cos(a), 0.28 * math.sin(a), 0.48), (0.04, 0.094, 0.8), s.wood, rot=(0, 0, a))
    for z in (0.16, 0.8):
        s.turned([(0.302, z - 0.02), (0.312, z - 0.02), (0.312, z + 0.02), (0.302, z + 0.02), (0.302, z - 0.02)], s.paint, n=48)
    for a in (0.6, 2.54, 4.71):
        s.rod((0.24 * math.cos(a), 0.24 * math.sin(a), 0), (0.24 * math.cos(a), 0.24 * math.sin(a), 1.06), 0.016, s.paint)
    s.turned([(0, 1.13), (0.14, 1.115), (0.26, 1.08), (0.33, 1.03), (0.325, 1.02), (0.25, 1.065), (0, 1.1)], s.paint, n=48)


def beetle_hotel(s):
    w, h, d = 1.0, 1.1, 0.36
    for x in (-w / 2, w / 2):
        s.slab((x, 0, h / 2 + 0.16), (0.06, d, h), s.wood)
        s.slab((x, 0, 0.09), (0.05, d * 0.8, 0.18), s.paint)
    for z in (0.18, 0.54, 0.9, 1.26):
        s.slab((0, 0, z), (w + 0.04, d, 0.05), s.wood)
    s.slab((0, 0.16, 0.72), (w, 0.03, 1.08), s.ink)
    s.slab((0.05, 0, 0.36), (0.045, d * 0.94, 0.32), s.wood)
    s.slab((-0.12, 0, 0.72), (0.045, d * 0.94, 0.32), s.wood)
    for x in (-1, 1):
        s.beam((x * 0.68, 0, 1.24), (0, 0, 1.56), d + 0.14, 0.05, s.paint)
    r = np.random.default_rng(8)

    def tubes(x0, x1, z0, rad, m):
        n = int((x1 - x0) / (2.1 * rad))
        for j in range(int(0.28 / (1.85 * rad))):
            for i in range(n - (j % 2)):
                x, z = x0 + rad * 1.1 + (i + 0.5 * (j % 2)) * 2.1 * rad, z0 + rad + j * 1.85 * rad
                y = -0.14 + r.uniform(-0.02, 0.02)
                k = [(rad, 0.28), (rad, 0), (rad * 0.62, 0), (rad * 0.62, 0.2), (0, 0.2)]
                s.turned(k, m, (x, y, z), 12, rot=(-math.pi / 2, 0, 0))

    reed, log = s.color("#c9ab6b"), s.color("#9c7348")
    tubes(-0.46, 0.02, 0.21, 0.034, reed)
    tubes(0.08, 0.47, 0.21, 0.062, log)
    tubes(-0.46, -0.15, 0.57, 0.062, log)
    tubes(-0.09, 0.47, 0.57, 0.034, reed)
    for i in range(12):
        s.slab((-0.44 + i * 0.08, 0, 1.06), (0.045, d * 0.8, 0.25 - 0.03 * (i % 3)), s.wood, rot=(0, 0.05 * (i % 3 - 1), 0))
    s.plate([(-0.42, 0), (0.42, 0), (0, 0.2)], 0.04, s.ink, (0, 0.05, 1.3))


def stile(s):
    for x in (-0.36, 0.36):
        s.beam((x, -0.72, 0), (x, 0, 1.0), 0.07, 0.09, s.wood)
        s.beam((x, 0.72, 0), (x, 0, 1.0), 0.07, 0.09, s.wood)
        s.slab((x * 1.2, 0, 0.75), (0.06, 0.06, 1.5), s.paint)
    for t in (0.2, 0.42, 0.64, 0.86):
        for q in (-1, 1):
            s.slab((0, q * 0.72 * (1 - t), t), (0.8, 0.2, 0.05), s.wood)
    s.slab((0, 0, 1.03), (0.84, 0.24, 0.05), s.wood)
    s.beam((-0.43, 0, 1.47), (0.43, 0, 1.47), 0.05, 0.05, s.paint)


def root_bridge(s):
    t = np.linspace(-1.3, 1.3, 23)
    z = lambda x: 0.16 + 0.34 * (1 - (x / 1.35) ** 2)
    for y in (-0.42, 0.42):
        for a, b in zip(t[:-1], t[1:]):
            s.beam((a, y, z(a) - 0.05), (b + 0.004, y, z(b) - 0.05), 0.06, 0.12, s.paint)
            s.beam((a, y, z(a) + 0.5), (b + 0.004, y, z(b) + 0.5), 0.07, 0.05, s.wood)
        for x in t[1::3]:
            s.slab((x, y, z(x) + 0.22), (0.05, 0.05, 0.56), s.paint)
    for i, x in enumerate(np.linspace(-1.27, 1.27, 21)):
        s.slab((x, 0, z(x) + 0.03), (0.108, 0.98, 0.05), s.wood, rot=(0, math.atan(0.68 * x / 1.35**2), 0))


# ---------------------------------------------------------------- signs
def finger_post(s):
    s.slab((0, 0, 1.0), (0.12, 0.12, 2.0), s.wood)
    s.slab((0, 0, 2.03), (0.16, 0.16, 0.05), s.paint)
    s.slab((0, 0, 0.03), (0.3, 0.3, 0.05), s.ink)
    for z, d, w, name, c, a in ((1.76, 1, 0.95, "POND  4 LEAPS", "#e9e2cf", 0.16), (1.5, -1, 0.85, "COMPOST  2 H", "#d9b25f", -0.1), (1.24, 1, 0.8, "GATE  TOMORROW", "#9fc0a0", -0.3)):
        old = s.turn
        s.turn = old @ Matrix.Translation((0, 0, z)) @ Matrix.Rotation(a, 4, "Z")
        o = [(-0.14, -0.1), (w - 0.12, -0.1), (w, 0), (w - 0.12, 0.1), (-0.14, 0.1)]
        s.plate([(d * x, q) for x, q in (o if d > 0 else o[::-1])], 0.035, s.color(c), (0, -0.085, 0))
        s.text(name, 0.092, (d * (w / 2 - 0.08), -0.108, 0), s.ink)
        s.turn = old


def map_board(s):
    for x in (-0.6, 0.6):
        s.slab((x, 0, 0.92), (0.1, 0.1, 1.84), s.wood)
    s.slab((0, 0, 1.18), (1.12, 0.05, 0.92), s.wood)
    for z in (0.69, 1.67):
        s.slab((0, 0, z), (1.12, 0.08, 0.06), s.wood)
    s.map(1.02, 0.86, (0, -0.02, 1.18))
    for q in (-1, 1):
        s.beam((0, q * 0.34, 1.76), (0, 0, 1.95), 1.62, 0.04, s.paint)
    for x in (-0.6, 0.6):
        s.plate([(-0.26, 0), (0.26, 0), (0, 0.15)], 0.04, s.wood, (x, 0, 1.76), rot=(0, 0, math.pi / 2))


def lectern(s):
    for x in (-0.36, 0.36):
        s.beam((x, 0.22, 0), (x, -0.02, 0.74), 0.09, 0.09, s.wood, up=(1, 0, 0))
        s.beam((x, 0.3, 0.92), (x, -0.34, 0.6), 0.06, 0.06, s.wood)
    old = s.turn
    s.turn = old @ Matrix.Translation((0, -0.02, 0.8)) @ Matrix.Rotation(-(math.pi / 2 - 0.46), 4, "X")
    s.slab((0, 0.0, 0), (1.12, 0.045, 0.74), s.paint)
    s.map(1.0, 0.62, (0, -0.012, 0))
    s.turn = old


def leap_marker(s):
    d = [(-0.3, 0), (0.3, 0), (0.3, 0.44), (0.18, 0.44)]
    s.plate(d, 0.7, s.wood, rot=(0, 0, math.pi / 2))
    n = math.hypot(0.48, 0.44)
    a = math.atan2(0.44, 0.48)
    old = s.turn
    s.turn = old @ Matrix.Translation((0, -0.06, 0.22)) @ Matrix.Rotation(-(math.pi / 2 - a), 4, "X")
    s.slab((0, -0.018, 0), (0.6, 0.03, n - 0.1), s.paint)
    s.text("50", 0.3, (0, -0.038, 0.06), s.cream)
    s.text("LEAPS LEFT", 0.062, (0, -0.038, -0.17), s.cream)
    s.turn = old


def dusk_clock(s):
    for x in (-0.055, 0.055):
        s.slab((x, 0, 0.62), (0.095, 0.12, 1.24), s.wood)
    s.slab((0, 0, 1.27), (0.24, 0.16, 0.05), s.paint)
    r = (math.pi / 2, 0, 0)
    s.turned([(0, -0.06), (0.27, -0.06), (0.29, -0.04), (0.29, 0.06), (0.262, 0.07), (0.255, 0.045), (0, 0.045)], s.paint, (0, 0, 1.56), 56, r)
    s.turned([(0, 0), (0.254, 0), (0.254, 0.008), (0, 0.008)], s.cream, (0, -0.045, 1.56), 48, r)
    y = -0.06
    for i in range(12):
        a = i * kit.TAU / 12
        s.slab((0.215 * math.sin(a), y, 1.56 + 0.215 * math.cos(a)), (0.014 if i % 3 else 0.022, 0.006, 0.045), s.ink, rot=(0, a, 0))
    for a, l, w in ((-0.92, 0.12, 0.022), (0.7, 0.18, 0.016)):
        s.slab((l / 2 * math.sin(a), y - 0.008, 1.56 + l / 2 * math.cos(a)), (w, 0.006, l + 0.03), s.ink, rot=(0, a, 0))


# name: (builder, collection, paint, camera azimuth in degrees from the front, elevation)
PIECES = {
    "longlegs-bench": (longlegs, "lawn", CORAL, 38, 20),
    "cricket-stand": (cricket_stand, "lawn", GREEN, -36, 18),
    "clover-table": (clover_table, "lawn", BLUE, 34, 20),
    "dew-fountain": (dew_fountain, "lawn", INK, 34, 14),
    "moth-lamp": (moth_lamp, "border", INK, 12, 8),
    "bee-shelter": (bee_shelter, "border", CORAL, 32, 12),
    "bud-planter": (bud_planter, "border", INK, 32, 16),
    "butterfly-rack": (butterfly_rack, "border", YELLOW, 24, 12),
    "frog-chair": (frog_chair, "pond", BLUE, 40, 16),
    "newt-jetty": (newt_jetty, "pond", YELLOW, 32, 20),
    "lifebuoy-post": (lifebuoy_post, "pond", CORAL, 28, 10),
    "reed-screen": (reed_screen, "pond", GREEN, -34, 14),
    "leaf-bin": (leaf_bin, "compost", INK, 20, 16),
    "beetle-hotel": (beetle_hotel, "compost", YELLOW, 30, 10),
    "woodlouse-stile": (stile, "compost", CORAL, 48, 14),
    "root-bridge": (root_bridge, "compost", GREEN, 34, 16),
    "finger-post": (finger_post, "signs", CORAL, 18, 8),
    "map-board": (map_board, "signs", GREEN, 30, 8),
    "pond-lectern": (lectern, "signs", INK, -34, 22),
    "leap-marker": (leap_marker, "signs", CORAL, 34, 16),
    "dusk-clock": (dusk_clock, "signs", INK, 24, 6),
}


def build(name, at=(0, 0, 0), turn=0.0, paint=None, plain=False, sharp=False, size=1.0, shop=None):
    fn, _, color, *_ = PIECES[name]
    s = shop or Shop(paint or color, plain, sharp)
    s.glow = kit.glow("lamp", "#ffe3a8", 1.0 if plain else 6.0)
    s.turn = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(size, 4)
    fn(s)
    bpy.context.view_layer.update()
    return s


def bounds(objs):
    p = np.array([o.matrix_world @ Vector(c) for o in objs for c in o.bound_box])
    return p.min(0), p.max(0)
