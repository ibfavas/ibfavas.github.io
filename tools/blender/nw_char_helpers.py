"""Shared low-poly bmesh character/creature construction helpers for Night Watch."""

import math
import bpy
import bmesh
from mathutils import Matrix


def apply_rotation(bm: bmesh.types.BMesh, verts, rot_euler: tuple[float, float, float]):
    if any(rot_euler):
        rot_m = (
            Matrix.Rotation(rot_euler[2], 4, "Z")
            @ Matrix.Rotation(rot_euler[1], 4, "Y")
            @ Matrix.Rotation(rot_euler[0], 4, "X")
        )
        bmesh.ops.rotate(bm, verts=verts, cent=(0.0, 0.0, 0.0), matrix=rot_m)


def assign_mat_and_translate(
    bm: bmesh.types.BMesh,
    verts,
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
):
    bmesh.ops.translate(
        bm,
        verts=verts,
        vec=(center[0] - origin[0], center[1] - origin[1], center[2] - origin[2]),
    )
    vert_set = set(verts)
    for face in bm.faces:
        if all(v in vert_set for v in face.verts):
            face.material_index = mat_idx


def add_rounded_box_part(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
    bevel: float = 0.02,
    segments: int = 1,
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
    apply_rotation(bm, verts, rot_euler)
    assign_mat_and_translate(bm, verts, center, origin, mat_idx)


def add_sphere_part(
    bm: bmesh.types.BMesh,
    radius: float,
    scale_xyz: tuple[float, float, float],
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
    subdivisions: int = 1,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=radius)
    verts = ret["verts"]
    bmesh.ops.scale(bm, vec=scale_xyz, verts=verts)
    apply_rotation(bm, verts, rot_euler)
    assign_mat_and_translate(bm, verts, center, origin, mat_idx)


def add_tapered_limb_part(
    bm: bmesh.types.BMesh,
    r_bottom: float,
    r_top: float,
    height: float,
    segments: int,
    center: tuple[float, float, float],
    origin: tuple[float, float, float],
    mat_idx: int,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
):
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=True,
        segments=segments,
        radius1=max(0.002, r_bottom),
        radius2=max(0.002, r_top),
        depth=height,
    )
    verts = ret["verts"]
    apply_rotation(bm, verts, rot_euler)
    assign_mat_and_translate(bm, verts, center, origin, mat_idx)


def finalize_mesh(
    name: str,
    location: tuple[float, float, float],
    bm: bmesh.types.BMesh,
    materials: list[bpy.types.Material],
    smooth: bool = True,
) -> bpy.types.Object:
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    bpy.context.collection.objects.link(obj)
    return obj


def tri_count(obj: bpy.types.Object) -> int:
    return len(obj.data.polygons)
