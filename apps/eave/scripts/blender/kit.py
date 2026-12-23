"""Building kit for the Eave pictures. Everything is made from numbers; no files are read."""
import math
import sys

import bpy
import numpy as np

rng = np.random.default_rng(11)
TAU = 2 * math.pi


# ---------------------------------------------------------------- scene
def reset(width, height, samples=128, transparent=True, exposure=0.0, look="AgX - Medium High Contrast"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.03
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 8
    s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.cycles.sample_clamp_indirect = 4
    s.render.film_transparent = transparent
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = look
    s.view_settings.exposure = exposure
    s.render.resolution_x, s.render.resolution_y = width, height
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type != "CPU"
        s.cycles.device = "GPU"
    except Exception as e:  # noqa: BLE001
        print("no GPU:", e)
    stash = bpy.data.collections.new("stash")  # prototypes for instancing, never linked to the scene
    return s, stash


def args():
    """--out FILE --scale 0.5 --samples 64 --night"""
    a = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    o = {}
    i = 0
    while i < len(a):
        key = a[i].lstrip("-")
        if i + 1 < len(a) and not a[i + 1].startswith("--"):
            o[key] = a[i + 1]
            i += 2
        else:
            o[key] = True
            i += 1
    return o


def camera(loc, target, lens=28, shift_y=0.0, shift_x=0.0, focus=None, fstop=4.0, sensor=36):
    c = bpy.data.cameras.new("cam")
    c.lens, c.sensor_width, c.shift_y, c.shift_x = lens, sensor, shift_y, shift_x
    c.sensor_fit = "HORIZONTAL"
    if focus:
        c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, focus, fstop
    o = bpy.data.objects.new("cam", c)
    from mathutils import Vector

    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def sun(azimuth, elevation, strength, color="#ffe9c8", angle=0.6):
    """azimuth: degrees from +y (away from the camera) clockwise, where the light comes from."""
    from mathutils import Vector

    a, e = math.radians(azimuth), math.radians(elevation)
    d = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
    l = bpy.data.lights.new("sun", "SUN")
    l.energy, l.angle, l.color = strength, math.radians(angle), rgb(color)[:3]
    o = bpy.data.objects.new("sun", l)
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def sky(zenith, horizon, strength, ground="#8d8778"):
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    co = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    ramp = n.new("ShaderNodeValToRGB")
    mr = n.new("ShaderNodeMapRange")
    mr.inputs[1].default_value, mr.inputs[2].default_value = -1, 1
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.46, rgb(ground)
    e[1].position, e[1].color = 0.9, rgb(zenith)
    m = e.new(0.51)
    m.color = rgb(horizon)
    l.new(co.outputs["Generated"], sep.inputs[0])
    l.new(sep.outputs[2], mr.inputs[0])
    l.new(mr.outputs[0], ramp.inputs[0])
    b = n["Background"]
    l.new(ramp.outputs[0], b.inputs[0])
    b.inputs[1].default_value = strength
    bpy.context.scene.world = w


def lamp(loc, energy, color="#ffb562", size=0.25, rot=None, kind="POINT", spot=1.2):
    l = bpy.data.lights.new("lamp", kind)
    l.energy, l.color = energy, rgb(color)[:3]
    if kind == "AREA":
        l.size = size
    else:
        l.shadow_soft_size = size
    if kind == "SPOT":
        l.spot_size, l.spot_blend = spot, 0.8
    o = bpy.data.objects.new("lamp", l)
    o.location = loc
    if rot:
        o.rotation_euler = rot
    bpy.context.scene.collection.objects.link(o)
    return o


def render(o, default):
    s = bpy.context.scene
    s.render.resolution_percentage = int(float(o.get("scale", 1)) * 100)
    if "samples" in o:
        s.cycles.samples = int(o["samples"])
    s.render.filepath = o.get("out", default)
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- materials
def rgb(h):
    c = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


class M:
    """A Principled material with a few helpers for wiring nodes."""

    def __init__(self, name, color="#ffffff", rough=0.7, **inputs):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.n, self.l = self.m.node_tree.nodes, self.m.node_tree.links
        self.b = self.n["Principled BSDF"]
        self.b.inputs["Base Color"].default_value = rgb(color)
        self.b.inputs["Roughness"].default_value = rough
        for k, v in inputs.items():
            self.b.inputs[k.replace("_", " ")].default_value = v

    def node(self, kind, **kw):
        x = self.n.new("ShaderNode" + kind)
        for k, v in kw.items():
            if k in x.inputs:
                x.inputs[k].default_value = v
            else:
                setattr(x, k, v)
        return x

    def link(self, a, b):
        self.l.new(a, b)
        return self

    def pos(self):
        return self.node("NewGeometry").outputs["Position"]

    def wall_uv(self):
        """World position flattened on the face: (along, up), so joints line up over a whole building."""
        g = self.node("NewGeometry")
        p, nn = self.node("SeparateXYZ"), self.node("SeparateXYZ")
        self.link(g.outputs["Position"], p.inputs[0]).link(g.outputs["True Normal"], nn.inputs[0])

        def step(o):
            a = self.node("Math", operation="ABSOLUTE")
            t = self.node("Math", operation="GREATER_THAN")
            t.inputs[1].default_value = 0.6
            self.link(o, a.inputs[0]).link(a.outputs[0], t.inputs[0])
            return t.outputs[0]

        def mix(f, a, b):
            m = self.node("Mix", data_type="FLOAT")
            self.link(f, m.inputs[0]).link(a, m.inputs[2]).link(b, m.inputs[3])
            return m.outputs[0]

        c = self.node("CombineXYZ")
        self.link(mix(step(nn.outputs[0]), p.outputs[0], p.outputs[1]), c.inputs[0])
        self.link(mix(step(nn.outputs[2]), p.outputs[2], p.outputs[1]), c.inputs[1])
        return c.outputs[0]

    def noise(self, scale, detail=4, rough=0.55, vec=None, distortion=0.0):
        t = self.node("TexNoise")
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = detail
        t.inputs["Roughness"].default_value = rough
        t.inputs["Distortion"].default_value = distortion
        self.link(vec or self.pos(), t.inputs["Vector"])
        return t.outputs[0]

    def ramp(self, fac, stops):
        r = self.node("ValToRGB")
        e = r.color_ramp.elements
        while len(e) < len(stops):
            e.new(0.5)
        for x, (p, c) in zip(e, stops):
            x.position, x.color = p, rgb(c)
        self.link(fac, r.inputs[0])
        return r.outputs[0]

    def mul(self, a, b, fac=1.0):
        x = self.node("Mix", data_type="RGBA", blend_type="MULTIPLY")
        x.inputs[0].default_value = fac
        self.link(a, x.inputs[6]).link(b, x.inputs[7])
        return x.outputs[2]

    def bump(self, height, strength, distance=0.02):
        x = self.node("Bump")
        x.inputs["Strength"].default_value, x.inputs["Distance"].default_value = strength, distance
        self.link(height, x.inputs["Height"])
        prev = self.b.inputs["Normal"].links
        if prev:
            self.link(prev[0].from_socket, x.inputs["Normal"])
        self.link(x.outputs[0], self.b.inputs["Normal"])
        return self

    def color(self, out):
        return self.link(out, self.b.inputs["Base Color"])


def plaster(name="plaster", tint=("#d9d3c6", "#f1ede3")):
    m = M(name, rough=0.9)
    m.color(m.ramp(m.noise(0.7, 8, 0.7), [(0.3, tint[0]), (0.6, tint[1])]))
    m.bump(m.noise(38, 6, 0.7), 0.22, 0.012)
    m.bump(m.noise(2.2, 3), 0.25, 0.05)
    return m.m


def stone(name="stone", w=1.2, h=0.6, colors=("#c9bba4", "#dfd4c0"), joint="#9a8c76", rough=0.75, gap=0.004):
    m = M(name, rough=rough)
    uv = m.wall_uv()
    b = m.node("TexBrick")
    for k, v in {"Scale": 1, "Mortar Size": gap, "Brick Width": w, "Row Height": h, "Bias": 0.0, "Mortar Smooth": 0.2}.items():
        b.inputs[k].default_value = v
    b.inputs["Color1"].default_value, b.inputs["Color2"].default_value = rgb(colors[0]), rgb(colors[1])
    b.inputs["Mortar"].default_value = rgb(joint)
    m.link(uv, b.inputs["Vector"])
    st = m.node("Mapping")
    st.inputs["Scale"].default_value = (0.7, 2.6, 1)
    m.link(uv, st.inputs[0])
    veins = m.ramp(m.noise(1.6, 8, 0.65, st.outputs[0], 0.6), [(0.3, "#d6cbbb"), (0.58, "#ffffff")])
    m.color(m.mul(m.mul(b.outputs[0], veins, 0.75), m.ramp(m.noise(0.5, 5), [(0.3, "#d8d0c4"), (0.7, "#ffffff")]), 0.7))
    m.bump(m.noise(14, 8, 0.7, st.outputs[0]), 0.35, 0.012)
    inv = m.node("Math", operation="SUBTRACT")
    inv.inputs[0].default_value = 1
    m.link(b.outputs[1], inv.inputs[1])
    m.bump(inv.outputs[0], 0.6, 0.01)
    return m.m


def wood(name="wood", a="#6b4527", b="#a87a4d", axis=0, rough=0.5):
    m = M(name, rough=rough)
    t = m.node("Mapping")
    s = [9, 9, 9]
    s[axis] = 0.6
    t.inputs["Scale"].default_value = s
    c = m.node("TexCoord")
    m.link(c.outputs["Object"], t.inputs[0])
    n = m.noise(2.4, 7, 0.65, t.outputs[0], 0.8)
    m.color(m.ramp(n, [(0.3, a), (0.68, b)]))
    m.bump(n, 0.15, 0.006)
    return m.m


def fabric(name, color, scale=260, dark=None):
    m = M(name, color, 0.95, Sheen_Weight=0.3)
    m.color(m.ramp(m.noise(3, 4), [(0.3, dark or color), (0.7, color)]))
    m.bump(m.noise(scale, 2), 0.25, 0.003)
    m.bump(m.noise(5, 4), 0.35, 0.03)
    return m.m


def leaf_mat(name, stops, translucency=0.35, rough=0.42):
    """Colour varies per instance; light passes through."""
    m = M(name, rough=rough)
    r = m.node("ObjectInfo").outputs["Random"]
    col = m.ramp(r, stops)
    m.color(col)
    t = m.node("BsdfTranslucent")
    m.link(col, t.inputs[0])
    x = m.node("MixShader")
    x.inputs[0].default_value = translucency
    m.link(m.b.outputs[0], x.inputs[1]).link(t.outputs[0], x.inputs[2])
    m.link(x.outputs[0], m.n["Material Output"].inputs[0])
    return m.m


def glass(name="glass", tint="#dfe9ea", rough=0.02, mirror=0.0):
    """Window glass: clear with a Fresnel mirror, and it lets sunlight through."""
    m = M(name)
    tr, gl = m.node("BsdfTransparent"), m.node("BsdfGlossy")
    tr.inputs[0].default_value = rgb(tint)
    gl.inputs["Roughness"].default_value = rough
    f = m.node("Fresnel")
    f.inputs[0].default_value = 1.5
    add = m.node("Math", operation="ADD")
    add.inputs[1].default_value = mirror
    x = m.node("MixShader")
    m.link(f.outputs[0], add.inputs[0]).link(add.outputs[0], x.inputs[0])
    m.link(tr.outputs[0], x.inputs[1]).link(gl.outputs[0], x.inputs[2])
    m.link(x.outputs[0], m.n["Material Output"].inputs[0])
    return m.m


def water(name="water", tint="#c9eef0", ripple=0.35, scale=1.1):
    m = M(name)
    n1 = m.noise(scale, 3, 0.5, distortion=0.8)
    n2 = m.noise(scale * 4, 2, 0.5)
    b = m.node("Bump")
    b.inputs["Strength"].default_value, b.inputs["Distance"].default_value = ripple, 0.06
    b2 = m.node("Bump")
    b2.inputs["Strength"].default_value, b2.inputs["Distance"].default_value = ripple * 0.5, 0.02
    m.link(n1, b.inputs["Height"]).link(n2, b2.inputs["Height"]).link(b.outputs[0], b2.inputs["Normal"])
    tr, gl, f = m.node("BsdfRefraction"), m.node("BsdfGlossy"), m.node("Fresnel")
    tp, lp = m.node("BsdfTransparent"), m.node("LightPath")
    tr.inputs[0].default_value = tp.inputs[0].default_value = rgb(tint)
    tr.inputs["IOR"].default_value = f.inputs[0].default_value = 1.33
    gl.inputs["Roughness"].default_value = tr.inputs["Roughness"].default_value = 0.0
    x, y = m.node("MixShader"), m.node("MixShader")
    for t in (tr, gl, f):
        m.link(b2.outputs[0], t.inputs["Normal"])
    m.link(f.outputs[0], x.inputs[0]).link(tr.outputs[0], x.inputs[1]).link(gl.outputs[0], x.inputs[2])
    m.link(lp.outputs["Is Shadow Ray"], y.inputs[0]).link(x.outputs[0], y.inputs[1]).link(tp.outputs[0], y.inputs[2])
    m.link(y.outputs[0], m.n["Material Output"].inputs[0])
    return m.m


def pool_tile(name="pool", a="#2a96bd", b="#4fbcd6", caustics=1.0, emit=0.0):
    """Small mosaic, with the light net that waves throw on the floor painted in."""
    m = M(name, rough=0.4)
    uv = m.wall_uv()
    k = m.node("TexBrick", offset=0.0)
    for q, v in {"Scale": 1, "Mortar Size": 0.004, "Brick Width": 0.12, "Row Height": 0.12}.items():
        k.inputs[q].default_value = v
    k.inputs["Color1"].default_value, k.inputs["Color2"].default_value = rgb(a), rgb(b)
    k.inputs["Mortar"].default_value = rgb("#8fd0de")
    m.link(uv, k.inputs["Vector"])
    warp = m.node("TexNoise")
    warp.inputs["Scale"].default_value = 1.3
    m.link(m.pos(), warp.inputs["Vector"])
    ad = m.node("VectorMath", operation="MULTIPLY_ADD")
    ad.inputs[1].default_value = (0.9, 0.9, 0.9)
    m.link(warp.outputs["Color"], ad.inputs[0]).link(m.pos(), ad.inputs[2])
    v = m.node("TexVoronoi", feature="SMOOTH_F1")
    v.inputs["Scale"].default_value = 2.1
    v.inputs["Smoothness"].default_value = 0.35
    m.link(ad.outputs[0], v.inputs["Vector"])
    net = m.ramp(v.outputs[0], [(0.35, "#8a9a9a"), (0.62, "#c4d6d4"), (0.8, "#ffffff")])
    col = m.mul(k.outputs[0], net, 0.8 * caustics)
    m.color(col)
    if emit:
        m.link(col, m.b.inputs["Emission Color"])
        m.b.inputs["Emission Strength"].default_value = emit
    return m.m


def glow(name, color, strength):
    m = M(name, color)
    m.b.inputs["Emission Color"].default_value = rgb(color)
    m.b.inputs["Emission Strength"].default_value = strength
    return m.m


# ---------------------------------------------------------------- meshes
def link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o)
    return o


