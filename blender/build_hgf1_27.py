"""
Hyundai Group Formula 1 Team - HGF1-27 Procedural Blender 5.3 Generator (V2 Polished)
Generates:
  1. blender/hgf1_27_master.blend  (Clean editable scene with collections & modifiers)
  2. public/simulator/assets/hgf1_27.glb (Optimized runtime glTF binary aligned to car.js rig)

Coordinate contract (glTF export_yup=True maps Blender (X, Y, Z) -> Three.js (X, Z, -Y)):
  - Blender +Y = Three.js -Z (Car Front Nose)
  - Blender +X = Three.js +X (Car Right)
  - Blender +Z = Three.js +Y (Up, Ground Z = 0)
"""

import math
import os
import bpy
import bmesh

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BLEND_OUT = os.path.join(ROOT_DIR, "blender", "hgf1_27_master.blend")
GLB_OUT = os.path.join(ROOT_DIR, "public", "simulator", "assets", "hgf1_27.glb")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def ensure_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def set_smooth(obj):
    if obj.type != "MESH":
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def make_material(name, base_color, metallic=0.2, roughness=0.35, coat=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
            bsdf.inputs["Coat Roughness"].default_value = 0.14
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def create_loft_mesh(name, stations, mat, col, closed_front=True, closed_back=True, subdiv=1):
    bm = bmesh.new()
    rings = []
    for pts in stations:
        ring = [bm.verts.new(p) for p in pts]
        rings.append(ring)

    n_pts = len(stations[0])
    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(n_pts):
            jn = (j + 1) % n_pts
            try:
                bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            except ValueError:
                pass

    if closed_front and len(rings[0]) >= 3:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass
    if closed_back and len(rings[-1]) >= 3:
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, col)
    obj.data.materials.append(mat)
    set_smooth(obj)

    if subdiv > 0:
        mod = obj.modifiers.new("Subsurf", "SUBSURF")
        mod.levels = subdiv
        mod.render_levels = subdiv
    return obj


