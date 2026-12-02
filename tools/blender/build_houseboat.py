"""Build Kerala Houseboat (kettuvallam on the canal, reading lamp) -> houseboat.glb."""

import math
import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def build():
    c.reset_scene()

    m_hull = c.make_clay_material("boat_hull", "#3d271c", roughness=0.84)
    m_deck = c.make_clay_material("boat_deck", "#593b2a", roughness=0.82)
    m_canopy = c.make_clay_material("boat_bamboo", "#785e3e", roughness=0.90)
    m_rib = c.make_clay_material("boat_rib", "#453222", roughness=0.88)
    m_amber = c.make_clay_material("boat_lamp", "#f5ac49", roughness=0.28, emission_hex="#f5ac49", emission_strength=2.8)

    # Wooden hull along X (bow at -X, stern at +X)
    c.add_box("hull_main", (5.4, 2.0, 0.65), (0.0, 0.0, 0.35), m_hull, bevel=0.14)
    c.add_box("hull_bow", (1.3, 1.25, 0.58), (-3.0, 0.0, 0.48), m_hull, rotation=(0.0, -0.22, 0.0), bevel=0.12)
    c.add_box("hull_stern", (1.2, 1.35, 0.55), (2.95, 0.0, 0.45), m_hull, rotation=(0.0, 0.18, 0.0), bevel=0.12)
    c.add_box("deck", (4.8, 1.78, 0.1), (0.0, 0.0, 0.7), m_deck)

    # Arched kettuvallam bamboo canopy (half-cylinder along X)
    mesh = bpy.data.meshes.new("canopy_mesh")
    bm = bmesh.new()
    segs = 10
    radius = 0.98
    half_len = 1.95
    rings = []
    for x in (-half_len, half_len):
        ring = []
        for i in range(segs + 1):
            ang = math.pi * (i / segs)
            y = math.cos(ang) * radius
            z = 0.72 + math.sin(ang) * 1.18
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    for i in range(segs):
        bm.faces.new((rings[0][i], rings[0][i + 1], rings[1][i + 1], rings[1][i]))
    bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=0.1)
    bm.to_mesh(mesh)
    bm.free()

    canopy = bpy.data.objects.new("canopy", mesh)
    canopy.data.materials.append(m_canopy)
    c.set_flat_shading(canopy)
    c.link_obj(canopy)

    # Bamboo structural ribs
    for rx in (-1.85, -0.65, 0.65, 1.85):
        c.add_box(f"rib_{rx}", (0.09, 2.02, 0.12), (rx, 0.0, 0.8), m_rib)

    # Warm cabin reading lamp & glowing side windows
    c.add_box("cabin_window_front", (0.55, 0.08, 0.45), (-0.35, -0.92, 1.12), m_amber)
    c.add_box("cabin_window_rear", (0.55, 0.08, 0.45), (0.75, -0.92, 1.12), m_amber)
    c.add_cylinder("bow_lamp_post", 0.05, 0.05, 0.9, 6, (-2.25, -0.35, 1.15), m_rib)
    c.add_box("bow_lamp", (0.24, 0.24, 0.28), (-2.25, -0.35, 1.65), m_amber)

    c.export_glb("houseboat.glb")


if __name__ == "__main__":
    build()
