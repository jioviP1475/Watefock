"""Más interiores para toda la ciudad: café, salón de juegos, ropa, electrónica y cuatro oficinas. Uso: python3 interiores2.py [nombre ...]"""
from interiores import *  # lo básico está en interiores.py y hornear.py, en esta misma carpeta
def esf(x,y,z,r,m,e=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=20,ring_count=12);o=bpy.context.object;o.scale=e;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def cono(x,y,z,a,b,h,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=28,radius1=a,radius2=b,depth=h,location=(x,y,z),rotation=rot);o=bpy.context.object;o.data.materials.append(m);return o
def mata(x,y,z,t,ve,ba):
    cono(x,y,z+.09*t,.08*t,.11*t,.18*t,ba)
    for i in range(30):
        a=R.uniform(0,6.28);e=R.uniform(.1,1.);esf(x+math.cos(a)*e*.2*t,y+math.sin(a)*e*.2*t,z+.2*t+R.uniform(.05,.5)*t,R.uniform(.03,.07)*t,R.choice(ve),(1,1,.4))
def silla(x,y,m,ne,g=0.):
    caja(x,y,.45,.38,.04,.38,m,.01);caja(x,y+.34,.72,.38,.34,.03,m,.01)
    for a in (-.16,.16):
        for b in (.03,.33):caja(x+a,y+b,.22,.03,.44,.03,ne,.003)
def cafe():
    R.seed(21);escena(5,4,3);cuarto(5.4,3.6,2.75,pbr('pared','#3f5148',.85,ruido=3.),pbr('piso','#6b4b32',.4,ruido=7.),pbr('techo','#b7ab95',.9))
    ma=pbr('madera','#7a5233',.45,ruido=5.);ne=pbr('negro','#17181a',.4,.3);cr=pbr('crema','#d9cdb4',.5);co=pbr('cobre','#b8713f',.3,.9);la=pbr('lampara','#ffd39a',.5,0,8.);bl=pbr('blanco','#e6e0d2',.35)
    caja(.75,2.0,.52,3.0,1.04,.6,ma,.01);caja(.75,1.96,1.06,3.1,.05,.68,cr,.01);[caja(-.55+i*.32,1.985,.52,.02,.86,.02,ne,0) for i in range(9)]
    caja(1.45,2.15,1.30,.72,.42,.4,co,.04,3);caja(1.45,2.12,1.19,.60,.06,.1,ne,.005);[cilindro((1.25+i*.2,2.1,1.1),(1.25+i*.2,2.1,1.17),.035,bl,14) for i in range(3)]
    caja(.15,2.1,1.24,.8,.30,.42,pbr('vidrio','#c9dcd8',.1),.01);[esf(-.12+i*.13,2.05,1.15+.03*(i%2),.05,pbr('pan%d'%i,['#c98b46','#a8642c','#e0b070'][i%3],.7),(1.2,1,.7)) for i in range(5)]
    for k in range(3):
        caja(.75,3.25,1.55+k*.36,3.0,.035,.24,ma,.005)
        for i in range(17):
            x=-.62+i*.172;t=R.random()
            if t<.5:cilindro((x,3.33,1.57+k*.36),(x,3.33,1.57+k*.36+R.uniform(.14,.25)),.034,pbr('bot%d%d'%(k,i),R.choice(['#5d7a5a','#8a4a2a','#c9a860','#3f5566','#b9b2a2']),.25),12)
            elif t<.9:cilindro((x,3.33,1.57+k*.36),(x,3.33,1.65+k*.36),.045,bl,14)
    pi=pbr('pizarra','#1d2321',.9);ti=pbr('tiza','#d8d8cc',.9,0,.4);caja(-1.75,3.50,1.75,1.15,1.15,.04,ma,.01);caja(-1.75,3.48,1.75,1.05,1.05,.03,pi,0)
    [caja(-1.75-.42+R.uniform(.18,.38)+.0,3.465,2.12-i*.115,R.uniform(.35,.72),.022,.01,ti,0) for i in range(8)]
    for x,y in ((-1.75,1.0),(-.45,.55),(1.55,.7)):
        cilindro((x,y,.0),(x,y,.70),.03,ne,10);cilindro((x,y,.70),(x,y,.73),.33,ma,36);cilindro((x,y,.0),(x,y,.02),.2,ne,28);silla(x-.55,y-.15,ma,ne);silla(x+.52,y-.1,ma,ne);cilindro((x+.08,y-.05,.73),(x+.08,y-.05,.80),.036,bl,14)
    for x,y in ((-1.75,1.0),(-.2,1.5),(.7,1.5),(1.6,1.5)):cilindro((x,y,2.75),(x,y,2.0),.007,ne,8);cono(x,y,1.97,.15,.04,.15,co);esf(x,y,1.90,.05,la);luz(x,y,1.82,34,'#ffc688',.08)
    mata(2.25,2.9,0,2.2,[pbr('v%d'%i,c,.6) for i,c in enumerate(['#3f5a30','#55703a'])],pbr('mac','#9c5a3c',.8));luz(0,1.9,2.65,85,'#ffdcb4',2.4,'AREA');luz(0,-.1,2.3,16,'#ffd2a0',.6);saca('int_c',5.,3.25,1.12)