def build_monocoque(col, mats):
    """Sculpted F1 nosecone, survival cell monocoque, coke-bottle engine cover, and dorsal fin."""
    specs = [
        (2.60, 0.068, 0.145, 0.210, 0.015),  # Nose tip
        (2.28, 0.115, 0.138, 0.252, 0.024),  # Mid nose
        (1.80, 0.170, 0.132, 0.345, 0.038),  # Front bulkhead
        (1.22, 0.238, 0.128, 0.455, 0.052),  # Driver footbox
        (0.68, 0.272, 0.128, 0.545, 0.045),  # Cockpit front shroud
        (0.15, 0.278, 0.128, 0.555, 0.032),  # Cockpit sides
        (-0.24, 0.258, 0.135, 0.875, 0.088), # Airbox hoop crest
        (-0.60, 0.228, 0.145, 0.815, 0.085), # Engine cover spine
        (-1.12, 0.172, 0.160, 0.625, 0.065), # Coke-bottle pinch
        (-1.55, 0.122, 0.185, 0.450, 0.048), # Rear taper
        (-1.84, 0.090, 0.235, 0.370, 0.032), # Exhaust collar
    ]

    stations = []
    for y, hw, zb, zt, rnd in specs:
        zm = zb + (zt - zb) * 0.46
        if -0.18 <= y <= 0.55:
            z_center_top = zb + 0.22
            ring = [
                (-hw * 0.72, y, zb),
                (hw * 0.72, y, zb),
                (hw, y, zb + 0.05),
                (hw * 0.96, y, zt - rnd),
                (hw * 0.64, y, zt),
                (hw * 0.55, y, z_center_top),
                (0.0, y, z_center_top - 0.02),
                (-hw * 0.55, y, z_center_top),
                (-hw * 0.64, y, zt),
                (-hw * 0.96, y, zt - rnd),
                (-hw, y, zb + 0.05),
            ]
        else:
            ring = [
                (-hw * 0.74, y, zb),
                (hw * 0.74, y, zb),
                (hw, y, zb + 0.055),
                (hw * 0.96, y, zm),
                (hw * 0.76, y, zt - rnd),
                (hw * 0.34, y, zt),
                (0.0, y, zt + rnd * 0.25),
                (-hw * 0.34, y, zt),
                (-hw * 0.76, y, zt - rnd),
                (-hw * 0.96, y, zm),
                (-hw, y, zb + 0.055),
            ]
        stations.append(ring)

    mono = create_loft_mesh("Body_Monocoque", stations, mats["primary"], col, subdiv=1)

    # Recessed carbon airbox intake scoop at (-0.24, Z=0.79)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=18, radius=0.088, depth=0.14,
        location=(0.0, -0.14, 0.765),
        rotation=(math.radians(82.0), 0.0, 0.0),
    )
    air_in = bpy.context.active_object
    air_in.name = "Carbon_AirboxIntake"
    air_in.scale = (1.15, 0.85, 1.0)
    link_obj(air_in, col)
    air_in.data.materials.append(mats["carbon"])

    # Tapered Dorsal Shark Fin + Flush Red Crest Strip
    bm = bmesh.new()
    fin_pts = [
        (-0.013, -0.34, 0.845),
        (0.013, -0.34, 0.845),
        (0.011, -1.36, 0.785),
        (-0.011, -1.36, 0.785),
        (-0.015, -1.42, 0.440),
        (0.015, -1.42, 0.440),
        (0.015, -0.34, 0.620),
        (-0.015, -0.34, 0.620),
    ]
    verts = [bm.verts.new(p) for p in fin_pts]
    bm.faces.new((verts[0], verts[1], verts[2], verts[3]))
    bm.faces.new((verts[3], verts[2], verts[5], verts[4]))
    bm.faces.new((verts[4], verts[5], verts[6], verts[7]))
    bm.faces.new((verts[7], verts[6], verts[1], verts[0]))
    bm.faces.new((verts[0], verts[3], verts[4], verts[7]))
    bm.faces.new((verts[1], verts[6], verts[5], verts[2]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Aero_SharkFin")
    bm.to_mesh(mesh)
    bm.free()
    fin = bpy.data.objects.new("Aero_SharkFin", mesh)
    link_obj(fin, col)
    fin.data.materials.append(mats["primary"])
    bev = fin.modifiers.new("Bevel", "BEVEL")
    bev.width = 0.006
    bev.segments = 2

    # Flush red spine blade aligned right along shark fin slope
    fin_spine_pts = [
        (0.0, -0.34, 0.845),
        (0.0, -0.85, 0.818),
        (0.0, -1.35, 0.788),
    ]
    create_curve_tube("Accent_FinSpine", fin_spine_pts, 0.014, mats["accent"], col, bevel_res=4)

    # Flush tapered red nose tip fairing (lofted cleanly to nose silhouette)
    nose_specs = [
        (2.615, 0.056, 0.150, 0.205, 0.012),
        (2.38,  0.095, 0.142, 0.236, 0.020),
    ]
    nose_stations = []
    for y, hw, zb, zt, rnd in nose_specs:
        zm = zb + (zt - zb) * 0.48
        nose_stations.append([
            (-hw * 0.74, y, zb),
            (hw * 0.74, y, zb),
            (hw, y, zb + 0.03),
            (hw * 0.84, y, zm),
            (hw * 0.40, y, zt),
            (0.0, y, zt + rnd * 0.25),
            (-hw * 0.40, y, zt),
            (-hw * 0.84, y, zm),
            (-hw, y, zb + 0.03),
        ])
    create_loft_mesh("Accent_NoseCap", nose_stations, mats["accent"], col, subdiv=1)

    return mono


def build_sidepods(col, mats):
    """Sculpted aerodynamic downwash sidepods with contoured curved Racing Red aero stripes."""
    pod_specs = [
        (0.54, 0.17, 0.66, 0.24, 0.44),
        (0.32, 0.17, 0.71, 0.19, 0.48),
        (-0.12, 0.16, 0.69, 0.16, 0.46),
        (-0.62, 0.14, 0.59, 0.14, 0.37),
        (-1.12, 0.12, 0.42, 0.14, 0.28),
        (-1.44, 0.09, 0.26, 0.15, 0.21),
    ]

    for side_name, s in [("Right", 1.0), ("Left", -1.0)]:
        stations = []
        stripe_pts = []
        for y, ix, ox, zb, zt in pod_specs:
            ring = [
                (s * (ix + 0.04), y, zb),
                (s * (ox * 0.72), y, zb - 0.02),
                (s * ox, y, zb + (zt - zb) * 0.42),
                (s * (ox * 0.94), y, zt - 0.03),
                (s * (ix + (ox - ix) * 0.48), y, zt),
                (s * ix, y, zt - 0.02),
                (s * ix, y, zb + 0.03),
            ]
            if s < 0:
                ring = list(reversed(ring))
            stations.append(ring)
            # Follow the sculpted outer shoulder contour cleanly!
            stripe_pts.append((s * (ox * 0.95), y, zt - 0.04))

        create_loft_mesh(f"Body_Sidepod_{side_name}", stations, mats["primary"], col, subdiv=1)

        # Curved Racing Red shoulder accent ribbon hugging exact sidepod geometry
        create_curve_tube(f"Accent_SidepodStripe_{side_name}", stripe_pts, 0.015, mats["accent"], col, bevel_res=4)

        # Recessed carbon radiator duct + curved forward lip brow
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 0.46, 0.535, 0.345))
        inlet = bpy.context.active_object
        inlet.name = f"Carbon_RadiatorInlet_{side_name}"
        inlet.scale = (0.31, 0.05, 0.13)
        link_obj(inlet, col)
        inlet.data.materials.append(mats["carbon"])

        lip_pts = [
            (s * 0.28, 0.55, 0.435),
            (s * 0.46, 0.56, 0.445),
            (s * 0.65, 0.54, 0.425),
        ]
        create_curve_tube(f"Accent_InletLip_{side_name}", lip_pts, 0.014, mats["accent"], col, bevel_res=4)


