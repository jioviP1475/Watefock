"""Hornea los módulos de la nueva dirección visual. Uso: python3 hornear.py [módulo ...]   (Blender 5.3 como módulo bpy)
Cada módulo se modela en alto detalle y se fotografía de frente, sin perspectiva. Una sola imagen por módulo entrega cuatro canales de datos:
color, relieve (normal), rugosidad+metal+vidrio y sombra de contacto. Salida: horneado/<módulo>_{c,n,m,o}.png"""
import bpy,bmesh,sys,os,math,random
from mathutils import Vector,Matrix,Euler
AQ=os.path.dirname(os.path.abspath(__file__));SAL=os.path.join(AQ,'horneado');TAM=int(os.environ.get('TAM','1024'));MUE=int(os.environ.get('MUE','48'))
hx=lambda h:tuple(((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)/255<=.04045 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (1,3,5))+(1,)
R=random.Random(4)
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=MUE;s.cycles.use_denoising=False;s.cycles.seed=3;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=1;s.render.resolution_x=s.render.resolution_y=TAM;s.render.film_transparent=False;s.cycles.pixel_filter_type='BLACKMAN_HARRIS';s.cycles.filter_width=1.1
    s.view_settings.view_transform='Raw';w=bpy.data.worlds.new('w');s.world=w;return s
# ---------- materiales: el color sale por AOV, así los metales también tienen color ----------
def mat(n,base,ru=.7,me=0.,vi=0.,var=.12,esc=6.,bump=.0,besc=60.,gasta=0.,cg='#b9b4a8',mancha=0.,cm='#3a332b',rv=.12,estira=(1,1,1),obj=True,veta=0.):
    """base: uno o varios colores (varían por pieza). gasta: cantos pelados. mancha: suciedad en los rincones."""
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;N.clear()
    nu=lambda k,**a:[x:=N.new(k),[setattr(x,q,v) for q,v in a.items()]][0]
    def mix(a,b,f,modo='MIX'):
        x=nu('ShaderNodeMix',data_type='RGBA',blend_type=modo);x.clamp_factor=True
        for s,v in ((0,f),(6,a),(7,b)):
            if hasattr(v,'links'):L.new(v,x.inputs[s])
            else:x.inputs[s].default_value=v
        return x.outputs[2]
    def ma(op,a,b=0.,c=0.):
        x=nu('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b,c)):
            if hasattr(v,'links'):L.new(v,x.inputs[i])
            else:x.inputs[i].default_value=v
        return x.outputs[0]
    def rampa(v,a,b):
        x=nu('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');L.new(v,x.inputs[0]);x.inputs[1].default_value=a;x.inputs[2].default_value=b;return x.outputs[0]
    tc=nu('ShaderNodeTexCoord');geo=nu('ShaderNodeNewGeometry');inf=nu('ShaderNodeObjectInfo');mp=nu('ShaderNodeMapping');L.new(geo.outputs['Position'],mp.inputs[0]);mp.inputs['Scale'].default_value=estira
    def ruido(e,d=5,r=.55,des=0.):
        x=nu('ShaderNodeTexNoise');x.inputs['Scale'].default_value=e;x.inputs['Detail'].default_value=d;x.inputs['Roughness'].default_value=r;x.inputs['Distortion'].default_value=des;L.new(mp.outputs[0],x.inputs['Vector']);return x.outputs[0]
    C=[hx(c) for c in ([base] if isinstance(base,str) else base)]
    if len(C)>1:
        at=nu('ShaderNodeAttribute',attribute_name='azar');cr=nu('ShaderNodeValToRGB');cr.color_ramp.interpolation='LINEAR';e=cr.color_ramp.elements
        while len(e)<len(C):e.new(.5)
        for i,c in enumerate(C):e[i].position=i/(len(C)-1);e[i].color=c
        L.new(at.outputs['Fac'],cr.inputs[0]);col=cr.outputs[0]
    else:col=mix(C[0],C[0],0.)
    n1=ruido(esc);col=mix(col,mix(col,(0,0,0,1),.75),ma('MULTIPLY',rampa(n1,.62,.30),var*2.));col=mix(col,mix(col,(1,1,1,1),.35),ma('MULTIPLY',rampa(n1,.55,.78),var*1.6))
    n2=ruido(besc,3,.6);col=mix(col,mix(col,(0,0,0,1),.5),ma('MULTIPLY',rampa(n2,.55,.32),var*1.5))
    rug=ma('ADD',ru-rv*.5,ma('MULTIPLY',ruido(esc*2.3,6,.62),rv*1.6));met=ma('ADD',me,0.)
    if veta:
        w=nu('ShaderNodeTexNoise');mv=nu('ShaderNodeMapping');L.new(geo.outputs['Position'],mv.inputs[0]);mv.inputs['Scale'].default_value=(1.4,1.,26.) if veta>0 else (26.,1.,1.4);L.new(mv.outputs[0],w.inputs['Vector']);w.inputs['Scale'].default_value=2.6;w.inputs['Detail'].default_value=6
        col=mix(col,mix(col,(0,0,0,1),.62),ma('MULTIPLY',rampa(w.outputs[0],.56,.36),abs(veta)))
    if gasta:
        be=nu('ShaderNodeBevel',samples=6);be.inputs['Radius'].default_value=gasta;dt=nu('ShaderNodeVectorMath',operation='DOT_PRODUCT');L.new(be.outputs[0],dt.inputs[0]);L.new(geo.outputs['Normal'],dt.inputs[1]);ca=ma('SUBTRACT',1.,dt.outputs['Value']);k=rampa(ma('MULTIPLY',ca,ma('ADD',.35,ma('MULTIPLY',ruido(28.,5,.7),1.6))),.035,.17);col=mix(col,hx(cg),ma('MULTIPLY',k,.85));rug=ma('ADD',rug,ma('MULTIPLY',k,-.12))
    if mancha:
        ao=nu('ShaderNodeAmbientOcclusion',samples=6);ao.inputs['Distance'].default_value=.10;k=ma('MULTIPLY',rampa(ma('ADD',ao.outputs['AO'],ma('MULTIPLY',ruido(9.,5,.6),.5)),1.12,.62),mancha);col=mix(col,hx(cm),k);rug=ma('ADD',rug,ma('MULTIPLY',k,.22));met=ma('MULTIPLY',met,ma('SUBTRACT',1.,k))
    b=nu('ShaderNodeBsdfDiffuse');out=nu('ShaderNodeOutputMaterial');L.new(b.outputs[0],out.inputs[0])
    if bump:
        bn=nu('ShaderNodeBump');bn.inputs['Strength'].default_value=min(1.,bump);bn.inputs['Distance'].default_value=.006;L.new(ma('ADD',n2,ma('MULTIPLY',ruido(besc*.28,5,.6),1.4)),bn.inputs['Height']);L.new(bn.outputs[0],b.inputs['Normal'])
    for q,v,c in (('col',col,1),('rmv',None,0)):
        a=nu('ShaderNodeOutputAOV',aov_name=q)
        if c:L.new(v,a.inputs[0])
        else:
            cb=nu('ShaderNodeCombineColor');L.new(rug,cb.inputs[0]);L.new(met,cb.inputs[1]);cb.inputs[2].default_value=vi;L.new(cb.outputs[0],a.inputs[0])
    return m
def azar(o,v=None):
    a=o.data.attributes.new('azar','FLOAT','FACE');x=R.random() if v is None else v
    for d in a.data:d.value=x
def caja(x,y,z,w,h,d,m,bisel=.004,seg=2,rot=(0,0,0),v=None):
    """x a la derecha, z arriba, y hacia adentro. (x,z) centro; y = cara de afuera; h alto, d fondo"""
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if bisel:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bisel,w*.45,h*.45,d*.45),segments=seg,profile=.6,affect='EDGES')
    me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('c',me);caja.n=getattr(caja,'n',0)+1;o.location=(x,y+d/2-(caja.n%7)*.0004,z);o.rotation_euler=rot;me.materials.append(m);bpy.context.scene.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=bisel>.012
    azar(o,v);return o
