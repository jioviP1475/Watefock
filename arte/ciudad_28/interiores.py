"""Interiores detrás del vidrio: dos tiendas y cuatro habitaciones, con luz de verdad. Uso: python3 interiores.py"""
from hornear import *
def escena(L,D,H):
    s=limpiar();s.cycles.max_bounces=4;s.cycles.samples=int(os.environ.get('MUEI','160'));s.cycles.use_denoising=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=-.2;s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.01,.012,.02,1);return s
def pbr(n,c,ru=.6,me=0.,em=0.,ruido=0.):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=hx(c);b.inputs['Roughness'].default_value=ru;b.inputs['Metallic'].default_value=me
    if em:b.inputs['Emission Color'].default_value=hx(c);b.inputs['Emission Strength'].default_value=em
    if ruido:
        t=m.node_tree;n_=t.nodes.new('ShaderNodeTexNoise');n_.inputs['Scale'].default_value=ruido;n_.inputs['Detail'].default_value=6;x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=hx(c);x.inputs[7].default_value=tuple(v*.62 for v in hx(c)[:3])+(1,);t.links.new(n_.outputs[0],x.inputs[0]);t.links.new(x.outputs[2],b.inputs['Base Color'])
    return m
def luz(x,y,z,p,c,t=.15,tipo='POINT'):
    l=bpy.data.lights.new('l',tipo);l.energy=p;l.color=hx(c)[:3]
    if tipo=='AREA':l.size=t
    else:l.shadow_soft_size=t
    o=bpy.data.objects.new('l',l);o.location=(x,y,z);bpy.context.scene.collection.objects.link(o);return o
def cuarto(L,D,H,pared,piso,techo):
    caja(0,D,H/2,L,H,.1,pared,0);caja(-L/2-.05,0,H/2,.1,H,D,pared,0);caja(L/2+.05,0,H/2,.1,H,D,pared,0);caja(0,0,-.05,L,.1,D,piso,0);caja(0,0,H+.05,L,.1,D,techo,0)
def saca(n,w,h,cz,lejos=5.,px=1024):
    """Cámara a la altura de los ojos en la calle; el encuadre es el plano del vidrio, un 25 % más ancho"""
    s=bpy.context.scene;c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);o.location=(0,-lejos,cz);o.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(o);s.camera=o;c.sensor_fit='HORIZONTAL';c.lens=c.sensor_width*lejos/w;s.render.resolution_x=px;s.render.resolution_y=int(px*h/w);s.render.filepath='/home/claude/hor/'+n+'.png';s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);print('LISTO',n,flush=True)
def libros(x,y,z,l,h,cols,p=.16):
    a=x-l/2
    while a<x+l/2-.02:
        w=R.uniform(.018,.05);b=h*R.uniform(.72,.98);caja(a+w/2,y+R.uniform(0,.02),z+b/2,w*.94,b,p,R.choice(cols),.002,1);a+=w
        if R.random()<.06:a+=R.uniform(.05,.16)