def build_wings_and_floor(col, mats):
    """Venturi carbon floor, swept gullwing multi-element front wing, swan-neck rear wing, diffuser & exhaust."""
    floor_specs = [
        (0.90, 0.55, 0.055, 0.090),
        (0.42, 0.83, 0.055, 0.090),
        (-0.55, 0.84, 0.055, 0.090),
        (-1.45, 0.75, 0.060, 0.094),
        (-1.88, 0.56, 0.110, 0.142),
    ]
    floor_stations = [
        [(-hw, y, zb), (hw, y, zb), (hw, y, zt), (-hw, y, zt)]
        for y, hw, zb, zt in floor_specs
    ]
    create_loft_mesh("Floor_Venturi", floor_stations, mats["carbon"], col, subdiv=0)

    # Rear Diffuser Strakes
    for idx, x in enumerate([-0.38, -0.14, 0.14, 0.38]):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, -1.82, 0.13))
        strake = bpy.context.active_object
        strake.name = f"Floor_DiffuserStrake_{idx}"
        strake.scale = (0.020, 0.40, 0.135)
        strake.rotation_euler = (math.radians(14.0), 0.0, 0.0)
        link_obj(strake, col)
        strake.data.materials.append(mats["carbon"])

    # 3-element swept gullwing Front Wing
    wing_elements = [
        ("FrontWing_Main", 2.58, 0.092, 0.25, 2.02, 2.0, mats["carbon"]),
        ("FrontWing_Flap1", 2.42, 0.140, 0.18, 1.96, 12.0, mats["carbon"]),
        ("FrontWing_FlapTop", 2.27, 0.184, 0.125, 1.88, 22.0, mats["wing_accent"]),
    ]
    for w_name, y0, z0, chord, span, aoa_deg, w_mat in wing_elements:
        stations = []
        steps = 9
        for i in range(steps):
            t = (i / (steps - 1)) * 2.0 - 1.0
            x = t * (span * 0.5)
            sweep = abs(t) * 0.16
            gull = math.cos(t * math.pi * 0.5) * 0.015
            yc = y0 - sweep
            zc = z0 - gull
            tilt = math.radians(aoa_deg)
            c2 = chord * 0.5 * (1.0 - 0.18 * abs(t))
            thick = 0.013
            stations.append([
                (x, yc + c2 * math.cos(tilt), zc - c2 * math.sin(tilt)),
                (x, yc, zc - thick),
                (x, yc - c2 * math.cos(tilt), zc + c2 * math.sin(tilt)),
                (x, yc, zc + thick),
            ])
        create_loft_mesh(w_name, stations, w_mat, col, subdiv=0)

    for side_name, s in [("Right", 1.0), ("Left", -1.0)]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 1.01, 2.40, 0.185))
        ep = bpy.context.active_object
        ep.name = f"FrontWing_Endplate_{side_name}"
        ep.scale = (0.032, 0.56, 0.24)
        ep.rotation_euler = (0.0, s * math.radians(6.0), 0.0)
        link_obj(ep, col)
        ep.data.materials.append(mats["carbon"])
        b_ep = ep.modifiers.new("Bevel", "BEVEL")
        b_ep.width = 0.010
        b_ep.segments = 2

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 1.032, 2.38, 0.225))
        dp = bpy.context.active_object
        dp.name = f"FrontWing_Diveplane_{side_name}"
        dp.scale = (0.055, 0.32, 0.020)
        dp.rotation_euler = (math.radians(8.0), 0.0, s * math.radians(6.0))
        link_obj(dp, col)
        dp.data.materials.append(mats["wing_accent"])

    # Rear Wing Swan-Neck Pylons, Curved Mainplane, DRS Flap & Sculpted Endplates
    for side_name, s in [("Right", 1.0), ("Left", -1.0)]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 0.125, -1.78, 0.64))
        pylon = bpy.context.active_object
        pylon.name = f"RearWing_Pylon_{side_name}"
        pylon.scale = (0.024, 0.17, 0.48)
        pylon.rotation_euler = (math.radians(-12.0), 0.0, 0.0)
        link_obj(pylon, col)
        pylon.data.materials.append(mats["carbon"])

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 0.61, -1.87, 0.77))
        rw_ep = bpy.context.active_object
        rw_ep.name = f"RearWing_Endplate_{side_name}"
        rw_ep.scale = (0.030, 0.48, 0.55)
        link_obj(rw_ep, col)
        rw_ep.data.materials.append(mats["carbon"])
        b_rw = rw_ep.modifiers.new("Bevel", "BEVEL")
        b_rw.width = 0.012
        b_rw.segments = 3

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 0.615, -1.87, 0.94))
        rw_trim = bpy.context.active_object
        rw_trim.name = f"RearWing_EndplateAccent_{side_name}"
        rw_trim.scale = (0.034, 0.42, 0.062)
        link_obj(rw_trim, col)
        rw_trim.data.materials.append(mats["wing_accent"])

    rw_specs = [
        ("RearWing_Mainplane", -1.84, 0.85, 0.27, 1.22, 6.0, mats["carbon"]),
        ("RearWing_DRS", -1.94, 0.955, 0.175, 1.20, 22.0, mats["carbon"]),
        ("RearWing_GurneyLip", -2.015, 0.995, 0.042, 1.18, 30.0, mats["wing_accent"]),
    ]
    for r_name, y0, z0, chord, span, aoa_deg, r_mat in rw_specs:
        stations = []
        for i in range(7):
            t = (i / 6.0) * 2.0 - 1.0
            x = t * (span * 0.5)
            spoon = abs(t) * 0.024
            yc = y0
            zc = z0 + spoon
            tilt = math.radians(aoa_deg)
            c2 = chord * 0.5
            stations.append([
                (x, yc + c2 * math.cos(tilt), zc - c2 * math.sin(tilt)),
                (x, yc, zc - 0.015),
                (x, yc - c2 * math.cos(tilt), zc + c2 * math.sin(tilt)),
                (x, yc, zc + 0.015),
            ])
        create_loft_mesh(r_name, stations, r_mat, col, subdiv=0)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=0.058, depth=0.34,
        location=(0.0, -1.88, 0.315),
        rotation=(math.radians(90.0), 0.0, 0.0),
    )
    exhaust = bpy.context.active_object
    exhaust.name = "Exhaust_Tailpipe"
    link_obj(exhaust, col)
    exhaust.data.materials.append(mats["titanium"])
    set_smooth(exhaust)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -2.01, 0.24))
    rain_light = bpy.context.active_object
    rain_light.name = "RainLight"
    rain_light.scale = (0.09, 0.055, 0.14)
    link_obj(rain_light, col)
    rain_light.data.materials.append(mats["rain_light"])


