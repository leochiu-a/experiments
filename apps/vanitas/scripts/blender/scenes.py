"""The seven paintings, layer by layer.

  blender -b -P scenes.py -- --scene fruit --out <folder> [--scale 0.3 --samples 24] [--only front]

Writes <folder>/<layer>.png (transparent except the ground) and <folder>/marks.json: where the flame, the hub of the
pinwheel and so on lie in the picture."""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from still import *  # noqa: E402,F403
from still import ACID, R, TAU, Field, M, ball, blade, book, box, candle, candlestick, clear, drape, grapes, grey, group, hanging, kit, layer, leaves, lemon, linen, loop, mesh, metal, mix, oak, obj, pane, pear, place, plastic, pomegranate, rgb, shoot, skin, spots, stem, studio, tube, turn, velvet, wall, warp, wave, window_light  # noqa: E402

o = kit.args()
name = o.get("scene", "fruit")
marks = {}
rolling = []


def table(mat, front=-3.2, back=3.0, z=0.0):
    t = box(-16, 16, front, back, z - 0.35, z, mat, 0.04)
    return t


def eye(target=(0, 0, 1.95), at=(0, -15, 5.3), lens=43):
    kit.camera(at, target, lens)


# ------------------------------------------------------------------ I
def candle_scene():
    studio(exposure=0.15)
    eye()
    window_light((-8, -7, 8), (1, 0, 1), 3.2, 1250)
    kit.lamp((2.6, 0.6, 5.0), 620, "#ffb053", 0.12)
    kit.lamp((9, -4, 3), 120, "#5d7ba0", 2.0, kind="POINT")
    wall(3.4, "#15100c", "#5a4129")
    top = table(oak())
    red = velvet("green", "#0b1a14", "#23483a", 0.5)
    hanging(3.2, 7.6, 7.6, 1.9, red, lambda u: 5.2 + 3.0 * u, 7, 4, swag=2.2, depth=0.35)
    cloth = drape(-6.6, 1.6, -4.9, 1.4, 0.55, linen("linen", "#8d8069", "#dccfb4"), [top], 200, 60, 3, 1.3)
    with layer("books"):
        book((3.1, 0.7, 0), 3.0, 2.2, 0.62, 0.12, "#5a2a1b")
        book((3.0, 0.75, 0.62), 2.6, 1.9, 0.5, -0.16, "#2d3a2c")
        book((3.2, 0.7, 1.12), 2.2, 1.7, 0.34, 0.3, "#6d5326")
        # An inkwell with its quill.
        turn([(0, 0), (0.42, 0), (0.48, 0.08), (0.46, 0.4), (0.24, 0.55), (0.2, 0.7), (0.27, 0.74), (0.18, 0.76), (0.16, 0.5), (0, 0.45)], metal("pewter", "#6b6a66", 0.38), (5.1, -0.9, 0))
        q = M("quill", "#d9cfb8", 0.8, Subsurface_Weight=0.2).m
        v, f = blade(2.9, 0.42, 0.12, -0.12, 16)
        v[:, 2] += 0.03 * np.sin(v[:, 0] * 25) * np.abs(v[:, 1]) * 4
        w = mesh("quill", place(v, 0.35, 1.12, 0.6, (5.2, -0.9, 1.0)), f, q, smooth=True)
        w.modifiers.new("t", "SOLIDIFY").thickness = 0.015
        stem((5.05, -0.95, 0.5), (5.35, -0.8, 1.5), 0.03, q, 0.0)
    with layer("candle"):
        brass = metal("brass", "#a87a2c", 0.24)
        candlestick((2.5, -0.9, 0), brass, 1.05)
        candle((2.5, -0.9, 2.35), 1.75)
        marks["flame"] = (2.58, -0.9, 4.36)
        marks["foot"] = (2.5, -1.8, 0.1)
        a = plastic()
        # The cable: a plug pushed into the foot of the stick, a slack loop over the cloth and off the edge.
        box(1.12, 1.52, -1.34, -1.08, 0.05, 0.22, a, 0.04)
        box(1.46, 1.66, -1.29, -1.13, 0.09, 0.18, metal("tin", "#b9b9b9", 0.25), 0.01)
        turn([(0, 0), (0.09, 0), (0.07, 0.35), (0, 0.36)], a, (1.14, -1.21, 0.14), (0, -math.pi / 2, 0))
        loop([(0.85, -1.21, 0.14), (0.1, -1.6, 0.36), (-1.1, -0.9, 0.42), (-2.3, -1.4, 0.45), (-2.1, -2.4, 0.4), (-0.9, -2.5, 0.4), (-0.75, -3.35, 0.32), (-0.9, -3.75, -0.7), (-0.6, -3.8, -2.6)], 0.062, a)
    return ["ground", "books", "candle"]


