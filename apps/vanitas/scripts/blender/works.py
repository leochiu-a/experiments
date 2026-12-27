"""The watch taken apart, frame by frame: blender -b -P works.py -- --out <folder> [--frames 48 --scale 1]"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
marks = {}
import bpy  # noqa: E402
from extra import works  # noqa: E402
from still import kit, shoot  # noqa: E402

o = kit.args()
groups, root = works()
n = int(o.get("frames", 48))
pick = [int(x) for x in o["at"].split(",")] if "at" in o else range(n)


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


for i in pick:
    p = i / (n - 1)
    # It turns its side to us first, then comes apart, the front going before the back.
    turn, apart = ease(p / 0.55), ease((p - 0.14) / 0.8)
    root.rotation_euler = (math.radians(-6 - 12 * turn), math.radians(4 - 4 * turn), math.radians(-14 + 74 * turn))
    s = 1.28 - 0.42 * apart
    root.scale = (s, s, s)
    for k, (g, y) in enumerate(groups):
        g.location = (0, y * ease(apart * 1.35 - 0.35 * k / len(groups)), 0)
        g.rotation_euler = (0, 0.5 * apart * math.sin(k * 1.7) if k in (5, 7) else 0, 0)
    for ob in bpy.context.scene.objects:
        ob["layer"] = "watch"
    shoot(["none", "watch"], f"{o['out']}/{i:02d}", float(o.get("scale", 1)), int(o.get("samples", 56)), 4, ["watch"])
