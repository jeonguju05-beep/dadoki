# 서재 장식 만들기. 실행: blender -b -P props.py -- <plant|lamp|frame|globe|clock|candle, 다독이 방: window|armchair|table|bookcase|fireplace|cat|rug|garland|shelf|pendant|moon|pouf|pile|tea|basket|gramophone|telescope|bear|trophy> <저장할 PNG> [샘플 수]
# 주제 바꾸기: THEME=sea 또는 THEME=night 을 앞에 붙여요
import bpy, sys, os, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; WHAT, OUT = A[0], A[1]; SMP = int(A[2]) if len(A) > 2 else 64
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, 'rooms.py'), encoding='utf-8').read()
exec(src[src.index('bpy.ops.wm.read_factory'):src.index('def shell(')].replace('random.seed(4); ', ''))  # 방 만들 때 쓴 도구를 그대로
# 해마다 바뀌는 주제: THEME=sea(바닷가) | night(별밤), 없으면 숲속. 색을 바꾸고, 큰 가구는 <주제>_<이름> 함수로 모양도 바꿔요
THEME = os.environ.get('THEME', ''); G = ('7fa98e', '3a6a50', 'a4c6ae', '8fb59b', '9cc4a4'); PCH = ('e2a77f', 'eab6a0', 'f1c9ad', 'c97f6b'); WD = ('8a5a38', 'b98352', 'c89a68', 'a97c4e', 'b8765c')
TINT = {'sea': dict(zip(G + PCH + WD, ('5f9fbf', '2f5f86', '9cc9dc', '7fb3cc', 'a9d4e0', 'f08a75', 'f6b5a5', 'fbd3c6', 'e0705c', 'c7b08c', 'e3d3b6', 'efe4cf', 'd3bf9c', 'dfe7ea'))), 'night': dict(zip(G + PCH + WD, ('8b7fc0', '463c80', 'b3a8dc', '9a8fcc', 'c3baea', 'f2c35b', 'f7dc9a', 'fae8bd', 'e39ac0', '4a4470', '665e94', '776fa6', '524b7c', '5b5488')))}.get(THEME, {})
TINT.update({'sea': {'e8b98d': 'f4efe6', 'cf9565': 'b9c7d0', 'c99a6c': 'f4efe6'}, 'night': {'e8b98d': 'a79fc4', 'cf9565': '7c74a0', 'c99a6c': 'e9e2f4', 'ecd3b0': 'f6c9dc', 'f1e6d4': '6d659c', 'cdbfae': '4a4470'}}.get(THEME, {}))
if WHAT == 'plant': TINT = {k: v for k, v in TINT.items() if k in PCH}
_mat = mat
def mat(h, *a): return _mat(TINT.get(h, h), *a)
rad = math.radians; BRASS = mat('c9a25e', .3, .9); CREAM = mat('f3ead6', .7); SAGE = mat('7fa98e', .7); DEEP = mat('3a6a50', .7); APR = mat('e2a77f', .75)
def plant():
    cyl(0, 0, 0, .2, .32, APR, .27, bev=.02); cyl(0, 0, .3, .29, .07, APR, .29, bev=.02); cyl(0, 0, .345, .25, .03, mat('4a3022', 1))
    for i, (a, t, h, s) in enumerate(((0, 42, .5, 1), (60, 36, .56, 1), (125, 46, .46, .95), (180, 38, .54, 1.05), (240, 44, .48, .95), (300, 34, .6, 1), (30, 14, .78, 1.05), (150, 16, .74, 1), (265, 8, .84, .95))):
        g = group(0, 0, a, .36); g.rotation_euler = (0, rad(t), rad(a)); m = (SAGE, DEEP, mat('9cc4a4', .7))[i % 3]
        cyl(0, 0, 0, .012, h * .75, DEEP, .008, par=g, bev=0); ball(0, 0, h * .85, .1 * s, .025, .2 * s, m, g)
def lamp():
    cyl(0, 0, 0, .24, .05, BRASS, .22); cyl(0, 0, .05, .025, .62, BRASS); ball(0, 0, .3, .07, .07, .07, SAGE); cyl(0, 0, .62, .38, .42, mat('ffe3b0', .8, 0, 1.3), .22, bev=0); cyl(0, 0, .61, .385, .03, BRASS, .383); cyl(0, 0, 1.03, .225, .025, BRASS, .222); light(0, -.35, .5, 14, 'ffcf8a', .2)
def frame():
    g = group(0, 0); g.rotation_euler = (rad(-9), 0, 0); box(0, 0, 0, .86, .07, 1.04, mat('b98352', .5), .025, par=g); box(0, -.03, .09, .68, .04, .86, CREAM, .005, par=g)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -.056, .52), rotation=(rad(90), 0, 0)); o = bpy.context.object; o.scale = (.56, .72, 1); o.parent = g
    m = bpy.data.materials.new('pic'); m.use_nodes = True; n = m.node_tree; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(HERE, '..', '..', 'frontend', 'assets', 'dadok.jpg')); W, H = t.image.size
    b = n.nodes['Principled BSDF']; n.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .5; o.data.materials.append(m)
    k = (W / H) / (.56 / .72)  # 그림이 눌리지 않게 가운데만 써요
    for u in o.data.uv_layers[0].data: u.uv = ((u.uv[0] - .5) / max(k, 1) + .5, (u.uv[1] - 1) * min(k, 1) + 1)
