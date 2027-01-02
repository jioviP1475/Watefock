// Balas por cargador, reserva, tiempos y piezas de cada arma
const FUEGO={
  pistola:{n:'balas de pistola',cap:12,max:48,da:12,trae:12,rap:1.15,pozo:new V(0,-.13,.05),saca:new V(0,-.98,.2),jala:new V(0,.055,.035),rec:.044,des:.012,des2:.003,pat:1,pat2:.42,c:'#ffd27a'},
  escopeta:{n:'cartuchos',cap:6,max:24,da:6,trae:6,rap:.46,pozo:new V(0,-.03,-.075),saca:new V(0,-1,0),jala:null,rec:.085,des:.085,des2:.052,pat:1.55,pat2:.6,c:'#ff7a66'},
  metralleta:{n:'balas de metralleta',cap:30,max:120,da:30,trae:30,rap:1.45,pozo:new V(0,-.06,-.127),saca:new V(0,-1,.05),jala:new V(.04,.062,-.12),rec:.08,des:.044,des2:.015,pat:1.7,pat2:.45,c:'#ffb04a'},
  cohete:{n:'cohetes',cap:1,max:4,da:1,trae:1,rap:2.4,pozo:new V(0,.094,-.79),saca:new V(0,0,-1),jala:null,rec:0,des:.05,des2:.004,pat:1.5,pat2:.6,c:'#ff5a4a'}
};
// Por dónde va la segunda mano: una línea sobre el arma. par: envuelve la misma empuñadura
const AGARRA={
  pistola:{b:new V(0,-.045,-.004),d:new V(0,0,-1),min:0,max:.01,par:true,r:.15,giro:[.15,.45,1.0],des:[-.034,-.014,.012]},
  escopeta:{b:new V(0,.0225,-.30),d:new V(0,0,-1),min:-.06,max:.10,r:.15,giro:[-.25,1.25,1.35],des:[0,-.028,.0]},
  metralleta:{b:new V(0,.03,-.26),d:new V(0,0,-1),min:-.06,max:.075,r:.14,giro:[-.25,1.25,1.35],des:[0,-.032,.0]},
  cohete:{b:new V(0,-.005,-.262),d:new V(0,0,-1),min:0,max:.02,r:.17,giro:[0,0,0],des:[0,-.01,.0]},
  espada:{b:new V(0,0,0),d:ejeHoja.clone(),min:-.13,max:-.07,r:.16,filo:1,giro:[0,0,0],des:[0,0,0]},
  martillo:{b:new V(0,0,0),d:ejeHoja.clone(),min:-.12,max:.62,r:.17,filo:1,giro:[0,0,0],des:[0,0,0]}
};
const reserva={pistola:0,escopeta:0,metralleta:0,cohete:0},caidas=[];
const llenar=a=>{const F=FUEGO[a.tipo];if(!F)return;a.n=F.cap;a.mag=true;a.abierta=false;a.re=null;a.fina=false;a.trae=F.trae;a.pc=a.pm=0;a.seg=null;a.bom=0;a.vista=null;};
function armar(tipo){
  if(NUEVO[tipo])return armarNuevo(tipo);if(FUEGO_M[tipo])return FUEGO_M[tipo]();
  const g=new THREE.Group();
  if(tipo==='espada'){
    const e=new THREE.Group();e.rotation.x=1.05;
    const hoja=new THREE.Shape();hoja.moveTo(-.027,0);hoja.lineTo(-.023,.7);hoja.lineTo(0,.82);hoja.lineTo(.023,.7);hoja.lineTo(.027,0);
    const h=new THREE.Mesh(new THREE.ExtrudeGeometry(hoja,{depth:.004,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1}),acero);h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0,1,0),new V(0,0,-1),new V(-1,0,0)));h.position.set(.002,0,-.1);
    e.add(h,pieza(.018,.012,.6,luzCian,0,0,-.42),pieza(.03,.19,.03,oro,0,0,-.09),cano(.022,.022,.03,oro,0,.1,-.09),cano(.022,.022,.03,oro,0,-.1,-.09),cano(.017,.015,.15,madera,0,0,0));
    for(let i=0;i<4;i++)e.add(cano(.02,.02,.01,metal,0,0,-.055+i*.035));
    e.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.027),oro));e.children[e.children.length-1].position.z=.09;g.add(e);
  }else if(tipo==='martillo'){
    const e=new THREE.Group();e.rotation.x=1.05;
    e.add(cano(.018,.02,.82,madera,0,0,-.36),pieza(.13,.28,.15,grafito,0,0,-.84),pieza(.15,.05,.17,acero,0,.16,-.84),pieza(.15,.05,.17,acero,0,-.16,-.84),pieza(.155,.025,.175,oro,0,.115,-.84),pieza(.155,.025,.175,oro,0,-.115,-.84),cano(.034,.034,.05,oro,0,0,-.74),cano(.03,.024,.04,oro,0,0,.07),pieza(.136,.1,.05,luzCian,0,0,-.84),pieza(.05,.1,.156,luzCian,0,0,-.84));
    for(let i=0;i<6;i++)e.add(cano(.0225,.0225,.014,metal,0,0,-.08+i*.026));g.add(e);
  }else if(tipo==='baston'){
    const e=new THREE.Group();e.rotation.x=.55;
    e.add(cano(.016,.02,1.25,madera,0,0,-.24),cano(.024,.012,.07,oro,0,0,.41),cano(.027,.02,.08,oro,0,0,-.84));
    for(const z of [-.12,.1,-.55])e.add(cano(.023,.023,.018,oro,0,0,z));
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,c=new THREE.CatmullRomCurve3([new V(0,0,-.84),new V(Math.cos(a)*.075,Math.sin(a)*.075,-.92),new V(Math.cos(a)*.07,Math.sin(a)*.07,-1.02),new V(Math.cos(a)*.02,Math.sin(a)*.02,-1.09)]);e.add(new THREE.Mesh(new THREE.TubeGeometry(c,8,.009,6),oro));}
    g.add(e);
  }else if(tipo==='alas'){
    g.add(alita(-1),alita(1),new THREE.Mesh(new THREE.IcosahedronGeometry(.035),oro));
  }else{
    const red=new THREE.Group(),P=(i,k)=>new V(Math.cos(i*Math.PI/4)*k,Math.sin(i*Math.PI/4)*k,0),blanco=basico('#a9c6da');
    const hilo=(a,b)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.0017,.0017,a.distanceTo(b),3,1,true),blanco);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize());red.add(m);};
    for(let i=0;i<8;i++){hilo(P(i,0),P(i,.205));for(const k of [.07,.12,.165,.205]){const m=P(i+.5,k*.84);hilo(P(i,k),m);hilo(m,P(i+1,k));}}red.position.z=-.03;
    const h=crearMano(0xe8333f);h.g.rotation.set(Math.PI/2,0,Math.PI/2);h.g.scale.setScalar(1.45);g.add(red,h.g);
  }
  return g;
}
function enMano(o,pos,q,lado,espada){
  o.quaternion.copy(q);
  o.position.set(-lado*.022,espada?0:.04,espada?-.028:-.045).applyQuaternion(q).add(pos);
}
// ---------- Peso de las armas: solo aspecto ----------
// Correa y flexión van en el sombreador de la misma malla: no añaden llamadas de dibujo. El cañón, la mira y la zona de golpe salen de a.obj, que aquí no se toca.
// de, a: dónde nace y dónde acaba la correa (sin «a», el extremo queda suelto). cae: cuánto cuelga. lado: cuánto se abre hacia fuera. flex: metros que puede doblarse la punta
const PESO={
  metralleta:{de:new V(0,.022,-.33),a:new V(0,.010,.262),cae:.30,lado:.085},escopeta:{de:new V(0,.012,-.52),a:new V(0,-.050,.285),cae:.30,lado:.085},cohete:{de:new V(0,.040,-.50),a:new V(0,.040,.24),cae:.34,lado:.10},
  martillo:{de:ejeHoja.clone().multiplyScalar(-.088),cae:.17,flex:.035,r:.0060,largo:.84},espada:{de:ejeHoja.clone().multiplyScalar(-.108),cae:.14,flex:.014,r:.0022,largo:.92},camara:{de:new V(0,-.147,.008),cae:.15}
};
const GPESO=`attribute vec2 aCor;uniform vec3 uC[3],uDob,uEje;
void peso(inout vec3 p,inout vec3 n){if(aCor.x<0.){float k=clamp(dot(p,uEje),0.,1.);p+=uDob*k*k;return;}
  float u=aCor.x;vec3 t=normalize(mix(uC[1]-uC[0],uC[2]-uC[1],u)+vec3(0.,0.,1e-5)),s=vec3(1.,0.,0.)-t*t.x;s=normalize(length(s)<.05?vec3(0.,0.,1.)-t*t.z:s);p=mix(mix(uC[0],uC[1],u),mix(uC[1],uC[2],u),u)+s*aCor.y;n=normalize(cross(s,t))*(n.z<0.?-1.:1.);}
`;
const geosPeso=new Map();
function geoPeso(g0,blender){
  let g=geosPeso.get(g0);if(g)return g;g=new THREE.BufferGeometry();const n0=g0.attributes.position.count,N=12,V2=[],I=[];
  for(const c of [1,-1])for(let i=0;i<=N;i++)for(const l of [-1,1])V2.push([i/N,l*.0075*(i===N||i===N-1?1.25:1),c]);
  for(let c=0;c<2;c++)for(let i=0;i<N;i++){const a=n0+c*(N+1)*2+i*2;I.push(...(c?[a,a+2,a+1,a+1,a+2,a+3]:[a,a+1,a+2,a+1,a+3,a+2]));}
  const n=n0+V2.length;for(const k in g0.attributes){const A=g0.attributes[k],z=A.itemSize,T=new A.array.constructor(n*z);T.set(A.array);const nor=A.normalized?127:1;
    V2.forEach(([,,c],i)=>{const j=(n0+i)*z;if(k==='normal')T[j+2]=c*nor;else if(k==='tangent'){T[j]=nor;T[j+3]=nor;}else if(k==='uv'){T[j]=.6875*65535;T[j+1]=.15625*65535;}else if(k==='color'){T[j]=.016;T[j+1]=.014;T[j+2]=.017;}else if(k==='aFis'){T[j]=180;T[j+1]=.85;T[j+2]=0;}});g.setAttribute(k,new THREE.BufferAttribute(T,z,A.normalized));}
  const C=new Float32Array(n*2).fill(-1);V2.forEach(([u,l],i)=>{C[(n0+i)*2]=u;C[(n0+i)*2+1]=l;});g.setAttribute('aCor',new THREE.BufferAttribute(C,2));
  const b=g0.index?[...g0.index.array]:Array.from({length:n0},(_,i)=>i);g.setIndex([...b,...I]);g0.boundingSphere||g0.computeBoundingSphere();g.boundingSphere=g0.boundingSphere.clone();g.boundingSphere.radius+=.25;g.comun=true;geosPeso.set(g0,g);return g;
}
function ponerPeso(o,tipo){ // o: el modelo. Devuelve los valores que mueven la correa y la punta
  const D=PESO[tipo],h=o.children.find(c=>c.isMesh)||o.children[0];if(!D||!h)return null;const ma=h.isMesh?[h]:h.children,U={uC:{value:[D.de.clone(),new V(),new V()]},uDob:{value:new V()},uEje:{value:D.flex?ejeHoja.clone().divideScalar(D.largo):new V()}},bl=!h.isMesh,m0=ma[0].material,m=new THREE.ShaderMaterial({uniforms:{...m0.uniforms,...U},defines:m0.defines,side:m0.side,vertexColors:m0.vertexColors,fragmentShader:m0.fragmentShader,
    vertexShader:GPESO+(bl?m0.vertexShader.replace('vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;','vec3 p0=position,n0=normal;peso(p0,n0);vec4 w=modelMatrix*vec4(p0,1.);vP=w.xyz;vN=mat3(modelMatrix)*n0;'):m0.vertexShader.replace('void main(){vec4 p=vec4(position,1.);vec3 n=normal;','void main(){vec3 p0=position,n0=normal;peso(p0,n0);vec4 p=vec4(p0,1.);vec3 n=n0;'))});
  m.color=m0.color;m.fis=m0.fis;for(const k of ma){k.geometry=geoPeso(k.geometry,bl);k.material=m;}
  const P={D,C:U.uC.value,dob:U.uDob.value,o,lado:1,quieta:false};reposarPeso(P);return P;
}
// Como cuelga sin moverse: derecho hacia abajo
function reposarPeso(P){const {D,C}=P;P.cor=null;C[0].copy(D.de);if(D.a){C[2].copy(D.a);C[1].copy(D.de).add(D.a).multiplyScalar(.5);C[1].y-=D.cae;C[1].x+=D.lado*P.lado;}else{C[1].copy(D.de).setY(D.de.y-D.cae*.5);C[2].copy(D.de).setY(D.de.y-D.cae);}P.dob.set(0,0,0);P.quieta=true;}
const _pG=new V(),_pA=new V(),_pQ=new THREE.Quaternion(),_pW=new V();
function pasoPeso(P,dt,lado){
  if(dt<=0)return;const {D,C,o}=P,p=o.position;_pQ.copy(o.quaternion).invert();P.lado=lado;
  if(!P.cor||P.ant.distanceToSquared(p)>4){P.cor=new MuelleV(C[D.a?1:2],2.7,.42);P.dm=new MuelleV(new V(),7,.35);P.ant=p.clone();P.v=new V();P.vl=new V();P.pu=new V();}
  // aceleración aparente: lo que la mano le quita o le da al arma, medida en la punta
  const eje=D.flex?_pW.copy(ejeHoja).multiplyScalar(D.largo):_pW.set(0,0,0);eje.applyQuaternion(o.quaternion).add(p);if(P.quieta){P.pu.copy(eje);P.quieta=false;}_pA.copy(eje).sub(P.pu).divideScalar(dt).clampLength(0,40);P.pu.copy(eje);P.ant.copy(p);
  P.v.lerp(_pA,1-Math.exp(-40*dt));P.vl.lerp(P.v,1-Math.exp(-9*dt));_pA.copy(P.v).sub(P.vl).applyQuaternion(_pQ); // en ejes del arma
  if(D.flex){_pG.copy(_pA).multiplyScalar(-D.r);_pG.addScaledVector(ejeHoja,-_pG.dot(ejeHoja)).clampLength(0,D.flex);P.dob.copy(P.dm.paso(_pG,dt)).clampLength(0,D.flex*1.3);}
  _pG.set(0,-1,0).applyQuaternion(_pQ).multiplyScalar(D.cae).addScaledVector(_pA,-.020).clampLength(0,D.cae*1.08);
  if(D.a){_pW.copy(D.de).add(D.a).multiplyScalar(.5).add(_pG);_pW.x+=D.lado*lado;C[1].copy(P.cor.paso(_pW,dt));}
  else{_pW.copy(D.de).add(_pG);C[2].copy(P.cor.paso(_pW,dt)).sub(D.de).clampLength(0,D.cae*1.08).add(D.de);_pG.set(0,-1,0).applyQuaternion(_pQ);C[1].copy(D.de).add(C[2]).multiplyScalar(.5).addScaledVector(_pG,D.cae*.18);}
}
const P3=(t,p)=>[t,p.x,p.y,p.z];
function crearArma(tipo,x,y,z){
  const obj=modelo(tipo),a={obj,tipo,espada:tipo==='espada'||tipo==='martillo',vel:new V(),dueno:null,funda:0,casa:new V(x,y,z),patada:0,espera:0,punta:new V()};a.peso=ponerPeso(obj,tipo);scene.add(obj);llenar(a);
  if(tipo==='baston'){ // gema del elemento y medidor de maná en la vara
    const e=new THREE.Group();e.rotation.x=.55;a.gema=new THREE.Mesh(new THREE.OctahedronGeometry(.045),basico('#ff6a1a'));a.gema.position.z=-.98;
    a.barra=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.36,10).translate(0,.18,0),basico('#39d5ff'));a.barra.rotation.x=-Math.PI/2;a.barra.position.z=-.15;e.add(a.gema,a.barra);obj.add(e);
  }
  return a;
}
// ===== Siete objetos especiales: modelos =====
const NUEVO={
  camara:{n:'Cámara Copiona',c:'#7dffe0',usos:2,cd:4,g:'utilidad',d:'Gatillo: foto. De cerca, un edificio da su pared; de lejos, el edificio entero. Gatillo otra vez: la copia sale en su tamaño real, también en el aire. Palanca: acercar o alejar. Agarre con la otra mano: girarla.'},
  tabla:{n:'Tabla Estelar',c:'#39d5ff',usos:2,cd:15,g:'movilidad',d:'Gatillo: te subes 12 segundos. Palanca izquierda: te mueves. Gatillo sostenido: vuelas a donde apuntas. Palanca derecha: altura. Sube paredes sola. Agarre: bajarte.'},
  tambor:{n:'Tambor Vital',c:'#8dffb0',usos:12,cd:.12,g:'curación',d:'Tócalo con la otra mano cuando el aro se cierra. A ritmo cura más, a ti y a tu equipo; cada 4 golpes seguidos empuja a los enemigos.'},
  iman:{n:'Imán Caótico',c:'#ff5a7a',usos:3,cd:8,g:'ataque especial',d:'Marca dos cosas con el gatillo: enemigos, autos o paredes. Se atraen y chocan entre sí.'},
  dado:{n:'Dado del Destino',c:'#ffe14f',usos:2,cd:12,g:'sorpresa',d:'Lánzalo. Según la cara: pianos, todo recargado, festín de frutas, suelo saltarín, cambio de lugar o premio. Afecta a todos.'},
  capa:{n:'Capa de Sombra',c:'#8f7bff',usos:2,cd:20,g:'defensa',d:'Gatillo: invisible 6 segundos. Al atacar te descubres, pero ese primer golpe pega la mitad más.'},
  resortera:{n:'Resortera de Goma',c:'#ff9ae8',usos:8,cd:.8,g:'control de área',d:'Sujeta la goma con la otra mano, estira y suelta. Deja charcos elásticos que hacen rebotar a cualquiera; si le das a alguien, sale botando.'}
};
// ===================================================================
//  LÍMITES · todo se gasta, menos los guantes de telaraña, que no aparecen en ninguna tabla
//  a.cargas dice lo que le queda a cada objeto: usos, golpes, maná o segundos de aleteo. Viaja con él al soltarlo, pasarlo o guardarlo
//  La espera es de la persona y por tipo: llevar dos imanes no la salta
// ===================================================================
const LIM={espada:{max:21,n:'Espada',u:'golpes'},martillo:{max:15,n:'Martillo',u:'golpes'},baston:{max:300,n:'Bastón',u:'maná'},alas:{max:50,carga:10,n:'Alas',u:'fuerza'}}; // alas: 10 s y cuatro recargas de 10
const maxUsos=t=>NUEVO[t]?.usos??LIM[t]?.max,nomUso=t=>NUEVO[t]?.n||LIM[t]?.n,usosDe=a=>a.cargas??(a.cargas=maxUsos(a.tipo));
const enfria={},falta=t=>Math.max(0,(enfria[t]||0)-relojJuego),esperar=(t,s)=>{enfria[t]=Math.max(enfria[t]||0,relojJuego+s);},VUELVE=10;
// Gasta n. Al llegar a cero se deshace; en el Sandbox vuelve sola a los 10 s
function desgastar(a,n=1){
  const antes=usosDe(a),L=LIM[a.tipo],q=nomUso(a.tipo);a.cargas=Math.max(0,antes-n);const cruza=v=>antes>v&&a.cargas<=v,tiembla=(f,t)=>a.dueno?pulso(a.dueno,f,t):alas===a&&manos.forEach(m=>pulso(m,f,t));if(antes<=0)return;
  if(a.cargas>.001){ // pocos avisos, y el último se siente en la mano
    if(L?.u==='golpes'&&(cruza(5)||cruza(1)))avisar(q+': '+(a.cargas===1?'queda 1 golpe':'quedan '+a.cargas+' golpes'));else if(a.tipo==='baston'&&cruza(60))avisar(q+': queda poco maná');else if(a.tipo==='alas'&&cruza(10))avisar('Alas: última carga');else if(!NUEVO[a.tipo]||a.cargas!==1)return;
    if(a.cargas<=1||!L||L.u!=='golpes'){tiembla(.5,90);son('toque',null,.7);}return;}
  a.cargas=0;const s=q+': sin '+(L?.u||'usos');if(sandbox){a.vuelveT=VUELVE;avisar(s+'. Vuelve en '+VUELVE+' s');}else{a.agota=.6;avisar(s);}
  son('error',null,.6);tiembla(.6,140);
}
const sinUso=a=>a.cargas!=null&&a.cargas<=0;
// Gatillo con la herramienta en espera: un clic seco y cuánto falta
function enEspera(m,a){
  if(!NUEVO[a.tipo]||a.tipo==='tambor'||a.tipo==='capa'&&capa.t>0||a.tipo==='tabla'&&tabla.t>0||a.rueda)return false;
  const t=sinUso(a)?Math.max(.1,a.vuelveT||0):falta(a.tipo);if(t<=1&&!sinUso(a))return false;son('seco');pulso(m,.22,22);avisar(NUEVO[a.tipo].n+': lista en '+Math.ceil(t)+' s');return true;
}
function pasoLimites(dt){
  for(const a of armas){if(a.ajeno!=null||maxUsos(a.tipo)===undefined)continue;
    if(a.vuelveT>0&&(a.vuelveT-=dt)<=0){a.vuelveT=0;a.cargas=maxUsos(a.tipo);a.vu=undefined;if(a.dueno||a.funda||alas===a){avisar(nomUso(a.tipo)+': de nuevo lleno');son('habilidad_toma',null,.5);marcador();}}
    if(LIM[a.tipo]&&a.agota>0&&!a.dueno?.orbe&&!(alas===a&&enSuelo<=0)&&(a.agota-=dt)<=0){agotar(a);continue;}
    if(a.dueno&&NUEVO[a.tipo])a.espera=Math.max(a.espera,falta(a.tipo),sinUso(a)?.2:0);}
  // en el Sandbox también vuelven las balas
  if(sandbox&&!probar.balas)for(const m of manos){const a=m.arma,F=a&&FUEGO[a.tipo];if(!F)continue;if(a.n>0||reserva[a.tipo]>0||a.re||m.lleva){a.sinB=0;continue;}a.sinB=(a.sinB||0)+dt;if(a.sinB>=VUELVE){a.sinB=0;devuelve(a.tipo,F.cap*2);a.vista=null;avisar('Balas de nuevo: recarga');son('municion',null,.6);}}
}
function armarNuevo(tipo){
  const g=new THREE.Group(),P=(geo,m,x,y,z,s=[1,1,1],r=[0,0,0],q=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...r);q.add(o);return o;},e=new THREE.SphereGeometry(1,18,14),osc=fis(0x1a2036,.4,.4),br=NUEVO[tipo].c,luzN=fis(br,0,.3,1.5),cl=fis(0xe9edf6,.1,.42);
  if(tipo==='camara'){
    P(new THREE.BoxGeometry(.19,.125,.075),cl,0,.03,-.02);P(new THREE.BoxGeometry(.194,.04,.079),fis(0x2fb7a0,.2,.4),0,.0,-.02);P(new THREE.CylinderGeometry(.046,.052,.05,24),osc,0,.03,-.075,[1,1,1],[Math.PI/2,0,0]);P(new THREE.TorusGeometry(.046,.007,8,28),metal,0,.03,-.1);P(e,fis('#1d3f6a',.2,.05,.35),0,.03,-.092,[.036,.036,.018]);
    P(new THREE.BoxGeometry(.05,.032,.03),osc,-.058,.108,-.03);P(new THREE.BoxGeometry(.042,.022,.006),luzN,-.058,.108,-.047);P(new THREE.CylinderGeometry(.013,.013,.016,14),naranja,.062,.1,-.02);P(new THREE.BoxGeometry(.03,.028,.045),osc,.03,.105,-.015);P(new THREE.BoxGeometry(.12,.006,.012),osc,0,-.036,-.055);
    P(new THREE.BoxGeometry(.034,.12,.04),osc,0,-.09,.0,[1,1,1],[-.15,0,0]);for(const s of [-1,1])P(new THREE.TorusGeometry(.011,.003,6,12),metal,.098*s,.075,-.02,[1,1,1],[0,Math.PI/2,0]);
  }else if(tipo==='tabla'){
    const f=new THREE.Shape();f.moveTo(0,-.42);f.bezierCurveTo(.15,-.36,.14,.2,.1,.36);f.bezierCurveTo(.05,.42,-.05,.42,-.1,.36);f.bezierCurveTo(-.14,.2,-.15,-.36,0,-.42);const t=new THREE.ExtrudeGeometry(f,{depth:.022,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:10});
    const q=new THREE.Group();P(t,fis(0x16305e,.5,.25),0,0,0,[1,1,1],[0,0,0],q);P(t,luzN,0,0,.018,[.72,.8,.9],[0,0,0],q);P(t,fis(0x0d1a36,.5,.25),0,0,.022,[.64,.74,.9],[0,0,0],q);for(const y of [-.24,.24]){P(new THREE.TorusGeometry(.06,.014,8,24),metal,0,y,-.02,[1,1,1],[0,0,0],q);P(new THREE.CircleGeometry(.05,20),luzN,0,y,-.018,[1,1,1],[0,Math.PI,0],q);}for(let i=0;i<3;i++)P(new THREE.ConeGeometry(.03,.07,3),luzN,0,-.1+i*.1,.046,[1,1,.3],[0,0,Math.PI],q);
    q.rotation.set(0,Math.PI/2,0);q.scale.setScalar(.62);q.position.set(.02,.02,-.02);g.add(q);
  }else if(tipo==='tambor'){
    const q=new THREE.Group(),m=fis(0x8a4a24,0,.55),pi=fis(0xf4e6c8,0,.75);P(new THREE.CylinderGeometry(.145,.095,.2,24),m,0,0,0,[1,1,1],[0,0,0],q);P(new THREE.CylinderGeometry(.142,.142,.012,28),pi,0,.105,0,[1,1,1],[0,0,0],q);for(const [y,r] of [[.098,.15],[-.098,.1]])P(new THREE.TorusGeometry(r,.012,8,30),oro,0,y,0,[1,1,1],[Math.PI/2,0,0],q);
    for(let i=0;i<8;i++){const a=i*.785;P(new THREE.CylinderGeometry(.004,.004,.2,5),pi,Math.cos(a)*.127,0,Math.sin(a)*.127,[1,1,1],[Math.sin(a)*.24,0,-Math.cos(a)*.24+(i%2?.12:-.12)],q);}for(let i=0;i<4;i++){const a=i*1.571+.39;P(new THREE.OctahedronGeometry(.022),luzN,Math.cos(a)*.134,.02,Math.sin(a)*.134,[1,1.5,1],[0,0,0],q);}
    q.position.set(0,-.02,-.16);q.rotation.x=.25;g.add(q);P(new THREE.CapsuleGeometry(.016,.1,4,10),osc,0,-.01,.01,[1,1,1],[Math.PI/2,0,0]);
  }else if(tipo==='iman'){
    mango(g,osc);const u=new THREE.Group();P(new THREE.TorusGeometry(.075,.026,12,24,Math.PI),fis(0xd8304a,.2,.3),0,0,0,[1,1,1],[0,0,Math.PI],u);for(const [x,c] of [[-.075,0xd8304a],[.075,0x2f6fd0]]){P(new THREE.CylinderGeometry(.026,.026,.08,14),fis(c,.2,.3),x,.04,0,[1,1,1],[0,0,0],u);P(new THREE.CylinderGeometry(.0265,.0265,.034,14),fis(0xdfe6f2,.9,.25),x,.095,0,[1,1,1],[0,0,0],u);}
    u.rotation.x=-Math.PI/2;u.position.set(0,.03,-.13);g.add(u);P(new THREE.BoxGeometry(.05,.05,.1),metal,0,.028,-.04);for(let i=0;i<4;i++)P(new THREE.TorusGeometry(.034,.0065,8,18),i%2?oro:luzN,0,.03,-.005-i*.022);P(new THREE.OctahedronGeometry(.02),luzN,0,.03,-.21);
  }else if(tipo==='dado'){
    const b=new THREE.BoxGeometry(.13,.13,.13,1,1,1),m=fis(0xf8f4ff,.05,.3),n=fis(0x2a2150,.1,.4);P(b,m,0,0,-.03);const F=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]],D=[[0,0,1],[1,0,0],[0,1,0],[0,-1,0],[-1,0,0],[0,0,-1]];
    F.forEach((l,i)=>{const d=new V(...D[i]),u=Math.abs(d.y)>.5?new V(1,0,0):new V(0,1,0),w=new V().crossVectors(d,u);l.forEach(([a,c])=>{const p=d.clone().multiplyScalar(.0655).addScaledVector(u,a*.034).addScaledVector(w,c*.034);const o=P(e,i===0?fis(0xe8304a,.1,.3,.4):n,p.x,p.y,p.z-.03,[.0125,.0125,.0125]);o.scale.set(d.x?.004:.0125,d.y?.004:.0125,d.z?.004:.0125);});});
    for(const x of [-1,1])for(const y of [-1,1]){P(new THREE.CylinderGeometry(.007,.007,.13,8),oro,x*.065,y*.065,-.03,[1,1,1],[Math.PI/2,0,0]);P(new THREE.CylinderGeometry(.007,.007,.13,8),oro,x*.065,0,y*.065-.03);P(new THREE.CylinderGeometry(.007,.007,.13,8),oro,0,x*.065,y*.065-.03,[1,1,1],[0,0,Math.PI/2]);}
  }else if(tipo==='capa'){
    const m=fis(0x3a2a6e,.05,.8,0,{doble:1}),d=fis(0x5a45a8,.05,.7,0,{doble:1}),f=[];for(let i=0;i<=10;i++)f.push(new THREE.Vector2(.045+.075*Math.pow(i/10,1.3)+Math.sin(i*1.4)*.006,-i*.026));const t=new THREE.LatheGeometry(f,22),p=t.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.16*Math.sin(a*7)*Math.min(1,-p.getY(i)*6);p.setXYZ(i,p.getX(i)*k,p.getY(i)-.02*Math.abs(Math.sin(a*3.5))*Math.min(1,-p.getY(i)*5),p.getZ(i)*k);}t.computeVertexNormals();
    P(t,m,0,.04,-.05);P(t,d,0,.042,-.05,[.93,.97,.93]);P(new THREE.TorusGeometry(.046,.012,8,24),oro,0,.043,-.05,[1,1,1],[Math.PI/2,0,0]);P(new THREE.OctahedronGeometry(.022),luzN,0,.043,-.1,[1,1.2,.6]);for(const [a,b] of [[.05,-.1],[-.06,-.14],[.02,-.19]])P(new THREE.OctahedronGeometry(.007),luzN,a,b,-.05-Math.sqrt(Math.max(0,.0105-a*a)));
  }else{
    mango(g,madera);const m=fis(0x9a5a2c,0,.5);P(new THREE.CylinderGeometry(.018,.022,.08,12),m,0,.03,-.01);for(const s of [-1,1]){const c=new THREE.CatmullRomCurve3([new V(0,.06,-.01),new V(.05*s,.1,-.01),new V(.07*s,.16,-.01),new V(.066*s,.21,-.01)]);P(new THREE.TubeGeometry(c,10,.0145,8),m,0,0,0);P(new THREE.CylinderGeometry(.019,.019,.03,12),luzN,.066*s,.205,-.01);P(new THREE.TorusGeometry(.0165,.004,6,14),oro,.069*s,.17,-.01,[1,1,1],[Math.PI/2,0,0]);}
  }
  return g;
}
let TOK=Math.random().toString(36).slice(2,7);try{TOK=sessionStorage.getItem('tok')||TOK;sessionStorage.setItem('tok',TOK);}catch(e){}
let nItem=Math.floor(performance.now())%100000*10,epoca=0; // nombres únicos de los objetos compartidos
const armas=[
  ['guante',-1,.9,1.6],['guante',1,.9,1.6],['pistola',-2.2,.9,1],['alas',2.3,1,1],['espada',-3.2,1,2.4],['baston',3.3,1,2.4],
  ['guante',-1,.9,-17.6],['guante',1,.9,-17.6],['pistola',-2.2,.9,-17],['alas',2.3,1,-17],['espada',-3.2,1,-18.4],['baston',3.3,1,-18.4],
  ...[-1,1].flatMap(q=>[['guante',-1.5,.9,q*39],['guante',1.5,.9,q*39],['pistola',2.7,.9,q*36],['espada',-2.7,1,q*36],['guante',-1.5,.9,q*52],['guante',1.5,.9,q*52],['pistola',-2.7,.9,q*49],['escopeta',2.7,.9,q*54]]),
  ...['guante','guante','guante','pistola','pistola','pistola'].map(t=>P3(t,sitioCalle(75))),
  ...['escopeta','martillo','metralleta','cohete'].map(t=>P3(t,sitioCalle(40))),
  ...['escopeta','martillo','metralleta','cohete','espada','pistola','guante','baston','baston'].map(t=>P3(t,sitioCalle())),
  ...['alas','guante','cohete','espada','metralleta'].map(t=>P3(t,sitioTecho())),
  ...Object.keys(NUEVO).map(t=>P3(t,sitioCalle(38))),...Object.keys(NUEVO).map(t=>P3(t,sitioCalle(80)))
].map(q=>crearArma(...q));
const frutas=Array.from({length:14},(_,i)=>{const p=i%4===3?sitioTecho():sitioCalle(i<4?45:999);return [p.x,p.y-.1,p.z];}).map(([x,y,z],i)=>{
  const obj=new THREE.Group();
  obj.add(new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),fis(i%2?0xff9a1f:0xe8334f,0,.2,.15)),
    capsula(.008,.05,metal,0,.13,0),pieza(.07,.008,.035,fis(0x3fbf4a,0,.6),.04,.14,0));
  fundir(obj);obj.position.set(x,y,z);scene.add(obj);return {obj,t:0};
});
const espalda=[alita(-1),alita(1)];espalda.forEach((a,i)=>{a.position.set(i?.09:-.09,-.36,.2);torso.add(a);});
const cosas=[]; // barriles, bola gigante, hidrantes y cápsulas: todo lo golpeable que no es un enemigo
function colocar(o){
  o.obj.position.copy(o.casa);o.obj.rotation.set(0,0,0);o.vel.set(0,0,0);o.quieta=true;o.t=0;
  if(o.tipo){o.quieto=true;o.ajeno=null;o.uso='';o.sim=0;o.pide=null;o.flota=false;o.puesto=false;o.funda=0;o.dueno=null;o.obj.visible=true;llenar(o);}
}
armas.forEach(colocar);armas.forEach((a,i)=>a.nid='a'+i);frutas.forEach((f,i)=>f.nid='f'+i);

