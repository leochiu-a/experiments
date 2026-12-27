"""Photographs of single things: blender -b -P pictures.py -- --out FOLDER [--list FILE] [--only a,b] [--px 512] [--samples 48]

`cut` things stand on nothing (transparent PNG); the others stand on a roll of coloured paper. The list is the register,
src/lib/register.json, or large.json for the pictures shown large."""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
import things  # noqa: E402
from mathutils import Vector  # noqa: E402
from still import M, kit, mesh  # noqa: E402

REGISTER = Path(__file__).resolve().parents[2] / "src" / "lib" / "register.json"


def paper(color, wide=60):
    """A roll of paper: floor, curve, wall."""
    p = [(-40, 0)] + [(6 + 5 * math.sin(a), 5 - 5 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 16)] + [(11, 60)]
    v = [(x, y, z) for x in (-wide, wide) for y, z in p]
    n = len(p)
    m = M("paper", color, 0.95)
    m.color(m.mul(m.ramp(m.noise(0.35, 4), [(0.2, "#dcdcdc"), (0.8, "#ffffff")]), things.kit_rgb(m, color)))
    o = mesh("paper", v, [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], m.m, smooth=True)
    return o


def corners(skip=()):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    out = []
    for ob in bpy.context.scene.objects:
        if ob.type in ("MESH", "CURVE") and ob not in skip:
            e = ob.evaluated_get(dg)
            me = e.to_mesh()
            if not me or not len(me.vertices):
                continue
            c = np.zeros(len(me.vertices) * 3)
            me.vertices.foreach_get("co", c)
            c = c.reshape(-1, 3)[:: max(1, len(me.vertices) // 400)]
            mw = np.array(ob.matrix_world)
            out.append(c @ mw[:3, :3].T + mw[:3, 3])
            e.to_mesh_clear()
    return np.concatenate(out)


def frame(points, high, yaw, lens, room):
    """Stand far enough back that everything is in the picture with `room` round it."""
    d = Vector((math.sin(yaw) * math.cos(high), -math.cos(yaw) * math.cos(high), math.sin(high)))
    mid = Vector(((points.min(0) + points.max(0)) / 2).tolist())
    cam = kit.camera(mid + d * 40, mid, lens)
    p = (points - np.array(mid)) * room + np.array(mid)
    bpy.context.view_layer.update()
    at, _ = cam.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), p.ravel().tolist())
    cam.location = at
    return cam


def light(size, warm="#fff1da"):
    s = bpy.context.scene
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = kit.rgb("#cfd6de")
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.42
    s.world = w
    k = size / 4
    for at, power, dim, c in (((-7, -6, 9), 1500, 4, warm), ((9, -3, 5), 260, 6, "#dfe8ff"), ((2, 8, 9), 380, 3, "#ffffff")):
        l = bpy.data.lights.new("l", "AREA")
        l.energy, l.size, l.color = power * k * k, dim * k, kit.rgb(c)[:3]
        o = bpy.data.objects.new("l", l)
        o.location = Vector(at) * k
        o.rotation_euler = (Vector((0, 0, size * 0.35)) - o.location).to_track_quat("-Z", "Y").to_euler()
        s.collection.objects.link(o)


def shoot(item, out, px, samples):
    wide, tall = item.get("shape", [1, 1])
    k = px / max(wide, tall)
    kit.reset(round(wide * k), round(tall * k), samples, "paper" not in item)
    things.THINGS[item["make"]](*item.get("colors", []))
    pts = corners()
    low = pts[:, 2].min()
    roots = [o for o in bpy.context.scene.objects if o.parent is None]
    for o in roots:
        o.location.z -= low
    pts[:, 2] -= low
    size = float((pts.max(0) - pts.min(0)).max())
    frame(pts, item.get("high", 0.24), item.get("yaw", 0.35), 70, 1.04 if "paper" not in item else item.get("room", 1.45))
    if "paper" in item:
        paper(item["paper"])
    light(size)
    s = bpy.context.scene
    s.render.filepath = f"{out}/{item['id']}.png"
    bpy.ops.render.render(write_still=True)


o = kit.args()
only = o["only"].split(",") if "only" in o else None
for item in json.loads(Path(o.get("list", REGISTER)).read_text()):
    if not only or item["id"] in only:
        shoot(item, o["out"], int(o.get("px", 512)), int(o.get("samples", 48)))
