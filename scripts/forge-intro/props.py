"""Procedural props for the forge intro (design.md §2b).

The hammer, tongs, forge, quench tub and workbench follow reference images made for this scene; the
things made here (a board, a web page, an app, a game, a video, 3D prints and a 3D model) follow the
footer workbench. All are low-poly and flat shaded, like the generated models, in the site palette
or in the natural colours of the generated models' textures.
"""
import math
from types import SimpleNamespace

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

# Site palette (src/styles.scss).
PALETTE = {
    'soot': '#17110d', 'hearth': '#231913', 'ash': '#f4ead8', 'lemon': '#ffefae',
    'peach': '#f15a30', 'amber': '#ffb454', 'green': '#489b6e', 'nile': '#bce4e5',
}
# Natural materials, matched to the painted textures of the generated models.
NATURAL = {
    'wood': '#7a5234', 'wood_dark': '#553824', 'iron': '#4a4b50', 'iron_dark': '#2e2e33',
    'brick': '#8c4a33', 'brick_dark': '#6e3a2a', 'mortar': '#4f4237', 'leather': '#6b3d22',
    'water': '#1f3a42', 'steel': '#a0a3a8', 'coal': '#1a1614', 'ground': '#2a2a2a',
}


def linear(hex_colour):
    h = hex_colour.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def colour(name):
    return linear(PALETTE.get(name) or NATURAL[name])


def _socket(sockets, *names):
    for s in sockets:
        if s.identifier in names or s.name in names:
            return s
    raise KeyError(names)


