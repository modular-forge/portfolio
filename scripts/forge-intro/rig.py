"""Rig the generated blacksmith (design.md §2a).

A simple humanoid armature placed on joints measured on the model, automatic (bone heat) weights,
closed fists and pose helpers that work in world space. render.py imports it; run on its own it
renders the review poses with the hammer in the right hand.

Usage: blender -b --factory-startup --python rig.py -- <model.glb> <out.blend> <render prefix> <report.txt>
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector


def mirror(v):
    return Vector((-v.x, v.y, v.z))


# Joints measured on the model (it faces -Y; its left is +X). The right side mirrors the left.
J = {
    'hips': Vector((0, 0.0, -0.17)), 'spine': Vector((0, 0.0, -0.05)), 'chest': Vector((0, 0.0, 0.10)),
    'neck': Vector((0, 0.01, 0.26)), 'head': Vector((0, 0.0, 0.33)), 'head_end': Vector((0, 0.0, 0.466)),
}
L = {
    'clavicle': Vector((0.03, 0.02, 0.24)), 'shoulder': Vector((0.17, 0.04, 0.18)),
    'elbow': Vector((0.29, 0.05, 0.05)), 'wrist': Vector((0.39, 0.03, -0.07)),
    'hip': Vector((0.09, 0.0, -0.17)), 'knee': Vector((0.09, 0.0, -0.33)),
    'ankle': Vector((0.10, 0.0, -0.42)), 'toe': Vector((0.10, -0.10, -0.46)),
}
# Glove frame measured on the right hand: A along wrist -> fingertips, U towards the palm. N = A x U
# is the axis the fingers curl about, which is also the grip axis, pointing to the thumb side.
A_R = Vector((-0.484, -0.277, -0.83)).normalized()
U_R = Vector((0.875, -0.153, -0.459)).normalized()
N_R = A_R.cross(U_R).normalized()
FRAME = {
    'R': (A_R, U_R, N_R),
    # Mirroring flips the cross product: N_L curls the left fingers the mirrored way.
    'L': (mirror(A_R), mirror(U_R), mirror(A_R).cross(mirror(U_R)).normalized()),
}
# Direction from the fist towards the thumb side, where a held tool comes out.
THUMB = {'R': N_R, 'L': mirror(N_R)}

FIST_BONES = ('fingers1', 'fingers2', 'thumb1', 'thumb2', 'hand')


def select_only(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def import_glb(path):
    """Import a GLB, bake its transform into the mesh and drop the importer's empties."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    mesh = [o for o in new if o.type == 'MESH'][0]
    select_only(mesh)
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for o in new:
        if o is not mesh:
            bpy.data.objects.remove(o)
    # Merge duplicated seam vertices so the mesh is one surface (UVs are per loop, kept).
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.object.mode_set(mode='OBJECT')
    for p in mesh.data.polygons:
        p.use_smooth = False  # The owner chose the faceted look.
    return mesh


