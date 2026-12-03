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

    # Base island earth slab (north of canal: ~1.6x wider, Blender X [-42..42], Y [-17..+37])
    c.add_box("ground_main", (84.0, 54.0, 1.2), (0.0, 10.0, -0.6), m_earth)
    # Far bank south of canal (Blender Y [-41..-27] -> Three Z [+27..+41])
    c.add_box("ground_far_bank", (84.0, 14.0, 1.2), (0.0, -34.0, -0.6), m_earth)

    # Canal bank retaining ledge along Blender Y = -17.0 (Three.js Z = +17.0) and -27.2 (+27.2)
    c.add_box("canal_north_bank", (84.0, 1.0, 0.45), (0.0, -17.2, 0.08), m_canal_bank)
    c.add_box("canal_south_bank", (84.0, 1.0, 0.45), (0.0, -27.2, 0.08), m_canal_bank)

    # Central Office plaza
    c.add_cylinder("plaza_office", 4.8, 5.0, 0.14, 16, (0.0, 0.0, 0.04), m_path)

    # North-East Watchtower earthen rise (Blender X=17.5, Y=16.0 -> Three X=17.5, Z=-16.0)
    c.add_cylinder("watchtower_rise", 6.2, 4.0, 1.25, 14, (17.5, 16.0, 0.58), m_bund)
    c.add_cylinder("watchtower_pad", 3.8, 3.8, 0.16, 12, (17.5, 16.0, 1.22), m_stone)

    # Home pad (West: Blender X=-17.5, Y=+5.0 -> Three X=-17.5, Z=-5.0)
    c.add_cylinder("home_pad", 4.6, 4.8, 0.14, 14, (-17.5, 5.0, 0.04), m_stone)

    # Workshop pad (South-East: Blender X=16.8, Y=-8.0 -> Three X=16.8, Z=+8.0)
    c.add_cylinder("workshop_pad", 4.6, 4.8, 0.14, 14, (16.8, -8.0, 0.04), m_stone)

    # Old Tree mound (West-South edge: Blender X=-23.0, Y=-12.0 -> Three X=-23.0, Z=+12.0)
    c.add_cylinder("old_tree_mound", 4.0, 3.4, 0.32, 12, (-23.0, -12.0, 0.14), m_bund)

    # Wooden jetty extending into canal toward Houseboat (Blender X=-3.2, Y=-16.8..-19.8 -> Three X=-3.2, Z=+16.8..19.8)
    c.add_box("jetty_deck", (2.2, 3.0, 0.14), (-3.2, -18.2, 0.24), m_wood)
    for px in (-4.1, -2.3):
        for py in (-17.0, -19.5):
            c.add_cylinder(f"jetty_post_{px}_{py}", 0.1, 0.1, 0.9, 6, (px, py, 0.0), m_wood)

    # Small arched wooden footbridge over the canal (Blender X=+6.5, Y=-16.6..-27.6 -> Three Z=+16.6..+27.6)
    bx = 6.5
    bridge_segs = 7
    for s in range(bridge_segs):
        t = (s + 0.5) / bridge_segs
        by = -16.8 - t * 10.6
        arc = math.sin(t * math.pi)
        bz = 0.18 + arc * 0.65
        pitch = math.cos(t * math.pi) * 0.18
        c.add_box(f"bridge_deck_{s}", (2.1, 1.65, 0.12), (bx, by, bz), m_wood, rotation=(pitch, 0.0, 0.0))
    for side_x in (bx - 0.98, bx + 0.98):
        for py in (-17.2, -19.6, -22.1, -24.6, -27.0):
            t_p = (-16.8 - py) / 10.6
            pz = 0.18 + math.sin(t_p * math.pi) * 0.65 + 0.45
            c.add_cylinder(f"bridge_post_{side_x}_{py}", 0.07, 0.07, 0.9, 6, (side_x, py, pz), m_wood)
        c.add_box(f"bridge_rail_{side_x}", (0.08, 10.8, 0.07), (side_x, -22.1, 1.15), m_wood)

    # Winding wet footpaths connecting central plaza to all zones (~1.6x network + bridge spur)
    paths = [
        ("path_home_1", (0.0, 0.0), (-8.8, 2.8)),
        ("path_home_2", (-8.8, 2.8), (-16.2, 4.4)),
        ("path_watch_1", (0.0, 0.0), (8.8, 7.2)),
        ("path_watch_2", (8.8, 7.2), (14.6, 13.0)),
        ("path_work_1", (0.0, 0.0), (8.4, -4.0)),
        ("path_work_2", (8.4, -4.0), (14.8, -7.2)),
        ("path_boat_1", (0.0, 0.0), (-1.8, -8.5)),
        ("path_boat_2", (-1.8, -8.5), (-3.2, -16.6)),
        ("path_tree_1", (-8.8, 2.8), (-16.0, -5.6)),
        ("path_tree_2", (-16.0, -5.6), (-20.8, -10.8)),
        ("path_bridge_1", (8.4, -4.0), (6.5, -11.0)),
        ("path_bridge_2", (6.5, -11.0), (6.5, -16.6)),
        ("path_far_bank", (6.5, -27.4), (6.5, -30.5)),
    ]
    for pname, p1, p2 in paths:
        add_path_segment(pname, p1, p2, 1.5, m_path)

    # Stepping stones along main routes
    stones = [
        (-4.5, 1.5), (-12.5, 3.6), (-15.0, 4.2),
        (4.5, 3.7), (11.6, 10.0),
        (4.5, -2.1), (11.6, -5.6),
        (-0.9, -4.3), (-2.5, -12.6),
        (-12.2, -1.4), (-18.4, -8.2),
        (7.4, -7.5), (6.5, -13.8),
    ]
    for i, (sx, sy) in enumerate(stones):
        c.add_cylinder(f"stone_{i}", 0.36, 0.40, 0.06, 7, (sx, sy, 0.06), m_stone)

    # Paddy field squares framing the enlarged landscape
    paddies = [
        ("paddy_nw", -21.5, 18.5, 9.5, 7.5),
        ("paddy_nc", -7.5, 19.0, 10.0, 7.0),
        ("paddy_ne_l", 5.5, 20.0, 8.5, 6.5),
        ("paddy_ne_r", 26.5, 6.0, 7.5, 8.5),
        ("paddy_sw", -27.5, -1.5, 7.0, 7.0),
        ("paddy_sc_w", -12.5, -13.2, 8.5, 5.0),
        ("paddy_sc_e", 11.5, -13.2, 7.0, 5.0),
        ("paddy_far_w", -14.0, -33.5, 12.0, 6.0),
    ]
    for name, cx, cy, w, d in paddies:
        add_paddy_frame(name, cx, cy, w, d, m_bund, m_paddy_water)

    c.apply_all_transforms()
    c.join_by_material("terrain")
    c.export_glb("terrain.glb")


if __name__ == "__main__":
    build()
