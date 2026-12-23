"""The garden of the first act: a hammock between two trees by a pond, with an empty sky (alpha).
blender -b -P scripts/blender/garden.py -- out.png"""
import math
import os
import sys

sys.path.append(os.path.dirname(__file__))
from common import *

s = reset(2400, 1500, 110, transparent=True)
world("#cfe6ff", 0.95)
sun((math.radians(58), 0, math.radians(148)), 5.5, 0.03, "#ffe6b8")


def ground(x, y):
    shore = 1.9 + 0.7 * np.sin(x * 0.35) + 0.45 * np.sin(x * 1.1 + 1)
    h = np.clip((y - shore) * 0.16, -0.6, 0.55)
    h = h + 0.16 * np.sin(x * 0.7 + y * 0.3) * np.clip((y - 2) / 5, 0, 1)
    far = np.clip((y - 16) / 60, 0, 1)
    return h + far * (2.2 + 1.7 * np.sin(x * 0.06 + 0.6) + 0.8 * np.sin(x * 0.13 + y * 0.05))


nx, ny = 260, 260
gx = np.linspace(-1, 1, nx)
gy = np.linspace(0, 1, ny)
X, Y = np.meshgrid(gx, gy)
Y = -8 + 110 * Y**2.2
X = X * (16 + (Y + 8) * 1.1)
Z = ground(X, Y)
v = np.stack([X, Y, Z], -1).reshape(-1, 3)
i = np.arange(nx * ny).reshape(ny, nx)
f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
t = np.clip((v[:, 1] - 2) / 40, 0, 1)[:, None]
n = (0.5 + 0.5 * np.sin(v[:, 0] * 0.9) * np.sin(v[:, 1] * 0.5 + 1))[:, None]
col = (1 - t) * np.array([0.10, 0.17, 0.035]) + t * np.array([0.40, 0.36, 0.09])
add(mesh_np("land", v, f, col * (0.75 + 0.5 * n)), material("land", "#6f8a3a", 0.95, attribute="Col"), smooth=True)

water = material("water", "#8fb7b4", 0.06)
water.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.9
bump = water.node_tree.nodes.new("ShaderNodeBump")
wave = water.node_tree.nodes.new("ShaderNodeTexNoise")
wave.inputs["Scale"].default_value = 2.2
bump.inputs["Strength"].default_value = 0.05
water.node_tree.links.new(wave.outputs[0], bump.inputs["Height"])
water.node_tree.links.new(bump.outputs[0], water.node_tree.nodes["Principled BSDF"].inputs["Normal"])
add(mesh_np("pond", [(-40, -12, 0), (40, -12, 0), (40, 9, 0), (-40, 9, 0)], [(0, 1, 2, 3)]), water)


def strewn(count, y0, y1, power):
    y = y0 + (y1 - y0) * rng.random(count) ** power
    x = (rng.random(count) * 2 - 1) * (7 + (y + 8) * 0.8)
    z = ground(x, y)
    keep = z > 0.02
    return x[keep], y[keep], z[keep]


def blades(count, y0, y1, power, height, width, palette):
    x, y, z = strewn(count, y0, y1, power)
    k = len(x)
    h = height * (0.5 + rng.random(k)) * (1 + 0.6 * np.sin(x * 1.7) * np.sin(y * 1.3))
    a = rng.random(k) * math.pi
    dx, dy = np.cos(a) * width, np.sin(a) * width
    lean = rng.normal(0, 0.25, (k, 2)) * h[:, None]
    v = np.stack([np.stack([x - dx, y - dy, z], -1), np.stack([x + dx, y + dy, z], -1), np.stack([x + lean[:, 0], y + lean[:, 1], z + h], -1)], 1)
    c = np.asarray(palette)[rng.integers(0, len(palette), k)] * (0.7 + 0.6 * rng.random((k, 1)))
    c = np.repeat(c[:, None], 3, 1)
    c[:, :2] *= 0.45
    return mesh_np("grass", v.reshape(-1, 3), np.arange(k * 3).reshape(-1, 3), c.reshape(-1, 3))