# ------------------------------------------------------------------ II
def porcelain():
    m = M("porcelain", "#e3e6e2", 0.12, Coat_Weight=0.5, Subsurface_Weight=0.05)
    v = m.node("TexVoronoi")
    v.inputs["Scale"].default_value = 2.6
    m.link(obj(m), v.inputs["Vector"])
    wv = m.node("TexWave", bands_direction="Z")
    wv.inputs["Scale"].default_value, wv.inputs["Distortion"].default_value, wv.inputs["Detail"].default_value = 1.0, 9.0, 3.0
    m.link(obj(m), wv.inputs["Vector"])
    a = m.ramp(wv.outputs[1], [(0.55, "#e6e8e2"), (0.72, "#8296b4"), (0.9, "#23407a")])
    b = m.ramp(v.outputs[0], [(0.12, "#1f3a72"), (0.2, "#dfe4e2"), (0.34, "#e6e8e2"), (0.42, "#7f95b8"), (0.5, "#e6e8e2")])
    m.color(m.mul(a, b))
    return m.m


def fruit_scene():
    studio(exposure=0.2)
    eye()
    window_light((-9, -6, 8.5), (1, 0, 1), 3.4, 1750)
    kit.lamp((8, -7, 4), 160, "#7c94a8", 3)
    wall(3.4, "#12130e", "#4b4a33")
    top = table(oak("oak", "#23130a", "#5a3519"))
    solids = [top, box(-0.4, 5.6, -0.6, 1.9, -0.1, 0.42, oak("block"), 0.2)]
    drape(-7.2, 6.8, -5.4, 2.0, 1.1, linen("linen", "#a39781", "#efe7d6"), solids, 230, 60, 9, 1.4)
    with layer("bowl"):
        p = [(0, 0.12), (0.8, 0.12), (0.82, 0.0), (0.95, 0.0), (0.95, 0.16), (1.5, 0.4), (2.0, 0.85), (2.28, 1.3), (2.36, 1.36), (2.25, 1.34), (1.9, 0.9), (1.4, 0.52), (0.8, 0.3), (0, 0.27)]
        z = 0.46
        turn(p, porcelain(), (2.7, 0.6, z))
        pear((1.6, 0.1, z + 1.0), 0.98, (0.2, -0.45, 0.3), 0, 1)
        pear((3.1, 1.0, z + 1.1), 1.05, (0.1, 0.1, 2.0), 1, 2)
        pear((2.4, 0.9, z + 1.3), 1.0, (-0.1, -0.12, 1.0), 2, 3)
        pomegranate((3.45, -0.15, z + 1.35), 0.92, (0.5, 0.4, 0), 4)
        lemon((2.3, -0.5, z + 1.45), 1.0, (0.3, 1.25, 0.4))
        grapes((4.25, -0.45, z + 1.75), 0.9, 80, True, 3, (0.45, -0.35, 0), 2.1, 0.8)
        leaves([(3.4, 0.6, z + 2.5, 0.3, 0.5), (3.6, 0.4, z + 2.4, -0.5, 0.2), (3.3, 0.9, z + 2.6, 2.4, 0.5), (4.5, -0.2, z + 1.7, -0.2, 0.3), (4.4, -0.3, z + 1.6, -1.3, -0.2)], 1.15, True, 5)
        stem((3.3, 0.8, z + 2.2), (3.6, 0.5, z + 3.0), 0.05, oak("twig", "#1e120a", "#4b3018"), 0.2)
    with layer("front"):
        lemon((0.1, -1.9, 0.72), 1.05, (0.1, 1.45, -0.5), 5)
        pear((-1.75, -1.3, 0.8), 1.0, (1.25, 0.2, 0.9), 1, 7)
        grapes((5.35, -1.75, 0.95), 0.85, 34, False, 8, (1.2, 0.3, 0.6), 1.2, 0.6)
        # The peel of a second lemon, let down over the edge of the table.
        rind = M("rind", rough=0.45, Subsurface_Weight=0.2)
        g = rind.node("NewGeometry")
        yellow = rind.ramp(rind.noise(2, 4, 0.6), [(0.3, "#c99a14"), (0.7, "#ecca34")])
        rind.color(mix(rind, g.outputs["Backfacing"], yellow, rind.ramp(rind.noise(3, 3), [(0.3, "#d9c98f"), (0.7, "#f2e9c6")])))
        t = np.linspace(0, 1, 160)
        a = t * 5.2 * TAU / 2
        rad = 0.5 + 0.1 * np.sin(t * 9)
        mid = np.c_[2.35 + rad * np.cos(a), -2.65 - 0.75 * np.minimum(1, t * 5) - 0.1 * t + rad * 0.45 * np.sin(a), 0.62 - 2.9 * t**1.15 + 0.12 * np.sin(a)]
        w = 0.17 * (1 - 0.35 * t)
        v = np.concatenate([mid + np.c_[0 * t, 0.05 * np.sin(a), w], mid - np.c_[0 * t, 0.05 * np.sin(a), w]])
        f = [(i, i + 1, i + 161, i + 160) for i in range(159)]
        pl = mesh("peel", v, f, rind.m, smooth=True)
        pl.modifiers.new("t", "SOLIDIFY").thickness = 0.05
        lemon((2.55, -2.35, 0.78), 0.98, (0.3, 1.35, 0.2), 9)
    with layer("ball"):
        ab = M("felt", ACID, 1.0, Sheen_Weight=1.0, Sheen_Roughness=0.6)
        ab.color(ab.ramp(ab.noise(30, 5, 0.8, obj(ab)), [(0.25, "#96b400"), (0.6, ACID), (0.85, "#e6ff66")]))
        ab.bump(ab.noise(55, 5, 0.8, obj(ab)), 0.7, 0.03)
        c = (-3.75, -2.1, 0.86)
        felt = ball(c, 0.62, ab.m)
        felt.visible_shadow = False  # it rolls: the browser draws its shadow
        s = np.linspace(0, TAU, 160)
        al = 0.44
        k = np.c_[np.cos(s) * (1 - al) + al * np.cos(3 * s), np.sin(s) * (1 - al) - al * np.sin(3 * s), 2 * math.sqrt(al * (1 - al)) * np.sin(2 * s)]
        seam = tube(k * 0.612, 0.03, M("seam", "#eef2dc", 0.8).m, 8)
        seam.location, seam.visible_shadow = c, False
        rolling[:] = [felt, seam]
        marks["ball"] = c
        marks["ball_edge"] = (c[0] + 0.62, c[1], c[2])
    return ["ground", "bowl", "front", "ball"]


