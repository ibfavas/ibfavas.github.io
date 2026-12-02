"""Build Night Watch terrain, paddy bunds, canal bed, wet paths, and northeast rise -> terrain.glb."""

import math
import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def add_path_segment(
    name: str,
    p1: tuple[float, float],
    p2: tuple[float, float],
    width: float,
    mat: bpy.types.Material,
    z: float = 0.03,
):
    dx = p2[0] - p1[0]
    dy = p2[1] - p1[1]
    length = math.hypot(dx, dy) + width * 0.45
    angle = math.atan2(dy, dx)
    cx = (p1[0] + p2[0]) * 0.5
    cy = (p1[1] + p2[1]) * 0.5
    c.add_box(name, (length, width, 0.06), (cx, cy, z), mat, rotation=(0.0, 0.0, angle), bevel=0.02)


def add_paddy_frame(
    name: str,
    cx: float,
    cy: float,
    w: float,
    d: float,
    bund_mat: bpy.types.Material,
    water_mat: bpy.types.Material,
):
    bund_t = 0.42
    bund_h = 0.24
    c.add_box(f"{name}_n", (w + bund_t, bund_t, bund_h), (cx, cy + d * 0.5, bund_h * 0.5), bund_mat)
    c.add_box(f"{name}_s", (w + bund_t, bund_t, bund_h), (cx, cy - d * 0.5, bund_h * 0.5), bund_mat)
    c.add_box(f"{name}_e", (bund_t, d, bund_h), (cx + w * 0.5, cy, bund_h * 0.5), bund_mat)
    c.add_box(f"{name}_w", (bund_t, d, bund_h), (cx - w * 0.5, cy, bund_h * 0.5), bund_mat)
    c.add_box(f"{name}_water", (w - 0.15, d - 0.15, 0.04), (cx, cy, 0.04), water_mat)


