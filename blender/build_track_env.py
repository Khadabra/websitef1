"""
Hyundai Group Formula 1 Team - Seoul Night Circuit Architectural Assets (Blender 5.3)
Generates:
  1. blender/track_env_master.blend (Editable master scene with 4 named collections)
  2. public/simulator/assets/env/race_control_tower.glb
  3. public/simulator/assets/env/grandstand.glb
  4. public/simulator/assets/env/pit_building.glb
  5. public/simulator/assets/env/marshal_post.glb

Coordinate contract (glTF export_yup=True maps Blender (X, Y, Z) -> Three.js (X, Z, -Y)):
  - Grandstand & MarshalPost front faces point toward Blender -Y => Three.js +Z (lookAt track!).
  - PitBuilding garage fronts face Blender -X => Three.js -X (facing pit straight).
"""

import math
import os
import bpy

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BLEND_OUT = os.path.join(ROOT_DIR, "blender", "track_env_master.blend")
ENV_OUT_DIR = os.path.join(ROOT_DIR, "public", "simulator", "assets", "env")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_col(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def set_smooth(obj):
    if obj.type != "MESH":
        return
    for p in obj.data.polygons:
        p.use_smooth = True


def make_mat(name, color, metallic=0.2, roughness=0.45, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, loc, scale, mat, col, rot=(0.0, 0.0, 0.0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    link_obj(obj, col)
    obj.data.materials.append(mat)
    if bevel > 0.0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
    return obj


def build_race_control_tower(col, mats):
    """Sculpted F1 Race Control Tower (~28m tall) centered at origin ground Z=0."""
    # Stepped chamfered plinth base
    add_box("Tower_Plinth", (0, 0, 1.0), (8.4, 8.4, 2.0), mats["concrete"], col, bevel=0.2)
    # Main tapered architectural concrete core + steel buttresses
    add_box("Tower_CoreShaft", (0, 0, 11.5), (5.2, 5.2, 19.0), mats["concrete"], col, bevel=0.18)

    for idx, (rx, ry, rz) in enumerate([(3.0, 3.0, 0.0), (-3.0, 3.0, 0.0), (3.0, -3.0, 0.0), (-3.0, -3.0, 0.0)]):
        add_box(f"Tower_Rib_{idx}", (rx, ry, 10.5), (0.65, 0.65, 20.5), mats["steel"], col)

    # Vertical glowing Racing Red architectural fin facing track (-X)
    add_box("Tower_RedFin", (-2.85, 0.0, 11.2), (0.35, 1.1, 20.8), mats["red_glow"], col)

    # Cantilevered Glazed VIP Race Control Deck (-X overhang toward track)
    add_box("Tower_DeckFloor", (-1.4, 0, 18.0), (13.2, 11.6, 0.85), mats["blue"], col, bevel=0.15)
    add_box("Tower_DeckNeon", (-1.4, 0, 17.55), (13.4, 11.8, 0.28), mats["red_glow"], col)
    add_box("Tower_GlassPod", (-1.4, 0, 20.2), (12.2, 10.6, 3.6), mats["glass"], col, bevel=0.12)
    # Structural window mullions
    for my in [-3.4, 0.0, 3.4]:
        add_box(f"Tower_MullionY_{my}", (-1.4, my, 20.2), (12.45, 0.25, 3.65), mats["steel"], col)
    for mx in [-5.2, -1.4, 2.4]:
        add_box(f"Tower_MullionX_{mx}", (mx, 0, 20.2), (0.25, 10.85, 3.65), mats["steel"], col)

    # Sculpted Aero Canopy Roof + Communication Spire
    add_box("Tower_Roof", (-1.5, 0, 22.4), (14.0, 12.2, 0.7), mats["alloy"], col, rot=(0.0, math.radians(-2.5), 0.0), bevel=0.18)
    add_box("Tower_RoofCap", (-1.4, 0, 23.1), (8.2, 7.2, 0.8), mats["blue"], col, bevel=0.15)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.22, depth=7.5, location=(-1.4, 0.0, 27.0))
    mast = bpy.context.active_object
    mast.name = "Tower_CommsMast"
    link_obj(mast, col)
    mast.data.materials.append(mats["alloy"])
    set_smooth(mast)

    # Top aviation beacon sphere
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.35, location=(-1.4, 0.0, 30.8))
    beacon = bpy.context.active_object
    beacon.name = "Tower_Beacon"
    link_obj(beacon, col)
    beacon.data.materials.append(mats["red_glow"])


def build_grandstand(col, mats):
    """
    40m Stepped Stadium Grandstand facing Blender -Y (Three.js +Z for lookAt!).
    Base sits at ground Z=0, stepped seating climbs from front Y=-4.8 to back Y=+4.8.
    """
    # Rear concrete concourse wall & structural shear fins
    add_box("Stand_RearWall", (0.0, 4.4, 3.8), (39.6, 1.1, 7.6), mats["concrete"], col, bevel=0.1)
    for sx in [-19.6, -10.0, 0.0, 10.0, 19.6]:
        add_box(f"Stand_TrussPillar_{sx}", (sx, 4.2, 4.8), (0.7, 1.8, 9.6), mats["steel"], col, bevel=0.06)
        # Overhead cantilever truss arm arching out toward track (-Y)
        add_box(
            f"Stand_CanopyBeam_{sx}",
            (sx, -0.4, 9.3),
            (0.45, 11.4, 0.55),
            mats["alloy"],
            col,
            rot=(math.radians(5.0), 0.0, 0.0),
        )

    # Side retaining wing walls angled cleanly
    for side, s in [("Left", -1.0), ("Right", 1.0)]:
        add_box(
            f"Stand_SideWing_{side}",
            (s * 19.8, 0.0, 3.4),
            (0.65, 9.8, 6.8),
            mats["blue"],
            col,
            bevel=0.12,
        )

    # 8 Stepped Seating Tiers facing -Y (front row lower, back row higher)
    tiers = 8
    for t in range(tiers):
        frac = t / (tiers - 1)
        y_pos = -4.2 + frac * 7.8
        z_pos = 0.55 + frac * 5.2
        add_box(f"Stand_Step_{t}", (0.0, y_pos, z_pos), (39.0, 1.15, 0.65), mats["concrete"], col)
        # Alternated Hyundai Blue / Ice White / Red fan-seat strips with warm subtle stadium glow
        seat_mat = mats["red_seat"] if t % 3 == 1 else mats["blue_seat"]
        add_box(f"Stand_Seats_{t}", (0.0, y_pos - 0.15, z_pos + 0.42), (38.4, 0.72, 0.32), seat_mat, col)

    # Swept Stadium Canopy Roof + Hyundai Blue Fascia Wing + Front Floodlit Soffit Strip
    add_box(
        "Stand_RoofDeck",
        (0.0, -0.6, 9.65),
        (41.2, 12.2, 0.38),
        mats["alloy"],
        col,
        rot=(math.radians(5.0), 0.0, 0.0),
        bevel=0.1,
    )
    add_box("Stand_FasciaBlue", (0.0, -6.5, 9.15), (41.4, 0.45, 0.78), mats["blue"], col, bevel=0.06)
    add_box("Stand_FasciaLight", (0.0, -6.55, 8.68), (41.0, 0.28, 0.22), mats["white_glow"], col)
    add_box("Stand_FasciaRed", (0.0, -6.58, 9.52), (41.0, 0.25, 0.16), mats["red_glow"], col)


def build_pit_building(col, mats):
    """
    Modern F1 Pit-Lane Team Garage & Paddock Hospitality Module (22m wide along Blender Y).
    Garage doors face Blender -X (toward main straight).
    """
    # Main ground-floor garage hall (11m deep x 22m wide x 4.6m tall)
    add_box("Pit_MainStructure", (1.2, 0.0, 2.3), (10.5, 22.0, 4.6), mats["concrete"], col, bevel=0.12)

    # 3 Recessed Glazed Team Garage Bays facing -X
    for idx, py in enumerate([-6.8, 0.0, 6.8]):
        add_box(f"Pit_BayGlass_{idx}", (-4.0, py, 1.8), (0.35, 5.4, 3.2), mats["glass"], col)
        add_box(f"Pit_BayHeaderLight_{idx}", (-4.2, py, 3.65), (0.28, 5.6, 0.24), mats["white_glow"], col)
        add_box(f"Pit_BayPillar_{idx}", (-4.1, py - 3.2, 2.3), (0.48, 0.55, 4.6), mats["steel"], col)

    # Upper VIP Hospitality Mezzanine + Hyundai Blue Overhang Blade
    add_box("Pit_UpperGlass", (0.6, 0.0, 5.8), (9.6, 20.4, 2.2), mats["glass"], col, bevel=0.08)
    add_box("Pit_CanopySlab", (-0.5, 0.0, 4.65), (12.8, 22.8, 0.42), mats["blue"], col, bevel=0.1)
    add_box("Pit_CanopyRedEdge", (-6.85, 0.0, 4.65), (0.26, 22.8, 0.28), mats["red_glow"], col)
    add_box("Pit_RoofDeck", (0.6, 0.0, 7.1), (10.8, 21.4, 0.45), mats["alloy"], col, bevel=0.1)


def build_marshal_post(col, mats):
    """Compact Trackside Marshal & Safety Cabin facing -Y (Three.js +Z)."""
    add_box("Marshal_Base", (0.0, 0.0, 1.25), (2.8, 2.3, 2.5), mats["concrete"], col, bevel=0.08)
    add_box("Marshal_GlassSlit", (0.0, -1.16, 1.75), (2.1, 0.16, 0.72), mats["glass"], col)
    add_box("Marshal_RoofCanopy", (0.0, -0.25, 2.65), (3.25, 2.95, 0.26), mats["red"], col, bevel=0.06)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.045, depth=1.6, location=(1.1, 0.7, 3.45))
    pole = bpy.context.active_object
    pole.name = "Marshal_BeaconPole"
    link_obj(pole, col)
    pole.data.materials.append(mats["alloy"])