def muchas(L,m,bisel,seg=2):
    """Miles de piezas en una sola malla: ladrillos, losas, piedras. L: (x,y,z,w,h,d,rx,ry,rz)"""
    bm=bmesh.new();la=bm.faces.layers.float.new('azar')
    for x,y,z,w,h,d,rx,ry,rz in L:
        g=bmesh.ops.create_cube(bm,size=1)['verts'];M=Matrix.Translation((x,y+d/2,z))@Euler((rx,ry,rz)).to_matrix().to_4x4()@Matrix.Diagonal((w,d,h,1));bmesh.ops.transform(bm,matrix=M,verts=g);v=R.random()
        for f in {f for q in g for f in q.link_faces}:f[la]=v
    bmesh.ops.bevel(bm,geom=[e for e in bm.edges],offset=bisel,segments=seg,profile=.6,affect='EDGES')
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('m',me);me.materials.append(m);bpy.context.scene.collection.objects.link(o);return o
def forma(P,y,d,m,bisel=.004,huecos=()):
    """Silueta plana con grosor: P y huecos son listas de puntos (x,z)"""
    c=bpy.data.curves.new('f','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(.0005,d/2-bisel);c.bevel_depth=bisel;c.bevel_resolution=2;c.offset=-bisel
    for Q in (P,)+tuple(huecos):
        s=c.splines.new('POLY');s.points.add(len(Q)-1);s.use_cyclic_u=True
        for i,(x,z) in enumerate(Q):s.points[i].co=(x,z,0,1)
    o=bpy.data.objects.new('f',c);o.rotation_euler=(math.pi/2,0,0);o.location=(0,y+d/2,0);c.materials.append(m);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));q=bpy.data.objects.new('f',me);q.matrix_world=o.matrix_world;bpy.context.scene.collection.objects.link(q);bpy.data.objects.remove(o);azar(q);return q
def cilindro(a,b,r,m,n=16):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler());o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth();azar(o);return o
def foto(n,w,h,rep=False,mx=0.,mz=0.):
    """Encuadre de w × h metros con el centro en el origen. rep: la imagen repite, así que las piezas se copian alrededor"""
    s=bpy.context.scene
    if rep:
        for o in list(s.collection.objects):
            for i in (-1,0,1):
                for j in (-1,0,1):
                    if i or j:q=o.copy();q.location=o.location+Vector((i*w,0,j*h));s.collection.objects.link(q)
    w0,h0=w,h;w+=2*mx;h+=2*mz;s['medida']=[w0,h0,mx,mz]
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h);o=bpy.data.objects.new('c',c);o.location=(0,-6,0);o.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(o);s.camera=o
    k=TAM/max(w0,h0)*1.0;s.render.resolution_x=round(w*k);s.render.resolution_y=round(h*k)
    vl=s.view_layers[0];vl.use_pass_normal=True;vl.use_pass_ambient_occlusion=True;s.world.light_settings.distance=.45
    for q in ('col','rmv'):a=vl.aovs.add();a.name=q
    s.use_nodes=True;ng=bpy.data.node_groups.new('comp','CompositorNodeTree');s.compositing_node_group=ng;rl=ng.nodes.new('CompositorNodeRLayers');fo=ng.nodes.new('CompositorNodeOutputFile');fo.directory='/home/claude/hor';fo.file_name=n+'_';fo.format.media_type='IMAGE';fo.format.file_format='OPEN_EXR';fo.format.color_depth='16'
    for q,k in (('c','col'),('n','Normal'),('m','rmv'),('o','Ambient Occlusion')):
        out=[x for x in rl.outputs if x.name==k][0];fo.file_output_items.new('RGBA' if k!='Normal' else 'VECTOR',q);ng.links.new(out,fo.inputs[len(fo.file_output_items)-1])
    open('/home/claude/hor/%s.txt'%n,'w').write('%g %g %g %g'%(w0,h0,mx,mz))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join('/home/claude/hor',n+'.blend'),compress=True);bpy.ops.render.render(write_still=False)

