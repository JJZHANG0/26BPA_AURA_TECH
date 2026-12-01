"""Build AURA in Blender 4.3+, units in metres. Run from any working directory.

blender -b -P blender/generate_wardrobe.py -- --quality low
blender -b -P blender/generate_wardrobe.py -- --quality high --stills
"""
import argparse
import math
from pathlib import Path
import sys
import bpy
import numpy as np
from mathutils import Vector

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(HERE))
from model_tools import box, group, label, light, material, mesh, panel, rod, tube

args=argparse.ArgumentParser()
args.add_argument('--quality',choices=['high','low'],default='high')
args.add_argument('--stills',action='store_true')
args.add_argument('--proof',action='store_true',help='Small hero lighting proof without the clothing library')
cfg=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
import model_tools
model_tools.WEB_DETAIL=cfg.quality=='low'
models=ROOT/'public/models'
images=ROOT/'public/images'
textures=ROOT/'public/textures'
for d in [models,images,textures]:
    d.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=28
scene.cycles.use_denoising=True
scene.cycles.max_bounces=7
scene.world=bpy.data.worlds.new('Gallery skylight')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes.get('Background')
sky.inputs['Color'].default_value=(.36,.41,.50,1)
sky.inputs['Strength'].default_value=.18
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'

# Tactile surfaces; both the native file and glTF contain the walnut image.
graphite=material('Ceramic graphite • satin lacquer',(.053,.058,.065),.46,.29)
edge=material('Smoked titanium • fine bead blast',(.16,.153,.15),.83,.32)
satin=material('Brushed champagne anodised aluminium',(.52,.355,.19),.86,.27)
black=material('Shadow reveal • blackened metal',(.014,.015,.017),.55,.33)
warm=material('Diffuser • warm opal', (1,.64,.32),0,.28,3.4)
opal=material('Mirror • opal edge',(.78,.72,.89),.08,.3,1.65)
glass=material('Low iron bronze smoked glass',(.063,.047,.036),.61,.16)
mirror=material('Vacuum coated mirror glass',(.70,.73,.76),.99,.095)
felt=material('Taupe microfibre lining',(.20,.164,.13),.0,.87)
linen=material('Natural linen box',(.43,.344,.26),.0,.83)
wood=material('Ribbon-cut smoked walnut',(.22,.124,.073),.0,.48)
wood['veneer']=True
w,h=256,512
x=np.arange(w)[None,:]/w*2*math.pi
y=np.arange(h)[:,None]/h*2*math.pi
wave=x+.044*np.sin(y)+.02*np.sin(y*2+x*3)
grain=.94+.049*np.sin(wave*6)+.037*np.sin(wave*41+.5*np.sin(y*2))+.023*np.sin(wave*81)+.044*np.sin(wave*13)
im=bpy.data.images.new('Walnut • ribbon veneer',width=w,height=h,alpha=True)
rgba=np.ones((h,w,4),dtype=np.float32)
for i,c in enumerate([.396,.306,.247]):
    rgba[:,:,i]=grain*c