def create_curve_tube(name, points, radius, mat, col, bevel_res=6):
    curve_data = bpy.data.curves.new(name + "_curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = bevel_res
    spline = curve_data.splines.new("NURBS")
    spline.points.add(len(points) - 1)
    for i, p in enumerate(points):
        spline.points[i].co = (p[0], p[1], p[2], 1.0)
    spline.use_endpoint_u = True
    curve_obj = bpy.data.objects.new(name, curve_data)
    link_obj(curve_obj, col)
    bpy.context.view_layer.objects.active = curve_obj
    curve_obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    curve_obj.data.materials.append(mat)
    set_smooth(curve_obj)
    return curve_obj


def build_cockpit_and_halo(col, mats):
    """Continuous Halo rooted cleanly into chassis shoulders, recessed F1 steering wheel, & driver helmet."""
    halo_pts = [
        (-0.24, -0.16, 0.50),
        (-0.275, 0.12, 0.70),
        (-0.17, 0.38, 0.745),
        (0.0, 0.47, 0.755),
        (0.17, 0.38, 0.745),
        (0.275, 0.12, 0.70),
        (0.24, -0.16, 0.50),
    ]
    create_curve_tube("Cockpit_HaloHoop", halo_pts, 0.027, mats["carbon"], col)

    halo_pylon_pts = [
        (0.0, 0.465, 0.750),
        (0.0, 0.555, 0.655),
        (0.0, 0.650, 0.505),
    ]
    create_curve_tube("Cockpit_HaloPylon", halo_pylon_pts, 0.022, mats["carbon"], col)

    # Compact aerodynamic wing mirrors mounted cleanly to cockpit rim
    for side_name, s in [("Right", 1.0), ("Left", -1.0)]:
        mirror_stalk_pts = [
            (s * 0.25, 0.36, 0.53),
            (s * 0.39, 0.34, 0.565),
        ]
        create_curve_tube(f"Mirror_Stalk_{side_name}", mirror_stalk_pts, 0.011, mats["carbon"], col, bevel_res=3)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(s * 0.42, 0.34, 0.57))
        mirror = bpy.context.active_object
        mirror.name = f"Mirror_Housing_{side_name}"
        mirror.scale = (0.105, 0.055, 0.042)
        mirror.rotation_euler = (0.0, 0.0, s * math.radians(-12.0))
        link_obj(mirror, col)
        mirror.data.materials.append(mats["accent"])
        b_m = mirror.modifiers.new("Bevel", "BEVEL")
        b_m.width = 0.014
        b_m.segments = 3

    # SteeringWheel recessed properly inside cockpit tub behind shroud
    steer_empty = bpy.data.objects.new("SteeringWheel", None)
    steer_empty.empty_display_size = 0.1
    steer_empty.location = (0.0, 0.34, 0.475)
    steer_empty.rotation_euler = (math.radians(18.0), 0.0, 0.0)
    link_obj(steer_empty, col)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.0))
    sw_plate = bpy.context.active_object
    sw_plate.name = "Steering_Plate"
    sw_plate.scale = (0.23, 0.026, 0.125)
    link_obj(sw_plate, col)
    sw_plate.parent = steer_empty
    sw_plate.data.materials.append(mats["carbon"])
    b_sw = sw_plate.modifiers.new("Bevel", "BEVEL")
    b_sw.width = 0.010
    b_sw.segments = 2

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.014, 0.008))
    sw_screen = bpy.context.active_object
    sw_screen.name = "Steering_OLED"
    sw_screen.scale = (0.105, 0.006, 0.048)
    link_obj(sw_screen, col)
    sw_screen.parent = steer_empty
    sw_screen.data.materials.append(mats["screen_glow"])

    for s_name, sx in [("L", -0.108), ("R", 0.108)]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, 0.0))
        grip = bpy.context.active_object
        grip.name = f"Steering_Grip_{s_name}"
        grip.scale = (0.038, 0.038, 0.115)
        link_obj(grip, col)
        grip.parent = steer_empty
        grip.data.materials.append(mats["accent"])
        b_g = grip.modifiers.new("Bevel", "BEVEL")
        b_g.width = 0.010
        b_g.segments = 2

    # Driver Helmet Group (Hidden automatically in Cockpit Camera)
    helmet_empty = bpy.data.objects.new("HelmetGroup", None)
    helmet_empty.empty_display_size = 0.15
    helmet_empty.location = (0.0, -0.06, 0.61)
    link_obj(helmet_empty, col)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.132, location=(0.0, 0.0, 0.0))
    helmet = bpy.context.active_object
    helmet.name = "Driver_HelmetShell"
    helmet.scale = (0.96, 1.12, 1.02)
    link_obj(helmet, col)
    helmet.parent = helmet_empty
    helmet.data.materials.append(mats["helmet_white"])
    set_smooth(helmet)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.015, 0.098))
    h_crest = bpy.context.active_object
    h_crest.name = "Driver_HelmetStripe"
    h_crest.scale = (0.048, 0.19, 0.045)
    link_obj(h_crest, col)
    h_crest.parent = helmet_empty
    h_crest.data.materials.append(mats["accent"])
    b_hc = h_crest.modifiers.new("Bevel", "BEVEL")
    b_hc.width = 0.012
    b_hc.segments = 2

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.092, 0.012))
    visor = bpy.context.active_object
    visor.name = "Driver_HelmetVisor"
    visor.scale = (0.195, 0.10, 0.068)
    link_obj(visor, col)
    visor.parent = helmet_empty
    visor.data.materials.append(mats["visor"])
    b_v = visor.modifiers.new("Bevel", "BEVEL")
    b_v.width = 0.018
    b_v.segments = 3