# ================= módulos =================
LAD=['#6f4337','#8a5746','#7b4a3b','#96634f','#653c33'];PIE='#a8a094';MAR='#2e3833';ALU='#6e747b'
def comunes():
    return dict(lad=mat('ladrillo',LAD,.86,var=.22,esc=14.,bump=.9,besc=130.,gasta=.006,cg='#a98672',mancha=.55,cm='#3b302a'),
     mor=mat('mortero','#8b8377',.95,var=.2,esc=9.,bump=1.,besc=160.,mancha=.5,cm='#4a4239'),
     pie=mat('piedra',['#a59d90','#b3ab9d','#978f82'],.82,var=.18,esc=5.,bump=.8,besc=90.,gasta=.010,cg='#cfc8ba',mancha=.75,cm='#4b443a',veta=-.35),
     con=mat('concreto',['#8d8a84','#97948d'],.84,var=.16,esc=2.2,bump=.7,besc=70.,gasta=.012,cg='#b9b6ae',mancha=.7,cm='#45413b',veta=-.26),
     mar=mat('marco',MAR,.50,var=.035,esc=24.,bump=.25,besc=60.,gasta=.004,cg='#8a7a5e',mancha=.6,cm='#1d1c19',rv=.3),
     alu=mat('aluminio',ALU,.42,.85,var=.08,esc=4.,bump=.1,gasta=.003,cg='#c4c8cc',mancha=.55,cm='#2c2b29',rv=.25,estira=(1,1,8)),
     osc=mat('perfil oscuro','#25282c',.46,.35,var=.08,esc=6.,gasta=.004,cg='#8c8f92',mancha=.5,cm='#191816',rv=.25),
     vid=mat('vidrio','#1b2126',.10,0.,1.,var=.05,esc=2.5,rv=.18),
     jun=mat('sellador','#33302c',.9),lat=mat('laton','#a98548',.38,.95,var=.12,gasta=.003,cg='#d8bd84',mancha=.5,rv=.25),
     cor=mat('rotulo','#1d2b2a',.55,var=.03,esc=20.,gasta=.004,cg='#7d7564',mancha=.45,cm='#15140f'))
def hilada(M,w,z0,z1,fila,lado,libre,y=0.):
    """Muro de ladrillo periódico en x. libre(x,z,w): deja el hueco"""
    L=[];n=round(w/lado);f0=round((z0)/fila);
    for i in range(round((z1-z0)/fila)):
        for j in range(-1,n+1):
            q=random.Random((i%round((z1-z0)/fila))*977+(j%n)*31+5);x=-w/2+(j+(.5 if i%2 else 0.)+.5)*w/n;z=z0+(i+.5)*fila;a=w/n-.011;b=fila-.011
            if not libre(x,z,a):continue
            L.append((x,y-.004-q.random()*.006,z,a-q.random()*.004,b-q.random()*.003,.09,q.uniform(-.02,.02),q.uniform(-.008,.008),q.uniform(-.012,.012)))
    muchas(L,M['lad'],.0045);return L
def arco(cx,cz,r0,r1,n,y,d,m,clave=None):
    for i in range(n):
        a0=math.pi*i/n+.012;a1=math.pi*(i+1)/n-.012;q=n//2==i;rr=r1+(.07 if q else 0.);P=[(cx+r0*math.cos(a0),cz+r0*math.sin(a0)),(cx+rr*math.cos(a0),cz+rr*math.sin(a0)),(cx+rr*math.cos((a0+a1)/2),cz+rr*math.sin((a0+a1)/2)),(cx+rr*math.cos(a1),cz+rr*math.sin(a1)),(cx+r0*math.cos(a1),cz+r0*math.sin(a1)),(cx+r0*math.cos((a0+a1)/2),cz+r0*math.sin((a0+a1)/2))]
        forma(P,y-(.035 if q else R.uniform(0,.008)),d,m,.006)
