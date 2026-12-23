"""Line drawings with hidden lines removed, and the size of every piece.

    blender -b -P drawings.py -- --out drawings.json

An edge is drawn where the surface turns or ends. It is cut into short steps, and a step is kept when nothing lies
between it and the eye. Output: per piece its size in mm and, per view, the box and one SVG path in mm."""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
from furniture import PIECES, bounds, build, kit  # noqa: E402

MM = 100
VIEWS = {  # name: (towards the eye, right, up)
    "front": ((0, -1, 0), (1, 0, 0), (0, 0, 1)),
    "side": ((1, 0, 0), (0, 1, 0), (0, 0, 1)),
    "top": ((0, 0, 1), (1, 0, 0), (0, 1, 0)),
}


def surfaces(objs):
    v, f, edges, k = [], [], set(), 0
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        me = o.evaluated_get(dg).to_mesh()
        m = o.matrix_world
        p = [m @ q.co for q in me.vertices]
        rot = m.to_3x3().inverted().transposed()
        sides = {}
        for poly in me.polygons:
            f.append([k + i for i in poly.vertices])
            for e in poly.edge_keys:
                sides.setdefault(e, []).append((rot @ poly.normal).normalized())
        for (a, b), n in sides.items():
            if len(n) == 1 or n[0].dot(n[1]) < math.cos(math.radians(38)):
                key = tuple(sorted((tuple(round(c, 3) for c in p[a]), tuple(round(c, 3) for c in p[b]))))
                edges.add((key, None))
            else:  # a rounded side: drawn only where it turns away from the eye
                key = tuple(sorted((tuple(round(c, 3) for c in p[a]), tuple(round(c, 3) for c in p[b]))))
                edges.add((key, (tuple(n[0]), tuple(n[1]))))
        v += p
        k += len(p)
    return BVHTree.FromPolygons(v, f), edges


def draw(tree, edges, eye, right, up):
    eye, right, up = Vector(eye), Vector(right), Vector(up)
    lines = set()
    for (a, b), n in edges:
        if n and Vector(n[0]).dot(eye) * Vector(n[1]).dot(eye) > -1e-6:
            continue
        a, b = Vector(a), Vector(b)
        flat = Vector(((b - a).dot(right), (b - a).dot(up)))
        if flat.length < 0.004:
            continue
        steps = max(2, int(flat.length / 0.02))
        run = None
        for i in range(steps + 1):
            seen = False
            if i < steps:
                p = a + (b - a) * ((i + 0.5) / steps) + eye * 0.006
                seen = tree.ray_cast(p, eye)[0] is None
            if seen and run is None:
                run = i
            if not seen and run is not None:
                q = [a + (b - a) * (t / steps) for t in (run, i)]
                lines.add(tuple(sorted((round(x.dot(right) * MM, 1), round(x.dot(up) * MM, 1)) for x in q)))
                run = None
    return lines


def path(lines, x0, y1):
    """Joined where the end of one is the start of the next, so the file stays small."""
    out, last = [], None
    num = lambda c: f"{c:.1f}".rstrip("0").rstrip(".")
    for a, b in sorted(lines):
        if a != last:
            out.append(f"M{num(a[0] - x0)} {num(y1 - a[1])}")
        out.append(f"L{num(b[0] - x0)} {num(y1 - b[1])}")
        last = b
    return "".join(out)


o = kit.args()
made = {}
for name in PIECES:
    kit.reset(64, 64)
    s = build(name, sharp=True, plain=True)
    lo, hi = bounds(s.made)
    tree, edges = surfaces(s.made)
    size = (hi - lo) * MM
    piece = {"size": [int(round(c)) for c in size], "views": {}}
    looks = dict(VIEWS)
    a, e = math.radians(PIECES[name][3]), math.radians(PIECES[name][4] + 6)
    eye = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    right = Vector((math.cos(a), math.sin(a), 0))
    looks["whole"] = (eye, right, eye.cross(right))
    for view, (e, r, u) in looks.items():
        lines = draw(tree, edges, e, r, u)
        p = np.array([q for l in lines for q in l])
        (x0, y0), (x1, y1) = p.min(0), p.max(0)
        piece["views"][view] = {"w": round(x1 - x0, 1), "h": round(y1 - y0, 1), "d": path(lines, x0, y1)}
    made[name] = piece
    print(name, piece["size"], {k: len(v["d"]) for k, v in piece["views"].items()})
Path(o["out"]).write_text(json.dumps(made))