def mesh(name, v, f, mats=None, idx=None, smooth=False, coll=None, colors=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(int(i) for i in q) for q in f])
    for m in mats if isinstance(mats, (list, tuple)) else [mats] if mats else []:
        me.materials.append(m)
    if idx is not None:
        me.polygons.foreach_set("material_index", np.asarray(idx, np.int32))
    if colors is not None:
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.c_[np.asarray(colors, np.float32), np.ones(len(v))].astype(np.float32).ravel())
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()
    return link(bpy.data.objects.new(name, me), coll)


def box(x0, x1, y0, y1, z0, z1, mat, bevel=0.0, rot=0.0, soft=0, coll=None):
    """Axis-aligned box from its bounds; `soft` puffs it up like a cushion."""
    c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    h = ((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2)
    v = [(sx * h[0], sy * h[1], sz * h[2]) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)]
    o = mesh("box", v, f, mat, coll=coll)
    o.location, o.rotation_euler = c, (0, 0, rot)
    if soft:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = min(h) * 0.55, 3
        s = o.modifiers.new("s", "SUBSURF")
        s.levels = s.render_levels = 2
        t = bpy.data.textures.new("n", "CLOUDS")
        t.noise_scale = 0.35
        d = o.modifiers.new("d", "DISPLACE")
        d.texture, d.strength, d.texture_coords, d.mid_level = t, 0.05 * soft, "GLOBAL", 0.5
        o.data.polygons.foreach_set("use_smooth", [True] * 6)
    elif bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = bevel, 2
    return o