# ------------------------------------------------------------------ III
def loaf_crust():
    """Baked skin with four pale cuts across the top."""
    m = M("crust", rough=0.8)
    c = m.ramp(m.noise(1.8, 6, 0.62, obj(m), 0.3), [(0.25, "#4a230c"), (0.5, "#9a5a22"), (0.8, "#d8a55a")])
    mp = m.node("Mapping")
    mp.inputs["Rotation"].default_value = (0, 0, 0.6)
    m.link(obj(m), mp.inputs[0])
    w = m.node("TexWave", bands_direction="X")
    w.inputs["Scale"].default_value, w.inputs["Distortion"].default_value, w.inputs["Detail"].default_value = 0.62, 1.2, 2.0
    m.link(mp.outputs[0], w.inputs["Vector"])
    z = m.node("SeparateXYZ")
    m.link(obj(m), z.inputs[0])
    f = m.mul(grey(m, w.outputs[1], 0.72, 0.86), grey(m, z.outputs[2], 0.42, 0.62))
    m.color(mix(m, f, c, m.ramp(m.noise(7, 5, 0.7, obj(m)), [(0.3, "#c79a55"), (0.7, "#f0dcae")])))
    m.bump(m.noise(9, 6, 0.7, obj(m)), 0.5, 0.05)
    m.bump(f, 0.6, -0.12)
    return m.m


