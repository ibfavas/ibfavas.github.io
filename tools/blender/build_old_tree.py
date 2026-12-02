"""Build Old Tree zone (gnarled banyan-style tree + Palm-Leaf Curse stone plinth) -> old_tree.glb."""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def build():
    c.reset_scene()

    m_bark = c.make_clay_material("tree_bark", "#3f2e24", roughness=0.92)
    m_canopy_1 = c.make_clay_material("tree_canopy_dark", "#1f3f33", roughness=0.90)
    m_canopy_2 = c.make_clay_material("tree_canopy_mid", "#2b5241", roughness=0.88)
    m_stone = c.make_clay_material("tree_stone", "#4a5c5e", roughness=0.88)
    m_amber = c.make_clay_material("tree_lantern", "#f2a649", roughness=0.3, emission_hex="#f2a649", emission_strength=2.2)

    # Gnarled main trunk + buttress roots
    c.add_cylinder("trunk_main", 0.68, 0.46, 2.8, 8, (0.0, 0.0, 1.4), m_bark)
    for i, (rx, ry, rot_z) in enumerate([(-0.55, 0.25, 0.4), (0.5, 0.35, -0.5), (0.1, -0.58, 1.5)]):
        c.add_cylinder(
            f"root_{i}", 0.28, 0.12, 1.35, 6, (rx, ry, 0.55), m_bark, rotation=(0.35, 0.0, rot_z)
        )

    # Two thick limbs + sheltering SE bough + hanging aerial roots
    c.add_cylinder("limb_w", 0.26, 0.16, 1.9, 6, (-0.75, 0.1, 2.75), m_bark, rotation=(0.0, -0.68, 0.2))
    c.add_cylinder("limb_e", 0.24, 0.14, 2.3, 6, (0.95, -0.45, 2.65), m_bark, rotation=(0.32, 0.72, -0.45))
    c.add_cylinder("aerial_1", 0.06, 0.04, 2.1, 5, (-1.2, 0.2, 1.3), m_bark)
    c.add_cylinder("aerial_2", 0.05, 0.04, 1.9, 5, (1.15, -0.25, 1.25), m_bark)

    # Low-poly clay canopy clusters (extended SE canopy shelters Inaya's reading bench)
    c.add_cylinder("canopy_core", 2.1, 1.25, 1.5, 8, (0.0, 0.0, 3.45), m_canopy_1)
    c.add_cylinder("canopy_top", 1.4, 0.68, 1.15, 8, (0.15, 0.1, 4.3), m_canopy_2)
    c.add_cylinder("canopy_w", 1.3, 0.72, 1.05, 7, (-1.45, 0.2, 3.15), m_canopy_2)
    c.add_cylinder("canopy_e", 1.55, 0.85, 1.1, 8, (1.55, -0.75, 3.05), m_canopy_1)
    c.add_cylinder("canopy_se_bough", 1.25, 0.7, 0.9, 7, (2.15, -1.2, 2.85), m_canopy_2)

    # Stone plinth + small lantern by the roots
    c.add_box("plinth", (0.72, 0.72, 0.65), (1.35, -0.85, 0.325), m_stone)
    c.add_box("lantern", (0.24, 0.24, 0.28), (1.35, -0.85, 0.8), m_amber)

    c.export_glb("old_tree.glb")


if __name__ == "__main__":
    build()
