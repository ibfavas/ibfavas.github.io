"""Build Kerala Home zone (warm windows, veranda, clay-tile roof) -> home.glb."""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def build():
    c.reset_scene()

    m_plaster = c.make_clay_material("home_plaster", "#7c8882", roughness=0.9)
    m_laterite = c.make_clay_material("home_laterite", "#5a4035", roughness=0.92)
    m_roof = c.make_clay_material("home_roof", "#6c372b", roughness=0.86)
    m_wood = c.make_clay_material("home_wood", "#3b281e", roughness=0.82)
    m_amber = c.make_clay_material("home_window_amber", "#f2a649", roughness=0.3, emission_hex="#f2a649", emission_strength=2.6)

    # Plinth & steps (origin at ground centre; deeper front veranda for cat mat + eave shelter)
    c.add_box("plinth", (5.0, 4.4, 0.35), (0.0, -0.2, 0.175), m_laterite)
    c.add_box("steps", (1.6, 0.7, 0.18), (0.0, -2.55, 0.09), m_laterite)

    # Main cottage walls
    c.add_box("walls", (4.2, 3.0, 2.3), (0.0, 0.25, 1.5), m_plaster)

    # Veranda posts (front side -Y in Blender -> +Z in Three.js)
    for px in (-2.05, -0.8, 0.8, 2.05):
        c.add_cylinder(f"veranda_pillar_{px}", 0.11, 0.12, 2.25, 8, (px, -2.05, 1.47), m_wood)

    # Front door & warm glowing windows
    c.add_box("door", (0.95, 0.12, 1.75), (0.0, -1.26, 1.22), m_wood)
    c.add_box("window_front_l", (0.75, 0.12, 0.75), (-1.25, -1.26, 1.45), m_amber)
    c.add_box("window_front_r", (0.75, 0.12, 0.75), (1.25, -1.26, 1.45), m_amber)
    c.add_box("window_side_e", (0.12, 0.85, 0.75), (2.11, 0.25, 1.45), m_amber)
    c.add_box("window_side_w", (0.12, 0.85, 0.75), (-2.11, 0.25, 1.45), m_amber)

    # Window frames
    for wx, wy, sx, sy in [
        (-1.25, -1.3, 0.85, 0.08),
        (1.25, -1.3, 0.85, 0.08),
    ]:
        c.add_box(f"win_sill_{wx}", (sx, sy, 0.08), (wx, wy, 1.05), m_wood)

    # Pitched Kerala clay-tile gable roof with deeper front veranda eave overhang
    c.add_gable_roof("roof", width=4.6, depth=4.2, height=1.55, overhang=0.62, base_z=2.62, mat=m_roof)
    c.add_box("front_eave_extension", (5.8, 0.9, 0.14), (0.0, -2.15, 2.58), m_roof, rotation=(0.24, 0.0, 0.0))

    # Small porch lantern
    c.add_box("porch_lantern", (0.24, 0.24, 0.32), (0.8, -2.18, 2.25), m_amber)

    # Kitchen clay chimney on rear roof slope
    c.add_box("chimney", (0.42, 0.42, 0.95), (-1.15, 0.85, 3.65), m_laterite)
    c.add_box("chimney_cap", (0.52, 0.52, 0.10), (-1.15, 0.85, 4.15), m_roof)

    c.export_glb("home.glb")


if __name__ == "__main__":
    build()
