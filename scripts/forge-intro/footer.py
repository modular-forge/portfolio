"""Render the footer's forge scene (openspec/changes/footer-forge-render, design.md §2 to §4).

Builds the six pieces of the footer in a row, in the order and with the gaps of the page (tool
cabinet, coal pile, forge, anvil, workbench with the things made here, quench tub), from the same
props as the home intro and its generated anvil, at one scale. Each piece is rendered alone, on
transparency, with its contact shadow caught by the floor (Cycles), under the lighting of each theme:
the forge fire with a dim fill for the dark theme, daylight with the fire still lit for the light one.

Usage:
  blender -b --factory-startup --python scripts/forge-intro/footer.py -- \\
      --anvil <anvil.glb> --out <dir> --sheet

Every run saves the scene as <dir>/forge-scene.blend and a report. --sheet renders one review sheet
per theme, the whole row laid on the theme's background (task 1.1).

Full render (task 1.2), failing with exit code 1 when a theme's set is over its budget:
  blender -b --factory-startup --python-exit-code 1 --python scripts/forge-intro/footer.py -- \\
      --anvil <anvil.glb> --out <dir> \\
      --pieces public/forge-scene --pieces-ts src/app/layout/forge-scene/forge-scene.pieces.ts
"""
import argparse
import math
import os
import random
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import props  # noqa: E402
import rig as rigging  # noqa: E402

# Pixels per scene unit at 1x. The scene units are the intro's (the blacksmith is 0.933 tall).
SCALE = 400
# The page's gap between the pieces' images (1rem) and the room kept around each piece inside its
# image, in pixels at 1x: the pieces stand PAGE_GAP_PX + 2 * MARGIN_PX apart, on the sheet as on the page.
PAGE_GAP_PX, MARGIN_PX = 16, 6
TILT = 12  # degrees the camera looks down
ANVIL_HEIGHT = 0.295  # the anvil's height in the intro's render, where the hammer's reach sets it
# Most bytes one theme's 2x set may weigh together (design.md §4).
BUDGET = 150_000
WEBP_QUALITY = 80
ORDER = ('cabinet', 'coal', 'forge', 'anvil', 'workbench', 'tub')
THEMES = {
    # Background the sheet is laid on, and the exposure of each lighting.
    'dark': {'bg': 'soot', 'exposure': 0.4},
    'light': {'bg': 'ash', 'exposure': 0.0},
}


def parse():
    p = argparse.ArgumentParser()
    p.add_argument('--anvil', required=True)
    p.add_argument('--out', required=True)
    p.add_argument('--sheet', action='store_true')
    p.add_argument('--pieces', metavar='DIR', help='render every piece of both themes as WebP into DIR')
    p.add_argument('--pieces-ts', metavar='FILE', help='with --pieces, the TypeScript file to write')
    a = p.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
    if bool(a.pieces) != bool(a.pieces_ts):
        p.error('--pieces and --pieces-ts go together, so the images and their data never drift')
    return a


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def anvil(path):
    """Import the anvil, its long axis across the view with the horn to the left (-X), scaled to the
    intro's height and standing on the floor at the origin."""
    obj = rigging.import_glb(path)
    vs = [v.co.copy() for v in obj.data.vertices]
    zmin, zmax = min(v.z for v in vs), max(v.z for v in vs)
    height = zmax - zmin
    top = [v for v in vs if v.z > zmax - 0.25 * height]
    cx, cy = sum(v.x for v in top) / len(top), sum(v.y for v in top) / len(top)
    sxx = sum((v.x - cx) ** 2 for v in top)
    syy = sum((v.y - cy) ** 2 for v in top)
    sxy = sum((v.x - cx) * (v.y - cy) for v in top)
    turn = Matrix.Rotation(-0.5 * math.atan2(2 * sxy, sxx - syy), 4, 'Z')
    pts = [turn @ v for v in top]
    face = [p for p in pts if p.z > zmax - 0.03 * height]
    fc, tc = sum(face, Vector()) / len(face), sum(pts, Vector()) / len(pts)
    if tc.x > fc.x:  # the horn side carries the top's centroid away from the face: put it on -X
        turn = Matrix.Rotation(math.pi, 4, 'Z') @ turn
    k = ANVIL_HEIGHT / height
    obj.data.transform(Matrix.Scale(k, 4) @ turn)
    obj.data.update()
    bb = [v.co for v in obj.data.vertices]
    centre = Vector(((min(v.x for v in bb) + max(v.x for v in bb)) / 2, (min(v.y for v in bb) + max(v.y for v in bb)) / 2, min(v.z for v in bb)))
    obj.data.transform(Matrix.Translation(-centre))
    obj.data.update()
    face = [v.co for v in obj.data.vertices if v.co.z > ANVIL_HEIGHT * 0.97]
    return obj, sum(face, Vector()) / len(face)