def _fresh(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except AttributeError:
        pass
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')


_cache = {}


def material(name, rough=0.7, metal=0.0, vary=0.18):
    """A matte surface in a palette or natural colour, its colour broken up slightly by noise so
    large faces read as painted rather than flat."""
    key = ('m', name, rough, metal, vary)
    if key in _cache:
        return _cache[key]
    m, nt, out = _fresh(f'{name}')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    _socket(bsdf.inputs, 'Roughness').default_value = rough
    _socket(bsdf.inputs, 'Metallic').default_value = metal
    base = colour(name)
    if vary:
        coord = nt.nodes.new('ShaderNodeTexCoord')
        noise = nt.nodes.new('ShaderNodeTexNoise')
        _socket(noise.inputs, 'Scale').default_value = 35.0
        nt.links.new(_socket(coord.outputs, 'Object'), _socket(noise.inputs, 'Vector'))
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        _socket(mix.inputs, 'A_Color').default_value = tuple(c * (1 - vary) for c in base[:3]) + (1,)
        _socket(mix.inputs, 'B_Color').default_value = tuple(min(1, c * (1 + vary)) for c in base[:3]) + (1,)
        nt.links.new(_socket(noise.outputs, 'Fac'), _socket(mix.inputs, 'Factor_Float'))
        nt.links.new(_socket(mix.outputs, 'Result_Color'), _socket(bsdf.inputs, 'Base Color'))
    else:
        _socket(bsdf.inputs, 'Base Color').default_value = base
    nt.links.new(bsdf.outputs[0], _socket(out.inputs, 'Surface'))
    _cache[key] = m
    return m


def glow(name, strength=3.0):
    """An emissive surface (screens, embers, sparks)."""
    key = ('e', name, strength)
    if key in _cache:
        return _cache[key]
    m, nt, out = _fresh(f'{name}-glow')
    em = nt.nodes.new('ShaderNodeEmission')
    _socket(em.inputs, 'Color').default_value = colour(name)
    _socket(em.inputs, 'Strength').default_value = strength
    nt.links.new(em.outputs[0], _socket(out.inputs, 'Surface'))
    _cache[key] = m
    return m


def hot_metal(strength=7.0):
    """The bar: cold iron at the tongs end, through peach and amber to lemon at the struck end."""
    m, nt, out = _fresh('hot-metal')
    coord = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, (0.02, 0.01, 0.005, 1)
    els[1].position, els[1].color = 1.0, colour('lemon')
    for pos, name in ((0.3, 'peach'), (0.65, 'amber')):
        e = els.new(pos)
        e.color = colour(name)
    em = nt.nodes.new('ShaderNodeEmission')
    _socket(em.inputs, 'Strength').default_value = strength
    nt.links.new(_socket(coord.outputs, 'Generated'), sep.inputs[0])
    nt.links.new(_socket(sep.outputs, 'X'), _socket(ramp.inputs, 'Fac'))
    nt.links.new(_socket(ramp.outputs, 'Color'), _socket(em.inputs, 'Color'))
    nt.links.new(em.outputs[0], _socket(out.inputs, 'Surface'))
    return m


# --- mesh building --------------------------------------------------------------------------

def T(loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
    m = Matrix.Translation(Vector(loc)) @ Euler([math.radians(a) for a in rot], 'XYZ').to_matrix().to_4x4()
    if scale:
        m = m @ Matrix.Diagonal((*scale, 1))
    return m


def box(size, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, offset_type='OFFSET', segments=1,
                        profile=0.5, affect='EDGES', clamp_overlap=True)
    return bm


def cyl(r1, r2, h, seg=8, caps=True):
    """Along Z, centred on the origin."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=h)
    return bm


def ico(r, sub=1):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    return bm


def between(p, q, thickness):
    """A thin box from p to q."""
    d = Vector(q) - Vector(p)
    rot = d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return Matrix.Translation((Vector(p) + Vector(q)) / 2) @ rot, box((thickness, thickness, d.length))


class Builder:
    """Collects pieces into one mesh object with one material slot per material."""

    def __init__(self):
        self.bm = bmesh.new()
        self.mats = []

    def add(self, piece, matrix=None, mat=None):
        matrix = matrix or Matrix.Identity(4)
        if mat not in self.mats:
            self.mats.append(mat)
        mi = self.mats.index(mat)
        vmap = {v: self.bm.verts.new(matrix @ v.co) for v in piece.verts}
        for f in piece.faces:
            nf = self.bm.faces.new([vmap[v] for v in f.verts])
            nf.material_index = mi
            nf.smooth = False
        piece.free()

    def finish(self, name, parent=None):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        obj = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(obj)
        if parent:
            obj.parent = parent
        return obj


def empty(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


# --- tools ----------------------------------------------------------------------------------

def hammer(handle_len=0.34):
    """Double-faced hammer with a leather-wrapped grip. Local frame: origin at the handle's end,
    +Z along the handle to the head, the head's faces along ±Y."""
    root = empty('hammer')
    wood, leather, iron = material('wood', 0.8), material('leather', 0.75), material('iron', 0.5, 0.6)
    h = Builder()
    h.add(cyl(0.0105, 0.0095, handle_len), T((0, 0, handle_len / 2)), wood)
    h.add(cyl(0.0122, 0.0122, 0.012), T((0, 0, 0.006)), wood)
    h.add(cyl(0.0125, 0.0125, 0.105), T((0, 0, 0.0645)), leather)
    for z in (0.03, 0.06, 0.09):
        h.add(cyl(0.0136, 0.0136, 0.006), T((0, 0, z), (0, 0, 22)), leather)
    handle = h.finish('hammer-handle', root)
    hz = handle_len - 0.03
    k = Builder()
    k.add(box((0.036, 0.05, 0.036), 0.004), T((0, 0, hz)), iron)
    for s in (-1, 1):
        k.add(box((0.05, 0.036, 0.05), 0.008), T((0, s * 0.043, hz)), iron)
    k.add(box((0.014, 0.022, 0.012), 0.002), T((0, 0, hz + 0.024)), wood)
    head = k.finish('hammer-head', root)
    return SimpleNamespace(root=root, handle=handle, head=head)


def tongs(length):
    """Flat-jawed tongs. Local frame: origin at the bite (centre of the jaws), +X along the reins to
    their ends at `length`, the jaws closing along Z."""
    iron, dark = material('iron', 0.55, 0.6), material('iron_dark', 0.6, 0.5)
    b = Builder()
    for s in (-1, 1):
        b.add(box((0.06, 0.018, 0.008), 0.0025), T((0.0, 0, s * 0.0115)), iron)
        b.add(box((0.03, 0.02, 0.014), 0.003), T((0.045, s * 0.004, s * 0.004)), iron)
        mat, piece = between((0.06, s * 0.006, s * 0.003), (length, s * 0.004, s * 0.001), 0.009)
        b.add(piece, mat, iron)
        b.add(box((0.016, 0.013, 0.013), 0.003), T((length, s * 0.004, s * 0.001)), iron)
    b.add(cyl(0.0085, 0.0085, 0.03, seg=8), T((0.045, 0, 0), (90, 0, 0)), dark)
    return b.finish('tongs')


def bar(length, thickness):
    """The glowing bar. Local frame: origin at its cold end, +X to the hot end."""
    b = Builder()
    b.add(box((length, thickness, thickness), 0.001), T((length / 2, 0, 0)), hot_metal())
    return b.finish('bar')


# --- workshop -------------------------------------------------------------------------------

def forge(rng, post_h=0.30, chimney_h=0.22):
    """Brick hearth with a coal bed, an iron hood on four posts and a chimney. Local frame: origin
    at the floor below the hearth's centre, front towards -Y. Returns the object and the fire's
    position in local coordinates. The footer scene asks for shorter posts and chimney."""
    W, D, H = 0.36, 0.32, 0.26
    bricks = [material('brick', 0.85), material('brick_dark', 0.85)]
    mortar, iron, dark = material('mortar', 0.95), material('iron', 0.55, 0.5), material('iron_dark', 0.6, 0.5)
    coal = material('coal', 0.9)
    b = Builder()
    b.add(box((W - 0.01, D - 0.01, H)), T((0, 0, H / 2)), mortar)
    rows, bh, bl = 9, H / 9, 0.06
    for r in range(rows):
        z = bh * r + bh / 2
        for side in range(4):
            span = W if side % 2 == 0 else D
            n = round(span / bl)
            off = (bl / 2) * (r % 2)
            for i in range(n + 1):
                x0 = -span / 2 + i * bl - off
                x1 = min(x0 + bl, span / 2)
                x0 = max(x0, -span / 2)
                if x1 - x0 < 0.012:
                    continue
                c = (x0 + x1) / 2
                piece = box((x1 - x0 - 0.005, 0.014, bh - 0.005), 0.0025)
                ang = (0, 90, 180, 270)[side]
                dist = (D if side % 2 == 0 else W) / 2
                rot = Matrix.Rotation(math.radians(ang), 4, 'Z')
                b.add(piece, rot @ T((c, -dist, z)), rng.choice(bricks))
    # Rim of bricks around the firepot, then the iron firepot frame.
    for s in (-1, 1):
        b.add(box((W + 0.01, 0.07, 0.03), 0.003), T((0, s * (D / 2 - 0.03), H + 0.015)), bricks[0])
        b.add(box((0.07, D - 0.12, 0.03), 0.003), T((s * (W / 2 - 0.035), 0, H + 0.015)), bricks[1])
    for s in (-1, 1):
        b.add(box((0.22, 0.012, 0.012)), T((0, s * 0.095, H + 0.033)), dark)
        b.add(box((0.012, 0.19, 0.012)), T((s * 0.11, 0, H + 0.033)), dark)
    for _ in range(26):
        x, y = rng.uniform(-0.09, 0.09), rng.uniform(-0.08, 0.08)
        b.add(ico(rng.uniform(0.012, 0.02)), T((x, y, H + 0.02), (rng.uniform(0, 90), rng.uniform(0, 90), 0)), coal)
    for _ in range(18):
        x, y = rng.uniform(-0.08, 0.08), rng.uniform(-0.07, 0.07)
        b.add(ico(rng.uniform(0.009, 0.015)), T((x, y, H + 0.03)), glow(rng.choice(('peach', 'amber', 'lemon')), 6.0))
    # Flames: faceted shards over the coals.
    for _ in range(9):
        x, y = rng.uniform(-0.07, 0.07), rng.uniform(-0.06, 0.06)
        fh = rng.uniform(0.05, 0.11)
        b.add(cyl(rng.uniform(0.016, 0.026), 0.002, fh, seg=5),
              T((x, y, H + 0.03 + fh / 2), (rng.uniform(-12, 12), rng.uniform(-12, 12), rng.uniform(0, 72))),
              glow(rng.choice(('peach', 'amber', 'amber', 'lemon')), 9.0))
    # Posts, hood and chimney.
    hood_h = 0.14
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.add(box((0.024, 0.024, post_h), 0.003), T((sx * (W / 2 - 0.03), sy * (D / 2 - 0.03), H + post_h / 2)), iron)
    hz = H + post_h
    hood = cyl(0.21 * math.sqrt(2), 0.06 * math.sqrt(2), hood_h, seg=4)
    b.add(hood, T((0, 0, hz + hood_h / 2), (0, 0, 45), (1.0, 0.92, 1.0)), iron)
    for s in (-1, 1):
        b.add(box((0.43, 0.022, 0.03), 0.003), T((0, s * 0.195, hz + 0.012)), dark)
        b.add(box((0.022, 0.39, 0.03), 0.003), T((s * 0.215, 0, hz + 0.012)), dark)
    for x in (-0.15, -0.05, 0.05, 0.15):
        b.add(ico(0.006), T((x, -0.207, hz + 0.012)), material('wood_dark', 0.5, 0.6))
    b.add(box((0.12, 0.12, chimney_h), 0.004), T((0, 0, hz + hood_h + chimney_h / 2)), iron)
    b.add(box((0.14, 0.14, 0.022), 0.003), T((0, 0, hz + hood_h + 0.012)), dark)
    b.add(box((0.14, 0.14, 0.02), 0.003), T((0, 0, hz + hood_h + chimney_h - 0.005)), dark)
    return b.finish('forge'), Vector((0, 0, H + 0.06))


def tub(rng):
    """Quench tub: wooden staves, two riveted iron bands, water. Origin at the floor, centred."""
    wood = [material('wood', 0.85), material('wood_dark', 0.85)]
    iron = material('iron', 0.5, 0.6)
    b = Builder()
    n, h, r_top, r_bot = 18, 0.15, 0.115, 0.098
    for i in range(n):
        a = 2 * math.pi * i / n
        hh = h + rng.uniform(-0.006, 0.006)
        r = (r_top + r_bot) / 2
        tilt = math.degrees(math.atan2(r_top - r_bot, h))
        w = 2 * math.pi * r / n - 0.003
        m = Matrix.Rotation(a, 4, 'Z') @ T((0, -r, hh / 2), (-tilt, 0, 0))
        b.add(box((w, 0.016, hh), 0.002), m, rng.choice(wood))
    for z in (0.035, 0.11):
        rr = r_bot + (r_top - r_bot) * z / h + 0.009
        b.add(cyl(rr, rr, 0.02, seg=n, caps=False), T((0, 0, z)), iron)
        for i in range(8):
            a = 2 * math.pi * (i + 0.5) / 8
            b.add(ico(0.0045), T((math.sin(a) * (rr + 0.001), -math.cos(a) * (rr + 0.001), z)), iron)
    water = material('water', 0.08, 0.0, 0.05)
    b.add(cyl(r_top - 0.012, r_top - 0.012, 0.004, seg=n), T((0, 0, h - 0.018)), water)
    return b.finish('tub')


def workbench(rng, length=0.58, depth=0.27, height=0.31):
    """Plank workbench with iron brackets. Origin at the floor, centred; front towards -Y.
    Returns the object and the height of its top."""
    wood = [material('wood', 0.85), material('wood_dark', 0.85)]
    iron, dark = material('iron', 0.55, 0.55), material('iron_dark', 0.6, 0.5)
    b = Builder()
    planks = 5
    pw = depth / planks
    for i in range(planks):
        y = -depth / 2 + pw * (i + 0.5)
        dz = rng.uniform(-0.002, 0.002)
        b.add(box((length + rng.uniform(-0.01, 0.01), pw - 0.003, 0.03), 0.004),
              T((0, y, height - 0.015 + dz), (rng.uniform(-0.6, 0.6), 0, 0)), rng.choice(wood))
    lx, ly = length / 2 - 0.05, depth / 2 - 0.04
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.add(box((0.045, 0.045, height - 0.03), 0.004), T((sx * lx, sy * ly, (height - 0.03) / 2)), rng.choice(wood))
            b.add(box((0.05, 0.05, 0.022), 0.002), T((sx * lx, sy * ly, height - 0.05)), dark)
            b.add(box((0.05, 0.05, 0.02), 0.002), T((sx * lx, sy * ly, 0.07)), dark)
    for sy in (-1, 1):
        b.add(box((2 * lx, 0.03, 0.035), 0.004), T((0, sy * ly, 0.07)), wood[1])
        b.add(box((2 * lx, 0.02, 0.03), 0.003), T((0, sy * (depth / 2 - 0.01), height - 0.045)), wood[0])
    for sx in (-1, 1):
        b.add(box((0.03, 2 * ly, 0.035), 0.004), T((sx * lx, 0, 0.07)), wood[1])
    for sx in (-1, 1):
        b.add(box((0.08, 0.006, 0.02), 0.002), T((sx * (length / 2 - 0.02), -depth / 2 - 0.001, height - 0.015)), iron)
    return b.finish('workbench'), height


def cabinet(rng, width=0.26, depth=0.14, height=0.46):
    """Tool cabinet: a plank body with an open upper shelf holding tongs, files and a hammer, and
    two doors with iron pulls below. Origin at the floor, centred; front towards -Y."""
    wood = [material('wood', 0.85), material('wood_dark', 0.85)]
    iron, dark = material('iron', 0.55, 0.55), material('iron_dark', 0.6, 0.5)
    b = Builder()
    t = 0.014
    split = height * 0.55  # top of the doors, bottom of the open shelf
    # Back, sides, bottom, the shelf board and an overhanging top.
    b.add(box((width, t, height), 0.002), T((0, depth / 2 - t / 2, height / 2)), wood[1])
    for s in (-1, 1):
        b.add(box((t, depth, height), 0.002), T((s * (width / 2 - t / 2), 0, height / 2)), wood[0])
    b.add(box((width, depth, t), 0.002), T((0, 0, 0.03 + t / 2)), wood[0])
    b.add(box((width - 2 * t, depth - t, t), 0.002), T((0, -t / 2, split)), wood[0])
    b.add(box((width + 0.02, depth + 0.02, 0.02), 0.004), T((0, -0.005, height + 0.01)), wood[1])
    b.add(box((width, 0.02, 0.03), 0.003), T((0, -depth / 2 + 0.01, 0.015)), wood[1])
    # Doors: two panels with a frame each and an iron pull.
    dw, dh = (width - 2 * t) / 2 - 0.004, split - 0.03 - t
    for s in (-1, 1):
        x = s * (dw / 2 + 0.002)
        z = 0.03 + t + dh / 2
        b.add(box((dw, 0.012, dh), 0.003), T((x, -depth / 2 + 0.004, z)), rng.choice(wood))
        b.add(box((dw - 0.03, 0.004, dh - 0.03), 0.002), T((x, -depth / 2 - 0.004, z)), wood[1])
        b.add(box((0.008, 0.012, 0.04), 0.002), T((s * 0.016, -depth / 2 - 0.008, z + 0.02)), iron)
    for s in (-1, 1):
        for z in (0.08, split - 0.05):
            b.add(box((0.004, 0.006, 0.024)), T((s * (width / 2 - t - 0.002), -depth / 2 - 0.002, z)), dark)
    # On the open shelf: tongs and two files standing against the back, a hammer lying in front.
    base = split + t / 2
    for i, (x, h, lean) in enumerate(((-0.075, 0.16, 6), (-0.045, 0.15, -4), (0.0, 0.13, 3))):
        m, piece = between((x, depth / 2 - 0.03, base), (x + math.sin(math.radians(lean)) * h, depth / 2 - 0.035, base + h), 0.009)
        b.add(piece, m, iron if i == 0 else dark)
    b.add(box((0.02, 0.012, 0.03), 0.003), T((-0.075, depth / 2 - 0.035, base + 0.15)), iron)
    for x, h in ((0.05, 0.12), (0.07, 0.11)):
        b.add(box((0.012, 0.004, h), 0.001), T((x, depth / 2 - 0.03, base + h / 2), (0, 4, 0)), material('steel', 0.4, 0.8, 0.05))
        b.add(box((0.016, 0.012, 0.035), 0.003), T((x, depth / 2 - 0.03, base + 0.017)), wood[1])
    m, piece = between((-0.02, -0.01, base + 0.008), (0.1, -0.03, base + 0.008), 0.014)
    b.add(piece, m, wood[0])
    b.add(box((0.022, 0.05, 0.022), 0.003), T((0.1, -0.03, base + 0.012)), iron)
    return b.finish('cabinet')


def coal_pile(rng, radius=0.13, height=0.08):
    """A heap of coal with a few lit pieces on its surface. Origin at the floor, centred. Returns
    the object and the centre of the lit pieces in local coordinates."""
    coal = material('coal', 0.9)
    b = Builder()
    lit = []
    for _ in range(140):
        a = rng.uniform(0, 2 * math.pi)
        d = radius * math.sqrt(rng.uniform(0, 1))
        top = height * (1 - (d / radius) ** 1.6)
        z = rng.uniform(0.35, 1.0) * top
        r = rng.uniform(0.012, 0.022)
        b.add(ico(r), T((math.cos(a) * d * 1.25, math.sin(a) * d * 0.8, z + r * 0.5),
                        (rng.uniform(0, 90), rng.uniform(0, 90), rng.uniform(0, 90))), coal)
    for _ in range(7):
        a = rng.uniform(-math.pi, 0)  # on the front half, where the camera sees them
        d = radius * rng.uniform(0.15, 0.6)
        p = Vector((math.cos(a) * d * 1.25, math.sin(a) * d * 0.8, height * (1 - (d / radius) ** 1.6) + 0.006))
        b.add(ico(rng.uniform(0.008, 0.012)), T(p), glow(rng.choice(('peach', 'amber')), 5.0))
        lit.append(p)
    return b.finish('coal-pile'), sum(lit, Vector()) / len(lit)


# --- things made here, on the workbench ------------------------------------------------------

def screen(b, w, h, at, rot, frame_mat):
    """A device face: dark frame plus the glowing screen just in front of it, facing -Y in local
    space. Returns a function that places content on the screen at (u, v) from its centre."""
    m = T(at, rot)
    b.add(box((w, 0.01, h), 0.003), m, frame_mat)
    b.add(box((w - 0.012, 0.001, h - 0.012)), m @ T((0, -0.0055, 0)), glow('hearth', 1.2))

    def put(piece, u, v, mat, rot=(0, 0, 0)):
        b.add(piece, m @ T((u, -0.0068, v), rot), mat)
    return put


def made_things(top):
    """The seven things the owner builds, laid out on a bench top of 0.58 x 0.27 at height `top`.
    Origin at the bench's floor centre, front towards -Y."""
    soot, dark = material('soot', 0.5, 0.2, 0.08), material('iron_dark', 0.5, 0.4)
    b = Builder()
    z = top
    # Web page on a monitor (back left): browser bar with three dots, text lines.
    b.add(box((0.06, 0.04, 0.006), 0.002), T((-0.17, 0.06, z + 0.003)), dark)
    b.add(box((0.014, 0.01, 0.06), 0.002), T((-0.17, 0.065, z + 0.033)), dark)
    put = screen(b, 0.17, 0.11, (-0.17, 0.055, z + 0.115), (-4, 0, 8), soot)
    put(box((0.158, 0.0012, 0.016)), 0, 0.041, glow('soot', 1.0))
    for i, name in enumerate(('peach', 'amber', 'green')):
        put(box((0.008, 0.0016, 0.008)), -0.068 + i * 0.012, 0.041, glow(name, 4.0))
    for i, w in enumerate((0.10, 0.125, 0.08, 0.115)):
        put(box((w, 0.0014, 0.006)), -0.072 + w / 2, 0.016 - i * 0.017, glow('lemon', 2.2))
    # Video on a tablet (back middle): play button and progress bar.
    b.add(box((0.02, 0.05, 0.012), 0.002), T((0.03, 0.09, z + 0.006)), dark)
    put = screen(b, 0.13, 0.085, (0.03, 0.075, z + 0.05), (-14, 0, -4), soot)
    put(box((0.036, 0.0016, 0.026), 0.005), 0, 0.006, glow('peach', 3.5))
    put(cyl(0.0085, 0.0085, 0.0012, seg=3), 0.001, 0.006, glow('lemon', 4.0), (90, 0, 0))
    put(box((0.1, 0.0014, 0.003)), 0, -0.03, glow('lemon', 0.8))
    put(box((0.042, 0.0018, 0.0035)), -0.029, -0.03, glow('peach', 3.0))
    # App on a phone in a stand (back right): four coloured tiles.
    b.add(box((0.04, 0.04, 0.012), 0.002), T((0.19, 0.04, z + 0.006)), dark)
    put = screen(b, 0.05, 0.095, (0.19, 0.035, z + 0.055), (-12, 0, -12), soot)
    for i, name in enumerate(('amber', 'nile', 'green', 'peach')):
        u, v = (-0.011 if i % 2 == 0 else 0.011), (0.012 if i < 2 else -0.012)
        put(box((0.018, 0.0016, 0.018), 0.002), u, v, glow(name, 2.5))
    # ESP32 board (front left), lying flat: board, shield can, antenna trace, pins, USB.
    m = T((-0.17, -0.07, z), (0, 0, 14))
    b.add(box((0.08, 0.036, 0.004), 0.0008), m @ T((0, 0, 0.002)), material('green', 0.6, 0.0, 0.08))
    b.add(box((0.028, 0.022, 0.006), 0.001), m @ T((0.012, 0, 0.007)), material('steel', 0.35, 0.9, 0.05))
    for i in range(4):
        mat, piece = between((0.03 + (0 if i % 2 else 0.006), -0.008 + i * 0.005, 0.0045),
                             (0.03 + (0.006 if i % 2 else 0), -0.008 + (i + 1) * 0.005, 0.0045), 0.0014)
        b.add(piece, m @ mat, glow('amber', 2.0))
    for s in (-1, 1):
        b.add(box((0.064, 0.004, 0.007)), m @ T((-0.004, s * 0.0155, 0.0075)), soot)
        for i in range(10):
            b.add(box((0.0012, 0.0012, 0.005)), m @ T((-0.034 + i * 0.0066, s * 0.0155, 0.013)), material('amber', 0.4, 0.8, 0.0))
    b.add(box((0.009, 0.01, 0.004), 0.0008), m @ T((-0.039, 0, 0.006)), material('steel', 0.35, 0.9, 0.05))
    b.add(box((0.004, 0.004, 0.002)), m @ T((-0.02, 0.006, 0.005)), glow('peach', 5.0))
    # Game (front middle): a gamepad with a D-pad and four buttons.
    m = T((-0.04, -0.085, z), (0, 0, -8))
    b.add(box((0.075, 0.04, 0.016), 0.006), m @ T((0, 0, 0.008)), soot)
    for s in (-1, 1):
        b.add(box((0.032, 0.046, 0.016), 0.007), m @ T((s * 0.034, -0.012, 0.008), (0, 0, s * 24)), soot)
    for size in ((0.018, 0.006, 0.003), (0.006, 0.018, 0.003)):
        b.add(box(size), m @ T((-0.024, 0.0, 0.0175)), glow('lemon', 1.4))
    for (dx, dy), name in zip(((0, 0.007), (0.007, 0), (0, -0.007), (-0.007, 0)), ('green', 'peach', 'amber', 'nile')):
        b.add(cyl(0.0034, 0.0034, 0.003, seg=8), m @ T((0.024 + dx, dy, 0.0175)), glow(name, 2.0))
    # 3D prints (front right of middle): a stepped piece and a vase, with visible layers.
    amber = material('amber', 0.45, 0.0, 0.06)
    groove = material('wood_dark', 0.6, 0.0, 0.0)
    m = T((0.075, -0.075, z), (0, 0, 20))
    lz = 0.0
    for step, w in enumerate((0.05, 0.037, 0.024)):
        for _ in range(4):
            b.add(box((w, w, 0.0026)), m @ T((0, 0, lz + 0.0013)), amber)
            b.add(box((w - 0.0015, w - 0.0015, 0.0007)), m @ T((0, 0, lz + 0.00295)), groove)
            lz += 0.0033
    m = T((0.125, -0.05, z))
    lz = 0.0
    for i in range(14):
        r = 0.012 + 0.007 * math.sin(i / 13 * math.pi * 1.1)
        b.add(cyl(r, r, 0.0028, seg=8), m @ T((0, 0, lz + 0.0014)), amber)
        b.add(cyl(r - 0.0008, r - 0.0008, 0.0007, seg=8), m @ T((0, 0, lz + 0.00315)), groove)
        lz += 0.0035
    # 3D model (front right): a faceted shape in nile with its edges drawn in lemon, on a turntable.
    m = T((0.2, -0.075, z))
    b.add(cyl(0.034, 0.034, 0.006, seg=12), m @ T((0, 0, 0.003)), dark)
    shape = ico(0.026, 1)
    placed = m @ T((0, 0, 0.034), (20, 10, 0))
    edges = [(placed @ e.verts[0].co, placed @ e.verts[1].co) for e in shape.edges]
    b.add(shape, placed, material('nile', 0.35, 0.0, 0.05))
    for p, q in edges:
        mat, piece = between(p, q, 0.0012)
        b.add(piece, mat, glow('lemon', 3.0))
    return b.finish('made-things')


def ground(floor_z, centre, inner, outer):
    """A floor that catches the shadows and the fire's glow and fades to transparent between the
    radii inner and outer around centre, so the scene stands on the dark stage with no edge."""
    m, nt, out = _fresh('ground')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    # A neutral grey, darker than the scene, so the floor does not draw the eye.
    _socket(bsdf.inputs, 'Base Color').default_value = colour('ground')
    _socket(bsdf.inputs, 'Roughness').default_value = 0.9
    coord = nt.nodes.new('ShaderNodeTexCoord')
    length = nt.nodes.new('ShaderNodeVectorMath')
    length.operation = 'LENGTH'
    fade = nt.nodes.new('ShaderNodeMapRange')
    fade.interpolation_type = 'SMOOTHSTEP'
    _socket(fade.inputs, 'From Min').default_value = inner
    _socket(fade.inputs, 'From Max').default_value = outer
    _socket(fade.inputs, 'To Min').default_value = 1.0
    _socket(fade.inputs, 'To Max').default_value = 0.0
    nt.links.new(_socket(coord.outputs, 'Object'), length.inputs[0])
    nt.links.new(_socket(length.outputs, 'Value'), _socket(fade.inputs, 'Value'))
    nt.links.new(_socket(fade.outputs, 'Result'), _socket(bsdf.inputs, 'Alpha'))
    nt.links.new(bsdf.outputs[0], _socket(out.inputs, 'Surface'))
    b = Builder()
    b.add(box((2 * outer, 2 * outer, 0.002)), T((0, 0, -0.001)), m)
    obj = b.finish('ground')
    obj.location = (centre[0], centre[1], floor_z)
    return obj


def unit_box():
    """A shared 1 x 1 x 1 mesh for the sparks."""
    bm = box((1, 1, 1))
    me = bpy.data.meshes.new('spark')
    bm.to_mesh(me)
    bm.free()
    return me

