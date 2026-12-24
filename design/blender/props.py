# 서재 장식 만들기. 실행: blender -b -P props.py -- <plant|lamp|frame|globe|clock|candle, 다독이 방: window|armchair|table|bookcase|fireplace|cat|rug> <저장할 PNG> [샘플 수]
import bpy, sys, os, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; WHAT, OUT = A[0], A[1]; SMP = int(A[2]) if len(A) > 2 else 64
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, 'rooms.py'), encoding='utf-8').read()
exec(src[src.index('bpy.ops.wm.read_factory'):src.index('def shell(')].replace('random.seed(4); ', ''))  # 방 만들 때 쓴 도구를 그대로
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
VIEW = {'window': (1.62, .66, 9), 'armchair': (1.3, .56, 12), 'table': (1.3, .6, 10), 'bookcase': (1.86, .86, 9), 'fireplace': (1.6, .64, 10), 'cat': (1.12, .22, 14), 'rug': (2.3, 0, 24)}.get(WHAT, (1.32, .58, 9))
{'window': window, 'armchair': armchair, 'table': table, 'bookcase': bookcase, 'fireplace': fireplace, 'cat': cat, 'rug': rug, 'plant': plant, 'lamp': lamp, 'frame': frame, 'globe': globe, 'clock': clock, 'candle': candle}[WHAT]()
c = Vector((0, 0, VIEW[1])); d = Vector((0, -math.cos(rad(VIEW[2])), math.sin(rad(VIEW[2])))); cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = VIEW[0]; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); co.location = c + d * 10; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
for loc, e, sz, col in (((-4, -5, 6), 480, 4, 'fff1dc'), ((5, -4, 3), 120, 5, 'dfeee6')):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = sz; l.color = lin(col)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (c - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = lin('fff8ec'); S.world.node_tree.nodes['Background'].inputs[1].default_value = .5
S.render.resolution_x = S.render.resolution_y = 360; S.render.engine = 'CYCLES'; S.cycles.samples = SMP; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .5
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = OUT; bpy.ops.render.render(write_still=True)
