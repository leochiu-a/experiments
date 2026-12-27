"""Everything that was ever lent on Pottle Row, each made from numbers. One unit is about 10 cm; z is up.

Every builder takes a colour (or two) and stands its thing on z = 0 near the origin. pictures.py frames and lights them.
The materials and shapes come from Vanitas' still lifes and Eave's building kit."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "vanitas" / "scripts" / "blender"))
import still  # noqa: E402
from still import M, TAU, Field, Joiner, box, grey, group, kit, loop, mesh, metal, mix, obj, oak, pane, tube, turn, warp  # noqa: E402

LINE = np.linspace


# ------------------------------------------------------------------ materials
def enamel(color, chips="#1d1a18"):
    m = M("enamel" + color, color, 0.2, Coat_Weight=0.7, Coat_Roughness=0.06)
    m.color(mix(m, grey(m, m.noise(1.7, 9, 0.72, obj(m)), 0.735, 0.745), kit_rgb(m, color), kit_rgb(m, chips)))
    m.bump(m.noise(1.3, 3, 0.5, obj(m)), 0.06, 0.05)
    return m.m


def kit_rgb(m, color):
    n = m.node("RGB")
    n.outputs[0].default_value = kit.rgb(color)
    return n.outputs[0]


def paint(color, rough=0.45, worn="#7a5a3c", much=0.68):
    m = M("paint" + color, color, rough, Coat_Weight=0.15)
    m.color(mix(m, grey(m, m.noise(2.6, 9, 0.75, obj(m)), much, much + 0.03), kit_rgb(m, color), kit_rgb(m, worn)))
    m.bump(m.noise(9, 5, 0.6, obj(m)), 0.12, 0.01)
    return m.m


def banded(name, colors, count, axis=2, rough=0.4, turns=False):
    """Stripes along an axis, or round the axis like a beach ball."""
    m = M(name, rough=rough, Coat_Weight=0.2)
    s = m.node("SeparateXYZ")
    m.link(obj(m), s.inputs[0])
    if turns:
        a = m.node("Math", operation="ARCTAN2")
        m.link(s.outputs[1], a.inputs[0]).link(s.outputs[0], a.inputs[1])
        src = a.outputs[0]
        k = count / TAU
    else:
        src, k = s.outputs[axis], count
    mul = m.node("Math", operation="MULTIPLY_ADD")
    mul.inputs[1].default_value, mul.inputs[2].default_value = k, 100.0
    fr = m.node("Math", operation="FRACT")
    m.link(src, mul.inputs[0]).link(mul.outputs[0], fr.inputs[0])
    r = m.node("ValToRGB")
    r.color_ramp.interpolation = "CONSTANT"
    e = r.color_ramp.elements
    while len(e) < len(colors):
        e.new(0.5)
    for i, c in enumerate(colors):
        e[i].position, e[i].color = i / len(colors), kit.rgb(c)
    m.link(fr.outputs[0], r.inputs[0])
    m.color(r.outputs[0])
    m.bump(m.noise(14, 3, 0.6, obj(m)), 0.08, 0.01)
    return m.m


def steel(rough=0.26):
    return metal("steel", "#a9adb0", rough, 0.08)


def brass():
    return metal("brass", "#b08a3e", 0.24, 0.08)


def copper():
    return metal("copper", "#b5603a", 0.22, 0.12)


def iron():
    return metal("iron", "#35322f", 0.5, 0.25)


def cloth(color, dark=None):
    return kit.fabric("cloth" + color, color, 60, dark)


def beech():
    return kit.wood("beech", "#8f5f35", "#c99a62", 2, 0.45)


def walnut(axis=2):
    return kit.wood("walnut", "#2f1a0e", "#75482a", axis, 0.4)


def bar(a, b, w, d, mat, bevel=0.03):
    """A square batten from a to b."""
    from mathutils import Vector

    a, b = Vector(a), Vector(b)
    o = box(-w / 2, w / 2, -d / 2, d / 2, -(b - a).length / 2, (b - a).length / 2, mat, bevel)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (b - a).to_track_quat("Z", "Y")
    o.location = (a + b) / 2
    return o


def rod(a, b, r, mat, n=16):
    return tube([a, tuple((np.array(a) + np.array(b)) / 2), b], r, mat, n)


def ring(r, thick, mat, z=0.0, plane="xy", at=(0, 0, 0)):
    a = LINE(0, TAU, 17)
    o = turn(list(zip(r + np.cos(a) * thick, np.sin(a) * thick)), mat, n=96, sub=False)
    o.rotation_euler = {"xy": (0, 0, 0), "xz": (math.pi / 2, 0, 0)}[plane]
    o.location = (at[0], at[1], at[2] + z)
    return o


def spout(x, z, radius, mat, n=24):
    """A tapering tube in the xz plane: its frame never turns over, as tube()'s can on a bend."""
    d = np.c_[np.gradient(x), np.gradient(z)]
    d /= np.linalg.norm(d, axis=1)[:, None]
    a = LINE(0, TAU, n, endpoint=False)
    v = [(x[i] - d[i, 1] * math.cos(q) * radius[i], math.sin(q) * radius[i], z[i] + d[i, 0] * math.cos(q) * radius[i]) for i in range(len(x)) for q in a]
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(x) - 1) for j in range(n)]
    o = mesh("spout", v, f, mat, smooth=True)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.04
    return o


# ------------------------------------------------------------------ kitchen
def casserole(c="#1f4fa3", lid=None, ajar=0.0):
    e, rim, inner = enamel(c), enamel("#16181c"), enamel("#ece6d6")
    body = [(0, 0), (1.55, 0), (1.75, 0.08), (1.86, 0.3), (1.9, 1.5), (1.98, 1.58), (1.98, 1.66), (1.86, 1.66)]
    parts = [turn(body, e), turn([(1.86, 1.66), (1.78, 1.5), (1.74, 0.3), (1.5, 0.14), (0, 0.12)], inner), ring(1.95, 0.045, rim, 1.64)]
    for s in (-1, 1):
        parts.append(loop([(s * 1.86, -0.5, 1.2), (s * 2.3, -0.42, 1.28), (s * 2.42, 0, 1.3), (s * 2.3, 0.42, 1.28), (s * 1.86, 0.5, 1.2)], 0.11, rim))
    top = [turn([(1.93, 0.0), (1.97, 0.05), (1.8, 0.16), (1.2, 0.36), (0.5, 0.48), (0, 0.5)], enamel(lid or c)), ring(1.95, 0.05, rim, 0.02),
           turn([(0.0, 0.45), (0.16, 0.48), (0.13, 0.62), (0.32, 0.74), (0.34, 0.86), (0.2, 0.94), (0, 0.95)], rim)]
    parts.append(group(top, (0.25 * ajar, -0.35 * ajar, 1.68 + 0.18 * ajar), (0.14 * ajar, -0.12 * ajar, 0)))
    return group(parts)


