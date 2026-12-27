"""The camera's way through the opening, shared by the film and by the scan that is drawn over it live."""
import json
import math
import os

import numpy as np

ALL, FILM = 240, 144  # steps of the whole way, and how many of them are photographed

# step: eye, aim, vertical angle of view in degrees, place of the engine
WIDE = [
    (0, (-38.6, -21.0, 1.2), (-38.6, 0, 2.3), 27, -34),
    (36, (-22.6, -21.5, 1.7), (-22.8, 0, 2.1), 28, -18.5),
    (69, (-2.6, -21.5, 6.6), (-4.6, 2.6, 1.6), 31, 1.0),
    (108, (5.4, -20.0, 11.4), (-1.4, 3.6, 0.6), 34, 6.4),
    (144, (10.5, -17.0, 12.6), (-0.8, 2.8, 0.2), 35, 7.2),
    (171, (13.0, -8.0, 9.0), (0.6, 0.4, 0.8), 38, 7.4),
    (195, (9.0, -1.6, 5.2), (-4.0, 0.0, 1.3), 44, 7.5),
    (218, (1.6, 0.0, 1.62), (-6.0, 0.0, 1.4), 56, 7.5),
    (239, (-2.6, 0.0, 1.45), (-9.0, 0.0, 1.4), 62, 7.5),
]
TALL = [
    (0, (-34.2, -21.0, 1.2), (-34.2, 0, 2.6), 33, -34),
    (36, (-18.4, -21.5, 1.7), (-18.6, 0, 2.4), 34, -18.5),
    (69, (2.0, -21.5, 6.8), (0.4, 2.6, 1.6), 38, 1.0),
    (108, (9.4, -19.0, 12.0), (3.8, 3.6, 0.4), 41, 6.4),
    (144, (12.0, -16.0, 13.0), (4.2, 2.8, 0.2), 42, 7.2),
    (171, (13.6, -7.6, 9.6), (3.4, 0.4, 0.8), 46, 7.4),
    (195, (10.0, -1.4, 5.4), (0.0, 0.0, 1.3), 54, 7.5),
    (218, (1.6, 0.0, 1.62), (-6.0, 0.0, 1.4), 70, 7.5),
    (239, (-2.6, 0.0, 1.45), (-9.0, 0.0, 1.4), 76, 7.5),
]


def curve(keys, x):
    """Monotone enough: cubic through the keys with slopes from their neighbours."""
    s = np.array([k[0] for k in keys], float)
    v = np.array([np.r_[k[1], k[2], k[3], k[4]] for k in keys], float)
    m = np.gradient(v, s, axis=0)
    m[0] = m[-1] = 0
    i = int(np.clip(np.searchsorted(s, x, "right") - 1, 0, len(s) - 2))
    h = s[i + 1] - s[i]
    t = (x - s[i]) / h
    return (2 * t**3 - 3 * t**2 + 1) * v[i] + (t**3 - 2 * t**2 + t) * h * m[i] + (3 * t**2 - 2 * t**3) * v[i + 1] + (t**3 - t**2) * h * m[i + 1]


def at(t, tall=False):
    v = curve(TALL if tall else WIDE, t * (ALL - 1))
    return dict(eye=v[:3], to=v[3:6], fov=math.radians(v[6]), train=v[7])


def write(out, things, offsets):
    """wires.bin: pairs of points, points.bin: single ones. Int16 x, y, z in 1/400 and a fourth number: 1 on the train,
    2 on what stands about on wheels."""
    os.makedirs(out, exist_ok=True)
    q = np.random.default_rng(2)
    wires, dots = [], []
    for toy, mat, group in things:
        w = np.array(toy.wires, float).reshape(-1, 3)
        w = np.c_[w, np.ones(len(w))] @ mat.T
        w = w[:, :3].reshape(-1, 2, 3)
        near = (np.abs(w[:, :, 0]) < 30).all(1) if group != "train" else np.full(len(w), True)
        if toy.name == "track" and len(w):  # long rails are cut, so that the scan can cross them
            long = np.linalg.norm(w[:, 1] - w[:, 0], axis=1) > 6
            cut = [np.stack([a + (b - a) * u, a + (b - a) * (u + 1 / 60)]) for a, b in w[long] for u in np.arange(60) / 60]
            w = np.vstack([w[~long], np.array(cut)]) if cut else w[~long]
            near = (np.abs(w[:, :, 0]) < 30).all(1)
        w = w[near]
        flag = dict(still=0, train=1, parked=2)[group]
        wires.append(np.dstack([w, np.full((len(w), 2, 1), flag)]))
        # dots on the faces, by area
        v = np.vstack(toy.v)
        tri = np.array([(f[0], f[k], f[k + 1]) for f in toy.f if len(f) < 6 for k in range(1, len(f) - 1)])
        a, b, c = v[tri[:, 0]], v[tri[:, 1]], v[tri[:, 2]]
        area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2
        n = int(min(area.sum() * (26 if flag == 1 else 7), 5200 if flag == 1 else 900))
        pick = q.choice(len(tri), n, p=area / area.sum())
        u = q.random((n, 2))
        u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u)
        d = a[pick] + (b - a)[pick] * u[:, :1] + (c - a)[pick] * u[:, 1:]
        d = (np.c_[d, np.ones(n)] @ mat.T)[:, :3]
        d = d[np.abs(d[:, 0]) < 30]
        dots.append(np.c_[d, np.full(len(d), flag)])
    wires, dots = np.vstack(wires).reshape(-1, 4), np.vstack(dots)
    for a, name in ((wires, "wires"), (dots, "points")):
        z = np.c_[np.clip(np.round(a[:, :3] * 400), -32767, 32767), a[:, 3]].astype("<i2")
        z.tofile(f"{out}/{name}.bin")
        print(name, len(z), z.nbytes)
    path = {}
    for tall in (False, True):
        rows = [at(i / (ALL - 1), tall) for i in range(ALL)]
        path["tall" if tall else "wide"] = [[round(float(x), 4) for x in (*f["eye"], *f["to"], f["fov"], f["train"])] for f in rows]
    json.dump(dict(film=FILM, **path), open(f"{out}/flight.json", "w"), separators=(",", ":"))
