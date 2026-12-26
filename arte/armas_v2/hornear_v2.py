"""WATEFOCK - rehace UV, horneado y versiones ligeras de E-6, S-30 y L-1 a partir de armas.blend.
No modifica armas.blend: guarda todo con el sufijo _v2.
Uso: blender -b --factory-startup -P hornear_v2.py -- <carpeta con armas.blend> <carpeta de salida>"""
import bpy, bmesh, sys, os, math, time
import numpy as np
from mathutils import Matrix

E, SAL = sys.argv[-2:]
T0 = time.time()
def log(*a): print('[%4.0f s]' % (time.time() - T0), *a, flush=True)

bpy.ops.wm.open_mainfile(filepath=os.path.join(E, 'armas.blend'))
sc = bpy.data.scenes['WATEFOCK_Pistola']; bpy.context.window.scene = sc
NOM = ('esc', 'esc_c', 'met', 'met_m', 'met_c', 'coh', 'coh_m')
O = [bpy.data.objects[n] for n in NOM]

# ---- S-30: al cuerpo le faltaba la pared izquierda (fallo del corte booleano al crearla)
def pared(o):
    from mathutils import Vector
    bm = bmesh.new(); bm.from_mesh(o.data)
    mat = o.data.materials.find('wf_acero'); zona = lambda v: abs(v.co.x + .2) < .002 and -.75 < v.co.y < 2.0 and .37 < v.co.z < .82
    antes = sum(len(e.link_faces) == 1 and all(map(zona, e.verts)) for e in bm.edges)
    bm.normal_update(); restos = [f for f in bm.faces if f.material_index == mat and abs(f.normal.x) > .99 and all(map(zona, f.verts))]
    bmesh.ops.delete(bm, geom=restos, context='FACES')
    E = [e for e in bm.edges if len(e.link_faces) == 1 and e.link_faces[0].material_index == mat and all(map(zona, e.verts))]
    gr = {}; pad = {}
    def raiz(v):
        while pad.setdefault(v, v) is not v: v = pad[v]
        return v
    for e in E:
        for v in e.verts: gr[v] = gr.get(v, 0) + 1
        a, b = map(raiz, e.verts)
        if a is not b: pad[a] = b
    log('restos', len(restos), 'contornos', len({raiz(v) for v in gr}), 'grados', sorted(set(gr.values())))
    r = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=E, normal=Vector((-1, 0, 0)))
    F = [g for g in r['geom'] if isinstance(g, bmesh.types.BMFace)]
    for f in F:
        f.normal_update()
        if f.normal.x > 0: f.normal_flip()
        f.material_index = mat; f.smooth = True
        for e in f.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(3.0) < math.radians(40)
    quedan = sum(len(e.link_faces) == 1 for e in E if e.is_valid)
    log('pared S-30: caras', len(F), 'area %.3f' % sum(f.calc_area() for f in F), 'bordes abiertos', antes, '->', quedan); assert F and quedan == 0
    bm.to_mesh(o.data); bm.free()
pared(bpy.data.objects['met'])

# ---- UV nuevos: islas con separacion real y mucho mejor aprovechados
bpy.ops.object.select_all(action='DESELECT')
for o in O:
    uv = o.data.uv_layers
    for l in [l.name for l in uv]: uv.remove(uv[l])
    uv.new(name='UV'); uv.active_index = 0; uv[0].active_render = True
    o.select_set(True)
bpy.context.view_layer.objects.active = O[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60), margin_method='FRACTION', island_margin=.0022, rotate_method='AXIS_ALIGNED', area_weight=0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.object.mode_set(mode='OBJECT'); log('uv nuevos')
if '--solo-malla' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath='/tmp/malla.blend'); sys.exit()

# ---- horneado: cada pieza sin margen; el margen se rellena una sola vez al final
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'AUTO'
sc.render.bake.margin = 0; sc.render.bake.use_clear = False
ms = [m for m in bpy.data.materials if m.name.startswith('wf_')]
def modo(k):
    for m in ms:
        t = m.node_tree; N = t.nodes
        if k == 'normal': t.links.new(N['BSDF'].outputs[0], N['SAL'].inputs[0]); continue
        for l in list(N['EMI'].inputs[0].links): t.links.remove(l)
        if k == 'color': t.links.new(N['COL'].outputs[0], N['EMI'].inputs[0])
        elif k == 'orm': t.links.new(N['ORM'].outputs[0], N['EMI'].inputs[0])
        else: N['EMI'].inputs[0].default_value = (.05, .72, 1, 1) if m.name == 'wf_luz' else (0, 0, 0, 1)
        t.links.new(N['EMI'].outputs[0], N['SAL'].inputs[0])