def build():
    c.reset_scene()

    m_earth = c.make_clay_material("ground_earth", "#192d32", roughness=0.92)
    m_bund = c.make_clay_material("paddy_bund", "#233c3d", roughness=0.90)
    m_paddy_water = c.make_clay_material("paddy_water", "#132930", roughness=0.22)
    m_path = c.make_clay_material("wet_path", "#2b4247", roughness=0.35)
    m_stone = c.make_clay_material("path_stone", "#385258", roughness=0.45)
    m_canal_bank = c.make_clay_material("canal_bank", "#243736", roughness=0.88)
    m_wood = c.make_clay_material("jetty_wood", "#473124", roughness=0.82)

    # Note: Blender Z-up exports to Three.js Y-up (Blender +Y becomes Three -Z; Blender -Y becomes Three +Z).
    # So Three.js South (+Z = +13.8) corresponds to Blender Y = -13.8,
    # Three.js North-East (+X=11, -Z=-10) corresponds to Blender (X=11, Y=+10).

    # Base island earth slab (north of canal)
    c.add_box("ground_main", (52.0, 34.0, 1.2), (0.0, 5.5, -0.6), m_earth)
    # Far bank south of canal
    c.add_box("ground_far_bank", (52.0, 10.0, 1.2), (0.0, -23.0, -0.6), m_earth)

    # Canal bank retaining ledge along Blender Y = -10.5 (Three.js Z = +10.5)
    c.add_box("canal_north_bank", (52.0, 1.0, 0.45), (0.0, -11.0, 0.08), m_canal_bank)
    c.add_box("canal_south_bank", (52.0, 1.0, 0.45), (0.0, -18.2, 0.08), m_canal_bank)

    # Central Office plaza
    c.add_cylinder("plaza_office", 4.6, 4.8, 0.14, 16, (0.0, 0.0, 0.04), m_path)

    # North-East Watchtower earthen rise (Blender X=11, Y=10 -> Three X=11, Z=-10)
    c.add_cylinder("watchtower_rise", 5.2, 3.6, 1.25, 12, (11.0, 10.0, 0.58), m_bund)
    c.add_cylinder("watchtower_pad", 3.4, 3.4, 0.16, 12, (11.0, 10.0, 1.22), m_stone)

    # Home pad (West: Blender X=-11, Y=+3 -> Three X=-11, Z=-3)
    c.add_cylinder("home_pad", 4.0, 4.2, 0.14, 14, (-11.0, 3.0, 0.04), m_stone)

    # Workshop pad (South-East: Blender X=10.5, Y=-5 -> Three X=10.5, Z=+5)
    c.add_cylinder("workshop_pad", 4.2, 4.4, 0.14, 14, (10.5, -5.0, 0.04), m_stone)

    # Old Tree mound (West-South edge: Blender X=-14.5, Y=-7.5 -> Three X=-14.5, Z=+7.5)
    c.add_cylinder("old_tree_mound", 2.8, 2.3, 0.35, 10, (-14.5, -7.5, 0.15), m_bund)

    # Wooden jetty extending into canal toward Houseboat (Blender X=-2, Y=-10.8 to -12.6 -> Three X=-2, Z=+10.8..12.6)
    c.add_box("jetty_deck", (2.0, 2.4, 0.14), (-2.0, -11.4, 0.24), m_wood)
    for px in (-2.85, -1.15):
        for py in (-10.6, -12.4):
            c.add_cylinder(f"jetty_post_{px}_{py}", 0.1, 0.1, 0.9, 6, (px, py, 0.0), m_wood)

    # Winding wet footpaths connecting central plaza to all zones
    paths = [
        ("path_home_1", (0.0, 0.0), (-5.5, 1.8)),
        ("path_home_2", (-5.5, 1.8), (-10.0, 2.6)),
        ("path_watch_1", (0.0, 0.0), (5.5, 4.5)),
        ("path_watch_2", (5.5, 4.5), (9.2, 8.2)),
        ("path_work_1", (0.0, 0.0), (5.2, -2.5)),
        ("path_work_2", (5.2, -2.5), (9.2, -4.6)),
        ("path_boat_1", (0.0, 0.0), (-1.2, -5.2)),
        ("path_boat_2", (-1.2, -5.2), (-2.0, -10.2)),
        ("path_tree_1", (-5.5, 1.8), (-10.0, -3.5)),
        ("path_tree_2", (-10.0, -3.5), (-13.2, -6.8)),
    ]
    for pname, p1, p2 in paths:
        add_path_segment(pname, p1, p2, 1.35, m_path)

    # Stepping stones along main path
    stones = [
        (-3.2, 1.0), (-7.6, 2.2), (3.0, 2.4), (7.2, 6.2),
        (3.0, -1.4), (7.4, -3.6), (-0.7, -3.4), (-1.6, -7.8),
        (-8.2, -1.2), (-11.6, -5.0),
    ]
    for i, (sx, sy) in enumerate(stones):
        c.add_cylinder(f"stone_{i}", 0.34, 0.38, 0.06, 7, (sx, sy, 0.06), m_stone)

    # Paddy field squares framing the landscape
    paddies = [
        ("paddy_nw", -13.5, 11.5, 6.5, 5.5),
        ("paddy_nc", -4.5, 12.0, 7.0, 5.0),
        ("paddy_ne_l", 3.5, 12.5, 5.5, 4.5),
        ("paddy_sw", -16.5, -1.5, 4.5, 4.5),
        ("paddy_sc_w", -8.0, -8.2, 5.5, 3.6),
        ("paddy_sc_e", 4.5, -8.0, 5.5, 3.8),
        ("paddy_se", 16.5, 2.0, 5.0, 6.0),
    ]
    for name, cx, cy, w, d in paddies:
        add_paddy_frame(name, cx, cy, w, d, m_bund, m_paddy_water)

    c.export_glb("terrain.glb")


if __name__ == "__main__":
    build()
