"""Build single prototype meshes for instancing in Three.js (palm, grass tuft, lamp post, fence post) -> props.glb."""

import math
import os
import sys
import bpy
import bmesh

sys.path.insert(0, os.path.dirname(__file__))
import nw_common as c


def build_palm(trunk_mat, frond_mat):
    # Curved segmented trunk joined into one object 'palm_trunk'
    mesh_t = bpy.data.meshes.new("palm_trunk_mesh")
    bm_t = bmesh.new()
    segs = 6
    prev_ring = None
    for s in range(segs + 1):
        t = s / segs
        z = t * 4.4
        cx = math.sin(t * 1.1) * 0.45
        r = 0.22 * (1.0 - 0.55 * t)
        ring = []
        for k in range(6):
            ang = 2.0 * math.pi * (k / 6.0)
            ring.append(bm_t.verts.new((cx + math.cos(ang) * r, math.sin(ang) * r, z)))
        if prev_ring is not None:
            for k in range(6):
                nk = (k + 1) % 6
                bm_t.faces.new((prev_ring[k], prev_ring[nk], ring[nk], ring[k]))
        prev_ring = ring
    bm_t.faces.new(prev_ring)
    bm_t.to_mesh(mesh_t)
    bm_t.free()
    trunk = bpy.data.objects.new("palm_trunk", mesh_t)
    trunk.data.materials.append(trunk_mat)
    c.set_flat_shading(trunk)
    c.link_obj(trunk)

    # Crown of 7 drooping low-poly fronds joined into one object 'palm_fronds'
    mesh_f = bpy.data.meshes.new("palm_fronds_mesh")
    bm_f = bmesh.new()
    crown_x = math.sin(1.1) * 0.45
    crown_z = 4.4
    num_fronds = 7
    for i in range(num_fronds):
        yaw = 2.0 * math.pi * (i / num_fronds)
        dx = math.cos(yaw)
        dy = math.sin(yaw)
        px = -dy * 0.28
        py = dx * 0.28
        v0 = bm_f.verts.new((crown_x, 0.0, crown_z))
        v1 = bm_f.verts.new((crown_x + dx * 0.85 + px, dy * 0.85 + py, crown_z + 0.38))
        v2 = bm_f.verts.new((crown_x + dx * 0.85 - px, dy * 0.85 - py, crown_z + 0.38))
        v3 = bm_f.verts.new((crown_x + dx * 1.95 + px * 0.65, dy * 1.95 + py * 0.65, crown_z - 0.08))
        v4 = bm_f.verts.new((crown_x + dx * 1.95 - px * 0.65, dy * 1.95 - py * 0.65, crown_z - 0.08))
        v5 = bm_f.verts.new((crown_x + dx * 2.55, dy * 2.55, crown_z - 0.65))
        bm_f.faces.new((v0, v1, v2))
        bm_f.faces.new((v1, v3, v4, v2))
        bm_f.faces.new((v3, v5, v4))
    bmesh.ops.solidify(bm_f, geom=list(bm_f.faces), thickness=0.04)
    bm_f.to_mesh(mesh_f)
    bm_f.free()
    fronds = bpy.data.objects.new("palm_fronds", mesh_f)
    fronds.data.materials.append(frond_mat)
    c.set_flat_shading(fronds)
    c.link_obj(fronds)


def build_grass_tuft(grass_mat):
    mesh = bpy.data.meshes.new("grass_tuft_mesh")
    bm = bmesh.new()
    for i in range(4):
        yaw = 2.0 * math.pi * (i / 4.0) + 0.3
        dx = math.cos(yaw)
        dy = math.sin(yaw)
        px = -dy * 0.05
        py = dx * 0.05
        v0 = bm.verts.new((px, py, 0.0))
        v1 = bm.verts.new((-px, -py, 0.0))
        v2 = bm.verts.new((dx * 0.18, dy * 0.18, 0.42 + (i % 2) * 0.08))
        bm.faces.new((v0, v1, v2))
    bm.to_mesh(mesh)
    bm.free()
    tuft = bpy.data.objects.new("grass_tuft", mesh)
    tuft.data.materials.append(grass_mat)
    c.set_flat_shading(tuft)
    c.link_obj(tuft)


def build_lamp_post(post_mat, bulb_mat):
    # Bollard body centered at origin
    c.add_cylinder("lamp_post_body", 0.14, 0.11, 1.05, 6, (0.0, 0.0, 0.525), post_mat)
    c.add_box("lamp_post_cap", (0.28, 0.28, 0.08), (0.0, 0.0, 1.32), post_mat)
    c.add_box("lamp_post_bulb", (0.18, 0.18, 0.22), (0.0, 0.0, 1.16), bulb_mat)


def build_fence_post(wood_mat):
    c.add_cylinder("fence_post", 0.07, 0.06, 0.85, 6, (0.0, 0.0, 0.425), wood_mat)


def build():
    c.reset_scene()

    m_palm_trunk = c.make_clay_material("prop_palm_trunk", "#4b382a", roughness=0.92)
    m_palm_frond = c.make_clay_material("prop_palm_frond", "#274e3d", roughness=0.86)
    m_grass = c.make_clay_material("prop_grass", "#2e5c45", roughness=0.88)
    m_post = c.make_clay_material("prop_lamp_post", "#2f4247", roughness=0.82)
    m_bulb = c.make_clay_material("prop_lamp_bulb", "#f5ac49", roughness=0.25, emission_hex="#f5ac49", emission_strength=3.0)
    m_fence = c.make_clay_material("prop_fence_wood", "#473124", roughness=0.88)

    build_palm(m_palm_trunk, m_palm_frond)
    build_grass_tuft(m_grass)
    build_lamp_post(m_post, m_bulb)
    build_fence_post(m_fence)

    c.export_glb("props.glb")


if __name__ == "__main__":
    build()