def create_revolved_tire_with_hollow_rim(name, radius, width, tire_mat, sidewall_mat, col):
    """
    Revolved 18-inch F1 tire cross-section with OPEN inner rim pocket and open hollow sidewall stripe rings,
    so the 10-spoke magnesium rim, carbon brake disc rotor, and red caliper are clearly visible inside.
    """
    bm = bmesh.new()
    hw = width * 0.5
    r_rim = radius * 0.59
    prof_pts = [
        (hw * 0.88, 0.0, r_rim),
        (hw, 0.0, r_rim + (radius - r_rim) * 0.45),
        (hw * 0.96, 0.0, radius * 0.955),
        (hw * 0.78, 0.0, radius),
        (-hw * 0.78, 0.0, radius),
        (-hw * 0.96, 0.0, radius * 0.955),
        (-hw, 0.0, r_rim + (radius - r_rim) * 0.45),
        (-hw * 0.88, 0.0, r_rim),
    ]
    verts = [bm.verts.new(p) for p in prof_pts]
    edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]

    bmesh.ops.spin(
        bm,
        geom=verts + edges,
        cent=(0.0, 0.0, 0.0),
        axis=(1.0, 0.0, 0.0),
        angle=math.pi * 2.0,
        steps=36,
        use_merge=True,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    tire_obj = bpy.data.objects.new(name, mesh)
    link_obj(tire_obj, col)
    tire_obj.data.materials.append(tire_mat)
    set_smooth(tire_obj)

    # Hollow compound sidewall ring (torus ring around r * 0.78) instead of solid blocking cylinder!
    for s_tag, sx in [("Out", hw * 0.965), ("In", -hw * 0.965)]:
        bpy.ops.mesh.primitive_torus_add(
            major_segments=36,
            minor_segments=8,
            major_radius=radius * 0.79,
            minor_radius=0.011,
            location=(sx, 0.0, 0.0),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        ring_torus = bpy.context.active_object
        ring_torus.name = f"{name}_CompoundRing_{s_tag}"
        ring_torus.scale = (1.0, 1.0, 0.35)
        link_obj(ring_torus, col)
        ring_torus.parent = tire_obj
        ring_torus.data.materials.append(sidewall_mat)
        set_smooth(ring_torus)

    return tire_obj


def build_suspension_and_wheels(col, mats):
    wheel_specs = [
        ("FL", -0.90, 1.66, 0.33, 0.32, True),
        ("FR", 0.90, 1.66, 0.33, 0.32, True),
        ("RL", -0.92, -1.48, 0.355, 0.42, False),
        ("RR", 0.92, -1.48, 0.355, 0.42, False),
    ]

    for tag, x, y, r, w, is_front in wheel_specs:
        side = 1.0 if x > 0 else -1.0
        hub_parent = bpy.data.objects.new(f"Steer_{tag}" if is_front else f"Hub_{tag}", None)
        hub_parent.empty_display_size = 0.12
        hub_parent.location = (x, y, r)
        link_obj(hub_parent, col)

        wheel_empty = bpy.data.objects.new(f"Wheel_{tag}", None)
        wheel_empty.empty_display_size = 0.12
        wheel_empty.location = (0.0, 0.0, 0.0)
        link_obj(wheel_empty, col)
        wheel_empty.parent = hub_parent

        tire = create_revolved_tire_with_hollow_rim(
            f"Tire_{tag}", r, w, mats["rubber"], mats["sidewall_ring"], col
        )
        tire.parent = wheel_empty

        # Deep outer rim lip torus + 10 recessed metallic spokes + red center-lock wheel nut
        out_x = side * (w * 0.36)
        bpy.ops.mesh.primitive_torus_add(
            major_segments=32,
            minor_segments=10,
            major_radius=r * 0.585,
            minor_radius=0.018,
            location=(out_x, 0.0, 0.0),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        rim_lip = bpy.context.active_object
        rim_lip.name = f"RimLip_{tag}"
        link_obj(rim_lip, col)
        rim_lip.parent = wheel_empty
        rim_lip.data.materials.append(mats["rim"])
        set_smooth(rim_lip)

        # Recessed center wheel hub cone
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=18, radius=r * 0.21, depth=w * 0.55,
            location=(side * w * 0.08, 0.0, 0.0),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        hub_core = bpy.context.active_object
        hub_core.name = f"RimHub_{tag}"
        link_obj(hub_core, col)
        hub_core.parent = wheel_empty
        hub_core.data.materials.append(mats["rim"])
        set_smooth(hub_core)

        # 5 Y/cross twin-spokes sitting cleanly inside the hollow wheel pocket
        for sp in range(5):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * w * 0.22, 0.0, 0.0))
            spoke = bpy.context.active_object
            spoke.name = f"RimSpoke_{tag}_{sp}"
            spoke.scale = (0.026, 0.024, r * 1.12)
            spoke.rotation_euler = (sp * (math.pi / 5.0), 0.0, 0.0)
            link_obj(spoke, col)
            spoke.parent = wheel_empty
            spoke.data.materials.append(mats["rim"])

        bpy.ops.mesh.primitive_cylinder_add(
            vertices=14, radius=0.048, depth=0.09,
            location=(side * w * 0.34, 0.0, 0.0),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        nut = bpy.context.active_object
        nut.name = f"WheelNut_{tag}"
        link_obj(nut, col)
        nut.parent = wheel_empty
        nut.data.materials.append(mats["accent"])

        # Dark matte carbon inner wheel drum backing (prevents seeing through spokes)
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=r * 0.575, depth=0.025,
            location=(-side * w * 0.14, 0.0, 0.0),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        drum_back = bpy.context.active_object
        drum_back.name = f"BrakeDrumBack_{tag}"
        link_obj(drum_back, col)
        drum_back.parent = hub_parent
        drum_back.data.materials.append(mats["carbon"])

        # Visible Brake Rotor & Red Caliper inside hub
        rotor_mat = make_material(
            f"BrakeDisc_{tag}", (0.20, 0.22, 0.25),
            metallic=0.88, roughness=0.34, emission=(1.0, 0.25, 0.04), emission_strength=0.0
        )
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=r * 0.48, depth=0.038,
            location=(side * w * 0.05, 0.0, 0.0),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        rotor = bpy.context.active_object
        rotor.name = f"Rotor_{tag}"
        link_obj(rotor, col)
        rotor.parent = hub_parent
        rotor.data.materials.append(rotor_mat)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * w * 0.05, -0.10, 0.06))
        caliper = bpy.context.active_object
        caliper.name = f"Caliper_{tag}"
        caliper.scale = (0.068, 0.095, 0.13)
        link_obj(caliper, col)
        caliper.parent = hub_parent
        caliper.data.materials.append(mats["accent"])

        # Double-Wishbone Carbon Suspension Arms connecting chassis to hub
        arm_len = abs(x) - 0.22
        for z_off, y_spread in [(-0.065, -0.14), (-0.065, 0.14), (0.095, -0.10), (0.095, 0.10)]:
            bpy.ops.mesh.primitive_cube_add(
                size=1.0,
                location=(side * (0.22 + arm_len * 0.5), y - y_spread * 0.5, r + z_off),
            )
            arm = bpy.context.active_object
            arm.name = f"Wishbone_{tag}_{int((z_off + 1)*100)}_{int((y_spread+1)*10)}"
            arm.scale = (arm_len, 0.040, 0.022)
            arm.rotation_euler = (0.0, 0.0, side * (-0.17 if y_spread > 0 else 0.17))
            link_obj(arm, col)
            arm.data.materials.append(mats["carbon"])


