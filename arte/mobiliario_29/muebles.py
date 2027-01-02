"""Hidrante, basurero y banco: modelo en alto detalle, versión ligera, UV compartido y horneado. Usa los materiales de ../ciudad_28/hornear.py
Uso: python3 muebles.py   → mobiliario.blend, mueble_{c,n,r,o}.png y mueble.json (geometría para el juego). Las medidas son las de las piezas de 02_ciudad"""
import sys,os,math,json,random
AQ=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(AQ,'..','ciudad_28'))
import bpy,bmesh,numpy as np
from mathutils import Vector,Matrix
import hornear as H
H.R.seed(9);H.limpiar();sc=bpy.context.scene;Z=int(os.environ.get('TAM','1024'));mat,caja,cilindro,azar=H.mat,H.caja,H.cilindro,H.azar
ROJ=mat('esmalte rojo','#8f2420',.52,var=.10,esc=9.,bump=.35,besc=70.,gasta=.006,cg='#8d8780',mancha=.75,cm='#2a1712',rv=.25)
AMA=mat('esmalte ocre','#b98a25',.55,var=.10,esc=9.,bump=.35,besc=70.,gasta=.006,cg='#8d8780',mancha=.75,cm='#33250f',rv=.25)
VER=mat('esmalte verde','#27352f',.56,var=.10,esc=10.,bump=.25,besc=90.,gasta=.004,cg='#837f74',mancha=.6,cm='#14130f',rv=.25)
FIE=mat('hierro fundido','#2b2c2e',.60,.25,var=.14,esc=9.,bump=.8,besc=110.,gasta=.005,cg='#77736b',mancha=.6,cm='#1f1611',rv=.25)
ACE=mat('acero','#777a7c',.42,.8,var=.12,esc=12.,gasta=.002,mancha=.6,cm='#3a2a1e',rv=.25)
NEG=mat('fondo','#0b0c0c',.9);GRI=mat('bolsa','#1a1c1d',.62,var=.2,esc=20.)
MAD=mat('tablas',['#6b4528','#7d5433','#5e3b22','#735036'],.66,var=.25,esc=7.,bump=.5,besc=120.,gasta=.005,cg='#a88560',mancha=.5,cm='#2a1c12',rv=.2,veta=.55)
def torno(P,n,m,x=0.,suave=.5,eje=None,y=0.):
    """Gira el perfil (radio, alto). eje: matriz para ponerlo acostado"""
    bm=bmesh.new();A=[]
    for r,z in P:A.append([bm.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z)) for i in range(n)] if r>1e-5 else [bm.verts.new((0,0,z))])
    for a,b in zip(A,A[1:]):
        for i in range(n):
            j=(i+1)%n;f=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]];f=[v for k,v in enumerate(f) if v not in f[:k]]
            if len(f)>2:bm.faces.new(f)
    bm.normal_update();me=bpy.data.meshes.new('t')
    for e in bm.edges:e.smooth=len(e.link_faces)==2 and e.calc_face_angle(0)<suave
    for f in bm.faces:f.smooth=True
    if eje:bm.transform(eje)
    bm.transform(Matrix.Translation((x,y,0)));bm.to_mesh(me);bm.free();o=bpy.data.objects.new('t',me);me.materials.append(m);sc.collection.objects.link(o);azar(o);return o
def redondo(P,r=.006,n=4):
    """redondea los quiebres de un perfil"""
    Q=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        a,b,c=(Vector(v) for v in (a,b,c));u,w=(a-b),(c-b);k=min(r,u.length*.45,w.length*.45)
        if u.length<1e-5 or w.length<1e-5:continue
        p,q=b+u.normalized()*k,b+w.normalized()*k
        for i in range(n+1):t=i/n;Q.append(tuple(p*(1-t)**2+b*2*t*(1-t)+q*t*t))
    return Q+[P[-1]]