def tienda_libros():
    R.seed(7);escena(5,4,3);W=pbr('pared','#8c8371',.85,ruido=3.);cuarto(5.4,3.6,2.75,W,pbr('piso','#5b4330',.45,ruido=7.),pbr('techo','#a8a294',.9));ma=pbr('mueble','#5a3d28',.5,ruido=5.);co=[pbr('l%d'%i,c,.7) for i,c in enumerate(['#6e2f2a','#2f4650','#8a7440','#3f5138','#b3a78e','#4a3a4f','#7a4a2c','#20262c','#8c8478'])]
    for x in (-1.75,0,1.75):
        caja(x,3.2,1.12,1.6,2.24,.4,ma,.01)
        for k in range(5):caja(x,3.12,.28+k*.42,1.5,.36,.2,pbr('fondo','#22170f',.9),0);libros(x,3.06,.12+k*.42,1.44,.32,co)
    for s in (-1,1):
        for y in (.9,2.1):
            caja(s*2.45,y,1.,.4,2.,1.05,ma,.01)
            for k in range(4):caja(s*2.27,y+.06,.30+k*.45,.1,.36,.93,pbr('fondo','#22170f',.9),0);[caja(s*(2.24+R.uniform(0,.02)),y+.09+i*.05,.13+k*.45+.13*R.uniform(.8,1),.14,.27*R.uniform(.75,1),.042,R.choice(co),.002,1) for i in range(17) if R.random()<.93]
    for x,y in ((-.75,1.25),(.9,1.55)):
        caja(x,y,.72,1.05,.05,.7,ma,.01);[caja(x+a,y+b,.35,.06,.70,.06,ma,.005) for a in (-.45,.45) for b in (.04,.6)]
        for i in range(9):h=R.uniform(.03,.13);caja(x-.4+(i%5)*.2,y+.12+(i//5)*.3,.745+h/2,.15,h,.2,R.choice(co),.003,1,(0,0,R.uniform(-.3,.3)))
    la=pbr('lampara','#ffd9a0',.5,0,7.);ne=pbr('negro','#17181a',.4,.5)
    for x,y in ((-1.4,1.3),(0,1.5),(1.4,1.3)):cilindro((x,y,2.75),(x,y,2.05),.008,ne,8);bpy.ops.mesh.primitive_cone_add(radius1=.17,radius2=.05,depth=.16,location=(x,y,2.02));bpy.context.object.data.materials.append(ne);bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,location=(x,y,1.96));bpy.context.object.data.materials.append(la);luz(x,y,1.88,38,'#ffcf94',.08)
    luz(0,1.9,2.6,24,'#ffdcb0',2.,'AREA');saca('int_a',5.,3.25,1.12)
def tienda_flores():
    R.seed(11);escena(5,4,3);W=pbr('pared','#6f7a6c',.85,ruido=3.);cuarto(5.4,3.4,2.75,W,pbr('piso','#7d7668',.4,ruido=5.),pbr('techo','#a2a498',.9));ma=pbr('tabla','#8a6d4b',.6,ruido=6.);zi=pbr('zinc','#7d858a',.35,.9);ba=[pbr('b%d'%i,c,.8) for i,c in enumerate(['#9c5a3c','#4b5a58','#b3aa98','#2f3638'])];ve=[pbr('v%d'%i,c,.65) for i,c in enumerate(['#3f5a30','#55703a','#2f4a2c','#6d7f42'])];fl=[pbr('f%d'%i,c,.6) for i,c in enumerate(['#b8483f','#d9a441','#c8b8c0','#8a4f7d','#d97a4a','#e0d8c4'])]
    def planta(x,y,z,t):
        r=.09*t;bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=r*.72,radius2=r,depth=.17*t,location=(x,y,z+.085*t));bpy.context.object.data.materials.append(R.choice(ba));m=R.choice(fl) if R.random()<.7 else None;v=R.choice(ve)
        for i in range(26):
            a=R.uniform(0,6.28);e=R.uniform(.1,1.);d=Vector((math.cos(a)*e*.17*t,math.sin(a)*e*.17*t,.17*t+R.uniform(.05,.30)*t));bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=R.uniform(.022,.05)*t,location=(x+d.x,y+d.y,z+d.z));o=bpy.context.object;o.scale=(1,1,.45);o.rotation_euler=(R.uniform(-1,1),R.uniform(-1,1),0);o.data.materials.append(m if m and i%3==0 else v)
    for k,(y,z) in enumerate(((.55,.32),(1.05,.62),(1.55,.95))):
        caja(.75,y,z,3.2,.045,.42,ma,.006);[caja(.75+a,y+.05,z/2,.05,z,.05,zi,.004) for a in (-1.5,0,1.5)]
        for i in range(9):planta(-.65+i*.35+R.uniform(-.05,.05),y+.2,z+.02,R.uniform(.9,1.35))
    for k in range(3):
        caja(0,3.05,1.2+k*.5,4.6,.04,.3,ma,.006)
        for i in range(11):planta(-2.1+i*.42,3.2,1.22+k*.5,R.uniform(.7,1.05))
    caja(-1.75,1.6,.5,.9,1.,.6,ma,.01);caja(-1.75,1.55,1.02,1.,.04,.7,zi,.005);la=pbr('lampara','#fff1d2',.5,0,9.)
    for x in (-1.3,.3,1.8):caja(x,1.2,2.62,.9,.05,.10,la,.01);luz(x,1.25,2.5,30,'#ffeccb',.8,'AREA')
    saca('int_b',5.,3.25,1.12)