def export_collection_glb(col, out_path):
    """Selects strictly one collection and exports it as standalone GLB."""
    bpy.ops.object.select_all(action="DESELECT")
    for obj in col.objects:
        obj.select_set(True)

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        use_selection=True,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )


def main():
    clear_scene()

    mats = {
        "concrete": make_mat("Arch_Concrete", (0.065, 0.075, 0.095), metallic=0.12, roughness=0.82),
        "steel": make_mat("Arch_Steel", (0.12, 0.14, 0.17), metallic=0.78, roughness=0.38),
        "alloy": make_mat("Arch_Alloy", (0.45, 0.48, 0.54), metallic=0.85, roughness=0.26),
        "blue": make_mat("Hyundai_Blue", (0.018, 0.068, 0.195), metallic=0.45, roughness=0.32),
        "red": make_mat("Hyundai_Red", (0.86, 0.11, 0.055), metallic=0.25, roughness=0.32),
        "glass": make_mat("Arch_Glass", (0.03, 0.09, 0.18), metallic=0.35, roughness=0.08, emission=(0.04, 0.14, 0.28), emission_strength=0.65),
        "red_glow": make_mat("Emissive_Red", (0.86, 0.11, 0.055), metallic=0.1, roughness=0.3, emission=(0.91, 0.23, 0.14), emission_strength=1.8),
        "white_glow": make_mat("Emissive_WarmWhite", (0.96, 0.94, 0.88), metallic=0.0, roughness=0.25, emission=(1.0, 0.94, 0.80), emission_strength=1.4),
        "blue_seat": make_mat("Stand_BlueSeats", (0.04, 0.12, 0.28), metallic=0.1, roughness=0.65, emission=(0.06, 0.14, 0.30), emission_strength=0.22),
        "red_seat": make_mat("Stand_RedSeats", (0.42, 0.08, 0.06), metallic=0.1, roughness=0.65, emission=(0.75, 0.18, 0.10), emission_strength=0.35),
    }

    col_tower = make_col("RaceControlTower")
    col_stand = make_col("Grandstand")
    col_pit = make_col("PitBuilding")
    col_marshal = make_col("MarshalPost")

    build_race_control_tower(col_tower, mats)
    build_grandstand(col_stand, mats)
    build_pit_building(col_pit, mats)
    build_marshal_post(col_marshal, mats)

    os.makedirs(os.path.dirname(BLEND_OUT), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

    os.makedirs(ENV_OUT_DIR, exist_ok=True)
    exports = [
        (col_tower, os.path.join(ENV_OUT_DIR, "race_control_tower.glb")),
        (col_stand, os.path.join(ENV_OUT_DIR, "grandstand.glb")),
        (col_pit, os.path.join(ENV_OUT_DIR, "pit_building.glb")),
        (col_marshal, os.path.join(ENV_OUT_DIR, "marshal_post.glb")),
    ]
    for col, path in exports:
        export_collection_glb(col, path)
        kb = os.path.getsize(path) / 1024.0
        print(f"ENV_GLB_OK | {os.path.basename(path)} | {kb:.1f} KB")


if __name__ == "__main__":
    main()