class Blacksmith:
    def __init__(self, path, report):
        self.report = report
        self.body = import_glb(path)
        self.floor = min(v.co.z for v in self.body.data.vertices)
        self._build_armature()
        self._weights()

    # --- setup -------------------------------------------------------------------------------

    def _build_armature(self):
        arm = bpy.data.armatures.new('BlacksmithRig')
        self.rig = rig = bpy.data.objects.new('BlacksmithRig', arm)
        bpy.context.scene.collection.objects.link(rig)
        select_only(rig)
        bpy.ops.object.mode_set(mode='EDIT')
        eb = arm.edit_bones

        def bone(name, head, tail, parent=None, connect=False):
            b = eb.new(name)
            b.head, b.tail = head, tail
            if parent:
                b.parent = eb[parent]
                b.use_connect = connect

        def glove(side, t, uu):
            w = L['wrist'] if side == 'L' else mirror(L['wrist'])
            a, u, _ = FRAME[side]
            return w + a * t + u * uu

        bone('hips', J['hips'], J['spine'])
        bone('spine', J['spine'], J['chest'], 'hips', True)
        bone('chest', J['chest'], J['neck'], 'spine', True)
        bone('neck', J['neck'], J['head'], 'chest', True)
        bone('head', J['head'], J['head_end'], 'neck', True)
        for side, f in (('L', lambda v: v), ('R', mirror)):
            bone(f'clavicle.{side}', f(L['clavicle']), f(L['shoulder']), 'chest')
            bone(f'upper_arm.{side}', f(L['shoulder']), f(L['elbow']), f'clavicle.{side}', True)
            bone(f'forearm.{side}', f(L['elbow']), f(L['wrist']), f'upper_arm.{side}', True)
            bone(f'hand.{side}', f(L['wrist']), glove(side, 0.08, -0.02), f'forearm.{side}', True)
            bone(f'fingers1.{side}', glove(side, 0.08, -0.02), glove(side, 0.135, -0.02), f'hand.{side}', True)
            bone(f'fingers2.{side}', glove(side, 0.135, -0.02), glove(side, 0.19, -0.005), f'fingers1.{side}', True)
            bone(f'thumb1.{side}', glove(side, 0.04, 0.03), glove(side, 0.09, 0.055), f'hand.{side}')
            bone(f'thumb2.{side}', glove(side, 0.09, 0.055), glove(side, 0.125, 0.05), f'thumb1.{side}', True)
            bone(f'thigh.{side}', f(L['hip']), f(L['knee']), 'hips')
            bone(f'shin.{side}', f(L['knee']), f(L['ankle']), f'thigh.{side}', True)
            bone(f'foot.{side}', f(L['ankle']), f(L['toe']), f'shin.{side}', True)
        bpy.ops.object.mode_set(mode='OBJECT')

    def _weights(self):
        bpy.ops.object.select_all(action='DESELECT')
        self.body.select_set(True)
        self.rig.select_set(True)
        bpy.context.view_layer.objects.active = self.rig
        bpy.ops.object.parent_set(type='ARMATURE_AUTO')
        unweighted = sum(1 for v in self.body.data.vertices if not any(g.weight > 0 for g in v.groups))
        self.report(f'blacksmith: {len(self.body.data.vertices)} vertices, {unweighted} unweighted, floor {self.floor:.3f}')

    # --- pose helpers (world space) ----------------------------------------------------------

    def update(self):
        bpy.context.view_layer.update()

    def world(self, name):
        """World matrix of a pose bone (head at the translation, bone axis along Y)."""
        self.update()
        return self.rig.matrix_world @ self.rig.pose.bones[name].matrix

    def delta(self, name):
        """World transform taking the bone's rest placement to its current pose."""
        rest = self.rig.matrix_world @ self.rig.data.bones[name].matrix_local
        return self.world(name) @ rest.inverted()

    def _rotate(self, name, rot):
        pb = self.rig.pose.bones[name]
        m = self.world(name)
        head = m.to_translation()
        pb.matrix = self.rig.matrix_world.inverted() @ (
            Matrix.Translation(head) @ rot.to_4x4() @ Matrix.Translation(-head) @ m)
        self.update()

    def aim(self, name, direction):
        """Rotate a bone about its head so it points along a world direction."""
        pb = self.rig.pose.bones[name]
        m = self.world(name)
        current = (self.rig.matrix_world @ pb.tail) - m.to_translation()
        self._rotate(name, current.rotation_difference(Vector(direction).normalized()).to_matrix())

    def aim_axis(self, name, rest_axis, direction):
        """Rotate a bone about its head so a vector given in the rest pose points along direction."""
        current = self.delta(name).to_3x3() @ Vector(rest_axis)
        self._rotate(name, current.rotation_difference(Vector(direction).normalized()).to_matrix())

    def turn(self, name, axis, degrees):
        self._rotate(name, Matrix.Rotation(math.radians(degrees), 3, axis))

    def fist(self, side, fingers=(80, 95), thumb=(25, 30)):
        n = FRAME[side][2]
        self.turn(f'fingers1.{side}', n, fingers[0])
        self.turn(f'fingers2.{side}', n, fingers[1])
        self.turn(f'thumb1.{side}', n, thumb[0])
        self.turn(f'thumb2.{side}', n, thumb[1])

    def reset(self):
        for pb in self.rig.pose.bones:
            pb.matrix_basis = Matrix.Identity(4)
        self.update()

    def orient_tool(self, side, tool, handle_dir, head_dir):
        """Turn the hand about the wrist so the held tool's handle (its local Z) points along
        handle_dir and its head (its local Y axis, either way) lines up with head_dir."""
        self.update()
        current = tool.matrix_world.to_3x3().normalized()
        z = Vector(handle_dir).normalized()
        y = Vector(head_dir)
        y = (y - z * y.dot(z)).normalized()
        if (current @ Vector((0, 1, 0))).dot(y) < 0:
            y = -y
        target = Matrix((y.cross(z), y, z)).transposed()
        self._rotate(f'hand.{side}', target @ current.inverted())

    # --- grip ---------------------------------------------------------------------------------

    def fist_centre(self, side):
        """Centre of the closed fist in the rest pose, measured on the deformed mesh, and how far
        the fist reaches from it towards the little-finger side along the grip axis."""
        self.reset()
        self.fist(side)
        deps = bpy.context.evaluated_depsgraph_get()
        ev = self.body.evaluated_get(deps)
        names = {g.index: g.name for g in self.body.vertex_groups}
        bones = [f'{b}.{side}' for b in FIST_BONES]
        picked = []
        for v_src, v_ev in zip(self.body.data.vertices, ev.data.vertices):
            ws = {names[g.group]: g.weight for g in v_src.groups}
            if sum(ws.get(b, 0) for b in bones) > 0.6 and ws.get(f'forearm.{side}', 0) < 0.2:
                picked.append(self.body.matrix_world @ v_ev.co)
        self.reset()
        c = sum(picked, Vector()) / len(picked)
        low = min((p - c).dot(THUMB[side]) for p in picked)
        self.report(f'fist {side}: centre {tuple(round(x, 3) for x in c)} from {len(picked)} vertices, reach {low:.3f}')
        return c, low

    def attach(self, obj, bone):
        """Parent obj to a bone, keeping its current world placement."""
        self.update()
        pb = self.rig.pose.bones[bone]
        tail = self.rig.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.length, 0))
        mw = obj.matrix_world.copy()
        obj.parent = self.rig
        obj.parent_type = 'BONE'
        obj.parent_bone = bone
        obj.matrix_parent_inverse = tail.inverted()
        obj.matrix_world = mw
        self.update()

    def grip(self, obj, side, overhang=0.03):
        """Place a tool whose local +Z runs along its handle (towards the working end) so the handle
        passes through the centre of the closed fist, its end sticking out on the little-finger side,
        then parent it to the hand. The tool's local -Y faces the fingers' direction."""
        centre, low = self.fist_centre(side)
        a = FRAME[side][0]
        z = THUMB[side]
        y = -a
        x = y.cross(z).normalized()
        y = z.cross(x).normalized()
        obj.matrix_world = Matrix.Translation(centre + z * (low - overhang)) @ Matrix((x, y, z)).transposed().to_4x4()
        self.attach(obj, f'hand.{side}')


