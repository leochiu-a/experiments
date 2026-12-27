"""The large pictures: blender -b -P scenes.py -- --view pot|barrow|door14|door16|ledger --out FILE [--scale .3] [--samples 32]

ledger needs --page PAGE.png, the two written pages as one picture (scripts/ledger.mjs)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
import things as T  # noqa: E402  (puts still.py on the path)
import still  # noqa: E402
from still import M, TAU, box, grey, group, kit, loop, mesh, mix, obj, tube, turn  # noqa: E402

o = kit.args()
view = o["view"]


def pot():
    """The kitchen at No. 9, late. Everything bright is right of the middle: words stand on the left."""
    s = still.studio((2000, 2400), 160)
    s.render.film_transparent = False
    still.wall(4.5, "#14100d", "#3a2f24")
    top = kit.wood("table", "#24130a", "#5a3820", 0, 0.38)
    for i in range(7):
        box(-14, 14, -5.5 + i * 1.5, -4.02 + i * 1.5, -0.4, 0, top, 0.04).location.z -= 0.004 * (i % 3)
    can = T.casserole("#17479c", None, 1.0)
    can.location, can.scale, can.rotation_euler = (1.15, 0.7, 0), (1.45, 1.45, 1.45), (0, 0, 0.35)
    linen = still.linen("cloth", "#6f2318", "#a53b28", 0.25)
    board = box(-0.6, 3.4, -3.7, -1.9, 0, 0.22, kit.wood("board", "#7a5230", "#b98a55", 0, 0.5), 0.05)
    board.rotation_euler = (0, 0, -0.12)
    under = box(-14, 14, -5.5, 5, -0.6, 0, None)
    under.hide_render = True
    still.drape(2.0, 5.9, -8.6, -1.6, 1.1, linen, [under, board], 110, 80, 4, 0.5, 0.05)
    for at, sc, rot, k in (((-0.2, -2.55, 0.62), 0.95, (0.2, 1.4, 0.4), 1), ((0.75, -3.05, 0.66), 0.9, (1.4, 0.2, 1.1), 2), ((-1.75, -1.1, 0.42), 0.92, (0.4, 1.3, 2.2), 3)):
        still.lemon(at, sc, rot, k)
    rind = M("rind", rough=0.36, Subsurface_Weight=0.1, Subsurface_Scale=0.1, Coat_Weight=0.25)
    rind.color(rind.ramp(rind.noise(1.1, 5, 0.6, obj(rind)), [(0.25, "#c08f16"), (0.7, "#e8c534")])).bump(rind.noise(16, 3, 0.6, obj(rind)), 0.25, 0.03)
    for ob in bpy.context.scene.objects:
        if ob.type == "MESH" and ob.data.materials and ob.data.materials[0] and ob.data.materials[0].name.startswith("lemon"):
            ob.modifiers.remove(ob.modifiers["d"])
            ob.data.materials[0] = rind.m
    # Peel that hangs over the edge of the board.
    q = np.linspace(0, 1, 90)
    a = q * 9.5
    r = 0.5 - 0.16 * q
    path = np.c_[1.75 + np.cos(a) * r + 0.3 * q, -3.25 - 0.9 * q + np.sin(a) * r, 0.62 - 0.55 * q + 0.06 * np.sin(a * 2)]
    u = np.array([0, 0, 1.0])
    v = np.concatenate([path + u * 0.15, path - u * 0.15])
    n = len(path)
    peel = mesh("peel", v, [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], rind.m, smooth=True)
    peel.modifiers.new("t", "SOLIDIFY").thickness = 0.05
    still.candlestick((4.35, 2.3, 0), T.brass(), 1.35)
    still.group([still.candle((0, 0, 0), 1.8)], (4.35, 2.3, 2.95))
    still.grapes((-1.2, 0.2, 0.55), 0.95, 46, True, 5, (1.35, 0, 0.7))
    still.window_light((-10, -7, 11), (1.4, 0, 1.2), 3.4, 4300, "#ffe2b8")
    still.window_light((8, -3, 6), (1, 0, 1), 5, 420, "#8fb0e0")
    kit.camera((-0.1, -19, 7.0), (0.0, 0, 2.55), 62, focus=19.3, fstop=1.4)


def barrow():
    """The top of the field behind Pottle Row, a good while after anybody came. Rain on its way."""
    s = kit.reset(2000, 2200, 150, False, 0.1)[0]
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    sky = M("scratch")  # its helpers build nodes; the world has a tree of its own
    n, l = w.node_tree.nodes, w.node_tree.links

    def node(kind, **k):
        x = n.new("ShaderNode" + kind)
        for a, b in k.items():
            x.inputs[a].default_value = b if a in x.inputs else None
        return x

    co, sep, div, add = node("TexCoord"), node("SeparateXYZ"), n.new("ShaderNodeVectorMath"), n.new("ShaderNodeMath")
    l.new(co.outputs["Generated"], sep.inputs[0])
    add.inputs[1].default_value = 0.3
    l.new(sep.outputs[2], add.inputs[0])
    div.operation = "DIVIDE"
    comb = node("CombineXYZ")
    l.new(co.outputs["Generated"], div.inputs[0])
    for i in range(3):
        l.new(add.outputs[0], comb.inputs[i])
    l.new(comb.outputs[0], div.inputs[1])
    big, small = node("TexNoise", Scale=1.5, Detail=12.0, Roughness=0.58, Distortion=0.25), node("TexNoise", Scale=0.7, Detail=3.0)
    for t in (big, small):
        l.new(div.outputs[0], t.inputs["Vector"])

    def ramp(src, stops):
        r = n.new("ShaderNodeValToRGB")
        e = r.color_ramp.elements
        while len(e) < len(stops):
            e.new(0.5)
        for x, (p, c) in zip(e, stops):
            x.position, x.color = p, kit.rgb(c)
        l.new(src, r.inputs[0])
        return r.outputs[0]

    def blend(f, a, b, kind="MIX"):
        x = n.new("ShaderNodeMix")
        x.data_type, x.blend_type = "RGBA", kind
        if hasattr(f, "links"):
            l.new(f, x.inputs[0])
        else:
            x.inputs[0].default_value = f
        l.new(a, x.inputs[6])
        l.new(b, x.inputs[7])
        return x.outputs[2]

    height = n.new("ShaderNodeMapRange")
    height.inputs[1].default_value, height.inputs[2].default_value = 0.0, 0.6
    l.new(sep.outputs[2], height.inputs[0])
    blue = ramp(height.outputs[0], [(0, "#d9cfb6"), (0.22, "#9fb3bb"), (1, "#3f6480")])
    cloud = blend(1.0, ramp(big.outputs[0], [(0.44, "#efe4cd"), (0.56, "#a7a8a6"), (0.72, "#565f68")]), ramp(small.outputs[0], [(0.35, "#8f9498"), (0.62, "#ffffff")]), "MULTIPLY")
    out = blend(ramp(big.outputs[0], [(0.42, "#000000"), (0.52, "#ffffff")]), blue, cloud)
    l.new(out, n["Background"].inputs[0])
    n["Background"].inputs[1].default_value = 0.55
    s.world = w

    hill = lambda X, Y: 0.10 * np.sin(X * 0.55 + 1) + 0.12 * np.sin(Y * 0.33) - 0.0022 * np.maximum(0, Y - 6) ** 1.7 + 0.5 * np.exp(-((X + 26) / 16) ** 2 - ((Y - 45) / 14) ** 2) * 6  # noqa: E731
    g = M("ground", rough=1.0)
    g.color(g.ramp(g.noise(0.22, 9, 0.68), [(0.3, "#3b4420"), (0.5, "#66662f"), (0.7, "#8a7d43")]))
    g.bump(g.noise(3, 8, 0.7), 0.7, 0.12)
    kit.grid(-60, 60, -6, 90, 240, 200, hill, g.m)
    P = kit.plants()
    r = np.random.default_rng(3)

    def grass(x0, x1, y0, y1, n, size, kind="grass", keep=lambda x, y: x < 1e9):
        p = np.c_[r.uniform(x0, x1, n), r.uniform(y0, y1, n)]
        p = p[keep(p[:, 0], p[:, 1])]
        kit.scatter(np.c_[p, hill(p[:, 0], p[:, 1])], np.c_[r.normal(0, 0.12, (len(p), 2)), r.uniform(0, TAU, len(p))], r.uniform(0.6, 1.4, len(p)) * size, P[kind])

    away = lambda x, y: ((x - 0.5) / 1.6) ** 2 + ((y - 0.4) / 0.95) ** 2 > 1  # noqa: E731
    grass(-3, 3.6, -3.4, 4, 42000, 1.7)
    grass(-3, 3.6, -3.4, 4, 7000, 3.4, "grass", away)
    grass(-9, 10, 4, 14, 26000, 5.0)
    grass(-26, 28, 14, 40, 16000, 9.0)
    grass(-2.6, 3, -1.8, 5, 60, 0.75, "spike", lambda x, y: away(x, y) & (x > 0.9))
    for x, y, h in ((-24, 52, 7), (-20, 54, 9), (-16, 55, 6), (12, 60, 6), (17, 58, 8), (22, 61, 7), (28, 60, 9)):
        for _ in range(7):
            q = r.normal(0, 1.7, 2)
            kit.bush(P, (x + q[0], y + q[1], float(hill(x, y)) + h * 0.3 + r.normal(0, 1.1)), (2.6, 2.2, r.uniform(2.0, 3.2)), "olive", 70)
        tube([(x, y, float(hill(x, y))), (x + 0.2, y, h * 0.3)], 0.3, P["mats"]["stem"])
    b = T.wheelbarrow()
    b.scale, b.location, b.rotation_euler = (0.34,) * 3, (0.55, 0.5, float(hill(0.6, 0.5)) - 0.04), (0, 0, -0.5)
    water = M("water", "#27302c", 0.03, IOR=1.33)
    pond = mesh("rain", [(-1.4, -1.02, 2.4), (1.6, -0.82, 2.4), (1.6, 0.82, 2.4), (-1.4, 1.02, 2.4)], [(0, 1, 2, 3)], water.m)
    pond.parent = b
    d = duck()
    d.parent, d.location, d.scale, d.rotation_euler = b, (0.2, 0.1, 2.42), (0.95,) * 3, (0, 0, 2.7)
    kit.sun(-128, 17, 4.2, "#ffcf94", 1.2)
    kit.camera((-0.5, -6.2, 1.5), (0.0, 0, 1.12), 44, focus=6.4, fstop=2.0)


def duck():
    """A mallard at rest on the water."""
    f = still.Field((-1.6, -0.8, -0.5), (1.3, 0.8, 1.6), 0.03)
    f.add(f.egg((-0.1, 0, 0.12), (0.92, 0.52, 0.42), (0, 0.08, 0))).add(f.egg((-0.95, 0, 0.32), (0.4, 0.24, 0.13), (0, 0.45, 0)), 0.2)
    f.add(f.rod((0.55, 0, 0.35), (0.72, 0, 0.95), 0.22, 0.16), 0.2).add(f.egg((0.82, 0, 1.08), (0.27, 0.2, 0.2)), 0.08)
    m = M("feathers", rough=0.55, Sheen_Weight=0.3)
    s = m.node("SeparateXYZ")
    m.link(obj(m), s.inputs[0])
    body = m.ramp(m.noise(7, 6, 0.7, obj(m), 1.2), [(0.35, "#6d655a"), (0.6, "#b5aa98")])
    neck = m.ramp(s.outputs[2], [(0.62, "#4a2a1a"), (0.66, "#f1ece0"), (0.71, "#f1ece0"), (0.735, "#0f4a35")])
    m.color(mix(m, m.ramp(s.outputs[0], [(0.36, "#000000"), (0.44, "#ffffff")]), body, neck))
    parts = [f.mesh("duck", m.m), turn([(0, -0.3), (0.09, -0.25), (0.1, 0), (0.12, 0.2)], M("bill", "#c79a2d", 0.4).m, (1.2, 0, 1.03), (0, -math.pi / 2, 0), n=24)]
    parts[1].scale = (0.55, 1, 1)
    parts += [still.ball((0.9, k * 0.17, 1.13), 0.035, M("eye", "#080808", 0.05).m, n=14) for k in (-1, 1)]
    return group(parts)


def door(number, color, wear, props):
    """A front door on Pottle Row. Metres."""
    kit.reset(960, 1300, 130, False, 0.15)
    brick = kit.stone("brick", 0.225, 0.075, ("#8a4632", "#a65d42"), "#b9a994", 0.9, 0.007)
    stone = kit.plaster("lintel", ("#cfc6b3", "#e6dfd0"))
    p, white, b = T.paint(color, 0.3, wear, 0.7), T.paint("#ebe5d6", 0.4, "#a59a86", 0.7), T.brass()
    parts = [box(-4, -0.62, 0, 0.3, 0, 4.2, brick), box(0.62, 4, 0, 0.3, 0, 4.2, brick), box(-0.62, 0.62, 0, 0.3, 2.78, 4.2, brick), box(-0.78, 0.78, -0.05, 0.1, 2.72, 2.94, stone, 0.01)]
    for x0, x1, z0, z1 in ((-0.62, -0.5, 0.1, 2.74), (0.5, 0.62, 0.1, 2.74), (-0.62, 0.62, 2.62, 2.74), (-0.5, 0.5, 2.14, 2.24)):
        box(x0, x1, 0.06, 0.24, z0, z1, white, 0.012)
    box(-0.5, 0.5, 0.16, 0.22, 0.12, 2.14, p, 0.004)
    for x0, x1, z0, z1 in ((-0.4, -0.05, 1.16, 1.98), (0.05, 0.4, 1.16, 1.98), (-0.4, -0.05, 0.3, 0.9), (0.05, 0.4, 0.3, 0.9)):
        for q0, q1, r0, r1 in ((x0, x1, z0, z0 + 0.028), (x0, x1, z1 - 0.028, z1), (x0, x0 + 0.028, z0, z1), (x1 - 0.028, x1, z0, z1)):
            box(q0, q1, 0.135, 0.17, r0, r1, p, 0.008)
        box(x0 + 0.07, x1 - 0.07, 0.145, 0.17, z0 + 0.07, z1 - 0.07, p, 0.012)
    box(-0.5, 0.5, 0.18, 0.19, 2.24, 2.62, kit.glass("fan", "#6b7a80", 0.03, 0.35))
    box(-0.5, 0.5, 0.23, 0.24, 2.24, 2.62, M("hall", "#4a3a26").m)
    for x in (-0.24, 0.24):
        box(x - 0.012, x + 0.012, 0.15, 0.2, 2.24, 2.62, white)
    box(-0.14, 0.14, 0.125, 0.165, 0.98, 1.05, b, 0.008)
    turn([(0, 0), (0.035, 0), (0.028, 0.025), (0.045, 0.05), (0.03, 0.075), (0, 0.08)], b, (0.44, 0.16, 1.03), (math.pi / 2, 0, 0))
    T.ring(0.06, 0.011, b, 0, "xz", (0, 0.13, 1.62))
    turn([(0, 0), (0.035, 0.0), (0.03, 0.03), (0, 0.04)], b, (0, 0.165, 1.69), (math.pi / 2, 0, 0))
    c = bpy.data.curves.new("no", "FONT")
    c.body, c.size, c.extrude, c.align_x, c.bevel_depth = str(number), 0.24, 0.008, "CENTER", 0.002
    c.materials.append(b)
    t = bpy.data.objects.new("no", c)
    t.location, t.rotation_euler = (0, 0.15, 2.35), (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(t)
    box(-0.8, 0.8, -0.42, 0.1, 0, 0.12, stone, 0.015)
    flag = kit.stone("flags", 0.7, 0.5, ("#8d8778", "#a39c8b"), "#5f5a4e", 0.85, 0.008)
    box(-5, 5, -5, 0.3, -0.1, 0, flag)
    props(kit.plants())
    kit.sky("#8fb0cc", "#dfe4e2", 0.75)
    kit.sun(222, 40, 3.4, "#ffe2b8", 1.0)
    kit.camera((0.12, -5.3, 1.5), (0.0, 0, 1.4), 64, focus=5.3, fstop=4)


def potted(P, at, size, clay="#a7583a", bloom=None):
    turn([(0, 0), (0.11, 0), (0.15, 0.24), (0.17, 0.24), (0.17, 0.3), (0.14, 0.3), (0.13, 0.25), (0, 0.25)], M("clay", clay, 0.85).m, at)
    kit.bush(P, (at[0], at[1], at[2] + 0.3 + size * 0.5), size, "bush", 420, bloom)


def fourteen(P):
    potted(P, (-0.72, -0.2, 0.12), 0.3, bloom="bloom")
    h = T.hat("#d9b978", "#22334a")
    h.scale, h.location, h.rotation_euler = (0.075,) * 3, (0.42, 0.1, 1.05), (math.pi / 2 - 0.15, 0.25, 0)
    c = T.can("#4f7d3a")
    c.scale, c.location, c.rotation_euler = (0.1,) * 3, (0.86, -0.42, 0.0), (0, 0, 2.6)


def sixteen(P):
    u = T.umbrella("#1f3d33", "#1f3d33", 0.0)
    u.scale, u.location, u.rotation_euler = (0.13,) * 3, (-0.88, -0.55, 0.42), (1.25, 0.2, -0.5)
    b = T.boots("#2f5a3a")
    b.scale, b.location, b.rotation_euler = (0.09,) * 3, (0.5, -0.2, 0.12), (0, 0, 0.4)
    potted(P, (0.95, -0.3, 0.0), 0.34)


def ledger():
    """The register, open, photographed from straight above on black cloth."""
    s = kit.reset(2600, 1960, 110, False, 0.0, "AgX - Base Contrast")[0]
    still_black = kit.fabric("black", "#0b0a0a", 90)
    box(-20, 20, -20, 20, -1, -0.6, still_black)
    hide = T.enamel("#5a2018", "#2a100b")
    box(-4.85, 4.85, -3.62, 3.62, -0.6, -0.42, kit.fabric("hide", "#5a2018", 50), 0.06)
    paper = M("page", rough=0.92)
    im = paper.node("TexImage")
    im.image = bpy.data.images.load(str(Path(o["page"]).resolve()))
    im.extension = "EXTEND"
    uv = paper.node("UVMap")
    paper.link(uv.outputs[0], im.inputs[0]).color(im.outputs[0])
    paper.bump(paper.noise(2.2, 5, 0.6), 0.25, 0.03)
    # Two pages that rise towards the fold, over a block of older leaves.
    nx, ny = 160, 40
    x, y = np.meshgrid(np.linspace(-4.6, 4.6, nx), np.linspace(-3.4, 3.4, ny))
    a = np.abs(x) / 4.6
    z = 0.42 * np.sin(np.clip(a * 1.08, 0, 1) * math.pi) ** 0.8 * (1 - 0.55 * a) - 0.02 * a + 0.012 * np.sin(y * 1.7 + x)
    for k in range(7):
        q = k * 0.055
        f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
        old = M(f"leaf{k}", "#d9cba6", 0.95).m
        me = mesh("sheet", np.c_[(x * (1 + 0.004 * k)).ravel(), (y * (1 + 0.003 * k)).ravel(), (z - q).ravel()], f, paper.m if k == 0 else old, smooth=True)
        if k == 0:
            lay = me.data.uv_layers.new(name="UVMap")
            co = np.zeros(len(me.data.loops), np.int32)
            me.data.loops.foreach_get("vertex_index", co)
            u = np.c_[(x.ravel() + 4.6) / 9.2, (y.ravel() + 3.4) / 6.8]
            lay.data.foreach_set("uv", u[co].astype(np.float32).ravel())
    rib = M("ribbon", "#8d1f1c", 0.6, Sheen_Weight=0.5).m
    v = [(px, py, 0.3 if py > -3.45 else -0.3) for py in np.linspace(3.45, -4.3, 60) for px in (-0.06 + 0.03 * math.sin(py * 1.4), 0.1 + 0.03 * math.sin(py * 1.4))]
    mesh("ribbon", v, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(59)], rib, smooth=True)
    still.window_light((-9, 5, 12), (0, 0, 0), 5, 1500, "#fff0d8")
    still.window_light((8, -6, 12), (0, 0, 0), 9, 420, "#e8eeff")
    c = kit.camera((0, 0, 40), (0, 0.001, 0), 50)
    c.data.type, c.data.ortho_scale = "ORTHO", 10.6


{"pot": pot, "barrow": barrow, "ledger": ledger, "door14": lambda: door(14, "#1f4a3b", "#8fa08c", fourteen), "door16": lambda: door(16, "#b0402c", "#5d2a20", sixteen)}[view]()
kit.render(o, "out.png")