def arch_wall(x0, x1, z0, z1, holes, depth, mat, at=(0, 0, 0), rot=0.0, coll=None):
    """A wall in the xz plane with openings. holes: (x0, x1, z0, spring, arched) in wall coordinates."""
    cu = bpy.data.curves.new("wall", "CURVE")
    cu.dimensions, cu.fill_mode, cu.extrude = "2D", "BOTH", depth / 2
    cu.bevel_depth = 0.012
    cu.bevel_resolution = 1

    def spline(p):
        s = cu.splines.new("POLY")
        s.points.add(len(p) - 1)
        for q, (x, y) in zip(s.points, p):
            q.co = (x, y, 0, 1)
        s.use_cyclic_u = True

    spline([(x0, z0), (x1, z0), (x1, z1), (x0, z1)])
    for a, b, lo, hi, arched in holes:
        r = (b - a) / 2
        top = [(a + r - r * math.cos(t), hi + r * math.sin(t)) for t in np.linspace(0, math.pi, 28)] if arched else [(a, hi), (b, hi)]
        spline([(a, lo)] + top + [(b, lo)])
    o = bpy.data.objects.new("wall", cu)
    cu.materials.append(mat)
    o.location, o.rotation_euler = at, (math.pi / 2, 0, rot)
    return link(o, coll)


