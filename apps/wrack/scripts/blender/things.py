"""The five things on the beach, seen from straight above in the page's own low sun.

    blender -b -P scripts/blender/things.py -- boot [--scale 0.5]

Three pictures each into renders/: colour (lit, cut out where the sand covers it), height, and the shadow it throws.
scripts/things.mjs packs them into public/things."""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

args = sys.argv[sys.argv.index("--") + 1 :]
NAME = args[0]
SCALE = float(args[args.index("--scale") + 1]) if "--scale" in args else 1
OUT = os.path.join(os.path.dirname(__file__), "../../renders")
TAU = math.tau
rng = np.random.default_rng(5)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type != "CPU"
scene.cycles.device = "GPU"


# ---------------------------------------------------------------- materials
def material(name, colour, rough=0.6, metal=0.0, second=None, scale=9.0, sharp=(0.45, 0.6), bump=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    p = t.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Base Color"].default_value = (*colour, 1)
    if second or bump:
        n = t.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = 9
        n.inputs["Roughness"].default_value = 0.68
        co = t.nodes.new("ShaderNodeTexCoord")
        t.links.new(co.outputs["Object"], n.inputs["Vector"])
    if second:
        r = t.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = sharp
        r.color_ramp.elements[0].color = (*colour, 1)
        r.color_ramp.elements[1].color = (*second, 1)
        t.links.new(n.outputs["Fac"], r.inputs["Fac"])
        t.links.new(r.outputs["Color"], p.inputs["Base Color"])
    if bump:
        b = t.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        b.inputs["Distance"].default_value = 0.02
        t.links.new(n.outputs["Fac"], b.inputs["Height"])
        t.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return m


def link(mesh, mat, smooth=True):
    o = bpy.data.objects.new(mesh.name, mesh)
    scene.collection.objects.link(o)
    mesh.materials.append(mat)
    if smooth:
        for f in mesh.polygons:
            f.use_smooth = True
    return o


def mesh(name, verts, faces, mat, smooth=True):
    m = bpy.data.meshes.new(name)
    m.from_pydata([tuple(map(float, v)) for v in verts], [], faces)
    m.update()
    return link(m, mat, smooth)


def tube(name, rings, mat, caps=True):
    """rings: arrays of points, one after another."""
    n = len(rings[0])
    verts = [p for ring in rings for p in ring]
    faces = [
        (i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)
        for i in range(len(rings) - 1)
        for j in range(n)
    ]
    if caps:
        faces += [tuple(range(n))[::-1], tuple((len(rings) - 1) * n + j for j in range(n))]
    return mesh(name, verts, faces, mat)


def rod(a, b, r0, r1, mat, sides=28, bow=0.0):
    a, b = Vector(a), Vector(b)
    axis = (b - a).normalized()
    side = axis.orthogonal().normalized()
    up = axis.cross(side)
    rings = []
    for t in np.linspace(0, 1, 13):
        c = a.lerp(b, t)
        r = r0 + (r1 - r0) * t + bow * math.sin(math.pi * t)
        rings.append([c + (side * math.cos(k / sides * TAU) + up * math.sin(k / sides * TAU)) * r for k in range(sides)])
    return tube("rod", rings, mat)


def slab(lo, hi, mat, bevel=0.012):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.scale = [b - a for a, b in zip(lo, hi)]
    o.location = [(a + b) / 2 for a, b in zip(lo, hi)]
    bpy.ops.object.transform_apply(location=False, rotation=False)
    m = o.modifiers.new("b", "BEVEL")
    m.width, m.segments = bevel, 3
    o.data.materials.append(mat)
    return o


def plate(name, loops, thick, bevel, mat, voxel, bend=None):
    """A flat shape from outlines (holes included), given body and bent."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.fill_mode = "2D", "BOTH"
    c.extrude, c.bevel_depth, c.bevel_resolution = thick, bevel, 3
    for loop in loops:
        s = c.splines.new("POLY")
        s.points.add(len(loop) - 1)
        for p, (x, y) in zip(s.points, loop):
            p.co = (x, y, 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new(name, c)
    scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.object
    r = o.modifiers.new("r", "REMESH")
    r.mode, r.voxel_size, r.use_smooth_shade = "VOXEL", voxel, True
    s = o.modifiers.new("s", "SMOOTH")
    s.iterations = 4
    for m in ("r", "s"):
        bpy.ops.object.modifier_apply(modifier=m)
    if bend:
        for v in o.data.vertices:
            v.co.z += bend(v.co.x, v.co.y)
    o.data.materials.clear()
    o.data.materials.append(mat)
    o.select_set(False)
    return o


def group(objects, place=(0, 0, 0), turn=0.0, tilt=(0, 0)):
    m = (
        Matrix.Translation(place)
        @ Matrix.Rotation(turn, 4, "Z")
        @ Matrix.Rotation(tilt[0], 4, "X")
        @ Matrix.Rotation(tilt[1], 4, "Y")
    )
    for o in objects:
        o.matrix_world = m @ o.matrix_world


def blend(points, n):
    """Smooth way through points (Catmull-Rom)."""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for u in np.linspace(0, len(points) - 1, n):
        i = min(int(u), len(points) - 2)
        t = u - i
        a, b, c, d = p[i : i + 4]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return np.array(out)


# ---------------------------------------------------------------- things. Units: the width of the picture is 1.
def boot():
    rubber = material("rubber", (0.2, 0.018, 0.014), 0.32, second=(0.3, 0.05, 0.03), scale=5, sharp=(0.4, 0.75), bump=0.12, coat=0.3)
    sole = material("sole", (0.035, 0.02, 0.018), 0.8, second=(0.16, 0.1, 0.07), scale=14, bump=0.3)
    inside = material("inside", (0.05, 0.03, 0.025), 0.9)
    sand = material("sand", (0.42, 0.27, 0.19), 0.95, second=(0.3, 0.18, 0.12), scale=30, bump=0.5)
    # Across the picture: x along the foot, y up the shaft; it lies on its side, so z is its width.
    way = blend([(0.0, 0.66), (0.005, 0.45), (0.0, 0.24), (0.01, 0.07), (0.1, -0.06), (0.26, -0.115), (0.42, -0.13), (0.55, -0.12)], 70)
    half = blend([(0.155, 0.13), (0.143, 0.115), (0.122, 0.1), (0.132, 0.1), (0.135, 0.105), (0.105, 0.118), (0.09, 0.115), (0.045, 0.06)], 70)
    rings = []
    for i, (c, r) in enumerate(zip(way, half)):
        d = way[min(i + 1, 69)] - way[max(i - 1, 0)]
        d /= np.linalg.norm(d)
        n = np.array([-d[1], d[0]])
        ring = []
        for k in range(48):
            a = k / 48 * TAU
            sag = 1 + 0.05 * math.sin(i * 0.5) * math.exp(-(((i - 26) / 9) ** 2))  # creases at the ankle
            ring.append((c[0] + n[0] * math.cos(a) * r[0] * sag, c[1] + n[1] * math.cos(a) * r[0] * sag, math.sin(a) * r[1]))
        rings.append(ring)
    parts = [tube("boot", rings, rubber, caps=False)]
    # The mouth: a thick rim, dark inside, sand run in.
    top = np.array(rings[0])
    mid = top.mean(0)
    rim = []
    for grow, up in [(1.0, 0), (1.07, 0.0), (1.08, 0.025), (1.0, 0.035), (0.9, 0.02), (0.86, -0.06), (0.8, -0.2)]:
        rim.append([tuple(mid + (p - mid) * grow + np.array([0, up, 0])) for p in top])
    parts.append(tube("rim", rim[:5], rubber, caps=False))
    parts.append(tube("in", rim[4:], inside, caps=False))
    parts.append(tube("fill", [[tuple(mid + (p - mid) * g + np.array([0.0, -0.02 - 0.1 * (p[2] > 0) , 0])) for p in top] for g in (0.9, 0.5, 0.02)], sand))
    # Sole and heel, along the underside of the foot, with a line of paler rubber.
    under = []
    for i in range(24, 68):
        d = way[i + 1] - way[i - 1]
        d /= np.linalg.norm(d)
        n = np.array([-d[1], d[0]])
        if d[0] > 0.45:
            under.append(way[i] - n * half[i][0])
    under = np.array([np.array(under[0]) + (-0.05, 0.035)] + under)
    base = [(x, y - (0.085 if x < 0.09 else 0.034)) for x, y in under]
    parts.append(plate("sole", [[tuple(p + (0, 0.012)) for p in under] + base[::-1]], 0.095, 0.012, sole, 0.008))
    band = [tuple(p + (0, 0.02)) for p in under] + [tuple(p + (0, -0.002)) for p in under[::-1]]
    parts.append(plate("band", [band], 0.108, 0.008, material("band", (0.36, 0.2, 0.13), 0.6), 0.008))
    bpy.context.view_layer.update()
    for o in parts:
        o.matrix_world = Matrix.Scale(0.86, 4) @ o.matrix_world
    group(parts, (-0.16, -0.03, 0.05), 0.3, (0.0, 0.05))
    return 0.8, 1.0


def fork():
    steel = material("steel", (0.42, 0.4, 0.38), 0.34, 1.0, second=(0.2, 0.13, 0.09), scale=7, sharp=(0.5, 0.72), bump=0.08)
    L = 1.0
    right = [(0.0, 0.034), (0.1, 0.036), (0.3, 0.022), (0.5, 0.0135), (0.6, 0.014), (0.655, 0.03), (0.7, 0.058), (0.75, 0.064)]
    right = [tuple(p) for p in blend(right, 46)]
    tines = []
    for k in range(4):
        y1 = 0.064 - k * 0.0355
        y0 = y1 - 0.0215
        tines += [(0.8, y1), (0.93, y1 - 0.002), (0.985, (y0 + y1) / 2 + 0.004), (0.985, (y0 + y1) / 2 - 0.004), (0.93, y0 + 0.002), (0.8, y0)]
        if k < 3:
            tines += [(0.775, y0 - 0.002), (0.768, y0 - 0.007), (0.775, y0 - 0.012)]
    left = [(x, -y) for x, y in right[::-1]]
    start = [(-0.022 * math.cos(a), 0.034 * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 12)]
    loop = start[:-1] + right + tines + left[:-1]

    def bend(x, y):
        return 0.035 * math.sin(max(0, min(1, (x - 0.55) / 0.42)) * math.pi) + 0.02 * (1 - min(1, abs(x - 0.18) / 0.3)) ** 2 - 0.12 * max(0, 0.02 - abs(y) * 0.0) * 0

    return plate("fork", [loop], 0.004, 0.005, steel, 0.0032, bend)


def forks():
    spots = [(-0.46, 0.17, 0.12), (-0.4, 0.06, -0.06), (-0.3, -0.12, 0.2), (-0.05, -0.06, -0.3), (0.0, 0.22, -0.55)]
    size = [0.5, 0.52, 0.5, 0.51, 0.5]
    for (x, y, turn), s in zip(spots, size):
        o = fork()
        o.scale = (s, s, s)
        bpy.context.view_layer.update()
        group([o], (x, y, 0.004), turn, (0, 0.012))
    return 1.9, 0.045


def key():
    iron = material("iron", (0.045, 0.03, 0.026), 0.62, 0.55, second=(0.3, 0.085, 0.025), scale=9, sharp=(0.42, 0.62), bump=0.7)
    parts = []
    ring = []
    for i in range(73):
        a = i / 72 * TAU
        c = Vector((-0.33 + 0.105 * math.cos(a), 0.088 * math.sin(a), 0))
        out = Vector((math.cos(a), math.sin(a), 0))
        r = 0.0215 - 0.004 * math.cos(a)
        ring.append([c + (out * math.cos(k / 24 * TAU) + Vector((0, 0, 1)) * math.sin(k / 24 * TAU)) * r for k in range(24)])
    parts.append(tube("bow", ring, iron, caps=False))
    parts.append(rod((-0.225, 0, 0), (0.42, 0, 0), 0.0205, 0.0185, iron))
    for x, r in [(-0.2, 0.034), (-0.17, 0.028), (0.14, 0.028)]:
        parts.append(rod((x - 0.009, 0, 0), (x + 0.009, 0, 0), r, r, iron, bow=0.004))
    bit = [(0.245, 0.0), (0.245, -0.15), (0.285, -0.15), (0.285, -0.105), (0.303, -0.105), (0.303, -0.15), (0.35, -0.15), (0.35, -0.085), (0.37, -0.085), (0.37, -0.15), (0.4, -0.15), (0.4, 0.0)]
    hole = [(0.3, -0.045), (0.325, -0.045), (0.325, -0.07), (0.3, -0.07)]
    parts.append(plate("bit", [bit, hole], 0.012, 0.004, iron, 0.0045))
    group(parts, (0.0, 0.03, 0.008), 0.12, (0.05, 0.015))
    return 2.3, 0.045


def bottle():
    glass = bpy.data.materials.new("glass")
    glass.use_nodes = True
    t = glass.node_tree
    t.nodes.clear()
    out = t.nodes.new("ShaderNodeOutputMaterial")
    see = t.nodes.new("ShaderNodeBsdfTransparent")
    see.inputs[0].default_value = (0.34, 0.62, 0.4, 1)
    body = t.nodes.new("ShaderNodeBsdfPrincipled")
    body.inputs["Base Color"].default_value = (0.02, 0.09, 0.045, 1)
    body.inputs["Roughness"].default_value = 0.06
    edge = t.nodes.new("ShaderNodeLayerWeight")
    edge.inputs[0].default_value = 0.42
    ramp = t.nodes.new("ShaderNodeMapRange")
    ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = 0.3, 1.0
    mix = t.nodes.new("ShaderNodeMixShader")
    t.links.new(edge.outputs["Facing"], ramp.inputs["Value"])
    t.links.new(ramp.outputs[0], mix.inputs[0])
    t.links.new(see.outputs[0], mix.inputs[1])
    t.links.new(body.outputs[0], mix.inputs[2])
    t.links.new(mix.outputs[0], out.inputs[0])
    profile = blend([(-0.62, 0.05), (-0.645, 0.13), (-0.6, 0.158), (-0.3, 0.16), (0.05, 0.16), (0.22, 0.142), (0.34, 0.08), (0.42, 0.056), (0.6, 0.05), (0.625, 0.06), (0.65, 0.06), (0.655, 0.045)], 90)
    rings = [[(r * math.cos(k / 64 * TAU), y, r * math.sin(k / 64 * TAU)) for k in range(64)] for y, r in profile]
    parts = [tube("bottle", rings, glass, caps=False)]
    cork = material("cork", (0.4, 0.22, 0.11), 0.9, second=(0.24, 0.12, 0.06), scale=30, bump=0.4)
    parts.append(rod((0, 0.58, 0), (0, 0.71, 0), 0.041, 0.047, cork))
    paper = material("paper", (0.86, 0.78, 0.62), 0.9, second=(0.72, 0.6, 0.42), scale=6)
    roll = []
    for i, y in enumerate(np.linspace(-0.44, 0.1, 9)):
        roll.append([(math.cos(a) * r, y + 0.012 * math.sin(a * 0.5), math.sin(a) * r - 0.07) for a, r in ((k / 60 * TAU * 2.2, 0.075 - k * 0.0004) for k in range(60))])
    n = 60
    faces = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(8) for j in range(n - 1)]
    parts.append(mesh("letter", [p for r in roll for p in r], faces, paper))
    parts.append(rod((0, -0.16, -0.07), (0, -0.135, -0.07), 0.081, 0.081, material("string", (0.3, 0.04, 0.03), 0.8)))
    group(parts, (-0.13, 0.02, 0.09), -0.36, (0.03, 0))
    return 0.72, 0.32


def chair():
    paint = material("paint", (0.62, 0.6, 0.52), 0.55, second=(0.2, 0.11, 0.06), scale=5.5, sharp=(0.56, 0.6), bump=0.15)
    k = 0.46  # metres to picture widths
    parts = []
    W, D, S = 0.21, 0.2, 0.45
    seat = slab((-W, -D, S - 0.03), (W, D, S), paint, 0.012)
    parts.append(seat)
    for x in (-W + 0.03, W - 0.03):
        parts.append(rod((x * 1.08, -D * 1.05, 0), (x, -D + 0.03, S - 0.02), 0.016, 0.02, paint))
        parts.append(rod((x * 1.05, D * 1.12, 0), (x, D - 0.02, S), 0.017, 0.02, paint))
        parts.append(rod((x, D - 0.02, S), (x * 1.02, D + 0.09, 0.93), 0.02, 0.016, paint))
        parts.append(rod((x * 1.06, -D, 0.17), (x * 1.04, D, 0.17), 0.011, 0.011, paint))
    parts.append(rod((-W + 0.03, 0, 0.17), (W - 0.03, 0, 0.17), 0.011, 0.011, paint))
    for z, tall in ((0.6, 0.045), (0.73, 0.05), (0.86, 0.06)):
        y = D - 0.02 + 0.11 * (z - S) / (0.93 - S)
        bar = slab((-W + 0.03, y - 0.008, z - tall / 2), (W - 0.03, y + 0.008, z + tall / 2), paint, 0.005)
        parts.append(bar)
    bpy.context.view_layer.update()
    for o in parts:
        o.matrix_world = Matrix.Scale(k, 4) @ o.matrix_world
    # Two legs have gone a little deeper than the others.
    group(parts, (-0.3, 0.27, -0.014), 0.5, (-0.05, 0.06))
    return 1.1, 0.44


aspect, highest = {"boot": boot, "forks": forks, "key": key, "bottle": bottle, "chair": chair}[NAME]()
if NAME == "boot":
    highest = 0.2
bpy.context.view_layer.update()
things = [o for o in scene.objects if o.type == "MESH"]

# ---------------------------------------------------------------- the sand they lie in, light, camera
size = 160
verts = []
for j in range(size + 1):
    for i in range(size + 1):
        x, y = (i / size - 0.5) * 4, (j / size - 0.5) * 4
        verts.append((x, y, 0.012 * noise.noise(Vector((x * 7, y * 7, 0.3))) + 0.004 * noise.noise(Vector((x * 40, y * 40, 1)))))
faces = [(j * (size + 1) + i, j * (size + 1) + i + 1, (j + 1) * (size + 1) + i + 1, (j + 1) * (size + 1) + i) for j in range(size) for i in range(size)]
ground = mesh("ground", verts, faces, material("ground", (0.62, 0.42, 0.31), 0.95))

light = bpy.data.lights.new("sun", "SUN")
light.energy, light.angle, light.color = 4.2, 0.02, (1, 0.93, 0.84)
sun = bpy.data.objects.new("sun", light)
sun.rotation_euler = Vector((-0.76, 0.65, 0.46)).to_track_quat("Z", "Y").to_euler()
scene.collection.objects.link(sun)
world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.72, 0.72, 0.9, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.85

cam = bpy.data.cameras.new("cam")
cam.type, cam.ortho_scale = "ORTHO", max(1, 1 / aspect)
eye = bpy.data.objects.new("cam", cam)
eye.location = (0, 0, 5)
scene.collection.objects.link(eye)
scene.camera = eye
wide = 1300 if aspect > 1 else 900
scene.render.resolution_x = int(wide * SCALE)
scene.render.resolution_y = int(wide / aspect * SCALE)


def shoot(what, samples):
    scene.cycles.samples = samples
    scene.render.filepath = os.path.join(OUT, f"{NAME}-{what}.png")
    bpy.ops.render.render(write_still=True)


ground.is_holdout = True
shoot("colour", 160)

# Height, as brightness.
up = bpy.data.materials.new("height")
up.use_nodes = True
t = up.node_tree
t.nodes.clear()
geo, xyz, ran, glow, out = (t.nodes.new(f"ShaderNode{n}") for n in ("NewGeometry", "SeparateXYZ", "MapRange", "Emission", "OutputMaterial"))
ran.inputs["From Max"].default_value = highest
t.links.new(geo.outputs["Position"], xyz.inputs[0])
t.links.new(xyz.outputs["Z"], ran.inputs["Value"])
t.links.new(ran.outputs[0], glow.inputs[0])
t.links.new(glow.outputs[0], out.inputs[0])
kept = [list(o.data.materials) for o in things]
for o in things:
    o.data.materials.clear()
    o.data.materials.append(up)
scene.view_settings.view_transform = "Raw"
scene.cycles.use_denoising = False
shoot("height", 24)

# The shadow on the sand, alone.
ground.is_holdout = False
ground.is_shadow_catcher = True
scene.cycles.use_denoising = True
solid = material("solid", (0.3, 0.3, 0.3))
for o in things:
    o.data.materials.clear()
    o.data.materials.append(solid)
    o.visible_camera = False
shoot("shadow", 96)
