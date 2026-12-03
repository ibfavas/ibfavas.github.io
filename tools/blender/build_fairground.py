"""Build south-bank Fairground dressing -> fairground.glb.

Three.js mapping: Blender (X, Y, Z) -> Three (X, Z, -Y).
Wait: Blender +Y is Three -Z (North), Blender -Y is Three +Z (South).
All objects below are grouped & joined per material to keep draw calls minimal (~5 calls total).
"""

import math
import os
import sys
import bpy

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def add_bench(prefix: str, cx: float, cy: float, m_wood, m_iron):
    c.add_box(f"{prefix}_seat", (1.65, 0.48, 0.08), (cx, cy, 0.46), m_wood, bevel=0.01)
    c.add_box(f"{prefix}_back", (1.65, 0.08, 0.34), (cx, cy - 0.22, 0.78), m_wood, rotation=(0.12, 0.0, 0.0))
    for lx in (cx - 0.65, cx + 0.65):
        c.add_box(f"{prefix}_leg_{lx:.2f}", (0.08, 0.44, 0.44), (lx, cy, 0.22), m_iron)


def add_stall(prefix: str, cx: float, cy: float, m_wood, m_cream, m_accent, m_slate):
    # Counter base
    c.add_box(f"{prefix}_base", (2.1, 0.95, 0.88), (cx, cy, 0.44), m_wood, bevel=0.015)
    c.add_box(f"{prefix}_top", (2.28, 1.12, 0.08), (cx, cy, 0.90), m_cream, bevel=0.01)
    # Four corner posts
    for px in (cx - 0.98, cx + 0.98):
        for py in (cy - 0.42, cy + 0.42):
            pz_h = 2.25 if py > cy else 2.05
            c.add_cylinder(f"{prefix}_post_{px:.1f}_{py:.1f}", 0.055, 0.055, pz_h, 6, (px, py, pz_h * 0.5), m_wood)
    # Striped sloped canopy (5 alternating slats)
    stripes = 5
    stripe_w = 2.36 / stripes
    for s in range(stripes):
        sx = cx - 2.36 * 0.5 + (s + 0.5) * stripe_w
        mat = m_accent if s % 2 == 0 else m_cream
        c.add_box(
            f"{prefix}_awning_{s}",
            (stripe_w + 0.01, 1.38, 0.06),
            (sx, cy, 2.22),
            mat,
            rotation=(-0.18, 0.0, 0.0),
        )
    # Front chalkboard/notice insert on north side
    c.add_box(f"{prefix}_board", (1.28, 0.06, 0.52), (cx, cy + 0.49, 0.52), m_slate)


def join_by_material():
    bpy.ops.object.select_all(action="DESELECT")
    groups: dict[str, list[bpy.types.Object]] = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH" or not obj.data.materials:
            continue
        mat_name = obj.data.materials[0].name
        groups.setdefault(mat_name, []).append(obj)

    for mat_name, objs in groups.items():
        if len(objs) <= 1:
            objs[0].name = f"fg_{mat_name}"
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        bpy.context.view_layer.objects.active.name = f"fg_{mat_name}"


def build():
    c.reset_scene()

    m_wood = c.make_clay_material("fg_wood", "#583c2b", roughness=0.84)
    m_iron = c.make_clay_material("fg_iron", "#212e34", roughness=0.58, metallic=0.35)
    m_stone = c.make_clay_material("fg_stone", "#324c52", roughness=0.45)
    m_cream = c.make_clay_material("fg_cream", "#d8c7a3", roughness=0.80)
    m_accent = c.make_clay_material("fg_accent", "#b85038", roughness=0.78)
    m_slate = c.make_clay_material("fg_slate", "#16262c", roughness=0.75)

    # 1. South-bank wooden jetty extending North into canal at Three X=0, Z=24.4..27.4 (Blender Y=-27.4..-24.4)
    c.add_box("jetty_deck", (2.2, 3.0, 0.14), (0.0, -26.0, 0.24), m_wood)
    for px in (-0.92, 0.92):
        for py in (-24.7, -27.2):
            c.add_cylinder(f"jetty_post_{px}_{py}", 0.09, 0.09, 0.95, 6, (px, py, 0.02), m_wood)
    # OSINT clue board on jetty corner
    c.add_cylinder("osint_post", 0.06, 0.06, 1.35, 6, (0.85, -25.4, 0.68), m_wood)
    c.add_box("osint_frame", (0.76, 0.08, 0.56), (0.85, -25.4, 1.28), m_slate, rotation=(0.0, 0.0, -0.35))
    c.add_box("osint_card", (0.62, 0.09, 0.42), (0.85, -25.4, 1.28), m_cream, rotation=(0.0, 0.0, -0.35))

    # 2. Fairground stone path & plaza linking bridge (6.5, -27.5), jetty (0, -27.5), stalls (-32.8)
    c.add_box("plaza_main", (11.5, 5.2, 0.07), (6.6, -31.0, 0.035), m_stone, bevel=0.02)
    c.add_box("plaza_jetty_spur", (7.2, 1.5, 0.06), (3.0, -28.0, 0.03), m_stone, bevel=0.02)

    # 3. FAIRGROUND entrance sign arch at Three X=6.5, Z=29.0 (Blender Y=-29.0)
    c.add_cylinder("arch_post_w", 0.10, 0.11, 2.95, 6, (4.85, -29.0, 1.475), m_wood)
    c.add_cylinder("arch_post_e", 0.10, 0.11, 2.95, 6, (8.15, -29.0, 1.475), m_wood)
    c.add_box("arch_crossbar", (3.65, 0.16, 0.14), (6.5, -29.0, 2.92), m_wood)
    c.add_box("arch_sign_backing", (2.96, 0.12, 0.84), (6.5, -29.0, 2.48), m_slate, bevel=0.015)

    # 4. Two canal-side benches facing North toward the canal
    add_bench("bench_w", 2.8, -28.4, m_wood, m_iron)
    add_bench("bench_e", 10.2, -28.4, m_wood, m_iron)

    # 5. Quiz Stall (Three X=3.2, Z=32.8) & Spot the Phish Stall (Three X=10.4, Z=32.8)
    add_stall("stall_quiz", 3.2, -32.8, m_wood, m_cream, m_accent, m_slate)
    add_stall("stall_phish", 10.4, -32.8, m_wood, m_cream, m_slate, m_slate)

    # 6. Four Festoon String Poles anchoring string lights alongside palms
    for idx, (fx, fy) in enumerate([(-1.6, -29.4), (4.4, -33.6), (8.6, -33.6), (14.2, -29.6)]):
        c.add_cylinder(f"festoon_pole_{idx}", 0.075, 0.095, 3.55, 6, (fx, fy, 1.775), m_iron)

    c.apply_all_transforms()
    join_by_material()
    c.export_glb("fairground.glb")


if __name__ == "__main__":
    build()