def globe():
    cyl(0, 0, 0, .24, .06, mat('8a5a38', .5), .2); cyl(0, 0, .05, .03, .16, BRASS); g = group(0, 0, 0, .58); g.rotation_euler = (0, rad(20), 0)
    ball(0, 0, 0, .35, .35, .35, mat('8fbccb', .45), g); bpy.ops.mesh.primitive_torus_add(major_radius=.4, minor_radius=.018, location=(0, 0, 0), rotation=(rad(90), 0, 0), major_segments=64); fin(bpy.context.object, BRASS, par=g)
    for la, lo, s, r in ((38, -112, .13, 1), (12, -92, .1, 1.3), (55, -70, .1, .7), (-18, -118, .1, 1.5), (-35, -70, .08, 1), (30, -55, .12, .9), (5, -140, .09, 1)):
        p = Vector((math.cos(rad(la)) * math.cos(rad(lo)), math.cos(rad(la)) * math.sin(rad(lo)), math.sin(rad(la)))); o = ball(*(p * .335), s, s * r, .03, mat('9cc48f', .8), g); o.rotation_euler = p.to_track_quat('Z', 'Y').to_euler()
def clock():
    g = group(0, 0, 0, .46); f = (90, 0, 0); cyl(0, 0, -.1, .38, .2, SAGE, rot=f, par=g, bev=.03); cyl(0, -.1, -.01, .32, .02, CREAM, rot=f, par=g)
    for i in range(12): a = rad(i * 30); box(math.sin(a) * .27, -.115, math.cos(a) * .27 - .02, .018 if i % 3 else .03, .01, .04, DEEP, .002, par=g)
    for a, l, w in ((-60, .16, .035), (48, .23, .025)): h = group(0, 0); h.parent = g; h.rotation_euler = (0, rad(a), 0); box(0, -.125, -.02, w, .012, l, DEEP, .004, par=h)
    ball(0, -.13, 0, .03, .02, .03, BRASS, g)
    for s in (-1, 1): ball(s * .22, 0, .42, .13, .1, .1, BRASS, g, (0, s * 28, 0)); cyl(s * .22, 0, -.46, .03, .16, BRASS, .045, (0, s * -22, 0), par=g)
    cyl(0, 0, .38, .02, .12, BRASS, par=g)
def candle():
    cyl(0, 0, 0, .3, .05, mat('b98352', .5), .3); cyl(0, 0, .05, .23, .42, mat('f6d9bf', .35, 0, .25), .23, bev=.03); cyl(0, 0, .46, .19, .02, mat('fff3dc', .6, 0, .8)); box(0, -.232, .17, .2, .012, .14, CREAM, .004); cyl(0, 0, .47, .01, .07, mat('3a2a20')); ball(0, 0, .6, .045, .045, .1, mat('ffc65c', .5, 0, 9)); light(0, -.1, .62, 10, 'ffb45c', .08)
# 다독이 방 가구
def window():
    W = mat('f7f0e2', .6); box(0, .05, .1, 1.0, .04, 1.05, mat('bfe0ea', .4, 0, .55)); ball(-.2, .03, .3, .34, .02, .2, mat('9cc4a4', .9)); ball(.25, .03, .25, .4, .02, .2, mat('7fa98e', .9)); ball(.24, .03, .86, .09, .02, .09, mat('ffe9a8', .8, 0, 1.5))
    for x in (-.5, .5): box(x, 0, .06, .08, .12, 1.13, W)
    for z in (.06, 1.11): box(0, 0, z, 1.08, .12, .08, W)
    box(0, 0, .1, .045, .08, 1.02, W); box(0, 0, .62, .98, .08, .045, W); box(0, -.06, .0, 1.24, .24, .07, W); cyl(0, -.1, 1.27, .02, 1.5, BRASS, rot=(0, 90, 0)); bpy.context.object.location = (0, -.1, 1.27)
    for s in (-1, 1):
        for i in range(5): cyl(s * (.45 + i * .058), -.1 - .025 * (i % 2), .06, .042, 1.2, APR, .036, bev=0)
def armchair():
    C = mat('8fb59b', .95); L = mat('a4c6ae', .95); box(0, .05, .16, .92, .72, .24, C, .08); box(0, .34, .3, .9, .2, .78, C, .1); box(0, -.02, .36, .6, .6, .16, L, .07)
    for s in (-1, 1): box(s * .42, 0, .2, .2, .74, .44, C, .09); cyl(s * .36, -.24, 0, .035, .18, mat('8a5a38', .5), .05); cyl(s * .36, .28, 0, .035, .18, mat('8a5a38', .5), .05)
    box(.06, .16, .5, .36, .12, .34, APR, .06, (-14, 8, 0))
def table():
    O = mat('b98352', .5); cyl(0, 0, .52, .33, .05, O); cyl(0, 0, .03, .035, .5, O); cyl(0, 0, 0, .2, .04, O, .14); cyl(.03, -.02, .57, .1, .03, BRASS); cyl(.03, -.02, .6, .02, .32, BRASS); cyl(.03, -.02, .88, .24, .28, mat('ffe3b0', .8, 0, 1.4), .14, bev=0); box(-.17, -.14, .57, .17, .13, .035, DEEP, .008, (0, 0, 14)); box(-.17, -.14, .605, .15, .12, .03, APR, .008, (0, 0, -8)); light(0, -.35, .8, 9, 'ffcf8a', .15)