leafy = material("leafy", "#88aa44", 0.8, attribute="Col")
leafy.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = 0.0
add(blades(260000, 0, 14, 1.3, 0.34, 0.012, [(0.20, 0.30, 0.05), (0.13, 0.24, 0.05), (0.36, 0.38, 0.09)]), leafy)
add(blades(160000, 10, 46, 1.4, 0.5, 0.03, [(0.42, 0.38, 0.10), (0.30, 0.33, 0.07), (0.55, 0.45, 0.16)]), leafy)


def flowers(count, y0, y1, palette, size, stem):
    x, y, z = strewn(count, y0, y1, 1.2)
    # In drifts, not evenly.
    m = np.sin(x * 0.9 + 1.2) * np.sin(y * 0.8 + x * 0.3) + rng.random(len(x)) * 0.9 > 0.55
    x, y, z = x[m], y[m], z[m]
    k = len(x)
    z = z + stem * (0.6 + rng.random(k) * 0.8)
    parts, cols = [], []
    c = np.asarray(palette)[rng.integers(0, len(palette), k)] * (0.8 + 0.4 * rng.random((k, 1)))
    for _ in range(4):
        r = size * (0.6 + 0.8 * rng.random(k))
        u = rng.normal(size=(k, 3))
        u /= np.linalg.norm(u, axis=1, keepdims=True)
        w = np.cross(u, rng.normal(size=(k, 3)))
        w /= np.linalg.norm(w, axis=1, keepdims=True)
        o = np.stack([x, y, z], -1) + rng.normal(0, size * 0.9, (k, 3))
        q = np.stack([o - u * r[:, None], o - w * r[:, None], o + u * r[:, None], o + w * r[:, None]], 1)
        parts.append(q.reshape(-1, 3))
        cols.append(np.repeat(c, 4, 0))
    v = np.concatenate(parts)
    return mesh_np("flowers", v, np.arange(len(v)).reshape(-1, 4), np.concatenate(cols))


petal = material("petal", "#ffffff", 0.7, attribute="Col")
add(flowers(9000, 0.2, 9, [(0.62, 0.25, 0.60), (0.48, 0.28, 0.70), (0.80, 0.45, 0.62), (0.9, 0.86, 0.85)], 0.022, 0.36), petal)
add(flowers(9000, 7, 30, [(0.75, 0.52, 0.70), (0.86, 0.80, 0.80), (0.55, 0.40, 0.70)], 0.045, 0.45), petal)

bark = material("bark", "#8b7a68", 0.95)
b = bark.node_tree.nodes.new("ShaderNodeBump")
bt = bark.node_tree.nodes.new("ShaderNodeTexNoise")
bt.inputs["Scale"].default_value = 9
b.inputs["Strength"].default_value = 0.8
bark.node_tree.links.new(bt.outputs[0], b.inputs["Height"])
bark.node_tree.links.new(b.outputs[0], bark.node_tree.nodes["Principled BSDF"].inputs["Normal"])
shade = material("shade", "#5f8f3a", 0.7, attribute="Col")


def tree(x, y, lean, seed):
    r = np.random.default_rng(seed)
    z = float(ground(np.array(x), np.array(y)))
    trunk = [(x + lean * (k / 7) ** 1.6 + 0.09 * math.sin(k * 1.3 + seed), y + 0.08 * math.sin(k), z - 0.2 + k * 0.78) for k in range(9)]
    add(tube("trunk", trunk, [0.36, 0.25, 0.21, 0.19, 0.18, 0.165, 0.15, 0.13, 0.09], 16), bark, smooth=True)
    top = np.array(trunk[-2])
    blobs = []
    for k in range(46):
        a, h = r.random() * 6.283, r.random()
        reach = 0.35 + 2.1 * r.random()
        c = top + np.array([math.cos(a) * reach, math.sin(a) * reach * 0.8, -0.75 + 2.6 * h * (1.15 - reach * 0.3)])
        blobs.append((c, 0.26 + 0.42 * r.random()))
        mid = (top + c) / 2 + (0, 0, 0.25)
        base = np.array(trunk[4 + k % 4])
        add(tube("branch", [base, mid, c], [0.05, 0.03, 0.01], 6), bark, smooth=True)
    n = 1700
    vs, cs = [], []
    for c, rad in blobs:
        d = r.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        o = c + d * (rad * (0.25 + 1.05 * r.random(n) ** 0.7))[:, None] * (1.15, 1.1, 0.75)
        u = r.normal(size=(n, 3))
        u /= np.linalg.norm(u, axis=1, keepdims=True)
        w = np.cross(u, d)
        w /= np.linalg.norm(w, axis=1, keepdims=True)
        l = 0.055 * (0.7 + 0.6 * r.random((n, 1)))
        vs.append(np.stack([o - u * l, o - w * l * 0.45, o + u * l, o + w * l * 0.45], 1).reshape(-1, 3))
        g = np.array([0.20, 0.33, 0.055]) * (0.7 + 0.9 * r.random((n, 1))) + np.array([0.12, 0.07, 0.0]) * (d[:, 2:3] > 0.2)
        cs.append(np.repeat(g, 4, 0))
    v = np.concatenate(vs)
    add(mesh_np("leaves", v, np.arange(len(v)).reshape(-1, 4), np.concatenate(cs)), shade)
    return trunk


