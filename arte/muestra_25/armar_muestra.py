#!/usr/bin/env python3
"""Crea muestra.html: el juego de fuente/ con la esquina de la nueva dirección visual. No cambia ningún archivo del juego.
   Uso, desde la raíz: python3 arte/muestra_25/armar_muestra.py [salida]"""
import os,sys,glob
A=os.path.dirname(os.path.abspath(__file__));B=os.path.join(A,'..','..');F=os.path.join(B,'fuente');lee=lambda p:open(p,encoding='utf8',newline='').read()
cod={os.path.basename(p):lee(p) for p in sorted(glob.glob(os.path.join(F,'codigo','*.js')))}
def cambia(n,a,b,v=1):
    assert cod[n].count(a)==v,(n,cod[n].count(a),a[:70]);cod[n]=cod[n].replace(a,b)
M='01_motor_y_materiales.js'
cambia(M,"uMar:{value:1}};","uMar:{value:1},mLp:{value:vec4s(6)},mLc:{value:vec3s(6)},mSol:{value:vec3s(1)[0]},mCs:{value:vec3s(1)[0]},mCi:{value:vec3s(1)[0]},mSm:{value:null},mSmM:{value:new THREE.Matrix4()}};")
i=cod[M].index('vec3 iluminar(vec3 b');j=cod[M].index('vec3 niebla(vec3 c');cod[M]=cod[M][:i]+lee(os.path.join(A,'luz2.glsl'))+cod[M][i:j]+'#endif\n'+cod[M][j:]
cambia(M,"defines:{...DEFS,FIJO:1,","defines:{...DEFS,LUZ2:1,FIJO:1,")
cambia('05_modelos_armas.js',"defines:{...DEFS}","defines:{...DEFS,LUZ2:1}",2)
# pintura de auto: esmalte con barniz, polvo abajo y color apagado
cambia(M,"  vec3 c;float nv=max(dot(N,v),0.);","  #ifdef AUTO\n  vec3 Ng=normalize(vN);if(dot(Ng,v)<0.)Ng=-Ng;float po=smoothstep(.62,.20,vO.y+(gd.z-.5)*.5)*.75+smoothstep(.45,.8,gd.z)*.12*max(Ng.y,0.);col=aLin(vC);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.66)*.62;col=mix(col,vec3(.10,.085,.068),po);ru=mix(.30,.85,po);me=0.;N=normalize(mix(Ng,N,.12+.5*po));\n  #endif\n  vec3 c;float nv=max(dot(N,v),0.);")
cambia(M,"  c+=em+uGolpe*vec3(1.,.5,.4);","  #ifdef AUTO\n  if(es!=5.)c+=max(entorno(reflect(-v,Ng),1.2,m)*1.3,mCs*.5)*(.045+.75*pow(1.-max(dot(Ng,v),0.),5.))*(1.-po);\n  #endif\n  c+=em+uGolpe*vec3(1.,.5,.4);")
cambia('14_autos.js',"matPintura=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1});","matPintura=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1});matPintura.defines.AUTO=1;")
s=lee(os.path.join(F,'pagina_inicio.html'))+''.join(lee(os.path.join(F,'datos',n+'.js')) for n in('texturas','p12','armas3'))+lee(os.path.join(A,'muestra_texturas.js'))
for n in cod:
    if n.startswith('19'):s+=lee(os.path.join(A,'muestra.js'))
    s+=cod[n]
s+=lee(os.path.join(F,'pagina_fin.html'));d=sys.argv[1] if len(sys.argv)>1 else os.path.join(B,'muestra.html');open(d,'w',encoding='utf8',newline='').write(s);print(d,round(len(s.encode())/1e6,2),'MB')