def teapot(c="#7d2f22", c2=None):
    e = enamel(c, "#efe6d2")
    p = [(0, 0), (0.8, 0), (0.86, 0.08), (1.25, 0.5), (1.42, 1.0), (1.3, 1.5), (0.95, 1.85), (0.72, 1.95), (0.7, 2.0), (0, 2.0)]
    lid = turn([(0.7, 2.0), (0.68, 2.06), (0.4, 2.2), (0.16, 2.26), (0.12, 2.32), (0.22, 2.42), (0.2, 2.54), (0, 2.58)], enamel(c2 or c))
    t = LINE(0, 1, 28)
    return group([turn(p, e), lid, spout(1.05 + 1.25 * t, 0.62 + 1.33 * t**1.7, 0.36 - 0.22 * t, e), loop([(-1.15, 0, 1.6), (-1.75, 0, 1.85), (-2.15, 0, 1.35), (-1.9, 0, 0.75), (-1.2, 0, 0.55)], 0.13, e)])


def kettle(c="#c9a227", c2=None):
    e = enamel(c)
    p = [(0, 0), (1.45, 0), (1.55, 0.1), (1.5, 0.5), (1.2, 1.15), (0.8, 1.5), (0.7, 1.55), (0, 1.55)]
    t = LINE(0, 1, 28)
    parts = [turn(p, e), turn([(0.72, 1.55), (0.6, 1.68), (0.2, 1.74), (0.1, 1.8), (0.2, 1.92), (0, 2.0)], enamel("#17181a")),
             spout(1.1 + 1.1 * t, 0.6 + 1.0 * t**1.4, 0.28 - 0.15 * t, e),
             loop([(-0.85, 0, 1.3), (-1.0, 0, 2.2), (0, 0, 2.75), (1.0, 0, 2.2), (0.85, 0, 1.3)], 0.06, steel()),
             spout(LINE(-0.55, 0.55, 12), 2.75 - 0.5 * LINE(-0.55, 0.55, 12) ** 2, np.full(12, 0.14), walnut(0))]
    return group(parts)


def mould(c=None, c2=None):
    m = copper() if c is None else enamel(c)
    p = [(0.0, 1.5), (0.2, 1.52), (0.45, 1.48), (0.55, 1.3), (0.62, 1.0), (0.95, 0.98), (1.1, 0.85), (1.2, 0.5), (1.6, 0.42), (1.72, 0.3), (1.78, 0.05), (2.0, 0.0), (2.02, 0.05)]
    o = turn(p, m, n=160)
    return group([warp(o, lambda v: v * np.c_[(1 + 0.07 * np.abs(np.sin(np.arctan2(v[:, 1], v[:, 0]) * 8)) * (np.hypot(v[:, 0], v[:, 1]) < 1.75))[:, None].repeat(2, 1), np.ones(len(v))])])


def mug(c="#e9e2d0", c2="#1f4fa3"):
    b = banded("mugband" + c + c2, [c, c2, c, c], 1.05, 2, 0.25)
    o = turn([(0, 0), (0.78, 0), (0.86, 0.08), (0.88, 1.7), (0.84, 1.76), (0.78, 1.7), (0.76, 0.2), (0, 0.14)], b)
    return group([o, loop([(0.85, 0, 1.45), (1.35, 0, 1.5), (1.5, 0, 0.95), (1.3, 0, 0.45), (0.85, 0, 0.4)], 0.11, enamel(c))])


def pan(c=None, c2=None):
    i = iron()
    parts = [turn([(0, 0), (1.5, 0), (1.62, 0.08), (1.95, 0.5), (2.0, 0.52), (1.96, 0.55), (1.56, 0.14), (0, 0.1)], i)]
    parts += [bar((1.9, 0, 0.42), (4.0, 0, 0.75), 0.12, 0.42, i, 0.05), ring(0.2, 0.07, i, 0, "xy", (4.12, 0, 0.77))]
    return group(parts, (0, 0, 0), (math.pi / 2, -1.05, 0))


def whisk(c="#b9352a", c2=None):
    s, parts = steel(0.15), []
    for a in LINE(0, math.pi, 6)[:-1]:
        x, y = math.cos(a), math.sin(a)
        parts.append(loop([(0.1 * x, 0.1 * y, 1.6), (0.55 * x, 0.55 * y, 2.5), (0.5 * x, 0.5 * y, 3.4), (0, 0, 3.75), (-0.5 * x, -0.5 * y, 3.4), (-0.55 * x, -0.55 * y, 2.5), (-0.1 * x, -0.1 * y, 1.6)], 0.028, s))
    parts.append(turn([(0, -0.4), (0.13, -0.38), (0.2, 0), (0.15, 0.9), (0.2, 1.5), (0.14, 1.75), (0, 1.75)], paint(c)))
    return group(parts, (0, 0, 0), (0, 0.5, 0))


def pin(c="#1f6f5c", c2=None):
    w = beech()
    parts = [turn([(0, -1.9), (0.4, -1.88), (0.44, -1.8), (0.44, 1.8), (0.4, 1.88), (0, 1.9)], w)]
    for s in (-1, 1):
        parts.append(turn([(0, 1.9), (0.1, 1.9), (0.1, 2.0), (0.2, 2.1), (0.22, 2.5), (0.14, 2.8), (0, 2.84)], paint(c), rot=(0 if s > 0 else math.pi, 0, 0)))
    return group(parts, (0, 0, 0.44), (math.pi / 2, 0, 0.9))