def ladrillo_piso():
    M=comunes();W,H=2.35,4.;cz=-.12;hx_,hz=.64,1.32;ar=cz+hz-hx_
    caja(0,.012,0,W*1.4,H*1.2,.1,M['mor'],0) if 0 else None
    # muro de mortero con el hueco
    P=[(-W*.8,-H*.7),(W*.8,-H*.7),(W*.8,H*.7),(-W*.8,H*.7)];hu=[(-hx_,cz-hz),(-hx_,ar)]+[(hx_*math.cos(math.pi-a*math.pi/24),ar+hx_*math.sin(a*math.pi/24)) for a in range(1,24)]+[(hx_,ar),(hx_,cz-hz)];forma(P,.006,.24,M['mor'],.0008,[hu])
    def libre(x,z,a):
        if z>1.86 or z<-1.86:return False
        ax=abs(x);e=ax-a/2
        if z>ar:return math.hypot(max(e,0),z-ar)>hx_+.215+(.07 if ax<.12 else 0)
        if z>cz-hz-.19:return e>hx_+(.205 if int((z-(cz-hz))/.31)%2 else .115)
        return True
    hilada(M,W,-2.,2.,1/15,W/11,libre)
    for k in range(6):
        z0=cz-hz+k*.31
        if z0+.31>ar+.05:break
        for s in (-1,1):a=.20 if k%2 else .11;caja(s*(hx_+a/2),-.022,z0+.155,a,.298,.12,M['pie'],.007)
    arco(0,ar,hx_,hx_+.20,11,-.022,.12,M['pie'])
    caja(0,-.085,cz-hz-.075,2*hx_+.42,.12,.33,M['pie'],.014,3);caja(0,-.055,cz-hz-.155,2*hx_+.30,.05,.20,M['pie'],.008)
    for x in (-hx_-.08,hx_+.08):caja(x,-.05,cz-hz-.24,.12,.13,.10,M['pie'],.012,3)
    for z,h,y in ((-1.93,.13,-.075),(-1.835,.05,-.045),(1.93,.13,-.075),(1.86,.03,-.03)):
        for i in range(3):caja((i-1)*W/2.,y,z,W/2.-.008,h,.2,M['pie'],.010,3)
    # ventana: marco de madera pintada, dos hojas y montante
    y=.17;fo=[(-hx_,cz-hz),(-hx_,ar)]+[(hx_*math.cos(math.pi-a*math.pi/24),ar+hx_*math.sin(a*math.pi/24)) for a in range(1,24)]+[(hx_,ar),(hx_,cz-hz)];g=.075;r2=hx_-g
    den=[(-r2,cz-hz+g),(-r2,ar)]+[(r2*math.cos(math.pi-a*math.pi/24),ar+r2*math.sin(a*math.pi/24)) for a in range(1,24)]+[(r2,ar),(r2,cz-hz+g)];forma(fo,y,.09,M['mar'],.008,[den])
    caja(0,y-.012,cz,.075,2*hz-.1,.07,M['mar'],.010,3);caja(0,y-.004,ar-.02,2*r2,.07,.07,M['mar'],.010,3)
    for s in (-1,1):
        cx=s*(r2/2+.018);an=r2-.037
        for zz in (cz-hz+g+.028,ar-.085):caja(cx,y+.012,zz,an,.05,.05,M['mar'],.007)
        for dx in (-an/2+.024,an/2-.024):caja(cx+dx,y+.012,(cz-hz+ar)/2,.046,ar-cz+hz-.1,.05,M['mar'],.007)
        caja(cx,y+.022,(cz-hz+ar)/2+.02,an,.026,.03,M['mar'],.005)
    caja(-.06,y-.03,cz-.35,.022,.10,.03,M['lat'],.006);caja(0,y+.045,cz,2*hx_,2*hz+.1,.01,M['vid'],0)
    foto('ladrillo_piso',W,H,False,.12,.0)
def vitrina(n,M,ladr):
    W,H=4.5,4.2;hw,cz,hz=2.01,-.3,1.30;zb,zt=cz-hz,cz+hz;Mm=M['mar'] if ladr else M['osc'];y=.17
    P=[(-W*.7,-H/2-.2),(W*.7,-H/2-.2),(W*.7,H/2+.2),(-W*.7,H/2+.2)];forma(P,.02,.2,M['mor'] if ladr else M['con'],.001,[[(-hw,zb),(-hw,zt),(hw,zt),(hw,zb)]])
    # pilastras
    if ladr==2:
        for s in (-1,1):
            for k in range(8):caja(s*W/2,-.05-(k%2)*.012,-H/2+.20+k*.395,.50 if k%2 else .47,.383,.2,M['pie'],.014,3)
            caja(s*W/2,-.10,1.04,.56,.14,.24,M['pie'],.016,3);caja(s*W/2,-.085,-H/2+.07,.56,.14,.24,M['pie'],.014,3)
    elif ladr:
        for s in (-1,1):
            L=[]
            for i in range(46):
                z=-H/2+.62+(i+.5)/15
                if z>.98:break
                q=random.Random(i*7+s);L.append((s*(W/2),-.03-q.random()*.005,z,.46 if i%2 else .235,.0567,.12,0,0,q.uniform(-.01,.01)))
                if not i%2:
                    for t in (-1,1):L.append((s*(W/2)+t*.178,-.03,z,.112,.0567,.12,0,0,0))
            muchas(L,M['lad'],.0045);caja(s*W/2,-.02,-.5,.47,3.2,.1,M['mor'],0)
            caja(s*W/2,-.07,-H/2+.29,.52,.58,.2,M['pie'],.012,3);caja(s*W/2,-.085,-H/2+.60,.55,.05,.2,M['pie'],.010,3);caja(s*W/2,-.08,1.04,.52,.12,.2,M['pie'],.012,3)
    elif 0:pass
    else:
        for s in (-1,1):
            caja(s*W/2,-.05,-.52,.46,3.2,.2,M['con'],.014,3)
            for z in (-1.4,-.4,.6):cilindro((s*(W/2-.13),-.051,z),(s*(W/2-.13),-.045,z),.013,M['jun'],12)
        caja(0,-.03,-H/2+.05,W*1.2,.10,.2,M['con'],.01)
    # rótulo y cornisa
    caja(0,-.055,1.42,2*hw+.04,.60,.16,M['cor'],.008);
    for z,h in ((1.15,.045),(1.69,.045)):caja(0,-.075,z,2*hw+.08,h,.18,Mm,.012,3)
    for x in (-hw-.01,hw+.01):caja(x,-.075,1.42,.05,.56,.18,Mm,.010,3)
    for z,h,yy in ((1.80,.10,-.10),(1.90,.07,-.15),(2.02,.14,-.12)):caja(0,yy,z,W*1.1,h,.3,M['pie'] if ladr else M['con'],.016,3)
    # escaparate: zócalo, montantes, travesaño y puerta
    xd0,xd1=-hw*.985,-hw*.345;xd=(xd0+xd1)/2;wd=xd1-xd0;zz=zb+.46
    caja((xd1+hw)/2,y-.04,zb+.21,hw-xd1,.42,.16,Mm,.006)
    n_=4
    for i in range(n_):
        a=(hw-xd1-.12)/n_;x=xd1+.06+a*(i+.5);caja(x,y-.055,zb+.22,a-.09,.29,.05,Mm,.010,3);caja(x,y-.045,zb+.22,a-.17,.21,.05,M['cor'] if ladr else M['alu'],.012,3)
    caja((xd1+hw)/2,y-.075,zz-.02,hw-xd1,.05,.22,Mm,.010,3)
    for x in (-hw+.03,hw-.03,xd1):caja(x,y-.05,cz,.075,2*hz,.14,Mm,.010,3)
    caja(0,y-.05,zt-.035,2*hw,.07,.14,Mm,.010,3);caja(0,y-.045,zt-.52,2*hw,.055,.12,Mm,.010,3);caja((xd1+hw)/2+.02,y-.035,(zz+zt-.5)/2,.045,zt-.5-zz,.10,Mm,.008,3)
    zp=zt-.55;a=zp-zb;caja(xd,y-.02,zb+.20,wd-.10,.38,.06,Mm,.008);caja(xd,y-.035,zb+.21,wd-.36,.22,.05,M['cor'] if ladr else M['alu'],.012,3)
    for x in (xd0+.10,xd1-.10):caja(x,y-.02,zb+a/2,.115,a-.02,.06,Mm,.008)
    caja(xd,y-.02,zp-.07,wd-.10,.10,.06,Mm,.008);caja(xd,y-.021,zb+.90,wd-.2,.05,.05,Mm,.007)
    cilindro((xd1-.10,y-.085,zb+.80),(xd1-.10,y-.085,zb+1.35),.014,M['lat'] if ladr else M['alu']);
    for z in (zb+.84,zb+1.31):cilindro((xd1-.10,y-.085,z),(xd1-.10,y,z),.010,M['lat'] if ladr else M['alu'],10)
    caja(xd,y-.03,zb+.035,wd-.12,.05,.05,M['alu'],.004);caja(0,y+.05,cz,2*hw+.1,2*hz+.1,.01,M['vid'],0)
    foto(n,W,H,False,.0,.0)