def juegos():
    R.seed(22);escena(5,4,3);cuarto(5.4,3.6,2.75,pbr('pared','#2a2140',.8,ruido=3.),pbr('piso','#1d1b2b',.16,ruido=6.),pbr('techo','#14121f',.9));ne=pbr('negro','#121219',.35)
    LU=['#ff3fb0','#35d8ff','#ffb13a','#8b5cff','#4dffb0'];lu=[pbr('n%d'%i,c,.5,0,5.) for i,c in enumerate(LU)]
    def maquina(x,y,k,giro=0.):
        c=pbr('mq%d%d'%(k,int(x*10)),['#3b1f5e','#123f5c','#5c2030','#1f2f5e','#173f38'][k%5],.35);caja(x,y,.45,.62,.9,.62,c,.015);caja(x,y+.18,1.25,.62,.72,.42,c,.015);caja(x,y+.02,1.82,.64,.30,.55,c,.015);caja(x,y+.005,1.82,.54,.20,.02,lu[k%5],.005);caja(x,y-.06,.93,.58,.06,.30,ne,.01)
        p=pbr('pan%d%d'%(k,int(x*10)),['#16335c','#3a1146','#0d3b36','#402a0c'][k%4],.3,0,2.2);caja(x,y+.165,1.28,.46,.40,.02,p,0);z=[lu[(k+1)%5],lu[(k+3)%5],lu[(k+2)%5]]
        for i in range(12):caja(x-.17+(i%6)*.068,y+.155,1.40-(i//6)*.07,.042,.03,.01,z[i//6],0)
        caja(x+R.uniform(-.1,.1),y+.155,1.13,.07,.03,.01,z[2],0);[caja(x+s*.315,y+.0,1.0,.012,1.9,.03,lu[(k+2)%5],0) for s in (-1,1)]
        cilindro((x-.14,y+.06,.95),(x-.14,y+.03,1.06),.012,ne,8);esf(x-.14,y+.03,1.07,.028,lu[0]);[esf(x+.04+i*.07,y+.05,.965,.018,lu[(k+i)%5],(1,1,.5)) for i in range(3)];luz(x,y-.25,1.35,5,LU[(k+1)%5],.2)
    for i in range(6):maquina(-2.05+i*.82,2.75,i)
    for s,k in ((-1,1),(1,3)):maquina(s*2.1,1.35,k)
    caja(.1,1.15,.78,1.5,.10,.85,pbr('mesa','#173f5c',.3),.02);caja(.1,1.17,.835,1.36,.02,.75,pbr('hielo','#d5ecff',.15,0,.9),0);[caja(.1+a,1.2+b,.37,.09,.74,.09,ne,.01) for a in (-.6,.6) for b in (0,.66)];caja(.1,1.14,.85,1.5,.05,.02,lu[0],0);caja(.1,1.55,.852,.02,.004,.0+.02,lu[0],0);esf(-.25,1.45,.86,.05,lu[1],(1,1,.5));esf(.45,1.6,.86,.05,lu[0],(1,1,.5))
    bpy.ops.mesh.primitive_torus_add(major_radius=.34,minor_radius=.018,location=(0,3.45,2.33),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(lu[1])
    bpy.ops.mesh.primitive_torus_add(major_radius=.52,minor_radius=.014,location=(0,3.44,2.33),rotation=(math.pi/2+.0,.0,0));o=bpy.context.object;o.scale=(1.,.24,1.);o.rotation_euler=(math.pi/2,.35,0);o.data.materials.append(lu[0])
    for x in (-1.9,1.9):caja(x,3.48,2.33,1.2,.03,.02,lu[3],0);caja(x,3.48,2.43,1.2,.03,.02,lu[0],0)
    for x in (-2.66,2.66):caja(x,.3,2.62,.03,.03,3.2,lu[1],0)
    luz(0,1.8,2.6,26,'#b06bff',1.6,'AREA');luz(-1.6,.8,2.4,12,'#35d8ff',.3);luz(1.6,.8,2.4,12,'#ff3fb0',.3);luz(0,.0,2.2,9,'#b9a0ff',.6);saca('int_d',5.,3.25,1.12)
def ropa():
    R.seed(23);escena(5,4,3);cuarto(5.4,3.6,2.75,pbr('pared','#c9bdb0',.85,ruido=2.),pbr('piso','#a58a6c',.35,ruido=6.),pbr('techo','#d8d2c6',.9));ne=pbr('negro','#1b1a1c',.35,.5);do=pbr('laton','#b8914a',.28,.9);bl=pbr('maniqui','#d9d2c6',.5)
    te=[pbr('t%d'%i,c,.9,ruido=9.) for i,c in enumerate(['#7d3b3a','#2f4a5a','#c9a24a','#50603f','#8a7f74','#33303a','#b98a86','#d6d0c2','#6a4a72'])]
    for s in (-1,1):
        x0=s*1.65;[cilindro((x0+a,3.1,0),(x0+a,3.1,1.62),.014,do,10) for a in (-.75,.75)];cilindro((x0-.8,3.1,1.62),(x0+.8,3.1,1.62),.014,do,10);caja(x0,3.0,2.02,1.7,.04,.4,pbr('repisa','#8a6a48',.5,ruido=5.),.006)
        for i in range(19):
            m=R.choice(te);x=x0-.68+i*.075;h=R.uniform(.72,1.05);caja(x,2.92+R.uniform(-.02,.02),1.52-h/2,.045,h,.40,m,.015,2,(0,R.uniform(-.04,.04),R.uniform(-.2,.2)))
        for i in range(5):caja(x0-.62+i*.31,3.05,2.09+.03,.24,.10+.05*(i%2),.28,te[(i*2+s)%9],.02)
    def maniqui(x,y,m,f):
        cilindro((x,y,0),(x,y,.02),.17,ne,28);cilindro((x,y,0),(x,y,.8),.012,do,8);esf(x,y,1.24,.17,m,(1.05,.66,1.45));esf(x,y,1.02,.16,m,(1.0,.68,1.0));cono(x,y,.72,.30,.15,.62,f);cilindro((x,y,1.44),(x,y,1.56),.045,bl,14);esf(x,y,1.66,.095,bl,(.85,.95,1.25))
        for s in (-1,1):cilindro((x+s*.17,y,1.37),(x+s*.25,y-.02,.92),.042,m,12)
    maniqui(-1.35,.75,te[0],te[5]);maniqui(-.65,1.05,te[7],te[1]);maniqui(1.5,.85,te[2],te[3])
    caja(0,3.42,1.2,.85,2.1,.05,do,.02);caja(0,3.40,1.2,.75,2.0,.03,pbr('espejo','#c8d4d8',.04,1.),0);caja(.35,1.7,.42,1.0,.84,.6,pbr('mesa','#efe8da',.4),.02);[caja(.05+i*.3,1.8,.88,.24,.07+.03*i,.3,te[i*3],.015) for i in range(3)]
    la=pbr('foco','#fff0d8',.5,0,9.)
    for i in range(6):x=-2.1+i*.84;cilindro((x,1.4,2.75),(x,1.4,2.60),.05,ne,16);cilindro((x,1.4,2.60),(x,1.4,2.59),.042,la,16);luz(x,1.4,2.5,20,'#ffe6c4',.1)
    luz(0,1.8,2.65,40,'#fff0dc',2.4,'AREA');saca('int_e',5.,3.25,1.12)
def sonido():
    R.seed(24);escena(5,4,3);cuarto(5.4,3.6,2.75,pbr('pared','#39424c',.8,ruido=3.),pbr('piso','#4a4440',.35,ruido=6.),pbr('techo','#2c3036',.9));ne=pbr('negro','#15161a',.35);ma=pbr('madera','#80603f',.5,ruido=5.);gr=pbr('gris','#8d949c',.35,.4)
    C=['#2f8fd0','#d0506a','#e0a040','#38b090','#7a62d0','#d8dce0'];sc=[pbr('p%d'%i,c,.4,0,1.6) for i,c in enumerate(C)]
    for k in range(2):
        for i in range(4):
            x=-1.62+i*1.08;z=1.42+k*.66;caja(x,3.45,z,.98,.58,.05,ne,.01);caja(x,3.43,z,.92,.52,.02,sc[(i*2+k*3)%6],0)
            for j in range(4):a=R.uniform(.12,.5);caja(x-.35+R.uniform(0,.5),3.42,z-.2+j*.1,a,.05,.01,sc[(i+k+j+1)%6],0)
    caja(0,3.0,.86,4.6,.05,.55,ma,.01);caja(0,3.05,.42,4.5,.82,.45,pbr('mueble','#2b3038',.6),.01)
    for i in range(7):
        x=-1.95+i*.65
        if i%3==0:caja(x,3.1,1.03,.34,.28,.3,ne,.015);cilindro((x,3.09,1.03),(x,3.07,1.03),.10,gr,24)
        elif i%3==1:caja(x,3.1,.91,.48,.06,.3,gr,.01);[caja(x-.18+j*.06,3.08,.945,.03,.01,.16,sc[j%6],0) for j in range(7)]
        else:esf(x,3.15,1.02,.10,sc[5],(1,.8,1.1));[esf(x+s*.11,3.13,1.0,.055,ne,(.6,1,1)) for s in (-1,1)]
    for s in (-1,1):
        x=s*1.55;caja(x,1.35,.45,1.3,.9,.7,ma,.01)
        for i in range(26):caja(x-.56+i*.045,1.45+R.uniform(0,.02),1.0,.03,.30,.3,pbr('d%d%d'%(s,i),R.choice(['#b8483f','#d9a441','#3f6b8a','#55703a','#8a4f7d','#d8d0c0','#2b2b33']),.6),.002,1,(0,0,R.uniform(-.06,.06)))
    def guitarra(x,z,c):
        m=pbr('g'+c[1:],c,.25);cilindro((x,3.44,z),(x,3.38,z),.17,m,28);cilindro((x,3.44,z+.22),(x,3.38,z+.22),.13,m,28);caja(x,3.38,z+.62,.05,.62,.03,ma,.005);caja(x,3.38,z+.98,.08,.14,.03,ma,.005);cilindro((x,3.375,z+.1),(x,3.37,z+.1),.05,ne,20)
    guitarra(-2.38,1.25,'#a83232');guitarra(2.38,1.25,'#c98b2e')
    la=pbr('tubo','#dfeeff',.5,0,8.);[ (caja(x,1.6,2.66,1.1,.04,.07,la,.005),luz(x,1.65,2.55,30,'#d5e8ff',.9,'AREA')) for x in (-1.5,0,1.5)];caja(0,3.48,2.55,4.9,.03,.02,sc[0],0);luz(0,.1,2.3,26,'#ffe2c0',.6);saca('int_f',5.,3.25,1.12)
def oficina(n,sem,pared,luzc,pot,modo):
    R.seed(sem);escena(3,3,3);cuarto(3.2,3.6,2.9,pbr('pared',pared,.9,ruido=2.),pbr('piso','#565a60',.8,ruido=6.),pbr('techo','#b9bbb8',.9));bl=pbr('blanco','#d8d8d2',.4);ne=pbr('negro','#17191d',.45);ma=pbr('madera','#8a6a48',.5,ruido=5.);la=pbr('panel',luzc,.5,0,6. if pot else .0);pa=[pbr('pc%d'%i,c,.4,0,1.5) for i,c in enumerate(['#8fc4ff','#bfe0d0','#dfe4ea'])]
    for x in (-.8,.8):
        for y in (.9,2.3):caja(x,y,2.87,.9,.02,.45,la,0);pot and luz(x,y+.2,2.8,pot,luzc,.7,'AREA')
    ve=[pbr('v%d'%i,c,.6) for i,c in enumerate(['#3f5a30','#55703a','#2f4a2c'])];mc=pbr('mac','#c9c4b8',.6)
    def puesto(x,y):
        caja(x,y,.73,1.25,.04,.65,ma if modo%2 else bl,.006);[caja(x+a,y+.3,.36,.04,.72,.55,ne,.004) for a in (-.58,.58)];caja(x+.05,y+.35,1.03,.56,.34,.03,ne,.006);caja(x+.05,y+.34,1.03,.52,.30,.01,R.choice(pa),0);caja(x+.05,y+.4,.80,.05,.14,.05,ne,0)
        caja(x,y-.45,.5,.44,.06,.42,ne,.02);caja(x,y-.5,.85,.42,.55,.05,ne,.03,3);cilindro((x,y-.25,.05),(x,y-.25,.48),.025,ne,8);caja(x-.42,y+.15,.79,.22,R.uniform(.05,.12),.28,mc,.003)
    if modo==0:puesto(-.72,1.9);puesto(.78,1.9);mata(1.35,2.9,0,2.3,ve,mc);caja(0,3.5,1.7,1.4,.8,.03,bl,.005)
    elif modo==1:
        caja(0,1.5,.73,2.1,.05,.95,ma,.02);[caja(a,1.9,.36,.08,.72,.3,ne,.01) for a in (-.8,.8)]
        for x in (-.7,0,.7):caja(x,2.5,.78,.44,.62,.05,ne,.03,3);caja(x,1.05,.78,.44,.62,.05,ne,.03,3)
        caja(0,3.5,1.75,1.5,.85,.04,ne,.01);caja(0,3.49,1.75,1.42,.77,.01,pa[0],0);mata(-1.35,2.9,0,2.1,ve,mc)
    elif modo==2:
        puesto(.3,2.0);caja(-1.2,3.0,1.1,.7,2.2,.45,ma,.01);co=[pbr('l%d'%i,c,.7) for i,c in enumerate(['#6e2f2a','#2f4650','#8a7440','#b3a78e'])]
        for k in range(5):caja(-1.2,2.94,.27+k*.43,.62,.36,.2,pbr('f','#1d140e',.9),0);libros(-1.2,2.9,.11+k*.43,.58,.3,co,.12)
        caja(.7,3.5,1.75,.9,.6,.03,pbr('cuadro','#b0683f',.8,ruido=2.),.005)
    else:puesto(-.3,2.1);mata(1.25,2.6,0,2.0,ve,mc);esf(-.95,2.2,1.0,.06,pbr('lp','#ffd9a0',.5,0,9.));luz(-.95,2.15,1.1,26,'#ffc98a',.1)
    saca(n,2.9,2.9,1.45,4.,512)
T={'cafe':cafe,'juegos':juegos,'ropa':ropa,'sonido':sonido,'of0':lambda:oficina('of_0',31,'#b9bcb8','#fff3df',16,0),'of1':lambda:oficina('of_1',32,'#8d979c','#eef4ff',15,1),'of2':lambda:oficina('of_2',33,'#a39a8c','#ffe6c0',15,2),'of3':lambda:oficina('of_3',34,'#59636c','#c8d8f0',0,3)}
if __name__=='__main__':
    for k in (sys.argv[1:] or T):T[k]()