def main():
    clear_scene()

    col_body = ensure_collection("Body_Aero")
    col_wings = ensure_collection("Wings_Floor")
    col_cockpit = ensure_collection("Cockpit_Halo")
    col_wheels = ensure_collection("Suspension_Wheels")

    mats = {
        "primary": make_material("HyundaiBlue_Paint", (0.015, 0.058, 0.175), metallic=0.48, roughness=0.28, coat=0.86),
        "accent": make_material("RacingRed_Accent", (0.86, 0.11, 0.055), metallic=0.24, roughness=0.26, coat=0.88),
        "wing_accent": make_material("Wing_Accent", (0.86, 0.11, 0.055), metallic=0.24, roughness=0.28, coat=0.78),
        "carbon": make_material("Carbon_3K", (0.018, 0.020, 0.026), metallic=0.22, roughness=0.52),
        "titanium": make_material("Titanium_Exhaust", (0.42, 0.44, 0.48), metallic=0.92, roughness=0.22),
        "rubber": make_material("Tire_Rubber", (0.024, 0.026, 0.032), metallic=0.0, roughness=0.84),
        "sidewall_ring": make_material("Tire_SidewallRing", (0.88, 0.68, 0.08), metallic=0.1, roughness=0.45),
        "rim": make_material("Alloy_Rim", (0.56, 0.59, 0.64), metallic=0.90, roughness=0.22),
        "helmet_white": make_material("IceWhite_Helmet", (0.90, 0.92, 0.95), metallic=0.14, roughness=0.18, coat=1.0),
        "visor": make_material("Visor_Iridium", (0.02, 0.06, 0.14), metallic=0.68, roughness=0.06, coat=1.0),
        "screen_glow": make_material("Steering_Screen", (0.88, 0.91, 0.96), metallic=0.0, roughness=0.25, emission=(0.88, 0.91, 0.96), emission_strength=1.2),
        "rain_light": make_material("RainLight_Mat", (0.28, 0.03, 0.02), metallic=0.1, roughness=0.3, emission=(0.91, 0.23, 0.14), emission_strength=0.6),
    }

    build_monocoque(col_body, mats)
    build_sidepods(col_body, mats)
    build_wings_and_floor(col_wings, mats)
    build_cockpit_and_halo(col_cockpit, mats)
    build_suspension_and_wheels(col_wheels, mats)

    os.makedirs(os.path.dirname(BLEND_OUT), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

    os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )

    total_tris = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            depsgraph = bpy.context.evaluated_depsgraph_get()
            eval_obj = obj.evaluated_get(depsgraph)
            mesh = eval_obj.to_mesh()
            total_tris += sum(max(1, len(p.vertices) - 2) for p in mesh.polygons)
            eval_obj.to_mesh_clear()

    glb_kb = os.path.getsize(GLB_OUT) / 1024.0
    print(f"BLENDER_EXPORT_OK | TRIS={total_tris} | GLB_KB={glb_kb:.1f}")


if __name__ == "__main__":
    main()