def ladrillo_tienda():vitrina('ladrillo_tienda',comunes(),True)
def concreto_tienda():vitrina('concreto_tienda',comunes(),False)
def ventanal(n,W,H,hw,hz,cf,muro,M,hojas):
    cz=(cf-.5)*H;zb,zt=cz-hz,cz+hz;muro(M,W,H,hw,zb,zt);y=.14;A=M['alu'];O=M['osc']
    for z in (zb+.03,zt-.03):caja(0,y-.02,z,2*hw,.06,.12,O,.006)
    for x in (-hw+.03,hw-.03):caja(x,y-.02,cz,.06,2*hz,.12,O,.006)
    for i in range(1,hojas):
        x=-hw+2*hw*i/hojas;caja(x,y-.035,cz,.055,2*hz-.06,.12,O,.007,3)
    for i in range(hojas):
        a=2*hw/hojas;x=-hw+a*(i+.5)
        if i%2==0:
            for z in (zb+.095,zt-.095):caja(x,y+.005,z,a-.09,.045,.05,A,.006)
            for dx in (-a/2+.062,a/2-.062):caja(x+dx,y+.005,cz,.04,2*hz-.15,.05,A,.006)
            caja(x+a/2-.07,y-.03,cz-.1,.018,.09,.03,A,.005)
    caja(0,-.045,zb-.022,2*hw+.05,.035,.24,A,.006);caja(0,y+.05,cz,2*hw+.1,2*hz+.1,.01,M['vid'],0);foto(n,W,H,False,.10 if hw<W/2-.1 else 0.,.0)
def concreto_piso():
    def muro(M,W,H,hw,zb,zt):
        forma([(-W*.7,-H*.6),(W*.7,-H*.6),(W*.7,H*.6),(-W*.7,H*.6)],.02,.2,M['con'],.001,[[(-hw,zb),(-hw,zt),(hw,zt),(hw,zb)]])
        for s in (-1,1):
            for z0,z1,y in ((zt+.02,1.55,0.),(1.58,1.95,-.035)):
                for q in range(2):caja((q-.5)*W/2,y,(z0+z1)/2,W/2-.016,z1-z0,.14,M['con'],.012,3)
            for z0,z1,y in ((-1.95,-1.50,-.035),(-1.47,zb-.04,0.)):
                for q in range(2):caja((q-.5)*W/2,y,(z0+z1)/2,W/2-.016,z1-z0,.14,M['con'],.012,3)
            break
        for x in (-1.2,-.4,.4,1.2):
            for z,y in ((1.2,0.),(-1.2,0.)):cilindro((x,y-.002,z),(x,y+.03,z),.016,M['jun'],14)
        for z in (-1.485,1.565):caja(0,.012,z,W*1.2,.03,.05,M['jun'],0)
    M=comunes();ventanal('concreto_piso',3.2,3.9,1.56,.86,.48,muro,M,4)
def piedra_piso():
    def muro(M,W,H,hw,zb,zt):
        forma([(-W*.7,-H*.6),(W*.7,-H*.6),(W*.7,H*.6),(-W*.7,H*.6)],.02,.2,M['mor'],.001,[[(-hw,zb),(-hw,zt),(hw,zt),(hw,zb)]])
        al=.32;L=[]
        for i in range(10):
            z=-1.6+(i+.5)*al
            if zb-.14<z<zt+.02:
                for s in (-1,1):L.append((s*W/2,0,z,(W/2-hw)*2-.012,al-.012,.12,0,0,0))
            else:
                n=5
                for j in range(-1,n+1):q=random.Random(i*13+(j%n));x=-W/2+(j+(.5 if i%2 else 0)+.5)*W/n;L.append((x,-q.random()*.008,z,W/n-.012,al-.012,.12,0,0,0))
        muchas(L,M['pie'],.012,3);caja(0,-.075,zb-.075,2*hw+.24,.10,.3,M['pie'],.014,3)
    M=comunes();ventanal('piedra_piso',3.6,3.2,1.42,1.18,.43,muro,M,3)
def ladrillo_muro():
    M=comunes();W=2.35;H=2.;caja(0,.006,0,W*1.6,H*1.6,.05,M['mor'],0);hilada(M,W,-1.2,1.2,1/15,W/11,lambda *a:True);foto('ladrillo_muro',W,H,False,.1,.12)
