"""Bougainvillea sprays on nothing, to hang over the edges of the page. `--view 1..7`"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import kit
from kit import *  # noqa: F403

o = args()
k = int(o.get("view", 1))
s, stash = reset(1200, 1200, 160, True, exposure=0.55)
kit.rng = rng = np.random.default_rng(40 + k)
leaf = leaf_mat("leaf", GREENS, 0.4)
bract = leaf_mat("bract", [(0.0, "#c2186f"), (0.35, "#e0368f"), (0.7, "#f062ab"), (1.0, "#f58cc0")], 0.55, 0.6)
stem = M("stem", "#6b5138", 0.75).m
bud = M("bud", "#fff3d2", 0.5).m
tubem = M("tubem", "#e58ab8", 0.6).m


def petal():
    """One papery bract: a pointed heart, cupped, with a raised middle vein."""
    v, f, n, m = [], [], 9, 8
    wav = rng.uniform(0, 6)
    for i in range(n + 1):
        t = i / n
        w = 0.5 * math.sin(math.pi * t**0.78) ** 0.75 * (1 - 0.18 * t)
        for q in range(m + 1):
            u = 2 * q / m - 1
            z = 0.32 * u * u * w + 0.16 * math.sin(t * 2.6) - 0.05 * math.exp(-((u / 0.08) ** 2)) * (1 - t) + 0.035 * math.sin(6 * t + 4 * u + wav) * abs(u)
            v.append((t, u * w, z))
    for i in range(n):
        for q in range(m):
            a = i * (m + 1) + q
            f.append((a, a + m + 1, a + m + 2, a + 1))
    return np.array(v), f


blooms = collection("blooms")
for i in range(7):
    j = Joiner()
    size, op = rng.uniform(0.17, 0.23), rng.uniform(0.35, 0.95)
    for c in range(3):
        for q in range(3):
            v, f = petal()
            cx, cy = 0.045 * math.cos(c * TAU / 3), 0.045 * math.sin(c * TAU / 3)
            j.add(place(v, c * TAU / 3 + q * TAU / 3, op + rng.normal(0, 0.1), rng.normal(0, 0.15), (cx, cy, 0.02 * c), size), f, 0)
        for q in range(2):
            v, f = blade(0.09, 0.012, 0.6, 0, 2)
            a = c * TAU / 3 + q * 2.1
            j.add(place(v, a, 1.25, 0, (cx, cy, 0.02)), f, 2)
            v, f = blade(0.03, 0.03, 0.3, 0, 2)
            for w in range(3):
                j.add(place(v, a + w * 2.1, 0.3, 0, (cx + 0.028 * math.cos(a), cy + 0.028 * math.sin(a), 0.105)), f, 1)
    j.make(f"bl{i}", [bract, bud, tubem], blooms)
leaves = collection("leaves")
for i in range(5):
    j = Joiner()
    v, f = blade(rng.uniform(0.18, 0.28), rng.uniform(0.11, 0.15), 0.2, rng.uniform(0.05, 0.5), 9)
    j.add(v, f)
    j.make(f"lf{i}", [leaf], leaves)


def branch(p, d, length, r, level):
    n = 14
    q = [np.array(p, float)]
    d = np.array(d, float)
    d /= np.linalg.norm(d)
    for _ in range(n):
        d += rng.normal(0, 0.11, 3) + (0, 0, DROOP * (1.0 if level else 0.6))
        d[1] *= 0.93
        d /= np.linalg.norm(d)
        q.append(q[-1] + d * length / n)
    q = np.array(q)
    tube(q, np.linspace(r, r * 0.4, n + 1), stem, 7)
    if level < 2:
        for i in range(3, n + 1, 3 if level else 1):
            side = np.array([rng.normal(), rng.normal() * 0.8, rng.normal()])
            branch(q[i], (q[i] - q[i - 1]) / np.linalg.norm(q[i] - q[i - 1]) * 0.9 + side * 0.6, length * rng.uniform(0.3, 0.62) * (1.1 - 0.5 * i / n), r * 0.45, level + 1)
    fl = rng.random() < (0.5, 0.7, 0.72)[level]
    lo = 3 if level == 0 else 1
    for i in range(lo, n + 1):
        for _ in range(2):
            dirv = rng.normal(0, 1, 3) + (0, -0.5, 0.2)
            LP.append(q[i] + rng.normal(0, 0.02, 3))
            LD.append(dirv)
    if fl:
        for i in range(n - 5 if level else n - 3, n + 1, 2):
            BP.append(q[i] + rng.normal(0, 0.09, 3))
            BD.append(rng.normal(0, 0.8, 3) + (0, -1.1, 0.35))


LP, LD, BP, BD = [], [], [], []
# root and direction of the main stems (x right, z up; the frame is 4 units wide), droop
ROOTS = {
    1: ([((-2.1, 0, 0.9), (1, 0, 0.1), 2.9), ((-2.1, 0.1, 1.3), (1, 0, 0.5), 2.2)], -0.045),
    2: ([((2.1, 0, 0.3), (-1, 0, 0.35), 2.8), ((2.1, 0, -0.4), (-1, 0, 0.1), 2.2)], -0.03),
    3: ([((-1.7, 0, 2.1), (0.35, 0, -1), 2.8), ((-0.9, 0, 2.1), (0.2, 0, -1), 2.0), ((0.1, 0, 2.1), (0.35, 0, -1), 1.2)], -0.02),
    4: ([((1.7, 0, 2.1), (-0.3, 0, -1), 2.9), ((0.8, 0, 2.1), (-0.3, 0, -1), 1.8)], -0.02),
    5: ([((-1.6, 0, -2.1), (0.4, 0, 1), 2.6), ((-0.6, 0, -2.1), (0.3, 0, 1), 1.9), ((0.5, 0, -2.1), (0.4, 0, 1), 1.2)], -0.02),
    6: ([((1.6, 0, -2.1), (-0.5, 0, 1), 2.8), ((0.6, 0, -2.1), (-0.4, 0, 1), 1.6)], -0.03),
    7: ([((-0.5, 0, 2.1), (0.15, 0, -1), 2.9), ((0.3, 0, 2.1), (-0.05, 0, -1), 2.2)], -0.01),
}
roots, DROOP = ROOTS[k]
for p, d, L in roots:
    branch(p, d, L, 0.032, 0)
scatter(LP, euler_from_z(np.array(LD) @ np.eye(3)), rng.uniform(0.65, 1.15, len(LP)), leaves)
scatter(BP, euler_from_z(BD), rng.uniform(0.75, 1.2, len(BP)), blooms)
sky("#a9c6ea", "#f3ecdf", 1.0)
sun(-140, 45, 4.2, "#ffe8c8", 2.0)
camera((0, -9, 0), (0, 0, 0), 81, focus=9, fstop=2.0)
render(o, "/tmp/spray.png")
