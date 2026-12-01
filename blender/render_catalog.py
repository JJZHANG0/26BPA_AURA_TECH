"""Create the transparent catalog photographs used by the app and WebGL fallback.
Run after generating the GLBs: blender -b -P blender/render_catalog.py
Optional arguments after -- are asset stems, such as blazer business.
"""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
wanted = set(sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else set()
for category in ('items', 'looks'):
    for source in sorted((root / 'public/models' / category).glob('*.glb')):
        if wanted and source.stem not in wanted:
            continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(source))
        points = [obj.matrix_world @ Vector(corner) for obj in bpy.context.scene.objects
                  if obj.type == 'MESH' for corner in obj.bound_box]
        middle = Vector([(max(p[i] for p in points) + min(p[i] for p in points)) / 2 for i in range(3)])
        reach = max((p - middle).length for p in points)
        def area(name, position, power, color, size):
            light = bpy.data.lights.new(name, 'AREA')
            light.energy = power * reach ** 2
            light.shape = 'DISK'
            light.size = size * reach
            light.color = color
            obj = bpy.data.objects.new(name, light)
            bpy.context.collection.objects.link(obj)
            obj.location = middle + Vector(position) * reach
            obj.rotation_euler = (middle - obj.location).to_track_quat('-Z', 'Y').to_euler()
        area('Silk key', (-2.0, -3.3, 3.4), 340, (1, .92, .81), 3.2)
        area('Cool book light', (3, -2, 1.4), 240, (.78, .87, 1), 2.4)
        area('Shoulder light', (.8, 2, 2.8), 400, (1, .94, .85), 2.0)
        scene = bpy.context.scene
        scene.world = bpy.data.worlds.new('Neutral studio')
        scene.world.use_nodes = True
        scene.world.node_tree.nodes.get('Background').inputs[0].default_value = (.48, .50, .56, 1)
        scene.world.node_tree.nodes.get('Background').inputs[1].default_value = .38
        if source.stem in {'nudeheels', 'blackheels', 'sneakers'}:
            angle = Vector((.9, -1, .43)).normalized()
        elif source.stem in {'belt', 'scarf', 'folded'}:
            angle = Vector((.30, -1, .61)).normalized()
        else:
            angle = Vector((.15, -1, .065)).normalized()
        bpy.ops.object.camera_add(location=middle + angle * (4*reach + 1))
        camera = bpy.context.object
        camera.rotation_euler = (-angle).to_track_quat('-Z', 'Y').to_euler()
        camera.data.type = 'ORTHO'
        orient = camera.rotation_euler.to_quaternion().inverted()
        projected = [orient @ (p-middle) for p in points]
        width, height = [max(p[i] for p in projected)-min(p[i] for p in projected) for i in (0,1)]
        camera.data.ortho_scale = max(height, width / .80) * 1.09
        scene.camera = camera
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 12
        scene.cycles.use_denoising = True
        scene.render.resolution_x, scene.render.resolution_y = (448, 560)
        scene.render.resolution_percentage = 100
        scene.render.film_transparent = True
        scene.render.image_settings.file_format = 'WEBP'
        scene.render.image_settings.color_mode = 'RGBA'
        scene.render.image_settings.quality = 91
        out = root / 'public/images/catalog' / category / (source.stem + '.webp')
        out.parent.mkdir(parents=True, exist_ok=True)
        scene.render.filepath = str(out)
        bpy.ops.render.render(write_still=True)
        print('Catalog:', out, flush=True)
