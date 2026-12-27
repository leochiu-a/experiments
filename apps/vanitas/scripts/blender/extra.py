"""The opening (fruit on strings before a landscape), the watch, and the watch taken apart."""
import math

import bpy
import numpy as np
from still import ACID, M, TAU, Field, ball, book, box, clear, drape, grapes, grey, group, hanging, kit, layer, leaves, lemon, linen, loop, mesh, metal, mix, oak, obj, pane, pear, plastic, pomegranate, rgb, skin, stem, studio, tube, turn, velvet, warp, wave, window_light


def marks():
    import __main__

    return __main__.marks


# ------------------------------------------------------------------ the opening
def clouds(y=70.0, w=150.0, h=52.0, at=30.0, seed=3):
    """One box of fog shaped by noise, lit from the left."""
    m = bpy.data.materials.new("cloud")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new

    def op(kind, a, b):
        n = N("ShaderNodeMath")
        n.operation = kind
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L(v, n.inputs[i])
        return n.outputs[0]

    g, sep = N("ShaderNodeNewGeometry"), N("ShaderNodeSeparateXYZ")
    L(g.outputs["Position"], sep.inputs[0])

    def noise(scale, detail, k, rough=0.6):
        mp, n = N("ShaderNodeMapping"), N("ShaderNodeTexNoise")
        mp.inputs["Location"].default_value = (seed * 7.3 + k, seed * 3.1, seed * 5.7 + k)
        L(g.outputs["Position"], mp.inputs[0])
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value = scale, detail, rough
        L(mp.outputs[0], n.inputs["Vector"])
        return n.outputs[0]

    ez = op("POWER", op("ABSOLUTE", op("DIVIDE", op("SUBTRACT", sep.outputs[2], at), h / 2), 0), 3.0)
    ey = op("POWER", op("ABSOLUTE", op("DIVIDE", op("SUBTRACT", sep.outputs[1], y), 11.0), 0), 2.0)
    body = op("ADD", op("MULTIPLY", noise(0.035, 2, 0, 0.5), 1.7), op("MULTIPLY", noise(0.13, 8, 4), 1.0))
    body = op("SUBTRACT", body, op("ADD", op("MULTIPLY", ez, 0.5), op("MULTIPLY", ey, 0.35)))
    vol = N("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (1, 1, 1, 1)
    vol.inputs["Anisotropy"].default_value = 0.3
    fog = op("MULTIPLY", op("MAXIMUM", op("SUBTRACT", body, 1.27), 0.0), 3.6)
    L(fog, vol.inputs["Density"])
    vol.inputs["Emission Color"].default_value = rgb("#b9a48e")
    L(op("MULTIPLY", fog, 0.16), vol.inputs["Emission Strength"])
    L(vol.outputs[0], N("ShaderNodeOutputMaterial").inputs["Volume"])
    box(-w / 2, w / 2, y - 11, y + 11, at - h / 2, at + h / 2, m)


def snail(at, s=1.0):
    t = np.linspace(0, 3.1 * TAU, 150)
    r = 0.05 * np.exp(0.135 * t)
    sh = skin("shell", [(0.3, "#5e3a1c"), (0.55, "#b28a4e"), (0.8, "#d9bd84")], 5, 0.3, 0.05, None, 0.5, 0.2)
    p = np.c_[r * np.cos(t), 0.12 - 0.2 * np.linspace(1, 0, 150), r * np.sin(t)]
    spiral = tube(p, r * 0.46, sh, 20)
    flesh = skin("flesh", [(0.3, "#6d5a3c"), (0.7, "#a89068")], 4, 0.35, 0.3, None, 0.4, 0.5)
    b = np.linspace(0, 1, 30)
    body = tube(np.c_[-1.0 + 2.35 * b, 0 * b, -0.6 + 0.62 * np.clip((b - 0.72) / 0.28, 0, 1) ** 1.4], 0.03 + 0.17 * np.sin(np.pi * np.clip(b * 0.93 + 0.06, 0, 1)) ** 0.6, flesh, 16)
    horns = [tube([(1.27, y, 0.05), (1.38, y * 1.8, 0.28), (1.42, y * 2.4, 0.46)], 0.022, flesh, 8) for y in (-0.06, 0.06)]
    tips = [ball((1.42, y * 2.4, 0.47), 0.035, M("eye", "#1c1409", 0.2).m, n=12) for y in (-0.06, 0.06)]
    return group([spiral, body] + horns + tips, at, (0, 0, 0), s)


def opening():
    s = studio(exposure=0.1)
    kit.camera((0, -16, 2.6), (0, 0, 2.85), 43)
    kit.sky("#2c6a94", "#d8c9a4", 0.8, "#2c3324")
    ramp = next(n for n in s.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[2].position = 0.66
    kit.sun(-118, 34, 5.5, "#ffe0b0", 2.0)
    window_light((-8, -10, 9), (1, 0, 2), 4, 900)
    s.cycles.volume_bounces = 3
    P2 = kit.plants(green=[(0.0, "#10190d"), (0.4, "#1f2d15"), (0.75, "#39491f"), (1.0, "#5d6b30")])
    clouds()
    r = np.random.default_rng(5)

    def hill(x0, x1, y0, y1, f, a, b):
        m = M("hill", rough=1.0)
        m.color(m.ramp(m.noise(0.35, 7, 0.7), [(0.3, a), (0.7, b)]))
        kit.grid(x0, x1, y0, y1, 160, 60, f, m.m)

    hill(-80, 80, 34, 58, lambda X, Y: -3 + 5.0 * np.sin((Y - 34) / 24 * 1.5) + 2.2 * np.sin(X * 0.09 + 1) + 0.8 * np.sin(X * 0.23), "#2f453d", "#5d705c")
    hill(-50, 50, 14, 34, lambda X, Y: -4.6 + 3.2 * np.sin((Y - 14) / 20 * 1.5) + 1.4 * np.sin(X * 0.16 + 2.2), "#141d10", "#323d1e")
    with layer("trees"):
        for x, y, h in ((9.4, 13, 10.6), (11.2, 14, 8.4), (7.9, 15, 7.6), (-13.5, 17, 7.8)):
            kit.cypress(P2, (x, y, -3.4), h, 1.0)
        for x, y, z, k in ((-11.6, 13, 1.7, 3.3), (-8.4, 14.5, 0.2, 2.3), (-15, 15, 3.0, 3.2), (13.5, 12, -0.6, 3.0), (3.4, 16, -2.2, 2.4), (-3.6, 17, -2.3, 2.6), (0.3, 18, -2.4, 2.2)):
            kit.bush(P2, (x, y, z), (k * 1.25, k, k * 0.8), density=150)
            tube([(x + 0.2, y + 0.4, -6), (x - 0.1, y + 0.4, z + 0.4)], 0.22, oak("trunk", "#1c120a", "#4a321c"), 10)
    twine = M("twine", "#c9b58a", 0.9).m
    top = 9.2

    def string(nm, x, y, z):
        tube([(x, y, z), (x + 0.01, y, (z + top) / 2), (x, y, top)], 0.026, twine, 8)
        marks()[nm] = (x, y, top)

    with layer("sill"):
        stone = M("sill", rough=0.85)
        stone.color(stone.mul(stone.ramp(stone.noise(0.8, 8, 0.7), [(0.25, "#5a5142"), (0.7, "#a99a7e")]), stone.ramp(stone.noise(16, 4, 0.7), [(0.25, "#8f8f8f"), (0.6, "#ffffff")])))
        stone.bump(stone.noise(5, 9, 0.75), 0.6, 0.05)
        slab = box(-16, 16, -2.6, 1.6, -3, -0.35, stone.m, 0.07)
        drape(2.6, 8.6, -4.2, 1.2, 0.5, linen("linen", "#a89b83", "#f1e9d8"), [slab], 170, 55, 4, 1.3)
        lemon((-4.9, -1.2, 0.12), 1.0, (0.1, 1.45, -0.4), 5)
        pomegranate((4.6, -0.7, 0.55), 1.0, (0.5, -0.5, 0), 8)
        grapes((6.0, -1.3, 0.6), 0.9, 40, False, 8, (1.2, -0.4, 0.9), 1.4, 0.65)
        leaves([(-5.4, -0.7, -0.15, 2.5, 0.15), (-5.2, -0.6, -0.15, 3.3, 0.3), (5.3, -0.6, 0.6, 0.6, 0.4)], 1.2, True, 9)
    with layer("snail"):
        snail((-2.6, -1.9, 0.02), 0.62)
        marks()["snail"] = (-2.6, -1.9, -0.35)
    with layer("grapes"):
        grapes((-4.25, -0.6, 5.9), 1.35, 110, True, 3, (0, 0, 0), 2.3, 0.85)
        leaves([(-4.2, -0.6, 6.3, 2.7, 0.1), (-4.2, -0.7, 6.35, 0.2, 0.15), (-4.2, -0.8, 6.2, -1.2, -0.1)], 1.7, True, 5, 0.4, 0.75)
        string("grapes", -4.2, -0.6, 6.2)
    with layer("pear"):
        pear((-2.35, 0.1, 3.7), 0.95, (0, 0, 0.4), 1, 2)
        leaves([(-2.2, 0.1, 5.35, 0.4, 0.4)], 0.9, True, 3)
        string("pear", -2.1, 0.1, 5.5)
    with layer("quince"):
        g = skin("quince", [(0.25, "#8a7a1f"), (0.55, "#c9ab35"), (0.8, "#d9c468")], 1.2, 0.5, 0.1, "#6b4a1c")
        o = ball((0, 0, 0), 0.85, g, 0.98, 0.07, 6)
        o.location = (2.55, 0.2, 5.55)
        leaves([(2.6, 0.2, 6.35, 2.8, 0.2), (2.6, 0.2, 6.35, -0.5, 0.3)], 1.0, True, 6)
        string("quince", 2.6, 0.2, 6.3)
    with layer("pomegranate"):
        pomegranate((4.35, -0.8, 3.65), 1.25, (0, 0, 0.5), 12)
        leaves([(4.35, -0.8, 4.85, 0.2, 0.35), (4.35, -0.9, 4.8, 3.3, 0.2), (4.35, -1.0, 4.85, -1.4, 0.1), (4.35, -0.7, 4.9, 1.2, 0.5)], 1.35, True, 7, 0.4, 0.5)
        string("pomegranate", 4.35, -0.8, 4.7)
    with layer("lemon"):
        lemon((5.95, 0.4, 5.5), 1.15, (0, 0.12, 0.3), 3)
        leaves([(5.95, 0.4, 6.15, 0.5, 0.3), (5.95, 0.4, 6.15, 2.6, 0.4)], 1.1, True, 8)
        string("lemon", 5.95, 0.4, 6.15)
    with layer("yoyo"):
        # Seen face on, so the browser can spin it; the string is drawn there too.
        a = plastic("acid", ACID, 0.14)
        x, y, z = -0.95, -2.2, 1.15
        turn([(0, 0.0), (0.62, 0.0), (0.74, 0.05), (0.78, 0.16), (0.72, 0.28), (0.5, 0.33), (0.46, 0.29), (0.2, 0.27), (0.18, 0.3), (0, 0.32)], a, (x, y, z), (math.pi / 2, 0, 0))
        w = M("star", "#fbfde8", 0.3, Coat_Weight=0.5).m
        v = [(x, y - 0.34, z)]
        for i in range(10):
            q = 0.4 if i % 2 == 0 else 0.17
            t = i * TAU / 10 + math.pi / 2
            v.append((x + q * math.cos(t), y - 0.315, z + q * math.sin(t)))
        mesh("star", v, [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], w)
        marks()["yoyo"] = (x, y, z)
        marks()["yoyo_edge"] = (x + 0.78, y, z)
    return ["ground", "trees", "lemon", "quince", "pear", "sill", "snail", "pomegranate", "grapes", "yoyo"]


# ------------------------------------------------------------------ IV
def wheel(r, teeth, mat, at=(0, 0, 0), thick=0.06, spokes=5, pinion=None):
    """A clock wheel in the xz plane, facing -y."""
    c = bpy.data.curves.new("wheel", "CURVE")
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth = "2D", "BOTH", thick / 2, 0.006

    def ring(p):
        s = c.splines.new("POLY")
        s.points.add(len(p) - 1)
        for q, (x, y) in zip(s.points, p):
            q.co = (x, y, 0, 1)
        s.use_cyclic_u = True

    h = min(0.075, 2.2 * r / teeth)
    ring([((r + d) * math.cos(TAU * (i + f) / teeth), (r + d) * math.sin(TAU * (i + f) / teeth)) for i in range(teeth) for f, d in ((0, -h), (0.16, h * 0.6), (0.34, h * 0.6), (0.5, -h))])
    ro, ri = r * 0.8, r * 0.24
    for i in range(spokes):
        a0, a1 = TAU * i / spokes, TAU * (i + 1) / spokes
        g0, g1 = 0.05 * r / ro, 0.05 * r / ri
        ring([(ro * math.cos(t), ro * math.sin(t)) for t in np.linspace(a0 + g0, a1 - g0, 12)] + [(ri * math.cos(t), ri * math.sin(t)) for t in np.linspace(a1 - g1, a0 + g1, 6)])
    c.materials.append(mat)
    o = bpy.data.objects.new("wheel", c)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler = at, (math.pi / 2, 0, 0)
    parts = [o]
    if pinion:
        parts.append(turn([(0, -0.3), (pinion * 0.4, -0.3), (pinion * 0.4, -0.12), (pinion, -0.12), (pinion, 0.12), (pinion * 0.4, 0.12), (pinion * 0.4, 0.3), (0, 0.3)], mat, at, (math.pi / 2, 0, 0), n=24, sub=False))
    return parts


def disc(r, y0, y1, mat, edge=0.02, hole=0.0, n=128):
    p = [(hole, y0), (r - edge, y0), (r, y0 + edge), (r, y1 - edge), (r - edge, y1), (hole, y1)] + ([(hole, y0)] if hole else [])
    return turn(p, mat, (0, 0, 0), (-math.pi / 2, 0, 0), n=n, sub=False)


def numerals(r, y, mat, size=0.34):
    out = []
    for i, w in enumerate(["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]):
        c = bpy.data.curves.new("n", "FONT")
        c.body, c.size, c.align_x, c.align_y, c.extrude = w, size, "CENTER", "CENTER", 0.002
        c.materials.append(mat)
        o = bpy.data.objects.new("n", c)
        bpy.context.scene.collection.objects.link(o)
        a = i * TAU / 12
        o.location, o.rotation_euler, o.scale = (r * math.sin(a), y, r * math.cos(a)), (math.pi / 2, a, 0), (0.72, 1.25, 1)
        out.append(o)
    for i in range(60):
        a = i * TAU / 60
        q = 0.02 if i % 5 else 0.035
        out.append(ball(((r + 0.29) * math.sin(a), y, (r + 0.29) * math.cos(a)), q, mat, n=8))
    return out


def hand(l, w, mat, y, a):
    v = [(-0.03, -0.25), (0.03, -0.25), (0.028, l * 0.55), (w, l * 0.68), (0.02, l * 0.84), (0.0, l), (-0.02, l * 0.84), (-w, l * 0.68), (-0.028, l * 0.55)]
    o = mesh("hand", [(x, y, z) for x, z in v], [tuple(range(9))], mat)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.02
    o.rotation_euler = (0, a, 0)
    return o


def watch_parts():
    """Front to back: [(name, objects, place along the axis when taken apart)]. The dial faces -y, radius 1.6."""
    gold, brass, steel = metal("gold", "#b8862f", 0.2, 0.05), metal("brass", "#a8823c", 0.3, 0.05), metal("steel", "#8e9298", 0.22, 0.03)
    blue, ink = metal("blued", "#1c2f66", 0.2, 0.0), M("ink", "#15110c", 0.6).m
    enamel = M("enamel", "#ece6d4", 0.16, Coat_Weight=0.6, Subsurface_Weight=0.1).m
    ruby = M("ruby", "#a0102a", 0.05, Transmission_Weight=0.5, Coat_Weight=0.5).m
    parts = []
    glass = turn([(0, -0.34), (0.8, -0.3), (1.35, -0.2), (1.56, -0.1), (1.56, -0.06), (1.32, -0.16), (0.8, -0.26), (0, -0.3)], pane("crystal"), (0, 0, 0), (-math.pi / 2, 0, 0), n=120)
    parts.append(("crystal", [glass], -4.3))
    bezel = turn([(1.52, -0.16), (1.6, -0.2), (1.7, -0.16), (1.76, -0.04), (1.74, 0.1), (1.52, 0.1), (1.52, -0.16)], gold, (0, 0, 0), (-math.pi / 2, 0, 0), n=160)
    parts.append(("bezel", [bezel], -3.4))
    parts.append(("hands", [hand(1.22, 0.06, blue, -0.12, 1.05), hand(0.82, 0.09, blue, -0.09, -1.02), ball((0, -0.13, 0), 0.07, blue, 0.6)], -2.6))
    parts.append(("dial", [disc(1.52, 0.0, 0.05, enamel)] + numerals(1.06, -0.055, ink), -1.75))
    plate = [disc(1.48, 0.12, 0.22, brass, 0.02)]
    for x, z in ((-0.6, 0.5), (0.7, 0.55), (0.55, -0.65), (-0.55, -0.7), (0, 0.05)):
        plate.append(ball((x, 0.11, z), 0.075, ruby, 0.6, n=14))
    parts.append(("plate", plate, -0.8))
    train = wheel(0.62, 48, brass, (-0.55, 0.34, 0.42), 0.05, 5, 0.12) + wheel(0.44, 36, brass, (0.42, 0.36, 0.62), 0.05, 5, 0.09) + wheel(0.36, 30, steel, (0.72, 0.38, -0.1), 0.045, 4, 0.08)
    parts.append(("train", train, 0.15))
    # The part that was not there in 1660.
    cell = turn([(0, 0), (0.6, 0), (0.64, 0.04), (0.64, 0.2), (0.6, 0.24), (0.5, 0.24), (0.48, 0.27), (0, 0.27)], plastic("acid", ACID, 0.16), (-0.35, 0.5, -0.55), (math.pi / 2, 0, 0), n=80)
    plus = [box(-0.35 - 0.2, -0.35 + 0.2, 0.2, 0.235, -0.55 - 0.045, -0.55 + 0.045, ink), box(-0.35 - 0.045, -0.35 + 0.045, 0.2, 0.235, -0.55 - 0.2, -0.55 + 0.2, ink)]
    parts.append(("cell", [cell] + plus, 0.95))
    rim = wheel(0.52, 90, gold, (0.55, 0.5, -0.5), 0.07, 3)
    t = np.linspace(0, 5 * TAU, 220)
    hair = tube(np.c_[0.55 + (0.05 + 0.3 * t / t[-1]) * np.cos(t), 0.42 + 0 * t, -0.5 + (0.05 + 0.3 * t / t[-1]) * np.sin(t)], 0.008, blue, 6)
    parts.append(("balance", rim + [hair], 1.7))
    back = turn([(0, 0.95), (0.9, 0.9), (1.4, 0.72), (1.66, 0.42), (1.74, 0.12), (1.66, 0.1), (1.58, 0.4), (1.34, 0.64), (0.88, 0.82), (0, 0.86)], gold, (0, 0, 0), (-math.pi / 2, 0, 0), n=160)
    crown = turn([(0, 0), (0.16, 0), (0.16, 0.12), (0.26, 0.16), (0.27, 0.36), (0.2, 0.44), (0, 0.46)], gold, (0, 0.2, 1.72), n=32)
    ring_ = loop([(-0.22, 0.2, 2.02), (-0.42, 0.2, 2.35), (0, 0.2, 2.68), (0.42, 0.2, 2.35), (0.22, 0.2, 2.02)], 0.055, gold)
    parts.append(("case", [back, crown, ring_], 3.0))
    return parts


def works():
    """The watch alone, facing us, to be taken apart: see take_apart()."""
    s = studio((1100, 1100), 64, 0.75)
    kit.camera((0, -19, 0), (0, 0, 0), 76)
    window_light((-7, -9, 7), (0, 0, 0), 3.0, 1500)
    window_light((8, -4, -3), (0, 0, 0), 4.0, 420, "#9fb6cc")
    window_light((3, 8, 7), (0, 0, 0), 4.0, 900, "#ffd9a0")
    groups = [(group(p), y) for _, p, y in watch_parts()]
    root = bpy.data.objects.new("root", None)
    s.collection.objects.link(root)
    for g, _ in groups:
        g.parent = root
    return groups, root


def strap(at, rot, mat, face):
    """A digital watch, buckled round nothing. Its display is left empty: the browser tells it the time."""
    n = 80
    t = np.linspace(0.25, TAU - 0.25, n)
    v, f = [], []
    for a in t:
        w = 0.36 + 0.16 * abs(math.cos(a / 2)) ** 3
        c = np.array([0, -math.cos(a) * 0.9 + 0.9, math.sin(a) * 1.1])
        nrm = np.array([0, -math.cos(a) / 0.9, math.sin(a) / 1.1])
        nrm /= np.linalg.norm(nrm)
        for x, d in ((-w, 0), (-w * 0.94, 0.07), (w * 0.94, 0.07), (w, 0), (w * 0.94, -0.03), (-w * 0.94, -0.03)):
            v.append(c + (x, 0, 0) + nrm * d)
    f = [(i * 6 + k, (i + 1) * 6 + k, (i + 1) * 6 + (k + 1) % 6, i * 6 + (k + 1) % 6) for i in range(n - 1) for k in range(6)]
    band = mesh("strap", v, f, mat, smooth=True)
    body = box(-0.68, 0.68, -0.2, 0.12, -0.72, 0.72, mat, 0.13)
    bez = box(-0.52, 0.52, -0.235, -0.15, -0.5, 0.5, M("bez", "#15170f", 0.25, Coat_Weight=0.4).m, 0.05)
    lcd = box(-0.42, 0.42, -0.25, -0.2, -0.2, 0.28, face, 0.01)
    knobs = [box(sx * 0.7 - 0.05, sx * 0.7 + 0.05, -0.12, 0.0, z - 0.1, z + 0.1, metal("tin", "#b9b9b9", 0.25), 0.02) for sx in (-1, 1) for z in (0.36, -0.36)]
    g = group([band, body, bez, lcd] + knobs, at, rot)
    bpy.context.view_layer.update()
    from mathutils import Vector

    for nm, x, z in (("lcd_a", -0.42, 0.28), ("lcd_b", 0.42, 0.28), ("lcd_c", 0.42, -0.2), ("lcd_d", -0.42, -0.2)):
        marks()[nm] = tuple(g.matrix_world @ Vector((x, -0.255, z)))
    return g


def watch_scene():
    studio(exposure=0.25)
    kit.camera((0, -15, 5.3), (0, 0, 1.95), 43)
    window_light((-8.5, -7, 8), (2, 0, 1), 2.8, 1600)
    kit.lamp((9, -4, 4), 170, "#8fa3bd", 2.5)
    from still import wall

    wall(3.5, "#0e1118", "#39404d")
    top = box(-16, 16, -3.2, 3.0, -0.35, 0, oak("oak", "#1d1009", "#5b371d"), 0.04)
    heap = [top, ball((3.2, 0.9, 0.3), 1.25, oak("lump"), 0.8), ball((5.6, 0.2, 0.0), 0.9, oak("lump2"), 0.7)]
    drape(-0.8, 8.6, -5.0, 2.4, 1.9, velvet("blue", "#0a1230", "#28407f", 0.7), heap, 220, 60, 6, 1.4)
    hanging(5.4, 10.4, 7.6, 2.4, velvet("umber", "#160d08", "#4a3018", 0.4), lambda u: 8.5 + 0 * u, 7, 9, swag=0.9, depth=0.4)
    for b in heap[1:]:
        b.hide_render = True
    with layer("back"):
        book((-3.9, 0.9, 0.02), 3.0, 2.3, 0.55, 0.2, "#4d2a1c")
        book((-3.8, 0.9, 0.58), 2.6, 1.9, 0.4, -0.12, "#8a7440")
    with layer("watch"):
        parts = [x for _, p, _ in watch_parts() for x in p]
        group(parts, (3.0, -1.05, 1.95), (-0.5, 0.06, -0.22), 1.02)
        gold = bpy.data.materials["gold"]
        # Its chain, link by link, down the velvet.
        p = np.array([(3.55, -0.2, 3.9), (4.6, -0.5, 3.0), (5.2, -1.2, 1.75), (4.7, -2.2, 0.95), (3.6, -2.75, 0.75), (2.4, -2.85, 0.68), (1.6, -3.3, 0.3), (1.35, -3.6, -0.9), (1.3, -3.65, -2.4)])
        q = np.concatenate([np.linspace(p[i], p[i + 1], 40, endpoint=False) for i in range(len(p) - 1)])
        for _ in range(60):
            q[1:-1] = (q[:-2] + q[2:]) / 2 * 0.5 + q[1:-1] * 0.5
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        for i, l in enumerate(np.arange(0, d[-1], 0.17)):
            c = np.array([np.interp(l, d, q[:, k]) for k in range(3)])
            e = np.array([np.interp(min(l + 0.05, d[-1]), d, q[:, k]) for k in range(3)]) - c
            a = np.linspace(0, TAU, 14)
            ob = tube(np.c_[0.075 * np.sin(a), 0 * a, 0.125 * np.cos(a)], 0.026, gold, 6)
            ob.location = c
            ob.rotation_euler = kit.euler_from_z(np.array([e]), (i % 2) * math.pi / 2)[0]
    with layer("digital"):
        lcd = M("lcd", "#8d9a7c", 0.2, Coat_Weight=0.5).m
        strap((-1.05, -2.1, 1.0), (-0.28, 0.0, 0.3), plastic("acid", ACID, 0.35), lcd)
    return ["ground", "back", "watch", "digital"]


EXTRA = {"opening": opening, "watch": watch_scene}