def bookcase():
    O = mat('c89a68', .6); I = mat('a97c4e', .8); box(0, .13, 0, .92, .04, 1.62, I)
    for s in (-1, 1): box(s * .46, 0, 0, .06, .3, 1.66, O)
    for z in (0, .42, .83, 1.24, 1.62): box(0, 0, z, .92, .3, .05, O)
    K = ['7fa98e', 'e2a77f', '3a6a50', 'f3ead6', 'c97f6b', '8fbccb', 'e6c874']; n = 0
    for z, stop in ((.47, .36), (.88, .12), (1.29, .38), (.05, .3)):
        x = -.4
        while x < stop: w = .055 + (n * 7 % 5) * .008; box(x + w / 2, -.02, z, w - .006, .2, .24 + (n * 5 % 4) * .025, mat(K[n * 3 % 7], .7), .006); x += w; n += 1
    ball(.28, -.02, .97, .09, .09, .09, mat('8fbccb', .4)); cyl(.28, -.02, .88, .05, .03, BRASS)
def fireplace():
    W = mat('f1e6d4', .75); B = mat('b8765c', .9)
    for s in (-1, 1): box(s * .47, 0, 0, .24, .34, .86, W, .02)
    box(0, -.01, .66, 1.2, .37, .24, W, .02); box(0, -.03, .9, 1.36, .44, .07, mat('b98352', .5), .015); box(0, .14, 0, .8, .04, .7, mat('4a2f28', 1)); box(0, -.12, 0, 1.3, .5, .04, mat('cdbfae', .8))
    for z in range(5):
        for s in (-1, 1): box(s * .315, -.02, .05 + z * .125, .08, .26, .115, B, .01)
    for a, z in ((14, .08), (-14, .1), (3, .17)): cyl(0, -.02, z, .045, .46, mat('7a4f33', .9), rot=(0, 90, a)); bpy.context.object.location = (0, -.03, z)
    for x, h, k in ((-.1, .2, 'ffb347'), (.02, .3, 'ff9a3c'), (.12, .18, 'ffc65c')): ball(x, -.05, .2 + h * .5, .06, .04, h * .62, mat(k, .5, 0, 5))
    light(0, -.3, .3, 12, 'ff9a4a', .15); cyl(-.45, -.04, .97, .055, .15, mat('f6d9bf', .4)); ball(-.45, -.04, 1.17, .018, .018, .04, mat('ffc65c', .5, 0, 8)); cyl(.42, -.04, .97, .07, .13, SAGE, .05)
    for a in range(6): ball(.42 + .07 * math.cos(a), -.04 + .05 * math.sin(a), 1.17 + .03 * (a % 2), .05, .05, .05, mat('eab6a0' if a % 2 else 'f3ead6', .9))
def cat():
    C = mat('e8b98d', .95); D = mat('cf9565', .95); W = mat('fbf3e6', .95); ball(.08, .02, .2, .4, .32, .25, C); ball(-.27, -.12, .22, .2, .18, .18, C); ball(-.33, -.25, .165, .09, .06, .06, W)
    for s in (-1, 1): cyl(-.27 + s * .11, -.1, .34, .065, .13, C, .008, (0, s * 14, 0)); box(-.31 + s * .078, -.292, .225, .06, .012, .012, mat('4a3022'), .003, (0, s * 10, 0))
    ball(-.325, -.31, .19, .017, .012, .012, mat('d98a86'))
    for i in range(3): ball(.06 + i * .13, .0, .425 - .012 * i * i, .032, .17, .03, D)
    for i in range(40): a = rad(8 - i * 3.6); ball(.08 + .43 * math.cos(a), .34 * math.sin(a), .075, .062, .062, .062, D if i // 5 % 2 or i > 34 else C)
def rug():
    for i, k in enumerate(('7fa98e', 'f3ead6', 'e2a77f', 'f3ead6', 'a4c6ae')): cyl(0, 0, i * .006, .98 - i * .17, .02, mat(k, 1), v=96, bev=.006)
    for i in range(72): a = rad(i * 5); box(1.02 * math.cos(a), 1.02 * math.sin(a), 0, .09, .018, .012, mat('f3ead6', 1), .003, (0, 0, i * 5))
BOOKS = ['7fa98e', 'e2a77f', '3a6a50', 'f3ead6', 'c97f6b', '8fbccb', 'e6c874']
def garland():
    for i in range(25):
        x = -1.2 + i * .1; ball(x, 0, .52 + .34 * (x / 1.2) ** 2, .022, .022, .022, BRASS)
    for i in range(9):
        x = -1.08 + i * .27; z = .5 + .34 * (x / 1.2) ** 2; bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.15, depth=.03, location=(x, 0, z - .1), rotation=(rad(90), 0, 0)); o = bpy.context.object; bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=.15, depth=.03, location=(x, 0, z - .1), rotation=(rad(90), rad(180), 0)); p = bpy.context.object; bpy.data.objects.remove(o); p.data.materials.append(mat(BOOKS[i % 7], .9))