def lathe(profile, mat, at=(0, 0, 0), n=48, coll=None, smooth=True, scale=1.0):
    a = np.linspace(0, TAU, n, endpoint=False)
    v = [(r * math.cos(t) * scale, r * math.sin(t) * scale, z * scale) for r, z in profile for t in a]
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(profile) - 1) for j in range(n)]
    o = mesh("lathe", v, f, mat, smooth=smooth, coll=coll)
    o.location = at
    return o


def tube(points, radius, mat, n=8, coll=None):
    p = np.asarray(points, float)
    r = np.broadcast_to(np.asarray(radius, float), (len(p),))
    v, f = [], []
    ref = np.array([0.31, 0.12, 0.94])
    for i in range(len(p)):
        t = p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]
        t = t / (np.linalg.norm(t) + 1e-9)
        q = ref if abs(t @ ref) < 0.93 else np.array([1.0, 0.1, 0.0])
        u = np.cross(t, q)
        u /= np.linalg.norm(u)
        w = np.cross(t, u)
        v += [p[i] + r[i] * (math.cos(a) * u + math.sin(a) * w) for a in np.linspace(0, TAU, n, endpoint=False)]
    for i in range(len(p) - 1):
        f += [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for j in range(n)]
    return mesh("tube", v, f, mat, smooth=True, coll=coll)


def grid(x0, x1, y0, y1, nx, ny, height, mat, smooth=True, colors=None):
    """Terrain or cloth: height(x, y) -> z, both arrays."""
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
    Z = height(X, Y)
    f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    return mesh("grid", np.c_[X.ravel(), Y.ravel(), Z.ravel()], f, mat, smooth=smooth, colors=colors)


# ---------------------------------------------------------------- scattering
def _scatter_group(coll):
    """One node group per prototype collection."""
    if coll.name in bpy.data.node_groups:
        return bpy.data.node_groups[coll.name]
    g = bpy.data.node_groups.new(coll.name, "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    n, l = g.nodes, g.links
    i, o = n.new("NodeGroupInput"), n.new("NodeGroupOutput")
    pts, inst, ci = n.new("GeometryNodeMeshToPoints"), n.new("GeometryNodeInstanceOnPoints"), n.new("GeometryNodeCollectionInfo")
    ci.inputs["Separate Children"].default_value = True
    ci.inputs["Reset Children"].default_value = True
    inst.inputs["Pick Instance"].default_value = True

    def attr(name, kind):
        a = n.new("GeometryNodeInputNamedAttribute")
        a.data_type = kind
        a.inputs[0].default_value = name
        return next(x for x in a.outputs if x.enabled and x.name == "Attribute")

    eul = n.new("FunctionNodeEulerToRotation")
    l.new(attr("rot", "FLOAT_VECTOR"), eul.inputs[0])
    l.new(i.outputs[0], pts.inputs[0])
    l.new(pts.outputs[0], inst.inputs["Points"])
    ci.inputs["Collection"].default_value = coll
    l.new(ci.outputs[0], inst.inputs["Instance"])
    l.new(attr("idx", "INT"), inst.inputs["Instance Index"])
    l.new(eul.outputs[0], inst.inputs["Rotation"])
    l.new(attr("scl", "FLOAT"), inst.inputs["Scale"])
    l.new(inst.outputs[0], o.inputs[0])
    return g


def scatter(points, rots, scales, coll, pick=None):
    """Instance the objects of `coll` on points (n,3) with Euler rotations (n,3) and scales (n,)."""
    p = np.asarray(points, np.float32).reshape(-1, 3)
    if not len(p):
        return None
    n = len(p)
    me = bpy.data.meshes.new("pts")
    me.vertices.add(n)
    me.vertices.foreach_set("co", p.ravel())
    k = len(coll.objects)
    pick = rng.integers(0, k, n) if pick is None else np.asarray(pick)
    for name, kind, val, key in (("rot", "FLOAT_VECTOR", rots, "vector"), ("scl", "FLOAT", np.broadcast_to(scales, (n,)), "value"), ("idx", "INT", pick, "value")):
        a = me.attributes.new(name, kind, "POINT")
        a.data.foreach_set(key, np.asarray(val, np.int32 if kind == "INT" else np.float32).ravel())
    o = link(bpy.data.objects.new("scatter", me))
    m = o.modifiers.new("s", "NODES")
    m.node_group = _scatter_group(coll)
    return o


def euler_from_z(dirs, spin=None):
    """Euler angles (xyz) that turn +z to each direction, with a random spin round it."""
    d = np.asarray(dirs, float)
    d = d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9)
    tilt = np.arccos(np.clip(d[:, 2], -1, 1))
    yaw = np.arctan2(d[:, 1], d[:, 0]) + math.pi / 2
    from mathutils import Matrix

    out = np.zeros_like(d)
    spin = rng.uniform(0, TAU, len(d)) if spin is None else np.broadcast_to(spin, (len(d),))
    for i in range(len(d)):
        m = Matrix.Rotation(yaw[i], 3, "Z") @ Matrix.Rotation(tilt[i], 3, "X") @ Matrix.Rotation(spin[i], 3, "Z")
        out[i] = m.to_euler("XYZ")
    return out


def collection(name):
    return bpy.data.collections.new(name)