def build(a, rng):
    """The six pieces, each a list of objects with its origin on the floor, and the points the page's
    overlays are anchored to, in each piece's local space."""
    pieces, anchors = {}, {}
    pieces['cabinet'] = [props.cabinet(rng)]
    coal, lit = props.coal_pile(rng)
    pieces['coal'], anchors['coal'] = [coal], lit
    forge, fire = props.forge(rng, post_h=0.16, chimney_h=0.08)
    pieces['forge'], anchors['forge'] = [forge], fire
    anv, face = anvil(a.anvil)
    bar = props.bar(0.11, 0.014)
    bar.matrix_world = Matrix.Translation(face + Vector((-0.055, 0.0, 0.007)))
    pieces['anvil'], anchors['anvil'] = [anv, bar], face + Vector((0, 0, 0.007))
    bench, top = props.workbench(rng)
    pieces['workbench'] = [bench, props.made_things(top)]
    tub = props.tub(rng)
    pieces['tub'], anchors['tub'] = [tub], Vector((0, 0, 0.13))
    return pieces, anchors


def extent(objs):
    """World-space bounds of a piece."""
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ v.co for o in objs for v in o.data.vertices]
    return Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))), \
        Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))


def lay_out(pieces):
    """Stand the pieces in a row along X, front to -Y, as far apart as on the page."""
    x = 0.0
    origin = {}
    for name in ORDER:
        lo, hi = extent(pieces[name])
        shift = Vector((x - lo.x, 0, 0))
        for o in pieces[name]:
            o.matrix_world = Matrix.Translation(shift) @ o.matrix_world
        origin[name] = shift
        x += (hi.x - lo.x) + (PAGE_GAP_PX + 2 * MARGIN_PX) / SCALE
    return origin