def glass_scene():
    studio(exposure=0.25)
    eye()
    window_light((-8, -5, 8), (1, 0, 1.5), 2.6, 1500, "#f3ecd9")
    window_light((9, 0, 6), (2, 0, 1.5), 3, 380, "#90b4c4")
    kit.lamp((3.2, 2.4, 3.4), 210, "#cfd8a8", 0.7)
    wall(3.4, "#0d1716", "#3e564e")
    top = table(oak("oak", "#1c120b", "#4e3522"))
    drape(1.0, 8.6, -4.6, 1.8, 0.7, velvet("teal", "#0d2226", "#2f6164", 0.7), [top], 200, 60, 5, 1.3)
    with layer("jug"):
        pw = metal("pewter", "#77766f", 0.3, 0.2)
        turn([(0, 0), (0.8, 0), (0.85, 0.08), (0.7, 0.2), (0.95, 0.6), (1.12, 1.2), (1.0, 1.9), (0.62, 2.5), (0.5, 2.9), (0.56, 3.3), (0.7, 3.5), (0.62, 3.5), (0.45, 3.2), (0, 3.1)], pw, (5.0, 1.0, 0.1))
        loop([(5.5, 1.0, 3.2), (6.35, 0.95, 3.35), (6.75, 0.9, 2.4), (6.3, 0.95, 1.4), (6.0, 1.0, 1.25)], 0.1, pw)
        # A cut loaf, and the knife left in it.
        crust = loaf_crust()
        l = ball((-3.3, 0.7, 0.62), 1.0, crust, 1.0, 0.05, 3, n=64)
        l.scale = (1.75, 1.0, 0.72)
    with layer("glass"):
        g = clear("roemer", "#f2f7ea")
        x, y, z = 2.35, -0.6, 0.12
        cup = [(0.12, 1.62), (0.55, 1.75), (0.86, 2.15), (0.95, 2.7), (0.88, 3.25), (0.76, 3.62), (0.735, 3.62), (0.85, 3.25), (0.915, 2.7), (0.83, 2.18), (0.53, 1.8), (0.1, 1.7), (0, 1.7)]
        turn([(0, 0.05), (0.9, 0.0), (0.92, 0.06), (0.6, 0.16), (0.36, 0.35), (0.34, 0.7), (0.37, 1.2), (0.4, 1.5)] + [(0.3, 1.6)] + cup, g, (x, y, z), n=120)
        for i in range(3):
            for j in range(11):
                a = j / 11 * TAU + i * 0.28
                ball((x + 0.37 * math.cos(a), y + 0.37 * math.sin(a), z + 0.62 + i * 0.32), 0.075, g, n=14)
        wine = M("wine", "#efc45a", 0.0, IOR=1.33, Transmission_Weight=1.0, Emission_Strength=0.16)
        wine.b.inputs["Emission Color"].default_value = rgb("#e09a2a")
        turn([(0, 1.72), (0.5, 1.81), (0.81, 2.19), (0.893, 2.66), (0.893, 2.67), (0, 2.67)], wine.m, (x, y, z), sub=False)
        # The straw bends twice more than it has to.
        p = [(x + 0.1, y - 0.1, z + 1.95), (x + 0.32, y - 0.1, z + 3.3), (x + 0.42, y - 0.1, z + 3.95), (x + 0.75, y - 0.1, z + 4.5), (x + 1.2, y, z + 4.35), (x + 1.15, y + 0.15, z + 3.9), (x + 0.75, y + 0.1, z + 4.0),
             (x + 0.8, y - 0.1, z + 4.75), (x + 1.5, y - 0.2, z + 5.05)]
        loop(p, 0.068, plastic())
        marks["rim"] = (x, y, z + 3.62)
        marks["wine"] = (x, y, z + 2.67)
        marks["wine_edge"] = (x + 0.9, y, z + 2.67)
        marks["bottom"] = (x, y, z + 1.72)
        lemon((0.2, -1.9, 0.5), 1.0, (0.2, 1.4, -0.3), 5)
        nut = skin("nut", [(0.3, "#5a3a1c"), (0.7, "#a5794a")], 5, 0.6, 0, None, 0, 0.8)
        for p_, s_ in (((-1.2, -2.0, 0.24), 0.26), ((-0.75, -1.45, 0.24), 0.25), ((3.9, -2.4, 0.5), 0.26)):
            ball(p_, s_, nut, 0.9, 0.1, int(s_ * 100), (1.1, 0.3, p_[0]))
    return ["ground", "jug", "glass"]


# ------------------------------------------------------------------ V
def petal(l, w, cup, curl, n=14, m=9):
    """A petal standing on its foot: hollow across, bent in or out along its length."""
    v = []
    for i in range(n):
        t = i / (n - 1)
        half = w * math.sin(math.pi * min(0.97, 0.13 + 0.8 * t)) ** 0.75
        for j in range(m):
            u = j / (m - 1) * 2 - 1
            v.append((u * half, cup * (u * u) * half * 1.2 - math.sin(t * math.pi * 0.9) * l * curl + 0.012 * math.sin(u * 9 + t * 7), l * t * (1 - 0.06 * u * u)))
    return np.array(v), [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]


def aim(v, d, spin=0.0):
    e = kit.euler_from_z(np.array([d], float), spin)[0]
    return np.asarray(v) @ np.array(kit_matrix(e)).T


def kit_matrix(e):
    from mathutils import Euler

    return Euler(e).to_matrix()


def bloom(kind, at, d, s, mats, seed):
    r = np.random.default_rng(seed)
    j = kit.Joiner()
    if kind == "tulip":
        for ring, (n, l, w, tilt, curl) in enumerate(((3, 1.15, 0.42, 0.1, 0.16), (3, 1.2, 0.46, 0.2, 0.2))):
            for i in range(n):
                v, f = petal(l, w, 0.45, curl)
                v[:, 1] -= 0.06
                a = i * TAU / n + ring * TAU / 6 + r.normal(0, 0.06)
                j.add(place(v @ rx(-tilt - r.uniform(0, 0.12)).T, a), f, ring)
    else:
        n = {"rose": 46, "peony": 70}[kind]
        for i in range(n):
            t = i / n
            v, f = petal(0.42 + 0.5 * t, 0.2 + 0.34 * t, 0.5, 0.18 * (1 - t) - 0.05, 9, 7)
            v[:, 1] -= 0.03 + 0.24 * t
            j.add(place(v @ rx(-0.05 - 1.25 * t**1.5 + r.normal(0, 0.08)).T, i * 2.399 + r.normal(0, 0.1), 0, 0, (0, 0, 0.12 * (1 - t))), f, int(i > n * 0.55))
    v = np.concatenate(j.v)
    v = aim(v * s, d, r.uniform(0, 6)) + np.asarray(at)
    ob = mesh(kind, v, j.f, mats, j.i, True)
    ob.modifiers.new("t", "SOLIDIFY").thickness = 0.012
    u = ob.modifiers.new("s", "SUBSURF")
    u.levels = u.render_levels = 1
    return ob


