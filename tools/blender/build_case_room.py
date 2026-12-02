"""Build The Case Room interior (desk, 3 monitors, evidence board, archive shelf, cert wall, rain window, door) -> office_interior.glb."""

import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def add_uv_plane(
    name: str,
    width: float,
    height: float,
    location: tuple[float, float, float],
    rotation: tuple[float, float, float],
    mat: bpy.types.Material,
) -> bpy.types.Object:
    """Create a UV-mapped quad facing +Y in local space (rotated cleanly for CanvasTexture)."""
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    hw = width * 0.5
    hh = height * 0.5
    v0 = bm.verts.new((-hw, 0.0, -hh))
    v1 = bm.verts.new((hw, 0.0, -hh))
    v2 = bm.verts.new((hw, 0.0, hh))
    v3 = bm.verts.new((-hw, 0.0, hh))
    face = bm.faces.new((v0, v1, v2, v3))
    uvs = [(1.0, 0.0), (0.0, 0.0), (0.0, 1.0), (1.0, 1.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = rotation
    obj.data.materials.append(mat)
    c.set_flat_shading(obj)
    c.link_obj(obj)
    return obj


def build():
    c.reset_scene()

    m_floor = c.make_clay_material("cr_floor", "#17272c", roughness=0.88)
    m_rug = c.make_clay_material("cr_rug", "#22383e", roughness=0.95)
    m_wall = c.make_clay_material("cr_wall", "#253b42", roughness=0.90)
    m_trim = c.make_clay_material("cr_trim", "#1a2b30", roughness=0.85)
    m_wood = c.make_clay_material("cr_wood", "#463022", roughness=0.82)
    m_desk = c.make_clay_material("cr_desk", "#593e2c", roughness=0.80)
    m_metal = c.make_clay_material("cr_metal", "#2e4147", roughness=0.50, metallic=0.35)
    m_folder = c.make_clay_material("cr_folder", "#b88a52", roughness=0.84)
    m_board = c.make_clay_material("cr_board", "#3a2e26", roughness=0.88)
    m_amber = c.make_clay_material("cr_amber", "#f5ac49", roughness=0.25, emission_hex="#f5ac49", emission_strength=3.0)
    m_lime = c.make_clay_material("cr_lime", "#b8f244", roughness=0.35, emission_hex="#b8f244", emission_strength=1.5)
    m_red = c.make_clay_material("cr_thread_red", "#c4453d", roughness=0.55)

    # Distinct screen/board materials so Three.js can attach separate CanvasTextures cleanly
    m_screen_1 = c.make_clay_material("cr_screen_cve1", "#112830", roughness=0.3, emission_hex="#468c82", emission_strength=0.9)
    m_screen_2 = c.make_clay_material("cr_screen_cve2", "#112830", roughness=0.3, emission_hex="#f5ac49", emission_strength=0.9)
    m_screen_3 = c.make_clay_material("cr_screen_sca", "#112830", roughness=0.3, emission_hex="#a8e642", emission_strength=0.9)
    m_board_face = c.make_clay_material("cr_board_face", "#203338", roughness=0.75)
    m_shelf_face = c.make_clay_material("cr_shelf_face", "#1d2f34", roughness=0.75)
    m_cert_face = c.make_clay_material("cr_cert_face", "#d8c7a6", roughness=0.65)

    # Floor & woven rug (inside office.glb 5.0 x 4.4 footprint, plinth top z=0.32)
    c.add_box("floor", (4.85, 4.25, 0.1), (0.0, 0.0, 0.34), m_floor)
    c.add_box("rug", (2.6, 1.9, 0.03), (-0.45, 0.25, 0.405), m_rug)

    # Four separate named cutaway walls (z=0.34..2.84) for camera occlusion fading in Three.js
    # North wall (+Y in Blender -> -Z in Three.js) built around the rain window opening (x in [-1.55, 0.15], z in [1.35, 2.35])
    c.add_box("wall_north_base", (4.85, 0.16, 1.05), (0.0, 2.08, 0.865), m_wall)
    c.add_box("wall_north_top", (4.85, 0.16, 0.50), (0.0, 2.08, 2.60), m_wall)
    c.add_box("wall_north_left", (0.88, 0.16, 1.00), (-1.98, 2.08, 1.85), m_wall)
    c.add_box("wall_north_right", (2.28, 0.16, 1.00), (1.28, 2.08, 1.85), m_wall)
    # Window frame & mullions (glass left open/subtle in Three.js so exterior monsoon rain shines through!)
    c.add_box("window_frame_b", (1.76, 0.20, 0.07), (-0.70, 2.08, 1.36), m_wood)
    c.add_box("window_frame_t", (1.76, 0.20, 0.07), (-0.70, 2.08, 2.35), m_wood)
    c.add_box("window_mullion_v", (0.05, 0.12, 0.98), (-0.70, 2.08, 1.85), m_wood)
    c.add_box("window_mullion_h", (1.70, 0.12, 0.05), (-0.70, 2.08, 1.85), m_wood)

    # West wall (-X)
    c.add_box("wall_west", (0.16, 4.25, 2.50), (-2.38, 0.0, 1.59), m_wall)
    # East wall (+X)
    c.add_box("wall_east", (0.16, 4.25, 2.50), (2.38, 0.0, 1.59), m_wall)
    # South wall (-Y in Blender -> +Z in Three.js, front cutaway slightly lower height 1.85m + door)
    c.add_box("wall_south", (4.85, 0.16, 2.15), (0.0, -2.08, 1.415), m_wall)

    # 1. DESK WITH THREE MONITORS (CVE case files + desk lamp) at (-0.65, +1.05)
    dx, dy = -0.65, 1.05
    c.add_box("desk_top", (2.15, 0.88, 0.08), (dx, dy, 1.12), m_desk)
    for lx in (-0.95, 0.95):
        for ly in (-0.34, 0.34):
            c.add_box(f"desk_leg_{lx}_{ly}", (0.08, 0.08, 0.72), (dx + lx, dy + ly, 0.74), m_trim)
    c.add_box("desk_drawer_unit", (0.48, 0.78, 0.68), (dx + 0.72, dy, 0.74), m_wood)

    # 3 monitors angled slightly on desk
    monitors = [
        ("monitor_1", dx - 0.65, dy + 0.20, 0.18, m_screen_1, "screen_cve_1"),
        ("monitor_2", dx - 0.05, dy + 0.24, 0.0, m_screen_2, "screen_cve_2"),
        ("monitor_3", dx + 0.55, dy + 0.20, -0.18, m_screen_3, "screen_sca"),
    ]
    for mname, mx, my, yaw, smat, sname in monitors:
        c.add_box(f"{mname}_stand", (0.18, 0.14, 0.04), (mx, my, 1.18), m_metal, rotation=(0.0, 0.0, yaw))
        c.add_box(f"{mname}_neck", (0.06, 0.05, 0.22), (mx, my + 0.02, 1.28), m_metal, rotation=(0.0, 0.0, yaw))
        c.add_box(f"{mname}_frame", (0.54, 0.05, 0.36), (mx, my, 1.42), m_metal, rotation=(0.0, 0.0, yaw))
        # Screen quad facing -Y (toward chair/room centre)
        import math
        off_x = math.sin(yaw) * 0.028
        off_y = -math.cos(yaw) * 0.028
        add_uv_plane(sname, 0.48, 0.30, (mx + off_x, my + off_y, 1.42), (0.0, 0.0, math.pi + yaw), smat)

    # Keyboard & desk lamp
    c.add_box("keyboard", (0.46, 0.16, 0.03), (dx - 0.05, dy - 0.16, 1.175), m_metal)
    c.add_cylinder("desk_lamp_base", 0.11, 0.09, 0.04, 8, (dx + 0.85, dy + 0.18, 1.18), m_metal)
    c.add_cylinder("desk_lamp_arm", 0.02, 0.02, 0.34, 6, (dx + 0.85, dy + 0.18, 1.35), m_metal)
    c.add_cylinder("desk_lamp_shade", 0.14, 0.06, 0.12, 8, (dx + 0.78, dy + 0.14, 1.50), m_amber, rotation=(0.35, -0.35, 0.0))

    # Analyst chair
    c.add_box("chair_seat", (0.46, 0.44, 0.07), (dx - 0.05, dy - 0.72, 0.82), m_trim)
    c.add_box("chair_back", (0.44, 0.07, 0.50), (dx - 0.05, dy - 0.92, 1.10), m_trim)
    c.add_cylinder("chair_stem", 0.04, 0.04, 0.42, 6, (dx - 0.05, dy - 0.72, 0.60), m_metal)

    # 2. EVIDENCE BOARD on West wall (6 projects)
    c.add_box("evidence_board_frame", (0.08, 2.05, 1.18), (-2.26, -0.35, 1.72), m_board)
    add_uv_plane("board_canvas", 1.90, 1.04, (-2.21, -0.35, 1.72), (0.0, 0.0, -1.5707963), m_board_face)
    # Red pin nodes on board
    for bz in (1.42, 1.98):
        for by in (-0.95, -0.35, 0.25):
            c.add_box(f"board_pin_{by}_{bz}", (0.03, 0.05, 0.05), (-2.19, by, bz), m_red)

    # 3. ARCHIVE SHELF on East wall (7 writeup dossiers)
    sx, sy = 2.06, 0.85
    c.add_box("archive_shelf_body", (0.46, 1.75, 2.05), (sx, sy, 1.41), m_wood)
    for sz in (0.95, 1.48, 2.00):
        c.add_box(f"shelf_plank_{sz}", (0.44, 1.66, 0.04), (sx - 0.02, sy, sz), m_desk)
    # 7 dossier folders distributed on shelves
    folder_spots = [
        (sy - 0.52, 2.20), (sy, 2.20), (sy + 0.52, 2.20),
        (sy - 0.45, 1.68), (sy + 0.35, 1.68),
        (sy - 0.40, 1.15), (sy + 0.40, 1.15),
    ]
    for i, (fy, fz) in enumerate(folder_spots):
        c.add_box(f"dossier_folder_{i}", (0.28, 0.34, 0.36), (sx - 0.04, fy, fz), m_folder)
    # Shelf header plate facing -X (into room)
    add_uv_plane("shelf_label", 1.45, 0.22, (sx - 0.24, sy, 2.34), (0.0, 0.0, 1.5707963), m_shelf_face)

    # 4. CREDENTIALS WALL (Framed certificate on North wall right of window)
    cx, cy, cz = 1.18, 1.98, 1.78
    c.add_box("cert_frame", (1.12, 0.06, 0.78), (cx, cy, cz), m_wood)
    add_uv_plane("cert_canvas", 0.96, 0.64, (cx, cy - 0.035, cz), (0.0, 0.0, 3.1415926), m_cert_face)
    c.add_box("cert_seal", (0.10, 0.02, 0.10), (cx + 0.30, cy - 0.04, cz - 0.16), m_amber)

    # 5. EXIT DOOR on South wall (+Z in Three.js -> -Y in Blender)
    c.add_box("exit_door", (0.95, 0.10, 1.85), (1.35, -1.99, 1.31), m_wood)
    c.add_box("exit_door_handle", (0.08, 0.08, 0.04), (1.02, -1.92, 1.24), m_amber)
    c.add_box("exit_door_light", (0.22, 0.08, 0.10), (1.35, -1.96, 2.30), m_lime)

    c.export_glb("office_interior.glb")


if __name__ == "__main__":
    build()
