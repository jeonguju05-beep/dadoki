# 다독이 3D 방 만들기. 실행: blender -b -P rooms.py -- <heights|grange|gate|dogs|table> <저장할 PNG> [샘플 수]
import bpy, sys, math, random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as wcv
A = sys.argv[sys.argv.index('--') + 1:]; WHAT, OUT = A[0], A[1]; SMP = int(A[2]) if len(A) > 2 else 96
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(4); M = {}
def lin(h): return tuple((int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)
def mat(h, rough=.7, metal=0, emit=0):
    k = (h, rough, metal, emit)
    if k not in M:
        m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        if emit: b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = emit
        M[k] = m
    return M[k]
def fin(o, m, bev=0, rot=None, par=None):
    o.data.materials.append(m)
    if rot: o.rotation_euler = [math.radians(a) for a in rot]
    if bev: d = o.modifiers.new('b', 'BEVEL'); d.width = bev; d.segments = 3; d.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    if par: o.parent = par
    return o
def box(x, y, z, w, d, h, m, bev=.02, rot=None, par=None):  # x,y 가운데, z 바닥
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False); return fin(o, m, min(bev, w / 3, d / 3, h / 3), rot, par)
def cyl(x, y, z, r, h, m, r2=None, rot=None, bev=.01, par=None, v=40):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z + h / 2)); return fin(bpy.context.object, m, bev, rot, par)
def ball(x, y, z, sx, sy, sz, m, par=None, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=(x, y, z)); o = bpy.context.object; o.scale = (sx, sy, sz); return fin(o, m, 0, rot, par)
def light(x, y, z, e, col, r=.15):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = lin(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = (x, y, z); S.collection.objects.link(o)
def group(x, y, rz=0, z=0):
    o = bpy.data.objects.new('g', None); o.location = (x, y, z); o.rotation_euler = (0, 0, math.radians(rz)); S.collection.objects.link(o); return o
WOOD, DARK, STONE = mat('8a5a38'), mat('4a3022'), mat('9a9084', .9)

def shell(wall, wall2, top='6e4a30'):
    box(2.1, 1.9, -.3, 4.6, 4.6, .3, mat(top)); box(2.1, 4.1, 0, 4.6, .2, 4.1, mat(wall, .95), .03); box(4.1, 1.9, 0, .2, 4.2, 4.1, mat(wall2, .95), .03)
def fire(x, y):
    for a, b in ((-.16, 12), (.1, -14), (0, 90)): cyl(x + a * .5, y, .12, .055, .5, DARK, rot=(90, 0, 90 + b))
    for dx, h, r, c in ((-.13, .34, .1, 'ff7a26'), (.12, .4, .1, 'ff8a2a'), (0, .55, .13, 'ff9a34'), (0, .3, .08, 'ffe08a')): cyl(x + dx, y - (.06 if c == 'ffe08a' else 0), .2, r, h, mat(c, .5, 0, 1.5), 0, bev=0)
    light(x, y - .35, .55, 60, 'ffa050', .2)
def hearth(x, brick, shelf):  # 뒷벽 벽난로
    m = mat(brick, .9)
    box(x - .62, 3.78, 0, .32, .5, 1.2, m, .03); box(x + .62, 3.78, 0, .32, .5, 1.2, m, .03); box(x, 3.78, 1.2, 1.62, .54, .36, m, .03); box(x, 3.86, 1.55, 1.2, .3, 2.5, m, .04)
    box(x, 3.98, 0, 1, .06, 1.2, mat('221a16'), 0); box(x, 3.6, 0, 1.7, .95, .07, STONE, .03); box(x, 3.7, 1.55, 1.8, .62, .09, shelf, .02); fire(x, 3.72)
def chair(x, y, rz, m):  # 등받이가 높은 의자, 앞은 -y
    g = group(x, y, rz)
    for a in (-.2, .2):
        for b in (-.18, .18): box(a, b, 0, .06, .06, .42, m, .01, par=g)
        box(a, .2, .4, .06, .06, .95, m, .01, par=g)
    box(0, 0, .4, .5, .48, .07, m, .025, par=g)
    for a in (-.1, 0, .1): box(a, .2, .5, .05, .03, .75, m, .01, par=g)
    box(0, .2, 1.2, .5, .06, .2, m, .025, par=g)
def window(y, z, w, h, sky, frame):  # 오른쪽 벽 창
    box(3.985, y, z, .04, w, h, mat(sky, .4, 0, 1.6), 0); f = frame
    for dy in (-w / 2, 0, w / 2): box(3.96, y + dy, z - .04, .09, .07, h + .08, f, .01)
    for dz in (0, h / 2, h): box(3.96, y, z + dz - .035, .09, w + .1, .07, f, .01)
    box(3.9, y, z - .1, .24, w + .24, .07, f, .015)
def table(x, y, m=WOOD):
    cyl(x, y, .5, .46, .07, m); cyl(x, y, .06, .07, .46, m); cyl(x, y, 0, .26, .07, m, .14)

def heights():
    shell('d9cbb2', 'cfc0a6')
    for i in range(6):
        for j in range(6): box(-.2 + 4.2 / 6 * (i + .5), -.4 + 4.4 / 6 * (j + .5), 0, .68, .71, .035, mat(random.choice(['f1ece0', 'e9e3d5', 'ede7da', 'e4ddcf']), .55), .018)
    hearth(2, '8d8275', WOOD)
    for i, c in enumerate(('c2453c', '3f7f86', 'd9a032')): cyl(1.62 + i * .2, 3.62, 1.64, .07, .2, mat(c, .4)); cyl(1.62 + i * .2, 3.62, 1.84, .05, .04, mat('e8d9a8', .4))
    for z, r in ((2.35, 8), (2.68, -8)):  # 오래된 총
        box(2, 3.67, z, 1, .05, .06, mat('3b3f42', .35, .8), .01, (0, r, 0)); box(1.6 if r > 0 else 2.4, 3.66, z + (.05 if r > 0 else .03), .3, .06, .13, WOOD, .02, (0, r, 0))
    chair(2.76, 2.78, -50, mat('4f8a5c', .6)); chair(1.17, 2.78, 50, mat('4f8a5c', .6))
    # 천장까지 닿는 참나무 찬장과 백랍 접시
    box(3.72, 2.75, 0, .5, 1.7, .95, WOOD, .03); box(3.93, 2.75, .95, .1, 1.7, 2.9, DARK, .02)
    for y in (1.92, 3.58): box(3.78, y, .95, .36, .06, 2.9, WOOD, .01)
    for k in (-.4, .4): box(3.455, 2.75 + k, .14, .03, .7, .68, mat('9c6942'), .015); ball(3.42, 2.75 + k * .25, .5, .03, .03, .03, mat('d8b45a', .3, .9))
    for i in range(5):
        z = .95 + i * .58; box(3.78, 2.75, z, .36, 1.7, .05, WOOD, .01)
        for j in range(4):
            y = 2.13 + j * .41
            if (i + j) % 3 == 1: cyl(3.74, y, z + .05, .075, .2, mat('dfe3e6', .22, .9), .055)
            else: cyl(3.84, y, z + .1, .165, .025, mat('c3cacd', .28, .85), rot=(0, 78, 0))
    box(3.8, 2.75, 3.83, .42, 1.78, .08, WOOD, .02)
    # 부엌 문(오른쪽 앞), 지하실 문(뒷벽 왼쪽)
    box(3.97, .75, 0, .1, .98, 2.2, WOOD, .02); box(3.93, .75, .03, .08, .8, 2.06, mat('2e211a'), .01); light(3.6, .75, 1.3, 9, 'ffc27a')
    box(.45, 3.97, 0, .92, .1, 2.1, DARK, .02); box(.45, 3.92, .03, .76, .06, 1.98, mat('7a5136'), .02); ball(.72, 3.86, 1, .04, .04, .04, mat('d8b45a', .3, .9))
    for x in (.33, .57): box(x, 3.885, .06, .02, .02, 1.9, DARK, .005)
    # 들보, 매달린 햄과 귀리빵
    box(2.1, 3.9, 3.8, 4.4, .24, .24, WOOD, .03); box(1.95, 3.35, 3.55, 4.1, .12, .12, WOOD, .02)
    for x, c in ((.35, 'a4543f'), (.75, 'b8694c'), (3.05, 'a4543f')): cyl(x, 3.35, 3.28, .012, .3, DARK, bev=0); ball(x, 3.35, 3.1, .12, .1, .2, mat(c, .5)); cyl(x, 3.35, 2.78, .03, .16, mat('efe3cc'))
    box(1.9, .0, .035, .95, .5, .03, mat('a3674a', .95), .015)
    cyl(.25, 2.9, 0, .19, .45, WOOD, .22); cyl(.25, 2.9, .3, .222, .04, DARK)

def grange():
    shell('b9c6bd', 'aebcb3', '5c3d2a')
    for i in range(12): box(2, -.225 + i * .36, 0, 4.2, .35, .03, mat(random.choice(['a87348', '9d6a41', 'b17c50']), .45), .008)
    box(1.9, 1.7, .03, 2.7, 2.1, .03, mat('9c3f45', .98), .015); box(1.9, 1.7, .055, 2.3, 1.7, .015, mat('d9b98a', .98), .01); box(1.9, 1.7, .062, 2.1, 1.5, .018, mat('a94a50', .98), .01)
    hearth(2, 'e6ddcd', mat('f1eadc', .5)); box(2, 3.67, 1.95, 1, .06, 1.2, mat('c89b4a', .35, .8), .03); box(2, 3.63, 2.05, .8, .03, 1, mat('86a3b0', .5), 0); box(2, 3.615, 2.05, .8, .02, .3, mat('6d7f58'), 0); box(2.1, 3.61, 2.05, .6, .02, .17, mat('8f8a63'), 0)
    for x in (1.35, 2.65): cyl(x, 3.6, 1.64, .06, .03, mat('d8b45a', .3, .9)); cyl(x, 3.6, 1.66, .03, .22, mat('fff6dd', .5)); ball(x, 3.6, 1.93, .02, .02, .045, mat('ffd27a', .5, 0, 12)); light(x, 3.4, 2, 5, 'ffc27a', .05)
    # 책장
    box(.42, 3.95, 0, 1, .06, 3.1, DARK)
    for x in (-.07, .91): box(x, 3.78, 0, .06, .4, 3.15, WOOD, .01)
    for i in range(6):
        z = .06 + i * .6; box(.42, 3.78, z - .05, 1, .4, .06, WOOD, .01); x = 0
        while i < 5 and x < .8:
            w = random.uniform(.05, .1); h = random.uniform(.32, .47)
            if random.random() < .9: box(x + w / 2, 3.74, z + .01, w * .92, .26, h, mat(random.choice(['7a2f35', '2f5a54', 'c79a4b', '3c4d6b', 'd8c9ab', '8a5a38']), .6), .008)
            x += w
    window(2.2, 1.15, 1.2, 1.9, 'cfe2ee', mat('f1eadc', .5)); light(3.2, 2.2, 2.3, 16, 'cfe2ff', .5)
    for y in (1.42, 2.98):
        for k in range(4): cyl(3.88, y + (k - 1.5) * .09, .75, .06, 2.6, mat('8f3a42', .9), bev=0)
    cyl(3.86, 2.2, 3.36, .025, 1.95, mat('d8b45a', .3, .9), rot=(90, 0, 0)).location = (3.86, 2.2, 3.38)
    # 책상과 의자
    box(3.5, 2.2, .72, .75, 1.4, .07, WOOD, .02)
    for y in (1.62, 2.78): box(3.5, y, 0, .62, .1, .72, WOOD, .02)
    box(3.45, 2.1, .79, .3, .42, .03, mat('fbf6ea'), .005, (0, 0, 10)); box(3.5, 2.62, .79, .28, .22, .07, mat('2f5a54')); box(3.5, 2.63, .86, .26, .2, .06, mat('c79a4b')); cyl(3.62, 1.7, .79, .09, .04, mat('d8b45a', .3, .9)); cyl(3.62, 1.7, .82, .025, .3, mat('d8b45a', .3, .9)); ball(3.62, 1.7, 1.22, .12, .12, .14, mat('ffe2a6', .4, 0, 3)); light(3.4, 1.7, 1.4, 8, 'ffc27a')
    chair(2.85, 2.2, 90, WOOD)
    # 안락의자
    g = group(1.15, 2.35, 35); f = mat('3f6f66', .9)
    box(0, 0, .14, .8, .75, .32, f, .09, par=g); box(0, .33, .3, .8, .2, 1, f, .09, par=g); box(-.36, -.02, .3, .16, .7, .36, f, .07, par=g); box(.36, -.02, .3, .16, .7, .36, f, .07, par=g); box(0, -.05, .42, .56, .56, .14, mat('5b8d83', .95), .06, par=g)
    table(1.1, 1.15, DARK); cyl(1.02, 1.2, .57, .1, .015, mat('f6f1e6', .3)); cyl(1.02, 1.2, .58, .05, .09, mat('f6f1e6', .3), .065); box(1.25, 1.02, .57, .26, .2, .05, mat('9c3f45'), .008, (0, 0, 25))
    cyl(3.6, .6, 0, .2, .35, mat('c9764f'), .26)
    for i in range(11): a = i * 2.4; ball(3.6 + .19 * math.cos(a), .6 + .19 * math.sin(a), .55 + i * .06, .17, .07, .13, mat(random.choice(['4f7f55', '5f9465'])), rot=(20, 30, math.degrees(a)))
    box(2.1, 3.95, 3.82, 4.4, .12, .2, mat('f1eadc'), .03); box(3.95, 1.9, 3.82, .12, 4.2, .2, mat('f1eadc'), .03)

def gate():
    shell('8f9fc4', '7f8fb8', '5a4a42'); sn = mat('f4f6fb', .6)
    box(2, 1.9, 0, 4.2, 4.4, .14, sn, .06)
    for x, y, a, b, c in ((.6, 3.4, 1.1, .9, .75), (2.2, 3.7, 1.5, .7, 1.05), (3.6, 3.3, .7, 1.1, .8)): ball(max(x, .85) if x < 3 else 3.2, 3.3, .05, min(a, .8 if x < 1 else 1.05), .6, c, sn)
    for i in range(26):
        u = random.random(); (box(random.uniform(.1, 3.8), 3.985, random.uniform(1.9, 3.8), .035, .02, .035, mat('fffbe6', .5, 0, 5), 0) if u < .5 else box(3.985, random.uniform(0, 3.8), random.uniform(1.9, 3.8), .02, .035, .035, mat('fffbe6', .5, 0, 5), 0))
    cyl(3.0, 3.96, 3.05, .3, .04, mat('fff3cf', .5, 0, 3), rot=(90, 0, 0)); light(2.8, 3, 3, 25, 'cfdcff', .4)
    for i in range(7): box(1.35 + .5 * math.sin(i * .55), .0 + i * .42, .13, .62, .34, .04, mat('d9c9b4', .95), .03, (0, 0, random.uniform(-12, 12)))
    g = group(1.75, 2.35)
    for x in (-.75, .75):
        box(x, 0, .1, .38, .38, 1.5, STONE, .04, par=g); box(x, 0, 1.6, .5, .5, .1, STONE, .03, par=g); box(x, 0, 1.68, .46, .46, .08, sn, .04, par=g); ball(x, 0, 1.92, .17, .17, .17, STONE, par=g); ball(x, 0, 2, .14, .14, .1, sn, par=g)
        h = group(0, 0); h.parent = g; h.location = (x * .74, 0, 0); h.rotation_euler = (0, 0, math.radians(62 if x < 0 else -62)); s = 1 if x < 0 else -1; ir = mat('34383d', .4, .7)
        for k in range(5): cyl(s * (.05 + k * .115), 0, .2, .016, 1.05 + k * .05, ir, par=h, bev=0)
        for z in (.35, 1.1): box(s * .28, 0, z, .54, .03, .04, ir, .005, par=h)
    for x, w in ((.42, .75), (3.1, 1.5)): box(x, 2.35, .1, w, .26, .8, STONE, .05); box(x, 2.35, .88, w + .04, .32, .1, sn, .05)
    for x, y, k in ((3.35, 1.4, 1), (.45, 3.0, .9), (3.3, 3.0, 1.25), (.35, 1.15, .62)):
        cyl(x, y, .1, .07 * k, .4 * k, DARK)
        for i in range(4): cyl(x, y, (.35 + i * .36) * k, (.46 - i * .1) * k, .55 * k, mat('3f6657', .9), .02); cyl(x, y, (.6 + i * .36) * k, (.27 - i * .06) * k, .31 * k, sn, .015)
    cyl(2.68, 1.55, .1, .035, 1.6, DARK); box(2.68, 1.55, 1.68, .2, .2, .26, mat('ffd58a', .4, 0, 4), .02); cyl(2.68, 1.55, 1.94, .17, .13, DARK, .02); light(2.6, 1.3, 1.75, 22, 'ffb866', .1)

def moor():
    shell('b7a3c9', 'a690bd', '4d4038'); g1, g2 = mat('6f6a4a', .95), mat('7d5f7c', .95)
    box(2, 1.9, 0, 4.2, 4.4, .16, g1, .06); ball(2.35, 2.6, .1, 1.6, 1.35, .85, g1); ball(.85, 3.3, .1, .8, .6, .5, g2)
    for i in range(70):
        x, y = random.uniform(.1, 3.7), random.uniform(-.1, 1.3); ball(x, y, .18, .09, .09, .08, mat(random.choice(['8c5a8a', '9a6f9b', '7f7a4e', '6b7048'])))
    st, rf = mat('8b857d', .95), mat('4b4f59', .8)
    box(2.4, 2.75, .7, 1.7, .95, 1.05, st, .03)
    for s_ in (-1, 1): box(2.4, 2.75 + s_ * .27, 1.86, 1.86, .72, .09, rf, .02, (-s_ * 38, 0, 0))
    for x in (1.6, 3.2): box(x, 2.75, 1.7, .1, .62, .28, st, .01); box(x + (.12 if x < 2 else -.12), 2.75, 1.95, .26, .3, .62, st, .02)
    for x in (1.85, 2.95): box(x, 2.27, 1.1, .2, .1, .34, mat('ffcf7a', .5, 0, 2.5), 0); box(x, 2.25, 1.02, .34, .14, .07, STONE, .01); box(x, 2.25, 1.44, .34, .14, .07, STONE, .01)
    box(2.4, 2.26, .72, .34, .1, .62, DARK, .02); box(1.545, 2.75, 1.1, .1, .2, .34, mat('ffcf7a', .5, 0, 2.5), 0); light(2.4, 1.7, 1.3, 10, 'ffb866')
    for (a, b, c) in ((1.55, 2.25, .7), (3.25, 2.25, .7)):
        for k in range(5): box(a, b, c + k * .2, .2, .2, .19, STONE, .03)
    for x, y, k in ((3.6, 1.75, 1), (3.25, 1.15, .8), (.95, 1.75, .75)):  # 바람에 한쪽으로 기운 전나무
        g = group(x, y); g.location.z = .15; g.rotation_euler = (0, math.radians(-24), 0); cyl(0, 0, 0, .05 * k, .6 * k, DARK, par=g)
        for i in range(3): cyl(-.05 * i, 0, (.4 + i * .32) * k, (.33 - i * .08) * k, .5 * k, mat('4c6152', .95), .02, par=g)
    for i in range(8): box(1.2 + .35 * math.sin(i * .7), -.05 + i * .28, .13 + max(0, i - 3) * .06, .5, .2, .04, mat('b8a58c', .95), .03, (0, 0, random.uniform(-14, 14)))
    for x, z, w in ((.7, 3.2, .5), (1.5, 2.85, .35)):
        for d_, q in ((0, .17), (.22, .23), (.46, .15)): ball(x + d_ * w * 1.6, 3.8, z + q * .3, q * 1.2, .1, q * .8, mat('efe4f0', .9))
    for y, z in ((.6, 3.1), (.95, 2.75)):
        for d_, q in ((0, .15), (.22, .21), (.44, .14)): ball(3.8, y + d_, z + q * .3, .1, q * 1.2, q * .8, mat('efe4f0', .9))

def dogs():
    m, dk = mat(A[3], .95), mat('2a211c'); g = group(0, 0, -20)
    ball(0, 0, .3, .3, .14, .15, m, g); ball(.2, 0, .32, .15, .14, .17, m, g); ball(.36, 0, .5, .13, .115, .12, m, g); ball(.49, 0, .46, .1, .065, .06, m, g); ball(.58, 0, .48, .025, .03, .022, dk, g)
    for y in (-.09, .09): ball(.33, y * 1.1, .61, .035, .045, .09, m, g, (0, -20, 0)); ball(.46, y * .7, .54, .016, .016, .02, dk, g)
    for x in (-.2, .22):
        for y in (-.08, .08): cyl(x, y, 0, .04, .3, m, .055, par=g); ball(x + .03, y, .03, .06, .045, .035, m, g)
    ball(-.33, 0, .42, .035, .035, .17, m, g, (0, -35, 0))

{'heights': heights, 'grange': grange, 'gate': gate, 'moor': moor, 'dogs': dogs, 'table': lambda: (table(0, 0), cyl(.1, .05, .57, .07, .22, mat('3f6b4f', .15), .06), cyl(.1, .05, .78, .025, .12, mat('3f6b4f', .15)), cyl(-.15, -.05, .57, .05, .1, mat('dfe3e6', .22, .9)))}[WHAT]()
small = WHAT in ('dogs', 'table'); c = Vector((0, 0, .35)) if small else Vector((2.08, 1.92, 1.87)); d = Vector((-1, -1, math.sqrt(2) * math.tan(math.radians(35.264))))
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); co.location = c + d * 12; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); S.camera = co; cam.ortho_scale = 1.35 if small else 7.45
S.render.resolution_x, S.render.resolution_y = (260, 260) if small else (1000, 1100)
for loc, e, sz, col in (((-5, -4, 8), 700, 5, 'fff1dc'), ((-7, 3, 4), 160, 5, 'dfe8ff')):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e * (.6 if WHAT == 'gate' else 1); l.size = sz; l.color = lin(col)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (c - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = lin('e8e4ff' if WHAT == 'gate' else 'fff4e6'); S.world.node_tree.nodes['Background'].inputs[1].default_value = .45
S.render.engine = 'CYCLES'; S.cycles.samples = SMP; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .55
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = OUT
bpy.context.view_layer.update(); print('POS', [[round(v, 4) for v in (lambda p: (p.x, 1 - p.y))(wcv(S, co, Vector(p)))] for p in ((0, 4, 0), (4, 4, 0), (0, 0, 0), (0, 4, 1))])
bpy.ops.render.render(write_still=True)
