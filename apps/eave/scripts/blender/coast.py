"""The coast from the air: sea, beach, green hills and a small white town."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *  # noqa: F403

o = args()
s, stash = reset(1920, 1680, 160, True, exposure=0.45)


def fbm(x, y, seed=3, octaves=6):
    r = np.random.default_rng(seed)
    out, a, f = 0 * x, 1.0, 1.0
    for _ in range(octaves):
        p, q, d = r.uniform(0, 6.28, 3)
        u, v = x * math.cos(d) - y * math.sin(d), x * math.sin(d) + y * math.cos(d)
        out += a * np.sin(u * f + p + 1.3 * np.sin(v * f * 0.7 + q)) * np.cos(v * f + q)
        a, f = a * 0.5, f * 2.03
    return out


def shore(x):
    """The y of the waterline: a long bay with a headland at the right."""
    return -120 + 90 * np.sin(x / 260 + 0.4) + 18 * np.sin(x / 61) + 150 * np.exp(-(((x - 420) / 130) ** 2)) * -1


def height(x, y):
    d = y - shore(x)
    flat = np.clip(d / 26, -1.2, 1) * 3.0
    hills = np.clip((d - 60) / 900, 0, 1.2) ** 1.25
    ridge = 330 * hills * (0.75 + 0.33 * fbm(x / 420, y / 420)) + np.clip((d - 40) / 160, 0, 1) * 7 * fbm(x / 70, y / 70, 9)
    head = 34 * np.exp(-(((x - 430) / 80) ** 2)) * np.clip(d / 40, 0, 1)
    return flat + np.maximum(ridge, 0) + head


land = M("land", rough=0.95)
sep = land.node("SeparateXYZ")
land.link(land.pos(), sep.inputs[0])
green = land.ramp(land.noise(0.02, 8, 0.62), [(0.25, "#3f5a28"), (0.45, "#5b7434"), (0.6, "#88934f"), (0.8, "#4c6a30")])
sandy = land.ramp(land.noise(0.3, 4), [(0.3, "#d9c19a"), (0.7, "#ecdcbc")])
mix = land.node("Mix", data_type="RGBA")
r = land.node("MapRange")
r.inputs[1].default_value, r.inputs[2].default_value = 2.7, 3.6
land.link(sep.outputs[2], r.inputs[0])
land.link(r.outputs[0], mix.inputs[0])
land.link(sandy, mix.inputs[6])
land.link(green, mix.inputs[7])
land.color(mix.outputs[2])
land.bump(land.noise(0.12, 8, 0.7), 0.6, 2.0)
grid(-1500, 1900, -330, 2400, 680, 546, height, land.m)

sea = M("sea", rough=0.18)
e = sea.node("SeparateXYZ")
sea.link(sea.pos(), e.inputs[0])
# distance from the shore, painted on the mesh instead of computed in nodes
g = grid(-3000, 3600, -1500, 700, 500, 170, lambda x, y: 0 * x, sea.m, False)
co = np.empty(len(g.data.vertices) * 3, np.float32)
g.data.vertices.foreach_get("co", co)
co = co.reshape(-1, 3)
a = g.data.attributes.new("deep", "FLOAT", "POINT")
a.data.foreach_set("value", np.clip((shore(co[:, 0]) - co[:, 1]) / 420, 0, 1).astype(np.float32))
at = sea.node("Attribute", attribute_name="deep")
sea.color(sea.ramp(at.outputs["Fac"], [(0.0, "#a6d3cf"), (0.06, "#6fb9c2"), (0.2, "#3f93b2"), (0.55, "#2a6f9d"), (1.0, "#235f92")]))
sea.bump(sea.noise(0.11, 7, 0.62), 0.45, 1.2)
foam = M("foam", "#ffffff", 0.9).m
for k, off in enumerate((-2, -9, -20)):
    x = np.linspace(-1300, 1500, 900)
    y = shore(x) + off + 2.6 * np.sin(x / 17 + k) + 1.4 * np.sin(x / 6.1)
    w = np.clip(np.sin(x / (70 + 20 * k) + k * 2) + (0.7, 0.1, -0.2)[k], 0, 1) * (1.6, 1.3, 1.0)[k] + 0.02
    v = np.stack([np.c_[x, y - w, 0 * x + 0.12], np.c_[x, y + w, 0 * x + 0.12]], 1).reshape(-1, 3)
    mesh("foam", v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(x) - 1)], foam)

# the town
wall = [M(f"w{i}", c, 0.8).m for i, c in enumerate(("#f4efe4", "#e9dfcc", "#efe3d2", "#e2cfb4"))]
roof = [M(f"r{i}", c, 0.85).m for i, c in enumerate(("#b9694a", "#c98360", "#a55a42"))]
blue = M("bluepool", "#4cc0d8", 0.1).m
dark = M("hole", "#3b4148", 0.3).m
homes = collection("homes")
for i in range(9):
    j = Joiner()
    w, d, h = rng.uniform(9, 17), rng.uniform(8, 12), rng.uniform(5, 11)

    def cube(x0, x1, y0, y1, z0, z1, m):
        v = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        j.add(v, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)

    cube(-w / 2, w / 2, -d / 2, d / 2, -4, h, 0)
    if i % 3:
        z = h
        j.add([(-w / 2 - 0.5, -d / 2 - 0.5, z), (w / 2 + 0.5, -d / 2 - 0.5, z), (w / 2 + 0.5, d / 2 + 0.5, z), (-w / 2 - 0.5, d / 2 + 0.5, z), (-w / 2, 0, z + 2.6), (w / 2, 0, z + 2.6)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], 1)
    else:
        cube(-w / 5, w / 3, -d / 5, d / 3, h, h + 3, 0)
    for f in range(int(h // 3.2)):
        for q in np.arange(-w / 2 + 1.4, w / 2 - 1.2, 3.0):
            cube(q, q + 1.5, -d / 2 - 0.06, -d / 2, f * 3.2 + 0.8, f * 3.2 + 2.6, 2)
    j.make(f"home{i}", [wall[i % 4], roof[i % 3], dark], homes, smooth=False)
n = 5200
x, d = rng.uniform(-1300, 1500, n), 46 + rng.gamma(1.6, 95, n)
y = shore(x) + d
dens = fbm(x / 210, y / 210, 21) + 0.55 - d / 900
keep = dens > rng.uniform(-0.3, 0.7, n)
x, y = x[keep], y[keep]
grid_yaw = 0.35 * np.sin(x / 260) + rng.choice([0, 1.57], len(x))
scatter(np.c_[x, y, height(x, y)], np.c_[0 * x, 0 * x, grid_yaw], rng.uniform(0.7, 1.15, len(x)), homes)
for _ in range(90):
    q = rng.integers(0, len(x))
    px, py = x[q] + rng.uniform(-14, 14), y[q] - 14
    box(px, px + 6, py, py + 3.4, height(px, py) - 0.5, height(px, py) + 1.4, blue)

# the road behind the beach
u = np.linspace(-1400, 1700, 700)
v = shore(u) + 40 + 3 * np.sin(u / 40)
q = np.stack([np.c_[u, v - 3.5, height(u, v) + 1.2], np.c_[u, v + 3.5, height(u, v) + 1.2]], 1).reshape(-1, 3)
mesh("road", q, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(u) - 1)], M("road", "#b9b2a5", 0.9).m)

# trees
trees = collection("trees")
tm = [leaf_mat(f"t{i}", [(0, a), (1, b)], 0.1, 0.8) for i, (a, b) in enumerate((("#2c4420", "#56702f"), ("#3b5226", "#748440"), ("#223a1f", "#3d5a2b")))]
for i in range(5):
    j = Joiner()
    for _ in range(170):
        dirv = rng.normal(0, 1, 3)
        dirv /= np.linalg.norm(dirv)
        vv, ff = blade(1.5, 1.3, 0.1, 0.2, 2)
        j.add(place(vv, rng.uniform(0, TAU), rng.uniform(-0.5, 1.2), rng.uniform(-1, 1), dirv * (2.3, 2.3, 2.0 if i < 3 else 4.5) + (0, 0, 2.5 if i < 3 else 4)), ff)
    j.make(f"tree{i}", [tm[i % 3]], trees, smooth=False)
n = 170000
x, d = rng.uniform(-1450, 1800, n), 32 + rng.gamma(1.6, 330, n)
y = shore(x) + d
keep = (fbm(x / 130, y / 130, 33) > rng.uniform(-1.9, 0.7, n)) & (y < 2300)
x, y = x[keep], y[keep]
scatter(np.c_[x, y, height(x, y) - 0.3], np.c_[0 * x, 0 * x, rng.uniform(0, 6, len(x))], rng.uniform(0.6, 1.7, len(x)), trees)

# boats
for _ in range(26):
    bx = rng.uniform(-600, 700)
    by = shore(bx) - rng.uniform(40, 330)
    a = rng.uniform(0, 3)
    v = np.array([(-4, -1.2, 0.9), (2.5, -1.3, 0.9), (5, 0, 1.2), (2.5, 1.3, 0.9), (-4, 1.2, 0.9)])
    v = v @ np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]) + (bx, by, 0)
    mesh("boat", v, [(0, 1, 2, 3, 4)], foam)

sky("#6f9fda", "#d8e6ee", 1.0)
sun(-55, 38, 4.4, "#ffe2b8")
# haze: a big soft emission would flatten it, so a thin volume
hz = bpy.data.materials.new("haze")
hz.use_nodes = True
nt = hz.node_tree
nt.nodes.clear()
vol = nt.nodes.new("ShaderNodeVolumeScatter")
vol.inputs["Color"].default_value = rgb("#cfe0f0")
vol.inputs["Density"].default_value = 0.00015
nt.links.new(vol.outputs[0], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Volume"])
box(-4000, 4000, -900, 5000, -5, 420, hz)
s.cycles.volume_bounces = 0
camera((-120, -820, 300), (30, 60, 20), 32, shift_y=0.0)
bpy.context.scene.camera.data.clip_end = 20000
render(o, "/tmp/coast.png")