def concreto_muro():
    M=comunes();W=H=2.4
    for i in (-1,0,1):
        for j in (-1,0,1):
            caja(i*2.4,0,j*2.4,2.386,2.386,.1,M['con'],.012,3)
            for a in (-.75,.75):
                for b in (-.75,.75):cilindro((i*2.4+a,-.002,j*2.4+b),(i*2.4+a,.03,j*2.4+b),.016,M['jun'],14)
    caja(0,.02,0,6,6,.05,M['jun'],0);foto('concreto_muro',W,H,False,.12,.12)
def piedra_muro():
    M=comunes();W=H=2.4;L=[]
    for i in range(-1,9):
        for j in range(-1,5):q=random.Random((i%8)*17+(j%4));L.append((-W/2+(j+(.5 if i%2 else 0)+.5)*.6,-q.random()*.008,-H/2+(i+.5)*.3,.588,.288,.1,0,0,0))
    muchas(L,M['pie'],.012,3);caja(0,.012,0,5,5,.05,M['mor'],0);foto('piedra_muro',W,H,False,.12,.12)
def acera():
    M=mat('losa',['#8f8b84','#9a968e','#847f78','#a09b92'],.86,var=.2,esc=4.,bump=.8,besc=120.,gasta=.008,cg='#b8b3a8',mancha=.8,cm='#3d3831',rv=.16);J=mat('junta','#4d463c',.96,bump=1.,besc=140.)
    CH=mat('chicle','#3d3b38',.7);W=H=2.4;L=[]
    for i in range(-1,5):
        for j in range(-1,5):q=random.Random((i%4)*7+(j%4));L.append((-1.2+(j+.5)*.6,-q.random()*.006,-1.2+(i+.5)*.6,.588,.588,.08,q.uniform(-.004,.004),0,q.uniform(-.004,.004)))
    muchas(L,M,.007,3);caja(0,.008,0,5,5,.05,J,0)
    for k in range(26):
        x,z=R.uniform(-1.1,1.1),R.uniform(-1.1,1.1);cilindro((x,-.009,z),(x,.0,z),R.uniform(.008,.02),CH,12)
    foto('acera',W,H,False,.12,.12)
def asfalto():
    B=mat('betun','#3b3b3c',.90,var=.25,esc=1.6,bump=1.,besc=90.,rv=.2);G=mat('grava',['#4a4a4b','#5c5a57','#3a3a3c','#6e6a64','#48464a'],.82,var=.2,esc=30.,bump=.4,besc=200.);W=H=2.4;caja(0,.0,0,5,5,.05,B,0)
    import numpy as np
    q=random.Random(3);g=np.random.default_rng(3);bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1);V=np.array([v.co[:] for v in bm.verts]);C=np.array([[v.index for v in f.verts] for f in bm.faces]);bm.free();VS=[];CS=[];AZ=[];n=0
    for k in range(15000):
        x,z=g.uniform(-1.2,1.2,2);r=g.uniform(.004,.0115);A=np.linalg.qr(g.normal(size=(3,3)))[0];U=(V*np.array([r,r*.7,r*g.uniform(.6,1)]))@A.T;dy=g.uniform(-.0005,.004);v=g.random()
        for a in (-1,0,1):
            for b in (-1,0,1):
                if abs(x+a*W)<1.36 and abs(z+b*H)<1.36:VS.append(U+np.array([x+a*W,dy,z+b*H]));CS.append(C+n);n+=len(V);AZ+=[v]*len(C)
    me=bpy.data.meshes.new('g');me.from_pydata(np.vstack(VS).tolist(),[],np.vstack(CS).tolist());o=bpy.data.objects.new('g',me);me.materials.append(G);bpy.context.scene.collection.objects.link(o);me.attributes.new('azar','FLOAT','FACE').data.foreach_set('value',AZ)
    # grietas selladas con brea
    T=mat('brea','#1a1a1c',.45,rv=.3,bump=.3)
    for x,z,a,n in ((-.7,-.5,.6,9),(.35,.55,2.2,7)):
        for i in range(n):
            b=a+q.uniform(-.7,.7);x2,z2=x+math.cos(b)*.11,z+math.sin(b)*.11;l=math.hypot(x2-x,z2-z);caja((x+x2)/2,-.0065,(z+z2)/2,l+.012,.016,.01,T,.005,2,(0,-b,0));x,z=x2,z2
    foto('asfalto',W,H,False,.14,.14)
def pintura():
    M=mat('esmalte','#c9c9c9',.42,var=.10,esc=3.,bump=.25,besc=30.,rv=.3);X=None
    m=M.node_tree;caja(0,0,0,3,3,.1,M,0);foto('pintura',1.,1.,False,.1,.1)
def hierro():
    M=mat('galvanizado','#8d9298',.46,.9,var=.22,esc=5.,bump=.35,besc=45.,rv=.35);caja(0,0,0,3,3,.1,M,0);foto('hierro',1.,1.,False,.1,.1)
def madera():
    M=mat('tabla',['#7a5a3c','#8b6846','#6b4d33','#93714f'],.72,var=.18,esc=4.,bump=.5,besc=60.,gasta=.006,cg='#a98d6b',mancha=.6,cm='#2f2419',rv=.2,estira=(.35,1,5),veta=.8);W=H=1.
    for i in range(-1,6):caja(0,-(i%5*7%3)*.002,-.5+(i+.5)*.2,3,.19,.05,M,.006,3,v=((i%5)*.37)%1)
    caja(0,.03,0,3,3,.05,mat('h','#1c1712',.95),0);foto('madera',W,H,False,.1,.1)
