"""Every picture on the page. blender -b -P shots.py -- --shot hero --race 1 --out hero-race.png [--scale 0.3] [--samples 32]"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import liveries  # noqa: E402
import snail  # noqa: E402
from snail import M, TAU, kit  # noqa: E402

R = np.random.default_rng(8)
o = kit.args()
SHELLS = ["works", "gingham", "wasp", "bathroom", "beach", "rain", "wallpaper", "flagged", "cabbage", "liquorice", "moon", "brass"]


# ---------------------------------------------------------------- places
def garden(far="#1d3a26", lights=("#ffd98a", "#ffe9bf"), n=260, y=(24, 60), glow=6.0, leaves=("#23512b", "#3f7a3a", "#7da14a")):
    """A garden out of focus: leaves as big soft balls, and spots of light."""
    mats = [M("leaf%d" % i, c, 0.7).m for i, c in enumerate(leaves)]
    lamps = [kit.glow("spot%d" % i, c, glow) for i, c in enumerate(lights)]
    for _ in range(n):
        yy = R.uniform(*y)
        lit = R.random() < 0.16
        b = kit.ball((R.uniform(-1, 1) * (yy + 6) * 0.6, yy, R.uniform(-5, 22)), R.uniform(0.2, 0.45) if lit else R.uniform(0.9, 3.4), lamps[R.integers(len(lamps))] if lit else mats[R.integers(3)])
        b.scale = (1, 0.4, 1)
    kit.box(-90, 90, 62, 62.2, -30, 70, M("far", far, 0.9).m)


def moss(mat="#3f6b2c", n=2600, x=(-4, 4), y=(-3, 4), z=0.0, size=0.05):
    m = kit.leaf_mat("moss", [(0, "#2c5020"), (0.5, "#4f7d2f"), (1, "#8fae4a")])
    proto = kit.ball((0, 0, -50), 1, m)
    for _ in range(n):
        q = proto.copy()
        q.location = (R.uniform(*x), R.uniform(*y), z)
        s = size * R.uniform(0.5, 1.9)
        q.scale = (s, s, s * 0.8)
        bpy.context.scene.collection.objects.link(q)


def stone_top(color=("#8d877c", "#b9b2a4"), wet=0.0):
    m = M("stone", rough=0.85 - 0.6 * wet)
    m.color(m.ramp(m.noise(1.2, 9, 0.7), [(0.3, color[0]), (0.65, color[1])]))
    m.bump(m.noise(6, 9, 0.7), 0.5, 0.06)
    return m.m


def slab(x0, x1, y0, y1, z0, z1, mat, soft=0.06):
    b = kit.box(x0, x1, y0, y1, z0, z1, mat, bevel=soft)
    b.modifiers[0].segments = 4
    return b


def pot(at, r=1.0, h=1.2, down=False):
    clay = M("clay", rough=0.8)
    clay.color(clay.ramp(clay.noise(1.6, 7, 0.65), [(0.3, "#a9532f"), (0.65, "#cf7a4c")]))
    clay.bump(clay.noise(30, 4), 0.15, 0.01)
    p = [(0.0, 0.0), (r * 0.72, 0.0), (r * 0.74, 0.02), (r * 0.93, h * 0.74), (r * 1.03, h * 0.75), (r * 1.06, h * 0.78), (r * 1.09, h * 0.98), (r * 1.05, h), (r * 0.95, h), (r * 0.9, h * 0.8), (0, h * 0.76)]
    if down:
        p = [(a, h - b) for a, b in p][::-1]
    return kit.lathe(p, clay.m, at, 96)


def cup(at, s=1.0):
    """An egg cup with a bottle cap for a base: the trophy."""
    gold = M("gold", "#e2b04a", 0.16, Metallic=1.0)
    p = [(0, 0), (0.42, 0), (0.44, 0.03), (0.42, 0.08), (0.2, 0.12), (0.09, 0.22), (0.08, 0.34), (0.13, 0.42), (0.3, 0.5), (0.41, 0.66), (0.44, 0.86), (0.46, 0.98), (0.44, 1.0), (0.41, 0.86), (0.3, 0.62), (0, 0.54)]
    kit.lathe(p, gold.m, at, 96, scale=s)
    for q in (-1, 1):
        t = np.linspace(-1.9, 1.4, 40)
        kit.tube(np.stack([q * (0.42 + 0.2 * np.cos(t)) * s + at[0], t * 0 + at[1], (0.76 + 0.2 * np.sin(t)) * s + at[2]], -1), 0.028 * s, gold.m, 10)


def wall(color, y=5.0):
    """A seamless coloured backdrop: floor, a curve and a wall."""
    t = np.linspace(0, math.pi / 2, 24)
    prof = [(-12, 0.0)] + [(y - 3 + 3 * math.sin(a), 3 - 3 * math.cos(a)) for a in t] + [(y, 16)]
    v = [(x, a, b) for a, b in prof for x in (-30, 30)]
    f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    kit.mesh("wall", v, f, M("wall", color, 0.9).m, smooth=True)


def spin(parts, yaw, at=(0, 0, 0), s=1.0):
    """Turn a whole animal about the vertical and put it somewhere."""
    e = bpy.data.objects.new("e", None)
    bpy.context.scene.collection.objects.link(e)
    for q in parts["body"] + parts["shell"] + parts["kit"]:
        q.parent = e
    e.rotation_euler, e.location, e.scale = (0, 0, yaw), at, (s, s, s)
    return e


def start(w, h, clear, exposure=0.0, samples=96):
    kit.reset(w, h, samples, clear, exposure)


# ---------------------------------------------------------------- shots
def hero():
    """The same frame three times: bare, dressed, and only the outlines of what he wears."""
    start(1700, 1700, True, samples=160)
    race, ghost = o.get("race") == "1", o.get("ghost") == "1"
    a = snail.otis("works" if race else "bare", race or ghost, shell_yaw=-1.12, shell_size=1.75, shell_at=(0.35, 1.15, 2.15))
    snail.studio()
    if ghost:
        m = M("ghost")
        lw = m.node("LayerWeight")
        lw.inputs[0].default_value = 0.35
        p = m.node("Math", operation="POWER")
        p.inputs[1].default_value = 2.2
        m.link(lw.outputs["Facing"], p.inputs[0])
        e, t, x = m.node("Emission"), m.node("BsdfTransparent"), m.node("MixShader")
        e.inputs[0].default_value = kit.rgb("#5c6a63")
        m.link(p.outputs[0], x.inputs[0]).link(t.outputs[0], x.inputs[1]).link(e.outputs[0], x.inputs[2])
        m.link(x.outputs[0], m.n["Material Output"].inputs[0])
        for q in a["body"]:
            q.hide_render = True
        for q in a["kit"] + a["shell"]:
            q.data.materials.clear()
            q.data.materials.append(m.m)
    kit.camera((-0.5, -9, 2.45), (0.1, 0, 2.2), lens=97)


def pair():
    """Left: dressed, looking right. Right: bare, looking left."""
    start(1500, 1500, True, samples=128)
    race = o.get("race") == "1"
    snail.otis("works" if race else "bare", race, flip=race, shell_yaw=0.25 if race else -0.25, look=(-0.7 if race else 0.7, 0))
    snail.studio()
    s = -1 if race else 1
    kit.camera((s * 10, -2.2, 2.5), (0, 0.55, 1.95), lens=88)


def turn():
    """One turn of the dressed animal: --frames N, writes out-00.png and so on."""
    start(760, 760, True, samples=40)
    e = spin(snail.otis("works", True), 0)
    snail.studio()
    kit.camera((0, -11, 3.2), (0, 0, 1.85), lens=74)
    n = int(o.get("frames", 36))
    for i in range(n):
        a = i / n * TAU + 0.35
        e.rotation_euler = (0, 0, a)
        e.location = (0.7 * math.sin(a), -0.7 * math.cos(a), 0)
        bpy.context.scene.render.filepath = "%s-%02d.png" % (o["out"], i)
        bpy.context.scene.render.resolution_percentage = int(float(o.get("scale", 1)) * 100)
        bpy.ops.render.render(write_still=True)


def shells():
    """Cut-outs of the shells alone, one file each."""
    start(720, 720, True, samples=72)
    snail.studio(key=700, fill=300, world=0.4)
    kit.camera((7.5, -5.2, 1.9), (0, 0, 0.0), lens=84)
    for name in o.get("only", ",".join(SHELLS)).split(","):
        s = snail.shell(name, 1.42)
        s.rotation_euler = (0, 0.05, -0.1)
        for l in bpy.data.objects:
            if l.type == "LIGHT" and "down" not in l:
                l.location.z -= 1.9
                l["down"] = 1
        bpy.context.scene.render.filepath = "%s-%s.png" % (o["out"], name)
        bpy.context.scene.render.resolution_percentage = int(float(o.get("scale", 1)) * 100)
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(s)


BACK = dict(works="#0f3a30", gingham="#e8b9a4", wasp="#2b2b2b", bathroom="#2d6f66", beach="#5aa9d6", rain="#8f9bb3", wallpaper="#a5532f", flagged="#b9b2a0", cabbage="#3d2a4a", liquorice="#e05a94", moon="#20222c", brass="#6b1f2a")


def worn():
    """Each shell on his back, in front of a coloured wall."""
    name = o["name"]
    start(720, 720, False, samples=72)
    k = list(SHELLS).index(name)
    snail.otis(name, True, shell_yaw=-0.75, shell_size=1.6, shell_at=(0.25, 1.1, 1.95), look=((-0.3, 0.3, 0.0)[k % 3], (0.1, -0.2, 0.2)[k % 3]), turn=(0.3, -0.25, 0.0)[k % 3])
    wall(BACK[name])
    snail.studio(key=1100, fill=300, rim=900, world=0.25)
    kit.camera(((2.6, 1.2, 3.4)[k % 3], -9, 2.7), (0.25, 0, 2.15), lens=72, focus=9, fstop=0.3)


def wide():
    """The workshop at night: a shelf of shells, and one of them close to the lens."""
    start(2200, 1500, False, exposure=0.2, samples=140)
    kit.sky("#20304a", "#2c3b50", 0.12, "#101014")
    board = kit.wood("board", "#3b2415", "#7a4f2e", 0, 0.45)
    kit.box(-14, 14, 4.2, 4.5, -4, 14, kit.wood("back", "#23180f", "#4a3120", 0, 0.7))
    for z in (-0.12, 3.75, 7.4):
        kit.box(-12, 12, 1.6, 4.3, z - 0.16, z, board, bevel=0.03)
    kit.box(-14, 14, -8, 1.6, -0.3, -0.28, kit.wood("bench", "#4a2f1c", "#8a5b36", 0, 0.4))
    row = ["wasp", "bathroom", "moon", "gingham", "liquorice", "rain", "beach", "cabbage", "flagged", "wallpaper"]
    for i, name in enumerate(row):
        up = i >= 5
        s = snail.shell(name, 1.25)
        s.location = (-6.4 + (i % 5) * 3.1 + (0.5 if up else 0), 2.75, (3.75 if up else -0.12) + 1.18)
        s.rotation_euler = (0, 0, -1.25 + 0.25 * math.sin(i * 2.1))
    a = snail.otis("bare", False, shell_yaw=-0.9, look=(-0.55, 0.0), turn=-0.2)
    spin(a, -0.25, (1.7, -2.4, -0.28))
    f = snail.shell("works", 1.75)
    f.location, f.rotation_euler = (-2.2, -4.0, 1.35), (0, 0.1, -1.0)
    kit.lamp((-3.2, -4.5, 6.5), 900, "#ffd7a1", 1.2, None, "AREA")
    kit.lamp((5.5, -4.5, 4.5), 500, "#ff9ccf", 1.6, (1.1, 0, 0.8), "AREA")
    for x in (-5, 0, 5):
        kit.lamp((x, 1.2, 3.3), 90, "#ffc27a", 0.15)
        kit.lamp((x, 1.2, 7.0), 90, "#ffc27a", 0.15)
    kit.lamp((-1, -9, 4), 420, "#fff0dd", 3.0, (1.25, 0, 0), "AREA")
    kit.camera((-0.2, -13.5, 2.7), (0.0, 0, 2.35), lens=50, focus=11.2, fstop=0.25)


# the photographs along the sideways stretch
def grid_line():
    start(900, 1100, False)
    garden()
    slab(-8, 8, -2.2, 3, -3, -0.02, stone_top())
    chalk = M("chalk", "#f4f1e6", 0.95).m
    kit.box(-1.6, -1.45, -2.1, 2.9, -0.02, -0.005, chalk)
    moss(n=900, x=(-7, 7), y=(1.6, 3), size=0.09)
    spin(snail.otis("works", True, flip=True, shell_yaw=0.3, look=(0, 0.1), lean=0.25), math.pi / 2, (0.2, 0.2, 0))
    snail.studio(key=1500, fill=200, rim=900, world=0.5)
    kit.camera((2.2, -10, 1.6), (0.3, 0, 1.7), lens=62, focus=10, fstop=0.07)


def visor():
    start(1400, 1260, False, exposure=0.1)
    kit.sky("#0a1a16", "#0c1f1a", 0.2, "#050807")
    garden(far="#07120e", lights=("#ff6db4", "#ffd98a", "#7fd6c0"), n=200, glow=14, leaves=("#0b1d17", "#10291f", "#173a2b"))
    a = snail.otis("works", True, shell_yaw=-1.0, shell_size=1.7, shell_at=(0.35, 1.15, 2.05), look=(0.45, 0.15), turn=0.15)
    spin(a, 0.45)
    snail.studio(key=520, fill=90, rim=1500, world=0.05, rimc="#ff9ccf")
    kit.camera((0.2, -8, 2.35), (0.25, 0, 2.35), lens=92, focus=7.35, fstop=0.32)


def egg_cup():
    start(1000, 1000, False)
    wall("#e9b6a2")
    pot((0, 0.6, 0), 2.1, 1.5, True)
    spin(snail.otis("works", True, flip=True, shell_yaw=0.35, look=(0.2, -0.3)), 0.9, (-0.7, 0.9, 1.5), 0.8)
    cup((1.15, -0.4, 1.5), 1.15)
    snail.studio(key=1700, fill=500, rim=500, world=0.5)
    kit.camera((1.2, -12, 3.6), (0.1, 0, 2.5), lens=66)


def eye():
    start(900, 900, False)
    garden(far="#e8d9b0", lights=("#ffffff",), leaves=("#9cbf5c", "#c4d67e", "#6f9a4a"), n=180)
    snail.otis("bare", False, look=(0.35, 0.25), stalks=1.0, wrap=False)
    snail.studio(key=1100, fill=400, rim=900, world=0.8)
    kit.camera((1.7, -4.2, 3.3), (0.22, -0.8, 3.12), lens=80, focus=3.6, fstop=0.16)


def trail():
    """From above: where he has been this morning."""
    start(1000, 1100, False)
    slate = stone_top(("#3a4448", "#5b676b"), 0.2)
    slab(-9, 9, -9, 9, -1, 0, slate, 0.02)
    t = np.linspace(0, 1, 300)
    x = 1.9 * np.sin(t * TAU * 1.12 + 0.5) * (1 - 0.3 * t)
    y = -7 + 10 * t
    x += -x[-1]
    y += 1.4 - y[-1]
    slime = M("slime", "#dfe9e4", 0.08, Metallic=0.5, Coat_Weight=1.0, Alpha=0.42)
    slime.bump(slime.noise(5, 6), 0.35, 0.03)
    d = np.gradient(np.stack([x, y], -1), axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    w = 0.42 + 0.05 * np.sin(t * 60)
    v = np.concatenate([np.stack([x - d[:, 1] * w, y + d[:, 0] * w, x * 0 + 0.012], -1), np.stack([x + d[:, 1] * w, y - d[:, 0] * w, x * 0 + 0.012], -1)])
    kit.mesh("slime", v, [(i, i + 300, i + 301, i + 1) for i in range(299)], slime.m, smooth=True)
    yaw = math.atan2(d[-1, 1], d[-1, 0]) + math.pi / 2
    spin(snail.otis("bare", False), yaw, (0, 1.4, 0))
    moss(n=700, x=(-6, -3.6), y=(-7, 7), size=0.12)
    kit.sky("#ffffff", "#dfe8f0", 0.5)
    kit.lamp((-7, 5, 9), 2600, "#fff0d8", 1.2, (0, 0, 0), "AREA")
    kit.sun(-60, 38, 3.2)
    kit.camera((0.6, -5, 17), (0.1, -0.6, 0), lens=62)


def rest():
    """Shut for the day."""
    start(1000, 1000, False, exposure=0.15)
    garden(far="#101b2c", lights=("#ffcf7d", "#ffb45a"), n=160, glow=10, leaves=("#14263a", "#1b3344", "#20414a"))
    slab(-9, 9, -3, 5, -2, 0, stone_top(("#4a4e50", "#6d7274")))
    moss(n=3200, x=(-5, 5), y=(-1.8, 3.6), size=0.1)
    s = snail.shell("bare", 1.5)
    s.location, s.rotation_euler = (0, 0.4, 1.28), (0.1, 0.12, -0.95)
    kit.sky("#1c2c4a", "#31486a", 0.35, "#0a0f14")
    kit.lamp((3.5, -5, 5), 900, "#ffcb8a", 1.2, (0.85, 0, 0.6), "AREA")
    kit.lamp((4, 4, 5), 700, "#8fb6ff", 2, (-0.7, 0, 2.3), "AREA")
    kit.camera((0.8, -10, 2.1), (0, 0, 1.35), lens=72, focus=10, fstop=0.07)


def leaf():
    """Lunch."""
    start(900, 1100, False)
    garden(far="#cfe0b8", lights=("#fffbe8",), leaves=("#89b35a", "#a9cc78", "#5f9148"), n=200)
    g = M("lettuce", rough=0.45, Subsurface_Weight=0.3, Subsurface_Scale=0.2)
    g.color(g.ramp(g.noise(0.9, 6), [(0.3, "#5e9a3a"), (0.7, "#a8cf62")]))
    g.bump(g.noise(3.2, 6, 0.7), 0.8, 0.12)
    kit.grid(-6, 6, -4, 5, 200, 160, lambda x, y: 0.22 * np.sin(x * 1.7 + y) + 0.03 * (x**2 + y**2) * (1 + 0.5 * np.sin(np.arctan2(y, x) * 14)) - 0.25, g.m)
    spin(snail.otis("bare", False, look=(-0.1, -0.5), lean=0.35), -0.5, (0, 0.3, 0.0))
    snail.studio(key=1500, fill=500, rim=1200, world=0.8)
    kit.camera((0.5, -10, 4.2), (0, 0, 1.75), lens=68, focus=9.6, fstop=0.16)


def cupback():
    """From behind, with the cup, at the end of the day."""
    start(1100, 1450, False, exposure=0.1)
    garden(far="#f0b98c", lights=("#fff1cf", "#ffd9a0"), n=170, glow=5, leaves=("#a4684a", "#7d5a45", "#c98a5a"))
    slab(-8, 8, -3, 3, -3, 0, stone_top(("#8a6f5c", "#bfa184")))
    spin(snail.otis("works", True, shell_yaw=0.1, shell_size=1.6, shell_at=(0, 1.0, 1.85)), math.pi - 0.75, (-0.25, 0.4, 0))
    cup((1.9, -0.9, 0), 1.25)
    snail.studio(key=1000, fill=250, rim=2600, world=0.35, warm="#ffdcb0", rimc="#ffc487")
    kit.camera((0.4, -11, 2.4), (0.2, 0, 1.95), lens=62, focus=11, fstop=0.07)


globals()[o["shot"]]()
if o["shot"] not in ("turn", "shells"):
    kit.render(o, "x.png")