def rx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def petal_mat(nm, stops, streak=None):
    m = M(nm, rough=0.6, Subsurface_Weight=0.25, Subsurface_Scale=0.08, Sheen_Weight=0.2)
    c = m.ramp(m.noise(2.2, 5, 0.6), stops)
    if streak:
        mp = m.node("Mapping")
        mp.inputs["Scale"].default_value = (7, 7, 0.8)
        m.link(m.pos(), mp.inputs[0])
        c = mix(m, grey(m, m.noise(1.6, 5, 0.7, mp.outputs[0], 0.4), 0.48, 0.56), c, m.ramp(m.noise(3, 2), [(0, streak), (1, streak)]))
    m.color(c)
    return m.m


def flowers_scene():
    studio(exposure=0.35)
    eye((0, 0, 3.05), (0, -15, 4.9), 37)
    window_light((-9, -8, 9), (1.5, 0, 3), 3.0, 3000)
    kit.lamp((-3.5, 2.5, 4.5), 260, "#c9b48a", 1.5)
    kit.lamp((9, -5, 3), 130, "#8ea0b8", 3)
    wall(4.5, "#0b0c0a", "#2c2a22")
    table(oak("oak", "#1c110a", "#573a22"), back=4)
    r = np.random.default_rng(21)
    cream = [petal_mat("cream1", [(0.3, "#c8a878"), (0.7, "#f3e6c8")]), petal_mat("cream2", [(0.3, "#d9b894"), (0.7, "#f8efdc")])]
    pink = [petal_mat("pink1", [(0.3, "#8f2f3a"), (0.7, "#cf6f6a")]), petal_mat("pink2", [(0.3, "#c0626a"), (0.7, "#eeb3a4")])]
    crimson = [petal_mat("crim1", [(0.3, "#3e060c"), (0.7, "#8f1620")]), petal_mat("crim2", [(0.3, "#6b0c14"), (0.7, "#b3262a")])]
    broken = [petal_mat("brk1", [(0.3, "#efe2c4"), (0.7, "#fbf3df")], "#9b1c24"), petal_mat("brk2", [(0.3, "#eadcb8"), (0.7, "#fbf3df")], "#8a1620")]
    orange = [petal_mat("or1", [(0.3, "#a93a0f"), (0.7, "#e07a24")]), petal_mat("or2", [(0.3, "#c65314"), (0.7, "#f09a3a")])]
    c = np.array([2.6, 0.4, 2.3])
    green = kit.leaf_mat("stalks", [(0, "#24361a"), (1, "#4d6428")], 0.1)

    def put(kind, at, s, mats, seed):
        p = np.array(at, float)
        d = p - c + (0, -1.4, 0.3)
        t = np.linspace(0, 1, 10)[:, None]
        q = c + (p - c) * t + np.array([0, 0, 0.35]) * np.sin(t * math.pi)
        tube(q, 0.045, green, 8)
        bloom(kind, p, d, s, mats, seed)

    with layer("back"):
        for i, (x, y, z, k, mt, s) in enumerate([
            (0.7, 1.2, 5.0, "tulip", broken, 1.0), (4.6, 1.3, 5.3, "tulip", orange, 0.95), (2.4, 1.6, 6.2, "tulip", crimson, 1.0), (5.3, 1.0, 3.8, "tulip", broken, 0.9),
            (3.6, 1.5, 6.0, "peony", cream, 0.75), (1.4, 1.5, 6.0, "rose", pink, 0.7),
        ]):
            put(k, (x, y, z), s, mt, 40 + i)
        leaves([(c[0], 0.8, 2.6, a, e) for a, e in zip(r.uniform(0, TAU, 26), r.uniform(0.1, 1.2, 26))], 2.0, True, 2, 0.3, 0.28)
    with layer("vase"):
        v = [(0, 0), (0.62, 0), (0.7, 0.08), (0.62, 0.2), (0.95, 0.6), (1.1, 1.1), (0.92, 1.65), (0.55, 2.0), (0.5, 2.25), (0.68, 2.45), (0.6, 2.42), (0.42, 2.2), (0, 2.0)]
        turn(v, metal("urn", "#6a4a24", 0.32, 0.25), (c[0], c[1], 0))
        leaves([(c[0], c[1], 2.35, a, e) for a, e in zip(r.uniform(0, TAU, 20), r.uniform(-0.5, 0.7, 20))], 1.5, True, 7, 0.5, 0.45)
        for i, (x, y, z, k, mt, s) in enumerate([
            (2.6, -0.6, 3.7, "peony", cream, 1.15), (1.3, -0.3, 3.3, "rose", pink, 1.05), (3.9, -0.4, 3.4, "rose", crimson, 1.05), (1.75, -0.1, 4.7, "rose", cream, 0.9),
            (3.35, -0.2, 4.75, "peony", pink, 0.95), (0.5, 0.2, 3.9, "tulip", crimson, 0.95), (4.7, 0.1, 4.4, "rose", orange, 0.8), (2.55, 0.4, 5.5, "rose", crimson, 0.85),
            (0.75, -0.4, 2.45, "tulip", orange, 0.85), (4.6, -0.5, 2.55, "tulip", broken, 0.9),
        ]):
            put(k, (x, y, z), s, mt, 60 + i)
        # What has already let go.
        for x, y, a in ((0.6, -1.8, 0.3), (1.2, -2.3, 1.4), (4.6, -1.7, 2.6), (3.9, -2.4, 4.0), (-0.4, -1.3, 5.0)):
            v_, f_ = petal(0.7, 0.3, 0.4, 0.1)
            q = mesh("fallen", place(v_ @ rx(-1.35).T, a, 0, 0, (x, y, 0.1)), f_, crimson[int(x * 7) % 2], smooth=True)
            q.modifiers.new("t", "SOLIDIFY").thickness = 0.012
        marks["hub"] = (5.55, -0.75, 5.35)
        marks["hub_edge"] = (6.6, -0.75, 5.35)
        tube([(3.2, 0.1, 2.3), (4.4, -0.35, 3.8), (5.55, -0.6, 5.35)], 0.05, M("stick", "#f4f4ee", 0.3).m, 10)
    with layer("pinwheel"):
        h = np.array(marks["hub"])
        a = [M("vane", ACID, 0.25, Coat_Weight=0.5, Subsurface_Weight=0.1).m, M("vane2", "#eaff7a", 0.3, Coat_Weight=0.4).m]
        for i in range(8):
            t0 = i * TAU / 8
            v, f = [], []
            for p in range(12):
                u = p / 11
                for q in range(6):
                    w = q / 5
                    rad = 1.05 * w
                    ang = t0 + (0.72 * u) * (1 - 0.0 * w)
                    lift = 0.34 * w * math.sin(u * math.pi * 0.85) ** 1.0 * u
                    v.append((h[0] + rad * math.cos(ang) * (1 - 0.35 * u * w), h[1] - 0.05 - lift, h[2] + rad * math.sin(ang) * (1 - 0.35 * u * w)))
            f = [(p * 6 + q, p * 6 + q + 1, (p + 1) * 6 + q + 1, (p + 1) * 6 + q) for p in range(11) for q in range(5)]
            ob = mesh("vane", v, f, a[i % 2], smooth=True)
            ob.modifiers.new("t", "SOLIDIFY").thickness = 0.015
        ball(h + (0, -0.12, 0), 0.12, M("pin", "#f7f7f2", 0.2).m)
    return ["ground", "back", "vase", "pinwheel"]