def junta_(nombre,desde):
    L=[o for o in sc.collection.objects if o.name not in desde and o.type=='MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();L[0].name=nombre;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return L[0]
hay=lambda:{o.name for o in sc.collection.objects}
HACIA=lambda d:Vector(d).to_track_quat('Z','Y').to_matrix().to_4x4()
def pone(o,M):o.data.transform(M);return o
# ---------- hidrante ----------
def boca(x,ang,r,l,z,m,n=40):
    """boca lateral con brida, tapa y tuerca de cinco lados"""
    M=Matrix.Translation((x,0,z))@Matrix.Rotation(ang,4,'Z')@HACIA((0,-1,0));g=len(hay())
    torno(redondo([(0,.08),(r*.86,.08),(r*.86,l-.085),(r*1.16,l-.085),(r*1.16,l-.060),(r*1.02,l-.058),(0,l-.058)],.005),n,ROJ,eje=M)
    torno(redondo([(r*1.02,l-.060),(r*1.08,l-.056),(r*1.08,l-.018),(r*.80,l-.004),(r*.36,l),(0,l)],.008),n,AMA,eje=M)
    for i in range(10):
        a=i*.6283;pone(caja(0,0,0,.010,.034,.010,AMA,.003),M@Matrix.Rotation(a,4,'Z')@Matrix.Translation((r*1.08,0,l-.037)))
    torno(redondo([(r*.34,l-.004),(r*.34,l+.026),(0,l+.026)],.004),5,AMA,eje=M,suave=.3)
def hidrante(x):
    d=hay();torno(redondo([(0,.0),(.228,.0),(.228,.040),(.212,.052),(.178,.060),(.166,.085),(.166,.105)],.008),64,ROJ,x)
    torno(redondo([(.166,.10),(.150,.125),(.150,.620),(.168,.650),(.168,.790),(.158,.820),(.158,.845),(.205,.850),(.205,.880),(.0,.880)],.012),64,ROJ,x)
    torno(redondo([(.0,.884),(.205,.884),(.205,.914),(.172,.922),(.166,.955),(.146,1.020),(.100,1.072),(.058,1.090),(.052,1.100),(.052,1.118),(0,1.118)],.010),64,AMA,x)
    torno(redondo([(.030,1.110),(.030,1.172),(0,1.172)],.005),5,AMA,x,.3)
    for i in range(8): # costillas del bonete y pernos de las bridas
        a=i*math.pi/4+.39;c,s=math.cos(a),math.sin(a);cilindro((x+c*.188,s*.188,.838),(x+c*.188,s*.188,.930),.0095,ACE,6);cilindro((x+c*.188,s*.188,.914),(x+c*.188,s*.188,.928),.0165,ACE,6);cilindro((x+c*.188,s*.188,.836),(x+c*.188,s*.188,.850),.0165,ACE,6);cilindro((x+c*.200,s*.200,.040),(x+c*.200,s*.200,.062),.014,ACE,6)
        q=caja(0,0,0,.016,.10,.05,AMA,.006);pone(q,Matrix.Translation((x+c*.128,s*.128,1.012))@Matrix.Rotation(a+math.pi/2,4,'Z')@Matrix.Rotation(-.62,4,'X')) if i%2 else q.data.transform(Matrix.Translation((x,0,1.0))@Matrix.Scale(.01,4))
    boca(x,0,.088,.262,.700,ROJ);boca(x,math.pi/2,.062,.270,.715,ROJ);boca(x,-math.pi/2,.062,.270,.715,ROJ)
    for k in range(3):torno([(.1515,.20+k*.018),(.1555,.205+k*.018),(.1515,.210+k*.018)],64,ROJ,x)
    for lado in (-1,1): # cadena de las tapas
        P=[Vector((x+lado*(.150+.095*t),-.055-.035*math.sin(t*3.14),.560+.135*t-.075*math.sin(t*3.14))) for t in np.linspace(0,1,12)]
        for i,(a,b) in enumerate(zip(P,P[1:])):
            bpy.ops.mesh.primitive_torus_add(major_radius=.0105,minor_radius=.0028,major_segments=14,minor_segments=6);o=bpy.context.object;o.data.materials.append(ACE);azar(o);o.data.transform(Matrix.Translation((a+b)/2)@(b-a).to_track_quat('X','Z').to_matrix().to_4x4()@Matrix.Rotation(i%2*math.pi/2,4,'X')@Matrix.Diagonal((1.35,1,1,1)))
    cu=bpy.data.curves.new('t','FONT');cu.body='WF·27';cu.size=.052;cu.extrude=.006;cu.bevel_depth=.0012;cu.align_x='CENTER';o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    me.transform(Matrix.Rotation(math.pi/2,4,'X'))
    for v in me.vertices:a=v.co.x/.150;v.co=Vector((x+math.sin(a)*(.150-v.co.y),-math.cos(a)*(.150-v.co.y),.40+v.co.z))
    o=bpy.data.objects.new('t',me);sc.collection.objects.link(o);me.materials.clear();me.materials.append(ROJ);azar(o,.5)
    A=junta_('hidrante_alto',d);d=hay()
    torno([(.228,0),(.228,.046),(.168,.064),(.151,.125),(.151,.620),(.169,.655),(.169,.790),(.160,.846),(.206,.850),(.206,.914),(.170,.924),(.145,1.020),(.100,1.072),(.054,1.092),(.050,1.118),(.030,1.120),(.030,1.172),(0,1.172)],14,NEG,x,.75)
    for a,r,l,z in ((0,.088,.262,.700),(math.pi/2,.062,.270,.715),(-math.pi/2,.062,.270,.715)):torno([(r*.9,.12),(r*.9,l-.088),(r*1.17,l-.086),(r*1.12,l-.016),(r*.36,l),(r*.34,l+.026),(0,l+.026)],9,NEG,eje=Matrix.Translation((x,0,z))@Matrix.Rotation(a,4,'Z')@HACIA((0,-1,0)),suave=.75)
    return A,junta_('hidrante',d)
# ---------- basurero ----------
def basurero(x):
    d=hay();torno([(0,.055),(.240,.055),(.248,.80),(.236,.80),(.232,.60)],48,NEG,x);torno(redondo([(0,.0),(.255,.0),(.262,.030),(.262,.060),(.250,.066)],.006),64,VER,x)
    for z,r in ((.095,.276),(.470,.283),(.775,.288)):torno(redondo([(r-.014,z-.016),(r,z-.016),(r,z+.016),(r-.014,z+.016),(r-.014,z-.016)],.004),64,VER,x)
    for i in range(26):
        a=i*2*math.pi/26;c,s=math.cos(a),math.sin(a);q=caja(0,0,0,.034,.74,.010,VER,.003);q.data.transform(Matrix.Translation((x+c*.2715,s*.2715,.435))@Matrix.Rotation(a+math.pi/2,4,'Z')@Matrix.Rotation(.010,4,'X'))
        for z in (.095,.470,.775):cilindro((x+c*.286,s*.286,z),(x+c*.2945,s*.2945,z),.0065,ACE,8)
    # tapa de campana con dos bocas
    bm=bmesh.new();n,F=96,[(.315,.800),(.322,.812),(.322,.835),(.300,.845),(.296,.860),(.292,.935),(.270,1.000),(.215,1.050),(.130,1.078),(.050,1.086),(0,1.087)];A=[]
    for r,z in redondo(F,.008):A.append([bm.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z)) for i in range(n)] if r>1e-5 else [bm.verts.new((0,0,z))])
    for a,b in zip(A,A[1:]):
        for i in range(n):
            f=[a[i%len(a)],a[(i+1)%n%len(a)],b[(i+1)%n%len(b)],b[i%len(b)]];f=[v for k,v in enumerate(f) if v not in f[:k]];m=sum((v.co for v in f),Vector())/len(f)
            if abs(m.x)<.135 and .868<m.z<.985:continue
            if len(f)>2:bm.faces.new(f).smooth=True
    me=bpy.data.meshes.new('t');bm.normal_update();bm.transform(Matrix.Translation((x,0,0)));bm.to_mesh(me);bm.free();o=bpy.data.objects.new('t',me);me.materials.append(VER);sc.collection.objects.link(o);azar(o);o.modifiers.new('s','SOLIDIFY').thickness=.010;bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.modifier_apply(modifier='s')
    torno([(0,.845),(.245,.845),(.245,.990),(.10,1.03),(0,1.03)],32,NEG,x)
    for s in (-1,1):
        for z,h in ((.866,.012),(.988,.012)):q=caja(0,0,0,.285,h,.016,ACE,.004);q.data.transform(Matrix.Translation((x,s*(.262 if z<.9 else .255),z)))
        q=caja(0,0,0,.15,.085,.006,AMA,.004);q.data.transform(Matrix.Translation((x,s*.2935,.285))@Matrix.Rotation(0 if s<0 else math.pi,4,'Z'))
    torno(redondo([(.030,1.080),(.030,1.100),(.018,1.112),(0,1.114)],.004),24,ACE,x)
    for i in range(9):o=torno([(0,-.045),(.05,-.03),(.07,0),(.05,.035),(0,.045)],12,GRI if i%3 else ACE,eje=Matrix.Translation((x+H.R.uniform(-.13,.13),H.R.uniform(-.13,.13),.858))@Matrix.Rotation(H.R.random()*3,4,'X')@Matrix.Scale(H.R.uniform(.5,.9),4))
    A=junta_('basurero_alto',d);d=hay();torno([(.262,0),(.262,.060),(.276,.079),(.290,.785),(.322,.806),(.322,.836),(.298,.848),(.293,.935),(.270,1.000),(.215,1.050),(.130,1.078),(.032,1.087),(.030,1.106),(0,1.114)],16,NEG,x,.75);return A,junta_('basurero',d)