# ---------------------------------------------------------------- plants
def blade(length, width, fold=0.25, droop=0.3, seg=4, tip=1.0):
    """A leaf along +x, folded along its middle. Returns verts, faces."""
    v, f = [], []
    for i in range(seg + 1):
        t = i / seg
        w = width * (math.sin(math.pi * min(1, t * 0.92 + 0.04)) ** 0.8) * (1 - 0.25 * t * tip)
        x, z = length * t, -droop * length * t * t
        v += [(x, -w / 2, z + fold * w), (x, 0, z), (x, w / 2, z + fold * w)]
    for i in range(seg):
        a = i * 3
        f += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
    return np.array(v), f


def place(v, yaw=0, pitch=0, roll=0, at=(0, 0, 0), s=1.0):
    cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
    rx = np.array([[1, 0, 0], [0, cr, -sr], [0, sr, cr]])
    ry = np.array([[cp, 0, -sp], [0, 1, 0], [sp, 0, cp]])
    rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    return (np.asarray(v) * s) @ (rz @ ry @ rx).T + np.asarray(at)


class Joiner:
    def __init__(self):
        self.v, self.f, self.i, self.k = [], [], [], 0

    def add(self, v, f, mat=0):
        self.v.append(np.asarray(v))
        self.f += [tuple(a + self.k for a in q) for q in f]
        self.i += [mat] * len(f)
        self.k += len(v)

    def make(self, name, mats, coll=None, smooth=True):
        return mesh(name, np.concatenate(self.v), self.f, mats, self.i, smooth, coll)


GREENS = [(0.0, "#2e4a1c"), (0.35, "#4c6b26"), (0.7, "#7d9436"), (1.0, "#a5b04a")]
PINKS = [(0.0, "#a10f66"), (0.4, "#cf1f86"), (0.75, "#e63b9b"), (1.0, "#f0469a")]


def plants(pink=PINKS, green=GREENS):
    """Prototype collections used by every scene."""
    P = {}
    leaf = leaf_mat("leaf", green)
    deep = leaf_mat("deep", [(0, "#1d3417"), (0.5, "#2f4d21"), (1, "#4e6b2c")], 0.25)
    bract = leaf_mat("bract", pink, 0.5, 0.6)
    white = M("tubeflower", "#fff6dc", 0.6).m
    stem = M("stem", "#5a4632", 0.8).m
    P["mats"] = dict(leaf=leaf, deep=deep, bract=bract, stem=stem, white=white)

    def twig(mat, count, length, leaf_len, leaf_w, name, coll, flowers=0):
        j = Joiner()
        for i in range(count):
            t = (i + 1) / count
            v, f = blade(leaf_len * rng.uniform(0.7, 1.15), leaf_w * rng.uniform(0.8, 1.2), 0.22, rng.uniform(0, 0.5), 3)
            j.add(place(v, rng.uniform(0, TAU), rng.uniform(-0.2, 0.9), rng.uniform(-0.6, 0.6), (rng.normal(0, 0.012), rng.normal(0, 0.012), length * t)), f, 0)
        for _ in range(flowers):
            c = np.array([rng.normal(0, 0.05), rng.normal(0, 0.05), length * rng.uniform(0.55, 1.15)])
            tilt, yaw = rng.uniform(-0.3, 1.2), rng.uniform(0, TAU)
            for q in range(3):
                v, f = blade(0.05, 0.042, 0.1, -0.35, 3)
                j.add(place(v, yaw + q * TAU / 3, tilt, rng.uniform(-0.3, 0.3), c), f, 1)
        return j.make(name, [mat, bract], coll)

    P["vine"] = collection("vine")
    for i in range(5):
        twig(leaf, 11, 0.2, 0.085, 0.052, f"v{i}", P["vine"])
    P["bloom"] = collection("bloom")
    for i in range(5):
        twig(leaf, 4, 0.16, 0.07, 0.045, f"b{i}", P["bloom"], flowers=11)
    P["bush"] = collection("bush")
    for i in range(4):
        twig(deep, 14, 0.24, 0.1, 0.045, f"h{i}", P["bush"])
    P["olive"] = collection("olive")
    oliv = leaf_mat("olive", [(0, "#4f5f3c"), (0.5, "#76875a"), (1, "#a9b58c")], 0.2)
    for i in range(4):
        twig(oliv, 16, 0.26, 0.07, 0.016, f"o{i}", P["olive"])
    P["needle"] = collection("needle")
    cyp = leaf_mat("cyp", [(0, "#152a17"), (0.6, "#254021"), (1, "#3f5a2c")], 0.12, 0.6)
    for i in range(3):
        j = Joiner()
        for _ in range(16):
            v, f = blade(rng.uniform(0.1, 0.2), 0.018, 0.2, -0.3, 2)
            j.add(place(v, rng.uniform(0, TAU), rng.uniform(0.5, 1.5)), f)
        j.make(f"n{i}", [cyp], P["needle"])
    P["grass"] = collection("grass")
    gr = leaf_mat("grass", [(0, "#4a6b22"), (0.5, "#6a8d2f"), (1, "#93ab4c")], 0.4, 0.55)
    for i in range(4):
        j = Joiner()
        for _ in range(16):
            v, f = blade(rng.uniform(0.04, 0.085), 0.006, 0.1, rng.uniform(0.1, 0.8), 2)
            j.add(place(v, rng.uniform(0, TAU), rng.uniform(0.8, 1.45), 0, (rng.normal(0, 0.035), rng.normal(0, 0.035), 0)), f)
        j.make(f"g{i}", [gr], P["grass"])
    P["spike"] = collection("spike")
    lav = leaf_mat("lav", [(0, "#4b3a7d"), (0.6, "#7a63ad"), (1, "#a58cc9")], 0.3)
    for i in range(3):
        j = Joiner()
        for _ in range(7):
            h, a, lean = rng.uniform(0.4, 0.75), rng.uniform(0, TAU), rng.uniform(0.02, 0.2)
            v, f = blade(h, 0.012, 0.3, 0.05, 2)
            j.add(place(v, a, math.pi / 2 - lean), f, 1)
            for q in range(16):
                t = h * (0.55 + 0.45 * q / 16)
                v, f = blade(0.03, 0.02, 0.2, 0, 2)
                j.add(place(v, q * 2.4, 0.5, 0, (math.cos(a) * math.sin(lean) * t, math.sin(a) * math.sin(lean) * t, t)), f, 0)
        j.make(f"s{i}", [lav, deep], P["spike"])
    P["agave"] = collection("agave")
    ag = leaf_mat("agave", [(0, "#4d6a58"), (1, "#8fa68a")], 0.1, 0.5)
    for i in range(2):
        j = Joiner()
        for q in range(34):
            t = q / 34
            v, f = blade(0.75 * (0.6 + 0.4 * (1 - t)), 0.1, 0.35, 0.12 - 0.3 * t, 5)
            j.add(place(v, q * 2.4, 0.15 + 1.25 * t), f)
        j.make(f"a{i}", [ag], P["agave"])
    P["frond"] = collection("frond")
    pf = leaf_mat("frond", [(0, "#2f4a1b"), (0.6, "#5f7a2c"), (1, "#94a045")], 0.35, 0.4)
    for i in range(4):
        j, L, curl = Joiner(), 2.6, rng.uniform(0.75, 1.15)
        n = 58
        for q in range(n):
            t = 0.12 + 0.88 * q / (n - 1)
            x, z = L * t * (1 - 0.12 * t * curl), 0.35 * L * t - 0.62 * curl * L * t**2.2 * 0.8
            ln = 0.75 * math.sin(math.pi * min(1, t * 0.86 + 0.1)) ** 0.7
            for side in (-1, 1):
                v, f = blade(ln * rng.uniform(0.85, 1.1), 0.045, 0.3, 0.55 + 0.4 * rng.random(), 4)
                j.add(place(v, side * rng.uniform(0.75, 1.0) * (1.15 - 0.35 * t), 0.2 + rng.normal(0, 0.12), side * 0.5, (x, 0, z)), f)
        ts = np.linspace(0, 1, 14)
        for a, b in zip(ts[:-1], ts[1:]):
            pa = np.array([L * a * (1 - 0.12 * a * curl), 0, 0.35 * L * a - 0.62 * curl * L * a**2.2 * 0.8])
            pb = np.array([L * b * (1 - 0.12 * b * curl), 0, 0.35 * L * b - 0.62 * curl * L * b**2.2 * 0.8])
            w = 0.03 * (1 - 0.8 * a)
            j.add([pa + (0, -w, 0), pa + (0, w, 0), pb + (0, w, 0), pb + (0, -w, 0)], [(0, 1, 2, 3)])
        j.make(f"f{i}", [pf], P["frond"])
    return P


