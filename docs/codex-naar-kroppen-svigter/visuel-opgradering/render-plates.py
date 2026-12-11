"""Orthographic educational tissue sections, rendered with Blender 4.3.

Coordinates are defined in the same 460 × 340 atlas view as the web layer.
Depth is modeled independently so sections retain fixed landmarks when their
histology changes. Use: blender -b -t 3 -P kinetic-render.py -- output key…
"""
import argparse
import math
import os
import random
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

SCALE = .021


def xyz(p):
    x, y = p[:2]
    depth = p[2] if len(p) > 2 else 0
    return ((x - 230) * SCALE, depth, (170 - y) * SCALE)


def rgb(code):
    vals = [int(code[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in vals], 1)


def material(name, dark, light, rough=.42, bump=.14, scale=18, subsurface=.03):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgb(light)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Subsurface Weight'].default_value = subsurface
    position = nodes.new('ShaderNodeTexCoord')
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 4
    noise.inputs['Roughness'].default_value = .73
    mat.node_tree.links.new(position.outputs['Object'], noise.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .2
    ramp.color_ramp.elements[0].color = rgb(dark)
    ramp.color_ramp.elements[1].position = .82
    ramp.color_ramp.elements[1].color = rgb(light)
    mat.node_tree.links.new(noise.outputs['Fac'], ramp.inputs[0])
    mat.node_tree.links.new(ramp.outputs[0], shader.inputs['Base Color'])
    normal = nodes.new('ShaderNodeBump')
    normal.inputs['Strength'].default_value = bump
    normal.inputs['Distance'].default_value = .075
    mat.node_tree.links.new(noise.outputs['Fac'], normal.inputs['Height'])
    mat.node_tree.links.new(normal.outputs[0], shader.inputs['Normal'])
    return mat


def atlas_materials():
    return {
        'background': material('Petrol backdrop', '061a22', '0e3943', .95, .008, .62),
        'cortex': material('Cortical bone', '987849', 'ffedc5', .46, .22, 32),
        'osteoid': material('New osteoid', 'bd7453', 'edb794', .4, .14, 33),
        'trab': material('Mineralised trabeculae', 'bd996b', 'fff1cb', .39, .21, 64),
        'sub': material('Subchondral cut', '97764d', 'e4c78c', .53, .28, 38),
        'marrow': material('Marrow and adipose matrix', '492125', 'ac644e', .55, .3, 25, .08),
        'fat': material('Marrow adipose tissue', '7d4631', 'e3a165', .57, .15, 23, .09),
        'cart': material('Hyaline cartilage', '466f77', 'c5e2db', .23, .15, 34, .12),
        'fray': material('Damaged cartilage', '3b6974', '9dbeb5', .42, .24, 45, .05),
        'meniscus': material('Meniscal fibrocartilage', '657b79', 'd4c9a7', .41, .18, 30),
        'capsule': material('Fibrous capsule', '674841', 'bc967f', .46, .18, 37),
        'syn': material('Normal synovium', '805854', 'c98579', .37, .16, 34, .09),
        'inflamed': material('Inflamed synovium', '6e292c', 'db7865', .36, .34, 41, .09),
        'vessel': material('Capillary', '6e1d29', 'c85958', .32, .12, 48, .06),
        'ligament': material('Ligament and tendon', 'ad8b71', 'ead5b4', .4, .22, 49),
        'annulus': material('Annulus outer lamellae', '4c7379', '9fc2be', .38, .2, 29),
        'nucleus': material('Nucleus pulposus', '6d9891', 'c1d9bf', .29, .16, 27, .12),
        'prolapse': material('Displaced disc material', '88443c', 'd1927c', .36, .2, 34, .1),
        'nerve': material('Nerve bundles', 'b28152', 'f6d69a', .36, .15, 41),
        'dura': material('Dural lining', '382c36', '85626f', .49, .19, 34),
        'gray': material('Spinal gray matter', '8d585f', 'd9a09b', .47, .2, 27, .1),
        'skin': material('Skin', 'a37565', 'd8ad92', .43, .14, 48, .13),
        'dermatome': material('Dermatome tint', '4c7775', '7cb7ae', .45, .14, 48, .08),
        'cell': material('Cell membrane and cytoplasm', '8c414d', 'd38d83', .37, .22, 42, .12),
        'blast': material('Osteoblast cytoplasm', '456d71', 'a5c5b7', .34, .19, 42, .12),
        'nuc': material('Cell nucleus', '573b5b', '9d688a', .33, .13, 46, .08),
        'fiber': material('Collagen fibrils', '427e81', 'a0ccc4', .39, .15, 37),
        'matrix': material('Extracellular matrix', '274d54', '568686', .33, .27, 38, .13),
        'amber': material('Scientific highlight', 'bd7e32', 'ffdc9b', .45, .08, 24),
    }


def smooth(points, closed=True, subdivisions=5):
    n = len(points)
    vector = [Vector(point) for point in points]
    get = (lambda i: vector[i % n]) if closed else (lambda i: vector[min(max(i, 0), n - 1)])
    output = []
    for i in range(n if closed else n - 1):
        a, b, c, d = (get(i + j) for j in (-1, 0, 1, 2))
        for k in range(subdivisions):
            t = k / subdivisions
            output.append(tuple(.5 * ((2 * b) + (-a + c) * t
                + (2 * a - 5 * b + 4 * c - d) * t * t
                + (-a + 3 * b - 3 * c + d) * t ** 3)))
    if not closed:
        output.append(points[-1])
    return output


def mesh(name, coordinates, faces, mat, shade=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(coordinates, [], faces)
    data.update()
    bm = bmesh.new()
    bm.from_mesh(data)
    if bm.faces:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    if shade:
        for poly in data.polygons:
            poly.use_smooth = len(poly.vertices) == 4
    return obj


def solid(name, points, mat, front=-.22, back=.65, bevel=.05, steps=5):
    section = smooth(points, subdivisions=steps)
    cx = sum(x for x, _ in section) / len(section)
    cy = sum(y for _, y in section) / len(section)
    layers = [(front, 1 - bevel), (front+.085, 1), ((front+back)*.43, 1.025),
              (back-.075, 1), (back, 1 - bevel)]
    count = len(section)
    vertices = [xyz((cx+(x-cx)*ratio, cy+(y-cy)*ratio, depth))
                for depth, ratio in layers for x, y in section]
    faces = [list(range(count - 1, -1, -1))]
    for j in range(len(layers) - 1):
        for i in range(count):
            nxt = (i+1) % count
            faces.append((j*count+i, j*count+nxt, (j+1)*count+nxt, (j+1)*count+i))
    faces.append(list(range((len(layers)-1)*count, len(layers)*count)))
    return mesh(name, vertices, faces, mat)


def rim(name, outer, inner, mat, depths=(-.39, .15, .95)):
    out = smooth(outer)
    inside = smooth(inner)
    n = len(out)
    front, middle, rear = depths
    rings = [(out, middle), (out, rear), (inside, rear), (inside, front), (out, front)]
    verts = [xyz((x,y,z)) for points,z in rings for x,y in points]
    faces = [(j*n+i,j*n+(i+1)%n, ((j+1)%len(rings))*n+(i+1)%n,
              ((j+1)%len(rings))*n+i) for j in range(len(rings)) for i in range(n)]
    return mesh(name,verts,faces,mat)


def tubes(name, paths, mat, radius=.052, resolution=3):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = resolution
    curve.resolution_u = 1
    curve.use_fill_caps = True
    for path in paths:
        spline = curve.splines.new('POLY')
        spline.points.add(len(path)-1)
        for point, p in zip(spline.points,path):
            point.co = (*xyz(p), 1)
            if len(p) >= 4:
                point.radius = p[3]
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


def ellipsoid(name, x, y, depth, rx, ry, rz, mat, tilt=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=xyz((x,y,depth)))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (rx*SCALE, rz, ry*SCALE)
    obj.rotation_euler[1] = tilt
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth=True
    return obj


def band(name, line, widths, material, front=-.43, back=.23):
    outer, inner = [], []
    for i, (x, y) in enumerate(line):
        prev = line[max(i-1, 0)]
        nxt = line[min(i+1, len(line)-1)]
        v = Vector((nxt[0]-prev[0], nxt[1]-prev[1])).normalized()
        w = widths[i] / 2 if isinstance(widths, (list, tuple)) else widths / 2
        outer.append((x-v.y*w,y+v.x*w))
        inner.append((x+v.y*w,y-v.x*w))
    return solid(name, outer+inner[::-1], material, front, back, bevel=.012, steps=3)


def inside(x,y,polygon):
    hit=False
    for (a,b),(c,d) in zip(polygon,polygon[1:]+polygon[:1]):
        if (b>y) != (d>y) and x < (c-a)*(y-b)/(d-b)+a:
            hit = not hit
    return hit


def fracture_gap(x):
    return 183 + max(0, 209-x)*.39 + 5*math.sin(x*.17)


FEMUR = [(223,319),(221,256),(211,204),(193,174),(162,148),(128,150),(105,133),
         (94,104),(102,78),(125,60),(152,55),(180,63),(199,81),(209,104),
         (230,118),(247,110),(260,93),(281,88),(305,100),(318,129),(315,160),
         (300,185),(297,220),(293,268),(294,319)]
FEMUR_IN = [(238,315),(234,256),(224,199),(203,169),(165,136),(130,140),(114,128),
            (105,105),(112,85),(130,71),(152,66),(176,73),(189,88),(199,113),
            (224,129),(250,121),(269,103),(282,99),(301,110),(309,131),(305,154),
            (289,178),(283,219),(279,270),(278,315)]


def bone(m, n):
    rng = random.Random(138)
    rim('Cortex surrounding cancellous section',FEMUR,FEMUR_IN,m['cortex'])
    solid('Marrow bed',FEMUR_IN,m['marrow'],.44,1.30)
    for i in range(90):
        x,y=rng.uniform(107,305),rng.uniform(67,313)
        if inside(x,y,FEMUR_IN):
            ellipsoid('Marrow adipocyte lobule',x,y,.37,rng.uniform(3,8),rng.uniform(4,8),.12,m['fat'])
    nodes={}
    for layer in range(4):
        for row in range(22):
            for col in range(20):
                x=102+col*11.3+(row%2)*4.5+rng.uniform(-4.2,4.2)
                y=63+row*11.1+rng.uniform(-4.3,4.3)
                if inside(x,y,FEMUR_IN):
                    nodes[layer,row,col]=(x,y,.35-layer*.21+rng.uniform(-.075,.075))
    links=[]
    weights=[.050,.042,.030,.029,.060]
    missing=[.15,.29,.51,.56,.11]
    for key,p in nodes.items():
        z,row,col=key
        offsets=[(0,0,1),(0,1,1 if row%2 else 0),(0,1,0 if row%2 else -1),
                 (1,0,0),(1,1,0),(1,0,-1)]
        for dz,dr,dc in offsets:
            q=nodes.get((z+dz,row+dr,col+dc))
            draw=rng.random()
            r=rng.uniform(.65,1.33)*(1 if dz==0 else .7)
            if q is None or draw<missing[n] or (n==3 and
                    (p[1]-fracture_gap(p[0]))*(q[1]-fracture_gap(q[0]))<0):
                continue
            center=tuple((a+b)*.5+rng.uniform(-.55,.55) if i<2 else (a+b)*.5+rng.uniform(-.036,.036)
                         for i,(a,b) in enumerate(zip(p,q)))
            links.append([(*p,r*.65),(*center,r),(*q,r*.68)])
    tubes('Remodeled depth-resolved cancellous network',links,m['trab'],weights[n],2)
    if n in (1,2,3):
        for i in range((5,21,32,36)[n]):
            p=FEMUR[rng.randrange(len(FEMUR))]
            q=FEMUR_IN[FEMUR.index(p)]
            x=(p[0]+q[0])*.5 + rng.uniform(-5,5)
            y=(p[1]+q[1])*.5 + rng.uniform(-5,5)
            ellipsoid('Intracortical pore in cut rim',x,y,-.398,rng.uniform(.55,1.8),rng.uniform(1,2.1),.012,m['marrow'])
    if n==3:
        crack=[(181,fracture_gap(181)),(199,fracture_gap(199)),(214,fracture_gap(214)),
               (235,fracture_gap(235)),(257,fracture_gap(257)),(289,fracture_gap(289)),(313,fracture_gap(313))]
        band('Fracture with oblique cortical interruption',crack,[3,4,3.8,5,4,3.5,2],m['marrow'],-.59,-.41)


def shifted(points, angle, cx=251, cy=159):
    sine,cosine=math.sin(angle),math.cos(angle)
    return [(cx+(x-cx)*cosine-(y-cy)*sine,cy+(x-cx)*sine+(y-cy)*cosine) for x,y in points]


def subcortex(m, outline, seed=3):
    solid('Marrow in cancellous interior',outline,m['marrow'],-.307,-.22)
    rng=random.Random(seed)
    nodes={}
    for row in range(52):
        for col in range(47):
            x=133+col*4.25+(row%2)*2+rng.uniform(-1.6,1.6)
            y=23+row*5.7+rng.uniform(-1.9,1.9)
            if inside(x,y,outline) and inside(x+2,y,outline) and inside(x-2,y,outline):
                nodes[row,col]=(x,y,-.326+rng.uniform(-.026,.018))
    links=[]
    for (row,col),p in nodes.items():
        for offset in [(0,1),(1,row%2),(1,row%2-1)]:
            q=nodes.get((row+offset[0],col+offset[1]))
            if q is None or rng.random() < .18: continue
            r=rng.uniform(.49,1.14)
            links.append([(*p,r),(*q,r*rng.uniform(.8,1.08))])
    tubes('Organic cancellous mesh inside cut bone',links,m['trab'],.025,2)
    border=smooth(outline,True,6)
    tubes('Transition to cortical bone',[[(*p,-.322,.65) for p in border+border[:1]]],
          m['sub'],.028,2)


def knee(m,n,bent=False,syn=False):
    a=math.radians(12 if bent else 0)
    upper=[(202,26),(253,26),(257,65),(265,93),(294,109),(312,127),(315,142),
           (300,153),(274,157),(248,153),(224,159),(198,155),(180,144),(177,130),
           (184,104),(200,82)]
    lower=[(169,203),(191,198),(214,201),(232,203),(253,200),(280,199),(303,202),
           (322,210),(314,228),(292,246),(276,268),(272,315),(211,315),(209,272),
           (194,247),(169,238),(162,220)]
    solid('Distal femur with condylar curvature',shifted(upper,a),m['cortex'],-.25,1.12)
    subcortex(m,shifted([(211,32),(246,32),(250,75),(260,101),(292,117),(307,135),
                          (295,146),(270,149),(249,145),(224,151),(201,146),
                          (187,134),(194,106),(210,81)],a))
    solid('Proximal tibia and tuberosity',lower,m['cortex'],-.26,1.03)
    subcortex(m,[(176,209),(212,209),(239,211),(262,207),(296,209),(311,215),
                  (303,226),(283,241),(266,267),(264,309),(219,309),(217,269),
                  (202,242),(179,233),(170,223)],seed=6)
    topCart=[(180,137),(190,150),(207,156),(226,159),(246,155),(262,155),(284,157),(302,151),(314,142)]
    lowCart=[(168,207),(189,202),(212,203),(229,205),(246,204),(267,201),(291,202),(309,207),(321,213)]
    cartilage=[8.5,8,7.8,8,8,8,8,7,5]
    if n:
        cartilage=[6,7,6,5,3.5,4,5,6,4] if n==1 else [5,5,3.8,1.9,1,2,3.2,5,4]
    band('Femoral articular cartilage',shifted(topCart,a),cartilage,m['cart' if n<2 else 'fray'],-.40,.73)
    band('Tibial articular cartilage',lowCart,cartilage[::-1],m['cart' if n<2 else 'fray'],-.39,.68)
    solid('Posterior meniscal wedge',[(287,193),(305,179),(318,180),(322,197),(311,201)],
          m['meniscus'],-.31,.87)
    solid('Anterior meniscal wedge',[(165,194),(167,179),(183,183),(203,197),(176,200)],
          m['meniscus'],-.30,.75)
    patella=shifted([(138,94),(151,96),(157,112),(152,133),(138,150),(122,143),(116,126),(121,108)],a)
    solid('Anterior patella',patella,m['cortex'],-.34,.64)
    band('Patellar cartilage',shifted([(149,100),(155,111),(150,132),(140,145)],a),
         [2,6,6,2],m['cart'],-.39,.52)
    band('Quadriceps tendon',shifted([(141,98),(154,77),(167,50),(178,29)],a),[9,11,13,16],m['ligament'],.10,.66)
    band('Patellar ligament',[(137,144),(140,170),(151,202),(181,241)],[10,10,9,7],m['ligament'],.12,.64)
    band('Cruciate fibers behind the section',[(231,149),(241,159),(252,177),(257,199)],[6,9,8,7],m['ligament'],.46,.86)
    band('Capsular attachment',[(168,117),(146,148),(139,175),(143,197),(161,219)],[6,7,7,7,6],m['capsule'],.015,.74)
    band('Posterior capsule',[(302,117),(330,143),(343,174),(340,201),(321,225)],[6,8,8,7,6],m['capsule'],.01,.71)
    band('Anterior subsynovial fold',[(169,132),(154,156),(150,177),(155,194),(166,211)],7 if syn else 4,
         m['inflamed' if syn else 'syn'],-.28,.27)
    band('Posterior synovial fold',[(309,139),(324,153),(332,174),(329,199),(319,214)],9 if syn else 4,
         m['inflamed' if syn else 'syn'],-.28,.29)
    if n>=2:
        solid('Marginal tibial osteophyte',[(310,211),(323,206),(333,207),(325,217),(310,220)],
              m['cortex'],-.35,.67,steps=4)
        solid('Distal marginal osteophyte',shifted([(176,143),(164,147),(157,157),(182,154)],a),
              m['cortex'],-.31,.63,steps=4)
        band('Denser remodeled subchondral plate',[(190,220),(214,218),(238,219),(266,216),(291,218)],
             [1,3,7 if n==3 else 4,6,1],m['cortex'],-.355,-.31)
    if syn:
        vessel_fan(m,[(154,159),(153,170),(155,184),(327,163),(333,181),(332,191)],19)


def vessel_fan(m,sites,seed):
    rng=random.Random(seed)
    branches=[]
    for x,y in sites:
        a=(x+rng.uniform(-2,1),y-6,-.41)
        b=(x,y,-.51)
        branches.append([a,b,(x+rng.uniform(-2,4),y+6,-.52,.62)])
        for k in range(2):
            end=(x+rng.uniform(-6,7),y+rng.uniform(-4,7),-.54,.30)
            branches.append([(*b,.6),end])
    tubes('Forked sublining capillary loops',branches,m['vessel'],.022,2)


def finger(m,n):
    head=[(211,22),(253,19),(264,54),(272,87),(295,112),(304,133),(299,150),
          (277,162),(240,164),(208,153),(190,135),(188,111),(201,83)]
    phal=[(197,210),(206,196),(232,192),(256,191),(284,198),(292,211),(278,227),
          (262,265),(254,316),(219,314),(218,267),(211,235)]
    if n>=2:
        head[6:8]=[(299,140),(290,145),(298,152),(276,162)]
    solid('Metacarpal head',head,m['cortex'],-.28,.96)
    subcortex(m,[(217,28),(249,28),(258,70),(269,99),(288,121),(294,136),
                 (275,151),(244,154),(215,145),(200,129),(199,114),(211,82)],seed=8)
    solid('Proximal phalanx with slightly concave articular base',phal,m['cortex'],-.26,.91)
    subcortex(m,[(207,214),(223,203),(249,199),(277,205),(281,217),(265,240),
                 (253,266),(248,309),(225,307),(224,269),(217,235)],seed=9)
    t=[(191,134),(199,147),(215,156),(237,164),(255,164),(275,161),(292,155),(301,147)]
    b=[(199,205),(212,197),(230,193),(253,192),(278,197),(289,204)]
    band('Metacarpal hyaline cap',t,[3,7,8,8,8,8,5,2] if n<2 else [2,4,6,7,8,6,3,1],
         m['cart'],-.42,.61)
    band('Phalangeal hyaline cap',b,[2,6,7,7,5,2],m['cart'],-.42,.61)
    band('Collateral fibrous capsule',[(191,111),(171,131),(160,169),(161,198),(180,221),(202,231)],
         7,m['capsule'],.04,.70)
    band('Dorsal capsule',[(291,112),(311,126),(332,164),(328,194),(312,212),(282,232)],
         7,m['capsule'],.03,.72)
    wide=[3,4,4,3,2] if n==0 else [5,7,9,7,4] if n==1 else [6,12,16,15,8]
    band('Palmar synovial lining',[(189,131),(169,151),(170,178),(177,201),(202,216)],wide,
         m['syn' if not n else 'inflamed'],-.34,.27)
    band('Dorsal synovial lining',[(300,132),(315,150),(321,175),(312,195),(288,211)],wide,
         m['syn' if not n else 'inflamed'],-.34,.29)
    if n>=2:
        solid('Invasive marginal pannus next to cartilage',
              [(176,177),(168,155),(172,144),(188,146),(208,156),(224,169),(207,168),
               (192,162),(184,169),(188,181),(202,190),(187,201)],
              m['inflamed'],-.56,.51)
        solid('Vascular pannus bordering marginal erosion',
              [(313,150),(325,160),(321,184),(307,195),(286,194),(292,176),(281,163),(301,161)],
              m['inflamed'],-.53,.39)
        vessel_fan(m, [(177,157),(177,173),(185,187),(317,161),(315,175),(304,186)],34)
    if n==3:
        band('Dense capsular fibrosis',[(172,145),(165,174),(171,202),(187,218)],[6,10,12,8],
             m['capsule'],-.55,-.33)


def vertebra(m, y, i):
    x=165+i*4
    wide=97+i*4
    points=[(x+2,y+2),(x+15,y+1),(x+35,y+4),(x+wide-24,y+3),
            (x+wide-7,y),(x+wide,y+8),(x+wide-3,y+17),(x+wide-7,y+24),
            (x+wide-25,y+27),(x+25,y+25),(x+9,y+29),(x-1,y+21),(x-4,y+12)]
    solid('Lumbar vertebral body',points,m['cortex'],-.16,.89,bevel=.065)
    solid('Cut faces of trabecular bodies',
          [(x+6,y+7),(x+35,y+6),(x+wide-13,y+7),(x+wide-8,y+13),
           (x+wide-15,y+22),(x+19,y+22),(x+6,y+20)],m['sub'],-.24,-.14)
    solid('Pedicle, lamina and spinous process',
          [(x+wide-3,y+9),(x+wide+11,y+4),(x+wide+25,y+9),(x+wide+34,y+15),
           (x+wide+44,y+19),(x+wide+65,y+12),(x+wide+79,y+5),(x+wide+88,y+5),
           (x+wide+80,y+16),(x+wide+64,y+26),(x+wide+44,y+28),
           (x+wide+32,y+35),(x+wide+24,y+29),(x+wide+15,y+24),(x+wide+5,y+20)],
          m['cortex'],.25,1.45)
    return x,wide


def spine(m,n,focus=False):
    solid('Dural sac in the exposed posterior canal',
          [(284,34),(309,31),(322,48),(344,147),(354,245),(352,293),(338,315),
           (316,310),(312,265),(304,202),(297,153),(289,88)],
          m['dura'],.74,1.0,bevel=.04)
    for i in range(5):
        y=40+i*49
        x,w=vertebra(m,y,i)
        if i<4:
            solid('Layered intervertebral disc',[(x+6,y+28),(x+w-7,y+28),(x+w+2,y+36),
                (x+w-8,y+46),(x+15,y+46),(x+2,y+42)],m['annulus'],-.11,.7)
            band('Nucleus in sagittal view',[(x+23,y+37),(x+49,y+36),(x+w-25,y+37)],
                 [2.4,6,2.1],m['nucleus'],-.19,.09)
    solid('Lumbosacral disc',[(190,264),(254,266),(287,270),(291,283),(261,287),
          (215,281),(190,278)],m['annulus'],-.12,.70)
    solid('First sacral body and superior endplate',
          [(184,283),(242,281),(291,288),(316,309),(310,323),(238,322),(204,312)],
          m['cortex'],-.2,1)
    solid('Conus taper within L1–L2',[(289,27),(307,27),(309,58),(311,76),
          (305,96),(299,105),(294,89),(291,71)],m['nerve'],-.37,.66)
    lines=[]
    for i in range(9):
        start_x=292+i*2.15
        stop_y=88+i*27 if i<6 else 274+(i-6)*12
        pts=[(start_x,91+i*1.35,.04+i*.07)]
        if i:
            middle_y=94+(stop_y-94)*.5
            pts.append((295+i*3.1+(middle_y-94)*.14,middle_y,-.55+i*.022))
        last_x=310+i*3.9 if i<6 else 323+(i-6)*8
        adjusted_y=stop_y+8 if focus and n>=2 and i>=5 else stop_y
        pts.append((last_x,adjusted_y,-.51+i*.02))
        if i<6:
            pts.extend([(last_x+12,stop_y+6,.02),(last_x+24,stop_y+1,.32)])
        else:
            pts.append((last_x-3,stop_y+18,.15))
        lines.append(smooth(pts,False,4))
    tubes('Separate descending lumbar and sacral roots',lines,m['nerve'],.029,3)
    if focus and n>=2:
        tubes('Illustrative sacral root focus',lines[5:],m['amber'],.037,3)
    if n:
        y=40+3*49
        reach=302+(n*7)
        solid('Posterior displaced L4-L5 disc',
              [(268,y+29),(288,y+30),(reach-4,y+29),(reach,y+36+n*3),
               (reach-9,y+49+n*2),(reach-18,y+42),(279,y+45)],m['prolapse'],-.31,.65)



def coronal(m,n):
    # Frontal cut through the posterior part of the vertebral bodies.
    for i,y in enumerate((53,116,179,242)):
        width=57+i*5
        solid('Coronal vertebral body, endplate and pedicles',
              [(230-width,y+5),(207,y),(251,y),(230+width,y+5),(236+width,y+24),
               (227+width,y+43),(252,y+48),(208,y+48),(233-width,y+43),(225-width,y+23)],
              m['cortex'],.08,1.0)
        solid('Trabecular interior of vertebral body',
              [(239-width,y+12),(207,y+10),(254,y+11),(222+width,y+12),
               (221+width,y+38),(251,y+41),(208,y+41),(240-width,y+37)],
              m['sub'],-.05,.05)
        for side in (-1,1):
            solid('Pedicle and transverse process',
                  [(230+side*x,py) for x,py in [(width-5,y+18),(width+13,y+15),
                   (width+33,y+10),(width+38,y+16),(width+28,y+27),(width+7,y+35)]],
                  m['cortex'],.35,1.52)
        if i<3:
            disc_y=y+52
            band('Annular ring seen in posterior coronal cut',
                 [(241-width,disc_y),(206,disc_y+3),(250,disc_y+3),(219+width,disc_y)],
                 [4,8,8,4],m['annulus'],-.30,.55)
            band('Hydrated central disc',[(204,disc_y+3),(230,disc_y+4),(257,disc_y+3)],
                 [1.5,4,1.5],m['nucleus'],-.35,-.19)
    solid('Upper sacral body',[(158,301),(186,294),(270,293),(306,301),(288,321),
         (254,327),(207,327),(171,319)],m['cortex'],.02,.86)
    band('Lumbosacral disc',[(169,294),(201,289),(256,289),(291,294)],
         [3,6,6,3],m['annulus'],-.18,.40)
    for side in (-1,1):
        for i in range(3):
            exit_y=168+i*58
            start_x=27+i*8
            root=[(230+side*x,y,z) for x,y,z in [(start_x,65+i*20,-.41),
                (start_x+2,126+i*19,-.48),(start_x+10,exit_y-12,-.55),
                (start_x+25,exit_y,-.56),(start_x+46,exit_y+9,-.15),
                (start_x+58,exit_y+19,.31)]]
            tubes('Descending and exiting nerve root', [smooth(root,False,4)],m['nerve'],.047,4)
    if n:
        offset=8 if n==1 else 0 if n==2 else 35
        solid('Displaced L4–L5 tissue in the registered cut',
              [(160+offset,225),(181+offset,221),(197+offset,227),
               (195+offset,235+n*2),(181+offset,240+n*2),(166+offset,235)],
              m['prolapse'],-.67,-.03)


def axial(m,n,syn=False):
    bone_outline=[(140,167),(128,181),(104,188),(90,210),(100,220),(123,214),(137,209),
          (156,226),(161,241),(185,248),(205,254),(218,274),(226,288),(239,295),
          (248,278),(260,259),(286,249),(301,237),(304,221),(325,210),(350,220),
          (365,215),(361,201),(340,190),(314,182),(314,165),(280,150),(191,151)]
    solid('Posterior elements and transverse processes',bone_outline,m['cortex'],.42,1.25)
    solid('Canal and dural sac',[(163,182),(193,168),(235,169),(281,173),(306,195),
          (287,220),(257,247),(236,257),(211,248),(179,228),(161,206)],m['gray'],.09,.67)
    outer=[(116,109),(137,77),(176,61),(224,57),(268,58),(313,76),(344,104),
          (348,132),(326,156),(294,168),(254,166),(227,171),(197,169),(160,167),(134,150)]
    solid('Concentric outer annulus',outer,m['annulus'],-.21,.70)
    for j in range(1,5):
        outline=[(231+(x-231)*(1-j*.071),114+(y-114)*(1-j*.067)) for x,y in outer]
        band('Fibrocartilaginous annular lamella',smooth(outline,True,3),
             1.3 if j%2 else .9,m['ligament'],-.224-j*.008,-.20)
    core=[(171,109),(191,95),(220,88),(254,91),(284,102),(301,115),(285,132),
          (263,143),(235,141),(204,140),(183,132),(170,124)]
    solid('Hydrated nucleus pulposus',core,m['nucleus'],-.34,.04)
    if n:
        shape= ([(162,153),(180,151),(208,160),(217,171),(205,179),(185,179),(170,174)]
                if n==1 else [(163,153),(177,152),(194,157),(204,168),(201,175),
                              (205,185),(195,197),(177,199),(170,191),(168,175)]
                if n==2 else [(193,157),(217,154),(247,157),(262,170),(268,184),
                              (258,205),(240,212),(217,208),(201,193)])
        solid('Displaced disc tissue',shape,m['prolapse'],-.42,.35)
    roots=[]
    for is_right in [True,False]:
        mirror=lambda x:x if is_right else 460-x
        shifted = n==2 and is_right
        paths=[[(mirror(125),163,.10),(mirror(115),181,.10),(mirror(105),188,.16),(mirror(91),193,.23)],
            [(mirror(178 if not shifted else 169),186,-.38),(mirror(174 if not shifted else 168),204,-.39),
             (mirror(179 if not shifted else 172),220,-.32),(mirror(184),240,-.14)]]
        for path in paths:
            roots.append(smooth(path,False,4))
    tubes('Exiting L4 and descending L5 roots',roots,m['nerve'],.102,4)
    for i in range(7):
        x=206 + i*8.6
        y=218+(i%3)*7
        ellipsoid('Other cauda equina fascicle',x,y,-.05,2.8,3.9,.05,m['nerve'])
    if syn:
        vessel_fan(m,[(165,194),(176,201),(181,210),(165,217)],22)


def cells_bone(m):
    base=[(35,178),(65,166),(109,167),(125,186),(138,205),(158,207),(176,193),
          (199,177),(238,173),(286,177),(326,170),(372,174),(419,166),(427,307),(34,313)]
    solid('Section through mineralized lamellar bone',base,m['cortex'],-.20,1.01)
    band('Newly deposited osteoid on the formation surface',
         [(199,176),(229,174),(261,178),(292,178),(322,173),(358,175),(396,170)],
         [2,5,7,7,7,6,3],m['osteoid'],-.41,.4)
    rng=random.Random(43)
    lines=[]
    for layer in range(5):
        for col in range(3):
            y=211+layer*16
            x=52+col*121
            lines.append(smooth([(x,y,-.25),(x+35,y+3,-.24),(x+70,y-2,-.25),(x+105,y+1,-.23)],False,3))
    tubes('Lamellar collagen orientation',lines,m['osteoid'],.017,1)
    solid('Osteoclast body spanning a resorption lacuna',
          [(112,187),(108,170),(113,153),(127,142),(151,140),(174,151),(183,167),
           (178,184),(159,199),(143,198),(125,191)],m['cell'],-.55,.78)
    for x,y in [(124,161),(138,149),(151,168),(165,155),(170,173)]:
        ellipsoid('Nucleus of multinucleated osteoclast',x,y,-.58,5.1,4.6,.095,m['nuc'])
    tubes('Ruffled resorbing membrane',[[(121+i*5,180+i%3*3,-.59),(125+i*5,189+i%4*2,-.60),
          (127+i*5,183+i%3*3,-.58)] for i in range(9)],m['cell'],.032,2)
    for i in range(9):
        x=218+i*19;y=161+(i%3)*1.8
        solid('Cuboidal mature osteoblast on bone surface',
              [(x-9,y-7),(x+5,y-8),(x+9,y-3),(x+7,y+10),(x-7,y+11),(x-10,y+5)],
              m['blast'],-.43,.48)
        ellipsoid('Single osteoblast nucleus',x-1,y+1,-.46,3.5,4,.065,m['nuc'])
    for x,y in [(98,241),(172,273),(241,240),(334,225),(369,277),(274,294)]:
        ellipsoid('Osteocyte lacuna',x,y,-.24,10.6,6.6,.037,m['marrow'])
        ellipsoid('Osteocyte',x,y,-.28,7.5,3.9,.037,m['blast'])
        rays=[]
        for i in range(9):
            a=math.pi*2*i/9
            rays.append([(x,y,-.30),(x+math.cos(a)*11,y+math.sin(a)*8,-.275),
                         (x+math.cos(a)*rng.uniform(13,25),y+math.sin(a)*rng.uniform(11,20),-.242)])
        tubes('Processes in canaliculi',rays,m['blast'],.018,2)


def cells_cartilage(m,n):
    rng=random.Random(125)
    edge=[(35,105),(76,97),(111,101),(154,85),(200,82),(249,94),(299,85),(345,99),(423,96)]
    if n:
        edge[3:7]=[(154,107),(185,90),(208,126),(239,106),(263,128),(298,102)]
    outline=edge+[(421,283),(375,302),(90,289),(42,294)]
    solid('Hydrated hyaline cartilage with cut matrix',outline,m['matrix'],.25,1.23)
    fibers=[]
    for i in range(177):
        x,y=rng.uniform(52,407),rng.uniform(93,278)
        if not inside(x,y,outline): continue
        top=y<132
        dx=rng.uniform(11,29) if top else rng.uniform(-12,13)
        dy=rng.uniform(-2,4) if top else rng.uniform(10,30)
        fibers.append([(x,y,rng.uniform(-.30,.30),.5),(x+dx*.6,y+dy*.39,-.08,.7),
                       (x+dx,y+dy,-.06,.27)])
    tubes('Superficial parallel and deep arcing collagen fibrils',fibers,m['fiber'],.029,2)
    for i,(x,y) in enumerate([(93,134),(149,146),(309,139),(354,158),(228,190),(286,232),
          (129,239),(185,262),(349,261),(103,183),(367,211)]):
        ellipsoid('Pericellular lacuna',x,y,-.26,15 if i==4 else 10,13 if i==4 else 9,.14,m['fray'])
        ellipsoid('Chondrocyte cytoplasm',x,y,-.36,11 if i==4 else 7,9 if i==4 else 5.2,.14,m['blast'])
        ellipsoid('Chondrocyte nucleus',x+2,y-2,-.50,4 if i==4 else 2.7,3.6,.067,m['nuc'])
    for x,y in [(113,204),(128,198),(145,207),(263,155)]:
        tubes('Teaching-scale proteoglycan bottlebrush',
            [[(x,y,-.29),(x+7,y-14,-.3)]]+
             [[(x+j*.7,y-j*1.4,-.29),(x+j*.7+5*sign,y-j*1.4-2,-.31)]
               for j in range(2,9) for sign in (-1,1)],m['ligament'],.021,2)


def cells_syn(m,n):
    rng=random.Random(57)
    base=[(34,176),(73,165),(102,169),(138,159),(167,166),(197,162),(229,169),(269,165),
          (320,174),(369,160),(422,173),(427,290),(38,292)]
    if n:
        base[2:10]=[(96,153),(115,128),(140,139),(157,164),(182,148),(197,123),
                    (226,133),(253,167),(275,149),(314,150),(352,147),(371,160)]
    solid('Vascular subintima',base,m['syn' if not n else 'inflamed'],-.27,1.10)
    band('Synovial lining at the joint cavity',base[:-2],10 if n else 5,m['cell'],-.41,.24)
    loops=[[(49,236,-.44),(100,226,-.45),(141,235,-.5),(184,211,-.4),(216,220,-.39),
            (255,214,-.45),(282,233,-.5),(342,225,-.53),(388,236,-.47)]]
    paths=[smooth(p,False,5) for p in loops]
    for x,y in [(104,226),(187,213),(250,214),(336,225)]:
        paths.append(smooth([(x,y,-.5),(x+6,y-24,-.51),(x+18,y-37,-.58),(x+21,y-17,-.55)],False,4))
    tubes('Superficial synovial microvessels',paths,m['vessel'],.09,3)
    for index in range(30 if n else 19):
        x=rng.uniform(60,400)
        y=rng.uniform(153,266)
        if not inside(x,y,base):continue
        ellipsoid('Synovial cell',x,y,-.35,3.8,5.3,.12,m['blast' if index%3 else 'cell'],rng.uniform(-1,1))
        ellipsoid('Nucleus',x-.5,y,-.45,1.8,2.4,.046,m['nuc'])
    if n:
        for x,y in [(130,121),(189,150),(259,183),(293,150),(140,217)]:
            ellipsoid('Recruited inflammatory leukocyte',x,y,-.60,9,8,.16,m['cell'])
            for j in range(3):
                ellipsoid('Lobulated leukocyte nucleus',x-4+j*4,y+(j%2)*2,-.73,2.8,3.1,.035,m['nuc'])
        for i in range(27):
            x,y=rng.uniform(82,350),rng.uniform(100,196)
            ellipsoid('Illustrative cytokine signal',x,y,-.53,1.45,1.4,.053,m['amber'])


def nerve(m):
    solid('Segment of spinal cord',
          [(52,91),(75,69),(103,69),(123,101),(125,243),(108,266),(76,265),(55,247)],
          m['gray'],-.26,.84)
    branchA=[(113,131),(146,130),(165,121),(183,121),(201,131),(221,146),(254,170),(281,172),(323,172),(397,170)]
    branchB=[(113,221),(144,224),(177,220),(202,214),(223,198),(255,177),(284,173),(327,173),(397,170)]
    for branch,name in [(branchA,'Dorsal sensory bundle'),(branchB,'Ventral motor bundle')]:
        p=smooth(branch,False,4)
        tubes(name,[[(x,y+j,-.22,1) for x,y in p] for j in (-5,-2,2,5)],m['nerve'],.038,3)
    ellipsoid('Dorsal root ganglion',177,122,-.30,17,13,.27,m['gray'])
    tubes('Mixed nerve fascicles',[
        [(259,171+j,-.20,.7),(303,172+j,-.3,1),(344,168+j,-.31,1),(398,172+j,-.26,.76)]
        for j in (-8,-5,-2,0,2,5,8)],m['nerve'],.049,3)


def leg(m):
    points=[(178,32),(210,27),(245,32),(263,50),(252,83),(231,119),(228,144),(241,171),
          (238,202),(230,229),(228,252),(238,269),(268,280),(294,287),(306,295),
          (298,309),(286,311),(271,307),(262,312),(247,310),(231,301),(215,292),
          (207,273),(206,251),(192,231),(180,210),(177,185),(183,156),(185,126),
          (166,98),(155,73),(159,48)]
    solid('Right lower limb with forefoot and hallux',points,m['skin'],-.37,1.22,bevel=.10)
    strip=[(190,123),(197,149),(204,172),(202,196),(207,214),(214,237),
           (217,254),(226,270),(243,280),(264,292),(293,298)]
    band('Teaching zone for overlapping L5 sensation',strip,[4,10,13,15,17,15,14,20,20,16,5],
         m['dermatome'],-.438,-.29)
    toes=[[(286,290,-.47),(287,301,-.47)],[(271,289,-.47),(272,304,-.47)],
          [(264,286,-.47),(263,302,-.47)]]
    tubes('Toe separation grooves',toes,m['capsule'],.031,2)
    band('Visible model of extensor hallucis tendon',
         [(199,166),(213,215),(220,258),(242,278),(278,289),(297,295)],[2,4,5,3,3,1],
         m['ligament'],-.50,-.40)


def fractures(m):
    left=[(61,56),(77,45),(92,47),(101,58),(108,73),(115,77),(128,69),
          (138,73),(143,89),(138,109),(127,126),(116,139),(110,158),
          (109,205),(115,270),(84,273),(83,210),(81,162),(74,144),
          (80,126),(91,106),(85,94),(70,94),(57,88),(52,72)]
    solid('Proximal femur with irregular fracture trace',left,m['cortex'],-.22,.84)
    band('Femur fracture line',[(81,120),(96,115),(111,105),(130,107)],[2,4,4,2],
         m['marrow'],-.34,-.24)
    solid('Wedge compression across vertebral body',[(180,114),(206,105),(261,100),
          (269,127),(263,148),(220,144),(181,137)],m['cortex'],-.22,.90)
    solid('Body above',[(183,71),(206,60),(260,62),(267,82),(261,94),(184,99)],m['cortex'],-.16,.82)
    solid('Body below',[(179,155),(260,156),(268,181),(259,193),(184,194)],m['cortex'],-.16,.82)
    band('Anterior compression offset',[(181,122),(200,118),(217,128),(228,121)],[2.8,4,3,1.2],m['marrow'],-.37,-.23)
    solid('Distal radius',[(328,57),(351,55),(351,153),(364,210),(365,237),
          (332,241),(318,221),(323,183),(332,137)],m['cortex'],-.22,.73)
    solid('Distal ulna',[(378,57),(397,55),(397,143),(391,196),(398,213),(390,226),
          (379,223),(376,209),(378,165)],m['cortex'],-.16,.64)
    band('Distal radius fracture line',[(321,213),(333,208),(347,217),(363,209)],3.3,m['marrow'],-.36,-.23)
    for i in range(5):
        ellipsoid('Carpal bones in oblique projection',333+i*12,253+(i%2)*8,.06,7,7,.22,m['cortex'])


def skeleton(m):
    # Frontal regional view. Each iliac wing curves out from the acetabulum.
    for side in (-1,1):
        def limb(points):
            return [(230+side*x,y) for x,y in points]
        solid('Iliac wing and acetabular margin',
              limb([(2,112),(13,101),(27,91),(43,87),(56,88),(67,95),(71,106),
                    (69,117),(56,125),(59,133),(51,140),(53,149),(44,159),(34,158),
                    (28,152),(19,153),(14,160),(6,162),(3,156),(13,148),(24,144),
                    (24,137),(10,132)]),m['cortex'],-.23,.7)
        band('Iliac crest',limb([(13,101),(32,92),(47,90),(63,95),(68,106)]),
             [1,3,4,3,1],m['trab'],-.29,-.19)
        band('Lower ischial and pubic ramus',limb([(39,155),(33,173),(23,180),(13,173),(6,159)]),
             [7,8,7,5,4],m['sub'],-.19,.47)
        ellipsoid('Femoral head',230+side*40,153,-.26,9,10,.48,m['cortex'])
        solid('Femoral neck, trochanters and shaft',
              limb([(38,151),(46,151),(53,158),(60,157),(64,161),(63,175),(59,186),
                    (53,217),(52,243),(55,254),(54,263),(46,269),(39,267),(34,263),
                    (33,255),(39,244),(42,203),(41,182),(40,177),(46,167),(42,163)]),
              m['cortex'],-.24,.80)
        solid('Tibial condyles and shaft',
              limb([(34,275),(43,274),(48,270),(54,274),(56,281),(51,286),
                    (47,300),(47,314),(38,314),(40,296),(37,287),(33,283)]),
              m['cortex'],-.14,.55)
        band('Proximal fibula',limb([(59,280),(59,288),(55,301),(53,313)]),[3,4,2,2],
             m['cortex'],.10,.50)
        ellipsoid('Patella',230+side*44,262,-.49,6.1,8.5,.20,m['cortex'])
    for j in range(8):
        y=31+j*9
        width=9+j*.56
        solid('Thoracolumbar vertebral level',[(230-width,y),(224,y-1),(233,y+1),
              (230+width,y),(231+width,y+5),(234,y+8),(225,y+8),(229-width,y+5)],
              m['cortex'],-.14,.53)
    solid('Sacral wedge',[(214,104),(218,101),(243,102),(248,105),(241,126),(235,145),
          (227,154),(221,141),(216,124)],m['sub'],-.21,.59)


def configure(oblique=False):
    scene=bpy.context.scene
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for data in list(bpy.data.materials):
        if not data.users:
            bpy.data.materials.remove(data)
    scene.render.engine='CYCLES'
    scene.cycles.samples=20
    scene.cycles.use_denoising=False
    scene.cycles.max_bounces=5
    scene.render.resolution_x=828
    scene.render.resolution_y=612
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.film_transparent=False
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=.15
    world=bpy.data.worlds.get('Atlas') or bpy.data.worlds.new('Atlas')
    scene.world=world
    world.use_nodes=True
    world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.37,.45,1)
    world.node_tree.nodes.get('Background').inputs[1].default_value=.21
    def track(obj, target=(0,0,0)):
        obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    data=bpy.data.cameras.new('Registered atlas camera')
    camera=bpy.data.objects.new('Registered atlas camera',data)
    bpy.context.collection.objects.link(camera)
    camera.location=(4.6,-16,2.6) if oblique else (0,-16,0)
    data.type='ORTHO'
    data.ortho_scale=460*SCALE
    track(camera)
    scene.camera=camera
    for name,position,power,size,color in [
        ('Warm key',(-4.4,-6,6.0),780,5.6,(1,.84,.72)),
        ('Cool diffuse fill',(5.4,-4.5,2.8),515,5.3,(.72,.87,1)),
        ('Overhead edge',(2.4,.8,5.1),810,3.5,(.63,.88,1)),
        ('Low copper bounce',(-3,-2,-5.7),185,3.5,(1,.55,.37)),
    ]:
        light=bpy.data.lights.new(name,'AREA')
        light.energy=power
        light.shape='DISK'
        light.size=size
        light.color=color
        obj=bpy.data.objects.new(name,light)
        bpy.context.collection.objects.link(obj)
        obj.location=position
        track(obj)
    m=atlas_materials()
    mesh('Deep petrol exhibition background',[(-11,2.65,-9),(-11,2.65,9),
        (11,2.65,9),(11,2.65,-9)],[(0,1,2,3)],m['background'])
    return scene,m


def render(key,out):
    name,*flags=key.split('-')
    scene,m=configure(name=='skraa')
    n=int(flags[0]) if flags and flags[0].isdigit() else 0
    if name=='knogle':bone(m,n)
    elif name=='knae':knee(m,0 if n==1 and 'syn' in flags else n,'boej' in flags,'syn' in flags)
    elif name=='finger':finger(m,n)
    elif name in ['ryg','skraa','cauda']:spine(m,n,name=='cauda')
    elif name=='aksial':axial(m,n,'syn' in flags)
    elif name=='koronal':coronal(m,n)
    elif name=='ben':leg(m)
    elif name=='knoglecelle':cells_bone(m)
    elif name=='bruskcelle':cells_cartilage(m,n)
    elif name=='synoviumcelle':cells_syn(m,n)
    elif name=='nervefibre':nerve(m)
    elif name=='frakturer':fractures(m)
    elif name=='skelet':skeleton(m)
    else: raise ValueError(f'Unknown view: {key}')
    scene.render.filepath=str((out/(key+'.png')).resolve())
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('out',type=Path)
    parser.add_argument('keys',nargs='+')
    options=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    options.out.mkdir(parents=True,exist_ok=True)
    for key in options.keys:
        render(key,options.out)
