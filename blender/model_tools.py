"""Small metric modeling primitives used by the AURA industrial design scene."""
import math
import bpy
from mathutils import Vector

WEB_DETAIL = False


def material(name, color, metallic=0, rough=.5, emission=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metallic
    if emission:
        bsdf.inputs['Emission Color'].default_value = (*color, 1)
        bsdf.inputs['Emission Strength'].default_value = emission
    return m


def group(name, location=(0,0,0), parent=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.empty_display_size = .04
    obj.location = location
    obj.parent = parent
    return obj


def mesh(name, verts, faces, mat, loc, parent):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.parent = parent
    if mat:
        data.materials.append(mat)
    return obj


def bevel(obj, width, segments=3):
    if width:
        bevel = obj.modifiers.new('Machined edge radius', 'BEVEL')
        bevel.width = width
        bevel.segments = 1 if WEB_DETAIL else segments
        bevel.harden_normals = True
        norm = obj.modifiers.new('Face weighted shading', 'WEIGHTED_NORMAL')
        norm.keep_sharp = True
    return obj


def box(name, pos, dims, mat, parent=None, radius=.003):
    x,y,z = [v*.5 for v in dims]
    verts=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    faces=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    obj=mesh(name,verts,faces,mat,pos,parent)
    # Cabinet surface coordinates in metres, with the grain running vertically on uprights.
    if mat and mat.get('veneer'):
        layer=obj.data.uv_layers.new(name="Veneer UV")
        for poly in obj.data.polygons:
            for idx in poly.loop_indices:
                co=verts[obj.data.loops[idx].vertex_index]
                u,v=(co[0],co[1]) if abs(poly.normal.z)>.5 else (co[0] if abs(poly.normal.y)>.5 else co[1],co[2])
                layer.data[idx].uv=(u*2+.43+pos[0]*.26,v*.8+.21+pos[2]*.25)
    return bevel(obj,min(radius,min(dims)*.499))


def panel(name,pos,width,height,depth,rad,mat,parent=None):
    """Rounded rectangle in the XZ plane with an accurately radiused face outline."""
    ring=[]
    for cx,cz,start in [(width/2-rad,-height/2+rad,-90),(width/2-rad,height/2-rad,0),(-width/2+rad,height/2-rad,90),(-width/2+rad,-height/2+rad,180)]:
        for i in range(7):
            a=math.radians(start+90*i/6)
            ring.append((cx+rad*math.cos(a),cz+rad*math.sin(a)))
    n=len(ring)
    verts=[(x,y,z) for y in [-depth/2,depth/2] for x,z in ring]
    faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
    faces += [(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    return bevel(mesh(name,verts,faces,mat,pos,parent),min(depth*.22,.004),2)


def rod(name,a,b,r,mat,parent=None,n=16):
    a,b=Vector(a),Vector(b)
    length=(b-a).length
    verts=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for z in [-length/2,length/2] for i in range(n)]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    obj=mesh(name,verts,faces,mat,(a+b)*.5,parent)
    obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    for p in list(obj.data.polygons)[2:]:
        p.use_smooth=True
    return obj


def tube(name,points,r,mat,parent=None):
    cu=bpy.data.curves.new(name,'CURVE')
    cu.dimensions='3D'
    cu.bevel_depth=r
    cu.bevel_resolution=1 if WEB_DETAIL else 2
    cu.resolution_u=3 if WEB_DETAIL else 6
    spline=cu.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for bp,co in zip(spline.bezier_points,points):
        bp.co=co
        bp.handle_left_type='AUTO'
        bp.handle_right_type='AUTO'
    obj=bpy.data.objects.new(name,cu)
    bpy.context.collection.objects.link(obj)
    obj.parent=parent
    cu.materials.append(mat)
    return obj


def label(name, text, pos, size, mat, parent=None, spacing=1.12):
    cu=bpy.data.curves.new(name,'FONT')
    cu.body=text
    cu.resolution_u=3 if WEB_DETAIL else 8
    cu.size=size
    cu.space_character=spacing
    cu.align_y='CENTER'
    obj=bpy.data.objects.new(name,cu)
    bpy.context.collection.objects.link(obj)
    obj.location=pos
    obj.rotation_euler.x=math.pi/2
    obj.parent=parent
    cu.materials.append(mat)
    return obj


def light(name,position,target,energy,size,color,size_y=None):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=energy
    data.shape='RECTANGLE'
    data.size=size
    data.size_y=size_y if size_y else size
    data.color=color
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    obj.location=position
    obj.rotation_euler=(Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
    return obj
