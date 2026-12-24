# 3D 다독이 만들기. 실행: blender -b -P dadok.py -- <idle|walk|think|read|hop> <저장 폴더> [시작] [끝] [샘플] [크기]
import bpy, sys, math
from math import sin, cos, pi, radians as rad
A = sys.argv[sys.argv.index('--') + 1:]; WHAT, OUT = A[0], A[1]
N = {'idle': 20, 'walk': 12, 'think': 20, 'read': 24, 'hop': 12}[WHAT]; F0 = int(A[2]) if len(A) > 2 else 0; F1 = int(A[3]) if len(A) > 3 else N; SMP = int(A[4]) if len(A) > 4 else 40; PX = int(A[5]) if len(A) > 5 else 360
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; M = {}
def lin(h): return tuple((int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)
def mat(h, rough=.75, sheen=0, emit=0):
    k = (h, rough, sheen, emit)
    if k not in M:
        m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = rough; b.inputs['Sheen Weight'].default_value = sheen
        if emit: b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = emit
        M[k] = m
    return M[k]
def grp(x, y, z, par=None):
    o = bpy.data.objects.new('g', None); S.collection.objects.link(o); o.location = (x, y, z); o.parent = par; return o
def fin(o, m, par, rot=None):
    o.data.materials.append(m); o.parent = par
    if rot: o.rotation_euler = [rad(a) for a in rot]
    for p in o.data.polygons: p.use_smooth = True
    return o
def ball(x, y, z, sx, sy, sz, m, par, rot=None, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=(x, y, z)); o = bpy.context.object; o.scale = (sx, sy, sz); return fin(o, m, par, rot)
def ring(x, y, z, R, r, m, par, rot=(90, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=(x, y, z)); return fin(bpy.context.object, m, par, rot)
def box(x, y, z, w, d, h, m, par, bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; return fin(o, m, par)
CREAM, TAN, BROWN, WHITE = mat('f7ecdf', .85, .5), mat('d6c2ae', .85, .5), mat('b39a86', .85, .4), mat('fffaf3', .8, .3)
ORANGE, CLAW, FRAME, BLACK, IRIS = mat('eda23c', .45), mat('4a352b', .4), mat('3a2c26', .3), mat('140d0a', .12), mat('7a4420', .2)
root = grp(0, 0, 0); body = grp(0, 0, .22, root); head = grp(0, 0, 1.28, body)
# 몸: 아래가 통통한 달걀 모양
ball(0, 0, .72, .86, .74, .86, CREAM, body); ball(0, .12, .8, .88, .7, .86, TAN, body)
def belly(x, z, s=1):  # 배 깃털 무늬: 배 표면에 붙인 작은 초승달
    y = -.74 * math.sqrt(max(0, 1 - (x / .86) ** 2 - ((z - .72) / .86) ** 2)); ball(x, y + .004, z, .062 * s, .03, .034 * s, TAN, body, (8, 0, 0), 16); ball(x, y - .004, z + .026 * s, .064 * s, .034, .034 * s, CREAM, body, (8, 0, 0), 16)
for x, z in ((-.34, .92), (0, .9), (.34, .92), (-.18, .7), (.18, .7), (-.46, .66), (.46, .66), (0, .5), (-.32, .44), (.32, .44)): belly(x, z)
ball(0, .72, .3, .3, .28, .14, BROWN, body, (-24, 0, 0))  # 꼬리
# 머리
ball(0, 0, .5, .95, .8, .74, TAN, head)
for s in (-1, 1):
    ball(s * .36, -.36, .45, .5, .5, .53, WHITE, head, (0, 0, 0)); ball(s * .3, -.42, .1, .42, .36, .26, WHITE, head)
    for i, (l, a, z) in enumerate(((.42, 58, 1.12), (.36, 74, .98), (.28, 90, .86))): ball(s * (.72 + .05 * i), .02, z, .1, .09, l * .62, BROWN if i else TAN, head, (0, s * a, 0), 24)
for x, z, r in ((0, 1.1, 0), (0, .94, 0), (-.2, 1.12, 14), (.2, 1.12, -14), (-.38, 1.05, 26), (.38, 1.05, -26)):
    y = -.8 * math.sqrt(max(0, 1 - (x / .95) ** 2 - ((z - .5) / .74) ** 2)); ball(x, y, z, .036, .03, .085, BROWN, head, (-38, r, 0), 16)
ball(0, -.9, .3, .105, .13, .16, ORANGE, head, (14, 0, 0)); ball(0, -.965, .2, .055, .06, .1, ORANGE, head, (24, 0, 0))
eyes, lids = [], []
for s in (-1, 1):
    e = grp(s * .37, -.79, .5, head); e.rotation_euler = (0, 0, rad(s * 13)); ball(0, 0, 0, .245, .1, .25, mat('f3d9a8', .4), e)
    p = grp(0, 0, 0, e); ball(0, -.045, 0, .205, .08, .21, IRIS, p); ball(0, -.075, .012, .16, .065, .165, BLACK, p); ball(-.06, -.138, .075, .046, .014, .05, mat('ffffff', .2, 0, 1.2), p, None, 24); ball(.06, -.136, -.07, .02, .01, .022, mat('ffffff', .2, 0, .8), p, None, 16); eyes.append(p)
    l = ball(0, -.02, .5, .275, .15, .28, WHITE, e); k = ball(0, -.14, .24, .2, .035, .016, CLAW, e); lids.append((l, k))
    ring(s * .385, -.985, .49, .335, .026, FRAME, head, (90, 0, s * 13)); ball(s * .76, -.86, .5, .06, .05, .034, FRAME, head, None, 20)
ring(0, -1.03, .53, .075, .022, FRAME, head)
# 날개
wings = []
for s in (-1, 1):
    w = grp(s * .76, -.02, 1.12, body); ball(s * .06, 0, -.44, .17, .36, .56, TAN, w, (0, s * -10, 0))
    for i, y in enumerate((-.2, 0, .2)): ball(s * .11, y, -.86 + .05 * abs(i - 1), .1, .13, .24, BROWN, w, (0, s * -6, 0), 24)
    for y, z in ((-.12, -.3), (.1, -.36), (-.02, -.52), (-.18, -.56), (.16, -.62)): ball(s * .215, y, z, .02, .06, .045, BROWN, w, None, 16)
    wings.append(w)
# 발
feet = []
for s in (-1, 1):
    f = grp(s * .33, -.12, .1, root); ball(0, .06, .06, .13, .16, .12, ORANGE, f)
    for dx, r in ((-.13, 18), (0, 0), (.13, -18)): ball(dx, -.16, -.02, .066, .17, .066, ORANGE, f, (0, 0, -r), 24); ball(dx * 1.42, -.33, -.035, .034, .055, .04, CLAW, f, None, 16)
    feet.append(f)
# 책
book = grp(0, -1.02, .8, root); book.rotation_euler = (rad(-16), 0, 0); GREEN = mat('3d7a6e', .55)
for s in (-1, 1):
    h = grp(0, 0, 0, book); h.rotation_euler = (0, 0, rad(s * 17)); box(s * .33, 0, 0, .64, .035, .76, GREEN, h, .015); box(s * .32, .045, .01, .58, .06, .7, mat('fff8ea', .9), h, .012)
for r in (-1, 1): ball(-.31 + r * .038, -.12 - r * .012, .02, .058, .024, .1, mat('f7c3d9', .6), book, (0, r * 34, 0), 24)
leaf = grp(0, .09, 0, book); box(.29, 0, .08, .56, .008, .76, mat('fffdf6', .9), leaf, .002)
# 카메라와 빛
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); S.collection.objects.link(co); co.location = (0, -11, 2.5); co.rotation_euler = (rad(84.2), 0, 0); c.lens = 92; S.camera = co
for loc, e, sz, col in (((-3.6, -5, 6), 520, 3.5, 'fff1e0'), ((4.5, -4, 3), 190, 4, 'ffe3ea'), ((0, 4, 5), 330, 3, 'fff7ea')):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = sz; l.color = lin(col)[:3]; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = loc; d = -o.location.copy(); d.z += 1.2; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = lin('fff4ec'); W.node_tree.nodes['Background'].inputs[1].default_value = .55
S.render.engine = 'CYCLES'; S.cycles.samples = SMP; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.render.film_transparent = True; S.render.resolution_x = PX; S.render.resolution_y = PX; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.threads_mode = 'FIXED'; S.render.threads = 5
def lid(c):  # 0 뜸, 1 감음
    for l, k in lids: l.location.z = .5 - .5 * c; l.hide_render = c < .05; k.location.z = .24 - .3 * c; k.hide_render = c < .05
def wing(i, out=0, fwd=0, tw=0): wings[i].rotation_euler = (rad(-fwd), rad((-1 if i else 1) * out), rad((-1 if i else 1) * tw))
def look(x, z):
    for p in eyes: p.location.x = x; p.location.z = z
def pose(t):  # t: 0~1 되풀이
    a = 2 * pi * t * (-1 if WHAT == 'walk' else 1); br = sin(a); lid(0); look(0, 0); wing(0); wing(1); root.rotation_euler = (0, 0, 0); root.location = (0, 0, 0); root.scale = (1, 1, 1); body.location = (0, 0, .22); body.rotation_euler = (0, 0, 0); head.rotation_euler = (0, 0, 0); show = WHAT == 'read'
    for o in [book, *book.children_recursive]: o.hide_render = not show
    for i, f in enumerate(feet): f.location = ((1 if i else -1) * .33, -.12, .1); f.rotation_euler = (0, 0, 0)
    if WHAT == 'idle':
        body.scale = (1 - .008 * br, 1, 1 + .016 * br); head.rotation_euler = (0, rad(5 * sin(a)), rad(9 * sin(a))); look(.03 * sin(a), 0); wing(0, 3 + 3 * br); wing(1, 3 + 3 * br); lid(1 if .43 < t < .54 else 0)
    elif WHAT == 'walk':  # a가 거꾸로 흘러야 든 발은 앞으로, 디딘 발은 뒤로 가요
        root.rotation_euler = (0, 0, rad(52)); body.location.z = .22 + .05 * abs(sin(a)); body.rotation_euler = (rad(-4), rad(7 * sin(a)), rad(5 * cos(a))); head.rotation_euler = (rad(3), rad(-5 * sin(a)), rad(-4 * cos(a)))
        for i, f in enumerate(feet): p = a + pi * i; f.location.y = -.12 - .26 * cos(p); f.location.z = .1 + .17 * max(0, sin(p)); f.rotation_euler = (rad(-22 * max(0, sin(p))), 0, 0)
        wing(0, 10 + 8 * sin(2 * a)); wing(1, 10 + 8 * sin(2 * a))
    elif WHAT == 'think':
        head.rotation_euler = (rad(-5), rad(11 + 3 * br), rad(-10)); look(.045 + .02 * cos(a), .06); body.scale = (1, 1, 1 + .012 * br); wing(1, 0, 104 + 5 * sin(2 * a), 40); wing(0, 4 + 2 * br); lid(1 if .66 < t < .76 else 0)
    elif WHAT == 'read':
        head.rotation_euler = (rad(13), 0, rad(6 * sin(a))); look(.05 * sin(a), -.06); wing(0, 4, 66, 24); wing(1, 4, 66, 24); body.scale = (1, 1, 1 + .01 * br); f = min(1, max(0, (t - .55) / .3)); f = f * f * (3 - 2 * f); leaf.rotation_euler = (0, 0, rad(17 + 146 * f)); lid(1 if .3 < t < .37 else 0); book.location.z = .8 + .012 * br
    elif WHAT == 'hop':
        h = max(0, sin(pi * min(1, max(0, (t - .2) / .6)))); q = .1 * (1 if t < .2 else 1 if t > .82 else 0) * abs(sin(pi * (t / .2 if t < .2 else (t - .82) / .18))); root.location.z = .42 * h; root.scale = (1 + q, 1 + q, 1 - q); wing(0, 8 + 92 * h); wing(1, 8 + 92 * h); lid(1 if h > .25 else 0); head.rotation_euler = (rad(-6 * h), 0, 0)
for n in range(F0, F1): pose(n / N); S.render.filepath = f'{OUT}/{WHAT}_{n:02d}.png'; bpy.ops.render.render(write_still=True)
