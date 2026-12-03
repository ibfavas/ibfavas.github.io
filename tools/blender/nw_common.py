"""Shared deterministic utilities for Night Watch Blender procedural builders."""

import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../public/models"))


def srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r = srgb_to_linear(int(h[0:2], 16) / 255.0)
    g = srgb_to_linear(int(h[2:4], 16) / 255.0)
    b = srgb_to_linear(int(h[4:6], 16) / 255.0)
    return (r, g, b, 1.0)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def make_clay_material(
    name: str,
    hex_color: str,
    roughness: float = 0.88,
    metallic: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = hex_rgba(hex_color)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission_hex and emission_strength > 0.0:
            bsdf.inputs["Emission Color"].default_value = hex_rgba(emission_hex)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def link_obj(obj: bpy.types.Object, collection=None):
    target = collection or bpy.context.scene.collection
    if obj.name not in target.objects:
        target.objects.link(obj)
    return obj


def add_box(
    name: str,
    size: tuple[float, float, float],
    location: tuple[float, float, float],
    mat: bpy.types.Material,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel: float = 0.0,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect="EDGES")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = rotation
    obj.data.materials.append(mat)
    set_flat_shading(obj)
    link_obj(obj)
    return obj


def add_cylinder(
    name: str,
    radius1: float,
    radius2: float,
    depth: float,
    segments: int,
    location: tuple[float, float, float],
    mat: bpy.types.Material,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = rotation
    obj.data.materials.append(mat)
    set_flat_shading(obj)
    link_obj(obj)
    return obj


def add_gable_roof(
    name: str,
    width: float,
    depth: float,
    height: float,
    overhang: float,
    base_z: float,
    mat: bpy.types.Material,
    thickness: float = 0.14,
) -> bpy.types.Object:
    """Create a pitched Kerala clay-tile gable roof along X with ridge running along X."""
    hw = width / 2.0 + overhang
    hd = depth / 2.0 + overhang
    slope_len = math.hypot(hd, height)
    angle = math.atan2(height, hd)

    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()

    for sign in (-1.0, 1.0):
        ret = bmesh.ops.create_cube(bm, size=1.0)
        verts = ret["verts"]
        bmesh.ops.scale(bm, vec=(hw * 2.0, slope_len, thickness), verts=verts)
        bmesh.ops.rotate(
            bm,
            verts=verts,
            cent=(0.0, 0.0, 0.0),
            matrix=Matrix.Rotation(-sign * angle, 4, "X"),
        )
        mid_y = sign * (hd * 0.5)
        mid_z = base_z + height * 0.5
        bmesh.ops.translate(bm, verts=verts, vec=(0.0, mid_y, mid_z))

    # Ridge cap
    ret_r = bmesh.ops.create_cube(bm, size=1.0)
    r_verts = ret_r["verts"]
    bmesh.ops.scale(bm, vec=(hw * 2.0 + 0.08, 0.24, 0.18), verts=r_verts)
    bmesh.ops.translate(bm, verts=r_verts, vec=(0.0, 0.0, base_z + height + 0.03))

    # Triangular gable infills on -X and +X ends
    gx = width * 0.5 - 0.05
    gy = depth * 0.5
    for end_x in (-gx, gx):
        v0 = bm.verts.new((end_x, -gy, base_z - 0.02))
        v1 = bm.verts.new((end_x, gy, base_z - 0.02))
        v2 = bm.verts.new((end_x, 0.0, base_z + height - 0.04))
        bm.faces.new((v0, v1, v2) if end_x > 0 else (v1, v0, v2))

    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    set_flat_shading(obj)
    link_obj(obj)
    return obj


def set_flat_shading(obj: bpy.types.Object):
    if obj.type != "MESH":
        return
    for poly in obj.data.polygons:
        poly.use_smooth = False


def apply_all_transforms():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def join_by_material(prefix: str = "mesh"):
    bpy.ops.object.select_all(action="DESELECT")
    groups: dict[str, list[bpy.types.Object]] = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH" or not obj.data.materials:
            continue
        mat_name = obj.data.materials[0].name
        groups.setdefault(mat_name, []).append(obj)

    for mat_name, objs in groups.items():
        if len(objs) <= 1:
            objs[0].name = f"{prefix}_{mat_name}"
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        bpy.context.view_layer.objects.active.name = f"{prefix}_{mat_name}"


def count_scene_triangles() -> int:
    total = 0
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            for poly in obj.data.polygons:
                total += max(1, len(poly.vertices) - 2)
    return total


def export_glb(filename: str):
    os.makedirs(OUT_DIR, exist_ok=True)
    out_path = os.path.join(OUT_DIR, filename)
    apply_all_transforms()
    tris = count_scene_triangles()
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )
    size_bytes = os.path.getsize(out_path)
    print(f"[EXPORT] {filename}: {tris} tris, {size_bytes} bytes -> {out_path}")