im.pixels.foreach_set(rgba.ravel())
im.filepath_raw=str(textures/'walnut-grain.png')
im.file_format='PNG'
im.save()
im.pack()
tex=wood.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=im
wood.node_tree.links.new(tex.outputs['Color'],wood.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
taupe=material('Veneer end grain',(.18,.115,.076),.04,.5)
leather=material('Saddle pull tabs',(.27,.128,.065),.0,.52)
ui=material('Etched warm lettering',(.88,.829,.71),.09,.39,.47)
screen=material('OLED midnight ink',(.014,.018,.025),.18,.215)
lilac=material('Status crystal',(.52,.41,.83),.1,.26,1.3)

root=group('AURA_Ecosystem')
body=group('AURA_MainBody',parent=root)
storage=group('AURA_Storage',parent=root)
rails=group('AURA_HangingRail',parent=root)
lighting=group('AURA_AmbientLighting',parent=root)
hardware=group('AURA_SmartPanel',parent=root)
def block(name,x,y,z,w,d,h,mat,par=body,r=.003):
    return box(name,(x,y,z),(w,d,h),mat,par,r)
block('Floating graphite plinth',0,.014,.069,2.33,.59,.138,black,r=.02)
block('Plinth champagne pinstripe',0,.005,.122,2.356,.607,.008,satin)
block('Lower structural frame',0,0,.163,2.40,.65,.072,graphite,r=.009)
block('Lower walnut liner',0,.006,.202,2.34,.603,.011,wood)
block('Top structural cap',0,0,2.318,2.40,.65,.064,graphite,r=.009)
block('Walnut ceiling liner',0,.012,2.278,2.34,.601,.019,wood)
block('Rear walnut wall',0,.298,1.227,2.36,.040,2.08,wood)
for i in [-1,1]:
    block('Bevelled end gable',i*1.177,0,1.240,.046,.65,2.174,graphite,r=.0075)
    block('End gable walnut lining',i*1.15,.012,1.224,.013,.605,2.055,wood)
    block('Machined front stile',i*1.186,-.321,1.25,.016,.01,2.16,edge)
for xmid in [-.235,.335]:
    block('Walnut structural partition',xmid,.009,1.222,.027,.59,2.078,wood)
    block('Partition • brass lipping',xmid,-.287,1.224,.027,.009,2.078,satin)
for lo,hi in [(-1.14,-.254),(-.215,.316),(.356,1.14)]:
    # Fine channels divide continuous veneer panels.
    block('Bookmatched veneer reveal',(hi+lo)/2,.274,1.24,.002,.007,2.04,black)
    for side in [lo+.015,hi-.015]:
        block('Recessed lighting trough',side,.175,1.238,.015,.018,1.99,edge,lighting)
        block('Opal vertical light',side,.164,1.238,.005,.006,1.97,warm,lighting)
    block('Ceiling illumination', (lo+hi)/2,-.224,2.258,hi-lo-.05,.013,.009,warm,lighting)

def shelf(name,lo,hi,z):
    c,w=(hi+lo)/2,hi-lo
    block(name,c,.003,z,w,.567,.022,wood,storage)
    block('Shelf anodised bevel',c,-.281,z,w,.006,.019,satin,storage)
    block('Undershelf lighting',c,-.241,z-.014,w-.035,.011,.005,warm,lighting)
shelf('Left loft shelf',-1.145,-.250,2.074)
shelf('Right loft shelf',.351,1.144,2.074)
for z in [.69,1.02,1.375,1.707,2.074]:
    shelf('Display shelf',-.220,.320,z)
shelf('Right accessory deck',.352,1.145,.649)
shelf('Left boot deck',-1.145,-.249,.492)
for lo,hi,z in [(-1.145,-.25,1.983),(.35,1.145,1.983)]:
    rod('Champagne garment rail',(lo,.003,z),(hi,.003,z),.0125,satin,rails)
    for xmid in [lo+.009,hi-.009]:
        rod('Turned rail socket',(xmid-.009,.003,z),(xmid+.009,.003,z),.025,edge,rails,n=24)
def drawer(xmid,w,z,h):
    block('Soft-close drawer box',xmid,.002,z,w,.57,h,wood,storage,.005)
    block('Lacquered drawer face',xmid,-.288,z,w-.009,.026,h-.008,graphite,storage,.006)
    block('Inset finger pull',xmid,-.304,z+.19*h,w*.32,.005,.013,black,storage)
    block('Finger pull lip',xmid,-.308,z+.19*h+.005,w*.32,.005,.002,satin,storage)
for z in [.274,.422,.570]:
    drawer(.748,.783,z,.141)
for z in [.275,.418]:
    drawer(-.697,.89,z,.136)
for z in [.263,.39,.52,.644]:
    drawer(.05,.525,z,.119 if z<.6 else .074)
# Compartmented jewellery tray with a transparent smoked cover.
block('Velvet tray liner',.05,-.002,.724,.475,.39,.028,felt,storage)
for i in range(5):
    block('Tray divider',-.18+i*.115,0,.747,.006,.385,.031,satin,storage)
for ymid in [-.19,0,.19]:
    block('Tray divider',.05,ymid,.747,.467,.006,.031,satin,storage)
for i in range(5):
    points=[(-.124+i*.082+.019*math.cos(j*math.pi/9),-.08+.019*math.sin(j*math.pi/9),.744) for j in range(19)]
    tube('Ring and bracelet',points,.0026,satin,storage)
cover=material('Accessory tray • glass',(.72,.77,.78),.08,.115)
cover.node_tree.nodes.get('Principled BSDF').inputs['Transmission Weight'].default_value=.89
block('Sliding crystal organiser lid',.05,.09,.77,.475,.195,.004,cover,storage)
# Garment boxes, bookmatched lids, saddle tabs and metallic rivets.
for cx,cy,cz,bw,bd,bh in [(-.91,.052,2.157,.32,.36,.133),(-.529,.07,2.152,.335,.35,.123),(.78,.064,2.157,.47,.36,.132),(.048,.03,2.149,.35,.34,.119)]:
    block('Linen keepsake case',cx,cy,cz,bw,bd,bh,linen,storage,.014)
    block('Fitted lid',cx,cy,cz+bh*.39,bw+.004,bd+.003,bh*.25,linen,storage,.006)
    block('Saddle leather pull',cx,cy-bd*.5-.002,cz+.007,.036,.007,.066,leather,storage,.003)
    rod('Brass rivet',(cx,cy-bd*.5-.008,cz+.028),(cx,cy-bd*.5,cz+.028),.004,satin,storage)
# Four folding leaves keep the footprint restrained while revealing the full interior.
hinges=[]
for side in [-1,1]:
    name='Left' if side==-1 else 'Right'
    inward=-side
    h=group('AURA_'+name+'Door',(side*1.187,-.334,.184),root)
    inner=group('AURA_'+name+'Fold',(inward*.591,-.014,0),h)
    hinges.extend([h,inner])
    for idx,pivot in enumerate([h,inner]):
        cx=inward*.295
        block('Door titanium chassis',cx,0,1.06,.586,.028,2.119,graphite,pivot,.009)
        block('Smoked inset panel',cx,-.016,1.06,.541,.008,2.066,glass if idx==0 else graphite,pivot,.008)
        for dx in [-.274,.274]:
            block('Vertical champagne inlay',cx+dx,-.022,1.06,.0022,.002,2.075,satin,pivot)
        # Closely spaced reeds on the outer leaf catch the architectural strip reflection.
        if idx==0:
            for j in range(41):
                block('Fluted outer face',cx+(j-20)*.0128,-.021,1.06,.0045,.004,2.035,graphite,pivot,.0019)
        block('Inner leaf veneer',cx,.018,1.06,.54,.008,2.06,wood,pivot,.0035)
        if idx==1:
            block('Integrated vertical pull',cx+inward*.218,-.037,1.05,.017,.034,.68,edge,pivot,.007)
            block('Pull bright edge',cx+inward*.218,-.055,1.05,.008,.002,.642,satin,pivot)
        for z in [.23,1.02,1.89]:
            rod('Concealed hinge barrel',(inward*.007,.016,z),(inward*.007,.016,z+.07),.008,satin,pivot)
# Reader flush with right interior stile.
panel('RFID reader escutcheon',(.343,-.302,1.25),.051,.16,.015,.012,black,hardware)
for i in range(3):
    block('Reader signal etching',.343,-.312,1.256+i*.009,.014+i*.005,.002,.002,satin,hardware)
block('Reader status',.343,-.312,1.20,.013,.002,.004,lilac,hardware)
label('Cabinet maker mark','A U R A',(-.069,-.327,2.319),.021,ui,body)
mirror_group=group('AURA_SmartMirror',(1.80,.04,.024),root)
mirror_group.rotation_euler.z=.055
panel('Mirror pedestal', (0,.005,.044),.52,.073,.30,.032,graphite,mirror_group)
panel('Titanium monocoque',(0,0,.968),.609,1.899,.055,.093,edge,mirror_group)
panel('Flush floating halo',(0,-.030,.968),.588,1.875,.011,.087,opal,mirror_group)
panel('Obsidian bezel',(0,-.037,.968),.579,1.866,.008,.083,black,mirror_group)
panel('Silvered optical glass',(0,-.043,.968),.565,1.851,.006,.082,mirror,mirror_group)
# Fine, screen-printed mirror display on the front optical surface.
label('Mirror logotype','A U R A',(-.224,-.048,1.727),.031,ui,mirror_group)
label('Mirror mode','M I R R O R   /   0 1',(-.223,-.048,1.667),.013,ui,mirror_group)
label('Mirror clock','08:42',(-.221,-.048,1.559),.068,ui,mirror_group)
block('Mirror hairline',-.072,-.048,1.485,.296,.001,.0015,ui,mirror_group)
label('Mirror weather','18°C    PARTLY CLOUDY',(-.224,-.048,1.444),.0128,ui,mirror_group)
label('Mirror outfit caption','T O D A Y ’ S    L O O K',(-.213,-.048,.373),.013,ui,mirror_group)
label('Mirror look name','Business Essentials',(-.214,-.048,.317),.035,ui,mirror_group)
block('Mirror touch gesture',0,-.048,.132,.092,.001,.003,ui,mirror_group)
phone=group('AURA_Smartphone',(1.611,-.786,.672),root)
phone.rotation_euler.z=-.12
phone.rotation_euler.x=math.radians(-8)
panel('Phone • titanium chassis',(0,0,.08),.078,.159,.009,.010,edge,phone)
panel('Phone • black bezel',(0,-.005,.08),.075,.156,.003,.009,black,phone)
panel('Phone • OLED panel',(0,-.007,.08),.069,.148,.002,.008,screen,phone)
panel('Camera aperture',(0,-.0081,.146),.020,.004,.0008,.0019,black,phone)
label('App mark','A U R A',(-.030,-.009,.131),.0064,ui,phone)
label('App section','MY WARDROBE',(-.030,-.009,.116),.0037,ui,phone)
label('App inventory','18 pieces',(-.030,-.009,.1075),.0045,ui,phone)
for i,c in enumerate([graphite,linen,wood,leather]):
    x=-.016+(i%2)*.031
    z=.082-(i//2)*.031
    panel('App garment card',(x,-.0084,z),.027,.026,.001,.002,c,phone)
label('App navigation','ARCHIVE      |      STUDIO',(-.030,-.009,.021),.0027,ui,phone)
block('Phone gesture bar',0,-.009,.011,.022,.001,.001,ui,phone)
stand=group('AURA_DeviceDock',parent=root)
rod('Companion display stand',(1.609,-.75,.041),(1.609,-.75,.675),.059,graphite,stand,n=36)
rod('Weighted pedestal base',(1.609,-.75,.015),(1.609,-.75,.043),.136,edge,stand,n=48)
panel('Inductive dock',(1.609,-.751,.669),.163,.018,.161,.008,satin,stand)

library=group('AURA_Collection',parent=root)
hangers=group('AURA_Hangers',parent=root)
placements=[
    ('coat',-.995,1.862,76),('blackdress',-.851,1.866,71),('creamdress',-.679,1.862,67),
    ('casual',-.492,1.863,72),('skirt',-.328,1.863,76),
    ('blazer',.454,1.862,75),('formal',.604,1.865,71),('cardigan',.749,1.866,69),
    ('sweater',.894,1.861,73),('trousers',1.047,1.864,75)]
def hanger(x,z,angle,clipped):
    p=group('Hanger mount',(x,.002,z),hangers)
    p.rotation_euler.z=math.radians(angle)
    pts=[(0,0,.052),(0,0,.089),(-.012,0,.122),(0,0,.137),(.016,0,.132),(.018,0,.116)]
    tube('Polished swan-neck hook',pts,.0024,satin,p)
    if clipped:
        rod('Satin clip rail',(-.174,0,.006),(.174,0,.006),.006,satin,p)
        for px in [-.145,.145]:
            block('Trouser spring clip',px,0,-.013,.021,.021,.036,edge,p)
        rod('Central hanger post',(0,0,.004),(0,0,.06),.007,edge,p)
    else:
        pts=[(-.197,0,-.043),(-.152,0,-.022),(-.058,0,.036),(0,0,.052),(.058,0,.036),(.152,0,-.022),(.197,0,-.043)]
        tube('Sculpted walnut shoulder',pts,.012,wood,p)
        rod('Lower hanger bar',(-.192,0,-.042),(.192,0,-.042),.004,satin,p)

if not cfg.proof:
    import fashion

def fashion_piece(key,pos,rot=0,scale=1):
    obj=fashion.build_asset(key,detail=cfg.quality)
    obj.parent=library
    obj.location=pos
    obj.rotation_euler.z=math.radians(rot)
    obj.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale
    return obj
for garment,px,pz,rot in placements:
    hanger(px,pz,rot,garment in ['skirt','trousers'])
    if not cfg.proof:
        fashion_piece(garment,(px,0,pz),rot)
if not cfg.proof:
    for k,pos,rot,scale in [
        ('bag',(.054,.008,1.389),-6,.86),
        ('folded',(.047,-.015,1.722),0,1),('folded',(.061,.002,1.788),-5,.95),
        ('folded',(.042,.005,1.847),3,.92),
        ('nudeheels',(.053,.004,1.037),-14,.84),('blackheels',(-.90,.025,.51),-6,.98),
        ('sneakers',(-.491,.025,.51),-9,.96),('belt',(.55,.035,.663),8,1),
        ('scarf',(.89,.016,.664),-5,.80)]:
        fashion_piece(k,pos,rot,scale)

# Convert manufacturing detail into a manageable set of render meshes per component.
# Named rigid bodies, garments and all four independent hinge origins survive this pass.
def bake_component(p):
    leaves=[o for o in p.children if o.type in {'MESH','CURVE','FONT'}]
    if not leaves: return
    bpy.ops.object.select_all(action='DESELECT')
    for o in leaves: o.select_set(True)
    bpy.context.view_layer.objects.active=leaves[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    bpy.context.object.name=p.name+'_Surfaces'

def bake_for_export():
    for p in [body,storage,rails,lighting,hardware,*hinges,mirror_group,phone,stand,*hangers.children]:
        bake_component(p)
    # Combine individual hanger geometry into one assembly, preserving their transforms.
    for empty in list(hangers.children):
        for obj in list(empty.children):
            world=obj.matrix_world.copy()
            obj.parent=hangers
            obj.matrix_world=world
        bpy.data.objects.remove(empty,do_unlink=True)
    bake_component(hangers)

def family(p):
    return [p,*list(p.children_recursive)]

def export(name,objects,animated=False):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(models/name),export_format='GLB',use_selection=True,
        export_animations=animated,export_animation_mode="ACTIVE_ACTIONS",
        export_nla_strips_merged_animation_name="AURA • Door reveal",export_apply=True,export_yup=True,export_texcoords=True,
        export_normals=True,export_cameras=False,export_lights=False)

def door_pose(opened):
    angle=1.83 if opened else 0
    for p,theta in zip(hinges,[-angle,angle*1.95,angle,-angle*1.95]):
        p.rotation_euler.z=theta

if not cfg.proof:
    scene.render.fps=30
    scene.frame_end=130
    for frame,opened in [(1,False),(22,False),(112,True),(130,True)]:
        door_pose(opened)
        for obj in hinges:
            obj.keyframe_insert(data_path='rotation_euler',frame=frame)
    scene.frame_set(1)
    if cfg.quality=='low':
        bake_for_export()
        export('AURA_Wardrobe_LowPoly.glb',family(root),animated=True)

        # Each standalone device has its origin at its own local floor.
        for o in [phone,mirror_group]:
            previous=(o.location.copy(),o.rotation_euler.copy(),o.parent)
            o.parent=None
            o.location=(0,0,0)
            o.rotation_euler=(0,0,0)
            export(o.name+'.glb',family(o))
            o.location,o.rotation_euler,o.parent=previous
        print('AURA WEB EXPORT COMPLETE')
        sys.exit(0)

# Photographic studio, intentionally excluded from GLBs.
studio=group('STUDIO_Architecture')
plaster=material('Atelier • midnight mineral plaster',(.016,.018,.027),.04,.87)
tile=material('Atelier • platinum basalt',(.031,.031,.039),.15,.335)
plinth=material('Atelier • honed graphite display dais',(.062,.060,.065),.13,.415)
block('Seamless gallery floor',0,1,-.119,80,80,.12,tile,studio,.01)
block('Display dais',.175,.06,-.031,4.16,2.02,.064,plinth,studio,.024)
block('Back wall',0,2.65,4,65,.12,8.4,plaster,studio)
for xx in [i*1.55 for i in range(-8,9)]:
    block('Architectural panel joint',xx,2.58,3,.009,.007,6.1,black,studio,.001)
# A folded gallery curtain produces an architectural reflection in the mirror.
curtain_mat=material('Atelier • silver linen drape',(.31,.297,.277),.08,.69)
curtain_verts=[]
for level in range(4):
    for step in range(121):
        x=-1.5+step*.046
        y=-6.1+.10*math.cos(step*.38)+.015*math.sin(step*.74+level*.4)
        curtain_verts.append((x,y,max(-.05,level*1.28-.01)))
curtain_faces=[(k*121+j,k*121+j+1,(k+1)*121+j+1,(k+1)*121+j) for k in range(3) for j in range(120)]
curtain=mesh('Reflected gallery curtain',curtain_verts,curtain_faces,curtain_mat,(0,0,0),studio)
curtain.visible_camera=False
curtain.visible_shadow=False
for polygon in curtain.data.polygons:
    polygon.use_smooth=True
light('Curtain grazing fill',(-1.7,-5.4,2.7),(1,-6.1,1.8),210,1.7,(.83,.8,.87),2.1)
# Off-camera light cards give mirror glass a dark architectural reflection.
for xx in [-6.6,-4.3,-2.0,.3,2.6,4.9]:
    column=block('Opposite gallery colonnade',xx,-6.6,2.2,.48,.45,4.4,plaster,studio,.015)
    column.visible_camera=False
light('Key • large diffused silk',(-3.4,-4.0,4.8),(0,0,1.15),620,3.5,(1,.86,.72),3)
light('Fill • cool atelier skylight',(3.4,-2.3,4.4),(.6,0,1.15),440,2.8,(.78,.84,1),2)
light('Rim • dusk',(-.9,1.6,3.3),(0,.05,1.35),300,2.7,(.68,.63,.85),.75)
light('Backdrop • violet wash',(.5,1.15,1.8),(.2,2.62,1.65),90,2.8,(.61,.55,.78),1.8)
light('Mirror edge softbox',(4,-1.6,1.75),(1.4,0,1),140,1.1,(.83,.79,.95),2.5)
for idx,(cx,wid) in enumerate([(-.7,.84),(.05,.47),(.76,.73)]):
    light('Recessed downlight '+str(idx),(cx,-.162,2.245),(cx,0,.25),9,wid,(1,.76,.53),.18)
    light('Bounce from vertical diffuser '+str(idx),(cx-.18,-.21,1.62),(cx,.17,1.22),2.1,.08,(1,.78,.62),1.05)

camdata=bpy.data.cameras.new('Product portrait 54 mm')
cam=bpy.data.objects.new('CAMERA_Atelier',camdata)
bpy.context.collection.objects.link(cam)
scene.camera=cam

def shot(pos,target,lens,shift_x,width,height):
    cam.location=pos
    cam.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    camdata.lens=lens
    camdata.shift_x=shift_x
    camdata.clip_end=150
    scene.render.resolution_x=width
    scene.render.resolution_y=height
    scene.render.resolution_percentage=100

def hero_shot():
    shot((2.83,-8.35,2.11),(.36,-.12,1.16),47,-.16,1920,1040)
hero_shot()
door_pose(True)

if not cfg.proof:
    # Keep the full editable construction in the native file. Only export copies
    # in this running process are baked into the compact glTF material draws.
    scene.frame_set(130)
    for screen_data in bpy.data.screens:
        for area in screen_data.areas:
            if area.type == 'VIEW_3D':
                area.spaces.active.region_3d.view_perspective='CAMERA'
                area.spaces.active.overlay.show_overlays=False
                area.spaces.active.shading.color_type='MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'AURA_Wardrobe.blend'),compress=True)
    scene.frame_set(1)
    bake_for_export()
    export('AURA_Wardrobe.glb',family(root),animated=True)
    scene.frame_set(130)

def render(name):
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.quality=93
    scene.render.filepath=str(images/(name+'.webp'))
    bpy.ops.render.render(write_still=True)

if cfg.proof:
    scene.cycles.samples=4
    scene.render.resolution_percentage=50
    scene.render.filepath='/private/tmp/aura-cabinet-proof.jpg'
    scene.render.image_settings.file_format='JPEG'
    bpy.ops.render.render(write_still=True)
elif cfg.stills:
    render('aura-hero')
    scene.frame_set(1)
    render('aura-closed')
    scene.frame_set(130)
    shot((-2.55,-6.65,2.38),(.28,-.04,1.145),50,0,1400,960)
    render('aura-editorial')
    shot((2.65,-3.6,1.8),(1.63,-.013,1.07),68,0,800,1000)
    render('aura-mirror')
    print('AURA RENDERS COMPLETE')
