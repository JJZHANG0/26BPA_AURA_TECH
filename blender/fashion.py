"""Meter-scale AURA fashion collection. Run with Blender 4.3+.

Blender front is -Y. Garments hang from shoulder height Z=0. Shoes, bags
and shelf goods rest on Z=0. No external Python modules or downloads.
"""
from pathlib import Path
from math import sin, cos, pi, exp, asin
import struct
import sys
import tempfile
import zlib

import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
NAMES = dict(blazer='GARMENT_Blazer_Navy', formal='GARMENT_Shirt_White',
             sweater='GARMENT_Knit_Oat', trousers='GARMENT_Trousers_Black',
             creamdress='GARMENT_Dress_Cream', blackdress='GARMENT_Dress_Onyx',
             skirt='GARMENT_Skirt_Pleated', coat='GARMENT_Coat_Camel',
             casual='GARMENT_Shirt_Casual', cardigan='GARMENT_Cardigan_Gray',
             bag='ACCESSORY_Handbag', belt='ACCESSORY_LeatherBelt',
             scarf='ACCESSORY_Scarf', box='ACCESSORY_KeepsakeBox',
             folded='GARMENT_FoldedCashmere', sneakers='SHOES_Sneakers_White',
             blackheels='SHOES_Heels_Black', nudeheels='SHOES_Heels_Nude',
             ruby='GARMENT_Dress_Ruby', leather='GARMENT_Skirt_Leather',
             blouse='GARMENT_Blouse_Ivory', wraptop='GARMENT_WrapTop_Rose',
             midi='GARMENT_Skirt_MineralBlue')

# color (sRGB), roughness, metallic, weave family
SWATCHES = {
    'Ruby duchess satin': ('960327', .38, 0, 'silk'),
    'Noir lambskin': ('17161a', .43, 0, 'grain'),
    'Ivory silk crepe': ('efe5d3', .63, 0, 'silk'),
    'Rose silk jersey': ('b66e7e', .58, 0, 'silk'),
    'Mineral blue satin': ('476384', .37, 0, 'silk'),
    'Midnight worsted': ('25354e', .76, 0, 'twill'),
    'Blue satin facing': ('354359', .48, 0, 'twill'),
    'Ivory poplin': ('eee9dc', .68, 0, 'twill'),
    'Chalk linen': ('d7d4c8', .80, 0, 'linen'),
    'Oat cashmere': ('c1a88b', .87, 0, 'knit'),
    'Oat rib': ('a9957d', .88, 0, 'knit'),
    'Graphite suiting': ('343538', .79, 0, 'twill'),
    'Champagne silk': ('ecdcc2', .39, 0, 'silk'),
    'Onyx crepe': ('303033', .67, 0, 'twill'),
    'Bronze plisse': ('917b65', .57, 0, 'silk'),
    'Camel wool': ('ac825c', .83, 0, 'linen'),
    'Stone merino': ('b7b1a8', .86, 0, 'knit'),
    'Stone rib': ('a29a90', .89, 0, 'knit'),
    'Espresso calfskin': ('5a3d30', .50, 0, 'grain'),
    'Chalk calfskin': ('ebe6dc', .56, 0, 'grain'),
    'Black nappa': ('252323', .34, 0, 'grain'),
    'Nude suede': ('bc967e', .75, 0, 'linen'),
    'Parchment lining': ('b58b68', .65, 0, 'grain'),
    'Rubber': ('cac8bd', .84, 0, None), 'Dark sole': ('312e2b', .79, 0, None),
    'Brushed brass': ('d0b38a', .28, .79, None), 'Pearl': ('ddd8c8', .30, .09, None),
    'Horn': ('604c3c', .36, 0, None), 'Dark horn': ('252629', .37, 0, None),
    'Silk scarf': ('a87b6b', .42, 0, 'silk'), 'Box linen': ('aba195', .85, 0, 'linen'),
}
MATERIALS = {}


def texture(family):
    folder = ROOT / 'public' / 'textures'
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f'{family}-normal.png'
    if not path.exists():
        size = 96
        def h(x, y):
            u, v = 2*pi*x/size, 2*pi*y/size
            if family == 'knit':
                return .40*sin(6*u + 1.8*cos(4*v)) + .24*cos(8*v+sin(6*u))
            if family == 'grain':
                return .22*sin(13*u+3*sin(4*v))*cos(11*v+sin(6*u))+.12*cos(23*v+10*u)
            if family == 'linen':
                return .45*cos(12*u+sin(2*v))+.32*cos(11*v+sin(3*u))
            if family == 'twill':
                return .4*cos(12*u-12*v)+.12*sin(17*v)*cos(17*u)
            return .15*cos(15*u)+.08*sin(17*v)
        raw = bytearray()
        for y in range(size):
            raw.append(0)
            for x in range(size):
                n = Vector((h(x-1,y)-h(x+1,y), h(x,y-1)-h(x,y+1), 1)).normalized()
                raw.extend(round(127.5*(v+1)) for v in n)
        def chunk(kind, payload):
            return struct.pack('>I', len(payload))+kind+payload+struct.pack('>I',zlib.crc32(kind+payload))
        encoded = (b'\x89PNG\r\n\x1a\n'
                   + chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))
                   + chunk(b'IDAT',zlib.compress(raw)) + chunk(b'IEND',b''))
        with tempfile.NamedTemporaryFile(dir=folder, delete=False) as staged:
            staged.write(encoded)
        Path(staged.name).replace(path)
    return path


