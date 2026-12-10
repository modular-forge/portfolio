"""Render the forge intro (openspec/changes/blacksmith-hero-intro, design.md §2 to §3).

Builds the scene around the rigged blacksmith and the generated anvil: the hammer in the right
hand, tongs holding the glowing bar on the anvil in the left, the forge, the quench tub and the
workbench with the things made here, laid on the stage colour. Animates three blows (the third
the hardest) between two identical rest poses, with sparks and a flash on each impact, and sets up
both framings.

Usage:
  blender -b --factory-startup --python scripts/forge-intro/render.py -- \\
      --blacksmith <model.glb> --anvil <anvil.glb> --out <dir> --stills

Every run saves the scene as <dir>/forge-intro.blend and a report. --stills also renders one review
still per framing at the third impact (task 2.1); without it or --frames nothing is rendered.

Full render (task 2.2), failing with exit code 1 when a set is over its budget:
  blender -b --factory-startup --python-exit-code 1 --python scripts/forge-intro/render.py -- \\
      --blacksmith <model.glb> --anvil <anvil.glb> --out <dir> \\
      --frames public/forge-intro --frames-ts src/app/home/forge-intro/forge-intro.frames.ts
"""
import argparse
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import props  # noqa: E402
import rig as rigging  # noqa: E402

FRAMES = 72
# (frame, pose, how firmly the right hand is held on the bar: 1 while resting, 0 while swinging).
KEYS = [
    (1, 'rest', 1.0),
    (6, 'rest', 1.0),
    (13, 'raised', 0.0),
    (17, 'impact', 0.0),
    (19, 'impact', 0.0),
    (26, 'raised', 0.0),
    (30, 'impact', 0.0),
    (32, 'impact', 0.0),
    (41, 'raised_high', 0.0),
    (47, 'impact', 0.0),
    (51, 'impact', 1.0),
    (62, 'rest', 1.0),
    (72, 'rest', 1.0),
]
IMPACTS = (17, 30, 47)
# Most bytes each framing's frames may weigh together (design.md §3); forge-intro.frames.spec.ts
# checks the committed frames against the same numbers.
BUDGET = {'wide': 3_000_000, 'tall': 2_000_000}
WEBP_QUALITY = 80
BAR_T = 0.014

FRAMINGS = {
    # Target height above the floor, sideways shift, camera azimuth (0 = in front, negative = the smith's right),
    # elevation and distance. The heading needs empty space beside the scene (design.md §5): the
    # left half of the wide frame, the floor below the anvil in the tall one.
    'wide': {'res': (1280, 720), 'lens': 35, 'dist': 2.45, 'az': -28, 'elev': 6, 'height': 0.56, 'shift': -0.32,
             'hide': ()},
    # The narrow frame keeps only the blacksmith, the anvil and the forge.
    'tall': {'res': (540, 960), 'lens': 35, 'dist': 1.75, 'az': -24, 'elev': 6, 'height': 0.55, 'shift': 0.0,
             'hide': ('tub', 'workbench', 'made-things')},
}


def parse():
    p = argparse.ArgumentParser()
    p.add_argument('--blacksmith', required=True)
    p.add_argument('--anvil', required=True)
    p.add_argument('--out', required=True)
    p.add_argument('--stills', action='store_true')
    p.add_argument('--frames', metavar='DIR', help='render every frame of both framings as WebP into DIR')
    p.add_argument('--frames-ts', metavar='FILE', help='with --frames, the TypeScript file to write')
    return p.parse_args(sys.argv[sys.argv.index('--') + 1:])


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def lowest(obj):
    bpy.context.view_layer.update()
    return min((obj.matrix_world @ v.co for v in obj.data.vertices), key=lambda p: p.z)


