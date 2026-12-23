"""Each piece alone on nothing, with its shadow: blender -b -P cutouts.py -- --only a,b --out dir --size 1200"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from furniture import PIECES, bounds, build, kit  # noqa: E402

o = kit.args()
size = int(o.get("size", 1200))
for name in o["only"].split(",") if "only" in o else PIECES:
    s, _ = kit.reset(size, size, int(o.get("samples", 96)), True, 0.0, "None")
    s.view_settings.view_transform = "Standard"
    shop = build(name)
    lo, hi = bounds(shop.made)
    mid = Vector((lo + hi) / 2)
    _, _, _, az, el = PIECES[name]
    a, e = math.radians(az), math.radians(el)
    look = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    reach = max(hi - lo)
    cam = kit.camera(mid + look * reach * 4.2, mid, 100)
    # Close in until the piece fills the frame.
    from bpy_extras.object_utils import world_to_camera_view

    bpy.context.view_layer.update()
    p = np.array([world_to_camera_view(s, cam, q.matrix_world @ Vector(c)) for q in shop.made for c in q.bound_box])
    span = max(np.ptp(p[:, 0]), np.ptp(p[:, 1]))
    cam.data.shift_x += (p[:, 0].min() + p[:, 0].max()) / 2 - 0.5
    cam.data.shift_y += (p[:, 1].min() + p[:, 1].max()) / 2 - 0.5
    k = 0.74 / span
    cam.data.lens *= k
    cam.data.shift_x *= k
    cam.data.shift_y *= k
    g = kit.box(-40, 40, -40, 40, -0.02, 0, kit.M("floor", "#e9e4da", 1).m)
    g.is_shadow_catcher = True
    kit.sky("#ffffff", "#f6f2ea", 1.0, "#e8e2d6")
    # The light comes over the camera's right shoulder, a little from behind, so shadows fall to the left.
    kit.sun(180 - az + 122, 50, 3.0, "#fff3df", 3)
    kit.sun(180 - az - 40, 40, 0.7, "#eaf0ff", 30)
    s.render.filepath = str(Path(o["out"]).resolve() / f"{name}.png")
    bpy.ops.render.render(write_still=True)