def shelf():
    O = mat('b98352', .5); box(0, 0, .3, 1.3, .3, .06, O, .012)
    for s in (-1, 1): box(s * .48, .05, .1, .05, .2, .2, O, .01)
    x = -.58
    for i in range(7): w = .06 + (i * 7 % 5) * .008; box(x + w / 2, 0, .36, w - .006, .2, .26 + (i * 5 % 4) * .03, mat(BOOKS[i * 3 % 7], .7), .006); x += w
    cyl(.5, 0, .36, .09, .13, APR, .11); [ball(.5 + .09 * math.cos(a), .06 * math.sin(a), .56 + .03 * (a % 2), .07, .07, .09, SAGE if a % 2 else DEEP) for a in range(6)]
def pendant():
    cyl(0, 0, .5, .012, 1.0, BRASS); cyl(0, 0, .14, .36, .34, mat('ffe3b0', .8, 0, 1.6), .14, bev=0); cyl(0, 0, .13, .365, .025, APR, .362); cyl(0, 0, .47, .145, .03, BRASS, .1); ball(0, 0, .13, .1, .1, .1, mat('fff0c8', .5, 0, 5))
def moon():
    m = mat('ffe9a8', .7, 0, 1.6)
    for i in range(41): a = rad(62 + i * 5.9); k = math.sin(math.pi * i / 40); ball(.36 * math.cos(a), 0, .5 + .36 * math.sin(a), .025 + .095 * k, .05, .025 + .095 * k, m)
    for x, z, s in ((.2, .62, .055), (.34, .42, .035), (.1, .4, .03)): ball(x, 0, z, s, .03, s, mat('fff6d8', .6, 0, 3))
def pouf():
    for i in range(12): a = rad(i * 30); ball(.24 * math.cos(a), .24 * math.sin(a), .22, .25, .25, .21, mat('e2a77f' if i % 2 else 'f1c9ad', .95))
    cyl(0, 0, .4, .07, .05, CREAM)
def pile():
    z = 0
    for i, (w, a) in enumerate(((.74, 4), (.66, -9), (.7, 12), (.58, -4), (.5, 16))): h = .1 + .02 * (i % 2); box(.02 * (i % 3), 0, z, w, .5, h, mat(BOOKS[(i * 2) % 7], .7), .012, (0, 0, a)); box(.02 * (i % 3), -.012, z + .016, w - .04, .5, h - .032, mat('fbf3e6', .9), .004, (0, 0, a)); z += h
    cyl(0, 0, z, .11, .15, CREAM, .13); ball(.15, 0, z + .08, .05, .02, .05, CREAM); cyl(0, 0, z + .145, .115, .01, mat('8a5a38', .4))
def tea():
    O = mat('b98352', .5); cyl(0, 0, .18, .62, .05, O); [cyl(.42 * math.cos(rad(a)), .42 * math.sin(rad(a)), 0, .035, .18, O) for a in (45, 135, 225, 315)]
    ball(-.12, .05, .4, .2, .2, .17, SAGE); ball(-.12, .05, .575, .03, .03, .03, BRASS); cyl(-.12, .05, .54, .1, .025, DEEP); cyl(.1, .05, .36, .03, .22, SAGE, .02, (0, 50, 0))
    for x, y in ((.3, -.18), (-.36, -.3)): cyl(x, y, .23, .12, .015, CREAM); cyl(x, y, .245, .06, .1, CREAM, .09); cyl(x, y, .335, .078, .008, mat('b5713f', .4))
def basket():
    W = mat('c89a68', .9); L = mat('a97c4e', .9)
    for i in range(7): cyl(0, 0, i * .06, .34 + i * .012, .062, W if i % 2 else L, .35 + i * .012, bev=.015)
    for x, y, z, s, k in ((-.16, -.05, .5, .19, 'e2a77f'), (.17, -.08, .5, .18, '8fbccb'), (.02, .12, .58, .18, 'f3ead6')): ball(x, y, z, s, s, s, mat(k, 1)); [cyl(x, y, z - .01, s * 1.015, .02, mat(k, .8), rot=(a, a * .6, 0)) for a in (20, 70, 120)]
    for s in (-1, 1): cyl(.12 + s * .05, -.1, .55, .014, .5, BRASS, rot=(0, s * 24, 0))
def gramophone():
    O = mat('8a5a38', .5); box(0, 0, 0, .62, .5, .5, mat('b98352', .5), .02); box(0, -.252, .08, .46, .01, .34, O, .005); box(0, 0, .5, .56, .46, .18, O, .02); cyl(-.02, -.02, .69, .22, .02, mat('2f2a2a', .3)); cyl(-.02, -.02, .7, .07, .022, APR)
    cyl(.18, .14, .68, .025, .34, BRASS); g = group(.17, .1, 0, 1.02); g.rotation_euler = (rad(62), 0, rad(-22)); cyl(0, 0, 0, .05, .3, BRASS, .16, par=g, bev=0); cyl(0, 0, .3, .16, .12, BRASS, .32, par=g, bev=0); cyl(0, 0, .415, .3, .012, mat('8a6a30', .6), .3, par=g)