def place_anvil(path, strike, floor, report):
    """Import the anvil, turn its long axis across the smith with the horn to his left (+X), scale
    it so its face meets the hammer at the impact and put the face under the strike point."""
    anvil = rigging.import_glb(path)
    vs = [v.co.copy() for v in anvil.data.vertices]
    zmin, zmax = min(v.z for v in vs), max(v.z for v in vs)
    height = zmax - zmin
    top = [v for v in vs if v.z > zmax - 0.25 * height]
    cx, cy = sum(v.x for v in top) / len(top), sum(v.y for v in top) / len(top)
    sxx = sum((v.x - cx) ** 2 for v in top)
    syy = sum((v.y - cy) ** 2 for v in top)
    sxy = sum((v.x - cx) * (v.y - cy) for v in top)
    turn = Matrix.Rotation(-0.5 * math.atan2(2 * sxy, sxx - syy), 4, 'Z')

    def face_and_top(rot):
        pts = [rot @ v for v in top]
        face = [p for p in pts if p.z > zmax - 0.03 * height]
        fc = sum(face, Vector()) / len(face)
        tc = sum(pts, Vector()) / len(pts)
        return fc, tc

    fc, tc = face_and_top(turn)
    if tc.x < fc.x:  # the horn side carries the top's centroid away from the face
        turn = Matrix.Rotation(math.pi, 4, 'Z') @ turn
        fc, tc = face_and_top(turn)
    k = (strike.z - BAR_T - floor) / height
    move = Vector((strike.x - fc.x * k, strike.y - fc.y * k, floor - zmin * k))
    anvil.data.transform(Matrix.Translation(move) @ Matrix.Scale(k, 4) @ turn)
    anvil.data.update()
    report(f'anvil: scale {k:.3f}, height {height * k:.3f} (blacksmith 0.933), face at {tuple(round(x, 3) for x in strike)}')
    return anvil


