"""Build Watchtower zone (timber tower, platform, lantern, rotating beacon head) -> watchtower.glb."""

import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def add_brace(name: str, p1: tuple[float, float, float], p2: tuple[float, float, float], radius: float, mat):
    dx = p2[0] - p1[0]
    dy = p2[1] - p1[1]
    dz = p2[2] - p1[2]
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    cx = (p1[0] + p2[0]) * 0.5
    cy = (p1[1] + p2[1]) * 0.5
    cz = (p1[2] + p2[2]) * 0.5
    # Align cylinder (local Z) along vector (dx, dy, dz)
    horiz = math.hypot(dx, dy)
    tilt = math.atan2(horiz, dz)
    yaw = math.atan2(dy, dx)
    import bpy
    from mathutils import Vector

    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = __import__("bmesh").new()
    __import__("bmesh").ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=6, radius1=radius, radius2=radius, depth=length
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = (cx, cy, cz)
    direction = Vector((dx, dy, dz)).normalized()
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.to_track_quat("Z", "Y")
    obj.data.materials.append(mat)
    c.set_flat_shading(obj)
    c.link_obj(obj)
    return obj


def build():
    c.reset_scene()

    m_timber = c.make_clay_material("tower_timber", "#4b3527", roughness=0.88)
    m_roof = c.make_clay_material("tower_roof", "#6c372b", roughness=0.86)
    m_metal = c.make_clay_material("tower_metal", "#2a3b40", roughness=0.55, metallic=0.35)
    m_amber = c.make_clay_material("tower_beacon_amber", "#f7b34c", roughness=0.25, emission_hex="#f7b34c", emission_strength=3.2)

    # 4 splayed corner legs from ground (0) up to deck (4.0m)
    legs = [
        ((-1.25, -1.25, 0.0), (-0.95, -0.95, 4.0)),
        ((1.25, -1.25, 0.0), (0.95, -0.95, 4.0)),
        ((1.25, 1.25, 0.0), (0.95, 0.95, 4.0)),
        ((-1.25, 1.25, 0.0), (-0.95, 0.95, 4.0)),
    ]
    for i, (b, t) in enumerate(legs):
        add_brace(f"leg_{i}", b, t, 0.13, m_timber)

    # Cross bracing on all 4 sides
    for i in range(4):
        b1, t1 = legs[i]
        b2, t2 = legs[(i + 1) % 4]
        mid1 = ((b1[0] + t1[0]) * 0.5, (b1[1] + t1[1]) * 0.5, 2.0)
        mid2 = ((b2[0] + t2[0]) * 0.5, (b2[1] + t2[1]) * 0.5, 2.0)
        add_brace(f"cross_low_a_{i}", b1, mid2, 0.07, m_timber)
        add_brace(f"cross_low_b_{i}", b2, mid1, 0.07, m_timber)
        add_brace(f"cross_high_a_{i}", mid1, t2, 0.07, m_timber)
        add_brace(f"cross_high_b_{i}", mid2, t1, 0.07, m_timber)

    # Observation deck floor & railings
    c.add_box("deck", (2.5, 2.5, 0.18), (0.0, 0.0, 4.05), m_timber)
    for sx in (-1.12, 1.12):
        for sy in (-1.12, 1.12):
            c.add_box(f"rail_post_{sx}_{sy}", (0.12, 0.12, 1.65), (sx, sy, 4.95), m_timber)
    for z_rail in (4.65, 5.05):
        c.add_box(f"rail_n_{z_rail}", (2.3, 0.08, 0.08), (0.0, 1.12, z_rail), m_timber)
        c.add_box(f"rail_s_{z_rail}", (2.3, 0.08, 0.08), (0.0, -1.12, z_rail), m_timber)
        c.add_box(f"rail_e_{z_rail}", (0.08, 2.3, 0.08), (1.12, 0.0, z_rail), m_timber)
        c.add_box(f"rail_w_{z_rail}", (0.08, 2.3, 0.08), (-1.12, 0.0, z_rail), m_timber)

    # Lantern housing & pitched cap roof
    c.add_gable_roof("roof", width=2.5, depth=2.5, height=0.85, overhang=0.28, base_z=5.75, mat=m_roof)

    # Beacon pedestal + rotating lantern core (named beacon_head for Three.js rotation)
    c.add_cylinder("beacon_pedestal", 0.36, 0.32, 0.9, 8, (0.0, 0.0, 4.55), m_metal)
    c.add_box("beacon_head", (0.46, 0.46, 0.48), (0.0, 0.0, 5.2), m_amber)

    c.export_glb("watchtower.glb")


if __name__ == "__main__":
    build()