# ---------- banco ----------
def banco(x):
    d=hay();T=[] # tablas: centro y, z, ancho, grosor, giro
    for i in range(5):T.append((-.245+i*.113,.487+.006*abs(i-2)*.9,.100,.036,0.))
    for i in range(4):t=i/3;T.append((.292+.060*t,.640+.345*t*.98,.098,.032,1.405))
    for y,z,w,g,a in T:
        for k in (0,):
            q=caja(0,0,0,1.80,w,g,MAD,.007,3);q.data.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(math.pi/2+(a if a else 0.),4,'X') if not a else Matrix.Translation((x,y,z))@Matrix.Rotation(-.17,4,'X'))
        for s in (-.78,0,.78):
            if a:cilindro((x+s,y-.030,z),(x+s,y-.012,z-.003),.011,ACE,12)
            else:cilindro((x+s,y,z+.014),(x+s,y,z+.0225),.011,ACE,12)
    def lado(x0,g,alto):
        P=[(-.285,0),(-.225,0),(-.215,.055),(-.190,.300),(-.150,.420),(.150,.420),(.235,.300),(.275,.055),(.290,0),(.355,0),(.345,.060),(.318,.330),(.322,.450),(.392,1.050),(.345,1.058),(.283,.560),(.262,.470),(-.262,.470),(-.262,.440),(-.240,.300),(-.268,.060)]
        M=Matrix.Translation((x0,0,0))@Matrix.Rotation(math.pi/2,4,'Z');q=H.forma(P,-g/2,g,FIE,.007 if alto else .0005);q.data.transform(M@q.matrix_world);q.matrix_world=Matrix();return q
    for s in (-.78,0,.78):
        lado(x+s,.055,True)
        if s:
            for c,r in (((.00,.335),.075),((-.115,.375),.034),((.115,.375),.034)):
                bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.010,major_segments=36,minor_segments=8);o=bpy.context.object;o.data.materials.append(FIE);azar(o);o.data.transform(Matrix.Translation((x+s,c[0],c[1]))@Matrix.Rotation(math.pi/2,4,'Y'))
            # apoyabrazos
            for a,b in (((-.245,.470),(-.255,.690)),((-.255,.690),(-.05,.725)),((-.05,.725),(.300,.705))):q=caja(0,0,0,.05,.032,math.dist(a,b)+.02,FIE,.010,3);q.data.transform(Matrix.Translation((x+s,(a[0]+b[0])/2,(a[1]+b[1])/2))@Matrix.Rotation(math.atan2(b[1]-a[1],b[0]-a[0]),4,'X'))
    A=junta_('banco_alto',d);d=hay()
    for y,z,w,g,a in T:q=caja(0,0,0,1.80,w,g,NEG,0);q.data.transform(Matrix.Translation((x,y,z))@(Matrix.Rotation(-.17,4,'X') if a else Matrix.Rotation(math.pi/2,4,'X')))
    for s in (-.78,0,.78):
        P=[(-.285,0),(-.222,0),(-.190,.300),(-.150,.420),(.150,.420),(.235,.300),(.290,0),(.355,0),(.318,.330),(.392,1.050),(.345,1.058),(.262,.470),(-.262,.470),(-.240,.300)];bm=bmesh.new();A_=[bm.verts.new((x+s-.0275,y,z)) for y,z in P];B_=[bm.verts.new((x+s+.0275,y,z)) for y,z in P]
        for i in range(len(P)):j=(i+1)%len(P);bm.faces.new((A_[i],A_[j],B_[j],B_[i]))
        bm.faces.new(A_[::-1]);bm.faces.new(B_);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('l');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('l',me);me.materials.append(NEG);sc.collection.objects.link(o)
        if s:
            for a,b in (((-.245,.470),(-.255,.690)),((-.255,.690),(.300,.715))):q=caja(0,0,0,.05,.032,math.dist(a,b)+.02,NEG,0);q.data.transform(Matrix.Translation((x+s,(a[0]+b[0])/2,(a[1]+b[1])/2))@Matrix.Rotation(math.atan2(b[1]-a[1],b[0]-a[0]),4,'X'))
    return A,junta_('banco',d)
