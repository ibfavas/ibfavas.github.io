"""Build classic Kerala roadster cycle -> public/models/cycle.glb (<1500 tris).

Blender coordinates: -Y = forward (+Z in Three.js), +Z = up (+Y in Three.js).
Named parent pivots (`wheel_rear`, `wheel_front`, `pedal_crank`, `handlebar_stem`)
keep their origin at each mechanical hinge for Three.js animation.
"""

import math
import os
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def make_pivot(name: str, location: tuple[float, float, float]):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_size = 0.1
    obj.location = location
    c.link_obj(obj)
    return obj


def add_tube(
    name: str,
    p1: tuple[float, float, float],
    p2: tuple[float, float, float],
    radius: float,
    mat,
    segments: int = 6,
    parent=None,
):
    v1 = Vector(p1)
    v2 = Vector(p2)
    diff = v2 - v1
    length = diff.length
    if length < 1e-4:
        return None
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=length,
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    mid = (v1 + v2) * 0.5
    if parent is not None:
        obj.parent = parent
        obj.location = mid
    else:
        obj.location = mid
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.normalized().to_track_quat("Z", "Y")
    obj.data.materials.append(mat)
    c.set_flat_shading(obj)
    c.link_obj(obj)
    return obj


def join_group(name: str, objs: list, origin: tuple[float, float, float]):
    """Join multiple sub-meshes into a single multi-material mesh with exact pivot origin."""
    valid = [o for o in objs if o is not None]
    if not valid:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in valid:
        o.select_set(True)
    bpy.context.view_layer.objects.active = valid[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = name
    # Shift mesh vertices so object pivot sits cleanly at `origin`
    cursor_delta = Vector(origin) - joined.location
    joined.data.transform(Matrix.Translation(-cursor_delta))
    joined.location = Vector(origin)
    joined.data.update()
    c.set_flat_shading(joined)
    return joined


def add_wheel_tire(
    name: str,
    radius: float,
    tube_r: float,
    mat_tire,
    mat_chrome,
    center: tuple[float, float, float],
):
    parts = []
    segs = 12
    for i in range(segs):
        a0 = (i / segs) * math.pi * 2
        a1 = ((i + 1) / segs) * math.pi * 2
        p0 = (center[0], center[1] + math.cos(a0) * radius, center[2] + math.sin(a0) * radius)
        p1 = (center[0], center[1] + math.cos(a1) * radius, center[2] + math.sin(a1) * radius)
        parts.append(add_tube(f"{name}_tire_{i}", p0, p1, tube_r, mat_tire, segments=5))

    for i in range(6):
        a = (i / 6) * math.pi
        p0 = (center[0], center[1] + math.cos(a) * (radius - tube_r), center[2] + math.sin(a) * (radius - tube_r))
        p1 = (center[0], center[1] - math.cos(a) * (radius - tube_r), center[2] - math.sin(a) * (radius - tube_r))
        parts.append(add_tube(f"{name}_spoke_{i}", p0, p1, 0.008, mat_chrome, segments=4))

    parts.append(add_tube(f"{name}_hub", (center[0] - 0.06, center[1], center[2]), (center[0] + 0.06, center[1], center[2]), 0.028, mat_chrome, segments=6))
    return join_group(name, parts, center)


def build():
    c.reset_scene()

    m_frame = c.make_clay_material("cycle_frame", "#1f3e45", roughness=0.45, metallic=0.35)
    m_chrome = c.make_clay_material("cycle_chrome", "#b7c4c6", roughness=0.32, metallic=0.65)
    m_tire = c.make_clay_material("cycle_tire", "#181d1e", roughness=0.88)
    m_leather = c.make_clay_material("cycle_leather", "#8a5a12", roughness=0.72)
    m_amber = c.make_clay_material(
        "cycle_headlamp", "#f7b34c", roughness=0.22, emission_hex="#f7b34c", emission_strength=2.6
    )
    m_red = c.make_clay_material(
        "cycle_tail", "#d45348", roughness=0.35, emission_hex="#d45348", emission_strength=1.1
    )

    wheel_r = 0.33
    rear_y = 0.52
    front_y = -0.52
    bb_pos = (0.0, 0.05, 0.31)
    seat_top = (0.0, 0.18, 0.86)
    head_top = (0.0, -0.34, 0.88)
    head_bot = (0.0, -0.38, 0.68)

    add_wheel_tire("wheel_rear", wheel_r, 0.028, m_tire, m_chrome, (0.0, rear_y, wheel_r))
    add_wheel_tire("wheel_front", wheel_r, 0.028, m_tire, m_chrome, (0.0, front_y, wheel_r))

    crank_parts = [
        add_tube("chainring", (bb_pos[0] - 0.01, bb_pos[1], bb_pos[2]), (bb_pos[0] + 0.04, bb_pos[1], bb_pos[2]), 0.095, m_chrome, segments=10),
        add_tube("crank_r", (bb_pos[0] + 0.05, bb_pos[1], bb_pos[2]), (bb_pos[0] + 0.05, bb_pos[1] - 0.05, bb_pos[2] + 0.14), 0.013, m_chrome, segments=5),
        add_tube("crank_l", (bb_pos[0] - 0.05, bb_pos[1], bb_pos[2]), (bb_pos[0] - 0.05, bb_pos[1] + 0.05, bb_pos[2] - 0.14), 0.013, m_chrome, segments=5),
        c.add_box("pedal_r", (0.075, 0.05, 0.02), (bb_pos[0] + 0.09, bb_pos[1] - 0.05, bb_pos[2] + 0.14), m_tire),
        c.add_box("pedal_l", (0.075, 0.05, 0.02), (bb_pos[0] - 0.09, bb_pos[1] + 0.05, bb_pos[2] - 0.14), m_tire),
    ]
    join_group("pedal_crank", crank_parts, bb_pos)

    frame_parts = [
        add_tube("seat_tube", bb_pos, seat_top, 0.021, m_frame, segments=6),
        add_tube("top_bar", (0.0, 0.15, 0.78), (0.0, -0.35, 0.83), 0.019, m_frame, segments=6),
        add_tube("down_bar", bb_pos, head_bot, 0.021, m_frame, segments=6),
        add_tube("head_tube", head_bot, head_top, 0.024, m_frame, segments=6),
        add_tube("chainstay_l", (-0.03, bb_pos[1], bb_pos[2]), (-0.045, rear_y, wheel_r), 0.015, m_frame, segments=5),
        add_tube("chainstay_r", (0.03, bb_pos[1], bb_pos[2]), (0.045, rear_y, wheel_r), 0.015, m_frame, segments=5),
        add_tube("seatstay_l", (-0.025, 0.15, 0.74), (-0.045, rear_y, wheel_r), 0.013, m_frame, segments=5),
        add_tube("seatstay_r", (0.025, 0.15, 0.74), (0.045, rear_y, wheel_r), 0.013, m_frame, segments=5),
        c.add_box("saddle", (0.16, 0.25, 0.065), (0.0, 0.21, 0.90), m_leather, rotation=(0.06, 0.0, 0.0)),
        c.add_box("rear_rack", (0.17, 0.36, 0.028), (0.0, 0.48, 0.72), m_frame),
        add_tube("rack_strut_l", (-0.07, 0.56, 0.71), (-0.045, rear_y, wheel_r), 0.011, m_frame, segments=4),
        add_tube("rack_strut_r", (0.07, 0.56, 0.71), (0.045, rear_y, wheel_r), 0.011, m_frame, segments=4),
        c.add_box("tail_reflector", (0.05, 0.03, 0.05), (0.0, 0.67, 0.70), m_red),
    ]
    join_group("cycle_frame", frame_parts, (0.0, 0.0, 0.0))

    steer_parts = [
        add_tube("fork_l", (-0.03, head_top[1] - 0.02, head_top[2] - 0.18), (-0.045, front_y, wheel_r), 0.015, m_frame, segments=5),
        add_tube("fork_r", (0.03, head_top[1] - 0.02, head_top[2] - 0.18), (0.045, front_y, wheel_r), 0.015, m_frame, segments=5),
        add_tube("stem_post", (0.0, head_top[1], head_top[2] - 0.04), (0.0, head_top[1] + 0.02, head_top[2] + 0.14), 0.017, m_chrome, segments=6),
        add_tube("hbar_center", (-0.18, head_top[1] + 0.05, head_top[2] + 0.14), (0.18, head_top[1] + 0.05, head_top[2] + 0.14), 0.014, m_chrome, segments=6),
        add_tube("hbar_l", (-0.18, head_top[1] + 0.05, head_top[2] + 0.14), (-0.24, head_top[1] + 0.15, head_top[2] + 0.13), 0.015, m_leather, segments=5),
        add_tube("hbar_r", (0.18, head_top[1] + 0.05, head_top[2] + 0.14), (0.24, head_top[1] + 0.15, head_top[2] + 0.13), 0.015, m_leather, segments=5),
        c.add_box("headlamp_body", (0.08, 0.09, 0.08), (0.0, head_top[1] - 0.08, head_top[2] + 0.02), m_frame),
        c.add_box("headlamp_lens", (0.068, 0.02, 0.068), (0.0, head_top[1] - 0.13, head_top[2] + 0.02), m_amber),
        c.add_box("front_basket", (0.24, 0.16, 0.15), (0.0, head_top[1] - 0.11, head_top[2] - 0.09), m_leather),
    ]
    join_group("handlebar_stem", steer_parts, head_top)

    tris = sum(len(obj.data.polygons) for obj in bpy.data.objects if obj.type == "MESH")
    print(f"[CYCLE] merged objects: {len(bpy.data.objects)}, polys: ~{tris}")
    c.export_glb("cycle.glb")


if __name__ == "__main__":
    build()
