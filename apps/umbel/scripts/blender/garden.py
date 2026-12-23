"""What grows and lives round the furniture, at its scale: one unit is 100 mm, so a blade of grass is taller than
a lamp post."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from furniture import kit  # noqa: E402
from kit import Joiner, M, TAU, blade, collection, euler_from_z, leaf_mat, mesh, place, rgb, scatter  # noqa: E402

r = np.random.default_rng(21)


def lump(x, y, amount=1.0):
    x, y = np.asarray(x, float), np.asarray(y, float)
    return amount * (0.09 * np.sin(x * 1.3 + 1) * np.cos(y * 1.1) + 0.05 * np.sin(x * 2.9 + y * 2.1) + 0.02 * np.sin(x * 7 - y * 5))


def ground(a="#2e2a1c", b="#4d4a2a", amount=1.0, x=(-14, 14), y=(-6, 30), level=0.0, flat=None):
    """Soil. `flat` (x, y, radius) are places a piece of furniture stands on."""
    m = M("soil", rough=0.95)
    m.color(m.ramp(m.noise(1.6, 9, 0.7), [(0.3, a), (0.62, b)]))
    m.bump(m.noise(11, 8, 0.75), 0.9, 0.05)

    def height(X, Y):
        z = lump(X, Y, amount)
        for fx, fy, fr in flat or []:
            k = np.clip((np.hypot(X - fx, Y - fy) - fr) / 0.6, 0, 1)
            z = z * k * k * (3 - 2 * k)
        return z + level

    kit.grid(*x, *y, 260, 260, height, m.m)
    return height


def grass(name="blades", stops=None, long=(1.3, 2.6), width=0.075):
    c = collection(name)
    m = leaf_mat(name, stops or [(0, "#2f5a1c"), (0.5, "#5c8f2c"), (1, "#93b84a")], 0.5, 0.4)
    for i in range(7):
        L = r.uniform(*long)
        v, f = blade(L, width * r.uniform(0.7, 1.2), 0.35, r.uniform(0.15, 0.9) / L * 1.4, 14)
        mesh(f"{name}{i}", place(v, 0, r.uniform(1.15, 1.45)), f, m, smooth=True, coll=c)
    return c


def moss(name="moss", stops=None):
    c = collection(name)
    m = leaf_mat(name, stops or [(0, "#3d5a1b"), (0.5, "#6a8a2a"), (1, "#a2b84c")], 0.4, 0.6)
    for i in range(4):
        j = Joiner()
        for _ in range(26):
            v, f = blade(r.uniform(0.05, 0.13), 0.013, 0.2, r.uniform(0.1, 0.9), 2)
            j.add(place(v, r.uniform(0, TAU), r.uniform(0.6, 1.45), 0, (*r.normal(0, 0.05, 2), 0)), f)
        j.make(f"{name}{i}", [m], c)
    return c


def clover():
    c = collection("clover")
    leaf = leaf_mat("cloverleaf", [(0, "#3a6b2a"), (1, "#7bab4c")], 0.4, 0.5)
    for i in range(4):
        j, h = Joiner(), r.uniform(0.35, 0.8)
        lean = r.normal(0, 0.12, 2)
        for k in range(6):
            a, b = k / 6, (k + 1) / 6
            p, q = np.array([*lean * a * a, h * a]), np.array([*lean * b * b, h * b])
            w = np.array([0.012, 0, 0])
            u = np.array([0, 0.012, 0])
            j.add([p - w, p + w, q + w, q - w], [(0, 1, 2, 3)])
            j.add([p - u, p + u, q + u, q - u], [(0, 1, 2, 3)])
        for k in range(3):
            t = np.linspace(0, TAU, 15)[:-1]
            rad = 0.17 * (1 - 0.18 * np.cos(t) ** 8)
            x = 0.17 + rad * np.cos(t)
            v = np.c_[np.r_[0.17, x], np.r_[0, rad * np.sin(t)], np.r_[0.0, 0.05 * np.abs(np.sin(t)) + 0.01]]
            j.add(place(v, k * TAU / 3 + i, r.uniform(0.05, 0.3), 0, (*lean, h)), [(0, 1 + n, 1 + (n + 1) % 14) for n in range(14)])
        j.make(f"clover{i}", [leaf], c)
    return c


def daisy(petal="#fbf7ee", eye="#e8ab24", name="daisy", h=(0.9, 1.9), n=26, size=0.34):
    c = collection(name)
    mats = [leaf_mat(name + "p", [(0, petal), (1, petal)], 0.35, 0.5), M(name + "e", eye, 0.8).m, leaf_mat(name + "s", [(0, "#4d7a30"), (1, "#7da24a")], 0.2)]
    for i in range(3):
        j, H = Joiner(), r.uniform(*h)
        bend = r.normal(0, 0.16, 2)
        top = np.array([*bend, H])
        for k in range(8):
            a, b = k / 8, (k + 1) / 8
            p, q = np.array([*bend * a * a, H * a]), np.array([*bend * b * b, H * b])
            for w in (np.array([0.016, 0, 0]), np.array([0, 0.016, 0])):
                j.add([p - w, p + w, q + w, q - w], [(0, 1, 2, 3)], 2)
        for k in range(n):
            v, f = blade(size * r.uniform(0.85, 1.05), size * 0.2, 0.12, r.uniform(-0.1, 0.25), 5)
            j.add(place(v, k * TAU / n * (1 if k % 2 else 1.02), 0.08 + 0.12 * (k % 2), 0, top), f, 0)
        t = np.linspace(0, TAU, 17)[:-1]
        for a, b in ((0, 0.5), (0.5, 1.0), (1.0, 1.5)):
            ra, rb = size * 0.27 * math.cos(a), size * 0.27 * math.cos(b)
            za, zb = 0.02 + size * 0.13 * math.sin(a), 0.02 + size * 0.13 * math.sin(b)
            j.add(np.r_[np.c_[ra * np.cos(t), ra * np.sin(t), t * 0 + za], np.c_[rb * np.cos(t), rb * np.sin(t), t * 0 + zb]] + top, [(k, (k + 1) % 16, 16 + (k + 1) % 16, 16 + k) for k in range(16)], 1)
        j.make(f"{name}{i}", mats, c)
    return c


def dead_leaves():
    c = collection("dead")
    m = leaf_mat("dead", [(0, "#4a2512"), (0.35, "#8a4a1c"), (0.7, "#b87a30"), (1, "#c9a35a")], 0.3, 0.55)
    for i in range(6):
        v, f = blade(1.0, 0.62, r.uniform(-0.15, 0.3), r.uniform(-0.5, 0.5), 10)
        # A dry leaf curls across its width too, and has a stalk.
        v[:, 2] += 0.5 * v[:, 1] ** 2 * r.uniform(-1.2, 1.6) + 0.03 * np.sin(v[:, 0] * 17)
        s, g = blade(0.4, 0.03, 0.2, 0.4, 3)
        j = Joiner()
        j.add(v, f)
        j.add(place(s, math.pi), g)
        j.make(f"dead{i}", [m], c)
    return c


def pebbles(a="#8d8a80", b="#c7c2b4"):
    c = collection("pebbles")
    m = leaf_mat("pebble", [(0, a), (0.6, b), (1, "#6f7470")], 0.0, 0.75)
    for i in range(5):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.1)
        o = bpy.context.object
        o.data.materials.append(m)
        for u in o.data.vertices:
            u.co *= 1 + 0.22 * math.sin(u.co.x * 31 + i) * math.cos(u.co.y * 27 + i * 2)
            u.co.z *= 0.62
            u.co.x *= 1.2
        o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
        for k in o.users_collection:
            k.objects.unlink(o)
        c.objects.link(o)
    return c


def strew(coll, n, x, y, height, scale=(0.7, 1.2), clear=(), lift=0.0, tilt=0.25, near=1.0):
    """Instances on the ground, more of them near the camera when `near` > 1. `clear`: (x, y, radius) to leave free."""
    X = r.uniform(*x, n)
    Y = y[0] + (y[1] - y[0]) * r.uniform(0, 1, n) ** near
    keep = np.ones(n, bool)
    for cx, cy, cr in clear:
        keep &= np.hypot((X - cx), (Y - cy)) > cr
    X, Y = X[keep], Y[keep]
    d = np.c_[r.normal(0, tilt, len(X)), r.normal(0, tilt, len(X)), np.ones(len(X))]
    return scatter(np.c_[X, Y, height(X, Y) + lift], euler_from_z(d), r.uniform(*scale, len(X)), coll)


def mushroom(at, h=0.8, cap="#b9542f", lean=(0, 0)):
    x, y, z = at
    kit.tube([(x, y, z - 0.05), (x + lean[0] * 0.4, y + lean[1] * 0.4, z + h * 0.5), (x + lean[0], y + lean[1], z + h)], [h * 0.12, h * 0.08, h * 0.07], M("stalk", "#e6dcc6", 0.8).m, 16)
    m = M("cap", cap, 0.35)
    m.color(m.ramp(m.noise(3, 5), [(0.3, cap), (0.75, "#e0a878")]))
    k = h * 0.5
    kit.lathe([(0, 0.62 * k), (0.4 * k, 0.55 * k), (0.8 * k, 0.32 * k), (1.02 * k, 0), (0.98 * k, -0.06 * k), (0.6 * k, 0.05 * k), (0.1 * k, 0.08 * k)], m.m, (x + lean[0], y + lean[1], z + h - 0.02), 40)


def ladybird(at, turn=0.0, s=0.17):
    """Red, seven spots, minding its own business. Faces -y before turning."""
    from mathutils import Matrix

    red, ink, white = M("lady", "#c8281a", 0.18, Coat_Weight=0.6).m, M("ladyink", "#141214", 0.3).m, M("ladyw", "#f3efe6", 0.4).m
    made = []
    t = np.linspace(0, math.pi / 2, 12)
    made.append(kit.lathe([(math.cos(a), 0.86 * math.sin(a)) for a in t], red, n=40))
    made[-1].scale = (0.92, 1.1, 1)
    made.append(kit.lathe([(0, 0), (0.93, 0), (0.9, 0.05)], ink, n=40))
    made[-1].scale = (0.9, 1.08, 1)
    head = kit.lathe([(0.0, -0.3), (0.3, -0.2), (0.42, 0), (0.3, 0.22), (0, 0.3)], ink, (0, -1.02, 0.26), 24)
    made.append(head)
    made.append(kit.lathe([(0.0, -0.3), (0.5, -0.2), (0.66, 0), (0.5, 0.26), (0, 0.36)], ink, (0, -0.72, 0.3), 24))
    for q in (-1, 1):
        made.append(kit.ball((q * 0.3, -1.22, 0.4), 0.09, white))
        made.append(kit.ball((q * 0.46, -0.98, 0.42), 0.12, white))
        made.append(kit.tube([(q * 0.14, -1.25, 0.4), (q * 0.3, -1.55, 0.62), (q * 0.42, -1.62, 0.66)], 0.025, ink))
        for k in (-0.55, 0.05, 0.6):
            made.append(kit.tube([(q * 0.7, k, 0.15), (q * 1.15, k * 1.15, 0.22), (q * 1.4, k * 1.35, -0.18)], 0.05, ink))
    spots = [(0, -0.72), (-0.45, -0.42), (0.45, -0.42), (-0.62, 0.2), (0.62, 0.2), (-0.34, 0.66), (0.34, 0.66)]
    for x, y in spots:
        n = np.array([x / 0.92, y / 1.1])
        z = 0.86 * math.sqrt(max(0.0, 1 - n @ n))
        d = np.array([x / 0.92**2, y / 1.21, z / 0.74])
        o = kit.lathe([(0, 0.02), (0.13, 0.016), (0.17, 0)], ink, (x, y, z), 20)
        o.rotation_euler = euler_from_z([d], 0)[0]
        made.append(o)
    made.append(kit.box(-0.012, 0.012, -0.6, 1.06, 0.2, 0.868, ink))
    m = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation((0, 0, 0.18))
    bpy.context.view_layer.update()
    for o in made:
        o.matrix_world = m @ o.matrix_world


def snail(at, turn=0.0, s=1.0, shell=("#7a4a24", "#d9a765")):
    """A garden snail, faces -x before turning."""
    from mathutils import Matrix

    skin = M("skin", "#b59a78", 0.4, Subsurface_Weight=0.25, Coat_Weight=0.25)
    skin.color(skin.ramp(skin.noise(9, 6), [(0.3, "#8d7355"), (0.7, "#cbb28d")]))
    skin.bump(skin.noise(42, 4, 0.7), 0.5, 0.02)
    made = []
    # body: a tube along the ground that lifts at the front
    u = np.linspace(0, 1, 26)
    x = 1.5 - 2.5 * u
    z = 0.09 + 0.62 * np.clip((u - 0.66) / 0.34, 0, 1) ** 1.5
    rad = 0.03 + 0.2 * np.sin(np.pi * np.clip(u * 0.93 + 0.02, 0, 1)) ** 0.6
    rad[-4:] *= [0.98, 0.9, 0.72, 0.36]
    made.append(kit.tube(np.c_[x, x * 0, z + 0.02], rad, skin.m, 22))
    made.append(kit.tube(np.c_[x[:22], x[:22] * 0, x[:22] * 0 + 0.045], rad[:22] * 1.35, skin.m, 18))
    made[-1].scale = (1, 1, 0.4)
    for q in (-1, 1):
        made.append(kit.tube([(-0.92, q * 0.07, 0.74), (-1.02, q * 0.13, 1.0), (-1.1, q * 0.19, 1.2)], [0.04, 0.028, 0.026], skin.m, 12))
        made.append(kit.ball((-1.11, q * 0.195, 1.225), 0.045, M("eye", "#191512", 0.15).m))
        made.append(kit.tube([(-1.02, q * 0.06, 0.6), (-1.17, q * 0.12, 0.54)], [0.03, 0.018], skin.m, 10))
    # shell: a spiral tube that grows, with bands
    sh = M("shell", shell[1], 0.28, Coat_Weight=0.5)
    n = 230
    t = np.linspace(0, 1, n)
    ang = t * TAU * 3.6
    R = 0.045 * np.exp(ang * 0.115)
    v, f, col = [], [], []
    k = 26
    dark, light = np.array(rgb(shell[0])[:3]), np.array(rgb(shell[1])[:3])
    for i in range(n):
        a = ang[i] - 0.2
        c = np.array([math.cos(a) * R[i], (1 - t[i]) * -0.34, math.sin(a) * R[i]])
        out = np.array([math.cos(a), 0, math.sin(a)])
        for j in range(k):
            b = j * TAU / k
            v.append(c + R[i] * 0.62 * (out * math.cos(b) + np.array([0, 1.12, 0]) * math.sin(b)))
            band = 0.5 + 0.5 * math.cos(b * 5)
            streak = 0.75 + 0.25 * math.sin(ang[i] * 23)
            col.append((dark + (light - dark) * band**0.7) * streak)
    for i in range(n - 1):
        f += [(i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k) for j in range(k)]
    o = mesh("shell", v, f, sh.m, smooth=True, colors=col)
    at_ = sh.node("Attribute", attribute_name="Col")
    sh.color(at_.outputs[0])
    sh.bump(sh.noise(30, 3), 0.15, 0.01)
    o.location, o.scale, o.rotation_euler = (0.25, 0, 0.78), (1.12, 1.12, 1.12), (0.12, 0.1, 0)
    made.append(o)
    m = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(s, 4)
    bpy.context.view_layer.update()
    for q in made:
        q.matrix_world = m @ q.matrix_world


def lily(at, rad, turn=0.0):
    m = leaf_mat("lily", [(0, "#3f6b32"), (1, "#86a94e")], 0.15, 0.3)
    t = np.linspace(0.16, TAU - 0.16, 44) + turn
    ring = np.c_[np.cos(t), np.sin(t), 0.02 + 0.03 * np.sin(t * 5)]
    v = np.r_[[[0, 0, 0.0]], ring * [0.6, 0.6, 0.4], ring]
    f = [(0, 1 + i, 2 + i) for i in range(43)] + [(1 + i, 45 + i, 46 + i, 2 + i) for i in range(43)]
    o = mesh("lily", v * [rad, rad, 1], f, m, smooth=True)
    o.location = at
    o.modifiers.new("s", "SOLIDIFY").thickness = 0.02