def corkscrew(c=None, c2=None):
    s = steel(0.16)
    t = LINE(0, 1, 160)
    a = t * TAU * 5.5
    r = 0.2 * np.minimum(1, (1 - t) * 8) * np.minimum(1, t * 10)
    parts = [tube(np.c_[np.cos(a) * r, np.sin(a) * r, 2.5 - 2.5 * t], 0.062 * np.minimum(1, (1 - t) * 6 + 0.1), s, 10), rod((0, 0, 2.45), (0, 0, 3.4), 0.1, s),
             ring(0.17, 0.05, brass(), 3.3)]
    parts.append(turn([(0, -1.35), (0.2, -1.3), (0.27, -1.0), (0.2, -0.6), (0.24, 0), (0.2, 0.6), (0.27, 1.0), (0.2, 1.3), (0, 1.35)], walnut(), (0, 0, 3.5), (0, math.pi / 2, 0)))
    return group(parts)


def cake(c="#e7a9b4", c2="#f3ead7"):
    st, g = enamel(c2), pane("dome")
    parts = [turn([(0, 0), (0.9, 0), (0.95, 0.06), (0.3, 0.25), (0.18, 0.7), (0.3, 1.0), (1.9, 1.08), (2.0, 1.16), (1.95, 1.2), (0, 1.16)], st)]
    parts.append(turn([(0, 1.18), (1.25, 1.18), (1.3, 1.24), (1.3, 1.95), (1.2, 2.06), (0, 2.08)], M("ice" + c, c, 0.55, Subsurface_Weight=0.2, Subsurface_Scale=0.1).m))
    for a in LINE(0, TAU, 11)[:-1]:
        parts.append(still.ball((math.cos(a) * 1.0, math.sin(a) * 1.0, 2.18), 0.15, M("cherry", "#8d1420", 0.15, Coat_Weight=0.6).m, n=20))
    parts.append(turn([(1.7, 1.2), (1.72, 2.2), (1.4, 2.9), (0.7, 3.2), (0, 3.25)], g))
    parts.append(turn([(0, 3.22), (0.08, 3.24), (0.1, 3.34), (0.22, 3.46), (0.18, 3.62), (0, 3.68)], g))
    return group(parts)


def jug(c="#d8cdb0", c2="#35516b"):
    o = turn([(0, 0), (0.8, 0), (0.85, 0.08), (1.15, 0.7), (1.2, 1.2), (0.95, 1.9), (0.66, 2.4), (0.62, 2.8), (0.76, 3.1), (0.72, 3.12), (0.56, 2.8), (0.5, 2.4), (0, 2.3)], banded("jug" + c, [c, c, c, c2, c, c], 0.62, 2, 0.35))
    warp(o, lambda v: v + np.c_[0.3 * np.clip((v[:, 2] - 2.7) / 0.4, 0, 1) * np.clip(v[:, 0], 0, 1), 0 * v[:, 0], 0 * v[:, 0]])
    return group([o, loop([(-0.62, 0, 2.7), (-1.3, 0, 2.75), (-1.55, 0, 1.9), (-1.3, 0, 1.2), (-1.05, 0, 0.95)], 0.12, enamel(c))])


def flask(c="#7a1f2b", c2="#e8d9a8"):
    parts = [turn([(0, 0), (0.7, 0), (0.75, 0.05), (0.75, 2.9), (0.5, 3.2), (0.48, 3.3), (0, 3.3)], banded("tartan", [c, c, c2, c, "#22382e", c], 1.25, 2, 0.35)),
             turn([(0, 3.28), (0.56, 3.28), (0.6, 3.34), (0.54, 4.0), (0.48, 4.06), (0, 4.06)], enamel("#ded6c4")), ring(0.75, 0.04, steel(), 0.08), ring(0.75, 0.04, steel(), 2.88)]
    return group(parts)


