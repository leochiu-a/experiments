"""Paint for shells and helmets: a function of (u, v) that returns colours, baked to an image.

On a shell u counts turns from the tip and v goes round the tube (0 = the rim furthest out, 0.5 = the inner side).
On a helmet u goes round the head (0.5 = the front) and v from the neck (0) to the crown (1)."""
import bpy
import numpy as np

TAU = 2 * np.pi


def hexa(h):
    return np.array([int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)])


PINK, CREAM, MOSS, INK, GOLD = map(hexa, ("#ff6db4", "#f6f0de", "#14463a", "#101a17", "#e8b23a"))


def step(edge, x, soft=0.012):
    return np.clip((x - edge) / soft + 0.5, 0, 1)[..., None]


def lay(under, over, mask):
    return under * (1 - mask) + over * mask


def wave(x, soft=0.03):
    """1 on the first half of every unit, 0 on the second."""
    f = x % 1
    return np.clip(np.minimum(f, 0.5 - f) / soft + 0.5, 0, 1)[..., None]


def cells(a, b, seed=3):
    """A random number per cell and the distance to its middle."""
    i, j = np.floor(a), np.floor(b)
    r = np.sin(i * 127.1 + j * 311.7 + seed) * 43758.5453
    r = r - np.floor(r)
    return r, np.hypot(a - i - 0.5, b - j - 0.5), i, j


def flat(c, like):
    return np.broadcast_to(c, like.shape + (3,)).astype(float)


# `n` is the number of repeats per turn, so the same paint fits a shell (many turns) and a helmet (one).
def works(u, v, n=10):
    """The season's colours: pink, with cream ribbons that lean along the turn, and a moss keel."""
    c = flat(PINK, u)
    lean = u * n * 0.5 + np.sin(v * TAU) * 0.55
    c = lay(c, CREAM, wave(lean))
    c = lay(c, MOSS, wave(lean + 0.17) * wave(lean * 1 - 0.13))
    band = np.abs((v + 0.5) % 1 - 0.5)
    c = lay(c, MOSS, 1 - step(0.075, band))
    return lay(c, GOLD, (1 - step(0.018, band)))


def bare(u, v, n=10):
    a, b = hexa("#6d4425"), hexa("#d9ab6c")
    t = np.clip(0.5 + 1.1 * np.cos(v * TAU * 5 + 0.4), 0, 1)
    t = np.clip(t * (0.8 + 0.2 * np.sin(u * 150 + np.sin(v * 9) * 1.5)) * (0.9 + 0.1 * np.sin(u * 611)), 0, 1)
    return a + (b - a) * t[..., None]


def gingham(u, v, n=10):
    red, white = hexa("#c01f1a"), hexa("#fbf6ea")
    a, b = wave(u * n * 0.8, 0.02), wave(v * 10, 0.02)
    return white + (red - white) * (a * 0.5 + b * 0.5)


def wasp(u, v, n=10):
    lean = u * n * 0.55 + np.abs((v + 0.5) % 1 - 0.5) * 1.6
    return lay(flat(hexa("#ffc21a"), u), INK, wave(lean, 0.02))


def bathroom(u, v, n=10):
    a, b = u * n * 1.7, v * 18
    r, _, _, _ = cells(a, b)
    tiles = np.array([hexa(x) for x in ("#8fd9c4", "#6cc4b0", "#c8efe2", "#f7f5ea", "#3f9f92")])
    c = tiles[np.minimum((r * 5).astype(int), 4)]
    gap = np.minimum(np.minimum(a % 1, 1 - a % 1), np.minimum(b % 1, 1 - b % 1))
    return lay(hexa("#eef0e6"), c, step(0.05, gap, 0.02))


def beach(u, v, n=10):
    stripes = [hexa(x) for x in ("#ff8a5c", "#fff3e0", "#2f7fc1", "#fff3e0", "#ffd166", "#fff3e0")]
    k = np.floor(v * 12).astype(int) % 6
    return np.array(stripes)[k]


