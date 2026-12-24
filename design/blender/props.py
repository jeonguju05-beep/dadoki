# 서재 장식 만들기. 실행: blender -b -P props.py -- <plant|lamp|frame|globe|clock|candle> <저장할 PNG> [샘플 수]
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
{'plant': plant, 'lamp': lamp, 'frame': frame, 'globe': globe, 'clock': clock, 'candle': candle}[WHAT]()
c = Vector((0, 0, .58)); d = Vector((0, -math.cos(rad(9)), math.sin(rad(9)))); cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.32; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); co.location = c + d * 10; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
for loc, e, sz, col in (((-4, -5, 6), 480, 4, 'fff1dc'), ((5, -4, 3), 120, 5, 'dfeee6')):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = sz; l.color = lin(col)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (c - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = lin('fff8ec'); S.world.node_tree.nodes['Background'].inputs[1].default_value = .5
S.render.resolution_x = S.render.resolution_y = 360; S.render.engine = 'CYCLES'; S.cycles.samples = SMP; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .5
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = OUT; bpy.ops.render.render(write_still=True)
