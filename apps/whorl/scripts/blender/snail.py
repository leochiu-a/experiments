"""Otis: a snail made of one smooth distance field, a shell and, on race days, a helmet and goggles.

He looks towards -y, z is up, his head is about one unit wide. The kit under this one is Eave's."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
import openvdb

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "eave" / "scripts" / "blender"))
import kit  # noqa: E402
from kit import M, TAU, mesh, rgb  # noqa: E402

import liveries  # noqa: E402

GROW, TURNS = 1.95, 4.4


# ---------------------------------------------------------------- the field
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


class Field:
    def __init__(self, lo, hi, cell):
        self.lo, self.cell = np.array(lo, np.float32), cell
        n = np.ceil((np.array(hi) - lo) / cell).astype(int)
        self.p = [g.astype(np.float32) for g in np.meshgrid(*[lo[i] + np.arange(n[i]) * cell for i in range(3)], indexing="ij")]
        self.d = np.full(n, 9.0, np.float32)

    def ellipsoid(self, c, r, rot=0.0):
        x, y, z = (self.p[i] - c[i] for i in range(3))
        if rot:  # about x, nose down is positive
            y, z = y * math.cos(rot) - z * math.sin(rot), y * math.sin(rot) + z * math.cos(rot)
        q = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
        g = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-6
        return q * (q - 1) / g

    def cone(self, a, b, ra, rb, flat=1.0):
        """A capsule whose radius changes; `flat` < 1 makes it wider than tall."""
        a, b = np.asarray(a, np.float32), np.asarray(b, np.float32)
        ab = b - a
        t = np.clip(sum((self.p[i] - a[i]) * ab[i] for i in range(3)) / (ab @ ab), 0, 1)
        e = [self.p[i] - a[i] - t * ab[i] for i in range(3)]
        return np.sqrt((e[0] * flat) ** 2 + e[1] ** 2 + e[2] ** 2) - (ra + (rb - ra) * t)

    def add(self, d, k=0.12):
        self.d = smin(self.d, d, k)

    def cut(self, d, k=0.05):
        self.d = -smin(-self.d, d, k)

    def mesh(self, name, mat):
        g = openvdb.FloatGrid()
        g.background = 9.0
        g.copyFromArray(self.d)
        v, tri, quad = g.convertToPolygons(isovalue=0.0)
        v = v * self.cell + self.lo
        f = [tuple(q[::-1]) for q in quad] + [tuple(t[::-1]) for t in tri]
        o = mesh(name, v, f, mat, smooth=True)
        s = o.modifiers.new("s", "SMOOTH")
        s.factor, s.iterations = 0.5, 4
        return o


# ---------------------------------------------------------------- materials
def skin(tint=("#8d7767", "#bfa88c")):
    m = M("skin", rough=0.34, Subsurface_Weight=0.35, Subsurface_Scale=0.12, Coat_Weight=0.35, Coat_Roughness=0.18)
    m.b.inputs["Subsurface Radius"].default_value = (1.0, 0.5, 0.3)
    # long bumps that run along the body, as snails have
    st = m.node("Mapping")
    st.inputs["Scale"].default_value = (1.0, 0.62, 0.62)
    m.link(m.pos(), st.inputs[0])
    warp = m.node("TexNoise")
    warp.inputs["Scale"].default_value = 3
    add = m.node("VectorMath", operation="MULTIPLY_ADD")
    add.inputs[1].default_value = (0.16, 0.16, 0.16)
    m.link(st.outputs[0], warp.inputs["Vector"]).link(warp.outputs[1], add.inputs[0]).link(st.outputs[0], add.inputs[2])
    cell = m.node("TexVoronoi", feature="SMOOTH_F1")
    cell.inputs["Scale"].default_value = 17
    cell.inputs["Smoothness"].default_value = 0.35
    m.link(add.outputs[0], cell.inputs["Vector"])
    d = cell.outputs["Distance"]
    c = m.ramp(d, [(0.05, tint[1]), (0.8, tint[0])])
    c = m.mul(c, m.ramp(m.noise(1.3, 4), [(0.32, "#c9ae98"), (0.62, "#ffffff")]), 0.9)
    m.color(c)
    inv = m.node("Math", operation="SUBTRACT")
    inv.inputs[0].default_value = 1
    m.link(d, inv.inputs[1])
    m.bump(inv.outputs[0], 1.0, 0.11)
    m.bump(m.noise(60, 3), 0.12, 0.01)
    return m.m


def painted(name, image, metal=0.0, rough=0.2, lines=None):
    m = M(name, rough=rough, Metallic=metal, Coat_Weight=0.8, Coat_Roughness=0.04)
    t = m.node("TexImage", interpolation="Cubic")
    t.image = image
    m.link(m.node("UVMap").outputs[0], t.inputs[0])
    m.color(t.outputs[0])
    if lines:
        w = m.node("TexWave", bands_direction="X")
        w.inputs["Scale"].default_value = lines
        w.inputs["Distortion"].default_value = 1.2
        w.inputs["Detail"].default_value = 3
        m.link(m.node("UVMap").outputs[0], w.inputs["Vector"])
        m.bump(w.outputs[1], 0.16, 0.012)
    m.bump(m.noise(90, 2), 0.02, 0.004)
    return m.m


def uv_mesh(name, grid, uv, mat):
    """A smooth sheet from an (n, k, 3) array of points with an (n, k, 2) array of coordinates."""
    n, k, _ = grid.shape
    i = np.arange((n - 1) * k).reshape(n - 1, k)[:, : k - 1]
    f = np.stack([i, i + k, i + k + 1, i + 1], -1).reshape(-1, 4)
    o = mesh(name, grid.reshape(-1, 3), f, mat, smooth=True)
    loop = np.empty(len(o.data.loops), np.int32)
    o.data.loops.foreach_get("vertex_index", loop)
    o.data.uv_layers.new(name="UVMap").data.foreach_set("uv", uv.reshape(-1, 2)[loop].astype(np.float32).ravel())
    return o


def shell(livery="bare", size=1.0, metal=None, mat=None, flip=False):
    """The coil in the yz plane, tip towards +x (or -x), its mouth at the bottom and to the front. Centre at 0."""
    n, k = 900, 96
    t = np.linspace(0, TURNS, n)[:, None]
    b = np.linspace(0, 1, k)[None, :]
    R = GROW ** (t - TURNS)
    a = -(t - TURNS) * TAU + math.radians(-112)  # ends below the front
    r = R * 0.375
    flare = 1 + 0.12 * np.clip((t - TURNS + 0.06) / 0.06, 0, 1) ** 2
    out = R * 0.66 + r * flare * np.cos(b * TAU)
    side = (R[-1] - R) * 0.42 + r * flare * 1.12 * np.sin(b * TAU)
    grid = np.stack([np.broadcast_to(side, (n, k)), out * np.cos(a), out * np.sin(a)], -1) * size
    uv = np.stack([np.broadcast_to(t / TURNS, (n, k)), np.broadcast_to(b, (n, k))], -1)
    if mat is None:
        metal = 1.0 if livery == "brass" else (metal or 0.0)
        im = liveries.bake("shell-" + livery, liveries.ALL[livery], 6144, 768, TURNS)
        mat = painted("shell-" + livery, im, metal, 0.24 if livery != "bare" else 0.34, lines=22 if livery in ("bare", "cabbage") else 9)
    if flip:
        grid = grid[:, ::-1] * [-1, 1, 1]
        uv = uv[:, ::-1]
    o = uv_mesh("shell", grid, uv, mat)
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness, s.offset = 0.03 * size, -1
    return o


# ---------------------------------------------------------------- the animal
def body(lean=0.0, turn=0.0, look=(0.0, 0.0), stalks=1.0, cell=0.022, eyes=True, tail=True, feelers=True):
    """Returns the parts and where the head and the eyes ended up. `lean` bends the neck forward, `turn` to the side."""
    head = np.array([turn * 0.5, -0.72 - lean * 0.55, 2.2 - lean * 0.75])
    f = Field((-1.35, -2.0, -0.05), (1.35, 3.6 if tail else 1.6, 4.0), cell)
    # the foot: a flat sole that runs out into the tail
    f.add(f.cone((0, -0.55, 0.12), (0, 1.2, 0.16), 0.2, 0.24, 0.32), 0.1)
    f.add(f.cone((0, 1.2, 0.16), (0, 3.3, 0.06), 0.24, 0.035, 0.45), 0.14)
    # the neck rises out of it
    p = [np.array([0, 1.25, 0.55]), np.array([0, 0.35, 0.72]), np.array([turn * 0.1, -0.32 - lean * 0.2, 1.28]), head + [0, 0.12, -0.12]]
    r = [0.5, 0.6, 0.54, 0.43]
    for i in range(3):
        f.add(f.cone(p[i], p[i + 1], r[i], r[i + 1], 0.88), 0.4 if i < 2 else 0.22)
    # the head: skull, cheeks, muzzle
    f.add(f.ellipsoid(head + [0, 0, 0.02], (0.49, 0.46, 0.44)), 0.16)
    for q in (-1, 1):
        f.add(f.ellipsoid(head + [q * 0.2, -0.27, -0.17], (0.25, 0.24, 0.22)), 0.12)
    f.add(f.ellipsoid(head + [0, -0.36, -0.29], (0.23, 0.15, 0.13)), 0.08)
    # the mouth: a wide shallow smile
    m = head + [0, -0.5, -0.02]
    ring = np.sqrt((np.hypot(f.p[0] - m[0], f.p[2] - m[2]) - 0.27) ** 2 + (f.p[1] - m[1]) ** 2 * 0.25)
    below = np.maximum(ring - 0.034, f.p[2] - (m[2] - 0.12))
    f.cut(below, 0.03)
    # feelers and stalks
    tips = []
    for q in (-1, 1):
        if feelers:
            a = head + [q * 0.25, -0.33, -0.12]
            b = a + [q * 0.13, -0.2, -0.13]
            f.add(f.cone(a, b, 0.075, 0.048), 0.06)
            f.add(f.ellipsoid(b, (0.066, 0.066, 0.066)), 0.03)
        a = head + [q * 0.2, -0.06, 0.3]
        b = a + np.array([q * 0.13 + look[0] * 0.12, -0.05, 0.36]) * stalks
        c = b + np.array([q * 0.05 + look[0] * 0.2, -0.07 + look[1] * 0.1, 0.32]) * stalks
        f.add(f.cone(a, b, 0.125, 0.082), 0.1)
        f.add(f.cone(b, c, 0.082, 0.088), 0.05)
        f.add(f.ellipsoid(c + [0, 0, 0.05], (0.17, 0.165, 0.17)), 0.07)
        tips.append(c + np.array([0, 0, 0.05]))
    skin_ = skin()
    made = [f.mesh("body", skin_)]
    if eyes:
        for c in tips:
            made += eye(c, look)
    return made, head, tips


def eye(c, look, r=0.15):
    d = np.array([look[0] * 0.75, -1.0, look[1] * 0.6 + 0.02])
    d /= np.linalg.norm(d)
    m = M("eye", rough=0.05, Coat_Weight=1.0, Coat_Roughness=0.02)
    # rings round the direction he looks in: white rim, amber, pupil
    g = m.node("TexCoord")
    dot = m.node("VectorMath", operation="DOT_PRODUCT")
    dot.inputs[1].default_value = tuple(d)
    norm = m.node("VectorMath", operation="NORMALIZE")
    m.link(g.outputs["Object"], norm.inputs[0]).link(norm.outputs[0], dot.inputs[0])
    m.color(m.ramp(dot.outputs["Value"], [(0.0, "#efe7d6"), (0.70, "#efe7d6"), (0.72, "#3a1d0a"), (0.755, "#c8741d"), (0.86, "#7d3b0d"), (0.875, "#070504"), (1.0, "#070504")]))
    ball = kit.ball((0, 0, 0), r, m.m)
    ball.location = tuple(c + d * 0.045)
    return [ball]


# ---------------------------------------------------------------- race kit
def helmet(head, livery="works", mat=None, visor_mat=None, trim_mat=None):
    """An open helmet over the head with a dark visor and two holes for the stalks."""
    n, k = 220, 160
    az = np.linspace(-math.pi, math.pi, n)[:, None]  # 0 = front (-y)
    el = np.linspace(-0.62, math.pi / 2, k)[None, :]
    rx, ry, rz = 0.66, 0.70, 0.64
    c = np.asarray(head) + [0, 0.02, -0.02]

    def point(az, el, grow=0.0):
        ce, se = np.cos(el), np.sin(el)
        chin = np.clip(np.cos(az), 0, 1) ** 2 * np.clip(-np.sin(el) * 1.6, 0, 1)  # the chin comes forward
        x = np.sin(az) * ce * (rx + grow)
        y = -np.cos(az) * ce * (ry + grow) * (1 + 0.16 * chin)
        z = se * (rz + grow)
        return np.stack(np.broadcast_arrays(x, y, z), -1) + c

    im = liveries.bake("helmet-" + livery, liveries.ALL[livery], 3072, 1024, 1.0, 14)
    paint = mat or painted("helmet-" + livery, im, 1.0 if livery == "brass" else 0.0, 0.16)
    grid = point(az, el)
    uv = np.stack(np.broadcast_arrays(az / TAU + 0.5, (el + 0.62) / (math.pi / 2 + 0.62)), -1)
    o = uv_mesh("helmet", grid, uv, paint)
    # the window for the face, then the holes for the stalks
    import bmesh

    b = bmesh.new()
    b.from_mesh(o.data)
    gone = []
    for q in b.faces:
        p = np.array(q.calc_center_median()) - c
        a, e = math.atan2(p[0], -p[1]), math.asin(max(-1, min(1, p[2] / rz)))
        if (abs(a) / 1.12) ** 4 + (abs(e - 0.1) / 0.36) ** 4 < 1:
            gone.append(q)
    bmesh.ops.delete(b, geom=gone, context="FACES")
    b.to_mesh(o.data)
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness, s.offset = 0.06, -1
    s = o.modifiers.new("b", "BEVEL")
    s.width, s.segments, s.limit_method = 0.012, 2, "ANGLE"
    # the visor, a little proud of the window
    az2 = np.linspace(-1.2, 1.2, 120)[:, None]
    el2 = np.linspace(-0.29, 0.5, 40)[None, :]
    visor_mat = visor_mat or M("visor", "#0a1210", 0.03, Coat_Weight=1.0, Coat_Roughness=0.01, Metallic=0.55).m
    v = uv_mesh("visor", point(az2, el2 + 0.0, 0.018), np.zeros((120, 40, 2)), visor_mat)
    s = v.modifiers.new("t", "SOLIDIFY")
    s.thickness = 0.02
    trim = trim_mat or M("trim", "#101513", 0.45).m
    made = [o, v]
    # rubber along the bottom edge and round the visor
    a = np.linspace(-math.pi, math.pi, 160)
    made.append(kit.tube(point(a, np.full(160, -0.62)), 0.035, trim, 10))
    for e in (-0.29, 0.5):
        aa = np.linspace(-1.2, 1.2, 80)
        made.append(kit.tube(point(aa, np.full(80, e), 0.02), 0.014, trim, 8))
    for q in (-1, 1):
        hinge = point(np.array([q * 1.27]), np.array([0.1]), 0.0)[0]
        h = kit.ball(tuple(hinge), 0.095, M("hinge", "#f6f0de", 0.25, Metallic=0.0).m)
        h.scale = (0.45, 1, 1)
        made.append(h)
        made.append(kit.ball(tuple(hinge + [q * 0.035, 0, 0]), 0.03, trim))
    # grommets where the stalks come through
    for q in (-1, 1):
        g = np.asarray(head) + [q * 0.265, -0.075, 0.51]
        t = np.linspace(0, TAU, 40)
        ring = np.stack([g[0] + 0.125 * np.cos(t), g[1] + 0.125 * np.sin(t), g[2] - 0.12 * (np.cos(t) * q * 0.45) + 0.02], -1)
        made.append(kit.tube(ring, 0.032, trim, 10))
    return made


def ring(c, d, side, up, r, w, mat, sweep=(0, TAU), k=16):
    t = np.linspace(*sweep, 72)[:, None, None]
    b = np.linspace(0, TAU, k)[None, :, None]
    out = np.cos(t) * side + np.sin(t) * up
    return uv_mesh("ring", c + out * (r + w * np.cos(b)) + d * w * np.sin(b), np.zeros((72, k, 2)), mat)


def goggles(tips, look=(0, 0), frame="#ff6db4", lens=None):
    """A ring and a mirrored glass on each eye."""
    d = np.array([look[0] * 0.75, -1.0, look[1] * 0.6 + 0.02])
    d /= np.linalg.norm(d)
    side = np.cross(d, [0, 0, 1.0])
    side /= np.linalg.norm(side)
    up = np.cross(side, d)
    made = []
    fm = M("frame", frame, 0.25, Coat_Weight=0.6).m
    lm = lens or kit.glass("lens", "#ffd2a6", 0.02, 0.05)
    t = np.linspace(0, TAU, 48)[:, None]
    for c in tips:
        for z, r, w in ((0.05, 0.2, 0.04), (0.115, 0.195, 0.034), (0.175, 0.178, 0.026)):
            made.append(ring(c + d * z, d, side, up, r, w, fm))
        rr = np.linspace(0, 1, 14)[None, :]
        cap = c + (d * (0.18 + 0.05 * (1 - rr[..., None] ** 2)) + 0.172 * rr[..., None] * (np.cos(t)[..., None] * side + np.sin(t)[..., None] * up))
        made.append(uv_mesh("lens", cap[:, ::-1], np.zeros((48, 14, 2)), lm))
        made.append(ring(c, up, side, d, 0.185, 0.022, M("strap", "#14463a", 0.7).m, (math.pi, TAU)))
    return made


def scarf(head, lean=0.0, colors=("#ff6db4", "#f6f0de", "#14463a")):
    """A knitted roll round the neck, with folds."""
    n, k = 260, 48
    t, b = np.linspace(0, TAU, n)[:, None], np.linspace(0, TAU, k)[None, :]
    fold = 0.05 * np.sin(t * 5 + 1.3 + b) + 0.035 * np.sin(t * 9 + b * 2) + 0.02 * np.sin(t * 17 - b)
    r = 0.19 + fold
    big = 0.52 + 0.03 * np.sin(t * 3)
    x = np.sin(t) * (big + r * np.cos(b)) * 1.06
    y = -np.cos(t) * (big + r * np.cos(b)) * 1.12
    z = r * np.sin(b) * 1.15 - 0.04 * np.cos(t)
    tilt = 0.42 + lean * 0.3
    y, z = y * math.cos(tilt) - z * math.sin(tilt), y * math.sin(tilt) + z * math.cos(tilt)
    at = np.asarray(head) + [0, 0.24, -0.66]
    m = M("scarf", colors[0], 0.95, Sheen_Weight=0.5)
    uv = m.node("UVMap").outputs[0]
    sep = m.node("SeparateXYZ")
    m.link(uv, sep.inputs[0])
    f = m.node("Math", operation="FRACT")
    m.link(sep.outputs[1], f.inputs[0])
    m.color(m.ramp(f.outputs[0], [(0.0, colors[0]), (0.42, colors[0]), (0.44, colors[1]), (0.56, colors[1]), (0.58, colors[2]), (0.86, colors[2]), (0.88, colors[1]), (1.0, colors[1])]))
    knit = m.node("TexWave", bands_direction="DIAGONAL")
    knit.inputs["Scale"].default_value, knit.inputs["Distortion"].default_value = 14, 1.5
    m.link(uv, knit.inputs["Vector"])
    m.bump(knit.outputs[1], 0.6, 0.02)
    m.bump(m.noise(120, 3), 0.4, 0.008)
    return [uv_mesh("scarf", np.stack(np.broadcast_arrays(x, y, z), -1) + at, np.stack(np.broadcast_arrays(t / TAU * 6, b / TAU * 4), -1), m.m)]


def otis(livery="bare", race=False, shell_yaw=-0.42, shell_size=1.42, shell_at=(0.02, 1.02, 1.72), kit_livery=None, flip=False, wrap=True, **pose):
    """The whole animal. Returns a dictionary of its parts."""
    parts, head, tips = body(feelers=not race, **pose)
    sh = shell(livery, shell_size, flip=flip)
    sh.location = shell_at
    sh.rotation_euler = (0.0, 0.10 * (-1 if flip else 1), shell_yaw)
    out = {"body": parts, "shell": [sh], "kit": [], "head": head, "tips": tips}
    if wrap:
        out["body"] += scarf(head, pose.get("lean", 0))
    if race:
        out["kit"] = helmet(head, kit_livery or livery) + goggles(tips, pose.get("look", (0, 0)))
    return out


def studio(key=900, fill=260, rim=700, world=0.35, warm="#fff1df", cool="#dfeaff", rimc="#ffffff"):
    """Big soft lamps, one of them behind."""
    kit.sky("#ffffff", "#ffffff", world, "#ffffff")
    from mathutils import Vector

    for at, power, size, color in (((-4.5, -5, 6), key, 3.5, warm), ((5, -4.5, 2.6), fill, 4.5, cool), ((3.8, 4.5, 5.2), rim, 2.5, rimc), ((-4.5, 4, 3.5), rim * 0.6, 2.0, rimc)):
        r = (Vector((0, 0, 1.9)) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        kit.lamp(at, power, color, size, r, "AREA")