# --- poses -----------------------------------------------------------------------------------
# Each pose starts from the rest pose. `hammer` is props.hammer()'s result, held in the right hand.
# On the bar the handle runs forward, nearly level, and the head stands upright so its face lands
# flat.
ON_BAR = ((0.1, -1.0, -0.1), (0, 0, 1))

def left_arm(b, hand_dir=None):
    b.fist('L')
    b.aim('upper_arm.L', (0.30, -0.55, -0.78))
    b.aim('forearm.L', (0.05, -0.95, -0.20))
    if hand_dir is not None:
        # Turn the hand so the tongs, held through the fist, point at the bar.
        b.aim_axis('hand.L', THUMB['L'], hand_dir)


def pose_rest(b, hammer, hand_dir=None):
    # Standing at the anvil, hammer resting on the bar (held there by the arm's IK in render.py).
    b.reset()
    b.fist('R')
    b.turn('chest', 'X', 4)
    b.turn('neck', 'X', -6)
    b.aim('upper_arm.R', (-0.15, -0.55, -0.82))
    b.aim('forearm.R', (0.05, -0.96, -0.22))
    b.orient_tool('R', hammer.root, *ON_BAR)
    left_arm(b, hand_dir)


def pose_raised(b, hammer, hand_dir=None, high=False):
    # The hammer follows the hand here; the argument keeps the poses' signatures the same.
    b.reset()
    b.fist('R')
    if high:
        # The third blow winds up further: the chest opens and leans back, the hammer goes higher.
        b.turn('chest', 'X', -14)
        b.turn('chest', 'Z', -22)
        b.turn('neck', 'X', 6)
        b.aim('upper_arm.R', (-0.32, -0.10, 0.94))
        b.aim('forearm.R', (0.02, 0.70, 0.71))
        b.aim('hand.R', (0.0, 0.92, 0.38))
    else:
        b.turn('chest', 'X', -8)
        b.turn('chest', 'Z', -12)
        b.aim('upper_arm.R', (-0.30, -0.30, 0.90))
        b.aim('forearm.R', (0.05, 0.55, 0.83))
        b.aim('hand.R', (0.0, 0.75, 0.65))
    left_arm(b, hand_dir)


