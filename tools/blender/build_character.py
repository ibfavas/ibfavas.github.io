"""Build a rounded low-poly stylized Favas humanoid (~1.7m, <3000 tris) with hand lantern -> character.glb."""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Matrix

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def add_rounded_box_part(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
    bevel: float = 0.03,
    segments: int = 2,
    taper_top: float = 1.0,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
):
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    bmesh.ops.scale(bm, vec=size, verts=verts)
    if taper_top != 1.0:
        for v in verts:
            if v.co.z > 0:
                v.co.x *= taper_top
                v.co.y *= taper_top
    if bevel > 0.0:
        edges = list({e for v in verts for e in v.link_edges})
        b_ret = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=segments, affect="EDGES")
        verts = [v for v in b_ret.get("verts", []) if v.is_valid]
    if any(rot_euler):
        rot_m = Matrix.Rotation(rot_euler[2], 4, "Z") @ Matrix.Rotation(rot_euler[1], 4, "Y") @ Matrix.Rotation(rot_euler[0], 4, "X")
        bmesh.ops.rotate(bm, verts=verts, cent=(0.0, 0.0, 0.0), matrix=rot_m)
    bmesh.ops.translate(
        bm,
        verts=verts,
        vec=(center[0] - origin[0], center[1] - origin[1], center[2] - origin[2]),
    )
    vert_set = set(verts)
    for face in bm.faces:
        if all(v in vert_set for v in face.verts):
            face.material_index = mat_idx


def add_sphere_part(
    bm: bmesh.types.BMesh,
    radius: float,
    scale_xyz: tuple[float, float, float],
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
    subdivisions: int = 2,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=radius)
    verts = ret["verts"]
    bmesh.ops.scale(bm, vec=scale_xyz, verts=verts)
    if any(rot_euler):
        rot_m = Matrix.Rotation(rot_euler[2], 4, "Z") @ Matrix.Rotation(rot_euler[1], 4, "Y") @ Matrix.Rotation(rot_euler[0], 4, "X")
        bmesh.ops.rotate(bm, verts=verts, cent=(0.0, 0.0, 0.0), matrix=rot_m)
    bmesh.ops.translate(
        bm,
        verts=verts,
        vec=(center[0] - origin[0], center[1] - origin[1], center[2] - origin[2]),
    )
    vert_set = set(verts)
    for face in bm.faces:
        if all(v in vert_set for v in face.verts):
            face.material_index = mat_idx


def add_tapered_limb_part(
    bm: bmesh.types.BMesh,
    r_bottom: float,
    r_top: float,
    depth: float,
    segments: int,
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
):
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=r_bottom,
        radius2=r_top,
        depth=depth,
    )
    verts = ret["verts"]
    if any(rot_euler):
        rot_m = Matrix.Rotation(rot_euler[2], 4, "Z") @ Matrix.Rotation(rot_euler[1], 4, "Y") @ Matrix.Rotation(rot_euler[0], 4, "X")
        bmesh.ops.rotate(bm, verts=verts, cent=(0.0, 0.0, 0.0), matrix=rot_m)
    bmesh.ops.translate(
        bm,
        verts=verts,
        vec=(center[0] - origin[0], center[1] - origin[1], center[2] - origin[2]),
    )
    vert_set = set(verts)
    for face in bm.faces:
        if all(v in vert_set for v in face.verts):
            face.material_index = mat_idx


def finalize_mesh(name: str, origin: tuple[float, float, float], bm: bmesh.types.BMesh, mats: list, smooth: bool = True):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = origin
    for m in mats:
        obj.data.materials.append(m)
    for poly in obj.data.polygons:
        poly.use_smooth = smooth
    c.link_obj(obj)
    return obj