let inv=[null,null,null],sel=0,selListo=true,sandbox=false;
const lienzo=document.createElement('canvas');lienzo.width=512;lienzo.height=320;let aviso='',avisoT=0,muertes=0;
function avisar(t){aviso=t;avisoT=t.length>40?5:3.5;marcador();}
const tex=new THREE.CanvasTexture(lienzo);
const cartel=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false}));
cartel.position.set(-.292,.142,-.8);cartel.scale.set(.272,.17,1);cartel.renderOrder=9;camera.add(cartel);
function escribir(g,t,x,y,ancho,tam){do{g.font='bold '+tam+'px sans-serif';tam-=1;}while(g.measureText(t).width>ancho&&tam>11);g.fillText(t,x,y);}
function marcador(){
  const g=lienzo.getContext('2d'),v=Math.max(0,Math.ceil(vida)),f=Math.min(1,v/250),cv=f>.5?'#5fe3a6':f>.25?'#ffc85a':'#ff5f6d',caja=(x,y,w,h,r,c)=>{g.fillStyle=c;redondo(g,x,y,w,h,r);g.fill();};g.clearRect(0,0,512,320);
  // tu vida: una barra delgada y el número; nada más
  caja(6,8,500,152,18,'#0b1022c8');caja(20,20,472,13,6.5,'#ffffff20');if(alas){caja(20,37,472,5,2.5,'#ffffff20');const q=fuerzaAlas()/LIM.alas.carga;if(q>0)caja(20,37,Math.max(5,472*q),5,2.5,'#bfe4ff');}if(f>0){caja(20,20,Math.max(13,472*f),13,6.5,cv);caja(24,22,Math.max(5,472*f-8),4,2,'#ffffff40');}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffff';escribir(g,String(v),80,86,124,56);g.fillStyle=cv;escribir(g,'VIDA',80,130,110,18);g.fillStyle='#ffffff1e';g.fillRect(152,48,2,98);
  g.textAlign='left';g.fillStyle='#ffffff';g.save();g.translate(0,14);
  if(!hudPartida(g)){escribir(g,sandbox?'Sandbox':con?'Sala: '+(Rs.length+1)+' personas':'Sala de espera',172,50,316,34);
  g.fillStyle='#b9c6ee';if(manos.some(m=>m.arma?.tipo==='baston')){caja(172,78,316,24,8,'#ffffff20');caja(172,78,Math.max(16,3.16*mana),24,8,'#2f8fe8');g.fillStyle='#ffffff';escribir(g,ELNOM[ELEM[elBaston]]+' · quedan '+Math.ceil(usosDe(manos.find(m=>m.arma?.tipo==='baston').arma)),184,91,296,20);g.fillStyle='#b9c6ee';}else escribir(g,MUNDOS[mundo.i].n,172,90,316,26);escribir(g,'Combos '+combosVistos.size+' de '+TOTAL_COMBOS,172,125,222,22);}
  g.restore();
  if(disco.tiene)for(let i=0;i<3;i++){const on=i<disco.usos,x=424+i*28;g.beginPath();g.arc(x,139,9,0,7);g.lineWidth=4.5;g.strokeStyle=on?colorDisco():'#3a4468';g.stroke();if(on){g.beginPath();g.arc(x,139,2.6,0,7);g.fillStyle='#ffffff';g.fill();}} // cargas del disco
  inv.forEach((o,i)=>{
    const x=6+i*169,c=o?fichaInv(o).c:'#39426a',s=i===sel;caja(x,170,162,50,13,s?'#1d2750e0':'#0b1022b8');if(s){g.lineWidth=3.5;g.strokeStyle='#e9f1ff';redondo(g,x+2,172,158,46,12);g.stroke();}
    if(o){g.fillStyle=c;g.beginPath();g.arc(x+22,195,8,0,7);g.fill();}g.textAlign='center';g.fillStyle=o?'#ffffff':'#7482ae';escribir(g,o?fichaInv(o).n:'Libre',x+(o?92:81),o?.listo?187:196,o?120:140,21);
    if(o?.listo){g.fillStyle='#ffe27a';escribir(g,'LISTO',x+92,208,120,15);}
  });
  if(aviso){ // un aviso largo va en dos líneas, con la letra igual de grande
    g.font='bold 26px sans-serif';let l=aviso.split('\n');if(l.length<2&&g.measureText(aviso).width>484){const w=aviso.split(' ');let mj=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(g.measureText(a).width,g.measureText(b).width);if(m<mj){mj=m;l=[a,b];}}}
    caja(6,230,500,l.length>1?84:46,13,'#0b1022e0');g.fillStyle='#ffe27a';g.textAlign='center';l.forEach((t,i)=>escribir(g,t,256,(l.length>1?253:254)+i*37,484,26));}
  tex.needsUpdate=true;
}
const matBalaE=new THREE.MeshBasicMaterial({color:0xff4d5e}),balas=[],balaGeo=new THREE.SphereGeometry(.018,8,6).scale(1,1,30),balaMat=new THREE.MeshBasicMaterial({color:0xfff27a});
const TIPOS=['pistola','espada','escopeta','metralleta','martillo','cohete','baston',...Object.keys(NUEVO)],TIPOT=[...TIPOS,'guante','alas'];
const ARMA={pistola:{n:1,dano:25,disp:0,esp:.22,v:70,son:180},escopeta:{n:7,dano:7,disp:.07,esp:.75,v:60,son:110},metralleta:{n:1,dano:9,disp:.02,esp:.09,v:75,son:240}};
const balaRoja=new THREE.MeshBasicMaterial({color:0xff6a1a});let brasaT=0;
function disparar(m){
  if(muerto>0)return;
  const a=m.arma;if(a.espera>0)return;const FA=FUEGO[a.tipo],dos=!!a.seg;if(FA&&!puedeTirar(m,a))return;a.ultT=relojJuego;
  const dir=apunta(m),boca=a.obj.position.clone().addScaledVector(dir,a.tipo==='pistola'?.24:.5);
  if(m.apunte)dir.copy(m.apunte).sub(boca).normalize();
  {const o=posMano(m),d=boca.clone().sub(o),l=d.length(),w=rayar(o,d.divideScalar(l),l+.02);if(w){boca.copy(w.point).addScaledVector(d,-.05);dir.copy(apunta(m));}} // con el cañón metido en un muro, la bala sale de este lado
  if(a.tipo==='cohete'){a.espera=.6;a.patada=.5*(dos?FA.pat2:FA.pat)*.6;pulso(m,1,160);if(dos)pulso(a.seg,.8,120);son('cohete');const q=m.apunte.clone();if(!dos)q.addScaledVector(alAzar(1),q.distanceTo(boca)*FA.des);lanzarHechizo('cohete',boca,q,false,manos.indexOf(m));trasTirar(m,a);return;}
  const f=ARMA[a.tipo];a.espera=f.esp;
  for(let i=0;i<f.n;i++){
    const obj=new THREE.Mesh(balaGeo,balaMat),v=dir.clone().add(new V().randomDirection().multiplyScalar((dos?FA.des2:FA.des)*Math.sqrt(Math.random()))).setLength(f.v);
    obj.position.copy(boca);scene.add(obj);balas.push({obj,vel:v,vida:2,dano:Math.round(f.dano*(a.fina?1.2:1)*(a.ascua>0?1.3:1)),fuego:a.ascua>0});if(a.ascua>0)obj.material=balaRoja;
    enviar({t:'b',p:boca.toArray(),v:v.toArray()});
  }
  fogonazo(boca,'#ffd27a',4,8,.1);{const k=a.tipo==='escopeta'?1.7:a.tipo==='metralleta'?.8:1.1;fx({tp:14,p:boca,c:'#ffd27a',s:.20*k,s1:.42*k,vida:.075,imp:1});for(let i=0;i<4*k;i++)fx({tp:11,p:boca,c:i%2?'#ffb04a':'#fff2c8',s:.10,vida:.12+Math.random()*.1,vel:dir.clone().multiplyScalar(9+Math.random()*8).add(alAzar(3.5*k))});const q=new V(1,.5,.2).applyQuaternion(a.obj.quaternion);fx({tp:11,p:a.obj.position,c:'#ffcf6a',s:.07,vida:.7,vel:q.multiplyScalar(2.2).add(vel).add(alAzar(.5)),g:11});}fx({tp:8,p:boca,c:'#c8ccd8',s:.06,s1:.4,vida:.5,a:.4,add:0,vel:dir.clone().multiplyScalar(1.5)});son(a.tipo);a.patada=(a.tipo==='metralleta'?.1:.35)*(dos?FA.pat2:FA.pat);pulso(m,a.tipo==='metralleta'?.5:1,60);if(dos)pulso(a.seg,a.tipo==='metralleta'?.3:.6,45);trasTirar(m,a);
}
// Disparo de un bot: devuelve true si le dio a alguien del bando contrario
function daEnBot(b,linea,lim,rad){
  const eq=b.eqB??99,toca=(p,r)=>{const c=linea.closestPointToPoint(p,true,new V());return c.distanceTo(p)<r&&c.distanceTo(linea.start)<=lim+.3;},q={id:b.por};
  if(eq!==yo.eq&&muerto<=0&&(toca(cabeza(),rad)||toca(cabeza().setY(cabeza().y-.45),rad*.7))){if(invul<=0)danoDe(q,{yo:1},b.dano||12,b.vel.clone());return true;}
  for(const r of Rs)if(r.meta&&!r.meta.mu&&r.eq!==eq&&(toca(r.g.position,rad*.7)||toca(pechoR(r),rad*.7))){danoDe(q,{r},b.dano||12,b.vel.clone().normalize());return true;}
  if(partida.on)for(const z of bots)if(z.obj.visible&&z.eq!==eq&&toca(centroBot(z),.5)){herirBot(z,b.dano||12,b.por);return true;}
  for(const s of senuelos)if(s.eq!==eq&&toca(s.p,.6)){s.golpe();return true;}
  return false;
}
function objetos(dt){
  const ojosO=cabeza();for(const c of cosas)if(c.obj.isGroup)c.obj.visible=c.obj.position.distanceToSquared(ojosO)<(c.tipo==='capsula'?1e5:4200);
  for(let i=balas.length-1;i>=0;i--){
    const b=balas[i],desde=b.obj.position.clone();
    b.vel.y-=3*dt;b.vida-=dt;
    const paso=b.vel.clone().multiplyScalar(dt*freno(desde,!b.ajena)),largo=paso.length(),linea=new THREE.Line3(desde,desde.clone().add(paso));
    lanzador.set(desde,paso.clone().normalize());
    const muro=rayar(lanzador.ray.origin,lanzador.ray.direction),limite=muro&&muro.distance<largo?muro.distance:largo;
    const d=!b.ajena&&cosas.find(d=>{
      const q=linea.closestPointToPoint(d.obj.position,true,new V());
      return q.distanceTo(d.obj.position)<d.r&&q.distanceTo(desde)<=limite;
    });
    if(d){acertar(d,b.vel.clone().multiplyScalar(.12));manos.forEach(m=>pulso(m,.3,30));}
    const herido=!b.ajena&&!d&&tocaRival(linea,limite);
    if(herido)golpear(b.dano||25,b.vel.clone().setLength(3));
    const bot=!b.ajena&&!d&&!herido&&tocaEnemigo(linea,limite);
    if(bot)herirBot(bot,b.dano||25);
    if(b.hostil&&daEnBot(b,linea,limite,.45)){b.vida=-1;}
    b.obj.position.add(paso);b.obj.lookAt(b.obj.position.clone().add(b.vel));
    if(limite<largo&&!d&&!herido&&!bot){son('bala_muro',muro.point);impactoBala(muro,b.vel);sacudirCaja(muro.caja,muro.point,b.vel,.30);if(b.fuego&&brasaT<relojJuego){brasaT=relojJuego+1.1;crearZona('fuego',suelo(muro.point.clone().setY(muro.point.y+.1)),1.3);}}
    if(d||herido||bot||limite<largo||b.vida<0){scene.remove(b.obj);balas.splice(i,1);}
  }
  const t=performance.now()/1000;
  for(const a of armas){
    a.patada*=Math.exp(-12*dt);a.espera-=dt;if(a.cer===false&&!a.quieto){a.cer=true;for(const h of a.obj.children)h.visible=true;}
    if(a.puesto)continue;if(a.dueno||a.funda||a.quieto||a.flota)a.du=0;
    if(a.dueno){
      const q=rayoM(a.dueno),antes=a.obj.quaternion.clone();
      enMano(a.obj,posMano(a.dueno),q,a.dueno.lado==='left'?-1:1,a.espada);
      if(a.espada){if(a.seg)dosManos(a,dt);else a.obj.quaternion.copy(antes.slerp(q,1-Math.exp(-30*dt)));tajo(a,dt);}
      else{if(a.seg)dosManos(a,dt);a.obj.rotateX(a.patada*.8);a.obj.translateZ(Math.min(.05,a.patada*.075));if(a.re){const F=FUEGO[a.tipo],u=a.tipo==='escopeta'?1:Math.sin(Math.PI*Math.min(1,a.re.t/F.rap));a.obj.rotateZ((a.dueno.lado==='left'?-1:1)*.5*u);a.obj.rotateX(.28*u);}}
    }else if(a.funda===MOCHILA){if(!AN.m.visible){a.obj.visible=false;a.obj.position.copy(ojosO).y-=.5;}
    }else if(a.funda){
      a.obj.position.copy(cadera(a.funda));a.obj.rotation.set(-Math.PI/2,0,0);
    }else if(a.flota){ // copia puesta en el aire: se queda como la dejaron
    }else if(a.quieto){
      {const c=a.casa.distanceToSquared(ojosO)<1024;if(a.cer!==c){a.cer=c;for(const h of a.obj.children)h.visible=c;}}
      a.obj.position.y=a.casa.y+Math.sin(t*2+a.casa.x)*.08;a.obj.rotation.y=t;
    }else{
      caerArma(a,dt);
      if(a.obj.position.y<-5)colocar(a);
    }
  }
  for(const f of frutas)f.obj.rotation.y=t;
  pasoArmas(dt);pasoMunicion(dt);
}
const punto=(o,z)=>ejeHoja.clone().multiplyScalar(-z).applyQuaternion(o.quaternion).add(o.position);
function tajo(a,dt){
  const base=punto(a.obj,-.15),fin=punto(a.obj,-.92),dir=fin.clone().sub(a.punta),rapidez=dir.length()/dt;
  a.punta.copy(fin);if(!a.estela||!a.estela.vivo||!estelas.includes(a.estela))a.estela=crearEstela(a.tipo==='martillo'?'#ffb04a':'#8fd8ff',.07,()=>a.dueno&&a.rapida?a.punta:null,14,.16);a.rapida=rapidez>4;a.usada=relojJuego;
  if(rapidez<2.5||a.espera>0||rapidez>60)return;
  if(sinUso(a)){if(a.vuelveT>0&&rapidez>4){a.espera=1;avisar(nomUso(a.tipo)+': vuelve en '+Math.ceil(a.vuelveT)+' s');}return;}
  const hoja=new THREE.Line3(base,fin);
  if(a.tipo==='martillo'&&rapidez>4){
    const muro=dentro(fin);
    if(muro||fin.y<.12){
      onda(fin,'#ffb04a',3);chispas(fin,'#c9a86a',25,9,.2);son('martillo',fin);pulso(a.dueno,1,180);
      golpeBase(fin,3,55,new Set(),false,muro?3:0);a.espera=1;desgastar(a);return;
    }
  }
  // Choque de espadas: la hoja rival bloquea
  for(const r of rivales())for(const h of r.manos)if(h.tipo===2&&h.arma?.visible){
    for(const z of [-.2,-.45,-.7,-.9]){
      const q=punto(h.arma,z);
      if(hoja.closestPointToPoint(q,true,new V()).distanceTo(q)<.14){a.espera=.45;pulso(a.dueno,1,90);son('metal',fin);return;}
    }
  }
  const d=cosas.find(d=>hoja.closestPointToPoint(d.obj.position,true,new V()).distanceTo(d.obj.position)<d.r);
  const herido=tocaRival(hoja,9);
  const bot=tocaEnemigo(hoja,9);
  if(!d&&!herido&&!bot)return;
  const fza=(a.seg?1.3:1)*(a.ascua>0?1.3:1); // con las dos manos o al rojo pega más
  if(bot)herirBot(bot,Math.round((a.tipo==='martillo'?55:40)*fza));
  dir.setLength(Math.min(rapidez,10));
  if(d)acertar(d,dir);
  if(herido)golpear(Math.round((a.tipo==='martillo'?55:40)*fza),dir.clone().multiplyScalar(.8));
  a.espera=a.tipo==='martillo'?1:.6;pulso(a.dueno,.9,70);desgastar(a);son(a.tipo==='martillo'?'martillo':'corte',fin);
}
function giroCuerpo(){ // usa también el 'arriba' de la cabeza: no se invierte al mirar recto hacia abajo
  const q=rig.quaternion.clone().multiply(camera.quaternion),f=new V(0,0,-1).applyQuaternion(q),u=new V(0,1,0).applyQuaternion(q);
  const x=f.x-u.x*f.y,z=f.z-u.z*f.y;return Math.atan2(-x,-z);
}
const cadera=l=>new V(.27*l,-.65,.05).applyAxisAngle(ARRIBA,giroCuerpo()).add(cabeza());
function cerca(lista,p,max,vale){let mejor=null;for(const o of lista){const d=o.obj.position.distanceTo(p);if(d<max&&vale(o)){max=d;mejor=o;}}return mejor;}
function tomar(m,a){
  if(m.arma&&a.tipo!=='guante'&&a.tipo!=='alas')return;
  if(m.poder&&a.tipo!=='guante'&&a.tipo!=='alas')return;
  if(a.tipo==='guante'){if(m.guante)return;m.guante=a;a.puesto=true;a.obj.visible=false;}
  else if(a.tipo==='alas'){if(alas)return;alas=a;a.puesto=true;a.obj.visible=false;}
  else{a.dueno=m;a.funda=0;m.arma=a;if(NUEVO[a.tipo])a.espera=Math.max(a.espera,falta(a.tipo));m.red=m.jala=null;soltarApoyo(a);if(FUEGO[a.tipo]){if(a.trae){devuelve(a.tipo,a.trae);a.trae=0;}a.vista=null;a.ultT=relojJuego;}}
  a.quieto=a.flota=false;a.obj.children[0].visible=true;pulso(m,.5,40);son('toma');
}
function quitar(){
  for(const a of [alas,...manos.map(m=>m.guante)]){
    if(!a)continue;
    a.puesto=false;a.obj.visible=true;a.vel.set(0,1,0);
    a.obj.position.copy(cabeza()).add(new V((Math.random()-.5),-.2,-.8).applyAxisAngle(ARRIBA,giroCuerpo()));
  }
  alas=false;manos.forEach(m=>{m.guante=m.red=m.jala=null;});son('suelta');
}
// El empuje va al lado contrario del brazo. La brazada de regreso se ignora.
// Alas: 10 s de aleteo por carga y cuatro recargas, solo en el suelo. Planear no gasta, ni el primer impulso ni los brincos al caminar
let aireT=0;
const fuerzaAlas=()=>alas?Math.min(alas.vu??(alas.vu=LIM.alas.carga),usosDe(alas)):0;
function pasoAlas(dt){
  aireT=enSuelo>0||manos.some(m=>m.ancla||m.red)?0:aireT+dt;if(!alas)return;const a=alas,f=fuerzaAlas();a.vu=f;
  if(enSuelo>0){a.vu=Math.min(LIM.alas.carga,usosDe(a),f+dt*2);if(Math.floor(a.vu)!==Math.floor(f))marcador();}
  else if(aireT>.7&&f>0&&manos.some(m=>m.freno>0)){a.vu=Math.max(0,f-dt);desgastar(a,dt);if(a.vu<=0&&a.cargas>0){avisar('Alas cansadas: planea y toca el suelo');son('error',null,.6);manos.forEach(m=>pulso(m,.4,90));}if(Math.floor(a.vu*2)!==Math.floor(f*2))marcador();}
}
function volar(dt){
  pasoAlas(dt);const fz=fuerzaAlas();
  for(const m of manos){
    const rel=posMano(m).sub(cabeza()),v=m.rel?rel.clone().sub(m.rel).divideScalar(dt):new V();
    m.rel=rel;m.freno=(m.freno||0)-dt;
    const r=v.length();
    if(fz<=0||m.ancla||m.red||r<1.3||r>14)continue;
    v.divideScalar(r);
    if(v.y>.6||m.freno>0&&v.dot(m.dir)<0)continue;
    m.freno=.45;m.dir=v;
    const h=Math.hypot(vel.x,vel.z),arriba=vel.y;
    vel.addScaledVector(v,-Math.min(r-1.3,2.5)*dt*12);
    const h2=Math.hypot(vel.x,vel.z),tope=Math.max(9,h);
    if(h2>tope){vel.x*=tope/h2;vel.z*=tope/h2;}
    vel.y=Math.min(vel.y,Math.max(5,arriba));
    if(rig.position.y>118)vel.y=Math.min(vel.y,0);
  }
  if(alas&&planeo>0&&vel.y<-2&&!manos.some(m=>m.ancla||m.red)&&posMano(manos[0]).distanceTo(posMano(manos[1]))>1.1){
    planeo-=dt;vel.y+=(-2-vel.y)*Math.min(1,5*dt);
  }
}
