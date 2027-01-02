// ===== P-12, E-6, S-30 y L-1, modeladas en Blender =====
// La anterior sigue completa en FUEGO_M.pistola y PARTES.pistola: conf.p12=false la devuelve al juego
const hayP12=typeof P12!=='undefined',usaP12=()=>hayP12&&conf.p12!==false;
const texP=texVacia(),texA=texVacia();function texVacia(){const f=(...c)=>{const t=new THREE.DataTexture(new Uint8Array(c),1,1);t.needsUpdate=true;return {value:t};};return {tC:f(96,108,122,255),tO:f(255,120,150,255),tN:f(128,128,255,255)};}
const matP12=new THREE.ShaderMaterial({uniforms:{...U,...texP},defines:{...DEFS,LUZ2:1},vertexShader:`attribute vec4 tangent;varying vec3 vP,vN,vT;varying float vS;varying vec2 vUv;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vT=mat3(modelMatrix)*tangent.xyz;vS=tangent.w;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:LUZ+`varying vec3 vP,vN,vT;varying float vS;varying vec2 vUv;uniform sampler2D tC,tO,tN;
void main(){vec3 v=cameraPosition-vP;float ds=length(v);v/=ds;int m=ranura(vP);float es=uW[m].x;
  vec3 G=normalize(vN),T=normalize(vT-G*dot(vT,G)),q=texture2D(tN,vUv).xyz*2.-1.;q.xy*=1.2;vec3 N=normalize(T*q.x+cross(G,T)*sign(vS)*q.y+G*q.z);float nv=dot(N,v);if(nv<0.){N=normalize(N-v*nv*1.02);nv=0.;}
  vec3 col=aLin(texture2D(tC,vUv).rgb),o=texture2D(tO,vUv).rgb,c;float ru=clamp(o.g,.1,1.),me=o.b,lz=smoothstep(.16,.28,col.b-col.r);
  // luz suave que acompaña al arma: mucha donde el universo es oscuro, casi nada donde ya hay claridad
  float am=dot(uCs[m]+uCi[m]+uSol[m]*.45,vec3(.3333)),lu=mix(LUA,LUB,smoothstep(.25,1.5,am))*mix(1.,.8,uOsc);vec3 ti=mix(vec3(1.),uCs[m]*3./(uCs[m].x+uCs[m].y+uCs[m].z+.001),.35);
  if(es==5.){float l=max(dot(N,uD),0.),k=step(.15,l)*.45+step(.6,l)*.35;c=col*(uCs[m]*1.05+uSol[m]*k*.8)*mix(.75,1.,o.r);c*=smoothstep(.08,.16,nv);}
  else{c=iluminar(col,N,vP,v,ru,me,o.r*(.55+.45*smoothstep(-1.,1.,N.y)),m)+(uCs[m]+uSol[m]*.12)*pow(1.-nv,4.)*.2*(1.-ru*.6)*o.r;
    vec3 L=normalize(v+vec3(0.,.85,0.)+cross(v,vec3(0.,1.,0.))*.5);float a2=ru*ru*ru*ru,nh=max(dot(N,normalize(L+v)),0.),d=nh*nh*(a2-1.)+1.,nl=max(dot(N,L),0.),sp=min(a2/(3.14*d*d),9.)*.25;c+=lu*mix(.35,1.,o.r)*nl*(col*(1.-me)+mix(vec3(.04),col,me)*(sp+.30*me))*ti;}
  c=mix(c,col*2.4,lz);c=tono(niebla(c,vP,v,ds,m));gl_FragColor=vec4(c,1.);}`.replace('LUA','.68').replace('LUB','.42')});
const matArm3=new THREE.ShaderMaterial({uniforms:{...U,...texA},defines:{...DEFS,LUZ2:1},side:THREE.DoubleSide,vertexShader:matP12.vertexShader,fragmentShader:matP12.fragmentShader.replace('vec3 G=normalize(vN),','vec3 G=normalize(vN)*(gl_FrontFacing?1.:-1.),')});
const geoP12={},hayArm3=typeof ARM3!=='undefined',NUEVAS=hayArm3?{ // cuerpo y piezas móviles, en el mismo sitio que las de siempre
  escopeta:{c:'esc',p:{corredera:['esc_c',0,.0225,-.30]}},metralleta:{c:'met',p:{cargador:['met_m',0,-.026,-.127],corredera:['met_c',0,.062,-.135]}},cohete:{c:'coh',p:{cargador:['coh_m',0,.094,-.70,.88]}}}:{};
if(hayP12){
  const oct=s=>{const x=atob(s),d=new Uint8Array(x.length);for(let i=0;i<x.length;i++)d[i]=x.charCodeAt(i);return d;};
  const abre=(K,tx,max)=>{
    for(const n in K.m){const o=K.m[n],g=new THREE.BufferGeometry(),A=(k,a,q,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,q,z));let p;if(o.e){const q=new Int16Array(oct(o.p).buffer);p=new Float32Array(q.length);for(let i=0;i<q.length;i++)p[i]=q[i]/32767*o.e;}else p=new Float32Array(oct(o.p).buffer);
      A('position',p,3);A('normal',new Int8Array(oct(o.n).buffer),4,true);A('tangent',new Int8Array(oct(o.t).buffer),4,true);A('uv',new Uint16Array(oct(o.u).buffer),2,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(oct(o.i).buffer),1));g.computeBoundingSphere();g.comun=true;geoP12[n]=g;}
    K.m=null;
    return (async()=>{for(const [k,s] of Object.entries(K.t))try{const op={premultiplyAlpha:'none',colorSpaceConversion:'none'};if(max&&k!=='tO')Object.assign(op,{resizeWidth:max,resizeHeight:max,resizeQuality:'medium'});const im=await createImageBitmap(new Blob([oct(s)],{type:'image/webp'}),op),t=new THREE.Texture(im);t.flipY=false;t.anisotropy=conf.graf===0?2:4;t.needsUpdate=true;tx[k].value.dispose();tx[k].value=t;}catch(e){console.warn('Textura de arma',e);}K.t=null;})();};
  abre(P12,texP);if(hayArm3)abre(ARM3,texA,conf.graf===0?1024:0);
}
// Cada pieza lleva el modelo completo y el ligero; solo se dibuja uno
function modeloNuevo(t){const D=NUEVAS[t],o=new THREE.Group();o.add(piezaP12(D.c,matArm3));o.userData.partes={};for(const k in D.p){const [n,x,y,z,e]=D.p[k],g=piezaP12(n,matArm3);g.position.set(x,y,z);if(e)g.scale.setScalar(e);o.add(g);o.userData.partes[k]=g;}o.userData.p12=[...o.children];return o;}
function piezaP12(n,mat=matP12){const g=new THREE.Group();for(const k of ['','_b']){const o=new THREE.Mesh(geoP12[n+k],mat);o.visible=!!k;g.add(o);}return g;}
const cargadorP12=()=>{const g=piezaP12('cargador');for(const o of g.children){o.rotation.x=.2;o.position.set(0,.058,-.036).applyAxisAngle(new V(1,0,0),.2);}return g;}; // centrado, para que gire y caiga como el de siempre
function modeloP12(){const o=new THREE.Group(),c=cargadorP12(),s=piezaP12('corredera');c.position.set(0,-.058,.036);c.rotation.x=-.2;o.add(piezaP12('armazon'),c,s);o.userData.partes={cargador:c,corredera:s};o.userData.p12=[...o.children];return o;}
function nivelP12(o,cerca){const p=o.userData.p12;if(!p||p[0].children[0].visible===cerca)return;for(const g of p){g.children[0].visible=cerca;g.children[1].visible=!cerca;}}
// Cargador suelto: en la mano, en la recarga o cayendo al piso
const cargaDe=t=>usaP12()&&(t==='pistola'||NUEVAS[t]?.p.cargador)?(g=>{g.children[0].visible=true;g.children[1].visible=false;return g;})(t==='pistola'?cargadorP12():piezaP12(NUEVAS[t].p.cargador[0],matArm3)):molde('carga_'+t,()=>fundir(CARGA[t]()));
// Cambia de una a otra en plena partida, sin tocar munición ni mecánicas
function cambiarPistola(){const L=['pistola',...Object.keys(NUEVAS)];for(const [o,t] of [...armas.filter(a=>L.includes(a.tipo)).map(a=>(a.cer=undefined,[a.obj,a.tipo])),...bots.filter(b=>b.arma==='pistola').map(b=>[b.armaV,'pistola']),...[...Rs,...Rlibres].flatMap(r=>r.manos.flatMap(h=>h.modelos.map((m,i)=>[m,TIPOS[i]]).filter(([m,t])=>m&&L.includes(t))))]){const n=modelo(t);o.clear();o.add(...n.children);o.userData=n.userData;}}
const grafito=fis(0x4a525f,.8,.42),madera=fis(0x7a4e2b,0,.62,0,{capa:8}),oro=fis(0xf0b43a,1,.2),oliva=fis(0x5c7a52,.3,.5),luzCian=fis(0x39d5ff,0,.3,1.6);
// Cilindro macizo a lo largo del cañón (eje z)
function cano(r1,r2,l,mat,x,y,z,n=14){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,n),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);return m;}

// ===== Armas de fuego: modelos con piezas que se mueven =====
const polimero=fis('#3a4150',.12,.62,0,{capa:18}),pavon=fis('#5a6474',.86,.36),laton=fis('#d8a03c',1,.24),negroM=fis('#1b1f28',.35,.6),cartuchoR=fis('#b92f38',.04,.5),nogal=fis('#6d4327',0,.5,0,{capa:8});
// Silueta de perfil con bisel; puntos [hacia adelante, arriba] en metros
function perfil(pts,ancho,mat,b=.004,x=0){
  const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,ancho-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:8});
  g.translate(0,0,-(ancho-2*b)/2);g.applyMatrix4(new THREE.Matrix4().makeBasis(new V(0,0,-1),new V(0,1,0),new V(1,0,0)));const m=new THREE.Mesh(g,mat);m.position.x=x;return m;}
const tuboA=(pts,r,mat,x=0,n=14)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(x,p[1],-p[0]))),n,r,6),mat);
// Pieza torneada alrededor del cañón; perfil [radio, hacia adelante]
const torno=(pts,mat,x,y,z,n=22)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);return m;};
function empunadura(g,mat=polimero,placa=negroM){
  g.add(perfil([[.010,.008],[-.030,.008],[-.047,-.004],[-.066,-.1],[-.063,-.117],[-.018,-.113],[-.012,-.098],[.001,-.04]],.029,mat,.005),perfil([[-.004,-.016],[-.036,-.014],[-.053,-.094],[-.026,-.096]],.034,placa,.003),
    tuboA([[.008,-.004],[.02,-.031],[.046,-.036],[.063,-.018],[.066,.008]],.0034,mat),perfil([[.026,.0],[.033,.0],[.029,-.014],[.036,-.027],[.031,-.028],[.023,-.013]],.007,acero,.0015));
}
function mango(g,mat){const c=pieza(.036,.12,.05,mat,0,-.05,.028);c.rotation.x=-.24;const b=pieza(.04,.016,.056,metal,0,-.11,.043);b.rotation.x=-.24;g.add(c,b,pieza(.01,.034,.012,grafito,0,-.012,-.022),pieza(.012,.008,.075,metal,0,-.04,-.025),pieza(.012,.05,.008,metal,0,-.018,-.06));}
const FUEGO_M={
  pistola(){const g=new THREE.Group();empunadura(g);
    g.add(perfil([[-.046,.03],[-.053,.016],[-.034,.002],[.0,-.002],[.052,.004],[.064,.013],[.156,.013],[.161,.030]],.0245,polimero,.004),cano(.0078,.0078,.03,acero,0,.0475,-.172,14),cano(.005,.005,.031,negroM,0,.0475,-.173,10),
      pieza(.019,.017,.05,negroM,0,.0015,-.122),cano(.0062,.0062,.004,luzCian,0,.0015,-.149,10),pieza(.028,.006,.012,acero,0,.018,-.002),pieza(.027,.005,.055,naranja,0,.0265,-.11));return g;},
  escopeta(){const g=new THREE.Group();empunadura(g,nogal,nogal);
    g.add(perfil([[-.064,.014],[-.066,.046],[-.046,.066],[.128,.066],[.142,.052],[.142,.008],[.066,.004],[.0,.004]],.040,pavon,.005),cano(.0135,.0125,.52,metal,0,.051,-.39,18),pieza(.007,.006,.47,negroM,0,.0675,-.37),cano(.0052,.0052,.007,naranja,0,.074,-.625,10),torno([[.0126,0],[.017,.004],[.017,.03],[.0095,.032],[.0095,0]],acero,0,.051,-.622),
      cano(.0115,.0115,.44,grafito,0,.0225,-.35,16),torno([[0,.018],[.010,.014],[.0135,.004],[.0135,-.02],[.0115,-.02]],acero,0,.0225,-.565),pieza(.03,.012,.018,pavon,0,.038,-.54),
      perfil([[-.052,.052],[-.060,.018],[-.092,-.006],[-.25,-.058],[-.288,-.062],[-.292,.040],[-.22,.046],[-.12,.048]],.036,nogal,.009),pieza(.037,.112,.02,negroM,0,-.012,.302),pieza(.02,.006,.058,negroM,0,.0,-.075),pieza(.014,.018,.05,negroM,.0145,.047,-.045));
    for(let i=0;i<4;i++){const c=new THREE.Group();c.add(new THREE.Mesh(new THREE.CylinderGeometry(.0082,.0082,.044,12),cartuchoR));const b=new THREE.Mesh(new THREE.CylinderGeometry(.0088,.0088,.012,12),laton);b.position.y=-.021;c.add(b);c.position.set(-.029,.036,.03-i*.021);g.add(c);}
    g.add(pieza(.008,.016,.09,negroM,-.024,.034,-.002));return g;},
  metralleta(){const g=new THREE.Group();empunadura(g);
    g.add(perfil([[-.074,.026],[-.076,.066],[-.056,.083],[.156,.083],[.2,.074],[.2,.022],[.148,.012],[.07,.006],[.0,.002],[-.046,.004]],.042,pavon,.005),perfil([[.2,.074],[.2,.024],[.318,.027],[.34,.036],[.34,.062],[.322,.073]],.046,polimero,.006),cano(.0105,.0105,.12,acero,0,.048,-.39,14),torno([[.0105,0],[.018,.004],[.018,.052],[.0095,.056],[.0095,0]],negroM,0,.048,-.41),
      pieza(.034,.046,.062,pavon,0,-.004,-.127),pieza(.016,.009,.24,negroM,0,.0885,-.06),pieza(.006,.006,.20,metal,-.014,.058,.155),pieza(.006,.006,.20,metal,.014,.058,.155),pieza(.03,.108,.02,polimero,0,.026,.258),pieza(.045,.006,.16,naranja,0,.0185,-.1),
      perfil([[-.01,.093],[-.01,.118],[.0,.126],[.05,.126],[.056,.118],[.056,.093]],.004,negroM,.001,-.016),perfil([[-.01,.093],[-.01,.118],[.0,.126],[.05,.126],[.056,.118],[.056,.093]],.004,negroM,.001,.016),pieza(.034,.006,.06,negroM,0,.128,-.023),pieza(.034,.008,.064,negroM,0,.0945,-.023));
    for(let i=0;i<5;i++)for(const l of [-1,1])g.add(pieza(.004,.026,.010,negroM,l*.0232,.050,-.222-i*.022));
    for(let i=0;i<4;i++)g.add(torno([[.0172,0],[.0186,.001],[.0186,.004],[.0172,.005]],metal,0,.048,-.418-i*.011));return g;},
  cohete(){const g=new THREE.Group();empunadura(g);
    g.add(torno([[.044,-.36],[.0505,-.36],[.0505,.36],[.044,.36],[.044,-.36]],oliva,0,.094,-.33,26),torno([[.044,0],[.055,.004],[.055,.055],[.050,.066],[.044,.066]],metal,0,.094,-.66,26),torno([[.0440,.02],[.0515,.0],[.0555,-.02],[.0515,-.021],[.0445,-.0]],metal,0,.094,.03,26),torno([[.0500,0],[.0526,.002],[.0526,.03],[.0500,.032]],naranja,0,.094,-.51,26),torno([[.0500,0],[.0526,.002],[.0526,.018],[.0500,.02]],naranja,0,.094,-.08,26),
      perfil([[-.03,.004],[-.034,.05],[.05,.05],[.044,.004]],.026,pavon,.004),perfil([[.236,.052],[.284,.052],[.278,-.05],[.268,-.064],[.246,-.064],[.238,-.05]],.032,polimero,.007),pieza(.036,.018,.13,negroM,0,.047,.035),
      pieza(.024,.044,.09,pavon,-.066,.132,-.2),torno([[0,.0],[.0145,.0],[.017,.006],[.017,.02],[.0145,.022]],negroM,-.066,.134,-.262),cano(.0135,.0135,.003,luzCian,-.066,.134,-.2755,14),pieza(.02,.012,.03,pavon,-.05,.122,-.2),pieza(.006,.026,.006,negroM,0,.156,-.54));
    for(let i=0;i<3;i++)g.add(pieza(.004,.042,.014,naranja,-.0497,.094,-.37+i*.028));return g;}
};
const cargaPistola=()=>{const g=new THREE.Group();g.add(pieza(.0195,.1,.03,metal,0,0,0),pieza(.026,.011,.042,polimero,0,-.054,.001),pieza(.012,.008,.022,laton,0,.052,0));for(let i=0;i<4;i++)g.add(pieza(.0204,.0035,.012,negroM,0,-.03+i*.018,.002));return g;};
const cargaMetra=()=>{const g=new THREE.Group();g.add(perfil([[-.025,.03],[.025,.03],[.028,-.05],[.043,-.132],[.036,-.142],[-.006,-.146],[-.012,-.138],[-.024,-.056]],.024,naranja,.004),perfil([[.043,-.134],[.036,-.146],[-.010,-.15],[-.014,-.138]],.031,polimero,.004),pieza(.013,.010,.034,laton,0,.035,0));for(let i=0;i<3;i++)g.add(pieza(.0265,.004,.034,negroM,0,-.02-i*.032,-.004-i*.005));return g;};
let geoMisil=null;
// El cohete en vuelo: el mismo que cargas en el tubo, con aletas abiertas
const misil=()=>{if(!geoMisil){const g=new THREE.Group(),c=cargaCohete();g.add(c);for(let i=0;i<4;i++){const a=i*Math.PI/2,f=new THREE.Shape();f.moveTo(0,0);f.lineTo(.075,-.045);f.lineTo(.075,-.11);f.lineTo(0,-.085);const o=new THREE.Mesh(new THREE.ExtrudeGeometry(f,{depth:.006,bevelEnabled:false}).translate(.036,-.115,-.003).rotateY(a),metal);g.add(o);}const t=new THREE.Mesh(new THREE.CylinderGeometry(.026,.034,.03,14).translate(0,-.21,0),fis('#ffb04a',0,.4,1.6));g.add(t);fundir(g);geoMisil=g.children[0].geometry;}const o=new THREE.Mesh(geoMisil,matFisV);o.scale.setScalar(1.55);return o;};
const cargaCohete=()=>{const g=new THREE.Group();g.add(torno([[0,.155],[.008,.150],[.03,.10],[.044,.05],[.0465,.02],[.0465,0]],fis('#c8332f',.25,.36),0,0,0,22),torno([[.0465,0],[.049,-.004],[.049,-.03],[.0465,-.034]],laton,0,0,0,22),torno([[.0465,-.03],[.044,-.18],[.03,-.2],[0,-.2]],oliva,0,0,0,22),torno([[.0475,.012],[.0485,.013],[.0485,.022],[.0475,.023]],negroM,0,0,0,22));return g;};
const cargaCartuchos=()=>{const g=new THREE.Group();for(let i=0;i<2;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.05,14),cartuchoR),b=new THREE.Mesh(new THREE.CylinderGeometry(.0103,.0103,.014,14),laton);c.position.set(i?.013:-.013,0,-.02);b.position.set(i?.013:-.013,-.024,-.02);g.add(c,b);}return g;};
const en=(g,x,y,z,rx=0)=>{g.position.set(x,y,z);g.rotation.x=rx;return g;};
const PARTES={
  pistola:{cargador:()=>en(cargaPistola(),0,-.058,.036,-.2),corredera(){const g=new THREE.Group();g.add(perfil([[-.052,.031],[-.053,.056],[-.045,.065],[.158,.065],[.168,.058],[.168,.031]],.0265,pavon,.004),pieza(.012,.009,.036,laton,.009,.0605,-.028),pieza(.004,.008,.008,luzCian,0,.0685,-.152),pieza(.006,.009,.007,negroM,-.0075,.069,.040),pieza(.006,.009,.007,negroM,.0075,.069,.040));for(let i=0;i<6;i++)g.add(pieza(.0278,.022,.0032,negroM,0,.047,.044-i*.0072));return g;}},
  metralleta:{cargador:()=>en(cargaMetra(),0,-.026,-.127,0),corredera(){const g=new THREE.Group();g.add(pieza(.022,.011,.013,acero,.032,0,0),pieza(.012,.016,.018,negroM,.044,0,0),pieza(.003,.012,.05,negroM,.0215,0,-.02));return en(g,0,.062,-.135);}},
  escopeta:{corredera(){const g=new THREE.Group();g.add(torno([[.0125,-.08],[.0235,-.076],[.0265,-.05],[.0255,0],[.0265,.05],[.0235,.076],[.0125,.08]],nogal,0,0,0,18));for(let i=0;i<7;i++)g.add(torno([[.0252,-.0035],[.0276,-.002],[.0276,.002],[.0252,.0035]],negroM,0,0,.045-i*.015,18));return en(g,0,.0225,-.30);}},
  cohete:{cargador(){const g=cargaCohete();g.scale.setScalar(.88);return en(g,0,.094,-.70);}}
};
const CARGA={pistola:cargaPistola,metralleta:cargaMetra,escopeta:cargaCartuchos,cohete:cargaCohete};