def telescope():
    O = mat('8a5a38', .5)
    for a in (90, 210, 330): g = group(0, 0, a, .78); g.rotation_euler = (0, rad(158), rad(a)); cyl(0, 0, 0, .028, .84, O, .018, par=g)
    ball(0, 0, .8, .06, .06, .06, BRASS); g = group(0, 0, 0, .86); g.rotation_euler = (0, rad(58), 0); cyl(0, 0, -.42, .06, .4, DEEP, .075, par=g); cyl(0, 0, -.02, .085, .5, SAGE, .1, par=g); [cyl(0, 0, z, r, .05, BRASS, par=g) for z, r in ((-.44, .07), (-.04, .098), (.46, .115))]
def bear():
    C = mat('c99a6c', .95); L = mat('ecd3b0', .95); K = mat('3a2a20'); ball(0, 0, .3, .26, .22, .28, C); ball(0, -.12, .28, .17, .12, .19, L); ball(0, -.02, .7, .24, .21, .22, C); ball(0, -.2, .65, .1, .07, .08, L); ball(0, -.265, .675, .032, .02, .024, K)
    for s in (-1, 1): ball(s * .18, 0, .88, .085, .06, .085, C); ball(s * .18, -.045, .88, .05, .03, .05, L); ball(s * .09, -.195, .75, .025, .018, .028, K); ball(s * .27, -.08, .36, .09, .09, .17, C, None, (0, s * -28, 0)); ball(s * .17, -.22, .1, .11, .15, .1, C); ball(s * .17, -.36, .1, .065, .02, .06, L)
    for s in (-1, 1): ball(s * .07, -.2, .5, .07, .03, .045, APR)
def trophy():
    cyl(0, 0, 0, .2, .12, mat('8a5a38', .5), .18); cyl(0, 0, .12, .1, .04, BRASS, .06); cyl(0, 0, .16, .03, .14, BRASS); cyl(0, 0, .3, .08, .34, BRASS, .22); cyl(0, 0, .63, .225, .03, BRASS)
    for s in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=.11, minor_radius=.02, location=(s * .22, 0, .5), rotation=(rad(90), 0, 0)); fin(bpy.context.object, BRASS)
    ball(0, -.17, .48, .07, .03, .07, mat('fff0c8', .5, 0, 1))
def star(x, y, z, r, d, m, par=None, rot=(90, 0, 0)):
    v = [(r * (1 if i % 2 == 0 else .48) * math.sin(rad(i * 36)), r * (1 if i % 2 == 0 else .48) * math.cos(rad(i * 36)), k) for k in (-d / 2, d / 2) for i in range(10)]
    me = bpy.data.meshes.new('s'); me.from_pydata(v, [], [tuple(range(9, -1, -1)), tuple(range(10, 20))] + [(i, (i + 1) % 10, 10 + (i + 1) % 10, 10 + i) for i in range(10)]); o = bpy.data.objects.new('s', me); S.collection.objects.link(o); o.location = (x, y, z); return fin(o, m, min(d, r) * .22, rot, par)
def ring(x, y, z, R, r, m, rot=(90, 0, 0), par=None, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(x, y, z), major_segments=72); o = bpy.context.object; o.scale = sc; return fin(o, m, 0, rot, par)
# 바닷가 서재
def sea_window():
    W = mat('f4efe6', .6); cyl(0, .06, .13, .55, .04, mat('bfe6f2', .4, 0, .6), rot=(90, 0, 0)); bpy.context.object.location = (0, .06, .68)
    for i, (k, z) in enumerate((('4f9fc2', .4), ('7fc0d8', .5))): ball((.1, -.06)[i], .03 + i * .012, z - .05, (.36, .43)[i], .015, (.15, .13)[i], mat(k, .5, 0, .3))
    ball(.2, .04, .92, .09, .02, .09, mat('ffe9a8', .8, 0, 1.5)); box(-.12, .0, .5, .24, .03, .06, mat('f08a75', .8), .02); ball(-.12, 0, .67, .012, .012, .14, W)
    for s in (-1, 1): ball(-.12 + s * .055, 0, .66, .05, .012, .1, W)
    ring(0, 0, .68, .55, .075, W); ring(0, -.03, .68, .5, .02, BRASS)
    for i in range(8): a = rad(i * 45 + 22); ball(.55 * math.cos(a), -.075, .68 + .55 * math.sin(a), .028, .02, .028, BRASS)
def sea_armchair():
    O = mat('b98352', .6); g = group(0, .1, 0, .1)
    for s in (-1, 1): box(s * .45, .1, 0, .06, .06, 1.12, O, .015, (-16, 0, 0)); box(s * .45, -.05, .1, .06, .9, .06, O, .015); box(s * .45, -.36, 0, .06, .06, .5, O, .015); box(s * .45, -.06, .5, .12, .74, .05, O, .015)
    for i in range(7): k = mat('2f5f86' if i % 2 else 'fbf6ec', .95); box(-.36 + i * .12, .24, .3, .121, .05, .82, k, .015, (-16, 0, 0)); box(-.36 + i * .12, -.08, .3, .121, .62, .06, k, .015)
    box(0, .2, .84, .5, .13, .2, APR, .06, (-16, 0, 0)); star(.02, -.02, .52, .15, .07, APR, rot=(70, 10, 0))
