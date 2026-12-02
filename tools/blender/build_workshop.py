"""Build Workshop zone (open shed with 3 workbenches for Peelr, NetPulse, SiteGuard) -> workshop.glb."""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def build():
    c.reset_scene()

    m_stone = c.make_clay_material("work_stone", "#32484d", roughness=0.9)
    m_wood = c.make_clay_material("work_wood", "#473123", roughness=0.85)
    m_bench = c.make_clay_material("work_bench", "#614431", roughness=0.80)
    m_roof = c.make_clay_material("work_roof", "#6c372b", roughness=0.86)
    m_metal = c.make_clay_material("work_metal", "#51666b", roughness=0.45, metallic=0.35)
    m_amber = c.make_clay_material("work_amber", "#f2a649", roughness=0.3, emission_hex="#f2a649", emission_strength=2.5)
    m_lime = c.make_clay_material("work_lime", "#a8e642", roughness=0.35, emission_hex="#a8e642", emission_strength=1.5)

    # Open shed stone floor
    c.add_box("floor", (5.8, 3.6, 0.24), (0.0, 0.0, 0.12), m_stone)

    # Back half-wall and 6 timber posts
    c.add_box("back_wall", (5.4, 0.22, 1.45), (0.0, 1.55, 0.96), m_stone)
    for px in (-2.6, 0.0, 2.6):
        c.add_cylinder(f"post_back_{px}", 0.11, 0.12, 2.45, 8, (px, 1.55, 1.45), m_wood)
        c.add_cylinder(f"post_front_{px}", 0.11, 0.12, 2.2, 8, (px, -1.55, 1.32), m_wood)

    # Sloped clay-tile shed roof
    c.add_gable_roof("roof", width=5.6, depth=3.4, height=1.15, overhang=0.38, base_z=2.45, mat=m_roof)

    # Three distinct workbenches (Peelr, NetPulse, SiteGuard)
    bench_positions = [(-1.75, 0.2), (0.0, 0.2), (1.75, 0.2)]
    for i, (bx, by) in enumerate(bench_positions):
        c.add_box(f"bench_top_{i}", (1.35, 0.85, 0.1), (bx, by, 0.96), m_bench)
        for lx in (-0.56, 0.56):
            for ly in (-0.32, 0.32):
                c.add_box(f"bench_leg_{i}_{lx}_{ly}", (0.09, 0.09, 0.72), (bx + lx, by + ly, 0.58), m_wood)
        # Small hardware / monitor block on each bench
        c.add_box(f"bench_console_{i}", (0.45, 0.28, 0.32), (bx, by + 0.14, 1.18), m_metal)
        c.add_box(f"bench_screen_{i}", (0.36, 0.04, 0.22), (bx, by - 0.01, 1.2), m_lime)

    # Overhead warm work lamps
    for lx in (-1.3, 1.3):
        c.add_cylinder(f"lamp_shade_{lx}", 0.24, 0.1, 0.18, 8, (lx, 0.15, 2.35), m_metal)
        c.add_cylinder(f"lamp_bulb_{lx}", 0.1, 0.1, 0.12, 8, (lx, 0.15, 2.24), m_amber)

    c.export_glb("workshop.glb")


if __name__ == "__main__":
    build()