# ---------- etapa 28: los estilos que faltaban para llevar la dirección a toda la ciudad ----------
def ladrillo_recto():
    """Casa de ladrillo con ventana de guillotina, dintel y alféizar de piedra (estilo 1)"""
    M=comunes();W,H=2.35*.872,3.2;W=2.05;hx_,hz,cz=.56,.86,0.;zb,zt=cz-hz,cz+hz
    forma([(-W*.8,-H*.7),(W*.8,-H*.7),(W*.8,H*.7),(-W*.8,H*.7)],.006,.24,M['mor'],.0008,[[(-hx_,zb),(-hx_,zt),(hx_,zt),(hx_,zb)]])
    def libre(x,z,a):
        e=abs(x)-a/2
        if zt-.01<z<zt+.27:return e>hx_+.13
        if zb-.14<z<zb+.01:return e>hx_+.09
        return not(zb<z<zt and e<hx_-.002)
    hilada(M,W,-1.6,1.6,1/15,W/10,libre)
    caja(0,-.018,zt+.13,2*hx_+.26,.262,.12,M['pie'],.008,3);P=[(-.075,zt-.0),(.075,zt-.0),(.11,zt+.30),(-.11,zt+.30)];forma(P,-.045,.12,M['pie'],.008)
    caja(0,-.075,zb-.055,2*hx_+.20,.095,.30,M['pie'],.014,3)
    for x in (-hx_+.06,hx_-.06):caja(x,-.03,zb-.14,.09,.09,.08,M['pie'],.01,3)
    y=.15
    for x in (-hx_+.035,hx_-.035):caja(x,y,cz,.07,2*hz,.10,M['mar'],.008,3)
    for z in (zb+.035,zt-.035):caja(0,y,z,2*hx_,.07,.10,M['mar'],.008,3)
    caja(0,y-.005,cz+.05,2*hx_-.1,.065,.08,M['mar'],.008,3)
    for z0,z1,dy in ((zb+.07,cz+.03,.03),(cz+.07,zt-.07,.008)):
        for x in (-hx_+.095,hx_-.095):caja(x,y+dy,(z0+z1)/2,.05,z1-z0,.05,M['mar'],.006)
        for z in (z0+.03,z1-.03):caja(0,y+dy,z,2*hx_-.16,.05,.05,M['mar'],.006)
        caja(0,y+dy+.01,(z0+z1)/2,.024,z1-z0-.08,.03,M['mar'],.005)
    caja(0,y-.02,cz+.09,.07,.03,.03,M['lat'],.006);caja(0,y+.065,cz,2*hx_,2*hz,.01,M['vid'],0);foto('ladrillo_recto',W,H,False,.10,.12)
def cristal_piso():
    """Muro cortina: vidrio de piso a piso, montantes finos y canto de losa metálico (estilo 2)"""
    M=comunes();W,H=1.5,4.;hw,hz=.715,1.58;cz=(.43-.5)*H;zb,zt=cz-hz,cz+hz;A,O=M['alu'],M['osc']
    for i in (-1,0,1):
        x=i*W;caja(x+W/2,-.085,0,.050,H*1.2,.16,A,.006,3);caja(x+W/2,-.012,0,.070,H*1.2,.06,O,.004)
    for z in (zb-.02,zt+.02):caja(0,-.030,z,W*1.3,.045,.09,A,.006,3)
    caja(0,.035,(zt+.04+H/2)/2+.0,W*1.3,H/2-zt+.02,.05,M['osc'],.004);caja(0,.035,(-H/2+zb)/2,W*1.3,zb+H/2,.05,M['osc'],.004)
    for k in range(4):caja(0,.015,zt+.12+k*.10,W-.10,.055,.03,A,.008,2,(.35,0,0))
    caja(0,-.005,cz+.62,W-.07,.030,.05,A,.005);caja(0,.050,cz,W*1.2,2*hz+.04,.01,M['vid'],0);foto('cristal_piso',W,H,False,.0,.0)
def concreto_hondo():
    """Panel prefabricado con ventana hundida y derrame en chaflán (estilo 4)"""
    M=comunes();W,H=3.3,3.7;hw,hz=1.14,1.08;cz=0.;d=.17
    def marco(a,b,y0,y1,m):
        bm=bmesh.new();A=[bm.verts.new((x*a[0],y0,cz+z*a[1])) for x,z in ((-1,-1),(1,-1),(1,1),(-1,1))];B=[bm.verts.new((x*b[0],y1,cz+z*b[1])) for x,z in ((-1,-1),(1,-1),(1,1),(-1,1))]
        for i in range(4):bm.faces.new((A[i],A[(i+1)%4],B[(i+1)%4],B[i]))
        bm.normal_update();me=bpy.data.meshes.new('q');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('q',me);me.materials.append(m);bpy.context.scene.collection.objects.link(o);azar(o,.5)
    g=.008
    for i in (-1,0,1):
        for j in (-1,0,1):
            if i or j:caja(i*W,0,j*H,W-.022,H-.022,.14,M['con'],.014,3)
    R1=[(-W/2+.011,-H/2+.011),(W/2-.011,-H/2+.011),(W/2-.011,H/2-.011),(-W/2+.011,H/2-.011)];h2=[(-hw-.10,-hz-.10),(-hw-.10,hz+.10),(hw+.10,hz+.10),(hw+.10,-hz-.10)];forma(R1,0,.14,M['con'],.012,[h2])
    marco((hw+.10,hz+.10),(hw-.02,hz-.02),.004,d,M['con']);caja(0,.05,0,W*1.3,H*1.3,.02,M['jun'],0) if 0 else None
    for x in (-1.38,1.38):
        for z in (-1.45,0,1.45):cilindro((x,-.003,z),(x,.03,z),.017,M['jun'],14)
    O=M['osc'];y=d-.02
    for x in (-hw+.05,hw-.05,.34):caja(x,y,cz,.06,2*hz-.04,.10,O,.006,3)
    for z in (-hz+.05,hz-.05):caja(0,y,z,2*hw-.04,.06,.10,O,.006,3)
    caja(.34+(hw-.34)/2,y+.01,-.34,hw-.40,.045,.08,O,.006,3)
    for z in (-hz+.11,-.39):caja(.34+(hw-.34)/2,y+.02,z,hw-.46,.04,.05,M['alu'],.005)
    caja(0,y+.055,0,2*hw,2*hz,.01,M['vid'],0);foto('concreto_hondo',W,H,False,.0,.0)