X={'hidrante':0.,'basurero':2.,'banco':5.};AL,BA={},{}
for n,f in (('hidrante',hidrante),('basurero',basurero),('banco',banco)):AL[n],BA[n]=f(X[n]);print(n,len(AL[n].data.polygons),sum(len(p.vertices)-2 for p in BA[n].data.polygons),flush=True)
# ---------- UV en común ----------
bpy.ops.object.select_all(action='DESELECT')
for n,o in BA.items():
    o.data.uv_layers.new(name='UV');o.select_set(True)
    if n=='banco':
        for p in o.data.polygons:p.use_smooth=False
bpy.context.view_layer.objects.active=BA['hidrante'];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(50),margin_method='FRACTION',island_margin=.004,rotate_method='AXIS_ALIGNED',area_weight=0,correct_aspect=True);bpy.ops.object.mode_set(mode='OBJECT')
# ---------- horneado ----------
IM=[m for m in bpy.data.materials if m.use_nodes];TX={k:bpy.data.images.new('b_'+k,Z,Z,alpha=True,float_buffer=True) for k in 'cnro'}
for i in TX.values():i.colorspace_settings.name='Non-Color';i.generated_color=(0,0,0,0)
Mb=bpy.data.materials.new('destino');Mb.use_nodes=True;nb=Mb.node_tree.nodes.new('ShaderNodeTexImage');Mb.node_tree.nodes.active=nb
for o in BA.values():o.data.materials.clear();o.data.materials.append(Mb);[setattr(p,'material_index',0) for p in o.data.polygons]
def conecta(k):
    for m in IM:
        t=m.node_tree;N=t.nodes;a=[q for q in N if q.type=='OUTPUT_AOV' and q.aov_name==('col' if k=='c' else 'rmv')][0];s=[q for q in N if q.type=='OUTPUT_MATERIAL'][0];d=[q for q in N if q.type=='BSDF_DIFFUSE'][0]
        if k in 'no':t.links.new(d.outputs[0],s.inputs[0]);continue
        e=N.get('EMI') or N.new('ShaderNodeEmission');e.name='EMI';t.links.new(a.inputs[0].links[0].from_socket,e.inputs[0]);t.links.new(e.outputs[0],s.inputs[0])