def light(name, kind, rgb, energy, loc, size=0.05, aim=None):
    ld = bpy.data.lights.new(name, kind)
    ld.color = rgb
    ld.energy = energy
    if kind == 'AREA':
        ld.size = size
    else:
        ld.shadow_soft_size = size
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    if aim is not None:
        o.rotation_euler = (Vector(aim) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o


def set_interpolation(kind):
    bpy.context.preferences.edit.keyframe_new_interpolation_type = kind


def main(a, report):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    # One seeded generator: the frames repeat as long as the order of the calls below stays the same.
    rng = random.Random(7)

    # --- blacksmith, hammer and the strike point ---------------------------------------------
    b = rigging.Blacksmith(a.blacksmith, report)
    floor = b.floor
    hammer = props.hammer()
    b.grip(hammer.root, 'R')
    left_fist, _ = b.fist_centre('L')
    rigging.pose_impact(b, hammer)
    strike = lowest(hammer.head)
    anvil = place_anvil(a.anvil, strike, floor, report)
    top = strike.z - BAR_T

    # --- the bar on the anvil and the tongs in the left hand ---------------------------------
    c = b.delta('hand.L') @ left_fist
    toward_hand = Vector((c.x - strike.x, c.y - strike.y, 0)).normalized()
    bite = strike + toward_hand * 0.10
    bite.z = top + BAR_T / 2
    for _ in range(5):
        c = b.delta('hand.L') @ left_fist
        hand_dir = (bite - c).normalized()
        b.aim_axis('hand.L', rigging.THUMB['L'], hand_dir)
    c = b.delta('hand.L') @ left_fist
    report(f'left fist {tuple(round(x, 3) for x in c)}, {c.z - top:.3f} above the anvil, tongs {(c - bite).length:.3f} to the bite')

    cold = bite + toward_hand * 0.02
    hot = Vector((strike.x, strike.y, bite.z)) - toward_hand * 0.035
    glowing = props.bar((hot - cold).length, BAR_T)
    x = (hot - cold).normalized()
    z = Vector((0, 0, 1))
    glowing.matrix_world = Matrix.Translation(cold) @ Matrix((x, z.cross(x), z)).transposed().to_4x4()

    tongs = props.tongs((c - bite).length + 0.035)
    x = (c - bite).normalized()
    z = (Vector((0, 0, 1)) - x * x.z).normalized()
    tongs.matrix_world = Matrix.Translation(bite) @ Matrix((x, z.cross(x), z)).transposed().to_4x4()
    b.attach(tongs, 'hand.L')

    # --- both hands can hold still in world space (left always, right while resting) ---------
    def hold(side):
        target = link(bpy.data.objects.new(f'hold.{side}', None))
        target.matrix_world = b.world(f'hand.{side}')
        ik = b.rig.pose.bones[f'forearm.{side}'].constraints.new('IK')
        ik.target, ik.chain_count, ik.use_tail = target, 2, True
        cr = b.rig.pose.bones[f'hand.{side}'].constraints.new('COPY_ROTATION')
        cr.target, cr.target_space, cr.owner_space = target, 'WORLD', 'WORLD'
        return [ik, cr]

    hold_l, hold_r = hold('L'), hold('R')

    # --- keyframes ---------------------------------------------------------------------------
    for con in hold_l + hold_r:
        con.mute = True
    previous = {}
    for frame, pose, influence in KEYS:
        rigging.POSES[pose](b, hammer, hand_dir)
        set_interpolation('QUAD' if pose.startswith('raised') else 'BEZIER')
        for pb in b.rig.pose.bones:
            q = pb.rotation_quaternion.copy()
            if pb.name in previous and q.dot(previous[pb.name]) < 0:
                q.negate()
                pb.rotation_quaternion = q
            previous[pb.name] = q
            pb.keyframe_insert('rotation_quaternion', frame=frame)
        for con in hold_r:
            con.influence = influence
            con.keyframe_insert('influence', frame=frame)
    for con in hold_l + hold_r:
        con.mute = False

    # --- sparks on each impact ---------------------------------------------------------------
    set_interpolation('CONSTANT')
    spark = props.unit_box()
    spark.materials.append(props.glow('lemon', 30.0))
    hot_mats = [props.glow('lemon', 30.0), props.glow('amber', 26.0), props.glow('peach', 22.0)]
    gravity = Vector((0, 0, -0.0032))
    start = Vector((strike.x, strike.y, top + BAR_T))
    for i, fi in enumerate(IMPACTS):
        hardest = i == len(IMPACTS) - 1
        for k in range(64 if hardest else 28):
            o = link(bpy.data.objects.new(f'spark-{i}-{k}', spark))
            o.material_slots[0].link = 'OBJECT'
            o.material_slots[0].material = rng.choice(hot_mats)
            o.rotation_mode = 'QUATERNION'
            az = rng.uniform(0, 2 * math.pi)
            el = math.radians(rng.uniform(10, 62))
            v = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
            v *= rng.uniform(0.014, 0.034) * (1.45 if hardest else 1.0)
            life = rng.randint(4, 10 if hardest else 7)
            o.scale = (0, 0, 0)
            o.keyframe_insert('scale', frame=fi - 1)
            for step in range(life + 1):
                # The impact frame already shows the burst a moment after contact.
                t = step + 0.7
                vel = v + gravity * t
                o.location = start + v * t + gravity * (0.5 * t * t) - vel * 0.5
                o.rotation_quaternion = vel.to_track_quat('Z', 'Y')
                w = 0.0026 * (1 - 0.6 * step / life)
                o.scale = (w, w, max(vel.length * 1.1, 0.004))
                for path in ('location', 'rotation_quaternion', 'scale'):
                    o.keyframe_insert(path, frame=fi + step)
            o.scale = (0, 0, 0)
            o.keyframe_insert('scale', frame=fi + life + 1)

    # --- workshop, with no room around it (design.md §2b) -----------------------------------
    forge, fire = props.forge(rng)
    forge.matrix_world = Matrix.Translation((0.66, 0.46, floor)) @ Matrix.Rotation(math.radians(-28), 4, 'Z')
    tub = props.tub(rng)
    tub.matrix_world = Matrix.Translation((0.5, -0.42, floor))
    # The workbench with the things made here stands behind the tub, turned towards the camera.
    bench, bench_top = props.workbench(rng)
    things = props.made_things(bench_top)
    for o in (bench, things):
        o.matrix_world = Matrix.Translation((0.9, -0.1, floor)) @ Matrix.Rotation(math.radians(-38), 4, 'Z')
    props.ground(floor, (0.3, -0.05), 0.5, 1.2)
    bpy.context.view_layer.update()
    fire_world = forge.matrix_world @ fire

    # --- light -------------------------------------------------------------------------------
    FIRE, GLOW, BAR = 90.0, 22.0, 4.0
    fire_light = light('fire', 'POINT', (1.0, 0.42, 0.13), FIRE, fire_world + Vector((0, 0, 0.05)), 0.08)
    hood_light = light('fire-up', 'POINT', (1.0, 0.5, 0.2), GLOW, fire_world + Vector((-0.1, -0.16, 0.16)), 0.12)
    bar_light = light('bar', 'POINT', (1.0, 0.55, 0.22), BAR, (hot + cold) / 2 + Vector((0, 0, 0.03)), 0.02)
    light('rim', 'AREA', (0.62, 0.82, 0.86), 14.0, (-0.7, 0.75, 0.75), 0.7, aim=(0, 0, 0.1))
    light('fill', 'AREA', (1.0, 0.72, 0.5), 16.0, (-0.9, -1.6, 0.6), 1.4, aim=(0, 0, 0))
    for f in range(1, FRAMES + 1):
        e = 1 + 0.12 * math.sin(f * 1.7) + rng.uniform(-0.08, 0.08)
        for o, base in ((fire_light, FIRE), (hood_light, GLOW)):
            o.data.energy = base * e
            o.data.keyframe_insert('energy', frame=f)
        flash = 1.0
        for i, fi in enumerate(IMPACTS):
            peak = 30.0 if i == len(IMPACTS) - 1 else 14.0
            if 0 <= f - fi <= 3:
                flash = max(flash, peak * (0.42 ** (f - fi)))
        bar_light.data.energy = BAR * flash * e
        bar_light.data.keyframe_insert('energy', frame=f)
    set_interpolation('BEZIER')

    # --- render settings ---------------------------------------------------------------------
    scene.frame_start, scene.frame_end = 1, FRAMES
    scene.render.engine = 'BLENDER_EEVEE'
    # Rendered on transparency; render_frames lays each frame on the stage colour.
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    scene.eevee.taa_render_samples = 64
    for attr, value in (('use_raytracing', True), ('use_shadows', True)):
        try:
            setattr(scene.eevee, attr, value)
        except AttributeError:
            report(f'eevee: no {attr}')
    world = bpy.data.worlds.new('forge')
    scene.world = world
    try:
        world.use_nodes = True
    except AttributeError:
        pass
    bg = next((n for n in world.node_tree.nodes if n.type == 'BACKGROUND'), None)
    if bg is None:
        bg = world.node_tree.nodes.new('ShaderNodeBackground')
        out = next(n for n in world.node_tree.nodes if n.type == 'OUTPUT_WORLD')
        world.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[0].default_value = props.colour('hearth')
    bg.inputs[1].default_value = 1.5
    for attr, values in (('view_transform', ('AgX',)), ('look', ('AgX - Punchy', 'Punchy', 'AgX - Medium High Contrast'))):
        for value in values:
            try:
                setattr(scene.view_settings, attr, value)
                report(f'colour: {attr} {value}')
                break
            except TypeError:
                continue
    scene.view_settings.exposure = 0.4
    try:
        ng = bpy.data.node_groups.new('bloom', 'CompositorNodeTree')
        ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = ng.nodes.new('CompositorNodeRLayers')
        glare = ng.nodes.new('CompositorNodeGlare')
        out = ng.nodes.new('NodeGroupOutput')
        for value in ('Bloom', 'BLOOM', 'Fog Glow', 'FOG_GLOW'):
            try:
                glare.inputs['Type'].default_value = value
                break
            except TypeError:
                continue
        glare.inputs['Strength'].default_value = 0.6
        ng.links.new(rl.outputs['Image'], glare.inputs['Image'])
        ng.links.new(glare.outputs[0], out.inputs[0])
        scene.compositing_node_group = ng
        report(f'bloom: {glare.inputs["Type"].default_value}')
    except Exception as e:  # noqa: BLE001 — the render still works without bloom
        report(f'bloom off: {e!r}')

    # --- cameras and stills ------------------------------------------------------------------
    cameras = {}
    for name, f in FRAMINGS.items():
        cd = bpy.data.cameras.new(name)
        cd.lens = f['lens']
        cd.clip_start = 0.01
        cam = link(bpy.data.objects.new(name, cd))
        target = Vector((strike.x / 2, strike.y / 2, floor + f['height']))
        az, el = math.radians(f['az']), math.radians(f['elev'])
        # Shift along the camera's right: a negative shift moves the smith right in the frame.
        target += Vector((math.cos(az), math.sin(az), 0)) * f['shift']
        cam.location = target + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * f['dist']
        cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
        cameras[name] = cam

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.out, 'forge-intro.blend'))
    if a.stills:
        scene.frame_set(IMPACTS[-1])
        for name, cam in cameras.items():
            scene.camera = cam
            show_for(scene, name)
            scene.render.resolution_x, scene.render.resolution_y = FRAMINGS[name]['res']
            scene.render.filepath = os.path.join(a.out, f'still-{name}.png')
            bpy.ops.render.render(write_still=True)
            report(f'still: {name}')
    if a.frames:
        render_frames(scene, cameras, a.frames, a.frames_ts, a.out, report)


