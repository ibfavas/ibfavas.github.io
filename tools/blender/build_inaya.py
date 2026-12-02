"""Build Inaya (bench, open book, warm lantern, stylized reader <3000 tris) -> inaya.glb."""

import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c
import nw_char_helpers as h


def build():
    c.reset_scene()

    m_bench = c.make_clay_material("inaya_bench_wood", "#473022", roughness=0.84)
    m_stone = c.make_clay_material("inaya_bench_stone", "#384b4f", roughness=0.88)
    m_kurti = c.make_clay_material("inaya_kurti", "#1f4752", roughness=0.82)
    m_shawl = c.make_clay_material("inaya_shawl", "#b07c48", roughness=0.80)
    m_pants = c.make_clay_material("inaya_pants", "#182429", roughness=0.86)
    m_skin = c.make_clay_material("inaya_skin", "#bf8a6c", roughness=0.78)
    m_hair = c.make_clay_material("inaya_hair", "#1a1716", roughness=0.90)
    m_eye = c.make_clay_material("inaya_eye", "#161a1c", roughness=0.55)
    m_book = c.make_clay_material("inaya_book_cover", "#5e3628", roughness=0.82)
    m_page = c.make_clay_material("inaya_book_page", "#e6dec8", roughness=0.72)
    m_amber = c.make_clay_material("inaya_lantern", "#f7b34c", roughness=0.24, emission_hex="#f7b34c", emission_strength=3.0)

    mats = [m_bench, m_stone, m_kurti, m_shawl, m_pants, m_skin, m_hair, m_eye, m_book, m_page, m_amber]

    # 1. WOODEN BENCH & READING LANTERN (faces -Y Blender -> +Z Three.js)
    bm_b = bmesh.new()
    h.add_rounded_box_part(bm_b, (1.42, 0.52, 0.06), (0.0, 0.02, 0.44), (0.0, 0.0, 0.0), 0, bevel=0.015)
    h.add_rounded_box_part(bm_b, (1.42, 0.05, 0.36), (0.0, 0.25, 0.72), (0.0, 0.0, 0.0), 0, bevel=0.012, rot_euler=(-0.12, 0.0, 0.0))
    for bx in (-0.56, 0.56):
        h.add_rounded_box_part(bm_b, (0.14, 0.48, 0.42), (bx, 0.02, 0.21), (0.0, 0.0, 0.0), 1, bevel=0.015)
    # Lantern resting beside Inaya on bench seat
    h.add_tapered_limb_part(bm_b, 0.08, 0.08, 0.04, 8, (0.50, -0.05, 0.49), (0.0, 0.0, 0.0), 1)
    h.add_tapered_limb_part(bm_b, 0.06, 0.06, 0.14, 8, (0.50, -0.05, 0.58), (0.0, 0.0, 0.0), 10)
    h.add_tapered_limb_part(bm_b, 0.09, 0.03, 0.06, 8, (0.50, -0.05, 0.67), (0.0, 0.0, 0.0), 1)
    bench_obj = h.finalize_mesh("inaya_bench", (0.0, 0.0, 0.0), bm_b, mats, smooth=False)

    # 2. SEATED LEGS (hips at z=0.49, feet on ground z=0.0)
    bm_legs = bmesh.new()
    for sx in (-0.10, 0.10):
        # Thigh horizontal toward -Y
        h.add_tapered_limb_part(bm_legs, 0.068, 0.078, 0.36, 8, (sx, -0.14, 0.51), (0.0, 0.0, 0.0), 4, rot_euler=(1.52, 0.0, 0.0))
        # Shin downward
        h.add_tapered_limb_part(bm_legs, 0.052, 0.068, 0.42, 8, (sx, -0.32, 0.28), (0.0, 0.0, 0.0), 4, rot_euler=(0.08, 0.0, 0.0))
        # Foot/sandal touching z=0
        h.add_rounded_box_part(bm_legs, (0.10, 0.19, 0.07), (sx, -0.36, 0.035), (0.0, 0.0, 0.0), 0, bevel=0.015)
    legs_obj = h.finalize_mesh("inaya_legs", (0.0, 0.0, 0.0), bm_legs, mats, smooth=True)

    # 3. TORSO (origin at bench hip center)
    t_origin = (0.0, 0.02, 0.49)
    bm_t = bmesh.new()
    h.add_rounded_box_part(bm_t, (0.32, 0.22, 0.18), (0.0, 0.0, 0.56), t_origin, 2, bevel=0.04, segments=2)
    h.add_rounded_box_part(bm_t, (0.31, 0.19, 0.34), (0.0, 0.01, 0.80), t_origin, 2, bevel=0.04, segments=2, taper_top=0.92)
    # Shawl drape across shoulder & collar
    h.add_rounded_box_part(bm_t, (0.34, 0.21, 0.10), (0.0, 0.01, 0.94), t_origin, 3, bevel=0.025, segments=1)
    h.add_rounded_box_part(bm_t, (0.10, 0.22, 0.36), (-0.08, -0.01, 0.78), t_origin, 3, bevel=0.02, segments=1, rot_euler=(0.0, 0.25, 0.0))
    # Neck
    h.add_tapered_limb_part(bm_t, 0.058, 0.052, 0.10, 8, (0.0, 0.0, 1.00), t_origin, 5)
    torso_obj = h.finalize_mesh("inaya_torso", t_origin, bm_t, mats, smooth=True)

    # 4. HEAD (child of torso, tilts down to read and looks up when Favas approaches)
    h_origin = (0.0, 0.0, 1.03)
    bm_h = bmesh.new()
    h.add_sphere_part(bm_h, 0.142, (0.94, 0.98, 1.08), (0.0, -0.01, 1.15), h_origin, 5, subdivisions=2)
    # Subtle stylized nose & calm eyes facing -Y
    h.add_rounded_box_part(bm_h, (0.028, 0.032, 0.04), (0.0, -0.145, 1.14), h_origin, 5, bevel=0.008)
    for ex in (-0.046, 0.046):
        h.add_sphere_part(bm_h, 0.015, (1.0, 0.65, 0.85), (ex, -0.135, 1.165), h_origin, 7, subdivisions=1)
    # Hair & tied low bun
    h.add_sphere_part(bm_h, 0.152, (0.98, 1.02, 0.82), (0.0, 0.02, 1.21), h_origin, 6, subdivisions=2, rot_euler=(0.20, 0.0, 0.0))
    h.add_sphere_part(bm_h, 0.068, (1.0, 0.95, 0.95), (0.0, 0.14, 1.12), h_origin, 6, subdivisions=1)
    head_obj = h.finalize_mesh("inaya_head", (0.0, 0.0, h_origin[2] - t_origin[2]), bm_h, mats, smooth=True)
    head_obj.parent = torso_obj

    # 5. ARMS & OPEN BOOK WITH TURNING PAGE
    bm_arms = bmesh.new()
    for sx in (-0.19, 0.19):
        h.add_tapered_limb_part(bm_arms, 0.046, 0.056, 0.24, 8, (sx, -0.05, 0.84), t_origin, 2, rot_euler=(0.45, 0.0, 0.0))
        h.add_tapered_limb_part(bm_arms, 0.040, 0.048, 0.22, 8, (sx * 0.72, -0.18, 0.73), t_origin, 5, rot_euler=(1.25, 0.0, -sx * 0.6))
    # Open book cover & spread pages in hands
    h.add_rounded_box_part(bm_arms, (0.28, 0.19, 0.025), (0.0, -0.26, 0.69), t_origin, 8, bevel=0.005, rot_euler=(0.42, 0.0, 0.0))
    h.add_rounded_box_part(bm_arms, (0.125, 0.17, 0.018), (-0.066, -0.255, 0.705), t_origin, 9, bevel=0.004, rot_euler=(0.42, -0.10, 0.0))
    h.add_rounded_box_part(bm_arms, (0.125, 0.17, 0.018), (0.066, -0.255, 0.705), t_origin, 9, bevel=0.004, rot_euler=(0.42, 0.10, 0.0))
    arms_obj = h.finalize_mesh("inaya_arms_book", (0.0, 0.0, 0.0), bm_arms, mats, smooth=True)
    arms_obj.parent = torso_obj

    # Single turning page pivoted cleanly at spine center
    p_origin = (0.0, -0.255, 0.712)
    bm_page = bmesh.new()
    h.add_rounded_box_part(bm_page, (0.118, 0.16, 0.006), (0.060, -0.255, 0.715), p_origin, 9, bevel=0.001, rot_euler=(0.42, 0.0, 0.0))
    page_obj = h.finalize_mesh("inaya_page", (p_origin[0] - t_origin[0], p_origin[1] - t_origin[1], p_origin[2] - t_origin[2]), bm_page, mats, smooth=False)
    page_obj.parent = torso_obj

    total_tris = (
        h.tri_count(bench_obj)
        + h.tri_count(legs_obj)
        + h.tri_count(torso_obj)
        + h.tri_count(head_obj)
        + h.tri_count(arms_obj)
        + h.tri_count(page_obj)
    )
    print(f"[STATS] Inaya + bench tris={total_tris}")

    c.export_glb("inaya.glb")


if __name__ == "__main__":
    build()
