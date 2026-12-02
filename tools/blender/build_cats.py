"""Build Appu (curled ash cat with black dots) and Kingini (sitting white/brown cat) on veranda mat -> cats.glb."""

import math
import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c
import nw_char_helpers as h


def build():
    c.reset_scene()

    m_mat = c.make_clay_material("cat_straw_mat", "#6b5438", roughness=0.92)
    m_bowl = c.make_clay_material("cat_bowl_clay", "#9e553b", roughness=0.80)
    m_water = c.make_clay_material("cat_bowl_water", "#234a54", roughness=0.22)

    m_ash = c.make_clay_material("appu_ash", "#6e777d", roughness=0.88)
    m_dot = c.make_clay_material("appu_dots", "#1b2226", roughness=0.90)
    m_nose = c.make_clay_material("cat_nose", "#b0746e", roughness=0.78)

    m_white = c.make_clay_material("kingini_white", "#e4e1d7", roughness=0.86)
    m_brown = c.make_clay_material("kingini_brown", "#6b4128", roughness=0.88)
    m_eye = c.make_clay_material("kingini_eye", "#b8f244", roughness=0.28, emission_hex="#b8f244", emission_strength=0.65)
    m_lid = c.make_clay_material("kingini_lid", "#cfc8b8", roughness=0.85)

    mats = [m_mat, m_bowl, m_water, m_ash, m_dot, m_nose, m_white, m_brown, m_eye, m_lid]

    # 1. MAT & FOOD BOWL (static base at origin)
    bm_prop = bmesh.new()
    h.add_rounded_box_part(bm_prop, (0.98, 0.72, 0.03), (0.0, 0.0, 0.015), (0.0, 0.0, 0.0), 0, bevel=0.012, segments=1)
    h.add_tapered_limb_part(bm_prop, 0.095, 0.115, 0.065, 10, (0.42, -0.24, 0.032), (0.0, 0.0, 0.0), 1)
    h.add_tapered_limb_part(bm_prop, 0.085, 0.088, 0.015, 10, (0.42, -0.24, 0.058), (0.0, 0.0, 0.0), 2)
    h.finalize_mesh("cat_mat_bowl", (0.0, 0.0, 0.0), bm_prop, mats, smooth=False)

    # 2. APPU (ash curled asleep with black dots, <800 tris)
    appu_origin = (-0.18, 0.02, 0.03)
    bm_ab = bmesh.new()
    # Curled loaf body
    h.add_sphere_part(bm_ab, 0.145, (1.35, 1.05, 0.68), (-0.18, 0.02, 0.11), appu_origin, 3, subdivisions=2)
    # Tucked tail wrapping around front
    h.add_tapered_limb_part(bm_ab, 0.035, 0.026, 0.26, 7, (-0.12, -0.11, 0.075), appu_origin, 3, rot_euler=(0.0, 1.52, -0.35))
    # Black coat spots on back and flank
    spots = [
        (-0.26, 0.05, 0.185, 0.042),
        (-0.16, 0.10, 0.195, 0.048),
        (-0.22, -0.05, 0.178, 0.036),
        (-0.08, 0.03, 0.185, 0.038),
        (-0.31, -0.02, 0.155, 0.032),
        (-0.12, 0.12, 0.150, 0.030),
    ]
    for sx, sy, sz, sr in spots:
        h.add_sphere_part(bm_ab, sr, (1.1, 0.9, 0.45), (sx, sy, sz), appu_origin, 4, subdivisions=1)
    appu_body = h.finalize_mesh("appu_body", appu_origin, bm_ab, mats, smooth=True)

    # Appu head child (lifts at dawn!)
    ah_origin = (-0.06, -0.05, 0.11)
    bm_ah = bmesh.new()
    h.add_sphere_part(bm_ah, 0.085, (1.05, 1.0, 0.90), (-0.02, -0.07, 0.13), ah_origin, 3, subdivisions=1)
    h.add_sphere_part(bm_ah, 0.028, (1.0, 0.85, 0.85), (-0.01, -0.145, 0.12), ah_origin, 4, subdivisions=1)
    h.add_sphere_part(bm_ah, 0.012, (1.0, 0.8, 0.8), (-0.01, -0.168, 0.122), ah_origin, 5, subdivisions=1)
    # Closed eye slits
    h.add_rounded_box_part(bm_ah, (0.026, 0.01, 0.008), (-0.045, -0.135, 0.148), ah_origin, 4, bevel=0.002)
    h.add_rounded_box_part(bm_ah, (0.026, 0.01, 0.008), (0.022, -0.135, 0.148), ah_origin, 4, bevel=0.002)
    appu_head = h.finalize_mesh("appu_head", (ah_origin[0] - appu_origin[0], ah_origin[1] - appu_origin[1], ah_origin[2] - appu_origin[2]), bm_ah, mats, smooth=True)
    appu_head.parent = appu_body

    # Appu ears (separate pivots for occasional sleep twitch)
    appu_ears = []
    for side, ex, tilt in (("l", -0.065, 0.25), ("r", 0.035, -0.25)):
        ear_o = (ex, -0.065, 0.19)
        bm_e = bmesh.new()
        h.add_tapered_limb_part(bm_e, 0.028, 0.005, 0.055, 4, (ex, -0.065, 0.215), ear_o, 3, rot_euler=(0.15, tilt, 0.0))
        ear_obj = h.finalize_mesh(f"appu_ear_{side}", (ear_o[0] - ah_origin[0], ear_o[1] - ah_origin[1], ear_o[2] - ah_origin[2]), bm_e, mats, smooth=False)
        ear_obj.parent = appu_head
        appu_ears.append(ear_obj)

    appu_tris = h.tri_count(appu_body) + h.tri_count(appu_head) + sum(h.tri_count(e) for e in appu_ears)

    # 3. KINGINI (sitting white & brown cat watching the rain/canal, <800 tris)
    k_origin = (0.24, 0.06, 0.03)
    bm_kb = bmesh.new()
    # Upright sitting torso + haunches + paws
    h.add_tapered_limb_part(bm_kb, 0.115, 0.075, 0.26, 10, (0.24, 0.06, 0.16), k_origin, 6, rot_euler=(0.18, 0.0, 0.0))
    # Brown saddle & haunch markings
    h.add_sphere_part(bm_kb, 0.095, (1.05, 1.0, 0.85), (0.24, 0.10, 0.15), k_origin, 7, subdivisions=1)
    h.add_sphere_part(bm_kb, 0.055, (1.1, 0.85, 0.9), (0.29, 0.05, 0.22), k_origin, 7, subdivisions=1)
    # Two front legs + white paws facing -Y
    for lx in (0.195, 0.285):
        h.add_tapered_limb_part(bm_kb, 0.028, 0.032, 0.19, 6, (lx, -0.02, 0.125), k_origin, 6)
        h.add_sphere_part(bm_kb, 0.028, (1.0, 1.35, 0.7), (lx, -0.04, 0.045), k_origin, 6, subdivisions=1)
    k_body = h.finalize_mesh("kingini_body", k_origin, bm_kb, mats, smooth=True)

    # Kingini head pivot (looks toward visitor + blinks!)
    kh_origin = (0.24, 0.02, 0.295)
    bm_kh = bmesh.new()
    h.add_sphere_part(bm_kh, 0.088, (1.06, 0.98, 0.92), (0.24, 0.01, 0.355), kh_origin, 6, subdivisions=2)
    # Brown cap / left-ear patch
    h.add_sphere_part(bm_kh, 0.055, (1.0, 0.9, 0.72), (0.20, 0.02, 0.405), kh_origin, 7, subdivisions=1)
    # Muzzle & pink nose
    h.add_sphere_part(bm_kh, 0.035, (1.15, 0.85, 0.78), (0.24, -0.072, 0.335), kh_origin, 6, subdivisions=1)
    h.add_sphere_part(bm_kh, 0.011, (1.0, 0.8, 0.8), (0.24, -0.102, 0.342), kh_origin, 5, subdivisions=1)
    # Pointed ears (brown left, white right)
    h.add_tapered_limb_part(bm_kh, 0.030, 0.005, 0.068, 4, (0.185, 0.01, 0.44), kh_origin, 7, rot_euler=(0.0, -0.22, 0.0))
    h.add_tapered_limb_part(bm_kh, 0.030, 0.005, 0.068, 4, (0.295, 0.01, 0.44), kh_origin, 6, rot_euler=(0.0, 0.22, 0.0))
    # Eyes
    for ex in (0.205, 0.275):
        h.add_sphere_part(bm_kh, 0.014, (1.0, 0.65, 1.0), (ex, -0.068, 0.365), kh_origin, 8, subdivisions=1)
    k_head = h.finalize_mesh("kingini_head", (kh_origin[0] - k_origin[0], kh_origin[1] - k_origin[1], kh_origin[2] - k_origin[2]), bm_kh, mats, smooth=True)
    k_head.parent = k_body

    # Eyelids object (child of k_head, scales Z during blink)
    bm_lids = bmesh.new()
    for ex in (0.205, 0.275):
        h.add_rounded_box_part(bm_lids, (0.026, 0.014, 0.024), (ex, -0.072, 0.365), (0.24, -0.072, 0.365), 9, bevel=0.002)
    k_lids = h.finalize_mesh("kingini_eyelids", (0.24 - kh_origin[0], -0.072 - kh_origin[1], 0.365 - kh_origin[2]), bm_lids, mats, smooth=False)
    k_lids.parent = k_head

    # Kingini tail pivot (gentle flicks)
    kt_origin = (0.24, 0.145, 0.085)
    bm_kt = bmesh.new()
    h.add_tapered_limb_part(bm_kt, 0.024, 0.020, 0.16, 6, (0.24, 0.21, 0.13), kt_origin, 7, rot_euler=(-0.75, 0.0, 0.0))
    h.add_tapered_limb_part(bm_kt, 0.020, 0.015, 0.14, 6, (0.24, 0.27, 0.24), kt_origin, 6, rot_euler=(-0.15, 0.0, 0.0))
    k_tail = h.finalize_mesh("kingini_tail", (kt_origin[0] - k_origin[0], kt_origin[1] - k_origin[1], kt_origin[2] - k_origin[2]), bm_kt, mats, smooth=True)
    k_tail.parent = k_body

    kingini_tris = h.tri_count(k_body) + h.tri_count(k_head) + h.tri_count(k_lids) + h.tri_count(k_tail)
    print(f"[STATS] Appu tris={appu_tris}, Kingini tris={kingini_tris}")

    c.export_glb("cats.glb")


if __name__ == "__main__":
    build()