def vine(P, path, radius, density=260, bloom=0.3, hang=0.0, scale=1.0):
    """A creeper along a polyline: leaves and blossom in a loose tube, thinning towards its edge."""
    p = np.asarray(path, float)
    seg = np.linalg.norm(np.diff(p, axis=0), axis=1)
    n = int(seg.sum() * density)
    s = rng.choice(len(seg), n, p=seg / seg.sum())
    t = rng.random(n)[:, None]
    c = p[s] * (1 - t) + p[s + 1] * t
    lump = 0.55 + 0.45 * np.sin(c @ np.array([2.1, 1.7, 2.9]) + 1.3 * np.sin(c @ np.array([0.9, 1.1, -0.7])))
    off = rng.normal(0, 1, (n, 3)) * radius * 0.55 * lump[:, None]
    off[:, 2] -= hang * np.abs(rng.normal(0, 1, n)) * lump
    d = off / (radius + 1e-6) + rng.normal(0, 0.5, (n, 3)) + (0, 0, 0.7)
    patch = 0.5 + 0.5 * np.sin(c @ np.array([1.3, 2.2, 1.9]) + 0.7)
    is_b = rng.random(n) < bloom * (0.25 + 1.5 * patch)
    for m, coll in ((~is_b, P["vine"]), (is_b, P["bloom"])):
        scatter(c[m] + off[m], euler_from_z(d[m]), rng.uniform(0.7, 1.25, m.sum()) * scale, coll)
    tube(p + rng.normal(0, 0.02, p.shape), 0.018, P["mats"]["stem"], 5)


def curtain(P, x0, x1, y, z0, z1, density=140, bloom=0.35, normal=(0, -1, 0), thickness=0.12, along=(1, 0, 0), gaps=0.35):
    """A creeper on a wall. (x0..x1) runs along `along`, from the wall plane through y (or x)."""
    al, no = np.array(along, float), np.array(normal, float)
    n = int((x1 - x0) * (z1 - z0) * density)
    u, h = rng.uniform(x0, x1, n), z0 + (z1 - z0) * rng.random(n) ** 1.25
    keep = np.sin(u * 2.7 + 1.5 * np.sin(h * 1.7)) * 0.5 + 0.5 + 0.25 * np.sin(u * 7.1 + h * 3.3) > gaps + 0.35 * (h - z0) / (z1 - z0)
    u, h = u[keep], h[keep]
    n = len(u)
    base = np.array([0, y, 0]) if abs(al[0]) > 0.5 else np.array([y, 0, 0])
    p = base + np.outer(u, al) + np.outer(np.abs(rng.normal(0, thickness, n)), no) + np.c_[np.zeros((n, 2)), h]
    d = no + rng.normal(0, 0.6, (n, 3)) + (0, 0, 0.3)
    is_b = rng.random(n) < bloom * (0.3 + 1.4 * (0.5 + 0.5 * np.sin(u * 1.9 + h * 2.3)))
    for m, coll in ((~is_b, P["vine"]), (is_b, P["bloom"])):
        scatter(p[m], euler_from_z(d[m]), rng.uniform(0.7, 1.2, m.sum()), coll)