def dilata(a, pasos):
    """extiende cada color hacia el hueco vacio sin pisar nunca un pixel horneado"""
    a = a.copy(); ok = a[..., 3] > .5; a[~ok] = 0
    for _ in range(pasos):
        if ok.all(): break
        s = np.zeros_like(a[..., :3]); c = np.zeros(ok.shape, 'f4')
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            q = np.roll(ok, (dy, dx), (0, 1)); s += np.roll(a[..., :3], (dy, dx), (0, 1)) * q[..., None]; c += q
        n = ~ok & (c > 0); a[n, :3] = s[n] / c[n][:, None]; ok |= n
    a[..., 3] = 1; return a
def hornear(k, Z, sp):
    im = bpy.data.images.new('b2_' + k, Z, Z, alpha=True); im.colorspace_settings.name = 'sRGB' if k in ('color', 'emit') else 'Non-Color'
    im.generated_color = (0, 0, 0, 0); modo(k); sc.cycles.samples = sp
    for m in ms: N = m.node_tree.nodes; N['BAKE'].image = im; N.active = N['BAKE']; N['BAKE'].select = True
    bpy.ops.object.bake(type='NORMAL' if k == 'normal' else 'EMIT')
    p = np.empty(Z * Z * 4, 'f4'); im.pixels.foreach_get(p); p = p.reshape(Z, Z, 4); cub = (p[..., 3] > .5).mean()
    p = dilata(p, 24 if Z > 1024 else 12)
    if k == 'normal':
        v = p[..., :3].sum(-1) < .05; p[v, :3] = (.5, .5, 1)
    im.pixels.foreach_set(p.ravel())
    im.alpha_mode = 'NONE'; im.filepath_raw = os.path.join(SAL, 'armas_v2_%s.png' % k); im.file_format = 'PNG'; im.save(); log(k, Z, 'cobertura %.2f' % cub)
for k, Z, sp in (('emit', 1024, 1), ('color', 2048, 8), ('orm', 1024, 32), ('normal', 2048, 8)): hornear(k, Z, sp)
modo('normal')

# ---- versiones ligeras: se colapsa sin deshacer costuras y se limita la desviacion
def ligera(o, t, quita=.13):
    c = o.copy(); c.data = o.data.copy(); c.name = o.name + '_b'; sc.collection.objects.link(c)
    bm = bmesh.new(); bm.from_mesh(c.data); vis = set(); fuera = []
    for f in bm.faces:
        if f in vis: continue
        isl = []; pila = [f]; vis.add(f)
        while pila:
            g = pila.pop(); isl.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h not in vis: vis.add(h); pila.append(h)
        vs = [v.co for g in isl for v in g.verts]
        if max(max(v[i] for v in vs) - min(v[i] for v in vs) for i in range(3)) < quita: fuera += isl
    if quita: bmesh.ops.delete(bm, geom=fuera, context='FACES')
    bm.to_mesh(c.data); bm.free(); n0 = len(c.data.polygons)
    if n0 > t:
        z = c.modifiers.new('d', 'DECIMATE'); z.ratio = t / n0; z.use_collapse_triangulate = True
        dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(c.evaluated_get(dg)); c.modifiers.clear(); c.data = me
    bm = bmesh.new(); bm.from_mesh(c.data)
    for f in bm.faces: f.smooth = True
    for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(3.0) < math.radians(44)
    bm.to_mesh(c.data); bm.free(); log(c.name, len(o.data.polygons), '->', len(c.data.polygons)); return c
PRE = dict(esc=2600, esc_c=760, met=2900, met_m=420, met_c=90, coh=2100, coh_m=300)
B = [ligera(o, PRE[o.name], 0 if o.name in ('esc_c', 'met_c', 'met_m') else .13) for o in O]

# ---- GLB en metros
m = bpy.data.materials.new('armas')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SAL, 'armas_v2.blend'), compress=True)
for o in O + B:
    o.data.materials.clear(); o.data.materials.append(m); o.select_set(True)
    for p in o.data.polygons: p.material_index = 0
    o.data.transform(Matrix.Scale(.1, 4))
bpy.ops.export_scene.gltf(filepath=os.path.join(SAL, 'geo.glb'), use_selection=True, export_yup=True, export_tangents=True)
log('FIN')