b=sc.render.bake;b.use_selected_to_active=True;b.margin=0;b.use_clear=False;b.cage_extrusion=.022;b.max_ray_distance=.07;sc.world.light_settings.distance=.30
for k,sp in (('c',16),('r',16),('n',16),('o',96)):
    conecta(k);sc.cycles.samples=sp;nb.image=TX[k]
    for n in BA:
        bpy.ops.object.select_all(action='DESELECT');AL[n].select_set(True);BA[n].select_set(True);bpy.context.view_layer.objects.active=BA[n]
        for q in BA:
            for o in (AL[q],BA[q]):o.hide_render=q!=n
        bpy.ops.object.bake(type={'c':'EMIT','r':'EMIT','n':'NORMAL','o':'AO'}[k])
    print('horneado',k,flush=True)
np.savez_compressed('/home/claude/hor/mueble.npz',**{k:np.array(i.pixels[:],np.float32).reshape(Z,Z,4)[::-1] for k,i in TX.items()})
# ---------- geometría: juego x = x, y = z, z = -y ----------
G={}
for n,o in BA.items():
    for lod in (0,1):
        c=o.copy();c.data=o.data.copy();sc.collection.objects.link(c)
        if lod and n!='banco':z=c.modifiers.new('d','DECIMATE');z.ratio=.16 if n=='hidrante' else .26
        if lod and n=='banco': # de lejos bastan las caras grandes: tablas y costados
            bm=bmesh.new();bm.from_mesh(c.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_area()<.020],context='FACES');bm.to_mesh(c.data);bm.free()
        t=c.modifiers.new('t','TRIANGULATE');bpy.context.view_layer.update();me=c.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P,N_,U=[],[],[];uv=me.uv_layers[0].data
        for p in me.polygons:
            for l in p.loop_indices:v=me.vertices[me.loops[l].vertex_index].co;q=me.corner_normals[l].vector;P+=[round(v.x-X[n],4),round(v.z,4),round(-v.y,4)];N_+=[round(q.x,3),round(q.z,3),round(-q.y,3)];U+=[round(uv[l].uv.x,4),round(uv[l].uv.y,4)]
        G[n+str(lod)]=dict(p=P,n=N_,u=U);print(n,lod,len(P)//9);bpy.data.objects.remove(c)
json.dump(G,open('/home/claude/hor/mueble.json','w'));bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQ,'mobiliario.blend'),compress=True);print('LISTO')