def bush(P, at, size, kind="bush", density=420, extra=None):
    sx, sy, sz = size if hasattr(size, "__len__") else (size, size, size)
    n = int(density * (sx * sy + sx * sz + sy * sz))
    d = rng.normal(0, 1, (n, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    d[:, 2] = np.abs(d[:, 2])
    lump = 0.82 + 0.18 * np.sin(d @ np.array([5, 3, 4]) + at[0]) + rng.normal(0, 0.06, n)
    p = np.asarray(at) + d * (sx, sy, sz) * lump[:, None] * rng.uniform(0.75, 1, n)[:, None]
    pick = rng.random(n) < (0.18 if extra else 0)
    for m, c in ((~pick, P[kind]), (pick, P.get(extra))):
        if c and m.any():
            scatter(p[m], euler_from_z(d[m] + rng.normal(0, 0.45, (m.sum(), 3)) + (0, 0, 0.35)), rng.uniform(0.8, 1.4, m.sum()), c)


def cypress(P, at, h, r=0.55):
    n = int(2600 * h / 6)
    t = rng.random(n) ** 0.8
    a = rng.uniform(0, TAU, n)
    prof = r * np.sin(np.pi * np.clip(t * 0.9 + 0.12, 0, 1)) ** 0.7 * (1.05 - 0.75 * t)
    prof *= 1 + 0.16 * np.sin(a * 3 + t * 21)
    p = np.asarray(at) + np.c_[np.cos(a) * prof, np.sin(a) * prof, 0.15 + t * h]
    scatter(p, euler_from_z(np.c_[np.cos(a) * 0.5, np.sin(a) * 0.5, np.ones(n)]), rng.uniform(1.1, 2.0, n), P["needle"])
    tube([at, np.asarray(at) + (0, 0, h * 0.85)], [r * 0.55, 0.05], P["mats"]["deep"], 8)


def palm(P, at, h, lean=(0.3, 0.1), size=1.0, fronds=30):
    at = np.asarray(at, float)
    t = np.linspace(0, 1, 40)
    path = at + np.c_[lean[0] * t**1.6, lean[1] * t**1.6, h * t]
    bark = bpy.data.materials.get("bark")
    if not bark:
        m = M("bark", rough=0.95)
        m.color(m.ramp(m.noise(6, 6), [(0.3, "#4d3c2b"), (0.7, "#9a8264")]))
        w = m.node("TexWave", bands_direction="Z")
        w.inputs["Scale"].default_value, w.inputs["Distortion"].default_value = 2.6, 3
        m.link(m.pos(), w.inputs["Vector"])
        m.bump(w.outputs[1], 0.9, 0.05)
        bark = m.m
    tube(path, (0.19 - 0.06 * t + 0.09 * np.exp(-t * 16) + 0.09 * np.exp(-((1 - t) * 11))) * size, bark, 14)
    top = path[-1]
    q = np.arange(fronds)
    el = np.interp(q / fronds, [0, 0.35, 1], [1.35, 0.55, -0.75]) + rng.normal(0, 0.09, fronds)
    yaw = q * 2.39996 + rng.normal(0, 0.15, fronds)
    rot = np.c_[rng.normal(0, 0.25, fronds), -el, yaw]
    scatter(np.repeat(top[None], fronds, 0) + (0, 0, 0.05), rot, rng.uniform(0.85, 1.12, fronds) * size, P["frond"])


def lawn(P, inside, x0, x1, y0, y1, density=900, scale=1.0):
    n = int((x1 - x0) * (y1 - y0) * density)
    p = np.c_[rng.uniform(x0, x1, n), rng.uniform(y0, y1, n), np.zeros(n)]
    p = p[inside(p[:, 0], p[:, 1])]
    scatter(p, np.c_[np.zeros((len(p), 2)), rng.uniform(0, TAU, len(p))], rng.uniform(0.7, 1.3, len(p)) * scale, P["grass"])


# ---------------------------------------------------------------- swallows and their houses
def swallow_mats():
    m = M("swallow", rough=0.35)
    a = m.node("Attribute", attribute_name="Col")
    m.color(a.outputs["Color"])
    return m.m


def swallow(mat, flying=False, coll=None, name="swallow", gape=False):
    """About 17 cm, beak along +x, feet at the origin when perched."""
    navy, rust, cream = np.array(rgb("#16264f")[:3]), np.array(rgb("#8d3a1c")[:3]), np.array(rgb("#f0e2cc")[:3])
    V, F, C = [], [], []

    def add(v, f, c):
        k = sum(len(x) for x in V)
        V.append(np.asarray(v, float))
        F.extend(tuple(i + k for i in q) for q in f)
        C.append(np.broadcast_to(c, (len(v), 3)) if np.ndim(c) == 1 else np.asarray(c))

    s = np.linspace(0, 1, 22)
    r = np.interp(s, [0, 0.06, 0.12, 0.2, 0.3, 0.5, 0.75, 1], [0.0015, 0.004, 0.0135, 0.0165, 0.0165, 0.021, 0.014, 0.003])
    x = 0.062 - 0.135 * s
    n = 14
    v, c = [], []
    for i in range(len(s)):
        for a in np.linspace(0, TAU, n, endpoint=False):
            up = math.sin(a)
            v.append((x[i], r[i] * math.cos(a), r[i] * up * 0.95))
            belly = up < 0.12
            col = navy if not belly else (rust if 0.05 < s[i] < 0.26 else cream)
            if s[i] < 0.05:
                col = np.array([0.01, 0.01, 0.012])
            c.append(col)
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(s) - 1) for j in range(n)]
    add(v, f, np.array(c))
    for side in (-1, 1):
        bv, bf = blade(0.085, 0.009, 0.15, 0.02, 5)
        add(place(bv, math.pi - side * 0.16, 0, 0, (-0.055, side * 0.004, 0.002)), bf, navy)
        if flying:
            w = []
            for t in np.linspace(0, 1, 9):
                y = 0.012 + 0.16 * t
                back = -0.075 * t**1.7 + 0.03 * math.sin(math.pi * min(1, t * 1.3))
                ch = 0.05 * (1 - t) ** 0.75 + 0.004
                z = 0.012 + 0.05 * math.sin(t * 1.7)
                w += [(0.02 + back, side * y, z), (0.02 + back - ch, side * y, z - 0.004)]
            add(w, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)], navy)
        else:
            bv, bf = blade(0.125, 0.026, 0.35, -0.02, 6)
            add(place(bv, math.pi - side * 0.02, 0.04, side * 1.05, (0.02, side * 0.0155, 0.005)), bf, navy)
    v = np.concatenate(V)
    if not flying:
        a = 0.62
        v = v @ np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]) + (0, 0, 0.036)
    return mesh(name, v, F, mat, smooth=True, coll=coll, colors=np.concatenate(C))