# ------------------------------------------------------------------ VI
def skull(mat):
    """Seen from the front it looks to -y. About two units tall."""
    F = Field((-1.05, -1.25, -1.35), (1.05, 1.35, 1.25), 0.02)
    F.add(F.egg((0, 0.22, 0.35), (0.79, 1.0, 0.77)), 0.02)  # the vault
    F.add(F.egg((0, -0.42, 0.28), (0.63, 0.45, 0.52)), 0.18)  # forehead
    for s in (-1, 1):
        F.add(F.rod((s * 0.18, -0.86, 0.08), (s * 0.5, -0.76, 0.1), 0.085, 0.08), 0.1)  # brow
        F.add(F.egg((s * 0.47, -0.62, -0.32), (0.19, 0.2, 0.16)), 0.12)  # cheek
        F.add(F.rod((s * 0.55, -0.6, -0.3), (s * 0.76, 0.05, -0.2), 0.075, 0.06), 0.07)  # arch
        F.add(F.rod((s * 0.6, -0.68, 0.06), (s * 0.56, -0.66, -0.28), 0.07), 0.07)
    F.add(F.egg((0, -0.6, -0.42), (0.36, 0.33, 0.36)), 0.14)  # upper jaw
    F.add(F.rod((0, -0.9, 0.0), (0, -0.94, -0.16), 0.075, 0.06), 0.08)  # nose bone
    F.cut(F.egg((0, 0.15, -0.65), (0.45, 0.62, 0.42)), 0.15)
    for s in (-1, 1):
        F.cut(F.egg((s * 0.31, -0.8, -0.11), (0.225, 0.42, 0.205), (0.1, s * 0.2, s * -0.2)), 0.05)  # sockets
        F.cut(F.egg((s * 0.8, -0.28, -0.02), (0.11, 0.26, 0.2)), 0.12)  # temples
        F.cut(F.egg((s * 0.065, -0.95, -0.27), (0.08, 0.34, 0.15), (0, s * -0.3, 0)), 0.03)  # nose
        F.cut(F.egg((s * 0.38, -0.86, -0.5), (0.1, 0.12, 0.13)), 0.08)
    # lower jaw
    for s in (-1, 1):
        F.add(F.rod((s * 0.6, -0.02, -0.3), (s * 0.55, -0.22, -0.86), 0.09, 0.11), 0.05)
        F.add(F.rod((s * 0.55, -0.22, -0.86), (s * 0.2, -0.78, -1.03), 0.12, 0.13), 0.08)
    F.add(F.rod((-0.2, -0.78, -1.03), (0.2, -0.78, -1.03), 0.14), 0.1)
    F.add(F.egg((0, -0.84, -1.08), (0.2, 0.12, 0.12)), 0.08)
    x, y, z = F.p[..., 0], F.p[..., 1], F.p[..., 2]
    F.d += 0.007 * np.sin(x * 13 + 2 * np.sin(z * 7)) * np.sin(y * 11) * np.sin(z * 12)
    ob = F.mesh("skull", mat)
    sm = ob.modifiers.new("s", "SMOOTH")
    sm.factor, sm.iterations = 0.5, 3
    teeth = []
    tm = skin("teeth", [(0.3, "#a88a55"), (0.7, "#dccb9d")], 3, 0.4, 0.2, None, 0.2, 0.1)
    for up in (1, -1):
        for i in range(-5, 6):
            if (up, i) in ((-1, 3), (1, -4)):
                continue
            a = i * 0.215
            xx, yy = math.sin(a) * 0.36, -0.5 - math.cos(a) * 0.36
            t = ball((xx, yy, -0.71 if up > 0 else -0.885), 0.085, tm, 1.25, 0.04, i + 9, (0, 0, a), 20)
            t.scale = (0.72, 0.55, 1.0)
            teeth.append(t)
    # What the light would find behind the sockets is not worth finding.
    dark = M("hollow", "#0b0705", 1.0).m
    holes = []
    for s in (-1, 1):
        h = ball((s * 0.31, -0.42, -0.1), 0.2, dark, n=24)
        h.scale = (1.0, 0.7, 0.95)
        holes.append(h)
    return [ob] + teeth + holes