def pose_impact(b, hammer, hand_dir=None):
    b.reset()
    b.fist('R')
    b.turn('chest', 'X', 12)
    b.turn('spine', 'X', 5)
    b.turn('neck', 'X', 10)
    b.aim('upper_arm.R', (-0.15, -0.55, -0.82))
    b.aim('forearm.R', (0.05, -0.96, -0.22))
    b.orient_tool('R', hammer.root, *ON_BAR)
    left_arm(b, hand_dir)


POSES = {'rest': pose_rest, 'raised': pose_raised, 'raised_high': lambda b, h, d=None: pose_raised(b, h, d, True),
         'impact': pose_impact}


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import props

    src, out_blend, out_render, report_path = sys.argv[sys.argv.index('--') + 1:]
    lines = []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    b = Blacksmith(src, lines.append)
    hammer = props.hammer()
    b.grip(hammer.root, 'R')

    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = 'TEXTURE'
    scene.render.resolution_x = scene.render.resolution_y = 900
    scene.world = bpy.data.worlds.new('review')
    scene.world.color = (0.09, 0.066, 0.05)
    cam = bpy.data.objects.new('review', bpy.data.cameras.new('review'))
    scene.collection.objects.link(cam)
    scene.camera = cam
    for name in ('raised', 'impact'):
        POSES[name](b, hammer)
        for label, deg in (('front', -35), ('side', -90), ('fist', -60), ('fist-b', 120)):
            a = math.radians(deg)
            target, dist = Vector((0, 0, 0)), 2.6
            if label.startswith('fist'):
                b.update()
                target, dist = hammer.handle.matrix_world.to_translation(), 0.9
            cam.location = target + Vector((math.sin(a) * dist, -math.cos(a) * dist, 0.05))
            cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
            cam.data.lens = 55
            scene.render.filepath = f'{out_render}-{name}-{label}.png'
            bpy.ops.render.render(write_still=True)
    b.reset()
    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    open(report_path, 'w').write('\n'.join(lines))