def mud():
    m = M("mud", rough=1.0)
    v = m.node("TexVoronoi", feature="SMOOTH_F1")
    v.inputs["Scale"].default_value = 70
    m.link(m.pos(), v.inputs["Vector"])
    m.color(m.ramp(m.noise(22, 4), [(0.3, "#5d4631"), (0.7, "#a78a67")]))
    inv = m.node("Math", operation="SUBTRACT")
    inv.inputs[0].default_value = 1
    m.link(v.outputs[0], inv.inputs[1])
    m.bump(inv.outputs[0], 1.0, 0.012)
    return m.m


def nest(at, mat, size=1.0, straw=None):
    """A half cup of mud pellets against a wall behind it (+y)."""
    v, f = [], []
    nu, nv = 40, 18
    for j in range(nv + 1):
        t = j / nv
        for i in range(nu + 1):
            a = math.pi * i / nu
            r = 0.085 * math.sin(math.pi / 2 * min(1, 0.12 + t)) ** 0.7
            wob = 1 + 0.05 * math.sin(a * 13 + j * 1.7) + 0.04 * math.sin(a * 7 - j * 2.3)
            v.append((r * wob * math.cos(a), -r * wob * math.sin(a), -0.075 * (1 - t) + 0.004 * math.sin(a * 11)))
    w = nu + 1
    f = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)]
    o = mesh("nest", np.asarray(v) * size, f, mat, smooth=True)
    s = o.modifiers.new("s", "SOLIDIFY")
    s.thickness, s.offset = 0.014 * size, -1
    o.location = at
    if straw:
        for _ in range(16):
            a = rng.uniform(0.2, math.pi - 0.2)
            p = np.asarray(at) + np.array([0.08 * math.cos(a), -0.08 * math.sin(a), 0.0]) * size
            tube([p + rng.normal(0, 0.01, 3), p + rng.normal(0, 0.035, 3) + (0, 0, -0.01)], 0.0011, straw, 4)
    return o


# ---------------------------------------------------------------- furniture
def lounger(at, rot, cloth, base):
    """A low daybed, 2 m along +y before rotation."""
    c = collection("lounger")
    box(-0.48, 0.48, -1.0, 1.0, 0.1, 0.24, base, 0.05, coll=c)
    box(-0.45, 0.45, -0.98, 0.98, 0.24, 0.42, cloth, soft=0.6, coll=c)
    box(-0.4, 0.4, 0.55, 0.95, 0.4, 0.54, cloth, soft=1, coll=c)
    e = bpy.data.objects.new("lounger", None)
    e.instance_type, e.instance_collection = "COLLECTION", c
    e.location, e.rotation_euler = at, (0, 0, rot)
    return link(e)


def window(x0, x1, z0, z1, y, frame, pane, curtain=None, lit=None, rot=0.0, at=(0, 0, 0), panes=2):
    """Frame, glass and a curtain in the xz plane, facing -y before rotation."""
    c = collection("window")
    t = 0.05
    for i in range(panes + 1):
        x = x0 + (x1 - x0) * i / panes
        box(x - t / 2, x + t / 2, y - 0.04, y + 0.04, z0, z1, frame, coll=c)
    for z in (z0, z1 - t):
        box(x0, x1, y - 0.04, y + 0.04, z, z + t, frame, coll=c)
    box(x0, x1, y - 0.006, y + 0.006, z0, z1, pane, coll=c)
    if curtain:
        for a, b in ((x0, x0 + (x1 - x0) * 0.24), (x1 - (x1 - x0) * 0.2, x1)):
            u = np.linspace(a, b, 60)
            v = [(q, y + 0.35 + 0.05 * math.sin(q * 38), z) for z in (z0, z1) for q in u]
            mesh("curtain", v, [(i, i + 1, 61 + i, 60 + i) for i in range(59)], curtain, smooth=True, coll=c)
    if lit:
        box(x0 - 0.3, x1 + 0.3, y + 2.2, y + 2.25, z0 - 0.1, z1 + 0.2, lit, coll=c)
    e = bpy.data.objects.new("window", None)
    e.instance_type, e.instance_collection = "COLLECTION", c
    e.location, e.rotation_euler = at, (0, 0, rot)
    return link(e)


def orange_bowl(at, clay, fruit, r=0.2, n=11):
    lathe([(0.01, 0), (r * 0.5, 0), (r * 0.95, r * 0.35), (r, r * 0.42), (r * 0.93, r * 0.4), (r * 0.45, 0.02), (0.0, 0.02)], clay, at)
    for i in range(n):
        a, q = i * 2.4, r * 0.62 * math.sqrt((i % 7) / 7)
        ball((at[0] + q * math.cos(a), at[1] + q * math.sin(a), at[2] + r * (0.34 + 0.24 * (i > 6))), r * 0.23, fruit)


def ball(at, r, mat, coll=None):
    p = [(r * math.sin(t), -r * math.cos(t)) for t in np.linspace(0.001, math.pi - 0.001, 18)]
    return lathe(p, mat, at, 24, coll)