left = tree(-2.75, 5.2, -0.25, 3)
right = tree(2.9, 5.4, 0.3, 11)

# The hammock: a striped cloth that sags between the trunks, gathered at both ends.
a, b2 = np.array(left[2]) + (0.18, 0, 0.35), np.array(right[2]) + (-0.18, 0, 0.35)
nu, nv = 90, 24
vs, cs = [], []
for i in range(nu):
    u = i / (nu - 1)
    k = 0.18 + 0.64 * u
    p = a + (b2 - a) * k
    sag = 1.05 * 4 * k * (1 - k)
    wide = 0.62 * math.sin(math.pi * u) ** 0.55 + 0.02
    for j in range(nv):
        t = j / (nv - 1) * 2 - 1
        vs.append((p[0], p[1] + t * wide, p[2] - sag + 0.32 * wide * t * t * 1.6 + 0.012 * math.sin(u * 70)))
        stripe = int((t * 0.5 + 0.5) * 9) % 3
        cs.append([(0.86, 0.80, 0.66), (0.62, 0.17, 0.13), (0.86, 0.80, 0.66)][stripe])
ix = np.arange(nu * nv).reshape(nu, nv)
f = np.stack([ix[:-1, :-1], ix[1:, :-1], ix[1:, 1:], ix[:-1, 1:]], -1).reshape(-1, 4)
add(mesh_np("hammock", vs, f, cs), material("cloth", "#ffffff", 0.9, attribute="Col"), smooth=True)
rope = material("rope", "#cbb892", 0.9)
for end, col_ in ((a, 0), (b2, nu - 1)):
    for j in range(0, nv, 4):
        add(tube("rope", [end, vs[col_ * nv + j]], [0.014, 0.01], 5), rope)

# Far hills and a few pale stones.
for k, (d, h, c) in enumerate([(70, 6.5, "#a9b98f"), (100, 11, "#b9c6c4"), (150, 19, "#cbd9e2")]):
    xs = np.linspace(-160, 160, 240)
    z = h * (0.5 + 0.3 * np.sin(xs * 0.021 + k * 2.1) + 0.16 * np.sin(xs * 0.07 + k) + 0.05 * np.sin(xs * 0.31 + k * 3))
    v = np.concatenate([np.stack([xs, np.full_like(xs, d), z], -1), np.stack([xs, np.full_like(xs, d), z * 0 - 3], -1)])
    f = [(q + 240, q + 241, q + 1, q) for q in range(239)]
    add(mesh_np("hill", v, f), material("hill", c, 1, emit=0.55))

cam = bpy.data.cameras.new("cam")
cam.lens = 30
cam.dof.use_dof = True
cam.dof.focus_distance = 11.5
cam.dof.aperture_fstop = 1.1
co = bpy.data.objects.new("cam", cam)
co.location, co.rotation_euler = (0, -6.2, 1.75), (math.radians(94.5), 0, 0)
bpy.context.collection.objects.link(co)
s.camera = co
render("//garden.png")