def skull_scene():
    studio(exposure=0.2)
    eye()
    window_light((-8.5, -7, 7.5), (2, 0, 1.6), 2.6, 1600)
    kit.lamp((9, -4.5, 5), 800, "#a3aebd", 2.0)
    kit.lamp((-3, 1.5, 6), 240, "#c98a4a", 1.0)
    wall(3.6, "#140e0b", "#4c3222")
    top = table(oak("oak", "#1f1109", "#5f391f"))
    hanging(-7.4, -1.6, 7.6, 2.1, velvet("wine", "#1c0408", "#6a1420", 0.6), lambda u: 8.0 - 3.6 * u, 8, 2, swag=-1.6, depth=0.4)
    drape(0.2, 8.4, -4.7, 1.8, 0.8, velvet("wine2", "#1c0408", "#74182a", 0.7), [top], 200, 60, 12, 1.4)
    with layer("back"):
        book((2.9, 0.2, 0.12), 3.7, 2.7, 0.75, -0.1, "#6e4a28")
        # The hourglass, most of it through.
        w = oak("ebony", "#2b170c", "#6b4022", 0.35)
        x, y = 5.55, 0.2
        for z in (0.12, 3.0):
            turn([(0, 0), (0.82, 0), (0.86, 0.06), (0.8, 0.16), (0.7, 0.2), (0, 0.2)], w, (x, y, z))
        for i in range(4):
            a = i * TAU / 4 + 0.4
            q = (x + 0.68 * math.cos(a), y + 0.68 * math.sin(a), 0.3)
            turn([(0, 0), (0.07, 0), (0.09, 0.3), (0.05, 0.6), (0.1, 1.35), (0.05, 2.1), (0.09, 2.4), (0.07, 2.7), (0, 2.7)], w, q, n=24)
        turn([(0.4, 0.33), (0.56, 0.6), (0.56, 0.95), (0.3, 1.4), (0.05, 1.62), (0.05, 1.68), (0.3, 1.9), (0.56, 2.35), (0.56, 2.7), (0.4, 2.98), (0.38, 2.98), (0.53, 2.7), (0.53, 2.35), (0.27, 1.92), (0.03, 1.68), (0.03, 1.62), (0.27, 1.38), (0.53, 0.95), (0.53, 0.6), (0.38, 0.33)], pane("bulb"), (x, y, 0.0))
        sand = skin("sand", [(0.3, "#a9824c"), (0.7, "#dcbb82")], 9, 0.95, 0, None, 0, 0.4)
        turn([(0, 0.36), (0.36, 0.36), (0.5, 0.6), (0.5, 0.8), (0.3, 1.05), (0, 1.24)], sand, (x, y, 0), sub=False)
        turn([(0, 1.7), (0.1, 1.76), (0.24, 1.92), (0.24, 1.94), (0, 1.86)], sand, (x, y, 0), sub=False)
        marks["neck"] = (x, y, 1.65)
        marks["heap"] = (x, y, 1.2)
    at, rot, s = (2.7, -0.35, 2.32), (0.05, 0.05, -0.27), 1.36
    with layer("skull"):
        bone = skin("bone", [(0.25, "#7c5f38"), (0.5, "#c3a876"), (0.8, "#e3d3ab")], 1.3, 0.5, 0.12, "#6b4c28", 0.1, 0.35)
        group(skull(bone), at, rot, s)
        # A stub of candle and two walnuts keep it company.
        grapes((-0.2, -1.9, 0.95), 0.8, 30, True, 11, (1.25, 0.2, -0.7), 1.3, 0.6)
    with layer("phones"):
        a, dark = plastic(), M("pad", "#16170f", 0.8).m
        parts = []
        t = np.linspace(-0.12, math.pi + 0.12, 60)
        arc = np.c_[np.cos(t) * 0.94, 0.1 + 0 * t, 0.14 + np.sin(t) * 1.06]
        n = len(arc)
        v, f = [], []
        for i, p in enumerate(arc):
            q = np.array([math.cos(t[i]), 0, math.sin(t[i])])
            for (dy, dr) in ((-0.17, 0), (-0.15, 0.05), (0.15, 0.05), (0.17, 0), (0.15, -0.045), (-0.15, -0.045)):
                v.append(p + q * dr + np.array([0, dy, 0]))
        f = [(i * 6 + k, (i + 1) * 6 + k, (i + 1) * 6 + (k + 1) % 6, i * 6 + (k + 1) % 6) for i in range(n - 1) for k in range(6)] + [(0, 1, 2, 3, 4, 5), tuple(range(n * 6 - 1, n * 6 - 7, -1))]
        parts.append(mesh("band", v, f, a, smooth=True))
        parts[0].modifiers.new("b", "BEVEL").width = 0.012
        for sgn in (-1, 1):
            c = (sgn * 0.87, 0.1, -0.06)
            r90 = (0, sgn * math.pi / 2, 0)
            parts.append(turn([(0, 0.3), (0.3, 0.3), (0.4, 0.26), (0.44, 0.16), (0.44, 0.06), (0.4, 0.0), (0, 0.0)], a, c, r90))
            parts.append(turn([(0, -0.16), (0.24, -0.16), (0.4, -0.12), (0.44, -0.02), (0.38, 0.03), (0, 0.03)], dark, c, r90))
        group(parts, at, rot, s)
    marks["head"] = (at[0], at[1], at[2] + 0.4)
    marks["cup"] = (at[0] - 1.2, at[1] - 0.9, at[2])
    return ["ground", "back", "skull", "phones"]


