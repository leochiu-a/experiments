"""Sunday lunch as a mountain range: blender -b -P plate.py -- --view NAME --out FILE [--scale .3] [--samples 32]

Peaks (cut out): mash, gravy, greens, pudding. Vessels: boat, boat-top, pod-top, wafer-top. steam --n 0..5 is one puff of it.
Photographs: photo-flag, photo-camp, photo-fork. herbs is the canopy. One unit is about 1 cm; z is up."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "vanitas" / "scripts" / "blender"))
import still  # noqa: E402
from still import M, TAU, Field, box, grey, group, kit, mesh, mix, obj, tube, turn  # noqa: E402

o = kit.args()
view = o["view"]
R = np.random.default_rng(7)


# ------------------------------------------------------------------ noise and ground
def noise2(x, y, seed):
    """Smooth value noise, about -1..1."""
    g = np.random.default_rng(seed).uniform(-1, 1, (256, 256))
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - xi, y - yi
    fx, fy = fx**3 * (fx * (fx * 6 - 15) + 10), fy**3 * (fy * (fy * 6 - 15) + 10)
    a = lambda i, j: g[(xi + i) & 255, (yi + j) & 255]  # noqa: E731
    return (a(0, 0) * (1 - fx) + a(1, 0) * fx) * (1 - fy) + (a(0, 1) * (1 - fx) + a(1, 1) * fx) * fy


def fbm(x, y, seed, octaves=5, gain=0.5):
    out, amp = 0, 1
    for i in range(octaves):
        out, amp, x, y = out + amp * noise2(x, y, seed + i), amp * gain, x * 2.03 + 11, y * 2.03 + 5
    return out


def blur(a, n):
    for _ in range(n):
        a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    return a


N = 1000
SPAN = 15.0


def heap(seed, tops, rake=0.55, steep=1.25):
    """A heap of mash with a few tops (x, y, height, radius), raked down its slopes with a fork."""
    X, Y = np.meshgrid(np.linspace(-SPAN, SPAN, N), np.linspace(-SPAN, SPAN, N), indexing="ij")
    wx, wy = X + 0.9 * fbm(X * 0.22, Y * 0.22, seed, 4), Y + 0.9 * fbm(X * 0.22, Y * 0.22, seed + 20, 4)
    H = np.zeros_like(X)
    for i, (x, y, h, r) in enumerate(tops):
        dx, dy = wx - x, wy - y
        d = np.hypot(dx, dy)
        a = np.arctan2(dy, dx) + 0.22 * fbm(X * 0.3, Y * 0.3, seed + 40 + i, 3) + 0.03 * d
        # Broad ribs first, then the marks of the tines between them.
        rib = np.abs(np.sin(a * 3.5 + i * 1.3 + 0.7 * noise2(a * 2, d * 0.2, seed + 50)))
        d2 = d * (1 + 0.24 * (rib - 0.55))
        q = np.clip(1 - d2 / r, 0, 1)
        body = h * q**steep
        tine = np.abs(((a * 11 + 0.5 * noise2(X * 0.4, Y * 0.4, seed + 60)) % 1) - 0.5) * 2
        body -= rake * np.clip(d * 0.42, 0, 1) * np.clip(q * 3, 0, 1) * tine**2.2
        k = 0.8
        H = np.log(np.exp(H / k) + np.exp(body / k)) * k - (k * math.log(2) if i == 0 else 0)
    lumps = fbm(X * 1.3, Y * 1.3, seed + 70, 4)
    H += 0.17 * lumps + 0.045 * fbm(X * 6, Y * 6, seed + 80, 3)
    return X, Y, H


def ground(X, Y, H, mat, **layers):
    i = np.arange(N * N).reshape(N, N)
    f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new("heap")
    me.vertices.add(N * N)
    me.vertices.foreach_set("co", np.stack([X, Y, H], -1).astype(np.float32).ravel())
    me.loops.add(len(f) * 4)
    me.loops.foreach_set("vertex_index", f.ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(len(f)) * 4)
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    for name, v in layers.items():
        me.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", v.astype(np.float32).ravel())
    me.update()
    me.materials.append(mat)
    ob = bpy.data.objects.new("heap", me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def runs(X, Y, H, at, drops, seed, spread=0.5, last=900):
    """How often a drop let go near `at` passed each place on its way down."""
    r = np.random.default_rng(seed)
    step = 2 * SPAN / (N - 1)
    S = blur(H, 12)
    gx, gy = np.gradient(S, step)
    p = np.array(at)[None] + r.normal(0, spread, (drops, 2))
    v = np.zeros_like(p)
    out = np.zeros_like(H)
    for _ in range(last):
        i = np.clip(((p + SPAN) / step).astype(int), 0, N - 1)
        out[i[:, 0], i[:, 1]] += 1
        g = np.stack([gx[i[:, 0], i[:, 1]], gy[i[:, 0], i[:, 1]]], -1)
        v = v * 0.86 - g * 0.14
        p = p + v / (np.linalg.norm(v, axis=1, keepdims=True) + 0.25) * step * 1.1
    return out


def height_at(H, x, y):
    i, j = (int((v + SPAN) / (2 * SPAN) * (N - 1)) for v in (x, y))
    return float(H[i, j])


# ------------------------------------------------------------------ materials
def mash(sauce=None, sauce_look=None):
    m = M("mash", rough=0.62, Subsurface_Weight=0.5, Subsurface_Scale=0.35, Coat_Weight=0.12, Coat_Roughness=0.4)
    m.b.inputs["Subsurface Radius"].default_value = (1.0, 0.62, 0.34)
    base = m.ramp(m.noise(0.8, 6, 0.65), [(0.3, "#ead9ae"), (0.5, "#f5ebd0"), (0.7, "#fbf5e4")])
    m.bump(m.noise(7, 6, 0.7), 0.3, 0.05)
    if not sauce:
        return m.color(base).m
    a = m.node("Attribute", attribute_name=sauce)
    edge = grey(m, a.outputs["Fac"], 0.25, 0.5)
    deep = m.ramp(a.outputs["Fac"], sauce_look)
    m.color(mix(m, edge, base, deep))
    ro = m.node("Mix", data_type="FLOAT")
    ro.inputs[2].default_value, ro.inputs[3].default_value = 0.62, 0.1
    m.link(edge, ro.inputs[0]).link(ro.outputs[0], m.b.inputs["Roughness"])
    return m.m


def flag(at, colour="#c8412b", s=1.0, lean=0.12, yaw=0.0):
    """A cocktail stick with a paper flag."""
    x, y, z = at
    wood = kit.wood("stick", "#c79a5e", "#ecd2a0", 2, 0.6)
    tip = np.array([x + lean * s, y, z + 2.5 * s])
    tube([np.array([x, y, z - 0.6]), tip], 0.045 * s, wood, 10)
    u, v = np.meshgrid(np.linspace(0, 1, 30), np.linspace(0, 1, 14), indexing="ij")
    X = u * 1.5 * s
    Z = tip[2] - 0.05 * s - v * 0.85 * s * (1 - 0.45 * u) - 0.2 * s * u
    Yy = 0.16 * s * np.sin(u * 6) * u
    P = np.c_[(tip[0] + X * math.cos(yaw) - Yy * math.sin(yaw)).ravel(), (y + X * math.sin(yaw) + Yy * math.cos(yaw)).ravel(), Z.ravel()]
    f = [(i * 14 + j, i * 14 + j + 1, (i + 1) * 14 + j + 1, (i + 1) * 14 + j) for i in range(29) for j in range(13)]
    ob = mesh("flag", P, f, M("paper" + colour, colour, 0.8).m, smooth=True)
    ob.modifiers.new("t", "SOLIDIFY").thickness = 0.02


def tent(at, yaw=0.0, s=1.0, colour="#f6f1e6", stripe="#7a9fc4"):
    """A paper napkin folded once over a match."""
    n, k = 40, 60
    m = M("napkin" + stripe, colour, 0.9)
    w = m.node("TexWave", wave_type="BANDS", bands_direction="X")
    w.inputs["Scale"].default_value = 0.55 / s
    m.link(obj(m), w.inputs["Vector"])
    m.color(m.ramp(w.outputs[0], [(0.82, colour), (0.86, stripe)]))
    m.bump(m.noise(30, 3), 0.15, 0.01)
    u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, k), indexing="ij")
    X = u * 1.35 * s
    Yy = np.sign(v) * np.abs(v) ** 1.1 * 1.0 * s * (1 + 0.05 * np.sin(u * 5))
    Z = (1.35 * (1 - np.abs(v)) ** 0.94 + 0.05 * np.sin(u * 7 + v * 4) * np.abs(v)) * s - 0.05 * s * (1 - u * u)
    f = [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(n - 1) for j in range(k - 1)]
    ob = mesh("tent", np.c_[X.ravel(), Yy.ravel(), Z.ravel()], f, m.m, smooth=True)
    ob.modifiers.new("t", "SOLIDIFY").thickness = 0.03
    ob.location, ob.rotation_euler = at, (0, 0, yaw)
    return ob


# ------------------------------------------------------------------ the four peaks
def peak_mash():
    X, Y, H = heap(3, [(0, 0, 15.0, 11.0), (4.4, 1.6, 9.4, 8.6), (-4.6, 2.2, 7.6, 8.0), (1.8, -4.6, 5.0, 7.0), (-2.6, -4.0, 4.4, 6.5)], 0.42, 1.12)
    top = np.unravel_index(H.argmax(), H.shape)
    x, y, z = X[top], Y[top], H[top]
    H -= 0.9 * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / 0.9)
    z = height_at(H, x, y)
    r = runs(X, Y, H, (x, y - 0.35), 340, 5, 0.42, 700)
    melt = np.clip(blur(r, 9) * 1.5, 0, 1)
    look = [(0.3, "#f2cf62"), (0.8, "#eeb72c")]
    ground(X, Y, H + 0.1 * melt, mash("melt", look), melt=melt)
    b = M("butter", "#f3cd55", 0.32, Subsurface_Weight=0.6, Subsurface_Scale=0.4, Coat_Weight=0.4)
    b.b.inputs["Subsurface Radius"].default_value = (1, 0.6, 0.15)
    pat = box(-0.95, 0.95, -0.75, 0.75, -0.28, 0.32, b.m, 0.16)
    pat.location, pat.rotation_euler = (x, y - 0.1, z + 0.12), (0.24, -0.16, 0.5)
    return (x, y, z), H


def peak_gravy():
    X, Y, H = heap(21, [(0, 0, 14.6, 11.5), (-5.0, 1.4, 9.4, 8.5), (5.2, 2.4, 7.6, 8.0), (-1.5, -5.0, 4.4, 6.5)], 0.45, 1.05)
    top = np.unravel_index(H.argmax(), H.shape)
    x, y = X[top], Y[top]
    # The top is cut off level; that is where the gravy stands.
    level = float(H[top]) - 3.1
    pool = (H > level) & (np.hypot(X - x, Y - y) < 4)
    H = np.where(pool, level, H)
    edge = blur(pool.astype(float), 10)
    soft = np.clip(edge * 4, 0, 1)
    H = np.where(pool, H, H * (1 - soft) + blur(H, 12) * soft + 0.35 * np.exp(-(((edge - 0.42) / 0.16) ** 2)))
    r = sum(runs(X, Y, H, (x + 2.3 * math.cos(a), y + 2.3 * math.sin(a)), 420, 9 + k, 0.35, 1300) for k, a in enumerate((-2.6, -1.9, -1.35, -0.6, 0.2, 2.7)))
    sauce = np.maximum(np.clip(blur(r, 14) * 1.1, 0, 1), blur(pool.astype(float), 6))
    look = [(0.3, "#8a4a1c"), (0.6, "#4a1f0a"), (1.0, "#2c0f05")]
    ground(X, Y, H + 0.22 * sauce, mash("sauce", look), sauce=sauce)
    return (x, y, level), H


def pea_material():
    m = M("pea", rough=0.3, Subsurface_Weight=0.35, Subsurface_Scale=0.2, Coat_Weight=0.35)
    m.color(m.ramp(m.node("ObjectInfo").outputs["Random"], [(0, "#3f7a1e"), (0.5, "#6ea32f"), (1, "#9cc04a")]))
    m.bump(m.noise(3.2, 3, 0.6, obj(m)), 0.35, 0.05)
    return m.m


def stock(name):
    c = bpy.data.collections.new(name)
    bpy.data.collections["stash"].children.link(c)
    return c


def put_in(c, *things):
    for t in things:
        for k in list(t.users_collection):
            k.objects.unlink(t)
        c.objects.link(t)


def floret(seed, s=1.0):
    """A broccoli tree: stalks and a crown of small green beads."""
    r = np.random.default_rng(seed)
    f = Field((-1.9, -1.9, -2.2), (1.9, 1.9, 1.9), 0.075)
    f.add(f.rod((0, 0, -2.0), (0, 0, 0.1), 0.42, 0.5))
    beads = []
    for i in range(17):
        a, q = i * 2.4, math.sqrt((i + 0.4) / 17)
        tip = np.array([math.cos(a) * q * 1.15, math.sin(a) * q * 1.15, 0.95 - 0.85 * q * q + r.normal(0, 0.06)])
        f.add(f.rod((0, 0, -0.5), tip, 0.2, 0.15), 0.15)
        d = r.normal(0, 1, (150, 3))
        d[:, 2] = np.abs(d[:, 2]) * 0.9 - 0.15
        beads.append(tip + d / np.linalg.norm(d, axis=1)[:, None] * r.uniform(0.4, 0.5))
    stalk = M("stalk", "#a9c270", 0.5, Subsurface_Weight=0.3, Subsurface_Scale=0.2)
    body = f.mesh("stalk", stalk.m)
    head = M("bud", rough=0.75)
    head.color(head.ramp(head.noise(1.6, 5, 0.6, obj(head)), [(0.3, "#1c4015"), (0.55, "#33691f"), (0.8, "#5e8f35")]))
    P = np.concatenate(beads)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1)
    ico = bpy.context.object
    v0 = np.array([v.co for v in ico.data.vertices])
    f0 = np.array([p.vertices for p in ico.data.polygons])
    bpy.data.objects.remove(ico)
    k = r.uniform(0.075, 0.125, len(P))
    V = (P[:, None] + v0[None] * k[:, None, None]).reshape(-1, 3)
    F = (f0[None] + np.arange(len(P))[:, None, None] * len(v0)).reshape(-1, 3)
    crown = mesh("crown", V, F.tolist(), head.m, smooth=True)
    return [body, crown]


def peak_greens():
    X, Y, H = heap(33, [(0, 0, 13.6, 11), (4.8, 1.0, 8.2, 8), (-4.6, 2.0, 6.6, 8)], 0.0, 1.0)
    peas = stock("peas")
    m = pea_material()
    for k in range(3):
        put_in(peas, still.ball((0, 0, 0), 0.46, m, 0.96, 0.03, k, n=24))
    pts = []
    grid = {}
    for _ in range(170000):
        x, y = R.uniform(-13.5, 13.5, 2)
        z = height_at(H, x, y) + R.uniform(-0.35, 0.12)
        c = (int(x // 0.8), int(y // 0.8), int(z // 0.8))
        near = [q for a in (-1, 0, 1) for b in (-1, 0, 1) for e in (-1, 0, 1) for q in grid.get((c[0] + a, c[1] + b, c[2] + e), ())]
        if all((x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2 > 0.5 for q in near):
            grid.setdefault(c, []).append((x, y, z))
            pts.append((x, y, z))
    pts = np.array(pts)
    kit.scatter(pts, R.uniform(0, TAU, (len(pts), 3)), R.uniform(0.86, 1.1, len(pts)), peas)
    ground(X, Y, H - 0.35, M("under", "#26400f", 0.9).m)
    kinds = []
    for k in range(3):
        c = stock(f"floret{k}")
        put_in(c, *floret(k + 1))
        kinds.append(c)
    for i, (x, y, s) in enumerate([(-5.4, -4.4, 1.0), (-3.7, -6.0, 1.2), (-6.6, -2.6, 0.85), (4.2, -5.6, 1.15), (5.9, -4.0, 0.95), (2.6, -7.0, 1.0), (7.4, -2.2, 0.8), (-2.4, -3.6, 0.62), (2.7, -3.4, 0.6), (-5.0, 0.6, 0.6), (5.6, -0.6, 0.6)]):
        e = bpy.data.objects.new("tree", None)
        e.instance_type, e.instance_collection = "COLLECTION", kinds[i % 3]
        e.location = (x, y, height_at(H, x, y) + 1.5 * s)
        e.rotation_euler, e.scale = (R.normal(0, 0.12), R.normal(0, 0.12), i * 1.9), (s, s, s)
        bpy.context.scene.collection.objects.link(e)
    top = np.unravel_index(H.argmax(), H.shape)
    return (float(X[top]), float(Y[top]), float(H[top]) + 0.4), H


def peak_pudding():
    """Whipped cream from a star nozzle on a hill of sponge, a cherry on top, caramel over it."""
    X, Y, H = heap(45, [(0, 0, 4.6, 12), (5.2, 1.5, 3.9, 7), (-5.4, 2.0, 3.6, 7)], 0.0, 0.8)
    H += 0.25 * fbm(X * 0.9, Y * 0.9, 90, 5)
    sp = M("sponge", rough=0.9)
    sp.color(sp.ramp(sp.noise(1.2, 8, 0.7), [(0.3, "#6b3c1c"), (0.5, "#a87340"), (0.72, "#dcb57c")]))
    sp.bump(sp.noise(5, 8, 0.75), 0.9, 0.16)
    ground(X, Y, H, sp.m)
    cream = M("cream", rough=0.45, Subsurface_Weight=0.5, Subsurface_Scale=0.4, Coat_Weight=0.15)
    cream.b.inputs["Subsurface Radius"].default_value = (1, 0.75, 0.55)
    cream.color(cream.ramp(cream.noise(0.6, 4), [(0.3, "#f6e8d8"), (0.7, "#fffaf2")]))
    cream.bump(cream.noise(4, 5, 0.6), 0.12, 0.05)

    def swirl(cx, cy, z0, wide, high, turns, seed):
        n, k, tips = int(turns * 130), 126, 7
        t = np.linspace(0, 1, n)
        a = t * turns * TAU + seed
        rad = wide * (1 - t) ** 0.85
        fat = wide * 0.46 * (1 - t * 0.8) * np.clip((1 - t) * 16, 0.05, 1) ** 0.7
        C = np.c_[cx + rad * np.cos(a), cy + rad * np.sin(a), z0 + high * t**0.92]
        T = np.gradient(C, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        side = np.cross(T, (0, 0, 1.0))
        side /= np.linalg.norm(side, axis=1)[:, None] + 1e-9
        up = np.cross(side, T)
        q = np.linspace(0, TAU, k, endpoint=False)
        star = 1 - 0.4 * np.abs(np.sin(q * tips / 2)) ** 0.7
        tw = t[:, None] * turns * 2.2 + q[None]
        off = (np.cos(tw) * star * fat[:, None])[..., None] * side[:, None] + (np.sin(tw) * star * fat[:, None])[..., None] * up[:, None]
        V = (C[:, None] + off).reshape(-1, 3)
        F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]
        ob = mesh("swirl", V, F, cream.m, smooth=True)
        d = ob.modifiers.new("s", "SUBSURF")
        d.levels = d.render_levels = 1
        return C[-1]

    tip = swirl(0, 0, 3.6, 4.7, 9.6, 4.4, 0.4)
    swirl(6.4, 0.8, 3.1, 2.7, 5.4, 3.4, 2.0)
    swirl(-6.3, 1.2, 2.9, 2.4, 4.4, 3.3, 3.6)
    red = still.skin("cherry", [(0.3, "#5e0710"), (0.6, "#a5101c"), (0.85, "#cc2a2a")], 1.0, 0.12, 0.2, None, 0.7, 0.0)
    a = np.linspace(0, math.pi, 40)
    c = turn([(max(1e-4, math.sin(q)) * 1.0 * (1 - 0.0 * q), -math.cos(q) * 0.95 - 0.32 * math.exp(-((math.pi - q) / 0.35) ** 2)) for q in a], red, sub=False)
    st = tube([(0, 0, 0.5), (0.1, 0, 1.1), (0.4, 0, 1.9), (1.0, 0, 2.6)], 0.05, M("stem", "#3c4a17", 0.5).m, 10)
    group([c, st], (tip[0], tip[1], tip[2] + 0.55), (0.15, 0.2, 0.5))
    return (float(tip[0]), float(tip[1]), float(tip[2]) + 1.2), H


PEAKS = {"mash": peak_mash, "gravy": peak_gravy, "greens": peak_greens, "pudding": peak_pudding}


def daylight(power=1.0, warm="#fff1dc", cool="#cfdcf0", fill=0.5):
    kit.sky(cool, "#ffffff", fill, "#cdbfae")
    kit.sun(-62, 34, 4.6 * power, warm, 5)
    kit.sun(75, 50, 0.7 * power, cool, 20)


# ------------------------------------------------------------------ the vessels
def porcelain():
    m = M("china", "#f4f1ea", 0.14, Coat_Weight=0.8, Coat_Roughness=0.04, Subsurface_Weight=0.12, Subsurface_Scale=0.2)
    p = m.node("SeparateXYZ")
    m.link(obj(m), p.inputs[0])
    z = p.outputs[2]
    band = m.ramp(z, [(0.0, "#f4f1ea"), (0.735, "#f4f1ea"), (0.75, "#2f5c99"), (0.83, "#2f5c99"), (0.845, "#f4f1ea")])
    r = m.node("MapRange")
    r.inputs[2].default_value = 2.2
    r.inputs[1].default_value = 0.0
    m.link(z, r.inputs[0])
    m.link(r.outputs[0], band.node.inputs[0])
    return m.color(band).m


def gravy_boat():
    """Bow (the lip) towards -x."""
    n, k = 60, 200
    t, a = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, TAU, k, endpoint=False), indexing="ij")
    c, q = np.cos(a), np.sin(a)
    lip = np.exp(-(((a - math.pi) / 0.27) ** 2)) * t**1.6
    swell = 0.52 + 0.48 * np.sin(t * 1.75) ** 0.8
    X = 2.9 * swell * c - 2.0 * lip - 0.25 * t
    Y = 1.62 * swell * np.sign(q) * np.abs(q) ** 0.92
    Z = 0.35 + 1.85 * t + (0.75 * lip + 0.28 * np.clip(c, 0, 1) ** 2) * t**2
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]
    china = porcelain()
    body = mesh("boat", np.c_[X.ravel(), Y.ravel(), Z.ravel()], f + [tuple(range(k))[::-1]], china, smooth=True)
    th = body.modifiers.new("t", "SOLIDIFY")
    th.thickness, th.offset = 0.16, -1
    bv = body.modifiers.new("b", "BEVEL")
    bv.width, bv.segments, bv.limit_method = 0.06, 3, "ANGLE"
    foot = turn([(0.0, 0.0), (0.9, 0.0), (0.98, 0.08), (0.8, 0.26), (0.72, 0.42), (0.0, 0.42)], china)
    foot.scale = (1.75, 0.98, 1)
    still.loop([(2.35, 0, 1.0), (3.0, 0, 0.98), (3.75, 0, 1.75), (3.7, 0, 2.75), (3.05, 0, 3.1), (2.45, 0, 2.4)], 0.17, china)
    g = M("gravy", "#3a1606", 0.08, Coat_Weight=0.6, Subsurface_Weight=0.15, Subsurface_Scale=0.2)
    g.bump(g.noise(1.4, 3), 0.12, 0.08)
    i = int(0.74 * n)
    V = np.c_[X[i] * 0.965, Y[i] * 0.95, np.full(k, Z[i].min())]
    mesh("gravy", V, [tuple(range(k))], g.m)
    flag((0.5, 0, 1.7), s=0.95, lean=0.0, yaw=0.0)


def pod():
    """A pea pod with its crew of peas, and two matches for oars. Bow towards -x."""
    t, a = np.meshgrid(np.linspace(-1, 1, 160), np.linspace(-0.93 * math.pi, -0.07 * math.pi, 40), indexing="ij")
    w = 1.05 * np.sqrt(np.clip(1 - np.abs(t) ** 2.6, 0, 1)) + 0.02
    X, Y, Z = t * 5.0, np.cos(a) * w * 1.05, np.sin(a) * w * 0.9 + 0.55 * t**4 + 1
    Y = Y + 0.25 * np.sin(t * 2)
    m = M("pod", rough=0.4, Subsurface_Weight=0.35, Subsurface_Scale=0.2, Coat_Weight=0.2)
    m.color(m.ramp(m.noise(1.1, 6, 0.6), [(0.3, "#4c7d22"), (0.6, "#7fae3c"), (0.8, "#a9c95e")]))
    m.bump(m.noise(9, 5, 0.6), 0.2, 0.03)
    f = [(i * 40 + j, i * 40 + j + 1, (i + 1) * 40 + j + 1, (i + 1) * 40 + j) for i in range(159) for j in range(39)]
    o1 = mesh("pod", np.c_[X.ravel(), Y.ravel(), Z.ravel()], f, m.m, smooth=True)
    o1.modifiers.new("t", "SOLIDIFY").thickness = 0.09
    pm = pea_material()
    for i, x in enumerate(np.linspace(-3.4, 3.4, 8)):
        s = 0.78 * (1 - 0.35 * (abs(x) / 3.6) ** 3)
        still.ball((x, 0.25 * math.sin(x / 5 * 2), 0.95), s, pm, 0.96, 0.02, i, n=30)
    tube([(5.0, 0.23, 1.5), (5.5, 0.4, 1.7), (6.0, 0.3, 1.6)], [0.16, 0.1, 0.13], m.m, 12)
    for y0, y1 in ((0.6, 3.1), (-0.4, -2.9)):
        wood = kit.wood("match", "#c79a5e", "#ecd2a0", 1, 0.6)
        tube([(0.4, y0, 1.6), (1.4, y1, 0.6)], 0.11, wood, 8)
        still.ball((1.44, y1 * 1.04, 0.57), 0.24, M("head", "#a32218", 0.6).m, 1.3, n=20)


def wafer():
    """A shortbread raft with three cherries for a crew."""
    b = M("biscuit", rough=0.85)
    b.color(b.ramp(b.noise(1.5, 8, 0.7), [(0.3, "#c08a43"), (0.6, "#e0b46c"), (0.8, "#f0d196")]))
    b.bump(b.noise(12, 6, 0.7), 0.5, 0.04)
    slab = box(-4.6, 4.6, -1.7, 1.7, 0, 1.1, b.m, 0.22)
    slab.modifiers[0].segments = 5
    hole = M("hole", "#7a4c1c", 1.0).m
    for x in np.linspace(-3.8, 3.8, 7):
        for y in (-1.05, 0, 1.05):
            turn([(0.0, 1.075), (0.13, 1.08), (0.17, 1.125), (0.2, 1.1)], hole, (x, y, 0.0), n=24, sub=False)
    sugar = M("sugar", "#ffffff", 0.2, Transmission_Weight=0.3).m
    for x, y in R.uniform((-4.4, -1.5), (4.4, 1.5), (260, 2)):
        s = R.uniform(0.02, 0.05)
        g = box(-s, s, -s, s, -s, s, sugar)
        g.location, g.rotation_euler = (x, y, 1.11), R.uniform(0, 3, 3)
    red = still.skin("cherry", [(0.3, "#5e0710"), (0.6, "#a5101c"), (0.85, "#cc2a2a")], 1.0, 0.12, 0.2, None, 0.7, 0.0)
    for x, y, q in ((-2.2, 0.3, 0.3), (0.2, -0.35, 2.2), (2.4, 0.35, 4.0)):
        still.ball((x, y, 1.9), 0.86, red, 0.94, 0.02, int(q * 3), n=30)
        tube([(x, y, 2.6), (x + 0.5 * math.cos(q), y + 0.5 * math.sin(q), 3.3), (x + 1.5 * math.cos(q), y + 1.5 * math.sin(q), 3.7)], 0.055, M("stem", "#4c5a1c", 0.5).m, 8)


# ------------------------------------------------------------------ pictures
def steam(n):
    s, _ = kit.reset(512, 512, 80, True, 0.9)
    m = bpy.data.materials.new("steam")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    link = nt.links.new

    def math_node(op, a, b=None):
        q = nt.nodes.new("ShaderNodeMath")
        q.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            elif v is not None:
                link(v, q.inputs[i])
        return q.outputs[0]

    geo = nt.nodes.new("ShaderNodeNewGeometry")

    def noise(scale, detail, seed, rough):
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Location"].default_value = (seed * 7.3, seed * 3.1, seed * 5.7)
        link(geo.outputs["Position"], mp.inputs[0])
        t = nt.nodes.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value, t.inputs["Detail"].default_value, t.inputs["Roughness"].default_value = scale, detail, rough
        t.inputs["Distortion"].default_value = 0.35
        link(mp.outputs[0], t.inputs["Vector"])
        return t.outputs[0]

    ln = nt.nodes.new("ShaderNodeVectorMath")
    ln.operation = "LENGTH"
    link(geo.outputs["Position"], ln.inputs[0])
    d = ln.outputs["Value"]
    body = math_node("ADD", math_node("MULTIPLY", noise(0.42, 2, n, 0.5), 1.5), math_node("MULTIPLY", noise(1.15, 8, n + 10, 0.62), 1.25))
    body = math_node("SUBTRACT", body, math_node("MULTIPLY", math_node("POWER", math_node("DIVIDE", d, 3.9), 2.0), 0.95))
    dens = math_node("MULTIPLY", math_node("MAXIMUM", math_node("SUBTRACT", body, 0.92), 0.0), 7.0)
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (1, 1, 1, 1)
    vol.inputs["Anisotropy"].default_value = 0.3
    link(dens, vol.inputs["Density"])
    link(vol.outputs[0], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Volume"])
    box(-4, 4, -4, 4, -4, 4, m)
    s.cycles.volume_bounces = 5
    s.view_settings.view_transform = "Standard"
    s.view_settings.look = "None"
    s.view_settings.exposure = 0
    kit.sky("#dfe6ee", "#ffffff", 0.62, "#b9b4ae")
    kit.sun(-40, 58, 2.6, "#fff6ea", 6)
    kit.camera((0, -60, 0), (0, 0, 0), 36 * 60 / 8.4)


def herbs():
    """Lying under the parsley, late in the afternoon."""
    s = still.studio((2000, 1250), 90, 0.35)
    s.render.film_transparent = False
    w = s.world.node_tree
    kit.sky("#1c3d35", "#e8dc9c", 1.0, "#4a5a3a")
    del w
    m = kit.leaf_mat("herb", [(0, "#3d6a1e"), (0.5, "#6f9a2f"), (1, "#b9bf4a")], 0.75, 0.5)
    j = [kit.Joiner() for _ in range(30)]
    r = np.random.default_rng(4)
    for i in range(560):
        a = r.uniform(0, TAU)
        side = r.random()
        x = r.uniform(-13, 13) if side < 0.62 else r.uniform(5.0, 13)
        z = 8.4 - abs(r.normal(0, 2.1)) if side < 0.62 else r.uniform(0.5, 8)
        y = r.uniform(-7.5, 5)
        k = r.uniform(0.9, 1.7)
        for b in (-0.8, 0, 0.8):  # three lobes, like flat parsley
            for q in (-0.35, 0, 0.35):
                v, f = kit.blade(k * (1.0 if q == 0 else 0.72), k * 0.34, 0.1, 0.25, 8)
                j[i % 30].add(kit.place(v, a + b + q, -0.35 + 0.2 * math.sin(i), 0.3 * math.sin(i * 3), (x, y, z)), f)
    for q in j:
        q.make("leaves", [m])
    st = M("stems", "#6f8f3a", 0.5, Subsurface_Weight=0.3).m
    for i in range(26):
        x, y, z = r.uniform(-12, 12), r.uniform(-4, 5), r.uniform(5, 8)
        tube([(x, y, z + 3), (x + r.normal(0, 0.5), y, z), (x + r.normal(0, 1.5), y, z - r.uniform(1, 3))], 0.09, st, 8)
    back = M("glow", "#000000", 1.0)
    g = back.node("NewGeometry")
    sep = back.node("SeparateXYZ")
    back.link(g.outputs["Position"], sep.inputs[0])
    n = back.noise(0.09, 2)
    add, mul = back.node("Math", operation="ADD"), back.node("Math", operation="MULTIPLY")
    mul.inputs[1].default_value = 0.028
    back.link(sep.outputs[0], mul.inputs[0]).link(mul.outputs[0], add.inputs[0]).link(n, add.inputs[1])
    back.link(back.ramp(add.outputs[0], [(0.25, "#0f2a26"), (0.5, "#2d5a4c"), (0.72, "#8f9a62"), (0.95, "#e6d59a")]), back.b.inputs["Emission Color"])
    back.b.inputs["Emission Strength"].default_value = 1.0
    box(-40, 40, 26, 26.2, -20, 30, back.m)
    kit.sun(28, 38, 9.0, "#ffeab0", 3)
    kit.camera((0, -20, 1.2), (0, 0, 4.2), 40, focus=9, fstop=0.035)


def shot(name):
    if name in PEAKS:
        kit.reset(1900, 1300, 110, True, 0.25)
        daylight()
        PEAKS[name]()
        kit.camera((0, -69, 15), (0, 0, 6.4), 78)
    elif name in ("boat", "boat-top", "pod-top", "wafer-top"):
        kit.reset(1600, 800 if name != "boat" else 1060, 110, True, 0.1)
        daylight(0.9)
        {"boat": gravy_boat, "boat-top": gravy_boat, "pod-top": pod, "wafer-top": wafer}[name]()
        if name == "boat":
            kit.camera((-14, -30, 13), (0.0, 0, 1.75), 108)
        else:
            x, wide = {"boat-top": (-0.55, 9.8), "pod-top": (0.4, 13.6), "wafer-top": (0, 11.4)}[name]
            kit.camera((x, -0.01, 60), (x, 0, 0), 36 * 60 / wide)
    elif name == "steam":
        steam(int(o.get("n", 0)))
    elif name == "herbs":
        herbs()
    elif name.startswith("photo"):
        s, _ = kit.reset(1000, 1240, 110, False, 0.1)
        kit.sky("#3f7fc4", "#f7ecd9", 0.9, "#efe2cd")
        kit.sun(-62, 30, 4.0, "#ffe9c6", 3)
        if name == "photo-flag":
            (x, y, z), H = peak_mash()
            flag((x + 0.25, y, z + 0.1), "#c8412b", 1.0)
            kit.camera((x - 5, y - 21, z + 1.0), (x + 0.3, y, z - 0.6), 62, focus=21.5, fstop=0.35)
        elif name == "photo-camp":
            (x, y, z), H = peak_greens()
            for tx, ty, yaw, st in ((-1.4, -4.6, 0.5, "#7a9fc4"), (1.3, -5.3, -0.4, "#c8412b")):
                tent((tx, ty, height_at(H, tx, ty) + 0.55), yaw, 1.15, stripe=st)
            flag((0.1, -4.3, height_at(H, 0.1, -4.3) + 0.4), "#efb52c", 1.0)
            kit.camera((-2, -25, 9.5), (0, -4.0, height_at(H, 0, -4.6) + 1.4), 60, focus=20, fstop=0.35)
        else:
            (x, y, z), H = peak_pudding()
            flag((x - 4.1, y - 2.2, z - 6.6), "#2f5c99", 1.1, 0.2)
            kit.camera((x - 3, y - 24, z + 0.4), (x - 0.4, y, z - 2.1), 58, focus=23.5, fstop=0.35)
    kit.render(o, "/tmp/plate.png")


shot(view)