def sea_table():
    O = mat('b98352', .7); B = mat('8fa3ad', .4, .8); cyl(0, 0, 0, .24, .26, O, .3); cyl(0, 0, .26, .3, .26, O, .24); [cyl(0, 0, z, r, .035, B, r) for z, r in ((.07, .272), (.4, .285))]; cyl(0, 0, .52, .3, .035, O)
    for i in range(4): cyl(.05, 0, .555 + i * .11, .115 - i * .012, .11, mat('f08a75' if i % 2 else 'fbf6ec', .7), .103 - i * .012, bev=0)
    cyl(.05, 0, .995, .1, .02, DEEP); cyl(.05, 0, 1.015, .055, .1, mat('ffe3a0', .5, 0, 4)); cyl(.05, 0, 1.115, .085, .09, mat('f08a75', .7), .0); light(.05, -.35, 1.0, 9, 'ffcf8a', .1); star(-.17, -.17, .6, .08, .035, APR, rot=(70, 20, 0))
def sea_bookcase():
    H = mat('5f9fbf', .7); I = mat('e3d3b6', .8); W = mat('fbf6ec', .7)
    def hw(z): return .47 * (1 if z < .55 else max(0, 1 - ((z - .55) / 1.13) ** 2.2))
    for i in range(34): z = i * .05; w = max(hw(z + .025), .02); box(0, .13, z, w * 2, .04, .051, I, 0); [box(s * w, 0, z, .055, .32, .056, W if z < .1 else H, .008, (0, s * -math.degrees(math.atan2(hw(z) - hw(z + .05), .05)) * .9, 0)) for s in (-1, 1)]
    for z in (.02, .43, .82, 1.18): box(0, 0, z, hw(z) * 2, .28, .045, W, .01)
    n = 0
    for z, h in ((.475, .22), (.865, .18), (.065, .24), (1.225, .13)):
        x = -hw(z + h) + .07; stop = hw(z + h) - (.1 if n else .16)
        while x < stop: w = .055 + (n * 7 % 5) * .008; box(x + w / 2, -.02, z, w - .006, .2, h + (n * 5 % 4) * .02, mat(BOOKS[n * 3 % 7], .7), .006); x += w; n += 1
def sea_fireplace():
    W = mat('efe4cf', .6); box(0, 0, 0, 1.24, .42, .2, W, .02); box(0, 0, .2, 1.16, .36, .04, mat('ecd9ab', 1), .01); box(0, .17, .2, 1.14, .02, .66, mat('8fd0e4', .5, 0, .55), 0); box(0, 0, .86, 1.24, .42, .09, W, .02)
    for s in (-1, 1): box(s * .59, 0, .2, .05, .4, .68, W, .01)
    for x, h, k in ((-.42, .42, '4fa58a'), (-.33, .3, '7cc3a2'), (.4, .36, '4fa58a')): [ball(x + .03 * (i % 2), .05, .27 + i * h / 4, .03, .02, .08, mat(k, .8)) for i in range(4)]
    for x, z, k, s in ((-.12, .56, 'ff9a5c', 1), (.22, .42, 'ffd166', -1), (.1, .7, 'f08a9c', 1)): ball(x, -.05, z, .1, .04, .065, mat(k, .6, 0, .25)); star(x - s * .11, -.05, z, .06, .03, mat(k, .6, 0, .25)); ball(x + s * .06, -.088, z + .015, .014, .01, .016, mat('2a2a33'))
    for i in range(5): ball(.38 - .02 * (i % 2), -.05, .5 + i * .07, .014 + .004 * i, .014, .014 + .004 * i, mat('f4fbff', .2, 0, .8))
    for x, k in ((.12, 'f08a75'), (-.22, 'f6b5a5')): [ball(x + .05 * j, -.02, .29 + .05 * (1 - abs(j)), .025, .025, .08, mat(k, .8), None, (0, j * 22, 0)) for j in (-1, 0, 1)]
def sea_rug():
    for i in range(9): x = -.98 + i * .245; box(x, 0, 0, .247, 1.7, .025, mat('5f9fbf' if i % 2 else 'fbf6ec', 1), .006)
    for s in (-1, 1): [box(s * 1.13, -.8 + i * .1, 0, .09, .025, .015, mat('f08a75', 1), .004) for i in range(17)]
def sea_pendant():
    cyl(0, 0, .66, .012, .84, BRASS); ball(0, 0, .4, .28, .28, .28, mat('fff1cf', .4, 0, 1.6)); cyl(0, 0, .63, .1, .07, BRASS, .06); R = mat('c7b08c', .9)
    for a in (0, 60, 120): ring(0, 0, .4, .295, .013, R, (90, 0, a))
    ring(0, 0, .4, .295, .013, R, (0, 0, 0)); ring(0, 0, .55, .25, .013, R, (0, 0, 0)); ring(0, 0, .25, .25, .013, R, (0, 0, 0))
def sea_moon():
    star(0, 0, .5, .44, .12, APR); [ball(.0 + r * math.sin(rad(i * 72)), -.075, .5 + r * math.cos(rad(i * 72)), .03, .02, .03, mat('fbd3c6', .8)) for i in range(5) for r in (.12, .24)]; ball(0, -.075, .5, .035, .02, .035, mat('fbd3c6', .8))