SCENES = {"candle": candle_scene, "fruit": fruit_scene, "glass": glass_scene, "flowers": flowers_scene, "skull": skull_scene}

if __name__ == "__main__":
    from extra import EXTRA  # the opening and the watch

    SCENES.update(EXTRA)
    layers = SCENES[name]()
    out = o.get("out", f"/tmp/vanitas/{name}")
    Path(out).mkdir(parents=True, exist_ok=True)
    Path(out, "marks.json").write_text(json.dumps(spots(marks)))
    if "roll" in o:
        # The ball alone, seen from the same place, turned a little further in each picture.
        sc, box_ = bpy.context.scene, spots(marks)
        cx, cy = box_["ball"]
        hw = (box_["ball_edge"][0] - cx) * 1.12
        hh = hw * sc.render.resolution_x / sc.render.resolution_y
        sc.render.use_border = sc.render.use_crop_to_border = True
        sc.render.border_min_x, sc.render.border_max_x = cx - hw, cx + hw
        sc.render.border_min_y, sc.render.border_max_y = 1 - cy - hh, 1 - cy + hh
        for i in range(32):
            for b in rolling:
                b.rotation_euler = (0, i / 32 * TAU, 0.0)
            shoot(["none", "ball"], f"{out}/{i:02d}", float(o.get("scale", 1)), int(o.get("samples", 48)), 8, ["ball"])
        sys.exit()
    shoot(layers, out, float(o.get("scale", 1)), int(o["samples"]) if "samples" in o else None, float(o.get("stroke", 8)), o["only"].split(",") if "only" in o else None)