def deco_piso():
    """Art déco: pilastras de piedra estriada, ventana alta y antepecho de metal con rombos (estilo 5)"""
    M=comunes();W,H=2.4,3.6;hw,hz=.62,1.36;cz=(.47-.5)*H;zb,zt=cz-hz,cz+hz;BR=mat('bronce','#6b5232',.40,.9,var=.14,esc=7.,gasta=.005,cg='#c79a5a',mancha=.6,cm='#1f2a22',rv=.25)
    for s in (-1,1):
        caja(s*W/2,-.02,0,2*(W/2-hw)-.02,H*1.3,.2,M['pie'],.016,3)
        for k in range(5):caja(s*W/2+(k-2)*.17,-.062,0,.095,H*1.3,.09,M['pie'],.022,4)
    for z in (-1.35,-.45,.45,1.35):caja(0,-.0605,z,0.001,.001,.001,M['jun'],0)
    for s in (-1,1):
        for z in (-1.35,-.15,1.05):caja(s*W/2,-.0635,z,2*(W/2-hw)-.03,.010,.03,M['jun'],0)
    caja(0,.06,(zt+H/2)/2+.02,2*hw,H/2-zt+.05,.10,BR,.006);caja(0,.06,(-H/2+zb)/2-.02,2*hw,zb+H/2+.05,.10,BR,.006)
    for z0,z1 in ((zt,H/2),(-H/2,zb)):
        al=z1-z0
        if al<.12:continue
        caja(0,.035,z0+.03,2*hw-.02,.045,.08,BR,.008,3);caja(0,.035,z1-.03,2*hw-.02,.045,.08,BR,.008,3)
        for i in range(4):
            x=-hw+hw*(i+.5)/2;r=min(al*.34,.13);forma([(x-r,(z0+z1)/2),(x,(z0+z1)/2-r),(x+r,(z0+z1)/2),(x,(z0+z1)/2+r)],.030,.05,BR,.010);r*=.5;forma([(x-r,(z0+z1)/2),(x,(z0+z1)/2-r),(x+r,(z0+z1)/2),(x,(z0+z1)/2+r)],.012,.05,BR,.008)
    y=.15
    for x in (-hw+.035,hw-.035,0):caja(x,y-(.03 if x==0 else 0),cz,.06,2*hz,.10,BR,.008,3)
    for z in (zb+.035,zt-.035,cz+.55,cz-.55):caja(0,y,z,2*hw,.05,.08,BR,.007,3)
    caja(0,y+.06,cz,2*hw,2*hz+.05,.01,M['vid'],0);foto('deco_piso',W,H,False,.0,.0)
def piedra_tienda():vitrina('piedra_tienda',comunes(),2)
def hojas():
    """Ramillete para las copas: ramita con unas 110 hojas, sobre fondo vacío"""
    q=random.Random(11);H=mat('hoja',['#3f5f2c','#527a35','#6b9443','#48702f','#7ea04c'],.62,var=.16,esc=22.,bump=.3,besc=180.,mancha=.25,cm='#22331a',rv=.15);T=mat('ramita','#5a4430',.85)
    def hoja(p,d,n,l):
        """hoja con nervio hundido y punta: 10 caras"""
        d=Vector(d).normalized();n=Vector(n).normalized();s=d.cross(n).normalized();n=s.cross(d);bm=bmesh.new();P=[(0,0,0),(.18,.19,.03),(.45,.26,.05),(.74,.17,.02),(1.,0,-.05)];E=[bm.verts.new(Vector(p)+d*(a*l)+n*(c*l-.10*a*a*l)) for a,b,c in [(0,0,0),(.18,0,-.02),(.45,0,-.03),(.74,0,-.03),(1.,0,-.05)]]
        for k in (-1,1):
            F=[bm.verts.new(Vector(p)+d*(a*l)+s*(k*b*l)+n*((c+.05)*l-.10*a*a*l)) for a,b,c in P[1:4]]
            for f in ((E[0],E[1],F[0]),(E[1],E[2],F[1],F[0]),(E[2],E[3],F[2],F[1]),(E[3],E[4],F[2])):bm.faces.new(f if k>0 else f[::-1])
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.normal_update();me=bpy.data.meshes.new('h');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('h',me);me.materials.append(H);bpy.context.scene.collection.objects.link(o);azar(o,q.random())
        for f in me.polygons:f.use_smooth=True
    R_=[]
    for i in range(9):
        a=i*2.399+.3;r=.16+.25*q.random();R_.append((math.cos(a)*r,math.sin(a)*r));cilindro((0,.10,0),(math.cos(a)*r,-.02,math.sin(a)*r),.007,T,6)
    for i in range(300):
        k=q.random()**.5*(.40-.03*math.sin(3*i));a=q.random()*6.283;x=math.cos(a)*k;z=math.sin(a)*k;r=math.hypot(x,z)
        if r>.385:x,z=x*.385/r,z*.385/r;r=.385
        o=math.atan2(z,x)+q.uniform(-1.1,1.1);hoja((x,-.20*(1-(r/.42)**2)+q.uniform(-.05,.05),z),(math.cos(o),q.uniform(-.25,.35),math.sin(o)),(q.uniform(-.5,.5),-1,q.uniform(-.1,.7)),q.uniform(.075,.125))
    foto('hojas',1.,1.,False,0.,0.)
MOD={f.__name__:f for f in (ladrillo_piso,ladrillo_tienda,concreto_piso,concreto_tienda,piedra_piso,ladrillo_muro,concreto_muro,piedra_muro,acera,asfalto,pintura,hierro,madera,ladrillo_recto,cristal_piso,concreto_hondo,deco_piso,piedra_tienda,hojas)}
if __name__=='__main__':
    for n in sys.argv[1:] or MOD:R.seed(4);limpiar();MOD[n]();print('LISTO',n,flush=True)