def show_for(scene, name):
    for o in scene.objects:
        if o.name in ('tub', 'workbench', 'made-things'):
            o.hide_render = o.name in FRAMINGS[name]['hide']


def render_frames(scene, cameras, out_dir, ts_path, work_dir, report):
    """Render every frame of both framings (frame k of the scene is file k - 1), lay each one on the
    stage colour and save it as WebP, report each set's weight, then publish the sets and write the
    frames file for the site. If a set is over its budget it fails and leaves out_dir and the frames
    file as they were.

    The stage is Soot in both themes (design.md §2b), so a frame laid on Soot looks the same as a
    transparent one over the stage, and dropping the alpha channel makes the set several times
    lighter."""
    import shutil

    import numpy as np

    # The render is an 8-bit RGBA PNG, which Blender loads as a byte buffer: its pixels are
    # sRGB-encoded with straight alpha. The stage colour and the new image are sRGB too, so the
    # "over" below is the same blend the browser would make over the stage.
    stage = np.array([int(props.PALETTE['soot'][i:i + 2], 16) / 255 for i in (1, 3, 5)], dtype=np.float32)
    s = scene.render.image_settings
    s.file_format, s.color_mode, s.color_depth = 'PNG', 'RGBA', '8'
    scene.render.resolution_percentage = 100  # the pixel buffers below assume the full size
    raw = os.path.join(work_dir, 'frame.png')
    staging = os.path.join(work_dir, 'frames')
    over = []
    for name, cam in cameras.items():
        folder = os.path.join(staging, name)
        shutil.rmtree(folder, ignore_errors=True)
        os.makedirs(folder)
        scene.camera = cam
        show_for(scene, name)
        w, h = FRAMINGS[name]['res']
        scene.render.resolution_x, scene.render.resolution_y = w, h
        scene.render.filepath = raw
        total = 0
        for frame in range(1, FRAMES + 1):
            scene.frame_set(frame)
            bpy.ops.render.render(write_still=True)
            src = bpy.data.images.load(raw)
            px = np.empty(w * h * 4, dtype=np.float32)
            src.pixels.foreach_get(px)
            px = px.reshape(-1, 4)
            alpha = px[:, 3:4]
            px[:, :3] = px[:, :3] * alpha + stage * (1 - alpha)
            px[:, 3] = 1.0
            dst = bpy.data.images.new('frame', w, h, alpha=False)
            dst.pixels.foreach_set(px.ravel())
            dst.file_format = 'WEBP'
            path = os.path.join(folder, f'{frame - 1:03d}.webp')
            dst.save(filepath=path, quality=WEBP_QUALITY)
            bpy.data.images.remove(src)
            bpy.data.images.remove(dst)
            total += os.path.getsize(path)
        report(f'frames: {name} {FRAMES} x {w}x{h}, {total / 1e6:.2f} MB of {BUDGET[name] / 1e6:.0f} MB')
        if total > BUDGET[name]:
            over.append(name)
    if over:
        raise RuntimeError(f'over budget: {", ".join(over)}; {out_dir} and the frames file left unchanged')
    # Blender resolves a relative output path against the .blend file, not the working directory.
    out_dir = os.path.abspath(out_dir)
    for name in cameras:
        folder = os.path.join(out_dir, name)
        os.makedirs(folder, exist_ok=True)
        # Only this script writes here: clear earlier frames so a shorter sequence leaves none behind.
        for old in os.listdir(folder):
            if old.endswith('.webp'):
                os.remove(os.path.join(folder, old))
        for file in sorted(os.listdir(os.path.join(staging, name))):
            shutil.move(os.path.join(staging, name, file), os.path.join(folder, file))
    if ts_path:
        write_frames_ts(ts_path)
        report(f'wrote {ts_path}')


def write_frames_ts(path):
    sizes = '\n'.join(
        f'    {name}: {{ width: {f["res"][0]}, height: {f["res"][1]} }},' for name, f in FRAMINGS.items())
    impacts = ', '.join(str(f - 1) for f in IMPACTS)
    text = f"""// Written by scripts/forge-intro/render.py from the render: do not edit by hand.

/**
 * The forge intro's frame sequences: frame `i` of a framing is
 * `public/forge-intro/<framing>/<i, three digits>.webp`.
 */
export const FORGE_INTRO_FRAMES = {{
  /** Frames in each sequence; the first and the last show the same rest pose. */
  count: {FRAMES},
  /** Frames where the hammer lands, in order; each one shows the next phrase of the heading. */
  impacts: [{impacts}],
  /** Size of each framing's frames, in pixels. */
  framings: {{
{sizes}
  }},
}} as const;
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
        with open(os.path.join(args.out, 'report.txt'), 'w') as fh:
            fh.write('\n'.join(lines))