def light(name, kind, rgb, energy, loc, size=0.05, aim=None):
    ld = bpy.data.lights.new(name, kind)
    ld.color = rgb
    ld.energy = energy
    if kind == 'AREA':
        ld.size = size
    elif kind == 'SUN':
        ld.angle = size
    else:
        ld.shadow_soft_size = size
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    if aim is not None:
        o.rotation_euler = (Vector(aim) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o


def lights(pieces, fire, coal, bar, middle, span):
    """Both lightings; `use(theme)` switches between them. Every light but one lights only the
    pieces, so the floor catches no long shadows that a piece's crop would cut: a soft light from
    straight above is the only one on the floor, and leaves just the contact shadows."""
    lit = bpy.data.collections.new('lit')
    for objs in pieces.values():
        for o in objs:
            lit.objects.link(o)
    common = [
        light('fire', 'POINT', (1.0, 0.42, 0.13), 60.0, fire + Vector((0, -0.02, 0.06)), 0.08),
        light('coal', 'POINT', (1.0, 0.45, 0.15), 1.5, coal + Vector((0, -0.04, 0.05)), 0.04),
        light('bar', 'POINT', (1.0, 0.55, 0.22), 3.0, bar + Vector((0, -0.02, 0.04)), 0.02),
    ]
    dark = [
        light('fill', 'AREA', (1.0, 0.72, 0.5), 45.0, middle + Vector((-0.6, -1.6, 0.8)), 2.0, aim=middle),
        light('rim', 'AREA', (0.62, 0.82, 0.86), 20.0, middle + Vector((0.4, 1.0, 0.9)), 2.0, aim=middle),
    ]
    light_theme = [
        light('day', 'SUN', (1.0, 0.96, 0.9), 3.2, middle + Vector((-1.0, -1.2, 2.0)), math.radians(20), aim=middle),
        light('sky', 'AREA', (0.85, 0.92, 1.0), 40.0, middle + Vector((0.6, -1.8, 1.2)), 3.0, aim=middle),
    ]

    for o in common + dark + light_theme:
        o.light_linking.receiver_collection = lit
    contact = light('contact', 'AREA', (1.0, 1.0, 1.0), 1.0, middle + Vector((0, 0, 1.5)), span, aim=middle - Vector((0, 0, 1)))
    contact.data.shape = 'RECTANGLE'
    contact.data.size_y = 0.8

    def use(theme):
        contact.data.energy = 25.0 if theme == 'dark' else 60.0
        for o in dark:
            o.hide_render = theme != 'dark'
        for o in light_theme:
            o.hide_render = theme != 'light'
        for o in common:
            o.hide_render = False
        world = bpy.context.scene.world.node_tree.nodes['Background']
        world.inputs[0].default_value = props.colour('hearth' if theme == 'dark' else 'ash')
        world.inputs[1].default_value = 0.8 if theme == 'dark' else 0.6
        bpy.context.scene.view_settings.exposure = THEMES[theme]['exposure']
    return use


def setup_render(scene, report):
    scene.render.engine = 'CYCLES'
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                if any(d.type == kind for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = d.type == kind
                    scene.cycles.device = 'GPU'
                    report(f'cycles: {kind}')
                    break
            except TypeError:
                continue
        else:
            report('cycles: cpu')
    except Exception as e:  # noqa: BLE001 — the CPU renders the same image, slower
        report(f'cycles: cpu ({e!r})')
    scene.cycles.samples = 128
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    s = scene.render.image_settings
    s.file_format, s.color_mode, s.color_depth = 'PNG', 'RGBA', '8'
    scene.render.resolution_percentage = 100
    world = bpy.data.worlds.new('footer')
    scene.world = world
    try:
        world.use_nodes = True
    except AttributeError:
        pass
    if 'Background' not in world.node_tree.nodes:
        bg = world.node_tree.nodes.new('ShaderNodeBackground')
        out = next(n for n in world.node_tree.nodes if n.type == 'OUTPUT_WORLD')
        world.node_tree.links.new(bg.outputs[0], out.inputs[0])
    for attr, values in (('view_transform', ('AgX',)), ('look', ('AgX - Punchy', 'Punchy', 'AgX - Medium High Contrast'))):
        for value in values:
            try:
                setattr(scene.view_settings, attr, value)
                break
            except TypeError:
                continue


def floor(lo, hi):
    """A floor under the whole row that only catches shadows."""
    b = props.Builder()
    b.add(props.box((hi.x - lo.x + 2, hi.y - lo.y + 2, 0.002)), props.T(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, -0.001)),
          props.material('ground', 0.9))
    obj = b.finish('floor')
    obj.is_shadow_catcher = True
    return obj


def camera(scene, lo, hi, report):
    """Orthographic, looking along +Y and TILT degrees down, framing the box lo..hi with MARGIN_PX.
    Returns the camera and the 1x size in pixels."""
    cd = bpy.data.cameras.new('footer')
    cd.type = 'ORTHO'
    cam = link(bpy.data.objects.new('footer', cd))
    t = math.radians(TILT)
    cam.rotation_euler = (math.pi / 2 - t, 0, 0)
    centre = (lo + hi) / 2
    cam.location = centre + Vector((0, -math.cos(t), math.sin(t))) * 5
    bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted()
    corners = [inv @ Vector((x, y, z)) for x in (lo.x, hi.x) for y in (lo.y, hi.y) for z in (lo.z, hi.z)]
    x0, x1 = min(c.x for c in corners), max(c.x for c in corners)
    y0, y1 = min(c.y for c in corners), max(c.y for c in corners)
    m = MARGIN_PX / SCALE
    x0, x1, y0, y1 = x0 - m, x1 + m, y0 - m, y1 + m
    w, h = x1 - x0, y1 - y0
    cam.location = cam.matrix_world @ Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0))
    cd.ortho_scale = max(w, h)
    px = (round(w * SCALE), round(h * SCALE))
    scene.camera = cam
    # The frame (and world_to_camera_view) follows the render size's aspect: set it before anyone
    # projects through this camera.
    scene.render.resolution_x, scene.render.resolution_y = px
    bpy.context.view_layer.update()
    report(f'camera: {px[0]}x{px[1]} at 1x')
    return cam, px


def drop(cam):
    data = cam.data
    bpy.data.objects.remove(cam)
    bpy.data.cameras.remove(data)


def render(scene, size, path):
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def pixels(path):
    """An 8-bit RGBA PNG as a float array (sRGB, straight alpha), with its size."""
    import numpy as np

    img = bpy.data.images.load(path)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    return px.reshape(-1, 4), w, h


def save(px, w, h, path, alpha):
    img = bpy.data.images.new('out', w, h, alpha=alpha)
    img.pixels.foreach_set(px.ravel())
    img.file_format = 'WEBP' if path.endswith('.webp') else 'PNG'
    if path.endswith('.webp'):
        img.save(filepath=path, quality=WEBP_QUALITY)
    else:
        img.save(filepath=path)
    bpy.data.images.remove(img)


