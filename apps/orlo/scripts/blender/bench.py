"""The potting bench: one place for half of the story, so its light is baked and the browser only moves the camera.

  blender -b -P bench.py -- --view front --out front.png [--scale 0.3]     a look at it
  blender -b -P bench.py -- --bake <folder>                                 the pictures and bench.glb

The flat parts (mat, bench top, wall) are photographed square on, with everything that stands before them hidden from
the camera but not from the light. That is cleaner than a bake, and denoised. The rest is baked to an atlas."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from clay import (M, R, TAU, ball, box, cactus, cap, clay, join, kit, label, lathe, mesh, pencil, plain, pot, saucer, seeds,  # noqa: E402
                  sheet, soft, tube, turned, trowel, twine)

o = kit.args()
s, _ = kit.reset(1440, 900, int(o.get("samples", 96)), False, float(o.get("exposure", 0.25)))
s.cycles.max_bounces = 7

MAT = dict(x0=-2.3, x1=5.7, y0=-1.95, y1=3.45)
TOP = dict(x0=-9.0, x1=9.0, y0=-4.4, y1=4.6)
WALL = dict(x0=-9.0, x1=9.0, z0=0.0, z1=8.0)
TILT = math.radians(5)

# ---------------------------------------------------------------- flat
wood = kit.wood("top", "#3a2012", "#7a4b2b", 0, 0.5)
top = sheet(TOP["x0"], TOP["x1"], TOP["y0"], TOP["y1"], 0, wood)
mat_m = cap("mat", "mat.png", 0.62)
mat_m.bump(mat_m.noise(70, 3), 0.12, 0.01)
mat = sheet(MAT["x0"], MAT["x1"], MAT["y0"], MAT["y1"], 0.05, mat_m.m, rot=TILT)
mat_edge = box(MAT["x0"], MAT["x1"], MAT["y0"], MAT["y1"], 0.001, 0.045, plain("edge", "#0f4a38"))
mat_edge.location = (0, 0, 0.023)
q = np.array([(MAT["x0"] + MAT["x1"]) / 2, (MAT["y0"] + MAT["y1"]) / 2])
c, sn = math.cos(TILT), math.sin(TILT)
mat_edge.location = (q[0] * c - q[1] * sn, q[0] * sn + q[1] * c, 0.023)
mat_edge.rotation_euler = (0, 0, TILT)
wall_m = cap("board", "board.png", 0.8)
wall_m.bump(wall_m.noise(3, 5), 0.1, 0.03)
wall = sheet(WALL["x0"], WALL["x1"], WALL["z0"], WALL["z1"], 0, wall_m.m)
wall.rotation_euler, wall.location = (math.pi / 2, 0, 0), (0, TOP["y1"], 0)

# ---------------------------------------------------------------- things that stand on or hang from it
P = []
dark = kit.wood("dark", "#24140c", "#4d2f1c", 0, 0.55)
lip = kit.wood("lip", "#472917", "#7f5230", 0, 0.5)
P.append(box(-9, 9, TOP["y0"] - 0.06, TOP["y0"], -0.42, 0.0, lip))
for i in range(5):
    P.append(box(-8.95 + i * 3.6, -5.45 + i * 3.6, TOP["y0"] + 0.1, TOP["y0"] + 0.2, -3.6, -0.5, dark, 0.03))
P.append(box(-9, 9, TOP["y0"] + 0.25, TOP["y0"] + 0.3, -4, -0.4, plain("gap", "#0c0705")))
P.append(box(-9, 9, TOP["y1"] - 0.12, TOP["y1"], 0, 0.3, lip, 0.02))
P += pencil((-3.05, -1.35, 0), math.radians(56))
P += trowel((3.05, -1.0, 0.05), math.radians(136), "#e8741e", 1.05)
# A dibber: a white pen for holes.
ivory = plain("ivory", "#ece2cb", 0.4, 0.03, Coat_Weight=0.3)
d = lathe([(0, -1.7), (0.09, -1.68), (0.14, -1.55), (0.15, -0.6), (0.15, 0.7), (0.12, 1.0), (0.05, 1.45), (0.0, 1.6)], ivory, (0, 0, 0), 28)
ring = lathe([(0.15, 0.55), (0.165, 0.56), (0.165, 0.68), (0.15, 0.69)], M("brass", "#b98a3e", 0.3, Metallic=0.9).m, (0, 0, 0), 28)
for p in (d, ring):
    p.rotation_euler, p.location = (math.pi / 2, 0, math.radians(32)), (1.95, 1.75, 0.2)
P += [d, ring]
P += twine((-2.75, -2.55, 0), 0.36)
seed_m = plain("seed", "#e9dcbd", 0.6)
P.append(seeds([(-3.9 + R.normal(0, 0.35), 0.9 + R.normal(0, 0.4), 0.05) for _ in range(26)], seed_m, 0.085))
paper = plain("marker", "#d9b98c", 0.8)
P += [label((-4.2, 2.3, 0.0), paper, 0.5), label((-3.9, 2.55, 0.03), paper, 0.15), label((-4.6, 1.9, 0.0), paper, 0.95)]
y = TOP["y1"]


def bracket(x0, x1, z):
    return [box(x0, x1, y - 0.85, y - 0.03, z - 0.09, z, lip, 0.02), box(x0 + 0.2, x0 + 0.28, y - 0.7, y - 0.03, z - 0.5, z - 0.09, dark), box(x1 - 0.28, x1 - 0.2, y - 0.7, y - 0.03, z - 0.5, z - 0.09, dark)]


P += bracket(-5.4, -1.35, 1.75)
tin = M("tin", "#8a9a78", 0.45)
tin.color(tin.ramp(tin.noise(2, 5), [(0.3, "#71825f"), (0.7, "#9daa88")]))
for x, r, h, m in [(-4.75, 0.42, 0.85, tin.m), (-3.7, 0.36, 0.62, plain("tin2", "#d8a63f", 0.45)), (-2.0, 0.3, 0.5, plain("tin3", "#c65b35", 0.5))]:
    P.append(turned([(0, 0), (r, 0), (r, 0.03), (r * 0.98, 0.05), (r * 0.98, h - 0.05), (r, h - 0.03), (r, h), (r * 0.94, h), (r * 0.94, h * 0.8), (0, h * 0.8)], m, (x, y - 0.45, 1.75), 40))
P += cactus((-2.0, y - 0.45, 2.12), 0.55, 0.24, 9, flower=False, spines=False)
P.append(ball((-2.85, y - 0.4, 2.0), 0.25, plain("bulb", "#b9793f", 0.6)))
terra = clay("stack")
for i in range(4):
    P += pot((-6.3, y - 1.0, 0.0 + i * 0.36), 0.62, terra, soil=False)
P += pot((-7.7, y - 0.9, 0.0), 0.8, terra)
P += cactus((-7.7, y - 0.9, 0.95), 1.3, 0.5, 11, flower=False, spines=False)
ch = sheet(-4.3, -2.2, 3.1, 5.92, 0, cap("chart", "chart.png", 0.9).m)
ch.rotation_euler, ch.location = (math.pi / 2, 0, 0), (0, y - 0.03, 0)
P.append(ch)
# A tray for forty-eight seedlings, hung up.
green = plain("tray", "#3f7a45", 0.45, 0.03)
tx, tz = 3.0, 1.7
P.append(box(tx, tx + 3.4, y - 0.3, y - 0.05, tz, tz + 1.62, green, 0.03))
cell = plain("cell", "#356b3b", 0.5, 0.03)
for i in range(10):
    for j in range(5):
        a = turned([(0.1, 0.17), (0.145, 0.0), (0, 0.0)][::-1], cell, n=4)
        a.rotation_euler = (math.pi / 2, math.pi / 4, 0)
        a.location = (tx + 0.27 + i * 0.318, y - 0.3, tz + 0.2 + j * 0.305)
        b = box(-0.12, 0.12, -0.03, 0.03, -0.115, 0.115, cell, 0.02)
        b.location = (tx + 0.27 + i * 0.318, y - 0.33, tz + 0.2 + j * 0.305)
        P.append(b)
        bpy.data.objects.remove(a)
# Shears and a small fork on hooks.
steel, grip = M("steel2", "#90979a", 0.35, Metallic=0.8).m, plain("grip", "#23211f", 0.5, 0.05)
hook = lambda x, z: tube([(x, y, z), (x, y - 0.25, z), (x, y - 0.3, z + 0.08)], 0.03, steel, 8)
P += [hook(2.75, 5.0), hook(4.4, 5.05), hook(5.9, 4.9)]
for q in (-1, 1):
    P.append(tube([(4.4 + q * 0.03, y - 0.15, 4.1), (4.4 + q * 0.17, y - 0.15, 4.5), (4.4 + q * 0.2, y - 0.15, 4.95), (4.4 + q * 0.06, y - 0.15, 5.2)], [0.07, 0.085, 0.08, 0.05], grip, 12))
P.append(tube([(4.4, y - 0.15, 4.15), (4.36, y - 0.15, 3.8), (4.42, y - 0.15, 3.45)], [0.09, 0.1, 0.01], steel, 10))
P.append(tube([(5.9, y - 0.15, 5.0), (5.9, y - 0.15, 4.0)], [0.1, 0.12], kit.wood("ash", "#a57a48", "#d3ab74", 2), 14))
P.append(tube([(5.9, y - 0.15, 4.0), (5.9, y - 0.2, 3.6)], 0.045, steel, 10))
for q in (-1, 0, 1):
    P.append(tube([(5.9, y - 0.2, 3.62), (5.9 + q * 0.2, y - 0.26, 3.5), (5.9 + q * 0.22, y - 0.3, 3.0)], [0.045, 0.04, 0.02], steel, 8))
P.append(tube([(2.75 + 0.42 * math.cos(a), y - 0.15, 4.6 + 0.42 * math.sin(a)) for a in np.linspace(0, TAU * 3, 90)], 0.05, plain("hose", "#c9a26a", 0.9), 6))

# ---------------------------------------------------------------- the pot that stands on the saucer
glaze = cap("band", "band.png", 0.35, Coat_Weight=0.4)
Z = 0.05 + 0.085
pp = [(0.5, 0.0), (0.53, 0.02), (0.72, 1.42)]
jar = turned(pp, glaze.m, (0, 0, Z), 72, uv=True)
collar = turned([(0.72, 1.42), (0.8, 1.43), (0.82, 1.46), (0.82, 1.68), (0.8, 1.71), (0.72, 1.71), (0.7, 1.66), (0.7, 1.4)], plain("collar", "#26221e", 0.4, 0.05), (0, 0, Z), 72)
earth = M("earth", rough=1)
earth.color(earth.ramp(earth.noise(9, 6, 0.7), [(0.3, "#1d130d"), (0.7, "#4a3423")]))
earth.bump(earth.noise(22, 5, 0.8), 1.0, 0.06)
soil = turned([(0, 1.6), (0.4, 1.6), (0.72, 1.58)], earth.m, (0, 0, Z), 48)
plant = cactus((0, 0, Z + 1.5), 1.25, 0.6, 13)
spines = plant.pop(1)
POT = [jar, collar, soil, *plant]
dish = saucer(clay("dish"), (0, 0, 0.05))

# ---------------------------------------------------------------- light, through a tree outside
kit.sky("#8fa9c4", "#e7dcc6", 0.5, "#6b5138")
SUN = np.array([0.62, -0.62, 0.72])
SUN /= np.linalg.norm(SUN)
kit.sun(math.degrees(math.atan2(SUN[0], SUN[1])), math.degrees(math.asin(SUN[2])), 6.2, "#ffdcab", 1.6)
kit.lamp((-5, -7, 7), 420, "#ffd9b0", 6, (math.radians(45), 0, math.radians(-35)), "AREA")
leaf = plain("shade", "#223318", 0.9, 0)
side = np.cross(SUN, [0, 0, 1])
side /= np.linalg.norm(side)
up = np.cross(side, SUN)
v, f = [], []
for _ in range(210):
    a, b = R.uniform(-9, 9), R.uniform(-7, 7)
    # Openings where the story looks: the saucer and the pot.
    if math.hypot(a, b - 0.8) < 2.0 or R.random() < 0.18 + 0.3 * math.sin(a * 0.8 + b * 0.5):
        continue
    m = SUN * 16 + side * a + up * b
    t = R.uniform(0, TAU)
    l, w = R.uniform(0.8, 1.7), R.uniform(0.2, 0.42)
    x_, y_ = math.cos(t) * side + math.sin(t) * up, -math.sin(t) * side + math.cos(t) * up
    k = len(v)
    v += [m - x_ * l, m - x_ * 0.2 + y_ * w, m + x_ * l, m - x_ * 0.2 - y_ * w]
    f.append((k, k + 1, k + 2, k + 3))
tree = mesh("tree", v, f, leaf)
tree.visible_camera = False

if "view" in o:
    v = o["view"]
    if v == "front":
        kit.camera((0.0, -13, 2.7), (0.0, 0, 1.55), 50)
    if v == "above":
        for p in [*POT, spines]:
            p.hide_render = True
        kit.camera((0.9, -0.02, 13), (0.9, 0, 0), 50)
    if v == "desk":
        for p in [*POT, spines]:
            p.hide_render = True
        kit.camera((0.4, -8.2, 5.2), (0.4, 0.4, 0.9), 40)
    kit.render(o, "/tmp/bench.png")

if "bake" in o:
    out = Path(o["bake"]).resolve()
    out.mkdir(parents=True, exist_ok=True)
    only = o.get("only", "flat,props,pot,glb").split(",")
    flat = [top, mat, wall]
    lean = join("props", [*P, mat_edge])
    stand = join("pot", POT)
    spines.name = "spines"
    for p in (stand, spines, dish):
        p.hide_render = True

    def shoot(name, target, w, h, wide, place, turn):
        for x in [*flat, lean]:
            x.visible_camera = x == target
        cam = bpy.data.objects.new("square", bpy.data.cameras.new("square"))
        cam.data.type, cam.data.ortho_scale = "ORTHO", wide
        cam.location, cam.rotation_euler = place, turn
        s.collection.objects.link(cam)
        s.camera = cam
        s.render.resolution_x, s.render.resolution_y = w, h
        s.render.filepath = str(out / f"{name}.png")
        bpy.ops.render.render(write_still=True)
        for x in [*flat, lean]:
            x.visible_camera = True

    if "flat" in only:
        w, h = MAT["x1"] - MAT["x0"], MAT["y1"] - MAT["y0"]
        mx, my = (MAT["x0"] + MAT["x1"]) / 2, (MAT["y0"] + MAT["y1"]) / 2
        shoot("mat", mat, 3072, round(3072 * h / w), w, (mx * c - my * sn, mx * sn + my * c, 9), (0, 0, TILT))
        shoot("top", top, 4096, 2048, 18, (0, 0.1, 9), (0, 0, 0))
        shoot("wall", wall, 3072, round(3072 * 8 / 18), 18, (0, -20, 4), (math.pi / 2, 0, 0))

    def bake(ob, name, size, samples):
        me = ob.data
        lay = me.uv_layers.new(name="Bake")
        me.uv_layers.active = lay
        lay.active_render = False
        bpy.context.view_layer.objects.active = ob
        for x in bpy.context.view_layer.objects:
            x.select_set(x == ob)
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0015)
        bpy.ops.object.mode_set(mode="OBJECT")
        img = bpy.data.images.new(name, size, size, float_buffer=True)
        for m in me.materials:
            n = m.node_tree.nodes.new("ShaderNodeTexImage")
            n.image = img
            m.node_tree.nodes.active = n
        s.cycles.samples = samples
        s.cycles.use_denoising = False
        s.render.bake.use_pass_glossy = s.render.bake.use_pass_transmission = False
        s.render.bake.margin = 6
        bpy.ops.object.bake(type="COMBINED", uv_layer="Bake")
        s.render.image_settings.color_mode = "RGB"
        img.save_render(str(out / f"{name}.png"), scene=s)

    if "props" in only:
        bake(lean, "props", 2048, 384)
    for p in (stand, spines, dish):
        p.hide_render = False
    if "pot" in only:
        bake(stand, "pot", 1536, 384)
    if "glb" in only:
        for x in (lean, stand, spines, *flat):
            # One set of coordinates per part, the one its picture was made with.
            for l in [l.name for l in x.data.uv_layers if l.name != ("Bake" if x in (lean, stand) else "UV")]:
                x.data.uv_layers.remove(x.data.uv_layers[l])
            x.data.materials.clear()
            x.data.materials.append(bpy.data.materials.new(x.name))
        top.name, mat.name, wall.name = "top", "mat", "wall"
        for x in bpy.context.view_layer.objects:
            x.select_set(x in (lean, stand, spines, *flat))
        bpy.ops.export_scene.gltf(filepath=str(out / "bench.glb"), use_selection=True, export_apply=True, export_animations=False, export_yup=True, export_normals=False)