# ------------------------------------------------------------------ house
def umbrella(c="#b3262e", c2="#f0e4cc", tilt=0.5):
    n, rows = 8, 14
    v, f, idx = [], [], []
    th = LINE(0, TAU, n * 12 + 1)
    for j in range(rows + 1):
        q = j / rows * 1.15
        for a in th:
            k = (a * n / TAU) % 1
            sag = 1 - 0.09 * math.sin(k * math.pi) * (j / rows)
            v.append((2.9 * math.sin(q) * sag * math.cos(a), 2.9 * math.sin(q) * sag * math.sin(a), 2.9 * math.cos(q) * (1 + 0.05 * math.sin(k * math.pi) * (j / rows)) + 1.0))
    w = len(th)
    for j in range(rows):
        for i in range(w - 1):
            f.append((j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i))
            idx.append((i // 12) % 2)
    o = mesh("canopy", v, f, [cloth(c), cloth(c2)], idx, True)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.02
    parts = [o, rod((0, 0, -1.0), (0, 0, 4.15), 0.05, steel()), loop([(0, 0, -0.9), (0, 0, -1.4), (0.3, 0, -1.75), (0.6, 0, -1.4)], 0.1, walnut())]
    for a in LINE(0, TAU, n + 1)[:-1]:
        parts.append(loop([(2.9 * math.sin(q) * math.cos(a) * 0.985, 2.9 * math.sin(q) * math.sin(a) * 0.985, 2.9 * math.cos(q) + 0.95) for q in LINE(0.05, 1.12, 5)], 0.02, steel()))
    return group(parts, (0, 0, 1.9), (tilt, 0.25, 0))


def books(c="#6d2e24", c2="#27485a"):
    return group([still.book((0, 0, 0), 2.9, 2.1, 0.5, 0.1, c), still.book((0.05, 0, 0.5), 2.6, 1.9, 0.62, -0.18, c2), still.book((-0.1, 0.05, 1.12), 2.3, 1.7, 0.36, 0.25, "#b08d45")])


def suitcase(c="#7b4a28", c2="#d9b26a"):
    l, b = kit.fabric("hide" + c, c, 40), brass()
    parts = [box(-2.0, 2.0, -0.6, 0.6, 0, 2.7, l, 0.14), box(-2.03, 2.03, -0.05, 0.05, 0.02, 2.72, cloth("#2b1a10"), 0.02)]
    for x in (-1.15, 1.15):
        parts += [box(x - 0.13, x + 0.13, -0.64, 0.64, -0.02, 2.74, cloth(c2), 0.03), box(x - 0.18, x + 0.18, -0.7, -0.62, 1.8, 2.15, b, 0.02)]
    for x in (-1.9, 1.9):
        for z in (0.12, 2.58):
            parts.append(still.ball((x, -0.5, z), 0.22, b, n=20))
    parts.append(loop([(-0.55, 0, 2.7), (-0.5, 0, 3.05), (0, 0, 3.15), (0.5, 0, 3.05), (0.55, 0, 2.7)], 0.1, l))
    return group(parts)


def lantern(c="#8d2a22", c2=None):
    e, b = enamel(c), steel()
    parts = [turn([(0, 0), (1.0, 0), (1.05, 0.1), (1.0, 0.5), (0.6, 0.65), (0.5, 0.75), (0.75, 0.85), (0, 0.85)], e), turn([(0.62, 0.86), (0.82, 1.4), (0.78, 1.9), (0.6, 2.2)], pane("chimney")),
             turn([(0, 3.0), (0.3, 2.95), (0.35, 2.75), (0.62, 2.6), (0.85, 2.35), (0.62, 2.2), (0, 2.2)], e)]
    for s in (-1, 1):
        parts.append(loop([(s * 0.95, 0, 0.4), (s * 1.12, 0, 1.2), (s * 1.0, 0, 2.2), (s * 0.6, 0, 2.5)], 0.08, e))
    parts.append(loop([(-1.0, 0, 2.2), (-0.95, 0, 3.3), (0, 0, 3.8), (0.95, 0, 3.3), (1.0, 0, 2.2)], 0.035, b))
    parts.append(turn([(0, 0.85), (0.14, 0.95), (0.18, 1.12), (0.08, 1.4), (0, 1.62)], kit.glow("flame", "#ffb040", 9)))
    return group(parts)


def stool(c="#3f6f5a", c2=None):
    w, parts = paint(c), []
    parts.append(turn([(0, 2.9), (1.25, 2.9), (1.4, 2.98), (1.42, 3.12), (1.3, 3.2), (0, 3.16)], w))
    for a in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3):
        x, y = math.cos(a), math.sin(a)
        parts.append(tube([(x * 0.8, y * 0.8, 2.92), (x * 1.15, y * 1.15, 1.4), (x * 1.45, y * 1.45, 0)], [0.15, 0.17, 0.11], w, 14))
    parts.append(ring(1.17, 0.07, w, 1.2))
    return group(parts)


def hat(c="#d9b978", c2="#22334a"):
    s = M("straw" + c, c, 0.8)
    wv = s.node("TexWave", wave_type="RINGS", rings_direction="Z")
    wv.inputs["Scale"].default_value, wv.inputs["Distortion"].default_value = 5.0, 1.2
    s.link(obj(s), wv.inputs["Vector"])
    s.color(s.ramp(wv.outputs[1], [(0.2, "#9a7434"), (0.6, c)]))
    s.bump(wv.outputs[1], 0.5, 0.03)
    o = turn([(0, 1.35), (0.7, 1.34), (1.0, 1.2), (1.12, 0.8), (1.15, 0.2), (1.35, 0.08), (2.6, 0.12), (2.62, 0.08), (1.35, 0.02)], s.m, n=128)
    warp(o, lambda v: v + np.c_[0 * v[:, 0], 0 * v[:, 0], 0.25 * np.clip(np.hypot(v[:, 0], v[:, 1]) / 2.6 - 0.45, 0, 1) * np.sin(2 * np.arctan2(v[:, 1], v[:, 0]) + 0.7)])
    return group([o, turn([(1.17, 0.18), (1.2, 0.3), (1.17, 0.62), (1.14, 0.64)], cloth(c2))], (0, 0, 0), (-0.35, 0.1, 0))


def cage(c="#e8dfc8", c2="#d99a1f"):
    m, parts = paint(c), []
    for a in LINE(0, TAU, 25)[:-1]:
        x, y = math.cos(a), math.sin(a)
        parts.append(loop([(1.4 * x, 1.4 * y, 0.2), (1.4 * x, 1.4 * y, 2.2), (1.05 * x, 1.05 * y, 3.1), (0.1 * x, 0.1 * y, 3.6)], 0.03, m))
    parts += [ring(1.4, 0.05, m, z) for z in (0.75, 2.2)] + [turn([(0, 0), (1.55, 0), (1.58, 0.08), (1.5, 0.28), (0, 0.28)], m), ring(0.2, 0.045, brass(), 0, "xz", (0, 0, 3.85)), rod((-1.38, 0, 1.4), (1.38, 0, 1.4), 0.05, beech())]
    f = Field((-0.7, -0.45, 1.3), (0.8, 0.45, 2.5), 0.025)
    f.add(f.egg((0, 0, 1.75), (0.38, 0.27, 0.27), (0, -0.4, 0))).add(f.egg((0.26, 0, 2.06), (0.19, 0.18, 0.18)), 0.12).add(f.rod((-0.25, 0, 1.65), (-0.62, 0, 1.42), 0.09, 0.05), 0.08)
    parts.append(f.mesh("canary", M("feather", c2, 0.8, Sheen_Weight=0.4).m))
    parts.append(turn([(0.09, 0), (0.05, 0.1), (0, 0.17)], M("beak", "#c8542a", 0.4).m, (0.42, 0, 2.05), (0, math.pi / 2, 0), n=12))
    parts += [still.ball((0.33, s * 0.15, 2.12), 0.035, M("eye", "#0b0b0b", 0.1).m, n=12) for s in (-1, 1)]
    return group(parts)


def clock(c="#2f7a72", c2=None):
    e, b, k = enamel(c), brass(), M("black", "#121212", 0.4).m
    face = [turn([(0, 0), (1.4, 0), (1.5, 0.1), (1.5, 0.8), (1.42, 0.9), (1.34, 0.86), (1.32, 0.8)], e), turn([(0, 0.8), (1.33, 0.8)], M("dial", "#efe6cf", 0.6).m, sub=False)]
    for i in range(12):
        a = i * TAU / 12
        face.append(bar((math.sin(a) * 1.0, math.cos(a) * 1.0, 0.82), (math.sin(a) * 1.2, math.cos(a) * 1.2, 0.82), 0.03, 0.1 if i % 3 == 0 else 0.05, k, 0.0))
    face += [bar((0, 0, 0.86), (-0.55, 0.42, 0.86), 0.03, 0.12, k, 0), bar((0, 0, 0.9), (0.35, 0.95, 0.9), 0.03, 0.08, k, 0)]
    parts = [group(face, (0, 0.4, 1.95), (math.pi / 2, 0, 0))]
    for s in (-1, 1):
        parts.append(turn([(0.55, 0), (0.56, 0.05), (0.42, 0.32), (0, 0.45)], b, (s * 0.72, 0, 3.42), (0, s * 0.45, 0)))
        parts.append(tube([(s * 0.8, 0, 0.75), (s * 1.0, 0, 0.35), (s * 1.15, 0, 0)], [0.1, 0.1, 0.07], b, 12))
    parts.append(loop([(-0.7, 0, 3.8), (-0.4, 0, 4.25), (0.4, 0, 4.25), (0.7, 0, 3.8)], 0.06, b))
    return group(parts)


def globe(c="#2c5d74", c2="#c9a86a"):
    m = M("world" + c, rough=0.35, Coat_Weight=0.4)
    m.color(mix(m, grey(m, m.noise(0.62, 9, 0.58, obj(m), 0.4), 0.51, 0.52), kit_rgb(m, c), m.ramp(m.noise(1.6, 5, 0.6, obj(m)), [(0.35, "#8c7a3f"), (0.65, c2)])))
    b, w = brass(), walnut()
    arc = LINE(-0.4 - math.pi / 2, math.pi / 2 - 0.4, 24)
    return group([still.ball((0, 0, 2.6), 1.5, m.m, n=64), tube(np.c_[np.cos(arc + math.pi) * 1.68, 0 * arc, 2.6 + np.sin(arc + math.pi) * 1.68], 0.07, b, 12),
                  turn([(0, 0), (1.15, 0), (1.2, 0.1), (1.0, 0.25), (0.3, 0.4), (0.18, 0.7), (0.24, 0.85), (0.1, 0.95), (0, 0.95)], w)], (0, 0, 0), (0, 0, 0.5))


def bell(c=None, c2=None):
    return group([turn([(1.05, 0), (1.12, 0.06), (0.95, 0.3), (0.72, 0.8), (0.62, 1.3), (0.4, 1.55), (0, 1.6)], brass()), turn([(0, 1.58), (0.12, 1.6), (0.12, 1.8), (0.26, 2.1), (0.22, 2.9), (0.3, 3.15), (0.16, 3.35), (0, 3.36)], walnut())])


def key(c=None, c2=None):
    b = iron()
    parts = [ring(0.62, 0.13, b, 0, "xz", (0, 0, 3.6)), rod((0, 0, 0), (0, 0, 3.05), 0.13, b), turn([(0.13, 2.7), (0.24, 2.76), (0.24, 2.9), (0.13, 2.96)], b), box(0, 0.72, -0.07, 0.07, 0.15, 0.42, b, 0.02), box(0, 0.6, -0.07, 0.07, 0.6, 0.95, b, 0.02), box(0.45, 0.72, -0.07, 0.07, 0.15, 0.8, b, 0.02)]
    return group(parts, (0, 0, 0), (0, 0.55, 0))


def glass(c="#1c1c1c", c2=None):
    parts = [ring(1.2, 0.1, brass(), 0, "xz", (0, 0, 3.4)), turn([(0, -0.08), (0.8, -0.05), (1.18, 0), (0.8, 0.05), (0, 0.08)], M("lens", "#c3d5da", 0.08, Coat_Weight=1.0).m, (0, 0, 3.4), (math.pi / 2, 0, 0)), turn([(0, 0), (0.18, 0.04), (0.22, 0.6), (0.15, 1.5), (0.18, 2.0), (0.1, 2.2), (0, 2.2)], walnut())]
    return group(parts, (0, 0, 0), (0, 0.6, 0))


def candles(c=None, c2=None):
    return group([still.candlestick((0, 0, 0), brass()), group([still.candle((0, 0, 0), 1.6)], (0, 0, 2.2))])


def ironing(c="#23201e", c2="#a33b2b"):
    f = Field((-1.6, -0.9, -0.1), (2.1, 0.9, 1.0), 0.03)
    x, y, z = f.p[..., 0], f.p[..., 1], f.p[..., 2]
    half = 0.75 * np.sqrt(np.clip((1.95 - x) / 3.0, 0, 1)) * (1 - 0.12 * np.clip(z, 0, 1))
    f.add(np.maximum(np.maximum(np.abs(y) - half, np.maximum(-1.45 - x, x - 1.95)), np.abs(z - 0.35) - 0.35))
    o = f.mesh("sole", iron())
    sm = o.modifiers.new("m", "SMOOTH")
    sm.iterations = 5
    return group([o, loop([(-0.95, 0, 0.6), (-1.0, 0, 1.3), (-0.6, 0, 1.6)], 0.09, iron()), loop([(0.95, 0, 0.6), (0.95, 0, 1.3), (0.6, 0, 1.6)], 0.09, iron()), rod((-0.85, 0, 1.6), (0.85, 0, 1.6), 0.2, paint(c2))])


# ------------------------------------------------------------------ garden, shed, street
def can(c="#4f7d3a", c2=None):
    e = enamel(c)
    parts = [turn([(0, 0), (1.2, 0), (1.25, 0.06), (1.2, 2.0), (1.24, 2.06), (1.1, 2.06), (1.08, 0.2), (0, 0.14)], e), ring(1.22, 0.05, e, 1.0),
             tube([(1.1, 0, 0.45), (2.0, 0, 1.2), (2.9, 0, 2.3)], [0.2, 0.15, 0.12], e, 16), turn([(0.1, 0), (0.42, 0.32), (0.4, 0.38), (0, 0.42)], brass(), (2.85, 0, 2.22), (0, 0.75, 0)),
             loop([(-1.18, 0, 0.6), (-2.1, 0, 1.1), (-1.9, 0, 2.3), (-0.8, 0, 2.7), (0.6, 0, 2.5), (1.0, 0, 2.05)], 0.09, e), rod((0.6, 0, 1.9), (2.1, 0, 1.4), 0.05, e)]
    return group(parts)


def ladder(c="#c7922e", c2=None):
    w, parts = paint(c, 0.5, "#8a6a45", 0.6), []
    for s in (-1, 1):
        parts += [bar((s * 1.1, -1.15, 0), (s * 0.7, 0, 6.0), 0.14, 0.3, w), bar((s * 1.05, 1.5, 0), (s * 0.7, 0.12, 5.9), 0.12, 0.22, w)]
    for i in range(1, 7):
        k = i / 7
        half = 1.1 - 0.4 * k
        parts.append(box(-half, half, -1.15 * (1 - k) - 0.3, -1.15 * (1 - k) + 0.25, 6 * k, 6 * k + 0.12, w, 0.03))
    parts += [box(-0.85, 0.85, -0.35, 0.4, 6.0, 6.14, w, 0.04), bar((-1.0, 1.35, 0.6), (1.0, 1.35, 0.6), 0.1, 0.2, w), bar((-0.85, 0.75, 3.2), (0.85, 0.75, 3.2), 0.1, 0.2, w), loop([(0.95, -0.7, 2.3), (0.95, 0.1, 1.9), (0.95, 0.9, 2.4)], 0.03, cloth("#d8cdb0"))]
    return group(parts, (0, 0, 0), (0, 0, 0.5))


def deckchair(c="#2f6f9f", c2="#f2ead8", c3=None):
    w, parts = beech(), []
    for s in (-1, 1):
        x = s * 1.45
        parts += [bar((x, -2.3, 0.1), (x, 1.9, 4.6), 0.16, 0.3, w), bar((x * 0.88, 1.9, 0.1), (x * 0.88, -1.7, 2.3), 0.16, 0.3, w), bar((x * 0.97, 1.0, 3.6), (x * 0.97, 2.0, 1.3), 0.12, 0.2, w)]
    parts += [bar((-1.5, 1.8, 4.5), (1.5, 1.8, 4.5), 0.2, 0.2, w), bar((-1.4, -1.65, 2.25), (1.4, -1.65, 2.25), 0.2, 0.2, w), bar((-1.4, 1.85, 0.2), (1.4, 1.85, 0.2), 0.14, 0.2, w), bar((-1.45, -2.2, 0.2), (1.45, -2.2, 0.2), 0.14, 0.2, w)]
    m = banded("canvas" + c, [c, c2] if c3 is None else [c, c2, c3, c2], 2.2 if c3 is None else 1.1, 0, 0.9)
    u, t = np.meshgrid(LINE(-1.25, 1.25, 30), LINE(0, 1, 50))
    y = 1.8 + (-1.65 - 1.8) * t
    z = 4.6 + (2.35 - 4.6) * t - 1.75 * np.sin(math.pi * t**1.25) * (1 - 0.06 * (u / 1.25) ** 2)
    f = [(j * 30 + i, j * 30 + i + 1, (j + 1) * 30 + i + 1, (j + 1) * 30 + i) for j in range(49) for i in range(29)]
    o = mesh("sling", np.c_[u.ravel(), y.ravel(), z.ravel()], f, m, smooth=True)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.03
    return group(parts + [o])


def hammer(c="#b0322a", c2=None):
    s = steel(0.35)
    parts = [tube([(0, 0, 0), (0, 0, 1.0), (0, 0, 2.6), (0, 0, 4.0)], [0.22, 0.19, 0.15, 0.17], beech(), 18), box(-0.55, 0.45, -0.22, 0.22, 3.75, 4.2, s, 0.05), turn([(0, 0), (0.3, 0.02), (0.33, 0.1), (0.3, 0.42), (0.2, 0.6), (0, 0.6)], s, (1.0, 0, 3.98), (0, -math.pi / 2, 0)),
             tube([(-0.5, 0, 4.0), (-1.0, 0, 3.95), (-1.5, 0, 3.6)], [0.2, 0.16, 0.05], s, 12), tube([(0, 0, 0.1), (0, 0, 0.7), (0, 0, 1.3)], [0.235, 0.215, 0.195], paint(c), 18)]
    return group(parts, (0, 0, 0), (0, 0.6, 0))


def spade(c="#a8482c", c2=None):
    s = steel(0.4)
    u, t = np.meshgrid(LINE(-1, 1, 21), LINE(0, 1, 26))
    half = 0.75 * np.where(t < 0.25, np.sqrt(np.clip(t / 0.25, 0.0, 1)) * 0.9 + 0.1, 1)
    v = np.c_[(u * half).ravel(), (0.16 * u**2 - 0.1).ravel(), (t * 2.4).ravel()]
    f = [(j * 21 + i, j * 21 + i + 1, (j + 1) * 21 + i + 1, (j + 1) * 21 + i) for j in range(25) for i in range(20)]
    o = mesh("blade", v, f, s, smooth=True)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.06
    parts = [o, tube([(0, 0, 1.6), (0, -0.02, 2.4), (0, 0, 3.2)], [0.08, 0.15, 0.16], s, 14), rod((0, 0, 3.0), (0, 0, 6.2), 0.13, beech()),
             loop([(0, 0, 6.0), (-0.5, 0, 6.45), (-0.5, 0, 7.0)], 0.09, paint(c)), loop([(0, 0, 6.0), (0.5, 0, 6.45), (0.5, 0, 7.0)], 0.09, paint(c)), rod((-0.55, 0, 7.0), (0.55, 0, 7.0), 0.13, paint(c))]
    return group(parts, (0, 0, 0), (0, 0.35, 0.3))


def bucket(c="#8f9aa0", c2=None):
    m = steel(0.4) if c == "#8f9aa0" else enamel(c)
    parts = [turn([(0, 0), (0.95, 0), (1.0, 0.05), (1.4, 2.2), (1.46, 2.25), (1.36, 2.24), (0.95, 0.15), (0, 0.12)], m), ring(1.18, 0.045, m, 1.0), loop([(-1.4, 0, 2.1), (-1.5, -0.7, 2.0), (0, -1.7, 1.5), (1.5, -0.7, 2.0), (1.4, 0, 2.1)], 0.04, steel()), rod((-0.4, -1.62, 1.5), (0.4, -1.62, 1.5), 0.1, beech())]
    return group(parts)


def torch(c="#c33a2c", c2=None):
    parts = [turn([(0, 0), (0.42, 0), (0.45, 0.06), (0.45, 2.6), (0.5, 2.8), (0.78, 3.2), (0.8, 3.5), (0.74, 3.54), (0.7, 3.4)], enamel(c)), ring(0.78, 0.06, steel(), 3.48), turn([(0, 3.38), (0.72, 3.42)], kit.glow("beam", "#ffe2a0", 5), sub=False), box(-0.1, 0.1, -0.54, -0.42, 1.6, 2.0, steel(), 0.03), ring(0.46, 0.04, steel(), 0.3)]
    return group(parts, (0, 0, 0), (0, 1.52, 0))


def boots(c="#2f5a3a", c2="#d9c9a0"):
    m, s = M("rubber" + c, c, 0.25, Coat_Weight=0.4).m, cloth(c2)
    out = []
    for x, turnby in ((-0.85, 0.12), (0.85, -0.2)):
        f = Field((-0.8, -1.9, -0.1), (0.8, 0.9, 3.9), 0.045)
        f.add(f.rod((0, 0.1, 0.6), (0, 0.15, 3.6), 0.5, 0.62)).add(f.egg((0, -0.6, 0.42), (0.56, 1.15, 0.42)), 0.4).add(f.egg((0, 0.15, 0.35), (0.5, 0.55, 0.4)), 0.2)
        f.d = np.maximum(f.d, np.maximum(0.05 - f.p[..., 2], f.p[..., 2] - 3.6))
        f.cut(f.rod((0, 0.13, 1.6), (0, 0.15, 4.2), 0.42, 0.56), 0.03)
        o = f.mesh("boot", m)
        o.modifiers.new("m", "SMOOTH").iterations = 6
        sole = turn([(0, 0), (1, 0), (1.02, 0.06), (1, 0.12), (0, 0.12)], s, (0, -0.45, 0), sub=False)
        sole.scale = (0.54, 1.2, 1)
        out.append(group([o, ring(0.62, 0.06, s, 3.55, at=(0, 0.15, 0)), sole], (x, 0, 0), (0, 0, turnby)))
    return group(out, (0, 0, 0), (0, 0, 0.6))


def racket(c="#2b2a28", c2="#c33a2c"):
    w, parts = beech(), []
    rim = ring(1.15, 0.1, w, 0, "xz", (0, 0, 4.6))
    rim.scale = (1, 1.5 / 1.15, 1)
    parts.append(rim)
    for x in LINE(-0.95, 0.95, 13):
        h = 1.5 * math.sqrt(1 - (x / 1.15) ** 2)
        parts.append(rod((x, 0, 4.6 - h), (x, 0, 4.6 + h), 0.014, M("gut", "#e8dcc0", 0.4).m, 6))
    for z in LINE(-1.3, 1.3, 17):
        h = 1.15 * math.sqrt(1 - (z / 1.5) ** 2)
        parts.append(rod((-h, 0, 4.6 + z), (h, 0, 4.6 + z), 0.014, bpy.data.materials["gut"], 6))
    parts += [bar((0, 0, 0.1), (0, 0, 3.15), 0.22, 0.24, w), bar((0, 0, 0), (0, 0, 1.5), 0.3, 0.3, cloth(c)), loop([(-0.55, 0, 3.35), (-0.2, 0, 2.9), (0, 0, 2.5)], 0.07, w), loop([(0.55, 0, 3.35), (0.2, 0, 2.9), (0, 0, 2.5)], 0.07, w)]
    parts.append(still.ball((1.7, -0.6, 0.5), 0.45, M("felt", "#c9cf3a", 1.0, Sheen_Weight=0.6).m, n=30))
    return group(parts, (0, 0, 0), (0, 0.42, 0.2))


def ukulele(c="#a9682f", c2=None):
    f = Field((-1.5, -0.45, -0.1), (1.5, 0.45, 3.3), 0.035)
    x, y, z = f.p[..., 0], f.p[..., 1], f.p[..., 2]
    body = np.minimum(np.hypot(x, (z - 1.05)) - 1.1, np.hypot(x, z - 2.35) - 0.82)
    k = 0.45
    a, b = np.hypot(x, z - 1.05) - 1.1, np.hypot(x, z - 2.35) - 0.82
    h = np.clip(0.5 + 0.5 * (a - b) / k, 0, 1)
    body = a * (1 - h) + b * h - k * h * (1 - h)
    f.add(np.maximum(body, np.abs(y) - 0.32))
    o = f.mesh("uke", kit.wood("koa" + c, "#5d3014", c, 2, 0.28))
    o.modifiers.new("m", "SMOOTH").iterations = 5
    d, w = M("dark", "#120c08", 0.6).m, walnut()
    parts = [o, turn([(0, 0), (0.4, 0)], d, (0, -0.335, 1.95), (math.pi / 2, 0, 0), sub=False), ring(0.44, 0.035, enamel("#eee3c8"), 0, "xz", (0, -0.33, 1.95)), box(-0.2, 0.2, -0.42, -0.2, 2.9, 5.4, w, 0.03), box(-0.32, 0.32, -0.36, -0.2, 5.4, 6.3, w, 0.05), box(-0.45, 0.45, -0.42, -0.3, 0.75, 0.9, w, 0.02)]
    for i in range(4):
        q = -0.13 + i * 0.087
        parts += [rod((q * 1.6, -0.46, 0.85), (q, -0.45, 5.4), 0.012, M("nylon", "#efe9da", 0.3).m, 6)]
    for s in (-1, 1):
        for zz in (5.65, 6.05):
            parts.append(still.ball((s * 0.42, -0.28, zz), 0.09, enamel("#eee3c8"), n=16))
    return group(parts, (0, 0, 0), (0, 0.45, 0.15))


def chess(c="#e4d3ac", c2="#4a2414"):
    a, b, parts = kit.wood("pale", "#c9ab74", c, 0, 0.35), kit.wood("dark", "#2c130a", c2, 0, 0.35), []
    parts.append(box(-2.3, 2.3, -2.3, 2.3, 0, 0.28, walnut(0), 0.05))
    for i in range(8):
        for j in range(8):
            parts.append(box(-2 + i * 0.5, -1.5 + i * 0.5, -2 + j * 0.5, -1.5 + j * 0.5, 0.28, 0.3, a if (i + j) % 2 else b))
    pawn = [(0, 0), (0.19, 0), (0.2, 0.05), (0.1, 0.16), (0.07, 0.4), (0.14, 0.44), (0.07, 0.48), (0.13, 0.6), (0.09, 0.72), (0, 0.75)]
    king = [(0, 0), (0.23, 0), (0.23, 0.07), (0.12, 0.2), (0.08, 0.7), (0.2, 0.78), (0.1, 0.84), (0.19, 1.15), (0.1, 1.22), (0.04, 1.26), (0.06, 1.4), (0, 1.44)]
    for i, j, who, prof in [(1, 2, a, pawn), (3, 3, a, pawn), (4, 1, a, king), (6, 2, a, pawn), (2, 5, b, pawn), (4, 4, b, pawn), (5, 6, b, king), (6, 5, b, pawn), (0, 6, b, pawn)]:
        parts.append(turn(prof, who, (-1.75 + i * 0.5, -1.75 + j * 0.5, 0.3), s=1.15))
    return group(parts, (0, 0, 0), (0, 0, 0.5))


def beachball(c="#d8402f", c2="#2f7fb5"):
    return group([still.ball((0, 0, 0), 1.6, banded("gores", [c, "#f4ecd8", "#e8b52c", "#f4ecd8", c2, "#f4ecd8"], 1, turns=True, rough=0.2), n=64)], (0, 0, 1.6), (0.7, 0.4, 0.3))


def rope(c="#b9352a", c2="#e3d2a6"):
    p = [(-1.2, 0, 0.12), (-0.4, 0.9, 0.12), (1.0, 0.8, 0.12), (1.3, -0.5, 0.2), (0.1, -0.9, 0.2), (-1.0, -0.4, 0.28), (-0.6, 0.6, 0.3), (0.7, 0.6, 0.3), (0.9, -0.7, 0.3), (-0.2, -1.3, 0.14), (-1.7, -1.2, 0.12)]
    k = paint(c)
    prof = [(0, 0), (0.12, 0.02), (0.2, 0.2), (0.14, 0.7), (0.2, 1.1), (0.1, 1.25), (0, 1.25)]
    return group([loop(p, 0.09, cloth(c2)), turn(prof, k, (-1.65, -1.2, 0.2), (0, -math.pi / 2, 0.3)), turn(prof, k, (-1.2, 0.05, 0.2), (0, -math.pi / 2, -0.5))], (0, 0, 0), (0, 0, 0.3))


def drum(c="#a62b24", c2="#e8d9b0"):
    parts = [turn([(1.5, 0.2), (1.5, 2.0)], enamel(c), sub=False), turn([(0, 2.12), (1.45, 2.12), (1.52, 2.06)], M("skin", "#eadfc4", 0.7).m), turn([(1.5, 1.85), (1.6, 1.9), (1.6, 2.12), (1.5, 2.16)], beech()), turn([(1.5, 0), (1.6, 0.04), (1.6, 0.26), (1.5, 0.3)], beech())]
    z = [(math.cos(a) * 1.57, math.sin(a) * 1.57, 1.95 if i % 2 else 0.18) for i, a in enumerate(LINE(0, TAU, 21))]
    for a, b in zip(z, z[1:]):
        parts.append(rod(a, b, 0.035, cloth(c2)))
    for x, r in ((-0.5, 0.5), (0.4, 0.9)):
        parts.append(group([tube([(0, 0, 0), (1.4, 0, 0), (2.7, 0, 0)], [0.05, 0.07, 0.09], beech(), 12), still.ball((2.75, 0, 0), 0.15, beech(), n=20)], (x - 1.2, -0.7, 2.24), (0, -0.03, r)))
    return group(parts)


def sledge(c="#b8322a", c2=None):
    w, m, parts = beech(), paint(c), []
    for s in (-1, 1):
        parts.append(loop([(-2.4, s * 0.8, 0.12), (0.5, s * 0.8, 0.08), (2.0, s * 0.8, 0.2), (2.75, s * 0.8, 0.9), (2.4, s * 0.8, 1.5)], 0.1, m))
        parts += [bar((x, s * 0.8, 0.1), (x, s * 0.75, 0.95), 0.16, 0.2, m) for x in (-1.8, 0, 1.6)]
    parts += [box(-2.4, 2.0, y - 0.2, y + 0.2, 0.95, 1.07, w, 0.03) for y in (-0.75, -0.25, 0.25, 0.75)]
    parts += [rod((2.42, -0.8, 1.5), (2.42, 0.8, 1.5), 0.08, m), loop([(2.42, -0.6, 1.5), (3.0, -0.4, 0.9), (3.3, 0.2, 0.3), (2.42, 0.6, 1.5)], 0.045, cloth("#ddcfaa"))]
    return group(parts, (0, 0, 0), (0, 0, 0.6))


def wheelbarrow(c="#b52a22", c2=None):
    m, w, i, parts = paint(c, 0.4, "#6d4a35", 0.66), beech(), iron(), []
    # The tray: a lofted box, wider at the top and longer towards the wheel.
    lo, hi = [(-1.0, -0.75), (0.95, -0.55), (0.95, 0.55), (-1.0, 0.75)], [(-1.55, -1.2), (1.9, -0.95), (1.9, 0.95), (-1.55, 1.2)]
    v = [(x, y, 1.45) for x, y in lo] + [(x, y, 2.75) for x, y in hi]
    o = mesh("tray", v, [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.07
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = 0.06, 3
    parts += [o, tube([(*p, 2.76) for p in hi + hi[:1]], 0.07, m, 10)]
    for s in (-1, 1):
        parts += [bar((-4.0, s * 1.05, 2.0), (2.95, s * 0.28, 0.95), 0.2, 0.24, w), tube([(-4.0, s * 1.05, 2.0), (-4.35, s * 1.09, 2.05), (-4.75, s * 1.13, 2.12)], [0.13, 0.15, 0.14], enamel("#1b1b1b"), 14),
                  bar((-1.25, s * 0.78, 1.55), (-1.55, s * 0.95, 0.05), 0.16, 0.2, i), bar((-1.0, s * 0.7, 0.35), (0.8, s * 0.5, 1.35), 0.08, 0.14, i)]
    parts.append(bar((-1.5, -0.95, 0.4), (-1.5, 0.95, 0.4), 0.1, 0.14, i))
    parts += [ring(0.78, 0.17, M("tyre", "#1a1816", 0.75).m, 0, "xz", (2.95, 0, 0.93)), rod((2.95, -0.36, 0.93), (2.95, 0.36, 0.93), 0.1, i)]
    for a in LINE(0, math.pi, 5)[:-1]:
        parts.append(rod((2.95 - math.cos(a) * 0.72, 0, 0.93 - math.sin(a) * 0.72), (2.95 + math.cos(a) * 0.72, 0, 0.93 + math.sin(a) * 0.72), 0.045, m))
    return group(parts)


THINGS = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, "__module__", "") == __name__ and k not in
          ("enamel", "kit_rgb", "paint", "banded", "steel", "brass", "copper", "iron", "cloth", "beech", "walnut", "bar", "rod", "ring", "spout")}