def rain(u, v, n=10):
    c = flat(hexa("#16255e"), u)
    a = v * 22
    i = np.floor(a)
    s = np.abs(np.sin(i * 91.7) * 437.5) % 1
    y = (u * n * 0.35 + s * 7) % 1
    drop = (1 - step(0.16, np.abs(a - i - 0.5), 0.05)) * step(0.35, y, 0.02) * (1 - step(0.8, y, 0.02))
    return lay(c, lay(flat(hexa("#7fc6ff"), u), hexa("#ffffff"), step(0.62, s, 0.01)), drop)


def wallpaper(u, v, n=10):
    c = flat(hexa("#e9e0c6"), u)
    a, b = u * n * 0.62, v * 7
    b = b + (np.floor(a) % 2) * 0.5
    r, d, i, j = cells(a, b)
    ang = np.arctan2(b - j - 0.5, a - i - 0.5)
    petal = 0.27 + 0.09 * np.cos(ang * 5 + r * 6)
    leaf = 0.4 + 0.07 * np.cos(ang * 2 + r * 9)
    c = lay(c, hexa("#6f8a4e"), (1 - step(leaf, d, 0.04)) * step(0.35, np.abs(np.cos(ang + r * 4)), 0.05))
    col = np.array([hexa("#c94f4f"), hexa("#dd8a3c"), hexa("#7a4a8c")])[np.minimum((r * 3).astype(int), 2)]
    c = lay(c, col, 1 - step(petal, d, 0.04))
    return lay(c, hexa("#f7e27a"), 1 - step(0.09, d, 0.04))


def flagged(u, v, n=10):
    a, b = np.floor(u * n * 1.2), np.floor(v * 12)
    c = np.where(((a + b) % 2)[..., None] > 0, hexa("#f5f3ea"), INK)
    band = np.abs((v + 0.5) % 1 - 0.5)
    return lay(c, hexa("#e23b2e"), 1 - step(0.07, band))


def cabbage(u, v, n=10):
    base = lay(flat(hexa("#7fae4b"), u), hexa("#c9dd94"), np.clip(np.abs(np.sin(v * TAU * 2.5)) ** 8, 0, 1)[..., None])
    vein = np.abs(np.sin(u * n * 1.3 * np.pi + np.abs(np.sin(v * TAU * 2.5)) * 2.6))
    return lay(base, hexa("#eef3cf"), 1 - step(0.09, vein, 0.08))


def liquorice(u, v, n=10):
    k = np.floor(v * 9 + u * 3).astype(int) % 3
    return np.array([hexa("#151313"), hexa("#ffa7cf"), hexa("#fdf8ee")])[k]


def moon(u, v, n=10):
    c = flat(hexa("#b9bcc4"), u)
    for s, (na, nb) in enumerate([(0.7, 6), (1.3, 11), (2.6, 21)]):
        r, d, _, _ = cells(u * n * na + s * 0.3, v * nb + s * 0.4, 5 + s)
        rad = 0.14 + r * 0.28
        c = lay(c, hexa("#83868f"), 1 - step(rad, d, 0.05))
        c = lay(c, hexa("#e4e6ea"), (1 - step(0.05, np.abs(d - rad), 0.05)))
    return c


def brass(u, v, n=10):
    return flat(hexa("#e0a63c"), u)


def bake(name, paint, w, h, turns=1.0, n=10):
    """An image whose x is u from 0 to `turns` and y is v."""
    u, v = np.meshgrid((np.arange(w) + 0.5) / w * turns, (np.arange(h) + 0.5) / h)
    c = np.clip(paint(u, v, n), 0, 1)
    im = bpy.data.images.new(name, w, h)
    im.pixels.foreach_set(np.concatenate([c, np.ones((h, w, 1))], -1).astype(np.float32).ravel())
    im.pack()
    return im


ALL = {f.__name__: f for f in (works, bare, gingham, wasp, bathroom, beach, rain, wallpaper, flagged, cabbage, liquorice, moon, brass)}