def sea_bear():
    C = mat('6fa9c9', .9); L = mat('f4efe6', .95); K = mat('2a2a33'); ball(-.05, 0, .32, .42, .32, .31, C); ball(-.09, -.05, .24, .37, .3, .23, L); ball(.36, .02, .36, .16, .11, .1, C, None, (0, -38, 0))
    for s in (-1, 1): ball(.5 + s * .07, .0, .56, .06, .05, .14, C, None, (0, s * 46, 0))
    ball(-.27, -.262, .37, .028, .02, .034, K); ball(-.262, -.281, .382, .009, .006, .01, L); ball(-.36, -.24, .28, .04, .015, .022, APR); ball(.02, -.31, .24, .13, .04, .07, C, None, (0, 30, 0)); cyl(-.08, 0, .6, .014, .14, mat('bfe6f2', .3, 0, .5))
    for s in (-1, 1): ball(-.08 + s * .07, 0, .77, .05, .04, .075, mat('bfe6f2', .3, 0, .5), None, (0, s * 40, 0))
# 별밤 서재
def night_window():
    W = mat('776fa6', .6); box(0, .07, .1, .96, .02, .66, mat('2c2a5a', .5, 0, .35), 0); cyl(0, .06, .76, .48, .04, mat('2c2a5a', .5, 0, .35), rot=(90, 0, 0)); bpy.context.object.location = (0, .065, .76)
    ball(.16, .03, .86, .15, .02, .15, mat('ffe9a8', .8, 0, 1.6)); ball(.23, .015, .9, .12, .02, .12, mat('2c2a5a', .5, 0, .35))
    for x, z, s in ((-.25, .95, .06), (-.3, .5, .045), (.28, .5, .05), (-.08, .7, .035), (.05, .36, .04)): star(x, .02, z, s, .02, mat('fff0c0', .5, 0, 2.5))
    for s in (-1, 1): box(s * .5, 0, .06, .08, .14, .72, W)
    for i in range(24): a = rad(i * 180 / 23); ball(.5 * math.cos(a), 0, .77 + .5 * math.sin(a), .046, .07, .046, W)
    box(0, 0, .02, 1.2, .24, .08, W); box(0, .01, .1, .04, .08, 1.14, W); box(0, .01, .72, .96, .08, .04, W)
def night_armchair():
    C = mat('8b7fc0', .95); L = mat('c3baea', .95); ball(0, .12, .6, .5, .36, .52, C); ball(0, -.1, .62, .39, .28, .4, L); cyl(0, 0, .1, .44, .3, C, .5, bev=.06); ball(0, -.12, .42, .42, .4, .12, mat('b3a8dc', .95)); cyl(0, 0, .03, .06, .1, BRASS); cyl(0, 0, 0, .28, .04, BRASS, .2)
    star(.02, -.2, .62, .19, .12, APR, rot=(76, 0, 8))
def night_table():
    O = mat('665e94', .5); cyl(0, 0, .5, .34, .05, O); cyl(0, 0, .04, .2, .46, O, .045); cyl(0, 0, 0, .24, .05, O, .2); ring(0, 0, .525, .34, .014, BRASS, (0, 0, 0))
    cyl(.05, 0, .55, .1, .05, BRASS, .06); ball(.05, 0, .8, .22, .22, .22, mat('ffeab8', .7, 0, 1.7)); [ball(.05 + x, -.2 + abs(x) * .3, z, s, .02, s, mat('f7d48a', .8, 0, 1)) for x, z, s in ((-.08, .86, .045), (.07, .75, .055), (.02, .92, .03))]; light(.05, -.4, .8, 8, 'ffd890', .15); box(-.2, -.15, .55, .17, .13, .035, DEEP, .008, (0, 0, 14)); box(-.2, -.15, .585, .15, .12, .03, APR, .008, (0, 0, -8))
def night_bookcase():
    O = mat('665e94', .6); I = mat('3d3768', .8); box(0, .13, 0, .92, .04, 1.2, I, 0); cyl(0, .13, 1.2, .46, .04, I, rot=(90, 0, 0)); bpy.context.object.location = (0, .13, 1.2)
    for s in (-1, 1): box(s * .46, 0, 0, .06, .3, 1.2, O)
    for i in range(30): a = rad(i * 180 / 29); box(.46 * math.cos(a), 0, 1.2 + .46 * math.sin(a) - .03, .06, .3, .06, O, .01, (0, -math.degrees(a), 0))
    for z in (0, .4, .8, 1.18): box(0, 0, z, .92, .3, .05, O)
    n = 0
    for z, stop in ((.45, .36), (.85, .08), (.05, .3), (1.23, .1)):
        x = -.4 if z < 1.2 else -.3
        while x < stop: w = .055 + (n * 7 % 5) * .008; box(x + w / 2, -.02, z, w - .006, .2, .23 + (n * 5 % 4) * .025, mat(BOOKS[n * 3 % 7], .7), .006); x += w; n += 1
    ball(.26, -.02, .98, .1, .1, .1, mat('e39ac0', .5)); ring(.26, -.02, .98, .15, .012, BRASS, (68, 14, 0)); star(.22, -.04, 1.33, .1, .05, BRASS); star(0, -.16, 1.62, .09, .05, BRASS)
