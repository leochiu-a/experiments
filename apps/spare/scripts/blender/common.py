"""Helpers shared by the two Blender scenes. Everything is built from numbers; no files are read."""
import math
import sys

import bpy
import numpy as np

rng = np.random.default_rng(7)


def reset(width, height, samples, transparent=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.render.resolution_x, s.render.resolution_y = width, height
    s.render.film_transparent = transparent
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    s.view_settings.view_transform = "Standard"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type != "CPU"
        s.cycles.device = "GPU"
    except Exception as e:
        print("no GPU:", e)
    return s


def rgb(hexa):
    c = [int(hexa[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def material(name, color, rough=0.7, metal=0.0, attribute=None, trans=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = rgb(color)
        b.inputs["Emission Strength"].default_value = emit
    if attribute:
        a = m.node_tree.nodes.new("ShaderNodeAttribute")
        a.attribute_name = attribute
        m.node_tree.links.new(a.outputs["Color"], b.inputs["Base Color"])
    if trans:
        b.inputs["Transmission Weight"].default_value = trans
    return m


def add(mesh, mat, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=False):
    o = bpy.data.objects.new(mesh.name, mesh)
    if mat and not mesh.materials:
        mesh.materials.append(mat)
    o.location, o.rotation_euler, o.scale = loc, rot, scale
    bpy.context.collection.objects.link(o)
    if smooth:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    return o


def mesh_np(name, verts, faces, colors=None):
    """verts (n,3); faces (m,3 or 4); colors (n,3), one per vertex."""
    me = bpy.data.meshes.new(name)
    verts, faces = np.asarray(verts, np.float32), np.asarray(faces, np.int32)
    m, k = faces.shape
    me.vertices.add(len(verts))
    me.vertices.foreach_set("co", verts.ravel())
    me.loops.add(m * k)
    me.loops.foreach_set("vertex_index", faces.ravel())
    me.polygons.add(m)
    me.polygons.foreach_set("loop_start", np.arange(0, m * k, k, dtype=np.int32))
    if colors is not None:
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        c = np.ones((len(verts), 4), np.float32)
        c[:, :3] = colors
        a.data.foreach_set("color", c.ravel())
    me.update(calc_edges=True)
    me.validate()
    return me


def box():
    v = [(x, y, z) for z in (0, 1) for y in (-0.5, 0.5) for x in (-0.5, 0.5)]
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)]
    return mesh_np("box", v, f)


def lathe(name, profile, n=48):
    """Surface of revolution round z from (radius, z) pairs."""
    k = len(profile)
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    v = [(r * math.cos(t), r * math.sin(t), z) for r, z in profile for t in a]
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
    return mesh_np(name, v, f)


def tube(name, points, radii, n=10):
    pts = np.asarray(points, float)
    v, f = [], []
    for i, p in enumerate(pts):
        t = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
        t /= np.linalg.norm(t)
        u = np.cross(t, (0.0, 1.0, 0.31))
        u /= np.linalg.norm(u)
        w = np.cross(t, u)
        for j in range(n):
            a = 2 * math.pi * j / n
            v.append(p + radii[i] * (math.cos(a) * u + math.sin(a) * w))
    for i in range(len(pts) - 1):
        for j in range(n):
            f.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    return mesh_np(name, v, f)


def sun(rot, strength, angle, color="#fff1d6"):
    l = bpy.data.lights.new("sun", "SUN")
    l.energy, l.angle, l.color = strength, angle, rgb(color)[:3]
    o = bpy.data.objects.new("sun", l)
    o.rotation_euler = rot
    bpy.context.collection.objects.link(o)


def world(color, strength):
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value, b.inputs[1].default_value = rgb(color), strength
    bpy.context.scene.world = w


def render(default):
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    bpy.context.scene.render.filepath = args[0] if args else default
    bpy.ops.render.render(write_still=True)