def build():
    c.reset_scene()

    m_jacket = c.make_clay_material("char_jacket", "#213f47", roughness=0.84)
    m_shirt = c.make_clay_material("char_shirt", "#355861", roughness=0.86)
    m_pants = c.make_clay_material("char_pants", "#162227", roughness=0.88)
    m_boots = c.make_clay_material("char_boots", "#2b1f18", roughness=0.84)
    m_skin = c.make_clay_material("char_skin", "#b98468", roughness=0.80)
    m_hair = c.make_clay_material("char_hair", "#1a1716", roughness=0.90)
    m_satchel = c.make_clay_material("char_satchel", "#b57435", roughness=0.76)
    m_lime = c.make_clay_material("char_badge_lime", "#b8f244", roughness=0.35, emission_hex="#b8f244", emission_strength=1.5)
    m_metal = c.make_clay_material("char_lantern_metal", "#253237", roughness=0.5, metallic=0.4)
    m_lantern = c.make_clay_material("char_lantern_amber", "#f7b34c", roughness=0.22, emission_hex="#f7b34c", emission_strength=3.2)

    mats = [m_jacket, m_shirt, m_pants, m_boots, m_skin, m_hair, m_satchel, m_lime, m_metal, m_lantern]

    # Note: In Blender, -Y becomes +Z in Three.js (character faces Blender -Y).
    # Total height ~1.70m (feet planted cleanly at z=0.0).

    # 1. TORSO (origin at hip z=0.78)
    torso_origin = (0.0, 0.0, 0.78)
    bm_t = bmesh.new()
    # Pelvis / jacket hem
    add_rounded_box_part(bm_t, (0.36, 0.22, 0.16), (0.0, 0.0, 0.80), torso_origin, 0, bevel=0.04, segments=2)
    # Main tapered jacket chest
    add_rounded_box_part(bm_t, (0.38, 0.23, 0.44), (0.0, 0.0, 1.06), torso_origin, 0, bevel=0.05, segments=2, taper_top=1.12)
    # Collar / inner shirt neck
    add_tapered_limb_part(bm_t, 0.14, 0.12, 0.12, 10, (0.0, 0.0, 1.30), torso_origin, 1)
    add_tapered_limb_part(bm_t, 0.07, 0.065, 0.12, 10, (0.0, 0.0, 1.37), torso_origin, 4)
    # Satchel strap + hip bag
    add_rounded_box_part(bm_t, (0.05, 0.25, 0.48), (0.04, 0.0, 1.05), torso_origin, 6, bevel=0.01, segments=1, rot_euler=(0.0, 0.58, 0.0))
    add_rounded_box_part(bm_t, (0.11, 0.22, 0.24), (0.21, 0.02, 0.84), torso_origin, 6, bevel=0.025, segments=1)
    # Small dossier lime chest badge
    add_rounded_box_part(bm_t, (0.09, 0.03, 0.05), (-0.11, -0.125, 1.15), torso_origin, 7, bevel=0.008, segments=1)
    torso_obj = finalize_mesh("torso", torso_origin, bm_t, mats, smooth=True)

    # 2. HEAD (origin at neck pivot z=1.39, child of torso so look-around rides on body bob)
    head_origin = (0.0, 0.0, 1.39)
    bm_h = bmesh.new()
    # Cranium + jaw
    add_sphere_part(bm_h, 0.155, (0.94, 1.0, 1.08), (0.0, 0.0, 1.53), head_origin, 4, subdivisions=2)
    # Subtle stylized nose bridge facing -Y
    add_rounded_box_part(bm_h, (0.04, 0.045, 0.055), (0.0, -0.15, 1.52), head_origin, 4, bevel=0.01, segments=1)
    # Layered low-poly hair mass (top, back, side sweeps)
    add_sphere_part(bm_h, 0.165, (0.98, 1.04, 0.72), (0.0, 0.02, 1.61), head_origin, 5, subdivisions=2, rot_euler=(0.15, 0.0, 0.0))
    add_rounded_box_part(bm_h, (0.28, 0.12, 0.16), (0.0, 0.09, 1.54), head_origin, 5, bevel=0.03, segments=1)
    add_rounded_box_part(bm_h, (0.22, 0.15, 0.08), (-0.02, -0.05, 1.67), head_origin, 5, bevel=0.02, segments=1, rot_euler=(0.18, 0.12, 0.0))
    head_obj = finalize_mesh("head", head_origin, bm_h, mats, smooth=True)
    head_obj.parent = torso_obj
    head_obj.location = (0.0, 0.0, 1.39 - torso_origin[2])

    # 3. LEGS (origin at hip joint z=0.78; boots touch z=0.0 cleanly)
    for side, sx in (("left", -0.105), ("right", 0.105)):
        leg_origin = (sx, 0.0, 0.78)
        bm_l = bmesh.new()
        # Hip joint sphere + thigh/calf tapered trouser
        add_sphere_part(bm_l, 0.085, (1.0, 1.0, 1.0), (sx, 0.0, 0.76), leg_origin, 2, subdivisions=1)
        add_tapered_limb_part(bm_l, 0.068, 0.088, 0.64, 10, (sx, 0.0, 0.44), leg_origin, 2)
        # Rounded boot seated at z=0.0..0.14
        add_rounded_box_part(bm_l, (0.12, 0.21, 0.13), (sx, -0.03, 0.065), leg_origin, 3, bevel=0.025, segments=2)
        finalize_mesh(f"{side}_leg", leg_origin, bm_l, mats, smooth=True)

    # 4. ARMS (origin at shoulder joint z=1.24; right_arm holds the warm amber lantern)
    for side, sx in (("left", -0.235), ("right", 0.235)):
        arm_origin = (sx, 0.0, 1.24)
        bm_a = bmesh.new()
        # Rounded shoulder cap
        add_sphere_part(bm_a, 0.066, (1.0, 1.0, 1.0), (sx, 0.0, 1.24), arm_origin, 0, subdivisions=1)
        if side == "left":
            # Relaxed downward arm
            add_tapered_limb_part(bm_a, 0.052, 0.068, 0.44, 10, (sx, 0.0, 1.00), arm_origin, 0)
            add_sphere_part(bm_a, 0.052, (0.95, 1.05, 1.15), (sx, 0.0, 0.75), arm_origin, 4, subdivisions=1)
        else:
            # Right arm slightly bent forward holding the Night Watch lantern
            add_tapered_limb_part(bm_a, 0.056, 0.068, 0.24, 10, (sx, -0.02, 1.10), arm_origin, 0, rot_euler=(0.25, 0.0, 0.0))
            add_tapered_limb_part(bm_a, 0.050, 0.058, 0.24, 10, (sx, -0.13, 0.97), arm_origin, 0, rot_euler=(1.05, 0.0, 0.0))
            add_sphere_part(bm_a, 0.050, (0.95, 1.05, 1.05), (sx, -0.24, 0.92), arm_origin, 4, subdivisions=1)
            # Lantern hanging cleanly from hand at (sx, -0.27, 0.76)
            lx, ly, lz = sx, -0.27, 0.77
            add_tapered_limb_part(bm_a, 0.015, 0.015, 0.14, 6, (lx, ly, lz + 0.10), arm_origin, 8)
            add_tapered_limb_part(bm_a, 0.09, 0.05, 0.05, 8, (lx, ly, lz + 0.05), arm_origin, 8)
            add_tapered_limb_part(bm_a, 0.07, 0.07, 0.14, 8, (lx, ly, lz - 0.04), arm_origin, 9)
            add_tapered_limb_part(bm_a, 0.085, 0.085, 0.04, 8, (lx, ly, lz - 0.12), arm_origin, 8)
        finalize_mesh(f"{side}_arm", arm_origin, bm_a, mats, smooth=True)

    c.export_glb("character.glb")


if __name__ == "__main__":
    build()
