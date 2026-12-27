"""The world is a Brussels sprout: its leaves and veins laid out as a map of the globe.

blender -b -P sprout.py -- --out FOLDER writes sprout.png (colour) and sprout-relief.png (slope east, slope north, shade).
Blender is only used for its NumPy and to write the pictures."""
import math
import sys

import bpy
import numpy as np

W, H = 2048, 1024
out = sys.argv[sys.argv.index("--out") + 1]
r = np.random.default_rng(12)

lon, lat = np.meshgrid((np.arange(W) + 0.5) / W * 2 * math.pi - math.pi, math.pi / 2 - (np.arange(H) + 0.5) / H * math.pi)
D = np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1)

G = r.uniform(-1, 1, (64, 64, 64))


def noise(p):
    i = np.floor(p).astype(int)
    f = p - i
    f = f * f * (3 - 2 * f)
    v = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                v = v + w * G[(i[..., 0] + a) & 63, (i[..., 1] + b) & 63, (i[..., 2] + c) & 63]
    return v


def fbm(k, seed, octaves=4):
    v, amp = 0, 1
    for o in range(octaves):
        v, amp, k = v + amp * noise(D * k + seed * 9.1 + o * 3.7), amp / 2, k * 2.1
    return v


def cells(k, seed):
    """Distance to the border between cells: the finest veins."""
    p = D * k + 0.35 * np.stack([noise(D * k * 0.7 + s) for s in (1, 20, 40)], -1)
    i = np.floor(p)
    q = np.random.default_rng(seed).uniform(0, 1, (32, 32, 32, 3))
    one = np.full(p.shape[:2], 9.0)
    two = one.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                n = (i + (a, b, c)).astype(int)
                d = np.linalg.norm(n + q[n[..., 0] & 31, n[..., 1] & 31, n[..., 2] & 31] - p, axis=-1)
                two = np.where(d < one, one, np.minimum(two, d))
                one = np.minimum(one, d)
    return two - one


def line(d, w):
    return np.exp(-((d / w) ** 2))


height = np.zeros((H, W))
shade = np.ones((H, W))
vein = np.zeros((H, W))
rim = np.zeros((H, W))
tone = np.zeros((H, W))
wob, wob2 = fbm(2.2, 1), fbm(5, 2)

# Leaves from the outside in: each new one lies on those before it and puts them in its shade.
leaves = []
for i in range(30):
    z = 1 - 2 * (i + 0.5) / 30
    a = i * 2.39996
    c = np.array([math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z]) + r.normal(0, 0.12, 3)
    leaves.append((c / np.linalg.norm(c), r.uniform(0.62, 0.95)))
order = r.permutation(30)
for n, i in enumerate(order):
    c, size = leaves[i]
    up = np.array([0, 0, 1.0]) + r.normal(0, 0.35, 3)
    e = np.cross(up, c)
    e /= np.linalg.norm(e)
    s = np.cross(c, e)
    ang = np.arccos(np.clip(D @ c, -1, 1)) / size
    x, y = D @ e, D @ s
    k = np.hypot(x, y) + 1e-9
    v, u = x / k * ang + 0.05 * wob, y / k * ang + 0.05 * wob2
    # u runs from the stalk (-1) to the tip (1); the outline is broad and wavy.
    wide = 0.86 * np.sqrt(np.clip(1 - np.abs(u) ** 2.4, 0, 1)) * (1 + 0.05 * wob2)
    edge = np.minimum(wide - np.abs(v), 1 - np.abs(u))
    inside = np.clip(edge / 0.012, 0, 1)
    fall = np.clip(1 + edge / 0.16, 0, 1) * (edge < 0)
    shade *= 1 - 0.62 * fall**2
    mid = line(v + 0.03 * wob, 0.034 * (1.15 - 0.75 * (u + 1) / 2)) * np.clip((1 - u) * 4, 0, 1)
    w = (u - np.abs(v) * (0.95 - 0.35 * np.abs(v)) + 0.045 * wob) / 0.3 + (v > 0) * 0.5
    near = np.abs(w - np.round(w)) * 0.3
    side = line(near, 0.017 * (1.25 - np.abs(v) / (wide + 1e-3)) + 0.003) * np.clip((wide - np.abs(v)) * 5, 0, 1)
    w2 = (np.abs(v) + (u % 0.3) * 0.55 + 0.05 * wob2) / 0.13
    twig = line(np.abs(w2 - np.round(w2)) * 0.13, 0.007) * 0.55
    vv = np.clip(np.maximum(np.maximum(mid, side), twig), 0, 1)
    dome = 0.05 * np.clip(edge, 0, 1) ** 0.5 + 0.02 * line(edge, 0.05)
    h = n * 0.004 + dome + 0.02 * vv + 0.012 * wob2 * np.clip(1 - edge * 2, 0, 1)
    height = height * (1 - inside) + h * inside
    vein = vein * (1 - inside) + vv * inside
    rim = rim * (1 - inside) + line(edge, 0.05) * inside
    tone = tone * (1 - inside) + r.uniform(-1, 1) * inside
    shade = shade * (1 - inside) + inside

fine = line(cells(17, 3), 0.055) * 0.5 + line(cells(38, 4), 0.07) * 0.25
height += 0.0035 * fine + 0.002 * fbm(22, 5, 3)
pale = np.clip(vein + 0.55 * fine + 0.5 * rim, 0, 1)[..., None]
srgb = lambda h: np.array([int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)])  # noqa: E731
body = srgb("#2f5f33") + (srgb("#5d8a3c") - srgb("#2f5f33")) * np.clip(0.5 + 0.35 * tone + 0.3 * fbm(3, 7), 0, 1)[..., None]
colour = body * (1 - pale) + srgb("#c4d38c") * pale

east = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / (2 * 2 * math.pi / W * np.clip(np.cos(lat), 0.15, 1))
north = -(np.roll(height, -1, 0) - np.roll(height, 1, 0)) / (2 * math.pi / H)
relief = np.stack([0.5 + 0.5 * np.tanh(east * 1.1), 0.5 + 0.5 * np.tanh(north * 1.1), shade], -1)


def save(name, a):
    im = bpy.data.images.new(name, W, H, alpha=False)
    im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(np.concatenate([np.clip(a, 0, 1)[::-1], np.ones((H, W, 1))], -1).astype(np.float32).ravel())
    im.filepath_raw, im.file_format = f"{out}/{name}.png", "PNG"
    im.save()


save("sprout", colour)
save("sprout-relief", relief)
