"""Cloud banks on nothing, to drift over the coast. `--view 1..3`"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *  # noqa: F403

o = args()
k = int(o.get("view", 1))
s, stash = reset(2400, 840, 96, True, exposure=1.35, look="AgX - Medium High Contrast")
W, H = 24.0, 8.4

m = bpy.data.materials.new("cloud")
m.use_nodes = True
nt = m.node_tree
nt.nodes.clear()
N, L = nt.nodes.new, nt.links.new


def math_node(op, a, b=None, c=None):
    n = N("ShaderNodeMath")
    n.operation = op
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            L(v, n.inputs[i])
    return n.outputs[0]


geo = N("ShaderNodeNewGeometry")
sep = N("ShaderNodeSeparateXYZ")
L(geo.outputs["Position"], sep.inputs[0])
x, y, z = sep.outputs


def noise(scale, detail, seed, rough=0.6, stretch=1.0):
    mp = N("ShaderNodeMapping")
    mp.inputs["Location"].default_value = (seed * 7.3, seed * 3.1, seed * 5.7)
    mp.inputs["Scale"].default_value = (stretch, 1, 1)
    L(geo.outputs["Position"], mp.inputs[0])
    n = N("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value = scale, detail, rough
    L(mp.outputs[0], n.inputs["Vector"])
    return n.outputs[0]


# where there is cloud at all: big lumps, thinning toward every edge of the frame
lump = noise(0.2, 2, k, 0.5, 0.7)
puff = noise(0.8, 9, k + 10, 0.62)
ex = math_node("POWER", math_node("ABSOLUTE", math_node("DIVIDE", x, W / 2 * 0.96)), 5.0)
ez = math_node("POWER", math_node("ABSOLUTE", math_node("DIVIDE", z, H / 2 * (0.9, 0.72, 0.6)[k - 1])), 2.0)
ey = math_node("POWER", math_node("ABSOLUTE", math_node("DIVIDE", y, 2.0)), 2.0)
body = math_node("ADD", math_node("MULTIPLY", lump, 1.5), math_node("MULTIPLY", puff, 1.05))
body = math_node("SUBTRACT", body, math_node("ADD", math_node("ADD", ex, math_node("MULTIPLY", ez, 0.55)), math_node("MULTIPLY", ey, 0.4)))
dens = math_node("MULTIPLY", math_node("MAXIMUM", math_node("SUBTRACT", body, (1.02, 1.08, 1.14)[k - 1]), 0.0), 26.0)
vol = N("ShaderNodeVolumePrincipled")
vol.inputs["Color"].default_value = (1, 1, 1, 1)
vol.inputs["Anisotropy"].default_value = 0.35
L(dens, vol.inputs["Density"])
L(vol.outputs[0], N("ShaderNodeOutputMaterial").inputs["Volume"])
box(-W / 2, W / 2, -2, 2, -H / 2, H / 2, m)
s.cycles.volume_bounces = 6
s.cycles.max_bounces = 8
sky("#c9dcf2", "#ffffff", 1.5, "#dfe8f2")
sun(-150, 55, 7.0, "#fff3e0")
camera((0, -60, 0), (0, 0, 0), 36 * 60 / W, sensor=36)
render(o, "/tmp/cloud.png")