def main(a, report):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    rng = random.Random(11)
    pieces, anchors = build(a, rng)
    origin = lay_out(pieces)
    world_anchor = {n: origin[n] + p for n, p in anchors.items()}
    lo_all, hi_all = extent([o for n in ORDER for o in pieces[n]])
    floor(lo_all, hi_all)
    setup_render(scene, report)
    use = lights(pieces, world_anchor['forge'], world_anchor['coal'], world_anchor['anvil'], (lo_all + hi_all) / 2,
                 hi_all.x - lo_all.x)
    for n in ORDER:
        lo, hi = extent(pieces[n])
        report(f'{n}: {hi.x - lo.x:.3f} x {hi.y - lo.y:.3f} x {hi.z - lo.z:.3f}, {round((hi.x - lo.x) * SCALE)} px wide at 1x')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.out, 'forge-scene.blend'))

    if a.sheet:
        import numpy as np

        cam, size = camera(scene, lo_all, hi_all, report)
        size = (size[0] * 2, size[1] * 2)
        for theme in THEMES:
            use(theme)
            raw = os.path.join(a.out, f'sheet-{theme}-raw.png')
            render(scene, size, raw)
            px, w, h = pixels(raw)
            bg = np.array([int(props.PALETTE[THEMES[theme]['bg']][i:i + 2], 16) / 255 for i in (1, 3, 5)], dtype=np.float32)
            alpha = px[:, 3:4]
            px[:, :3] = px[:, :3] * alpha + bg * (1 - alpha)
            px[:, 3] = 1.0
            save(px, w, h, os.path.join(a.out, f'sheet-{theme}.png'), alpha=False)
            report(f'sheet: {theme} {w}x{h}')
        drop(cam)

    if a.pieces:
        render_pieces(scene, a, pieces, world_anchor, use, report)


def render_pieces(scene, a, pieces, world_anchor, use, report):
    import shutil

    staging = os.path.join(a.out, 'pieces')
    shutil.rmtree(staging, ignore_errors=True)
    data, totals = {}, {}
    for n in ORDER:
        for other in ORDER:
            for o in pieces[other]:
                o.hide_render = other != n
        lo, hi = extent(pieces[n])
        cam, size = camera(scene, lo, hi, report)
        anchor = None
        if n in world_anchor:
            p = world_to_camera_view(scene, cam, world_anchor[n])
            anchor = (round(p.x * 100, 1), round((1 - p.y) * 100, 1))
        data[n] = {'width': size[0], 'height': size[1], 'anchor': anchor}
        for theme in THEMES:
            use(theme)
            folder = os.path.join(staging, theme)
            os.makedirs(folder, exist_ok=True)
            for k in (1, 2):
                wh = (size[0] * k, size[1] * k)
                raw = os.path.join(a.out, 'piece.png')
                render(scene, wh, raw)
                px, w, h = pixels(raw)
                path = os.path.join(folder, f'{n}-{w}.webp')
                save(px, w, h, path, alpha=True)
                if k == 2:
                    totals[theme] = totals.get(theme, 0) + os.path.getsize(path)
        drop(cam)
    over = []
    for theme, total in totals.items():
        report(f'pieces: {theme} 2x set {total / 1000:.0f} KB of {BUDGET / 1000:.0f} KB')
        if total > BUDGET:
            over.append(theme)
    if over:
        raise RuntimeError(f'over budget: {", ".join(over)}; {a.pieces} and the pieces file left unchanged')
    out_dir = os.path.abspath(a.pieces)
    for theme in THEMES:
        folder = os.path.join(out_dir, theme)
        os.makedirs(folder, exist_ok=True)
        for old in os.listdir(folder):
            if old.endswith('.webp'):
                os.remove(os.path.join(folder, old))
        for file in sorted(os.listdir(os.path.join(staging, theme))):
            shutil.move(os.path.join(staging, theme, file), os.path.join(folder, file))
    if a.pieces_ts:
        write_pieces_ts(a.pieces_ts, data)
        report(f'wrote {a.pieces_ts}')


def write_pieces_ts(path, data):
    rows = []
    for n in ORDER:
        d = data[n]
        anchor = 'null' if d['anchor'] is None else f'{{ x: {d["anchor"][0]:g}, y: {d["anchor"][1]:g} }}'
        rows.append(f"  {{ name: '{n}', width: {d['width']}, height: {d['height']}, anchor: {anchor} }},")
    text = """// Written by scripts/forge-intro/footer.py from the render: do not edit by hand.

/**
 * The footer scene's pieces, in page order. Each is rendered for both themes at 1x and 2x its
 * width: `public/forge-scene/<theme>/<name>-<width>.webp` and `...-<2 x width>.webp`. `anchor` is
 * where its glow or steam sits, in percent of the image from the top left, or null for none.
 */
export const FORGE_SCENE_PIECES = [
""" + '\n'.join(rows) + """
] as const;
"""
    with open(path, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(text)


if __name__ == '__main__':
    import traceback

    args = parse()
    os.makedirs(args.out, exist_ok=True)
    lines = []
    try:
        main(args, lines.append)
    except Exception:  # noqa: BLE001 — Blender's console is not captured; the report carries it
        lines.append(traceback.format_exc())
        raise
    finally:
        with open(os.path.join(args.out, 'report.txt'), 'w', encoding='utf-8') as fh:
            fh.write('\n'.join(lines) + '\n')