def habitacion(n,sem,pared,luzc,pot,cort,modo):
    R.seed(sem);escena(3,3,3);cuarto(3.2,3.2,2.6,pbr('pared',pared,.9,ruido=2.),pbr('piso','#5a4531',.5,ruido=6.),pbr('techo','#aaa69c',.9));ma=pbr('mueble','#4a3424',.55,ruido=5.);te=pbr('tela',['#59636b','#6d4a3f','#4d5a48','#7a6a50'][sem%4],.95,ruido=9.);pa=pbr('pantalla',luzc,.8,0,3.2)
    if modo==0:
        caja(.3,2.35,.42,1.7,.42,.75,te,.08,4);caja(.3,2.9,.75,1.7,.55,.2,te,.08,4);caja(-1.05,2.5,.3,.45,.6,.45,ma,.01);bpy.ops.mesh.primitive_cone_add(radius1=.19,radius2=.12,depth=.24,location=(-1.05,2.7,1.02));bpy.context.object.data.materials.append(pa);cilindro((-1.05,2.7,.6),(-1.05,2.7,.95),.02,ma,10);luz(-1.05,2.7,1.2,pot,luzc);caja(.4,3.16,1.62,.9,.6,.03,ma,.01);caja(.4,3.14,1.62,.8,.5,.03,te,0)
    elif modo==1:
        caja(.6,2.7,1.05,1.3,2.1,.4,ma,.01);co=[pbr('l%d'%i,c,.7) for i,c in enumerate(['#6e2f2a','#2f4650','#8a7440','#b3a78e'])]
        for k in range(5):caja(.6,2.62,.25+k*.4,1.2,.34,.2,pbr('f','#1d140e',.9),0);libros(.6,2.56,.10+k*.4,1.14,.3,co)
        caja(-.8,1.6,.74,1.2,.05,.7,ma,.01);[caja(-.8+a,1.65,.36,.05,.72,.05,ma,.004) for a in (-.55,.55)];cilindro((-.8,1.9,2.6),(-.8,1.9,1.75),.008,ma,8);bpy.ops.mesh.primitive_cone_add(radius1=.24,radius2=.07,depth=.2,location=(-.8,1.9,1.68));bpy.context.object.data.materials.append(pa);luz(-.8,1.9,1.5,pot,luzc)
    else:
        caja(0,2.6,.3,1.7,.55,2.,te,.08,4);caja(0,3.05,.75,1.8,.9,.1,ma,.02);luz(-1.2,2.4,1.1,pot,luzc);caja(1.1,2.6,.9,.5,1.8,.5,ma,.01)
    tc=pbr('cortina',cort,.95);w=pbr('visillo','#b9b2a2',.95)
    for s in (-1,1):
        for i in range(9):x=s*(1.02+i*.05);cilindro((x,.12+.03*math.sin(i*2.1),.1),(x,.12+.03*math.sin(i*2.1),2.45),.034,tc,8)
    saca(n,2.2,2.9,1.32,4.,512)
if __name__=='__main__':
    tienda_libros();tienda_flores();habitacion('hab_0',4,'#8d8168','#ffc98a',60,'#7a4a3a',0);habitacion('hab_1',5,'#6f7a80','#ffd9ac',70,'#59636b',1);habitacion('hab_2',6,'#7f6f66','#ffb878',34,'#3f4a45',2);habitacion('hab_3',7,'#77806f','#cfe0ff',42,'#8d8672',0)