def night_fireplace():
    C = mat('6d659c', .6); box(0, 0, 0, 1.24, .46, .08, mat('4a4470', .7)); box(0, .02, .08, 1.1, .4, .78, C, .08); box(0, 0, .86, 1.24, .46, .09, mat('4a4470', .6), .02); cyl(0, -.17, .46, .33, .06, BRASS, rot=(90, 0, 0)); bpy.context.object.location = (0, -.18, .46); cyl(0, 0, 0, .29, .07, mat('2a2030', 1), rot=(90, 0, 0)); bpy.context.object.location = (0, -.19, .46)
    for x, h, k in ((-.1, .2, 'ff9ecb'), (.01, .32, 'ffb347'), (.11, .19, 'ffd98a')): ball(x, -.24, .26 + h * .55, .07, .03, h * .6, mat(k, .5, 0, 4))
    light(0, -.45, .45, 9, 'ffb070', .12); [star(x, -.2, z, .055, .03, BRASS) for x, z in ((-.44, .72), (.44, .72), (-.44, .2), (.44, .2))]
def night_rug():
    star(0, 0, .0, 1.12, .03, mat('8b7fc0', 1), rot=(0, 0, 0)); star(0, 0, .02, .86, .03, mat('fae8bd', 1), rot=(0, 0, 0)); star(0, 0, .04, .62, .03, mat('f2c35b', 1), rot=(0, 0, 0))
def night_pendant():
    cyl(0, 0, .66, .012, .84, BRASS); ball(0, 0, .4, .25, .25, .25, mat('f6b9d2', .5, 0, .9)); ball(0, 0, .43, .252, .252, .1, mat('ffd9a8', .5, 0, 1.2)); ring(0, 0, .4, .4, .024, BRASS, (16, 20, 0)); cyl(0, 0, .63, .07, .05, BRASS, .04); light(0, -.5, .4, 5, 'ffd0e0', .2)
def night_moon():
    ball(0, 0, .5, .27, .12, .27, mat('e39ac0', .6, 0, .4)); ball(.02, -.03, .55, .25, .1, .06, mat('f7c9dd', .6, 0, .5)); ring(0, 0, .5, .43, .035, mat('ffd98a', .5, 0, .5), (17, 20, 0)); [star(x, 0, z, s, .03, mat('ffe9a8', .5, 0, 1.8)) for x, z, s in ((-.38, .84, .075), (.36, .2, .06), (.32, .86, .045))]
def night_garland():
    for i in range(25): x = -1.2 + i * .1; ball(x, 0, .52 + .34 * (x / 1.2) ** 2, .018, .018, .018, BRASS)
    for i in range(9): x = -1.08 + i * .27; z = .5 + .34 * (x / 1.2) ** 2; star(x, 0, z - .11, .12, .04, mat(('ffe08a', 'f6b9d2', 'c3baea')[i % 3], .6, 0, .9))
def night_bear():
    bear(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if abs(o.location.z - .88) < .01 and abs(abs(o.location.x) - .18) < .01]
    for s in (-1, 1): ball(s * .1, 0, 1.0, .065, .05, .2, mat('c99a6c', .95), None, (0, s * 9, 0)); ball(s * .1, -.04, 1.0, .035, .02, .14, mat('ecd3b0', .95), None, (0, s * 9, 0))
VIEW = {'garland': (2.7, .62, 5), 'shelf': (1.5, .38, 6), 'pendant': (1.5, .75, 4), 'moon': (1.1, .5, 0), 'pouf': (1.2, .24, 14), 'pile': (1.1, .4, 14), 'tea': (1.45, .32, 16), 'basket': (1.25, .46, 13), 'gramophone': (1.6, .7, 10), 'telescope': (1.5, .66, 8), 'bear': (1.35, .58, 8), 'trophy': (.95, .34, 8), 'window': (1.62, .66, 9), 'armchair': (1.3, .56, 12), 'table': (1.3, .6, 10), 'bookcase': (1.86, .86, 9), 'fireplace': (1.6, .64, 10), 'cat': (1.12, .22, 14), 'rug': (2.3, 0, 13)}.get(WHAT, (1.32, .58, 9))
{'window': window, 'armchair': armchair, 'table': table, 'bookcase': bookcase, 'fireplace': fireplace, 'cat': cat, 'rug': rug, 'plant': plant, 'lamp': lamp, 'frame': frame, 'globe': globe, 'clock': clock, 'candle': candle, 'garland': garland, 'shelf': shelf, 'pendant': pendant, 'moon': moon, 'pouf': pouf, 'pile': pile, 'tea': tea, 'basket': basket, 'gramophone': gramophone, 'telescope': telescope, 'bear': bear, 'trophy': trophy}[WHAT]() if f'{THEME}_{WHAT}' not in globals() else globals()[f'{THEME}_{WHAT}']()
c = Vector((0, 0, VIEW[1])); d = Vector((0, -math.cos(rad(VIEW[2])), math.sin(rad(VIEW[2])))); cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = VIEW[0]; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); co.location = c + d * 10; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
for loc, e, sz, col in (((-4, -5, 6), 480, 4, 'fff1dc'), ((5, -4, 3), 120, 5, 'dfeee6')):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = sz; l.color = lin(col)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (c - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = lin('fff8ec'); S.world.node_tree.nodes['Background'].inputs[1].default_value = .5
S.render.resolution_x = S.render.resolution_y = 360; S.render.engine = 'CYCLES'; S.cycles.samples = SMP; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .5
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = OUT; bpy.ops.render.render(write_still=True)
