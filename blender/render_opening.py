"""Render the opening film from the saved wardrobe project without changing its source file.
blender -b blender/AURA_Wardrobe.blend -P blender/render_opening.py
"""
from pathlib import Path
import bpy
from mathutils import Vector

scene = bpy.context.scene
scene.render.fps = 24
scene.frame_end = 72
# Retain the four folding-leaf curves from the native project.
for action in bpy.data.actions:
    for curve in action.fcurves:
        for key in curve.keyframe_points:
            for co in (key.co, key.handle_left, key.handle_right):
                co.x = 1 + (co.x - 1) * 68 / 129

camera = scene.camera
final_location = camera.location.copy()
camera.location = final_location + (final_location - Vector((.36,-.12,1.18))) * .06
camera.keyframe_insert(data_path="location",frame=1)
camera.location = final_location
camera.keyframe_insert(data_path="location",frame=69)
for light in bpy.data.lights:
    energy = light.energy
    interior = 'downlight' in light.name or 'diffuser' in light.name
    light.energy = 0 if interior else energy*.18
    light.keyframe_insert(data_path="energy",frame=1)
    light.energy = energy
    light.keyframe_insert(data_path="energy",frame=46 if interior else 25)
scene.frame_set(1)
scene.render.resolution_percentage = 65
scene.cycles.samples = 6
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'HIGH'
scene.render.ffmpeg.audio_codec = 'NONE'
scene.render.filepath = str(Path(__file__).resolve().parent.parent / 'public/images/aura-opening.mp4')
bpy.ops.render.render(animation=True)
