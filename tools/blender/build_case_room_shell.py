"""Build Case Room exterior shell (Office building at centre) -> office.glb."""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def build():
    c.reset_scene()

    m_plaster = c.make_clay_material("office_plaster", "#6f7d7b", roughness=0.9)
    m_trim = c.make_clay_material("office_trim", "#364c50", roughness=0.88)
    m_roof = c.make_clay_material("office_roof", "#623329", roughness=0.86)
    m_wood = c.make_clay_material("office_door_wood", "#3c2a21", roughness=0.80)
    m_amber = c.make_clay_material("office_amber_glow", "#f0a546", roughness=0.35, emission_hex="#f0a546", emission_strength=2.2)
    m_lime = c.make_clay_material("office_lime_badge", "#a8e642", roughness=0.4, emission_hex="#a8e642", emission_strength=1.4)

    # Foundation plinth
    c.add_box("plinth", (5.6, 5.2, 0.32), (0.0, 0.0, 0.16), m_trim)
    c.add_box("entry_step", (1.8, 0.75, 0.16), (0.0, -2.85, 0.08), m_trim)

    # Office main walls
    c.add_box("walls", (5.0, 4.4, 2.6), (0.0, 0.0, 1.62), m_plaster)

    # Corner pilasters for clean low-poly silhouette
    for sx in (-2.48, 2.48):
        for sy in (-2.18, 2.18):
            c.add_box(f"pilaster_{sx}_{sy}", (0.24, 0.24, 2.66), (sx, sy, 1.65), m_trim)

    # Front door recessed cleanly inside stone trim frame (Blender -Y -> Three +Z)
    c.add_box("door", (1.15, 0.12, 2.0), (0.0, -2.21, 1.32), m_wood)
    c.add_box("door_frame", (1.35, 0.22, 2.1), (0.0, -2.20, 1.36), m_trim)
    # Small door light indicator
    c.add_box("door_lantern", (0.22, 0.22, 0.30), (0.85, -2.35, 2.05), m_amber)
    c.add_box("door_plate", (0.26, 0.06, 0.14), (-0.85, -2.26, 1.65), m_lime)

    # Side and front amber windows (hinting at the Case Room desk lamps & monitors inside)
    c.add_box("window_front_l", (0.95, 0.12, 0.85), (-1.55, -2.21, 1.68), m_amber)
    c.add_box("window_front_r", (0.95, 0.12, 0.85), (1.55, -2.21, 1.68), m_amber)
    c.add_box("window_west", (0.12, 1.6, 0.9), (-2.51, 0.0, 1.75), m_amber)
    c.add_box("window_east", (0.12, 1.6, 0.9), (2.51, 0.0, 1.75), m_amber)

    # Veranda rain canopy over entrance
    c.add_box("canopy", (2.8, 1.15, 0.12), (0.0, -2.65, 2.65), m_roof, rotation=(0.18, 0.0, 0.0))

    # Pitched hip/gable roof
    c.add_gable_roof("roof", width=5.2, depth=4.6, height=1.55, overhang=0.45, base_z=2.92, mat=m_roof)

    c.export_glb("office.glb")


if __name__ == "__main__":
    build()
