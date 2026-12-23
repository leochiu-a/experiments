"""One GLB per piece for the product pages: blender -b -P models.py -- --out <folder>
Its paint is the material called "paint"; everything else keeps its colour."""
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).parent))
from furniture import PIECES, build, kit  # noqa: E402

o = kit.args()
out = Path(o["out"]).resolve()
out.mkdir(parents=True, exist_ok=True)
for name in PIECES:
    kit.reset(64, 64)
    s = build(name, plain=True)
    for q in bpy.context.scene.collection.objects:
        q.select_set(q in s.made)
        for m in q.modifiers:
            if m.type == "BEVEL":
                m.segments = 1
    bpy.context.view_layer.objects.active = s.made[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    bpy.ops.object.transform_apply()
    bpy.ops.export_scene.gltf(filepath=str(out / f"{name}.glb"), use_selection=True, export_apply=True,
                              export_texcoords=False, export_animations=False, export_yup=True)