def material(name):
    cached = bpy.data.materials.get(name)
    if cached is not None and name in MATERIALS:
        return cached
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    hexcolor, rough, metal, family = SWATCHES[name]
    rgb = [int(hexcolor[i:i+2],16)/255 for i in (0,2,4)]
    color = tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in rgb)+(1,)
    mat.diffuse_color = color
    shader.inputs['Base Color'].default_value = color
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if family:
        shader.inputs['Sheen Weight'].default_value = .25 if family != 'grain' else .025
        if name in ('Ruby duchess satin', 'Mineral blue satin'):
            shader.inputs['Sheen Weight'].default_value = .065
        node = mat.node_tree.nodes.new('ShaderNodeTexImage')
        node.image = bpy.data.images.load(str(texture(family)), check_existing=True)
        node.image.colorspace_settings.name = 'Non-Color'
        node.image.pack()
        normal = mat.node_tree.nodes.new('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value = .16 if family == 'knit' else .09
        mat.node_tree.links.new(node.outputs['Color'],normal.inputs['Color'])
        mat.node_tree.links.new(normal.outputs['Normal'],shader.inputs['Normal'])
    MATERIALS[name] = mat
    return mat


class ClothMesh:
    def __init__(self, detail):
        self.vertices, self.faces, self.labels = [], [], []
        self.n = 56 if detail == 'high' else 32
        self.detail = detail

    def surface(self, rings, mat, wrap=True, cap=True, reverse=False):
        start, n = len(self.vertices), len(rings[0])
        for ring in rings:
            self.vertices.extend(ring)
        for j in range(len(rings)-1):
            for i in range(n if wrap else n-1):
                a = start+j*n+i
                b = start+j*n+(i+1)%n
                self.faces.append((a,b,b+n,a+n))
                self.labels.append(mat)
        if cap:
            for j in (0,len(rings)-1):
                ring = list(range(start+j*n,start+(j+1)*n))
                self.faces.append(tuple(ring[::-1] if j == 0 else ring))
                self.labels.append(mat)

    def patch(self, pts, mat, thickness=.0016):
        self.surface([pts, [(x,y+thickness,z) for x,y,z in pts]],mat)

    def pipe(self, points, radius, mat, n=8):
        rings = []
        for i, p in enumerate(points):
            t = (Vector(points[min(len(points)-1,i+1)])-Vector(points[max(0,i-1)])).normalized()
            guide = Vector((0,1,0)) if abs(t.y) < .9 else Vector((1,0,0))
            a = t.cross(guide).normalized(); b = t.cross(a)
            rings.append([Vector(p)+radius*(a*cos(2*pi*k/n)+b*sin(2*pi*k/n)) for k in range(n)])
        self.surface(rings,mat)

    def oval(self,x,y,z,rx,ry,rz,mat,n=20):
        self.surface([[(x+rx*sin(t)*cos(lat),y+ry*cos(t)*cos(lat),z+rz*sin(lat))
                      for t in (i*2*pi/n for i in range(n))]
                     for lat in (-1.53,-1.15,-.65,0,.65,1.15,1.53)],mat)

    def rounded(self,x,y,z,width,depth,height,mat,corner=.012):
        def outline(scale,zz):
            pts=[]
            for i in range(4):
                angle0=i*pi/2
                cx=(1 if i in (0,3) else -1)*(width/2-corner)
                cy=(1 if i in (0,1) else -1)*(depth/2-corner)
                for k in range(6):
                    a=angle0+k*pi/10
                    pts.append((x+scale*(cx+corner*cos(a)),y+scale*(cy+corner*sin(a)),zz))
            return pts
        bevel=min(height/5,.002)
        self.surface([outline(.98,z),outline(1,z+bevel),outline(1,z+height-bevel),outline(.98,z+height)],mat)

    def object(self,name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        mats = list(dict.fromkeys(self.labels))
        for m in mats: mesh.materials.append(material(m))
        for poly, m in zip(mesh.polygons,self.labels):
            poly.material_index = mats.index(m)
            poly.use_smooth = len(poly.vertices)<=4
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        uv = mesh.uv_layers.new(name='Textile grain')
        for face in mesh.polygons:
            nx,ny,nz = map(abs,face.normal)
            for i in face.loop_indices:
                x,y,z=mesh.vertices[mesh.loops[i].vertex_index].co
                uv.data[i].uv = ((x if ny>=nx or nz>nx else y)*38,
                                 (z if nz<max(nx,ny) else y)*38)
        ob = bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(ob)
        return ob


def interpolate(profile, steps):
    """Locally eased radial change: preserves the break at cuffs and hems."""
    result=[]
    for a,b in zip(profile,profile[1:]):
        for j in range(steps):
            f=j/steps
            result.append(tuple(x*(1-f)+y*f for x,y in zip(a,b)))
    return result+[profile[-1]]


def shell(m, profile, fabric, folds=.006, freq=9, opening=0, twist=.13, extra=None):
    # Rows contain height, horizontal radius, depth radius, center X, center Y.
    rings = []
    for z,rx,ry,cx,cy in interpolate(profile,3 if m.detail=='high' else 2):
        row=[]
        gap = opening(z) if callable(opening) else opening
        for i in range(m.n+bool(opening)):
            a = (gap+(2*pi-2*gap)*i/m.n) if opening else 2*pi*i/m.n
            k=sin(freq*a + twist*sin(5*z+a)+1.15*z)+.48*sin((freq-3)*a-4*z+.8)
            dx,dy,dz=extra(a,z) if extra else (0,0,0)
            row.append((cx+(rx+folds*k)*sin(a)+dx,cy-(ry+folds*k)*cos(a)+dy,z+dz))
        rings.append(row)
    if opening:
        m.surface(rings,fabric,wrap=False,cap=False)
        # A narrow return reproduces the front edge of a tailored cloth.
        for idx in (0,-1):
            m.pipe([r[idx] for r in rings],.0025,fabric)
    else:
        m.surface(rings,fabric,cap=False)
        # Return the cut edge inwards so cuffs and necklines are hollow.
        for edge,ward in ((rings[0],-1),(rings[-1],1)):
            cx=sum(p[0] for p in edge)/len(edge);cy=sum(p[1] for p in edge)/len(edge)
            lip=[(cx+(x-cx)*.978,cy+(y-cy)*.978,z+ward*.004) for x,y,z in edge]
            m.surface([edge,lip],fabric,cap=False)
    return rings


def profile(rows):
    return [(z,x,y,0,0) for z,x,y in rows]


def tailoring(m,key,inner_layer=False):
    fabrics={'blazer':'Midnight worsted','coat':'Camel wool','formal':'Ivory poplin','casual':'Chalk linen',
             'sweater':'Oat cashmere','cardigan':'Stone merino'}
    f=fabrics[key]
    tailored=key in ('blazer','coat')
    knit=key in ('sweater','cardigan')
    openfront=key in ('blazer','coat','cardigan')
    L={'coat':1.06,'blazer':.69,'formal':.65,'casual':.64,'cardigan':.60,'sweater':.56}[key]
    hip=.249 if key in ('coat','sweater','casual') else .216
    depth=.11 if knit or tailored else .087
    body=profile([(.049,.069,.048),(.025,.122,.063),(.004,.197,.073),
                  (-.034,.215,.086),(-.124,.212,depth),(-.205,.195,depth*.99),
                  (-.32,.192 if knit else .173,depth*.88),(-.415,hip*.89,depth*.88),
                  (-L+.044,hip,depth*.89),(-L,hip*.985,depth*.87)])
    def hem(a,z):
        bottom=max(0,(-z-L+.12)/.12)
        cut=.056*max(0,cos(a))**13 if tailored else 0
        tail=-.027*cos(2*a) if key in ('casual','formal') else 0
        ease=max(0,min(1,(-z+.015)/.17))
        ribbing=(.0034*cos(36*a) if knit else 0)*max(0,min(1,(-z-L+.071)/.018))
        grain=ease*.004*sin(7*a+3*z+.75*sin(z*8))
        return (grain+ribbing)*sin(a),-(grain+ribbing)*cos(a),bottom*(cut+tail+.007*sin(5*a+.8))
    if key=='blazer':
        def gap(z):
            return .095+.57*max(0,min(1,(z+.32)/.32))+.15*max(0,(-z-.38)/.32)
    else:
        gap=.16 if openfront else 0
    shell(m,body,f,.0045 if tailored else .008,10,opening=gap,extra=hem)
    rib='Oat rib' if key=='sweater' else 'Stone rib' if knit else f
    if knit:
        # Two twisted stitch columns follow each side of the knitted front.
        for s in (-1,1):
            for offset in (0,.023):
                for phase in (0,pi):
                    points=[]
                    for j in range(51 if m.detail=='high' else 34):
                        t=j/(50 if m.detail=='high' else 33);z=-.069-t*(L-.144)
                        base=next((i for i in range(len(body)-1) if body[i][0]>=z>=body[i+1][0]),len(body)-2)
                        a,b=body[base],body[base+1];q=(z-a[0])/(b[0]-a[0])
                        rx=a[1]*(1-q)+b[1]*q;ry=a[2]*(1-q)+b[2]*q
                        x=s*(.074+offset+.0042*sin(10*pi*t+phase));ang=asin(x/rx)
                        k=sin(10*ang+.13*sin(5*z+ang)+1.15*z)+.48*sin(7*ang-4*z+.8)
                        y=-(ry+.008*k)*cos(ang)+hem(ang,z)[1]-.0018-.0011*cos(10*pi*t+phase)
                        points.append((x,y,z))
                    m.pipe(points,.0018,rib,6)
    for side in (() if inner_layer else (-1,1)):
        sleeve=[(.009,.027,.035,side*.180,.003),(-.025,.077,.076,side*.204,.008),
                (-.104,.071,.068,side*.225,.008),(-.208,.056,.060,side*.247,.003),
                (-.292,.052,.053,side*.262,-.011),(-.327,.057,.050,side*.268,-.020),
                (-.353,.051,.053,side*.274,-.019),(-.398,.055,.048,side*.278,-.029),
                (-.50,.046,.047,side*.283,-.044),(-.562,.042,.045,side*.285,-.055)]
        shell(m,sleeve,f,.003 if tailored else .004,6)
        shell(m,[(-.532,.044,.047,side*.284,-.048),(-.539,.044,.047,side*.284,-.051),
                 (-.573,.042,.045,side*.285,-.057)],rib,.0015,25 if knit else 4)
        if tailored:
            for j in range(3): m.oval(side*.318,-.074,-.548+j*.012,.004,.003,.004,'Dark horn',10)
    if key in ('blazer','coat','formal','casual'):
        # Stand collar around the nape, split across the front neckline.
        shell(m,profile([(.045,.079,.056),(.060,.077,.053),(.077,.068,.045)]),f,.0005,6,opening=.36)
        for s in (-1,1):
            if tailored:
                fac='Blue satin facing' if key=='blazer' else f
                m.patch([(s*x,y,z) for x,y,z in [(.066,-.042,.074),(.146,-.067,.018),(.122,-.083,-.025),
                         (.102,-.090,-.016),(.140,-.089,-.060),(.023,-.104,-.293),(.055,-.101,-.100)]],fac)
                m.patch([(s*.087,-.095,-.343),(s*.166,-.060,-.324),(s*.172,-.061,-.352),(s*.092,-.097,-.373)],f)
            else:
                m.patch([(s*.010,-.067,.058),(s*.060,-.045,.079),(s*.109,-.061,.037),
                         (s*.068,-.095,-.044)],f)
    if key in ('formal','casual'):
        rows=[(.038,-.071),(-.035,-.088),(-.123,-.097),(-.205,-.098),(-.32,-.083),(-.415,-.083),(-L,-.080)]
        m.surface([[(-.013,y-.001,z),(.013,y-.001,z)] for z,y in rows],f,wrap=False,cap=False)
        for z,y in rows[1:]:
            m.oval(.001,y-.004,z+.007,.0048,.0028,.0048,'Pearl',12)
        if key=='casual':
            m.patch([(-.144,-.069,-.115),(-.069,-.093,-.115),(-.066,-.093,-.199),(-.102,-.085,-.214),(-.146,-.066,-.193)],f)
    elif knit:
        shell(m,profile([(.044,.084,.055),(.055,.080,.054),(.067,.074,.052)]),rib,.001,38,opening=.16 if openfront else 0)
        if openfront:
            for z in (-.18,-.27,-.36,-.45,-.54): m.oval(.038,-.104,z,.008,.003,.008,'Horn',12)
    elif key=='coat':
        shell(m,profile([(-.323,.183,.105),(-.374,.189,.104)]),f,.002,7)
        m.rounded(-.006,-.115,-.369,.051,.008,.039,'Brushed brass',.004)
        m.patch([(-.004,-.125,-.337),(.039,-.119,-.344),(.068,-.111,-.474),(.038,-.117,-.492)],f)
    else:
        for z in (-.295,-.365): m.oval(.044,-.099,z,.009,.004,.009,'Horn',16)
        m.pipe([(-.145,-.073,-.129),(-.123,-.085,-.132),(-.093,-.099,-.135)],.0026,'Blue satin facing')


def dress(m,key):
    evening=key=='creamdress'
    f='Champagne silk' if evening else 'Onyx crepe'
    length=1.29 if evening else .95
    bodice=profile([(-.095,.151,.081),(-.119,.169,.098),(-.161,.185,.105),(-.222,.177,.089),
                    (-.316,.143,.074),(-.385,.148,.079),(-.46,.183,.103),
                    (-.523,.202,.111),(-.62,.213,.117),(-length+.13,.31 if evening else .215,.15 if evening else .12),
                    (-length,.374 if evening else .223,.188 if evening else .128)])
    def drape(a,z):
        bottom=max(0,(-z-.42)/(length-.42))
        sweep=bottom*.018*sin(13*a+bottom*.39)+bottom*.01*cos(7*a-bottom*.5)
        neckline=max(0,(z+.16)/.065)
        return sweep*sin(a)+bottom*bottom*.031,-sweep*cos(a),(.027*sin(a-.15)-.042*max(0,cos(a))**8)*neckline+bottom**2*(.012*sin(4*a)+.008*cos(9*a))
    shell(m,bodice,f,.0045 if evening else .0028,11,extra=drape)
    for s in (-1,1):
        width=.017 if evening else .043
        # A ribbon arcs in depth over each invisible shoulder.
        strap=[(-.084,-.147,.130),(-.065,-.064,.135),(-.039,.008,.132),
               (0,.026,.125),(.041,.007,.13),(.067,-.061,.136),(.079,-.133,.13)]
        thick=[]
        for y,z,x in strap:
            thick.append([(s*(x-width),y,z),(s*(x+width),y,z),(s*(x+width),y+.0018,z-.001),(s*(x-width),y+.0018,z-.001)])
        m.surface(thick,f)
    if evening:
        for j in range(3):
            m.pipe([(-.14,-.066,-.133-.019*j),(-.086,-.099,-.169-.019*j),
                    (.011,-.108,-.197-.021*j),(.087,-.081,-.227-.022*j),(.14,-.053,-.245-.022*j)],.0028,f)
    else:
        shell(m,profile([(-.316,.146,.078),(-.340,.145,.079)]),'Onyx crepe',.0015)


def lower(m,key):
    if key=='skirt':
        def pleat(a,z):
            t=max(0,-z/.7)
            p=(.004+t*.016)*(cos(18*a+.68*t)+.32*cos(36*a+1.36*t))
            return p*sin(a),-p*cos(a),.005*t*cos(18*a+.68*t)
        m.n=144 if m.detail=='high' else 108
        shell(m,profile([(0,.15,.078),(-.04,.151,.08),(-.12,.187,.101),(-.205,.219,.125),
                         (-.39,.261,.148),(-.61,.302,.169),(-.69,.319,.174)]),'Bronze plisse',.002,7,extra=pleat)
        shell(m,profile([(.005,.153,.080),(-.009,.154,.081),(-.044,.155,.082)]),'Bronze plisse',.001)
        return
    f='Graphite suiting'
    shell(m,profile([(0,.165,.085),(-.032,.167,.087),(-.108,.190,.102),(-.168,.190,.096),(-.207,.179,.084)]),f,.002,8,extra=lambda a,z:(0,0,max(0,-z-.13)*.54*abs(cos(a))**7))
    shell(m,profile([(.006,.165,.088),(-.031,.169,.090)]),f,.001)
    m.oval(.008,-.092,-.011,.006,.003,.006,'Dark horn',12)
    for s in (-1,1):
        shell(m,[(-.168,.098,.099,s*.094,0),(-.239,.095,.101,s*.100,.004),
                 (-.349,.085,.088,s*.106,.01),(-.527,.074,.073,s*.112,.003),
                 (-.572,.076,.067,s*.116,.003),(-.612,.072,.074,s*.119,0),
                 (-.80,.071,.071,s*.123,-.003),(-.916,.078,.070,s*.126,-.01),
                 (-.947,.077,.071,s*.126,-.008)],f,.0038,5)
        m.pipe([(s*.139,-.057,-.045),(s*.158,-.066,-.099),(s*.175,-.049,-.15)],.0023,f)
        m.pipe([(s*.105,-.101,-.23),(s*.111,-.089,-.40),(s*.113,-.073,-.53),
                (s*.12,-.079,-.62),(s*.126,-.088,-.94)],.0018,f)


def bag(m):
    f='Espresso calfskin'
    rows=[]
    for z,rx,ry in [(0,.134,.057),(.012,.149,.061),(.044,.151,.063),(.145,.139,.054),(.184,.128,.047),(.195,.12,.04)]:
        row=[]
        for i in range(48):
            a=2*pi*i/48
            def power(v): return (1 if v>=0 else -1)*abs(v)**.38
            row.append((rx*power(sin(a)),-ry*power(cos(a)),z))
        rows.append(row)
    m.surface(rows,f)
    for s in (-1,1):
        m.pipe([(s*.129,-.052,.018),(s*.130,-.054,.050),(s*.123,-.050,.141),(s*.113,-.045,.177)],.0022,'Parchment lining')
        for yy in (-.045,.045):
            x=s*.078
            m.oval(x,yy,.185,.014,.006,.012,'Brushed brass',14)
    for yy in (-.045,.045):
        m.pipe([(.076*cos(t*pi/30),yy+.006*sin(t*pi/30),.188+.106*sin(t*pi/30)) for t in range(31)],.0075,f,10)
    m.patch([(-.119,-.049,.178),(.119,-.049,.178),(.101,-.064,.104),(0,-.067,.077),(-.101,-.064,.104)],f)
    m.rounded(0,-.069,.087,.031,.006,.017,'Brushed brass',.003)


def shoe(m,key,side,x):
    sneaker=key=='sneakers'
    upper='Chalk calfskin' if sneaker else 'Black nappa' if key=='blackheels' else 'Nude suede'
    sole='Rubber' if sneaker else 'Dark sole'
    heel=.007 if sneaker else .086
    # Along the last from the toe tip through the instep to the heel seat.
    samples=[(-.156,.005,.007,.016),(-.15,.024,.008,.022),(-.132,.043,.009,.028),
             (-.105,.048,.008,.034),(-.076,.048,.008,.044),(-.047,.044,.010,.066),
             (-.021,.038,.016,.085),(.005,.031,.031,.083),(.033,.028,.055,.092),
             (.059,.030,.076,.117),(.081,.031,.083,.134),(.094,.027,.084,.139),(.100,.012,.083,.137)]
    def center(y):
        return x+side*(.006*cos((y+.09)*14)-.003)
    def shoeheight(y,h):
        return .002+.007*abs((y+.027)/.14)**2 if sneaker else h
    outline=[]
    for y,w,bottom,top in samples:
        b=shoeheight(y,bottom)
        outline.append([(center(y)-w,y,b),(center(y)-w,y,b+(.018 if sneaker else .004)),(center(y)+w,y,b+(.018 if sneaker else .004)),(center(y)+w,y,b)])
    m.surface(outline,sole)
    if sneaker:
        for k in range(2):
            m.pipe([(center(y)+w*(1 if k else -1),y,shoeheight(y,h)+.015) for y,w,h,t in samples],.0013,'Chalk calfskin')
    if not sneaker:
        # Tapered stiletto, raked toward the heel seat, with a rubber heel cap.
        shell(m,[(heel,.015,.016,x,.075),(.071,.012,.013,x,.080),(.050,.0076,.008,x,.084),
                 (.009,.0035,.004,x,.087),(.003,.0038,.0042,x,.087)],upper,.0001,3)
        m.rounded(x,.087,0,.0085,.009,.004,'Dark sole',.002)
    upperrows=[]
    for y,w,bottom,top in samples:
        base=shoeheight(y,bottom)+(.017 if sneaker else .004)
        # Each row bends from medial topline over the vamp to lateral topline.
        if sneaker:
            roof=.032+.057*exp(-((y+.007)/.062)**2)+.046*exp(-((y-.078)/.051)**2)
            if y<-.130: roof*=max(.2,(y+.16)/.03)
            cut=min(.76,max(0,(y+.005)/.065))
        else:
            roof=top-base+.015
            cut=min(.90,max(0,(y+.084)/.055))
            if y>.054:
                cut-=max(0,(y-.054)/.046)*.22
        pts=[]
        for i in range(25):
            a=pi*i/24
            cx=center(y)+w*.98*cos(a)
            gap=cut**1.6
            h=(sin(a)**.76)*(1-gap*(1-abs(cos(a))**2.3))+.12
            pts.append((cx,y,base+roof*h))
        upperrows.append(pts)
    # Vamp across the front, genuine opening at the rear of the shoe.
    upto=7 if sneaker else 6
    m.surface(upperrows[:upto],upper,wrap=False,cap=False)
    for idx in (0,-1):
        seam=upperrows[idx];floor=outline[idx][1][2]
        m.surface([seam,[(px,py,floor) for px,py,pz in seam]],upper,False,False)
    for sl in (slice(0,7),slice(18,25)):
        m.surface([r[sl] for r in upperrows[upto-1:]],upper,wrap=False,cap=False)
    m.surface(upperrows[-2:],upper,wrap=False,cap=False)
    m.pipe([r[6] for r in upperrows[upto-1:]]+list(upperrows[-1][7:19])+[r[18] for r in upperrows[upto-1:]][::-1],.0016,upper)
    if sneaker:
        # The tongue sits behind the eyestays. Four actual cords span the throat.
        tongue=upperrows[4:9]
        m.surface([[(px,py,pz+.004) for px,py,pz in row[6:19]] for row in tongue],'Chalk linen',False,False)
        for j in range(5):
            yy=-.067+j*.014
            zz=.064+.041*(j/4)
            m.pipe([(x-.023,yy,zz-.009),(x-.008,yy-.003,zz),(x+.009,yy+.004,zz+.001),(x+.024,yy+.010,zz-.008)],.002,'Ivory poplin')
        for s in (-1,1):
            m.pipe([(center(y)+s*w*.95,y,shoeheight(y,b)+.036) for y,w,b,t in samples[3:10]],.0016,'Rubber')
    else:
        # Soft tan insole is visible through the topline.
        m.surface([[(center(y)-w*.80,y,shoeheight(y,b)+.007),(center(y)+w*.80,y,shoeheight(y,b)+.007)]
                   for y,w,b,t in samples[4:]],'Parchment lining',wrap=False,cap=False)


def small(m,key):
    if key=='folded':
        for j,(w,d,h) in enumerate([(.298,.246,.034),(.310,.250,.030),(.303,.251,.034)]):
            m.rounded(.004*sin(j),0,.002+j*.031,w,d,h,'Oat cashmere',.026)
            m.pipe([(-w*.39,-d*.50,.017+j*.031),(0,-d*.502,.014+j*.031),(w*.38,-d*.502,.015+j*.031)],.0023,'Oat rib')
        return
    if key=='box':
        m.rounded(0,0,0,.26,.19,.121,'Box linen',.009)
        m.rounded(0,0,.120,.265,.195,.02,'Box linen',.008)
        m.rounded(0,-.097,.075,.069,.004,.021,'Brushed brass',.003)
        return
    if key=='belt':
        rows=[]
        for i in range(105):
            a=i/104*3.35*pi
            r=.060+.0027*a
            rows.append([(r*cos(a),r*sin(a),.001),(r*cos(a),r*sin(a),.029),
                         ((r+.003)*cos(a),(r+.003)*sin(a),.029),((r+.003)*cos(a),(r+.003)*sin(a),.001)])
        m.surface(rows,'Espresso calfskin')
        x,y,z=rows[-1][0]
        m.pipe([(x,y,.002),(x-.021,y+.005,.002),(x-.021,y+.005,.033),(x,y,.033),(x,y,.002)],.0025,'Brushed brass')
        return
    rows=[]
    for j in range(49):
        a=j*pi/48*1.82
        radius=.061+.036*sin(a*.58)
        row=[]
        for k in range(13):
            u=k/12-.5
            r=radius+u*.051
            row.append((r*cos(a),r*sin(a),.015+.012*sin(a*2)+.005*cos(9*u+1.2*a)+.012*u))
        rows.append(row)
    m.surface(rows,'Silk scarf',wrap=False,cap=False)
    for p in rows[-1]:
        m.pipe([p,(p[0]+.018,p[1]+.014,p[2]-.004)],.0009,'Silk scarf',5)



def ribbon(m, path, fabric, depth=.002):
    """Fold a finite-width strip along a centerline with a local width vector."""
    rows = []
    for center, half_width in path:
        center = Vector(center)
        width = Vector(half_width)
        points = [center-width, center-width*.46+Vector((0,-depth,0)), center,
                  center+width*.48+Vector((0,-1.4*depth,0)), center+width]
        rows.append(points + [p+Vector((0,depth,0)) for p in reversed(points)])
    m.surface(rows, fabric)


def ruby_dress(m):
    satin = 'Ruby duchess satin'
    # Bias folds turn from the gathered right hip towards the opposite knee.
    rows = []
    steps = 96 if m.detail == 'high' else 64
    shape = profile([(-.121,.161,.082),(-.160,.182,.102),(-.20,.178,.101),
                     (-.254,.164,.087),(-.334,.145,.074),(-.390,.150,.078),
                     (-.473,.185,.097),(-.550,.204,.111),(-.66,.208,.115),
                     (-.78,.207,.116),(-.92,.211,.12),(-1.055,.232,.138),
                     (-1.17,.267,.157),(-1.296,.324,.187)])
    for z, rx, ry, _, _ in interpolate(shape, 3):
        t = max(0, min(1, (-z-.45)/.84))
        neck = max(0, (z+.26)/.139)**1.2
        slit = max(0, (-z-.87)/.426)**1.3
        row=[]
        for i in range(steps+1):
            a = .67+.24*slit+(2*pi-.48*slit)*i/steps
            hip = exp(-((z+.45)/.19)**2)
            ruching = hip*(.006+.006*sin(a)) * sin(71*z+5*sin(a-.45))
            sweep = t*.025*sin(8*a-.85+t*1.5) + .007*t*sin(13*a-.9*t)
            z_neck = neck*(.100*sin(a)-.036*cos(a)**2)
            z_hem = t**3*(.014*sin(5*a-.15)+.045*cos(a-.42))
            row.append(((rx+sweep+ruching)*sin(a)-.028*t*t,
                        -(ry+sweep+ruching)*cos(a)+.028*t*t, z+z_neck+z_hem))
        rows.append(row)
    m.surface(rows,satin,wrap=False,cap=False)
    m.pipe(rows[0],.0028,satin)
    # Narrow edge returns are visible at the slit.
    for i in (0,-1):
        m.pipe([r[i] for r in rows if r[i][2]<-.84],.0019,satin)
    shoulder = []
    for j in range(25):
        a = pi*j/24
        shoulder.append(((.148+.009*sin(a),-.049*cos(a),-.059+.088*sin(a)),
                         (.019+.004*sin(a),0,.002*cos(a))))
    ribbon(m,shoulder,satin,.0018)
    # Pinched, blade-like folds chase the diagonal line of the bodice.
    for index in range(3):
        path=[]
        for j in range(30):
            t=j/29
            a=-1.12+2.38*t
            z=-.144-.019*index+.094*sin(a)-.030*cos(a)**2
            path.append(((.168*sin(a),-.097*cos(a)-.004,z),
                         (0,-.001,.0055*sin(pi*t)**.5+.0005)))
        ribbon(m,path,satin)


def atelier_skirt(m,key):
    leather=key=='leather'
    fabric='Noir lambskin' if leather else 'Mineral blue satin'
    m.n=96 if m.detail=='high' else 64
    if leather:
        shape=profile([(.002,.151,.078),(-.047,.157,.082),(-.110,.180,.094),
                       (-.166,.197,.107),(-.235,.207,.114),
                       (-.33,.222,.118),(-.396,.231,.122)])
    else:
        shape=profile([(.002,.150,.078),(-.055,.157,.082),(-.125,.187,.098),
                       (-.201,.200,.110),(-.303,.198,.111),(-.440,.203,.116),
                       (-.543,.218,.127),(-.654,.254,.140),(-.748,.299,.173)])
    def bias(a,z):
        t=max(0, -z/(.396 if leather else .748))
        f=(.002*sin(5*a+4*z) if leather else .021*t*t*sin(7*a-2*t)+.008*t*t*sin(11*a+2*t))
        hem=(.003*sin(3*a) if leather else .017*sin(7*a-1.6)+.017*cos(2*a))*t**3
        return f*sin(a)-(.004 if leather else .017)*t*t, -f*cos(a), hem
    rings=shell(m,shape,fabric,.0009 if leather else .002,8,extra=bias)
    if leather:
        # Pattern-panel seams stop at the finished hem and fan over the hips.
        for column in (6,m.n-6,25,m.n-25):
            m.pipe([(r[column][0]*1.007,r[column][1]*1.01,r[column][2]) for r in rings],.0015,fabric)
        shell(m,profile([(.008,.151,.080),(.001,.152,.081),(-.042,.157,.084)]),fabric,.0004)
        # Flat brass zipper and slender leather pull sit on the right front.
        slider=[]
        for r in rings[:8]:
            p=r[7]
            slider.append((p[0]*1.014,p[1]*1.025,p[2]-.007))
        m.pipe(slider,.0017,'Brushed brass')
        x,y,z=slider[1]
        m.oval(x,y-.002,z,.004,.0027,.004,'Brushed brass',12)
        ribbon(m,[((x,y-.002,z),(.003,0,0)),((x+.003,y-.009,z-.013),(.003,0,0)),
                  ((x+.005,y-.010,z-.027),(.0035,0,0))],fabric)
    else:
        m.pipe(rings[0],.002,fabric)
        # On the bias, the seam sweeps from side waist towards the back hem.
        seam=[]
        for i,r in enumerate(rings):
            p=r[int(m.n*(.19+.12*i/(len(rings)-1)))]
            seam.append((p[0]*1.006,p[1]*1.006,p[2]))
        m.pipe(seam,.0016,fabric)


def feminine_top(m,key):
    bow=key=='blouse'
    fabric='Ivory silk crepe' if bow else 'Rose silk jersey'
    m.n=64 if m.detail=='high' else 48
    body=profile([(.047,.073,.051),(.023,.134,.061),(.002,.183,.070),
                  (-.048,.196,.083),(-.135,.187,.100),(-.212,.179,.096),
                  (-.290,.162,.086),(-.352,.151,.075),(-.397,.145,.074),
                  (-.429,.137,.069),(-.476,.129,.064)])
    def gather(a,z):
        if bow:
            d=.0047*exp(-((z+.329)/.062)**2)*sin(11*a+z*11)
            return d*sin(a),-d*cos(a),.006*sin(5*a+z*8)
        # Overlapping wrap at the bust and waist gathers under the side knot.
        side=exp(-((sin(a)-.66)/.54)**2)*max(0,cos(a))
        d=side*.009*sin(101*z+4*a)*exp(-((z+.32)/.10)**2)
        neck=max(0,min(1,(z+.259)/.306))
        return d*sin(a),-d*cos(a),-.190*max(0,cos(a))**3*neck**2.5

    rings=shell(m,body,fabric,.0065 if bow else .0018,8,extra=gather)
    for s in (-1,1):
        if bow:
            sleeve=[(.001,.034,.040,s*.162,.001),(-.030,.076,.071,s*.192,.004),
                    (-.083,.086,.076,s*.205,.005),(-.155,.077,.067,s*.221,.003),
                    (-.249,.065,.062,s*.242,-.008),(-.334,.064,.061,s*.254,-.013),
                    (-.424,.064,.059,s*.260,-.028),(-.483,.072,.061,s*.264,-.037),
                    (-.507,.065,.058,s*.265,-.043),(-.530,.040,.042,s*.267,-.048)]
            shell(m,sleeve,fabric,.005,8)
            shell(m,[(-.522,.042,.045,s*.267,-.048),(-.533,.041,.044,s*.268,-.049),
                     (-.577,.040,.043,s*.268,-.052)],fabric,.0008)
            m.oval(s*.295,-.082,-.548,.0045,.003,.0045,'Pearl',12)
        else:
            sleeve=[(.004,.026,.035,s*.161,.006),(-.020,.061,.059,s*.185,.005),
                    (-.060,.066,.064,s*.201,.005),(-.102,.065,.062,s*.213,.002),
                    (-.145,.071,.065,s*.225,-.003),(-.165,.077,.069,s*.231,-.005)]
            shell(m,sleeve,fabric,.0036,7)
    if bow:
        shell(m,profile([(.062,.073,.051),(.041,.078,.055),(.023,.080,.055)]),fabric,.0012)
        # Bow loops are swept hollow ribbons, tied at a small pinched center.
        for s in (-1,1):
            loop=[]
            for i in range(39):
                a=2*pi*i/38
                center=(s*(.011+.057*(1-cos(a))),-.070-.020*sin(a)-.011*(1-cos(a)),
                        .026+.012*sin(a)+.017*(1-cos(a)))
                loop.append((center,(0,.002*cos(a),.010+.009*(1-cos(a))*.5)))
            ribbon(m,loop,fabric)
            tail=[]
            for i in range(25):
                t=i/24
                x=s*(.012+.056*t+.014*sin(t*pi))
                y=-.080-.033*sin(t*pi*.6)-.006*sin(t*2*pi+s)
                z=.026-t*(.190 if s<0 else .153)
                tail.append(((x,y,z),(.012+.010*t,.005*sin(pi*t),s*.006*t)))
            ribbon(m,tail,fabric)
        m.oval(0,-.078,.026,.018,.014,.016,fabric)
        for z in (-.180,-.230,-.280,-.330):
            y=-.099 if z>-.25 else -.090 if z>-.30 else -.083
            m.oval(0,y-.002,z,.0042,.0026,.0042,'Pearl',12)
    else:
        # The neckline and crossing front edge share the same surface envelope.
        m.pipe(rings[0],.0025,fabric)
        edge=[]
        sampled_body=interpolate(body,3 if m.detail=='high' else 2)
        for row, (z,*_) in zip(rings,sampled_body):
            if z>.003 or z<-.353:
                continue
            t=(.003-z)/.356
            column=((-.195+.374*t)*m.n) % m.n
            left=int(column)
            point=Vector(row[left]).lerp(Vector(row[(left+1)%m.n]),column-left)
            edge.append(((point.x,point.y-.003,point.z),(.005,.001,-.004)))
        ribbon(m,edge,fabric)
        # Narrow waist sash and two tapered ends at the side knot.
        shell(m,profile([(-.341,.155,.080),(-.36,.152,.078),(-.382,.149,.078)]),fabric,.002,8)
        m.oval(.135,-.051,-.363,.019,.016,.018,fabric)
        for j in range(2):
            tie=[]
            for i in range(17):
                t=i/16
                tie.append(((.137+.047*t-.014*j*t,-.055-.03*sin(t*pi*.6),-.363-(.092+j*.048)*t),
                            (.010+.006*t,.003*sin(t*pi),.003)))
            ribbon(m,tie,fabric)


def build_asset(key,detail='high',single_shoe=None,inner_layer=False):
    m=ClothMesh(detail)
    if key in ('blazer','coat','formal','casual','sweater','cardigan'):
        tailoring(m,key,inner_layer)
    elif key in ('creamdress','blackdress'): dress(m,key)
    elif key in ('skirt','trousers'): lower(m,key)
    elif key in ('blackheels','nudeheels','sneakers'):
        for side in ((-1,1) if single_shoe is None else (single_shoe,)):
            shoe(m,key,side,side*.092)
    elif key=='ruby': ruby_dress(m)
    elif key in ('leather','midi'): atelier_skirt(m,key)
    elif key in ('blouse','wraptop'): feminine_top(m,key)
    elif key=='bag': bag(m)
    else: small(m,key)
    suffix=('_Left' if single_shoe==-1 else '_Right') if single_shoe else ''
    return m.object(NAMES[key]+suffix)


LOOKS={
    'ruby-evening':[('ruby',0,0,1.50,1.0),('blackheels',0,0,0,1.0)],
    'business':[('formal',0,.012,1.496,.92),('blazer',0,-.008,1.520,1.0),('trousers',0,.017,1.034,1.0),('blackheels',0,0,0,1.0)],
    'elegance':[('creamdress',0,.005,1.50,1.0),('nudeheels',0,0,0,1.0),('bag',.34,-.016,.575,.92)],
    'casual':[('sweater',0,0,1.47,1.0),('skirt',0,.004,1.015,1.02),('sneakers',0,-.008,0,1.05)],
    'rediscover':[('blackdress',0,.01,1.47,.98),('cardigan',0,0,1.48,1.02),('bag',.342,-.021,.52,.94),('blackheels',0,-.01,0,1.0)],
}


# One assembly per choice. The curated separates presets reference these same files.
for top in ('blouse', 'wraptop'):
    for bottom in ('leather', 'midi', 'skirt'):
        LOOKS[f'mix-{top}-{bottom}'] = [
            (top,0,0,1.478,1.0), (bottom,0,.002,1.042,1.0),
            ('blackheels',0,-.006,0,1.0)]


def export_assets(output_dir, wanted=None):
    folder=Path(output_dir)
    for sub in ('looks','items'): (folder/sub).mkdir(parents=True,exist_ok=True)
    def export(objects, dest):
        bpy.ops.object.select_all(action='DESELECT')
        for ob in objects: ob.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,
                                  export_tangents=False,export_animations=False)
        for ob in objects:
            mesh=ob.data
            bpy.data.objects.remove(ob,do_unlink=True)
            bpy.data.meshes.remove(mesh)
    for key in NAMES:
        if wanted and key not in wanted: continue
        objs=[build_asset(key,'low',s) for s in (-1,1)] if key in ('sneakers','blackheels','nudeheels') else [build_asset(key,'low')]
        export(objs,folder/'items'/f'{key}.glb')
    for name, items in LOOKS.items():
        if wanted and name not in wanted: continue
        objs=[]
        for key,x,y,z,scale in items:
            ob=build_asset(key,'low',inner_layer=name=='business' and key=='formal')
            ob.location=(x,y,z);ob.scale=(scale,scale,scale)
            # Keep the shirt tucked within the suit silhouette.
            if name=='business' and key=='formal':
                ob.scale.x*=.92;ob.scale.y*=.94
            if name=='rediscover' and key=='blackdress':
                ob.scale.x*=.84;ob.scale.y*=.77
            objs.append(ob)
        export(objs,folder/'looks'/f'{name}.glb')


if __name__=='__main__':
    wanted = set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else None
    export_assets(ROOT/'public'/'models', wanted)
