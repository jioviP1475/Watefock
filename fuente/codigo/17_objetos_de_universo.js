// ============================================================
//  INGENIOS · lo que cada universo pone en tus manos
//  Solo existen dentro de su universo. Sirven para moverse, atacar, protegerse o mejorar tu arma
// ============================================================
const ingenios=[],INGENIOS={},geoVacia=new THREE.BufferGeometry();let nIng=0,tIng=0,sI=4177,enBurb=null,racha=0,rachaT=-9;
const rI=()=>(sI=(sI*16807)%2147483647)/2147483647;
// Universo que hay en un punto: en un choque conviven dos
const mundoEn=p=>{const f=U.uFr.value;return mundo.fase!=='avance'||f.w<.5?mundo.i:p.distanceTo(f)<f.w?mundo.r1:mundo.r0;};
const matFisI=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1}),matFisT=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1}); // aparte: solo para lotes, así no se recompilan al alternar
const perfilS=(l,n=26)=>new THREE.SplineCurve(l.map(p=>new THREE.Vector2(...p))).getPoints(n);
const fundirI=l=>{const g=new THREE.Group();g.add(...l);fundir(g);return g.children[0].geometry;};
const helice=(R,h,v,r,n=52)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>{const a=i/n*v*6.2832;return new V(Math.cos(a)*R,i/n*h,Math.sin(a)*R);})),n,r,5);
// Películas de energía dibujadas por lotes. MODO 0 aro, 1 puerta, 2 burbuja, 3 loseta de luz, 4 hélice
const matMem=modo=>new THREE.ShaderMaterial({uniforms:{uT},...PREM,side:THREE.DoubleSide,defines:{MODO:modo},vertexShader:`varying vec2 u;varying vec3 c,N,W,L;varying float f;void main(){u=uv;c=instanceColor;L=position;f=instanceMatrix[3].x*.37+instanceMatrix[3].z*.71;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);W=w.xyz;N=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT;varying vec2 u;varying vec3 c,N,W,L;varying float f;float h1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  void main(){vec3 v=cameraPosition-W;float d=length(v);v/=d;float a=0.,b=0.;vec3 k=c;vec2 p=u*2.-1.;float r=length(p),an=atan(p.y,p.x);
  #if MODO==0
    float l=smoothstep(.10,.0,abs(fract(r*3.2+uT*.9)-.5)-.0)*(1.-r)*.5,q=pow(max(0.,sin(an*9.+uT*1.6)),14.)*smoothstep(.35,1.,r);a=(l*.35+q*.5+pow(r,7.)*.75)*smoothstep(.4,2.,d);b=.18;
  #elif MODO==1
    vec2 g=vec2(an*3.8197,log(r+.08)*4.-uT*1.4);float s=step(.45,h1(floor(g*vec2(1.,2.))))*smoothstep(.5,.2,abs(fract(g.x)-.5));a=.34+s*.55*smoothstep(.0,.5,r)+pow(r,5.)*.8;k=mix(c*.35,c,s)+pow(max(0.,1.-r),3.)*.8;b=.7;
  #elif MODO==2
    float e=1.-abs(dot(normalize(N),v)),o=.5+.5*sin(L.x*4.+sin(L.y*5.+uT)*1.4+uT*.6)*sin(L.z*4.-uT*.4);a=(.035+pow(e,3.)*.75+smoothstep(.93,1.,o)*.16)*(gl_FrontFacing?1.:.35);k=mix(c,vec3(1.,.55,.95),o*.55);b=.12;
  #elif MODO==3
    vec2 q=min(u,1.-u);float m=min(q.x,q.y),ed=smoothstep(.055,.015,m),gr=smoothstep(.06,.0,min(abs(fract(u.x*4.)-.5),abs(fract(u.y*3.)-.5))-.44);a=.38+ed*.7+gr*.12;k=mix(c*.55,vec3(.85,1.,.97),ed*.6);b=.45;
  #else
    float s=.5+.5*sin(an*3.+uT*37.);a=smoothstep(1.,.85,r)*(.10+.16*s)+smoothstep(.06,.0,abs(r-.94))*.5;b=.25;
  #endif
  gl_FragColor=vec4(k*a,a*b);}`});
const _mI=new THREE.Matrix4(),_qI=new THREE.Quaternion(),_pI=new V(),_sI=new V(),_eI=new THREE.Euler(),YY=new V(0,1,0);
const partir=(q,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,m=new THREE.Matrix4())=>m.compose(_pI.set(x,y,z),_qI.setFromEuler(_eI.set(rx,ry,rz,'YXZ')),_sI.set(sx,sy,sz)).premultiply(q.B);
const enLocal=(q,x,y,z)=>new V(x,y,z).applyMatrix4(q.B);
// B: sitio, giro y tamaño del ingenio
function basar(q,k=1){_qI.setFromAxisAngle(YY,q.an);if(q.n)_qI.setFromUnitVectors(YY,q.n);q.B.compose(q.p,_qI,_sI.setScalar(q.e*k));for(const c in q.D.mallas)if(!q.D.libres?.includes(c))q.m[c].copy(q.B);}
function crearIngenio(t,p,an=0,e=1,extra=false,x={}){
  const D=INGENIOS[t],q={t,D,id:'i'+ingenios.length,p:p.clone(),casa:p.clone(),an,e,extra,on:false,ve:false,ap:0,cd:0,f:rI()*6.28,B:new THREE.Matrix4(),m:{},col:new THREE.Color(D.c),cj:[],obj:new THREE.Object3D(),...x};
  if(extra&&!x.id)q.id='x'+miId+'_'+(++nIng);for(const c in D.mallas)q.m[c]=new THREE.Matrix4();q.obj.position.copy(p).setY(p.y+D.cy*e);basar(q,.001);
  q.blanco={tipo:'ingenio',obj:q.obj,r:D.r*e,golpe(imp){if(q.on&&q.ap>.6)D.golpe?.(q,imp||new V(),true);}};D.nace?.(q);D.l.push(q);ingenios.push(q);return q;
}
function encender(q,v){
  if(q.on===v)return;q.on=v;if(v){q.ap=0;q.cd=0;if(q.D.golpe)cosas.push(q.blanco);q.D.entra?.(q);}
  else{const i=cosas.indexOf(q.blanco);if(i>=0)cosas.splice(i,1);for(const m of manos)if(m.ing===q)soltarIngenio(m);q.rm=null;quitarSolidos(q);q.D.sale?.(q);q.ve=false;}
}
function quitarIngenio(q){encender(q,false);const i=ingenios.indexOf(q),j=q.D.l.indexOf(q);if(i>=0)ingenios.splice(i,1);if(j>=0)q.D.l.splice(j,1);}
function quitarSolidos(q){for(const b of q.cj)if(!b.ido)quitarCaja(b);q.cj.length=0;}
// Partes que chocan: firmes, no se rompen y se vuelven a poner si alguien limpia la ciudad
function ponerSolidos(q){if(!q.D.solidos)return;quitarSolidos(q);const g=Math.abs(Math.sin(q.an))>.7;for(const [x,y,z,w,h,d] of q.D.solidos){const p=enLocal(q,x,y,z),b=caja(p.x,p.y,p.z,(g?d:w)*q.e,h*q.e,(g?w:d)*q.e,'#8f949c',false,true,true);b.oculto=b.temporal=b.duro=true;q.cj.push(b);}}
const envI=(q,a,x={})=>enviar({t:'en',k:'ig',i:q.id,a,...x});
function redIngenio(d){
  const q=ingenios.find(q=>q.id===d.i);if(!q)return;
  if(d.a==='asir'){q.rm={r:R,h:d.h};q.m0=null;}else if(d.a==='suelta'){q.rm=null;if(d.v)q.v?.fromArray(d.v);}else q.D.red?.(q,d);
}
// ---- Tomar con el agarre ----
function agarreIngenio(m,p){let mj=null,d=.52;for(const q of ingenios){if(!q.ve||!q.D.asa||q.ap<.8||q.rm||manos.some(o=>o.ing===q)||q.roto>0)continue;const l=q.D.asa(q,p);if(l<d){d=l;mj=q;}}if(!mj)return false;if(bloqueado()){avisaBloqueo();return true;}m.ing=mj;if(mj.D.toma(mj,m,p)===false){m.ing=null;return false;}usado(mj.t);return true;}
function soltarIngenio(m){const q=m.ing;if(!q)return;m.ing=null;q.D.suelta?.(q,m);}
// ---- Rótulo que enseña qué hace, hasta que lo usas una vez ----
const usados=new Set(),usado=t=>usados.add(t),letreroI=(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:false}));s.visible=false;s.renderOrder=9;scene.add(s);return s;})();
let avisoSup=0;
function pasoIngenios(dt){
  const c=cabeza();tIng-=dt;
  if(tIng<0){tIng=.14;for(const q of ingenios){encender(q,q.extra||mundoEn(q.casa)===q.D.w);if(!q.on)continue;const d2=q.p.distanceToSquared(c);q.ve=d2<(q.D.vista||9000);if(q.D.solidos&&q.ap>=1&&(!q.cj.length||q.cj.some(b=>b.ido))&&!q.cj.some(b=>b.distanceToPoint(c)<.3))ponerSolidos(q);}
    let mj=null,l=7.5;for(const q of ingenios)if(q.ve&&(q.D.rotulo||!usados.has(q.t))&&!(q.roto>0)){const e=q.obj.position.distanceTo(c);if(e<l){l=e;mj=q;}}
    letreroI.visible=!!mj&&!panel.g.visible&&muerto<=0;if(mj){const x=mj.D.rotulo?mj.D.rotulo(mj):mj.D.n+' · '+mj.D.ayuda;if(letreroI.userData.x!==x){letreroI.userData.x=x;letreroI.material.map=texturaTexto(x,mj.D.c);}const e=.9+l*.12;letreroI.scale.set(e,e*.1875,1);letreroI.position.copy(mj.obj.position).setY(mj.obj.position.y+(mj.D.alto||1)*mj.e);}}
  for(const m of manos)if(m.ing&&(!m.pad||!boton(m,1)||muerto>0||!m.ing.on))soltarIngenio(m);
  for(const m of manos)if(m.roca){m.roca.position.copy(posMano(m)).addScaledVector(apunta(m),.09);m.roca.rotation.y+=dt;luz(m.roca.position,'#ff7a22',1.4,4);}
  enBurb=null;for(const q of ingenios){if(!q.on)continue;q.cd=Math.max(0,q.cd-dt);if(q.ap<1){q.ap=Math.min(1,q.ap+dt*2);const k=q.ap-1,s=1+2.7*k*k*k+1.7*k*k;basar(q,Math.max(.001,s));}if(q.ve||q.rm||q.roto>0||manos.some(m=>m.ing===q))q.D.paso?.(q,dt,c);}
  if(LIA.o.visible&&(LIA.t-=dt)<0)LIA.o.visible=false;
  dibujarIngenios();pasoCeden(dt);
}
function dibujarIngenios(){
  for(const t in INGENIOS){const D=INGENIOS[t],l=D.l,hay=l.some(q=>q.on&&q.ve);if(!hay&&!D.vivo)continue;D.vivo=hay;
    for(const k in D.mallas){const M=D.mallas[k];let n=0;const pon=(m,q)=>{if(n<M.userData.cupo){M.setMatrixAt(n,m);if(M.instanceColor)M.setColorAt(n,q.col);n++;}};
      for(const q of l)if(q.on&&q.ve&&!q.no?.[k]){const m=q.m[k];if(Array.isArray(m))for(const o of m)pon(o,q);else pon(m,q);}
      M.count=n;M.visible=n>0;if(n){M.instanceMatrix.needsUpdate=true;if(M.instanceColor)M.instanceColor.needsUpdate=true;}}}
}
// Define un tipo: partes sólidas (listas de mallas) y películas (geometría y modo)
function definir(t,D){
  D.l=[];D.mallas={};D.cy=D.cy||0;const cupo=(D.cupo||30);for(const [k,l] of Object.entries(D.partes)){const geo=Array.isArray(l)?fundirI(l):l.geo,M=new THREE.InstancedMesh(geo,Array.isArray(l)?D.tinte===k?matFisT:matFisI:matMem(l.modo),cupo*(D.varias?.[k]||1));M.userData.cupo=M.count;M.count=0;M.visible=false;M.frustumCulled=false;if(!Array.isArray(l)){M.renderOrder=4;}
    if(!Array.isArray(l)||D.tinte===k)M.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(M.userData.cupo*3).fill(1),3);scene.add(M);D.mallas[k]=M;}
  D.modelo=()=>{const g=new THREE.Group();for(const k in D.mallas)if(Array.isArray(D.partes[k])&&!D.varias?.[k])for(const [x,y,z,rx=0,ry=0,rz=0] of [D.pose?.[k]||[0,0,0]]){const o=new THREE.Mesh(D.mallas[k].geometry,matFisV);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);}return g;};
  INGENIOS[t]=D;return D;
}
function cajaIngenio(q){const b=new THREE.Box3(),t=new THREE.Box3();for(const k in q.D.mallas)if(Array.isArray(q.D.partes[k])&&!q.no?.[k]){const g=q.D.mallas[k].geometry;if(!g.boundingBox)g.computeBoundingBox();const m=q.m[k];for(const o of Array.isArray(m)?m:[m])b.union(t.copy(g.boundingBox).applyMatrix4(o));}return b;}
// ---- Sitios ----
const huecoI=(p,r)=>{for(let i=Math.floor((p.x-r)/TC);i<=Math.floor((p.x+r)/TC);i++)for(let j=Math.floor((p.z-r)/TC);j<=Math.floor((p.z+r)/TC);j++)for(const b of celdas.get(claveC(i,j))||[])if(!b.fijo&&b.distanceToPoint(p)<r)return false;return true;},estorbos=[[2.6,14],[-33,-14],[33,17],[0,-24],[-30,26],[0,4],[0,9],[0,20]];
// Reparte n lugares lo más separados posible, con más densidad cerca del centro
function esparcir(L,n,sep){const r=[];L=L.map(p=>({p,k:rI()*30+Math.hypot(p.x,p.z)*.35})).sort((a,b)=>a.k-b.k);for(const o of L){if(r.length>=n)break;if(r.every(q=>q.distanceTo(o.p)>sep))r.push(o.p);}return r;}
let callesI=[],techosI=[];
function elegirSitios(){const oc=[...SITIOM.map(q=>q[1]),...SITIOD.map(([x,z])=>new V(x,1,z)),...SITIOZ.map(([x,z])=>new V(x,1,z)),...cosas.map(c=>c.obj.position),...canones.map(c=>c.g.position)],lejos=(p,r)=>!oc.some(o=>Math.abs(o.y-p.y)<4&&Math.hypot(o.x-p.x,o.z-p.z)<r);
  callesI=(()=>{const L=[];for(let i=-3;i<4;i++)for(let j=-3;j<3;j++)for(const u of [8,22])for(const v of [0,1]){const p=v?new V(j*30+u,0,i*30):new V(i*30,0,j*30+u);p.eje=v;if(huecoI(p.clone().setY(1.2),1.05)&&!impulsos.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<3.2)&&!estorbos.some(o=>Math.hypot(o[0]-p.x,o[1]-p.z)<3)&&lejos(p,2.3)&&Math.abs(p.z-60)>4)L.push(p);}return L;})();
  techosI=azoteas.filter(p=>Math.abs(p.x)<92&&Math.abs(p.z)<92&&p.y>7&&huecoI(p.clone().setY(p.y+1.5),.75)&&lejos(p,1.9)).map(p=>p.clone());
}
// Caras planas que dan a la calle, a la altura pedida
function paredesI(y0,y1,mar=1.4){const L=[];for(const b of cajas.filter(b=>b.ventanas&&b.min.y<.6&&b.max.y>y1+1.5&&Math.abs(b.min.x)<96&&Math.abs(b.min.z)<96)){const w=b.max.x-b.min.x,d=b.max.z-b.min.z,c=b.getCenter(new V());for(let f=0;f<4;f++){const n=f<2?new V(0,0,f?-1:1):new V(f===2?1:-1,0,0),La=(f<2?w:d)-2*(b.red?b.red.r:0)-mar;if(La<.4)continue;const u=(rI()-.5)*La,p=new V(c.x+(f<2?u:n.x*w/2),y0+rI()*(y1-y0),c.z+(f<2?n.z*d/2:u));if(huecoI(p.clone().addScaledVector(n,1.35),1.1)&&huecoI(p.clone().addScaledVector(n,3),.9)){p.n=n;L.push(p);}}}return L;}
const FI=(c,me,ru,b=0,capa=0)=>fis(c,me,ru,b,capa?{capa}:{});

// ===== NEÓN CERO: aros que te aceleran y drones de los que te puedes colgar =====
definir('aro',{copiaY:1.75,n:'Aro acelerador',w:0,c:'#39d5ff',ayuda:'crúzalo',r:0,cy:0,alto:2.6,vista:9500,libres:['giro'],
  partes:{base:[seccion(new THREE.TorusGeometry(2.1,.12,5,28),FI('#2a3040',.85,.35,0,13)),seccion(new THREE.TorusGeometry(1.95,.035,3,28),FI('#5fe4ff',0,.3,1.5)),...Array.from({length:8},(_,i)=>{const a=i*.785;return seccion(new THREE.BoxGeometry(.34,.2,.36),FI('#3b4356',.6,.4,0,20),Math.cos(a)*2.14,Math.sin(a)*2.14,0,1,[0,0,a]);}),...Array.from({length:8},(_,i)=>{const a=i*.785;return seccion(new THREE.BoxGeometry(.03,.12,.38),FI(i%2?'#ff4fd8':'#5fe4ff',0,.3,1.6),Math.cos(a)*2.27,Math.sin(a)*2.27,0,1,[0,0,a]);})],
    giro:Array.from({length:12},(_,i)=>{const a=i*.5236;return seccion(new THREE.ConeGeometry(.07,.22,4),FI(i%3?'#9ff0ff':'#ff9ae8',0,.3,1.4),Math.cos(a)*1.72,Math.sin(a)*1.72,0,[1,1,.4],[0,0,a+Math.PI]);}),
    film:{geo:new THREE.CircleGeometry(1.9,40),modo:0}},
  // Cuatro circuitos de 4 o 5 aros: cada uno te lanza al siguiente y el último, a una azotea
  sitios(){const R=[],todos=[],limpio=(a,b)=>{const d=b.clone().sub(a),n=Math.ceil(d.length()/3);for(let i=1;i<n;i++)if(!huecoI(a.clone().addScaledVector(d,i/n).setY(a.y+d.y*i/n+1.6*Math.sin(3.1416*i/n)),1.15))return false;return true;},angulo=(a,b)=>a.angleTo(b);
    const sigue=(L,dir)=>{const p=L[L.length-1];if(L.length>=4){const fin=techosI.filter(t=>{const d=t.clone().setY(t.y+1.6).sub(p),h=Math.hypot(d.x,d.z);return h>11&&h<25&&d.y<3&&d.y>-9&&angulo(d,dir)<.56&&huecoI(t.clone().setY(t.y+1.9),1.4);}).sort((a,b)=>angulo(a.clone().sub(p),dir)-angulo(b.clone().sub(p),dir)).find(t=>limpio(p,t.clone().setY(t.y+2.2)));if(fin)return {L,fin};if(L.length>=5)return null;}
      if(++pasos>900)return null;for(const g of [0,.28,-.28,.5,-.5])for(const l of [21,18.5,23.5])for(const y of [0,3,-2.5,5.5]){const d=dir.clone().setY(0).normalize().applyAxisAngle(YY,g),q=p.clone().addScaledVector(d,Math.sqrt(l*l-y*y));q.y+=y;if(q.y<5||q.y>30||Math.abs(q.x)>92||Math.abs(q.z)>92||!huecoI(q,2.35)||L.some(o=>o.distanceTo(q)<15)||todos.some(o=>o.distanceTo(q)<13))continue;const v=q.clone().sub(p);if(angulo(v,dir)>.58||!limpio(p,q))continue;const r=sigue([...L,q],v.normalize());if(r)return r;}return null;};
    let pasos=0;const C=[];for(const y of [7.5,10.5])for(let i=-2;i<3;i++)for(let j=-3;j<3;j++)for(const v of [0,1])for(const s of [1,-1])C.push([v?new V(j*30+15,y,i*30):new V(i*30,y,j*30+15),v?new V(s,0,0):new V(0,0,s),rI()]);C.sort((a,b)=>a[2]-b[2]);
    for(const [p,d] of C){if(R.length>=4)break;if(!huecoI(p,2.35)||todos.some(o=>o.distanceTo(p)<32))continue;pasos=0;const r=sigue([p],d);if(!r)continue;todos.push(...r.L);R.push(r);}
    return R.flatMap(({L,fin},ci)=>L.map((p,ki)=>{const sa=(L[ki+1]||fin).clone().sub(p).setY(0).normalize(),en=ki?p.clone().sub(L[ki-1]).setY(0).normalize():sa,n=sa.clone().add(en).normalize();return [p,Math.atan2(n.x,n.z),{ci,ki,fin:ki===L.length-1?fin:null}];}));},
  nace(q){q.nor=new V(Math.sin(q.an),0,Math.cos(q.an));q.luz=0;},
  paso(q,dt,c){q.luz=Math.max(0,q.luz-dt*1.8);q.col.set('#39d5ff').lerp(cE.set('#ffffff'),q.luz*.7).multiplyScalar(.8+q.luz*1.6);partir(q,0,0,0,0,0,uT.value*(.5+q.luz*6),1+q.luz*.16,undefined,undefined,q.m.giro);
    const p=c.clone().setY(c.y-.35),s=p.sub(q.p),al=s.dot(q.nor),r2=s.lengthSq()-al*al;
    if(q.al!==undefined&&q.al*al<=0&&Math.abs(al-q.al)<3&&r2<4.6*q.e*q.e&&q.cd<=0&&vel.lengthSq()>2){q.cd=.6;usado('aro');this.impulso(q);}q.al=al;
    for(const b of balas){const o=b.obj.position.clone().sub(q.p),a1=o.dot(q.nor),a0=a1-b.vel.dot(q.nor)*dt;if(a0*a1<=0&&o.lengthSq()-a1*a1<4*q.e*q.e&&b.aro!==q){b.aro=q;b.vel.multiplyScalar(1.45);b.dano=Math.min(55,Math.round((b.dano||25)*1.35));q.luz=Math.max(q.luz,.6);fx({tp:12,p:b.obj.position,c:'#5fe4ff',s:.1,s1:.6,vida:.2});}}},
  // Con qué velocidad hay que salir para pasar por el siguiente aro, con la misma gravedad del juego
  tiro(a,b,h){const dx=b.x-a.x,dz=b.z-a.z,D=Math.hypot(dx,dz),T=D/h,dt=1/60;let lo=-14,hi=20;for(let k=0;k<16;k++){const m=(lo+hi)/2;let y=a.y,v=m;for(let t=0;t<T;t+=dt){v-=(v<0?G_BAJA:9.8)*dt;y+=v*dt;}y<b.y?lo=m:hi=m;}return new V(dx/T,(lo+hi)/2,dz/T);},
  impulso(q){const sg=q.ci!==undefined&&vel.dot(q.nor)>0&&(q.fin?q.fin.clone().setY(q.fin.y+.5):ingenios.find(o=>o.t==='aro'&&o.ci===q.ci&&o.ki===q.ki+1)?.p);const r=vel.length(),n=q.nor.clone().multiplyScalar(Math.sign(vel.dot(q.nor))||1),u=vel.clone().divideScalar(r||1).lerp(n,.45).normalize();vel.copy(u).multiplyScalar(Math.min(25,Math.max(r+7,17)));vel.y=Math.max(vel.y,1.5);enSuelo=0;manos.forEach(m=>{m.ancla=null;roce(m,.4,60);});q.luz=1;
    if(sg&&!manos.some(m=>m.red||m.ing)){const c=cabeza();vel.copy(this.tiro(c.setY(c.y-.35),sg,q.fin?THREE.MathUtils.clamp(Math.hypot(sg.x-q.p.x,sg.z-q.p.z)/1.15,8,14):Math.min(20,Math.max(16.5,r*.95))));const o=!q.fin&&ingenios.find(o=>o.t==='aro'&&o.ci===q.ci&&o.ki===q.ki+1);if(o)o.luz=1.4;else if(q.fin)sello('luz',q.fin.clone().setY(q.fin.y+.12),YY,2.2,2,'#5fe4ff');dirigir(1.6);} // el siguiente aro se enciende
    for(const k in recarga)recarga[k]=Math.max(0,recarga[k]-2);racha=relojJuego-rachaT<3.6?racha+1:1;rachaT=relojJuego;son('aro',null,.8+Math.min(3,racha)*.08);if(racha>=3){egida.v=120;curar(8*Math.min(4,racha));avisar('¡'+racha+' aros seguidos! Escudo lleno y vida');}
    for(let i=0;i<16;i++){const a=i*.393;fx({tp:11,p:q.p.clone().add(new V(q.nor.z*Math.cos(a),Math.sin(a),-q.nor.x*Math.cos(a)).multiplyScalar(1.9)),c:i%2?'#5fe4ff':'#ff9ae8',s:.18,vida:.45,vel:u.clone().multiplyScalar(9)});}}});
const DRON_Y=-.62;
definir('dron',{copiaY:2.3,n:'Dron de carga',w:0,c:'#ffb04a',ayuda:'cuélgate y dirígelo con la otra mano',r:.62,cy:0,alto:.7,vista:9000,lleva:1,libres:['aspas'],varias:{aspas:4},pose:{base:[0,0,0]},
  partes:{base:[seccion(new THREE.CapsuleGeometry(.24,.42,3,12),FI('#d9a441',.2,.4,0,20),0,0,0,[1,1,.72],[Math.PI/2,0,0]),seccion(new THREE.SphereGeometry(.17,12,8),FI('#151a26',.3,.12),0,.03,-.38),seccion(new THREE.SphereGeometry(.06,12,8),FI('#ff5a4a',0,.3,1.6),0,.03,-.53),seccion(new THREE.BoxGeometry(.44,.2,.5),FI('#6b5136',0,.85,0,8),0,-.25,.03),seccion(new THREE.BoxGeometry(.46,.03,.08),FI('#2a3040',.8,.4,0,13),0,-.25,.03,[1,7.2,1]),
      ...[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([a,b])=>[seccion(new THREE.CylinderGeometry(.025,.035,.62,8),FI('#2a3040',.7,.4,0,13),a*.3,.08,b*.3,1,[0,-Math.atan2(b,a),Math.PI/2]),seccion(new THREE.TorusGeometry(.27,.022,4,18),FI('#2a3040',.7,.4,0,13),a*.52,.13,b*.52,1,[Math.PI/2,0,0]),seccion(new THREE.CylinderGeometry(.045,.05,.1,10),FI('#8891a8',.8,.3,0,13),a*.52,.1,b*.52),seccion(new THREE.BoxGeometry(.05,.03,.05),FI(b<0?'#ff4fd8':'#39d5ff',0,.3,1.8),a*.72,.13,b*.72)]),
      ...[-1,1].map(s=>seccion(new THREE.CylinderGeometry(.014,.014,.34,6),FI('#2a3040',.8,.4,0,13),s*.2,-.47,.03)),seccion(new THREE.CapsuleGeometry(.03,.46,4,10),FI('#ff9a3c',0,.6,.25,18),0,-.64,.03,1,[0,0,Math.PI/2])],
    aspas:{geo:new THREE.CircleGeometry(.25,20),modo:4}},
  sitios(){const L=[];for(const [i,j] of [[-1,-1],[0,-1],[-1,0],[0,0],[1,-2],[-2,-1],[-2,0]])if(L.length<5&&j*30+30<58)L.push([new V(i*30+15,7.2,j*30+15),0]);return L;},
  nace(q){q.v=new V();q.s=rI()*120;q.asaP=new V();q.roto=0;q.bat=1;},
  ruta(q,s){const k=Math.floor(s/30)%4,u=(s%30)-15;return new V(q.casa.x+[u,15,-u,-15][k],q.casa.y+Math.sin(uT.value*.9+q.f)*.35,q.casa.z+[-15,u,15,-u][k]);},
  paso(q,dt){const m=manos.find(o=>o.ing===q);
    if(q.roto>0){q.roto-=dt;if(!q.no){q.v.y-=9*dt;q.p.addScaledVector(q.v,dt);}q.giro=(q.giro||0)+dt*9;if(!q.no&&Math.random()<.5)fx({tp:8,p:q.p,c:'#4a4a52',s:.3,s1:1,vida:.8,add:0,a:.5});if(q.roto<16.6&&!q.no){explosionChica(q.p);q.no={base:1,aspas:1};}if(q.roto<=0){q.no=null;q.p.copy(this.ruta(q,q.s));q.v.set(0,0,0);q.ap=0;q.giro=0;q.bat=1;}}
    else if(q.rm){const h=q.rm.r.manos?.[q.rm.h]?.g.position;if(h&&q.rm.r.ve){_pI.copy(h).setY(h.y-DRON_Y*q.e);q.v.copy(_pI).sub(q.p).multiplyScalar(8);q.p.addScaledVector(q.v,dt);}else q.rm=null;}
    else if(m){q.bat-=dt/9;const g=this.pide(q,m,dt),lim=q.p.y>58?-2:0;q.v.lerp(g.setY(g.y+lim),1-Math.exp(-dt*2.6));q.p.addScaledVector(q.v,dt);const n=chocar(q.p,.55);if(n){const w=q.v.dot(n);if(w<0)q.v.addScaledVector(n,-w);}q.asaP.copy(q.p).setY(q.p.y+DRON_Y*q.e);roce(m,.05,14);if(q.bat<.25&&Math.floor(q.bat*40)%4===0)fx({tp:11,p:q.p,c:'#ff5a4a',s:.2,vida:.2});if(q.bat<=0){avisar('El dron se quedó sin batería');soltarIngenio(m);}}
    else{q.bat=Math.min(1,q.bat+dt*.2);if(!q.extra)q.s=(q.s+dt*4.2)%120;const w=q.extra?q.casa.clone().setY(q.casa.y+Math.sin(uT.value+q.f)*.2):this.ruta(q,q.s),d=w.sub(q.p),l=d.length();q.v.lerp(d.multiplyScalar(l>1.5?Math.min(14,l*2)/l:2.4),Math.min(1,dt*3));q.p.addScaledVector(q.v,dt);}
    const h=Math.hypot(q.v.x,q.v.z);if(h>.6){let a=Math.atan2(-q.v.x,-q.v.z)-q.an;a=Math.atan2(Math.sin(a),Math.cos(a));q.an+=a*Math.min(1,dt*4);}
    this.inclina(q,dt);q.B.compose(q.p,_qI.setFromEuler(_eI.set(q.cx.x,q.an+(q.giro||0),q.cz.x,'YXZ')),_sI.setScalar(q.e*q.ap||.001));if(m||q.rm){_pI.set(0,DRON_Y*q.e,0);_sI.copy(_pI).applyQuaternion(_qI);q.B.elements[12]+=_pI.x-_sI.x;q.B.elements[13]+=_pI.y-_sI.y;q.B.elements[14]+=_pI.z-_sI.z;if(m){const e=posMano(m).sub(q.asaP).clampLength(0,1.6);q.B.elements[12]+=e.x;q.B.elements[13]+=e.y;q.B.elements[14]+=e.z;}} /* la barra se dibuja en tu mano, aunque el cuerpo venga un poco atrás */q.m.base.copy(q.B);q.obj.position.copy(q.p);if(!Array.isArray(q.m.aspas))q.m.aspas=[0,1,2,3].map(()=>new THREE.Matrix4());[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>partir(q,a*.52,.14,b*.52,-Math.PI/2,0,0,1,1,1,q.m.aspas[i]));},
  // Se inclina hacia donde acelera, como un aparato de hélices, y se endereza con un vaivén corto
  inclina(q,dt){q.cx??=new Muelle(0,2.2,.5);q.cz??=new Muelle(0,2.2,.5);(q.vl??=q.v.clone()).lerp(q.v,1-Math.exp(-dt*3.5));const c=Math.cos(q.an),s=Math.sin(q.an),ax=q.v.x-q.vl.x,az=q.v.z-q.vl.z,af=-ax*s-az*c,al=ax*c-az*s,vf=-q.v.x*s-q.v.z*c,t=(x,m)=>THREE.MathUtils.clamp(x,-m,m);q.cx.paso(t(-vf*.016-af*.060,.42),dt);q.cz.paso(t(-al*.060,.36),dt);},
  // La mano libre manda: estirada, vuela hacia ahí; junto al pecho, frena y flota
  pide(q,m,dt){const o=manos.find(w=>w!==m),g=new V();if(o?.pad){g.copy(o.grip.position).sub(camera.position);g.y+=.36;const l=g.length(),k=THREE.MathUtils.smoothstep(l,.26,.52);g.multiplyScalar(k*11.5/(l||1)).applyQuaternion(rig.quaternion);}else{g.set(0,0,-6).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion));g.y=0;}
    if((q.eT=(q.eT||0)-dt)<0){q.eT=.1;q.dv=g.length()>1?this.esquiva(q,g):null;}
    if(q.dv&&g.length()>1){const l=g.length();g.copy(q.dv).multiplyScalar(l*q.dv.k);}return g;},
  // Busca el rumbo libre más parecido al pedido, contando a la persona que cuelga debajo
  esquiva(q,g){const u=g.clone().normalize(),al=4+q.v.length()*.9,lado=new V(-u.z,0,u.x).normalize(),mide=d=>{let l=al;for(const [s,y] of [[0,0],[0,-1.9],[.75,-.8],[-.75,-.8]]){const w=rayar(q.p.clone().addScaledVector(lado,s).setY(q.p.y+y),d,l);if(w)l=Math.min(l,w.distance);}return l;};
    let mj=null,pm=-9;for(const [a,b] of [[0,0],[.45,0],[-.45,0],[0,.6],[.9,0],[-.9,0],[0,1.1],[1.4,.25],[-1.4,.25],[0,1.5]]){const d=u.clone().applyAxisAngle(YY,a),h=Math.hypot(d.x,d.z)||1,e=Math.min(1.5,Math.asin(THREE.MathUtils.clamp(d.y,-1,1))+b);d.set(d.x/h*Math.cos(e),Math.sin(e),d.z/h*Math.cos(e));const l=mide(d),n=l/al-(Math.abs(a)+b)*.32+(q.dv?.dot(d)||0)*.08;if(n>pm){pm=n;mj=d;mj.k=Math.min(1,Math.max(.12,(l-1)/(al-2)));}if(!a&&!b&&l>=al)break;}return mj;},
  asa:(q,p)=>p.distanceTo(_pI.copy(q.p).setY(q.p.y+DRON_Y*q.e)),
  toma(q,m){q.asaP.copy(q.p).setY(q.p.y+DRON_Y*q.e);manos.forEach(o=>{o.ancla=null;if(o!==m)return;soltarRed(o);});son('dron',q.p);pulso(m,.5,80);envI(q,'asir',{h:manos.indexOf(m)});avisar('Estira la mano libre: el dron vuela hacia ahí\nMano al pecho: se detiene');},
  suelta(q,m){vel.copy(q.v).add(m.hv?m.hv.clone().multiplyScalar(-.35):new V()).clampLength(0,20);envI(q,'suelta',{v:A2(q.v)});},
  golpe(q,imp,mio){if(q.roto>0)return;usado('dron');q.roto=18;q.v.copy(imp).clampLength(0,5);for(const m of manos)if(m.ing===q)soltarIngenio(m);q.rm=null;son('metal',q.p);chispas(q.p,'#ffcf6a',14,6,.1);if(mio){envI(q,'cae',{d:A2(q.v)});soltarBalas(q.p);if(Math.random()<.45)soltarPremio(q.p.clone(),0,['escopeta','metralleta','pistola'][Math.floor(Math.random()*3)]);}},
  red(q,d){if(d.a==='cae')this.golpe(q,new V().fromArray(d.d),false);}});
function explosionChica(p){fogonazo(p,'#ff9a3c',5,10,.3);for(let i=0;i<10;i++)fx({tp:i%2?7:8,p:p.clone().add(alAzar(.3)),c:i%2?'#ff8a2a':'#5a5a62',s:.3,s1:.9,vida:.5,vel:alAzar(3),add:i%2?.6:0,a:.7});son('explosion_chica',p,.7);}

// ===== REINO DEL ALBA: ballesta de asedio y campana que cura =====
const PIVB=.47,EB=.55; // la cabeza va a unos 80 cm del suelo: el arco queda por debajo de la vista. EB: tamaño del arco
definir('balista',{n:'Ballesta de asedio',w:1,c:'#ffc56a',ayuda:'agárrala por detrás',r:0,cy:.45,alto:.5,libres:['arma','virote'],solidos:[[0,.19,0,.26,.38,.26]],pose:{base:[0,0,0],arma:[0,PIVB,0],virote:[0,PIVB+.13,-.1]},
  partes:(()=>{const ma=FI('#6b4a2c',0,.8,0,8),mo=FI('#4a3220',0,.85,0,14),hi=FI('#4a4e57',.95,.38,0,13),br=FI('#b07a35',1,.3,0,13),cu=FI('#e6d9b8',0,.9,0,18);const T=(p,a,b,m,l=8)=>seccion(tuboF(p,a,b,l,14),m);
    return {base:[...[0,1,2].map(i=>{const a=i*2.094+.52;return T([[Math.cos(a)*.05,.36,Math.sin(a)*.05],[Math.cos(a)*.22,.17,Math.sin(a)*.22],[Math.cos(a)*.38,.02,Math.sin(a)*.38]],.042,.032,mo);}),seccion(new THREE.CylinderGeometry(.055,.075,.38,14),ma,0,.21,0),seccion(new THREE.TorusGeometry(.076,.015,8,24),hi,0,.375,0,1,[Math.PI/2,0,0]),seccion(new THREE.TorusGeometry(.16,.013,8,24),hi,0,.18,0,1,[Math.PI/2,0,0]),seccion(new THREE.SphereGeometry(.055,14,10),br,0,.415,0)],
      arma:[seccion(new THREE.BoxGeometry(.17,.15,1.9),ma,0,0,.02),seccion(new THREE.BoxGeometry(.05,.03,1.75),hi,0,.085,-.02),seccion(new THREE.BoxGeometry(.22,.19,.2),hi,0,0,-.82),T([[0,.02,-.86],[.45,.03,-.84],[.82,.02,-.66],[1.0,0,-.42]],.075,.035,mo),T([[0,.02,-.86],[-.45,.03,-.84],[-.82,.02,-.66],[-1.0,0,-.42]],.075,.035,mo),...[-1,1].flatMap(s=>[seccion(new THREE.TorusGeometry(.055,.02,6,14),hi,s*.42,.03,-.845,1,[0,1.57,0]),seccion(new THREE.SphereGeometry(.05,10,8),br,s*1.0,0,-.42)]),...[-1,1].map(s=>T([[s*1.0,0,-.42],[s*.5,.05,-.02],[0,.09,.32]],.011,.011,cu,5)),
        seccion(new THREE.CylinderGeometry(.15,.15,.05,16),br,.14,0,.62,1,[0,0,Math.PI/2]),...[0,1,2,3].map(i=>seccion(new THREE.CylinderGeometry(.012,.012,.34,6),hi,.18,0,.62,1,[i*.785,0,0])),seccion(new THREE.CapsuleGeometry(.032,.36,4,12),FI('#5a2f22',0,.75,0,16),0,.0,1.04,1,[0,0,Math.PI/2]),...[-1,1].map(s=>seccion(new THREE.BoxGeometry(.03,.05,.16),hi,s*.09,0,.97)),seccion(new THREE.BoxGeometry(.02,.14,.02),br,0,.17,-.8),seccion(new THREE.TorusGeometry(.04,.008,6,16),br,0,.2,.55)],
      virote:[seccion(new THREE.CylinderGeometry(.034,.034,1.7,9),ma,0,0,0,1,[Math.PI/2,0,0]),seccion(new THREE.ConeGeometry(.085,.34,4),hi,0,0,-1.0,1,[-Math.PI/2,0,0]),...[0,1,2].map(i=>seccion(new THREE.BoxGeometry(.012,.22,.3),FI('#b1342c',0,.85,0,18),Math.sin(i*2.094)*.09,Math.cos(i*2.094)*.09,.68,1,[0,0,-i*2.094]))]};})(),
  sitios(){return [...esparcir(callesI,4,34).map(p=>[p,p.eje?Math.PI/2:0]),...esparcir(techosI.filter(p=>p.y<34),6,26).map(p=>[p,rI()*6.28])];},
  nace(q){q.q=new THREE.Quaternion().setFromAxisAngle(YY,q.an);q.carga=1;q.pat=0;q.co=0;},
  piv:q=>new V(q.p.x,q.p.y+PIVB*q.e,q.p.z),asaDe(q){return new V(0,0,1.04*EB*q.e).applyQuaternion(q.q).add(this.piv(q));},
  asa(q,p){return Math.max(0,p.distanceTo(this.asaDe(q))-.12);},
  paso(q,dt){const m=manos.find(o=>o.ing===q),pv=this.piv(q);if(q.carga<1){const a=q.carga;q.carga=Math.min(1,a+dt/1.35);if(q.carga>=1){son('carga_mete',pv,.9);if(m)pulso(m,.35,50);}}q.pat*=Math.exp(-dt*9);
    let co=0;if(m){const f=pv.clone().sub(posMano(m)),l=f.length();if(l>1.5*q.e||l<.14){soltarIngenio(m);}else{co=THREE.MathUtils.clamp(l/q.e-1.04*EB,-.3,.25);f.divideScalar(l);f.y=THREE.MathUtils.clamp(f.y,-.5,.92);const h=Math.hypot(f.x,f.z)||1,k=Math.sqrt(1-f.y*f.y)/h;f.x*=k;f.z*=k;q.q.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.asin(f.y),Math.atan2(-f.x,-f.z),0,'YXZ')),1-Math.exp(-dt*22));}}
    q.co+=(co-q.co)*Math.min(1,dt*20);q.B.compose(q.p,_qI.setFromAxisAngle(YY,q.an),_sI.setScalar(q.e*(q.ap||.001)));q.m.base.copy(q.B);const y=PIVB*q.e*q.ap,A=q.m.arma.compose(_pI.set(q.p.x,q.p.y+y,q.p.z).addScaledVector(new V(0,0,1).applyQuaternion(q.q),(q.pat*.12+q.co)*q.e),q.q,_sI.setScalar(EB*q.e*(q.ap||.001)));q.no=q.carga<1?{virote:1}:null;q.m.virote.makeTranslation(0,.13,-.12).premultiply(A);},
  toma(q,m){son('toca_tierra',q.p,.4);pulso(m,.35,50);avisar('Mueve la mano para apuntar. Gatillo: disparar');},
  gatillo(q,m,nuevo){if(!nuevo)return;if(q.carga<1){pulso(m,.2,30);son('seco',null,.6);return;}q.carga=0;q.pat=1;pulso(m,1,130);const d=new V(0,0,-1).applyQuaternion(q.q),p=this.piv(q).addScaledVector(d,1.15*EB*q.e);p.y+=.08;volarVirote(p,d,true);envI(q,'virote',{p:A2(p),d:F3(d.toArray())});},
  red(q,d){if(d.a==='virote'){const v=new V().fromArray(d.d);q.q.setFromUnitVectors(new V(0,0,-1),v);q.carga=0;volarVirote(new V().fromArray(d.p),v,false);}}});
// El virote atraviesa el aire, golpea fuerte y, si da en un muro, queda clavado: se puede pisar, trepar y enredar
function volarVirote(p,d,mio){
  const o=new THREE.Mesh(INGENIOS.balista.mallas.virote.geometry,matFisV),v=d.clone().multiplyScalar(56),pos=p.clone();scene.add(o);son('ballesta',p);for(let i=0;i<8;i++)fx({tp:8,p,c:'#cfc4ae',s:.15,s1:.6,vida:.4,vel:d.clone().multiplyScalar(3+i).add(alAzar(1)),add:0,a:.4});
  let cr=EB;const pon=()=>{cr=Math.min(1,cr+.06);o.scale.setScalar(cr);o.position.copy(pos).addScaledVector(d,-1.05*cr);o.quaternion.setFromUnitVectors(new V(0,0,-1),d);};pon();
  objHab.push({t:2.6,paso(t,dt){v.y-=6*dt;const l=v.length()*dt;d.copy(v).normalize();const w=rayar(pos,d,l+.02),lim=w?w.distance:l,li=new THREE.Line3(pos.clone(),pos.clone().addScaledVector(d,l));fx({tp:0,p:pos,c:'#ffe2a8',s:.10,vida:.22});
    if(mio){const g=cosas.find(k=>{const q=li.closestPointToPoint(k.obj.position,true,new V());return q.distanceTo(k.obj.position)<k.r&&q.distanceTo(pos)<=lim;});if(g)acertar(g,d.clone().multiplyScalar(14));const b=tocaEnemigo(li,lim),r=!b&&tocaRival(li,lim);if(b){herirBot(b,55);b.empuje=(b.empuje||new V()).copy(d).setY(0).multiplyScalar(13*REGLA.empuje());b.vel.y=4;}if(r)golpear(55,d.clone().multiplyScalar(9));if(b||r||g){son('virote',pos);golpeFx(pos.clone().addScaledVector(d,l*.5),'#ffd27a');this.t=0;return;}}
    if(w&&w.distance<=l){pos.copy(w.point);clavarVirote(o,pos,caraDe(w,d),d,mio);this.fin=()=>{};this.t=0;return;}pos.addScaledVector(d,l);pon();},fin(){scene.remove(o);}});
}
function clavarVirote(o,p,n,d,mio){
  const e=Math.abs(n.y)>.6?'y':Math.abs(n.x)>Math.abs(n.z)?'x':'z',s=Math.sign(n[e])||1,a=new V();a[e]=s;const c=p.clone().addScaledVector(a,.72),t={x:.24,y:.24,z:.24};t[e]=1.75;son('virote',p);marcar('tierra',p,1);for(let i=0;i<9;i++)fx({tp:i%2?11:8,p:p.clone().addScaledVector(a,.1),c:'#d8ccb4',s:.12,s1:i%2?0:.6,vida:.4,vel:a.clone().multiplyScalar(3).add(alAzar(2.5)),g:6,add:i%2?1:0,a:.6});
  o.position.copy(c);o.quaternion.setFromUnitVectors(new V(0,0,1),a);if(c.distanceTo(cabeza())<.9||mio&&botsE().some(b=>centroBot(b).distanceTo(c)<.6))c.addScaledVector(a,.02);
  const b=caja(c.x,c.y,c.z,t.x,t.y,t.z,'#6b4a2b',false,true,true);b.oculto=b.temporal=true;b.tipo=4;const h={t:16,paso(t){if(b.ido&&this.t>.3)this.t=.3;if(this.t<.3)o.scale.setScalar(Math.max(.01,this.t/.3));},fin(){scene.remove(o);if(!b.ido)quitarCaja(b);}};b.alRomper=h;objHab.push(h);
}
definir('campana',{n:'Campana del alba',w:1,c:'#ffcf6a',ayuda:'golpéala: cura y empuja',r:.55,cy:1.62,alto:1.5,libres:['bronce'],solidos:[[-.78,1.25,0,.2,2.5,.24],[.78,1.25,0,.2,2.5,.24]],pose:{base:[0,0,0],bronce:[0,2.24,0]},
  partes:(()=>{const pi=FI('#a99a80',0,.9,0,22),ma=FI('#5b3d24',0,.8,0,8),hi=FI('#4a4e57',.95,.38,0,13),te=FI('#8a4630',0,.8,0,9),br=FI('#c98a3a',1,.24,0,13);
    return {base:[seccion(new THREE.BoxGeometry(2,.16,.8),pi,0,.08,0),...[-1,1].flatMap(s=>[seccion(new THREE.BoxGeometry(.34,.34,.42),pi,s*.78,.3,0),seccion(new THREE.BoxGeometry(.17,2.2,.2),ma,s*.78,1.4,0),seccion(new THREE.BoxGeometry(.09,.62,.1),ma,s*.56,2.18,0,1,[0,0,s*.8])]),seccion(new THREE.BoxGeometry(1.95,.17,.22),ma,0,2.42,0),...[-1,1].map(s=>seccion(new THREE.BoxGeometry(2.15,.07,.62),te,0,2.72,s*.25,1,[s*.62,0,0])),seccion(new THREE.BoxGeometry(2.2,.08,.1),ma,0,2.9,0),seccion(new THREE.SphereGeometry(.07,10,8),br,-1.1,2.92,0),seccion(new THREE.SphereGeometry(.07,10,8),br,1.1,2.92,0)],
      bronce:[seccion(new THREE.LatheGeometry([[.001,-.10],[.12,-.11],[.21,-.17],[.25,-.30],[.27,-.52],[.31,-.72],[.40,-.88],[.49,-.98],[.50,-1.02],[.45,-1.03],[.36,-.93],[.26,-.75],[.22,-.52],[.001,-.24]].map(p=>new THREE.Vector2(...p)),36),br),seccion(new THREE.TorusGeometry(.275,.016,6,36),FI('#e8b45a',1,.2,0,13),0,-.5,0,1,[Math.PI/2,0,0]),seccion(new THREE.TorusGeometry(.36,.018,6,36),FI('#e8b45a',1,.2,0,13),0,-.82,0,1,[Math.PI/2,0,0]),seccion(new THREE.TorusGeometry(.07,.028,8,16),hi,0,-.04,0),seccion(new THREE.CylinderGeometry(.016,.016,.62,6),hi,0,-.6,0),seccion(new THREE.SphereGeometry(.085,12,10),hi,0,-.95,0)]};})(),
  sitios(){return [...esparcir(callesI.slice(),4,40).map(p=>[p,p.eje?Math.PI/2:0]),...esparcir(techosI.filter(p=>p.y<30).slice(),5,30).map(p=>[p,Math.floor(rI()*2)*1.5708])];},
  nace(q){q.a=q.va=0;},
  paso(q,dt){q.va+=(-26*q.a-1.1*q.va)*dt;q.a+=q.va*dt;partir(q,0,2.24,0,q.a,0,0,1,1,1,q.m.bronce);if(q.cd<=0&&Math.random()<.05)fx({tp:14,p:q.obj.position.clone().add(alAzar(.5)),c:'#ffe2a0',s:.13,vida:.6});
    for(const m of manos)if(m.pad){const l=posMano(m).distanceTo(q.obj.position);if(l<.56*q.e){const v=m.vel.length();if(v>1.3&&!(m.camp>relojJuego)){m.camp=relojJuego+.4;pulso(m,Math.min(1,.4+v*.1),110);this.golpe(q,m.vel,true);}}}},
  golpe(q,imp,mio){const z=new V(0,0,1).applyAxisAngle(YY,q.an);q.va+=Math.sign(-imp.dot(z)||1)*Math.min(6,2.4+imp.length()*.5);if(q.cd>0){son('metal',q.obj.position,.5);return;}q.cd=9;usado('campana');if(mio)envI(q,'tan',{v:+q.va.toFixed(2)});this.onda(q,mio,mio);},
  onda(q,mio,amigo){const p=q.obj.position;son('campana',p);for(let i=0;i<3;i++)luego(i*.16,()=>{const o=new THREE.Mesh(INGENIOS.campana.aro,auraDe(i?'#ffcf6a':'#fff2cc',.9));o.position.copy(p);o.rotation.x=Math.PI/2;scene.add(o);objHab.push({t:.75,paso(t){const k=t/.75;o.scale.set(1+k*11,1+k*11,1+k*3);o.material.uniforms.o.value=.9*(1-k);},fin(){scene.remove(o);o.material.dispose();}});});fogonazo(p,'#ffcf6a',7,20,.6);sello('luz',suelo(p).setY(suelo(p).y+.12),YY,3.2,1.2,'#ffcf6a');
    const l=cabeza().distanceTo(p);if(amigo&&l<13&&muerto<=0)curar(40);if(l<16)manos.forEach(m=>roce(m,.3*(1-l/16),160));if(mio){for(const b of bots)if(b.obj.visible&&b.eq===yo.eq&&b.obj.position.distanceTo(p)<13)b.vida=Math.min(b.max||b.vida+40,b.vida+40);for(const b of botsE())if(centroBot(b).distanceTo(p)<11)herirBot(b,14);for(const r of rivales())if(pechoR(r).distanceTo(p)<11)conR(r,()=>golpear(14,pechoR(r).sub(p).setLength(12)));empujarBots(p,11,15);}},
  red(q,d){if(d.a==='tan'){q.va+=d.v;q.cd=9;this.onda(q,false,esAliado(R));}}});
INGENIOS.campana.aro=new THREE.TorusGeometry(1,.09,8,64);

// ===== GLACIAR ETERNO: géiser que te eleva y carámbanos que se derrumban =====
definir('geiser',{n:'Géiser helado',w:2,c:'#9fe8ff',ayuda:'písalo o dispárale',r:.75,cy:.35,alto:1.1,vista:12000,
  partes:{base:[...Array.from({length:11},(_,i)=>{const a=i*.571,r=1.12+.1*Math.sin(i*5);return seccion(geoPiedra(1,i+3),FI(i%3?'#cfe9f7':'#8fc4e2',.05,.28,0,24),Math.cos(a)*r,.12,Math.sin(a)*r,[.34,.24+.16*((i*5)%3),.30],[i,i*2,0]);}),...Array.from({length:7},(_,i)=>{const a=i*.9+.3;return seccion(new THREE.ConeGeometry(.12,.55+.2*(i%3),5),FI('#d8f2ff',.05,.15,.04,24),Math.cos(a)*1.25,.3,Math.sin(a)*1.25,1,[Math.sin(a)*.5,0,-Math.cos(a)*.5]);}),seccion(new THREE.CircleGeometry(1,28),FI('#0c3a58',.1,.2,.12,24),0,.05,0,1,[-Math.PI/2,0,0]),...Array.from({length:5},(_,i)=>seccion(new THREE.BoxGeometry(.05,.02,.75),FI('#9ff0ff',0,.3,1.5),Math.cos(i*1.257)*.42,.065,Math.sin(i*1.257)*.42,1,[0,-i*1.257+1.57,0]))]},
  sitios(){return esparcir(callesI,9,24).map(p=>[p,0]);},
  nace(q){q.av=0;q.ch=0;},
  paso(q,dt,c){const h=Math.hypot(c.x-q.p.x,c.z-q.p.z);
    if(q.av>0){q.av-=dt;for(let i=0;i<2;i++)fx({tp:11,p:q.p.clone().add(new V((Math.random()-.5)*1.4,.1,(Math.random()-.5)*1.4)),c:'#dff6ff',s:.12,vida:.4,vel:new V(0,3+Math.random()*3,0)});if(h<4)manos.forEach(m=>roce(m,.12,20));if(q.av<=0)this.chorro(q);}
    else if(q.cd<=0&&q.ch<=0){if(h<1.05*q.e&&c.y-q.p.y<2.1&&c.y>q.p.y&&muerto<=0)this.avisa(q,true);else if(mando0())for(const b of bots)if(b.obj.visible&&Math.hypot(b.obj.position.x-q.p.x,b.obj.position.z-q.p.z)<.9*q.e&&Math.abs(b.obj.position.y-q.p.y)<1){this.avisa(q,true);break;}}
    if(q.ch>0){q.ch-=dt;const al=21*q.e;if(h<1.45*q.e&&c.y>q.p.y-.2&&c.y<q.p.y+al+2&&muerto<=0){const k=Math.max(0,(c.y-q.p.y)/al),w=17.5*Math.sqrt(Math.max(0,1-k*k*.97));vel.y=Math.max(vel.y,Math.min(vel.y+70*dt,w));enSuelo=0;manos.forEach(m=>{m.ancla=null;roce(m,.10,14);});dirigir();const d=new V(q.p.x-c.x,0,q.p.z-c.z);vel.addScaledVector(d,dt*.9*(1-Math.min(1,gestoVuelo().q.length()*2)));}
      if(mando0())for(const b of bots)if(b.obj.visible&&Math.hypot(b.obj.position.x-q.p.x,b.obj.position.z-q.p.z)<1.3*q.e&&b.obj.position.y<q.p.y+al*.8)b.vel.y=Math.max(b.vel.y,12);
      if(Math.random()<.8){const y=Math.random()*al;fx({tp:2,p:q.p.clone().add(new V((Math.random()-.5)*1.8,y,(Math.random()-.5)*1.8)),c:'#eefaff',s:.16,vida:.9,vel:new V((Math.random()-.5)*4,7,(Math.random()-.5)*4),g:7});fx({tp:8,p:q.p.clone().setY(q.p.y+al*.95).add(alAzar(1.2)),c:'#e4f4ff',s:.6,s1:2,vida:.8,vel:alAzar(2.4),add:0,a:.35});}}},
  avisa(q,mio){q.av=.42;usado('geiser');son('cruje',q.p);if(mio)envI(q,'av');},
  chorro(q){q.ch=2.7;q.cd=6;son('geiser',q.p.clone().setY(q.p.y+4));fogonazo(q.p.clone().setY(q.p.y+1),'#bfe8ff',7,16,.5);onda(q.p,'#cfefff',3);const m=new THREE.Mesh(geoChorro,matColumna('#a9dcf2'));m.position.copy(q.p);scene.add(m);q.D.columnas.push(m);objHab.push({t:2.75,paso(t){const k=Math.max(.01,Math.min(1,t*5,(2.75-t)*2.6));m.scale.set(q.e*(.5+.5*k),21*q.e*Math.min(1,t*3.4),q.e*(.5+.5*k));if(k<1&&t>1)m.scale.x=m.scale.z=q.e*k;},fin(){scene.remove(m);}});},
  golpe(q,imp,mio){if(q.cd<=0&&q.av<=0&&q.ch<=0)this.avisa(q,mio);},red(q,d){if(d.a==='av'&&q.av<=0)this.avisa(q,false);}});
INGENIOS.geiser.columnas=[];const geoChorro=new THREE.CylinderGeometry(1.35,.7,1,22,14,true).translate(0,.5,0);
definir('carambano',{n:'Carámbano gigante',w:2,c:'#bfe8ff',ayuda:'dispárale y caerá',r:.62,cy:-1.0,alto:1.6,vista:9000,copiaY:4.6,
  partes:{base:[[0,0,2.5,.34],[.3,.12,1.5,.2],[-.28,.2,1.7,.22],[.1,-.32,1.2,.17],[-.12,-.24,.9,.14]].flatMap(([x,z,l,r],i)=>[seccion(new THREE.ConeGeometry(r,l,8,5),FI(i%2?'#a8dcf6':'#cdeeff',.12,.05,.16,24),x,-l/2,z,1,[Math.PI,i,0]),seccion(new THREE.ConeGeometry(r*.45,l*.8,6),FI('#7fd0ff',.1,.06,.45,24),x,-l*.42,z,1,[Math.PI,i*2,0])]).concat([seccion(geoPiedra(1,4),FI('#e6f5fd',0,.4,0,7),0,-.02,0,[.62,.16,.5])])},
  sitios(){const L=[];for(const b of cajas)if((b.grupo?.n==='Puente'||b.grupo?.n==='Vía elevada')&&b.max.y-b.min.y>.2){const c=b.getCenter(new V()),w=b.max.x-b.min.x,d=b.max.z-b.min.z,g=w>d;for(const u of [-.3,.3]){const p=new V(c.x+(g?u*w:0),b.min.y+.02,c.z+(g?0:u*d));if(Math.abs(p.x)<100&&Math.abs(p.z)<100&&huecoI(p.clone().setY(p.y-1.6),1.1))L.push(p);}}
    for(const g of OBJ)if(g.n==='Balcón'){const b=g.partes.find(o=>o.v===undefined);if(!b||b.min.y>15||b.min.y<6.5)continue;const c=b.getCenter(new V());if(Math.abs(c.x)<92&&Math.abs(c.z)<92&&huecoI(c.clone().setY(b.min.y-1.7),1))L.push(new V(c.x,b.min.y+.02,c.z));}return esparcir(L,16,13).map(p=>[p,rI()*6]);},
  nace(q){q.est=0;q.te=0;q.dy=0;q.vy=0;},entra(q){this.nace(q);},sale(q){if(q.pin){if(!q.pin.ido)quitarCaja(q.pin);q.pin=null;}},
  paso(q,dt){q.te-=dt;let s=1;
    if(q.est===1){if(q.te<=0){q.est=2;q.vy=1;}}
    else if(q.est===2){q.vy+=20*dt;q.dy-=q.vy*dt;fx({tp:2,p:q.p.clone().setY(q.p.y+q.dy-1),c:'#eefaff',s:.12,vida:.5,g:3});if(q.p.y+q.dy-2.5*q.e<=q.piso){q.dy=q.piso-q.p.y+2.2*q.e;q.est=3;q.te=11;this.impacto(q);}}
    else if(q.est===3){if(q.te<=0||q.pin?.ido){if(q.pin&&!q.pin.ido)quitarCaja(q.pin);q.pin=null;q.est=4;q.te=12;const p=new V(q.p.x,q.piso+1,q.p.z);for(let i=0;i<12;i++)escombro(p.clone().add(alAzar(.6)),'#bfe6f8',alAzar(4).setY(3));son('toca_hielo',p,.8);}}
    else if(q.est===4){s=.001;q.dy=0;if(q.te<=0)q.est=5,q.te=2;}else if(q.est===5){s=Math.max(.02,1-q.te/2);if(q.te<=0)q.est=0;}
    q.roto=q.est;const te=q.est===1?Math.sin(uT.value*70)*.025:0;partir(q,te,q.dy/q.e,te*.6,0,0,te,s,s,s,q.m.base);q.obj.position.set(q.p.x,q.p.y+q.dy-1.0*q.e,q.p.z);},
  golpe(q,imp,mio){if(q.est)return;usado('carambano');if(mio)envI(q,'cae');q.mio=mio;q.est=1;q.te=.22;q.piso=suelo(new V(q.p.x,q.p.y-1.9*q.e-.6,q.p.z)).y;son('cruje',q.p);for(let i=0;i<8;i++)fx({tp:11,p:q.p.clone().add(alAzar(.3)),c:'#e6f8ff',s:.12,vida:.5,vel:alAzar(2.4),g:7});},
  impacto(q){const p=new V(q.p.x,q.piso+.3,q.p.z);son('toca_hielo',p);son('bloque',p,.8);fogonazo(p,'#bfe8ff',8,16,.4);onda(p,'#cfefff',3.4);emitir('hielo',p,14,6);for(let i=0;i<10;i++)escombro(p.clone().add(alAzar(.5)),'#cfeefb',alAzar(6).setY(5));const l=p.distanceTo(cabeza());if(l<12)manos.forEach(m=>pulso(m,(1-l/12)*.7,120));
    if(q.mio){golpeBase(p.clone().setY(p.y+.6),2.7,55,new Set([q.blanco]),false,0);for(const b of botsE())if(b.obj.position.distanceTo(p)<3)b.congelado=2.2;crearZona('hielo',new V(p.x,q.piso,p.z),2.6);if(l<1.5&&yoVulnerable())recibirDano(20,cabeza().sub(p).setLength(4));}
    const c=cabeza();if(Math.hypot(c.x-p.x,c.z-p.z)>.75||c.y>p.y+2.6){q.pin=caja(p.x,q.piso+1.0,p.z,.62,2,.62,'#bfe6f8',false,true,true);q.pin.oculto=q.pin.temporal=true;q.pin.tipo=9;q.pin.alRomper={set t(v){q.te=0;}};}},
  red(q,d){if(d.a==='cae')this.golpe(q,new V(),false);}});

// ===== FORJA INFERNAL: fragua que enciende tu arma y rocas ardientes para lanzar =====
definir('fragua',{n:'Fragua viva',w:3,c:'#ff8a2a',ayuda:'mete tu arma o saca una brasa',r:0,cy:1.1,alto:1.9,solidos:[[0,.45,-.1,1.5,.9,1.1],[0,1.7,-.52,1.3,1.7,.34],[1.35,.4,.2,.5,.8,.4]],
  partes:{base:(()=>{const pi=FI('#85756a',0,.95,0,21),hi=FI('#5a5e68',.9,.42,0,13),br=FI('#ff4a08',0,.8,.62),bn=FI('#7a1c04',0,.9,.35),ma=FI('#6a4630',0,.85,0,14);
      return [seccion(new THREE.BoxGeometry(1.5,.84,1.1),pi,0,.42,-.1),seccion(new THREE.BoxGeometry(1.62,.12,1.22),pi,0,.88,-.1),seccion(new THREE.BoxGeometry(1.3,1.5,.36),pi,0,1.65,-.52),seccion(new THREE.CylinderGeometry(.22,.62,.6,4,1),pi,0,2.6,-.52,1,[0,.785,0]),seccion(new THREE.CylinderGeometry(.16,.2,.7,10),hi,0,3.1,-.52),seccion(new THREE.TorusGeometry(.46,.07,8,30),hi,0,.98,.06,[1.15,.85,1],[Math.PI/2,0,0]),
        ...Array.from({length:20},(_,i)=>{const a=i*2.4,r=.09*Math.sqrt(i);return seccion(geoPiedra(0,i),i%3?br:bn,Math.cos(a)*r*1.1,.98+.05*((i*7)%3),.06+Math.sin(a)*r*.8,.085+.02*(i%3),[i,i*2,0]);}),
        ...[-2,-1,0,1,2].map(i=>seccion(new THREE.BoxGeometry(.07,.42-.05*Math.abs(i),.03),FI('#ff4a08',0,.7,.6),i*.12,1.5,-.335)),...[-1,1].map(s=>seccion(new THREE.BoxGeometry(.8,.05,.06),hi,0,1.5+s*.25,-.32)),seccion(new THREE.CylinderGeometry(.26,.30,.42,12),ma,1.35,.21,.2),seccion(new THREE.BoxGeometry(.22,.12,.18),hi,1.35,.47,.2),seccion(new THREE.BoxGeometry(.13,.14,.13),hi,1.35,.58,.2),seccion(new THREE.BoxGeometry(.24,.16,.46),hi,1.35,.72,.2),seccion(new THREE.ConeGeometry(.09,.32,12),hi,1.35,.74,-.18,[1,1,.8],[-Math.PI/2,0,0]),seccion(new THREE.CylinderGeometry(.02,.022,.4,8),ma,1.38,.83,.24,1,[0,.5,Math.PI/2]),seccion(new THREE.BoxGeometry(.1,.1,.17),hi,1.2,.85,.32,1,[0,.5,0])];})()},
  sitios(){return [...esparcir(callesI,3,44),...esparcir(techosI.filter(p=>p.y<30),4,34)].map(p=>[p,p.eje?Math.PI/2:Math.floor(rI()*4)*1.5708]);},
  nace(q){q.br=enLocal(q,0,1,0);q.cal=0;q.n0=1;q.rt=0;},
  // Con la mano vacía: las brasas se avivan al acercarla y el agarre saca una para lanzarla
  asa:(q,p)=>q.n0>0?Math.max(0,p.distanceTo(q.br)-.10):9,
  toma(q,m){INGENIOS.brasero.toma(q,m);chispas(q.br,'#ffb04a',14,5,.10);fogonazo(q.br,'#ff8a2a',4,8,.3);avisar('Brasa en la mano: suéltala con impulso para lanzarla');},
  suelta(q,m){INGENIOS.brasero.suelta(q,m);},
  paso(q,dt,c){if(q.ap<1)return;q.br.copy(enLocal(q,0,1.02,.06));if(!q.n0&&(q.rt+=dt)>2.5){q.n0=1;son('toca_fuego',q.br,.3);}
    let cer=0;for(const m of manos)if(m.pad&&!m.arma&&!m.poder&&!m.red&&!m.ing&&!m.disco){const k=1-THREE.MathUtils.smoothstep(posMano(m).distanceTo(q.br),.3,.95);if(k>.02){cer=Math.max(cer,k);roce(m,.04+k*.20,Math.round(50-k*30));}}q.cer=(q.cer||0)+(cer-(q.cer||0))*Math.min(1,dt*6);
    if(q.cer>.05){luz(q.br.clone().setY(q.br.y+.3),'#ff8a2a',q.cer*3.2,6);if(Math.random()<q.cer*.6)fx({tp:11,p:q.br.clone().add(alAzar(.25)),c:'#ffd27a',s:.08,vida:.7,vel:new V((Math.random()-.5)*1.2,1.8+q.cer*2,(Math.random()-.5)*1.2)});}if(c.distanceToSquared(q.p)<900)luz(q.br.clone().setY(q.br.y+.5),'#ff7a22',2.2+q.cal*3+.4*Math.sin(uT.value*9+q.f),8);if(Math.random()<.10+q.cal*.5)fx({tp:11,p:q.br.clone().add(alAzar(.3)),c:'#ffb04a',s:.09,vida:.9,vel:new V((Math.random()-.5)*.8,1.6+Math.random()*1.6,(Math.random()-.5)*.8)});
    let a=null;for(const m of manos)if(m.arma&&(FUEGO[m.arma.tipo]||m.arma.espada)&&m.arma.tipo!=='cohete'&&!(m.arma.ascua>19)){const o=m.arma.obj,f=m.arma.espada?punto(o,.85):o.position.clone().addScaledVector(apunta(m),.42);if(new THREE.Line3(posMano(m),f).closestPointToPoint(q.br,true,new V()).distanceTo(q.br)<.44)a=m;}
    if(a){if(q.cal===0)son('fragua',q.br);q.cal=Math.min(1,q.cal+dt/.75);roce(a,.1+q.cal*.2,18);if(q.cal>=1){q.cal=0;usado('fragua');a.arma.ascua=30;son('toca_fuego',q.br);chispas(q.br,'#ffb04a',22,6,.12);fogonazo(q.br,'#ff8a2a',8,14,.4);pulso(a,.8,120);avisar('Arma al rojo: +30 % de daño durante 30 segundos');}}else q.cal=Math.max(0,q.cal-dt*1.5);}});
// Arma al rojo: brilla, suelta chispas y quema
function pasoAscuas(dt){for(const a of armas)if(a.ascua>0){a.ascua-=dt;if(!a.dueno){if(!a.funda)continue;}const p=a.espada?punto(a.obj,.3+Math.random()*.7):a.obj.position.clone().add(new V(0,.05,-.1-Math.random()*.35).applyQuaternion(a.obj.quaternion));if(Math.random()<.35)fx({tp:11,p,c:Math.random()<.5?'#ff8a2a':'#ffd27a',s:.07,vida:.45,vel:new V((Math.random()-.5)*.5,.9,(Math.random()-.5)*.5)});if(Math.random()<.25)fx({tp:0,p,c:'#ff5a14',s:.16,vida:.25});luz(p,'#ff6a1a',1.1,3.4);if(a.ascua<=0){avisar('Tu arma se enfrió');son('vapor',null,.5);}}}
const RADB=.95;let geoRocaI=null;
definir('brasero',{n:'Nido de brasas',w:3,c:'#ff6a1a',ayuda:'toma una roca y lánzala',r:0,cy:1,alto:.9,libres:['rocas'],varias:{rocas:3},solidos:[[0,.45,0,.5,.9,.5]],
  partes:{base:(()=>{const hi=FI('#3a3d45',.95,.45,0,13);return [seccion(new THREE.LatheGeometry([[.001,.62],[.22,.64],[.40,.74],[.50,.90],[.52,.96],[.47,.96],[.36,.80],[.001,.72]].map(p=>new THREE.Vector2(...p)),26),hi),...[0,1,2].map(i=>{const a=i*2.094;return seccion(tuboF([[Math.cos(a)*.34,.74,Math.sin(a)*.34],[Math.cos(a)*.52,.42,Math.sin(a)*.52],[Math.cos(a)*.44,.02,Math.sin(a)*.44]],.035,.045,7,10),hi);}),...Array.from({length:14},(_,i)=>{const a=i*2.4,r=.09*Math.sqrt(i);return seccion(geoPiedra(0,i+2),FI(i%2?'#ff4206':'#5a1604',0,.85,i%2?.55:.25),Math.cos(a)*r,.82,Math.sin(a)*r,.07);})];})(),
    rocas:[seccion(geoPiedra(1,5),FI('#4a3530',0,.9,0,6),0,0,0,.15),...Array.from({length:7},(_,i)=>{const y=1-2*(i+.5)/7,a=i*2.4,r=Math.sqrt(1-y*y);return seccion(geoPiedra(0,i),FI('#ff5208',0,.6,.85),Math.cos(a)*r*.105,y*.105,Math.sin(a)*r*.105,.062);})]},
  sitios(){return [...esparcir(callesI.slice(),6,26),...esparcir(techosI.filter(p=>p.y<34),6,24)].map(p=>[p,rI()*6]);},
  nace(q){q.n0=3;q.rt=0;q.m.rocas=[0,1,2].map(()=>new THREE.Matrix4());q.v0=q.m.rocas;},
  paso(q,dt){if(q.n0<3&&(q.rt+=dt)>7){q.rt=0;q.n0++;son('toca_fuego',q.obj.position,.3);}q.m.rocas=q.v0.slice(0,q.n0);q.m.rocas.forEach((m,i)=>partir(q,Math.cos(i*2.094)*.17,RADB+.04*Math.sin(uT.value*1.6+i),Math.sin(i*2.094)*.17,i,uT.value*.3+i,0,1,1,1,m));if(Math.random()<.08)fx({tp:11,p:enLocal(q,0,1.1,0).add(alAzar(.25)),c:'#ffb04a',s:.08,vida:.8,vel:new V(0,1.4,0)});},
  asa:(q,p)=>q.n0>0?Math.max(0,p.distanceTo(enLocal(q,0,RADB,0))-.18):9,
  toma(q,m){q.n0--;q.rt=0;const o=new THREE.Mesh(INGENIOS.brasero.mallas.rocas.geometry,matFisV);scene.add(o);m.roca=o;son('mecha',posMano(m),.6);pulso(m,.4,60);},
  suelta(q,m){const o=m.roca;m.roca=null;if(!o)return;if(muerto>0||!q.on){scene.remove(o);return;}const v=m.vel.clone().multiplyScalar(1.65).add(vel.clone().multiplyScalar(.6));if(v.length()<3)v.addScaledVector(apunta(m),6);lanzarBrasa(o,posMano(m),v,true);enviar({t:'en',k:'brasa',p:A2(posMano(m)),d:A2(v)});}});
function lanzarBrasa(o,p,v,mio){
  if(!o){o=new THREE.Mesh(INGENIOS.brasero.mallas.rocas.geometry,matFisV);scene.add(o);}const pos=p.clone();son('lanza_fuego',p,.6);v.clampLength(0,30);
  objHab.push({t:5,paso(t,dt){v.y-=11*dt;const l=v.length()*dt,d=v.clone().normalize(),w=rayar(pos,d,l+.14),li=new THREE.Line3(pos.clone(),pos.clone().addScaledVector(d,l));o.rotation.x+=dt*9;o.rotation.z+=dt*5;fx({tp:7,p:pos,c:'#ff7a1f',s:.16,s1:.42,vida:.32,add:.6});luz(pos,'#ff7a22',2.4,7);
    let g=!!w;if(mio&&!g&&t>.05)g=!!tocaEnemigo(li,l)||!!tocaRival(li,l)||cosas.some(k=>li.closestPointToPoint(k.obj.position,true,new V()).distanceTo(k.obj.position)<k.r);if(w)pos.copy(w.point).addScaledVector(d,-.12);else pos.addScaledVector(d,l);o.position.copy(pos);if(g)this.t=0;},
    fin(){scene.remove(o);if(limpiando)return;explosion(pos,'#ff6a1a',3.4);if(mio){golpeBase(pos,3.2,46,new Set(),false,1.5);crearZona('fuego',suelo(pos),2.2);}}});
}

// ===== LA REJILLA: rieles de luz que suben a las azoteas y puertas que conectan calle y azotea =====
definir('nodo',{n:'Riel de luz',w:4,c:'#4dffd2',ayuda:'toca el nodo y agárrate al riel',r:.5,cy:1.15,alto:.75,vista:12000,cupo:14,libres:['disco','losas'],lleva:1,varias:{losas:46},pose:{base:[0,0,0],disco:[0,1.15,0]},
  partes:{base:[seccion(new THREE.CylinderGeometry(.5,.62,.16,6),FI('#0a1322',.6,.25,0,13),0,.08,0),seccion(new THREE.TorusGeometry(.52,.02,6,6),FI('#4dffd2',0,.3,1.6),0,.17,0,1,[Math.PI/2,0,0]),seccion(new THREE.CylinderGeometry(.09,.2,.5,6),FI('#0d1a2e',.6,.25,0,13),0,.4,0),seccion(new THREE.CylinderGeometry(.012,.012,1.3,6),FI('#4dffd2',0,.3,1.8),0,.75,0)],
    disco:[seccion(new THREE.CylinderGeometry(.27,.27,.05,6),FI('#0a1322',.6,.2),0,0,0,1,[Math.PI/2,0,0]),seccion(new THREE.TorusGeometry(.28,.022,6,6),FI('#4dffd2',0,.3,1.8)),...[0,1,2].map(i=>seccion(new THREE.BoxGeometry(.11,.035,.075),FI('#d8fff4',0,.3,1.6),-.1+i*.1,-.09+i*.09,0))],losas:{geo:new THREE.BoxGeometry(1,1,1),modo:3}},
  sitios(){const L=[];for(const p of callesI){const E=techosI.filter(t=>{const d=Math.hypot(t.x-p.x,t.z-p.z);return d>10&&d<34&&t.y>9&&t.y<34&&huecoI(t.clone().setY(t.y+2),1.5);}).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,5);for(const t of E){const C=this.curva(p,t);if(C){p.C=C;L.push(p);break;}}}return esparcir(L,9,24).map(p=>[p,0,{C:p.C}]);},
  // Curva de la calle a la azotea: sube por fuera de la fachada, pasa el borde y entra. Solo donde quepa una persona colgada
  curva(p,t){const d=new V(t.x-p.x,0,t.z-p.z),D=d.length();d.divideScalar(D);const w=rayar(new V(p.x,t.y-1,p.z),d,D),f=w?w.distance:D*.8;if(f<4)return null;const Y=t.y+3,at=(u,y)=>p.clone().addScaledVector(d,u).setY(y),y0=p.y+1.9,al=k=>y0+(Y-y0)*k;
    const C=[at(1.1,y0),at(f*.34,al(.13)),at(f*.70,al(.60)),at(f-1.7,Math.max(al(.98),Y+.8)),at(Math.min(D-.4,f+1.6),Y+.8),at(D,Y-.35)],P=this.puntos(C,1);
    for(let i=3;i<P.length;i++)if(!huecoI(P[i],.95)||!huecoI(P[i].clone().setY(P[i].y-1.2),.75))return null;return C;},
  puntos(C,e=.5){const c=new THREE.CatmullRomCurve3(C,false,'centripetal');return c.getSpacedPoints(Math.max(4,Math.round(c.getLength()/e)));},
  // En el Sandbox: a la azotea más cercana hacia delante, o un arco libre que te lanza
  libre(q){const d=[[1,0],[0,1],[-1,0],[0,-1]][q.dir],F=new V(d[0],0,d[1]);const T=techosI.filter(t=>{const w=t.clone().sub(q.p),l=Math.hypot(w.x,w.z);return l>8&&l<40&&t.y>q.p.y+6&&t.y<q.p.y+34&&(w.x*F.x+w.z*F.z)/l>.35;}).sort((a,b)=>a.distanceTo(q.p)-b.distanceTo(q.p)).slice(0,14);for(const t of T){const C=this.curva(q.p,t);if(C)return C;}
    return [[1.1,1.9],[7,3.2],[13,6.6],[19,10.4],[24,12.2]].map(([u,y])=>q.p.clone().addScaledVector(F,u).setY(q.p.y+y));},
  nace(q){q.dir=q.dir??Math.round(((q.an/1.5708)%4+4)%4);q.to=0;q.v0=Array.from({length:46},()=>new THREE.Matrix4());q.m.losas=[];q.v=new V();q.asaP=new V();q.s=q.sp=0;q.sg=1;q.hun=new Muelle(0,2.8,.38);q.pe=0;},
  sale(q){this.cierra(q);},cierra(q){for(const m of manos)if(m.ing===q)soltarIngenio(m);q.to=0;q.P=null;q.m.losas=[];},
  en(q,s,o){const u=THREE.MathUtils.clamp(s/q.dl,0,q.P.length-1),i=Math.min(q.P.length-2,Math.floor(u));return o.copy(q.P[i]).lerp(q.P[i+1],u-i);},
  tan(q,s,o){const i=Math.min(q.P.length-2,Math.max(0,Math.floor(s/q.dl)));return o.copy(q.P[i+1]).sub(q.P[i]).normalize();},
  cerca(q,p){let mj=1e9,s=0;for(let i=0;i<q.P.length-1;i++){const a=q.P[i],b=_pI.copy(q.P[i+1]).sub(a),l=b.length(),t=THREE.MathUtils.clamp(p.clone().sub(a).dot(b)/(l*l),0,1),d=b.multiplyScalar(t).add(a).distanceTo(p);if(d<mj){mj=d;s=(i+t)*q.dl;}}return [mj,s];},
  asa(q,p){return q.to>0&&q.P&&q.k>=1?Math.max(0,this.cerca(q,p)[0]-.12):9;},
  toma(q,m){const s=this.cerca(q,posMano(m))[1],t=this.tan(q,s,new V()),g=new V(0,0,-1).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion));q.s=s;q.sg=s<3?1:s>q.Ln-3?-1:Math.sign(t.dot(vel.lengthSq()>9?vel:g))||1;q.sp=THREE.MathUtils.clamp(Math.abs(vel.dot(t)),6,18);this.en(q,q.s,q.asaP);manos.forEach(o=>{o.ancla=null;soltarRed(o);});son('dron',q.asaP);pulso(m,.6,90);avisar('Suelta el agarre para salir lanzado');},
  suelta(q,m){vel.copy(q.v).clampLength(0,20);if(q.llega){vel.setY(0).clampLength(0,3.2);vel.y=.8;q.llega=false;}else if(q.v.y>-1)vel.y=Math.max(vel.y,3.4);q.v.set(0,0,0);son('impulso',null,.6);pulso(m,.5,70);},
  paso(q,dt,c){partir(q,0,1.15+.05*Math.sin(uT.value*2+q.f),0,0,uT.value*(q.to>0?5:1.1),0,q.to>0?1.15:1,undefined,undefined,q.m.disco);
    if(q.to<=0){for(const m of manos)if(m.pad&&posMano(m).distanceTo(q.obj.position)<.38*q.e&&q.cd<=0){this.abre(q,true);pulso(m,.5,70);break;}return;}
    const m=manos.find(o=>o.ing===q);q.to-=dt;if(m)q.to=Math.max(q.to,1);q.k=Math.min(1,q.k+dt*1.7);
    if(m){q.sp=Math.min(18,q.sp+dt*6.5);if(q.sg>0)q.sp=Math.min(q.sp,4+Math.max(0,q.Ln-q.s)*1.8);q.s+=q.sg*q.sp*dt;const fin=q.sg>0?q.s>=q.Ln:q.s<=0;this.en(q,q.s,q.asaP);this.tan(q,q.s,q.v).multiplyScalar(q.sg*q.sp);roce(m,.05+q.sp*.006,12);if(Math.floor(q.s/4)!==q.no0){q.no0=Math.floor(q.s/4);son('nota',q.asaP,.35,.7+q.sp*.035);}fx({tp:11,p:q.asaP,c:'#4dffd2',s:.16,vida:.35,vel:q.v.clone().multiplyScalar(-.2).add(alAzar(1))});if(fin||posMano(m).distanceTo(q.asaP)>3&&q.s>2){q.llega=fin&&q.sg>0;soltarIngenio(m);}}
    const n=q.v0.length,L=q.Ln/n,N=Math.ceil(n*q.k),ap=q.to<2.6&&!m&&Math.floor(q.to*7)%2;q.m.losas=ap?[]:q.v0.slice(0,N);if(m){q.pe=q.s;q.hun.paso(.10+q.sp*.002,dt);}else q.hun.paso(0,dt);const hu=q.hun.x;for(let i=0;i<q.m.losas.length;i++){const s=(i+.5)*L;this.en(q,s,_hR);if(Math.abs(hu)>.002){const d=(s-q.pe)/1.5,e=(s-q.pe)/5;_hR.y+=hu*(1-Math.exp(-d*d))*Math.exp(-e*e);} /* cede bajo la mano: a los lados queda más alto, y al soltar vibra */q.m.losas[i].compose(_hR,_qI.setFromUnitVectors(_zR,this.tan(q,s,_tR)),_sI.set(.10,.10,L*.94));}
    if(q.to<=0){son('burbuja_pop',q.p,.6);this.cierra(q);q.cd=3;}},
  abre(q,mio,C){q.to=18;q.k=0;C=q.Ca=C||q.C||this.libre(q);q.P=this.puntos(C);q.dl=0;for(let i=1;i<q.P.length;i++)q.dl+=q.P[i].distanceTo(q.P[i-1]);q.Ln=q.dl;q.dl/=q.P.length-1;usado('nodo');son('revela',q.p);fogonazo(q.obj.position,'#4dffd2',6,12,.4);onda(q.obj.position,'#4dffd2',2.4);if(mio)envI(q,'abre',{c:C.map(v=>A2(v))});},
  golpe(q,imp,mio){if(q.to<=0&&q.cd<=0)this.abre(q,mio);},red(q,d){if(d.a==='abre'&&q.to<=0)this.abre(q,false,d.c&&d.c.map(v=>new V().fromArray(v)));}});
const _hR=new V(),_tR=new V(),_zR=new V(0,0,1);
const COLP=['#4dffd2','#ff4f9e','#ffd23d','#6a9bff'];
definir('puerta',{n:'Puerta de datos',w:4,c:'#4dffd2',ayuda:'crúzala',r:0,cy:1.45,alto:1.7,vista:14000,tinte:'marco',
  partes:{base:[seccion(new THREE.CylinderGeometry(.95,1.15,.14,6),FI('#0a1322',.6,.25,0,13),0,.07,0),...[-1,1].map(s=>seccion(new THREE.BoxGeometry(.24,.5,.34),FI('#101c30',.6,.25,0,13),s*.62,.32,0,1,[0,0,s*.5]))],
    marco:[seccion(new THREE.TorusGeometry(1.24,.075,6,6),FI('#8a93a6',.5,.3),0,1.45,0,1,[0,0,Math.PI/6]),seccion(new THREE.TorusGeometry(1.13,.028,6,6),FI('#ffffff',0,.3,1.7),0,1.45,0,1,[0,0,Math.PI/6]),...Array.from({length:6},(_,i)=>{const a=i*1.0472+Math.PI/6;return seccion(new THREE.BoxGeometry(.26,.26,.22),FI('#8a93a6',.5,.3),Math.cos(a)*1.25,1.45+Math.sin(a)*1.25,0,1,[0,0,a]);})],
    film:{geo:new THREE.CircleGeometry(1.12,6).rotateZ(Math.PI/6).translate(0,1.45,0),modo:1}},
  sitios(){const A=esparcir(callesI,4,34),B=esparcir(techosI.filter(p=>p.y>12&&p.y<70&&!ingenios.some(o=>o.t==='nodo'&&o.C&&Math.hypot(o.C[5].x-p.x,o.C[5].z-p.z)<6)),4,24) /* que un riel no te deje caer dentro de una puerta */,L=[];A.forEach((p,i)=>{if(!B[i])return;const b=B[i],an=[0,1,2,3].map(k=>k*1.5708).sort((x,y)=>this.libre(b,y)-this.libre(b,x))[0];L.push([p,p.eje?Math.PI/2:0,{par:i,col:new THREE.Color(COLP[i])}],[b,an,{par:i,col:new THREE.Color(COLP[i])}]);});return L;},
  libre(p,a){const w=rayar(p.clone().setY(p.y+1.4),new V(Math.sin(a),0,Math.cos(a)),12);return w?w.distance:12;},
  nace(q){q.nor=new V(Math.sin(q.an),0,Math.cos(q.an));},
  // Ventana con la foto del otro lado: se toma al acercarte y se renueva cada 20 s
  rotulo(q){const o=this.otra(q);if(!o)return 'Puerta sin destino · falta la otra';const y=Math.round(o.p.y);return y>4?'Lleva a una azotea · '+y+' m de alto':'Lleva a la calle';},
  mira(q,c){const o=this.otra(q),l=q.obj.position.distanceTo(c);if(!o||l>26){if(q.ven)q.ven.visible=false;q.no=null;if(q.ven&&(l>60||!o)){scene.remove(q.ven);q.ven.material.dispose();q.rt.dispose();q.ven=q.rt=null;}return;}
    if(!q.ven){q.rt=new THREE.WebGLRenderTarget(256,256);q.ven=new THREE.Mesh(this.partes.film.geo,new THREE.ShaderMaterial({uniforms:{uT,m:{value:q.rt.texture},c:{value:q.col}},side:THREE.DoubleSide,vertexShader:'varying vec2 u;void main(){u=vec2(position.x,position.y-1.45)/2.24+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float uT;varying vec2 u;void main(){vec2 p=u*2.-1.;float r=length(p),b=smoothstep(.76,1.02,r);vec2 w=vec2(gl_FrontFacing?u.x:1.-u.x,u.y)+p*b*.03*sin(r*26.-uT*5.);gl_FragColor=vec4(mix(texture2D(m,w).rgb*1.5,c,b*.75),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));q.ven.matrixAutoUpdate=false;q.ven.frustumCulled=true;scene.add(q.ven);q.fT=-99;}
    q.ven.matrix.copy(q.m.film);q.ven.matrixWorldNeedsUpdate=true;q.ven.visible=true;q.no={film:1};
    if(relojJuego-q.fT>20&&!(fotoP>relojJuego)){q.fT=relojJuego;fotoP=relojJuego+.25;camP.position.copy(o.obj.position).addScaledVector(o.nor,.5*o.e).setY(o.p.y+1.7*o.e);camP.lookAt(_pI.copy(camP.position).addScaledVector(o.nor,5).setY(camP.position.y-.25));camP.updateMatrixWorld();const h=[camera,rig].flatMap(g=>g.children).filter(w=>w!==camera&&w.visible);h.push(...manos.flatMap(w=>[w.mira,w.cuerda]).filter(w=>w?.visible));h.forEach(w=>w.visible=false);try{fuera(()=>{renderer.setRenderTarget(q.rt);renderer.clear();renderer.render(scene,camP);});}finally{h.forEach(w=>w.visible=true);}}},
  otra:q=>ingenios.find(o=>o.t==='puerta'&&o!==q&&o.par===q.par&&o.on&&!(q.extra&&o.extra)),
  sale(q){if(q.ven){scene.remove(q.ven);q.ven.material.dispose();q.rt.dispose();q.ven=q.rt=null;}q.no=null;},
  paso(q,dt,c){this.mira(q,c);const s=c.clone().setY(c.y-.3).sub(q.obj.position),al=s.dot(q.nor),r2=s.lengthSq()-al*al;
    if(q.al!==undefined&&q.al*al<=0&&Math.abs(al-q.al)<2.5&&r2<1.45*q.e*q.e&&q.cd<=0&&muerto<=0){const o=this.otra(q);if(o)this.cruza(q,o,q.al);}q.al=al;
    for(const b of balas){if(b.pta>relojJuego)continue;const w=b.obj.position.clone().sub(q.obj.position),a1=w.dot(q.nor),a0=a1-b.vel.dot(q.nor)*dt*1.1;if(a0*a1<=0&&w.lengthSq()-a1*a1<1.25*q.e*q.e){const o=this.otra(q);if(!o)continue;const g=o.an-q.an+(a0>0?Math.PI:0);w.addScaledVector(q.nor,-a1).applyAxisAngle(YY,g);b.vel.applyAxisAngle(YY,g);b.obj.position.copy(o.obj.position).add(w).addScaledVector(b.vel.clone().normalize(),.4);b.pta=relojJuego+.15;fx({tp:12,p:b.obj.position,c:'#ffffff',s:.1,s1:.7,vida:.2});}}
    if(mando0())for(const b of bots)if(b.obj.visible&&!(b.pta>relojJuego)){const w=b.obj.position.clone().setY(b.obj.position.y+1).sub(q.obj.position),a=w.dot(q.nor);if(Math.abs(a)<.3&&w.lengthSq()<1.1*q.e*q.e){const o=this.otra(q);if(o){b.pta=relojJuego+4;b.obj.position.copy(o.p).addScaledVector(o.nor,1.1);son('portal',o.p,.6);}}}},
  // Sales por la otra puerta con la misma rapidez y mirando hacia afuera
  cruza(q,o,lado){const g=o.an-q.an+(lado>0?Math.PI:0),r=vel.clone().applyAxisAngle(YY,g);usado('puerta');efectoPuerta(q);const a=cabeza();rig.rotation.y+=g;rig.updateMatrixWorld();const c=cabeza(),p=o.obj.position.clone().addScaledVector(o.nor,1.05*o.e).setY(o.p.y+Math.max(1.35,Math.min(1.9,a.y-q.p.y)));rig.position.add(p.sub(c));vel.copy(r);const n=vel.dot(o.nor);if(n<4)vel.addScaledVector(o.nor,4-n);vel.y=Math.max(vel.y,-1);manos.forEach(m=>{soltarRed(m);m.ancla=m.rel=m.relRed=null;m.relG=null;m.previa.copy(posMano(m));pulso(m,.7,90);});camAntes.copy(camera.position);cegar=Math.max(cegar,.14);q.cd=o.cd=.9;o.al=undefined;q.al=undefined;efectoPuerta(o,true);avisar(o.p.y>4?'Azotea · '+Math.round(o.p.y)+' m':'Calle');envI(q,'cruza',{o:o.id});},
  red(q,d){efectoPuerta(q);const o=ingenios.find(o=>o.id===d.o);if(o)efectoPuerta(o);}});
const camP=new THREE.PerspectiveCamera(72,1,.1,320);let fotoP=0;
function efectoPuerta(q,cerca){const c='#'+q.col.getHexString(),p=q.obj.position;son('portal',p,.8);if(!cerca)fogonazo(p,c,7,14,.35);for(let i=0;i<(cerca?0:18);i++){const a=i*.35;fx({tp:11,p:p.clone().add(new V(q.nor.z*Math.cos(a),Math.sin(a),-q.nor.x*Math.cos(a))),c:i%3?c:'#ffffff',s:.16,vida:.45,vel:q.nor.clone().multiplyScalar(i%2?5:-5).add(alAzar(1.4))});}}

// ===== TINTA POP: resortes en paredes y pisos, y globos que te suben =====
definir('resorte',{n:'Resorte',w:5,c:'#ffe14f',ayuda:'salta contra él',r:.7,cy:0,alto:1.5,vista:9000,libres:['muelle','tapa'],pose:{base:[0,0,0],muelle:[0,.08,0],tapa:[0,.55,0]},cupo:34,
  partes:(()=>{const f=new THREE.Shape();for(let i=0;i<20;i++){const a=i/20*6.2832,r=i%2?.60:.80;f[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}const e=(k,d)=>new THREE.ExtrudeGeometry(f,{depth:d,bevelEnabled:false}).rotateX(-Math.PI/2).scale(k,1,k);const n=FI('#1a1430',0,.9);return {base:[seccion(new THREE.CylinderGeometry(.62,.68,.10,22),FI('#38b6ff',0,.6),0,.05,0),seccion(new THREE.CylinderGeometry(.70,.74,.05,22),n,0,.025,0)],muelle:[seccion(helice(.30,1,4.5,.05),FI('#e8edf5',.7,.3))],
      tapa:[seccion(e(1.08,.05),n,0,-.01,0),seccion(e(1,.09),FI('#ffe14f',0,.7,.15)),seccion(new THREE.CylinderGeometry(.42,.42,.03,24),FI('#ff5a7a',0,.7,.12),0,.10,0),seccion(new THREE.CylinderGeometry(.22,.22,.03,20),FI('#ffffff',0,.7,.15),0,.12,0)]};})(),
  sitios(){return [...esparcir(paredesI(2.4,4.6),12,15).map(p=>[p,0,{n:p.n}]),...esparcir(paredesI(9,16),7,18).map(p=>[p,0,{n:p.n}]),...esparcir(callesI,6,30).map(p=>[p,0,{n:YY.clone()}])];},
  nace(q){q.n=q.n||YY.clone();q.L=.42;q.vL=0;q.obj.position.copy(q.p).addScaledVector(q.n,.55*q.e);},
  paso(q,dt,c){q.vL+=(-(q.L-.42)*170-q.vL*7)*dt;q.L=Math.max(.16,q.L+q.vL*dt);partir(q,0,.09,0,0,0,0,1,q.L,1,q.m.muelle);partir(q,0,.09+q.L,0,0,q.f,0,1,1,1,q.m.tapa);if(q.cd>0||muerto>0)return;
    for(const o of [c.clone().setY(c.y-.5),c.clone().setY(c.y-1.1),c,...manos.filter(m=>m.pad).map(posMano)]){const s=o.sub(q.p),al=s.dot(q.n),r=s.addScaledVector(q.n,-al).length();if(al>-.35&&al<.95*q.e&&r<.85*q.e&&vel.dot(q.n)<2.5){this.bota(q);break;}}
    if(mando0())for(const b of bots)if(b.obj.visible&&!(b.bo>relojJuego)&&b.obj.position.distanceTo(q.p)<1.0){b.bo=relojJuego+1;b.vel.y=Math.max(b.vel.y,11);b.empuje=(b.empuje||new V()).copy(q.n).setY(0).multiplyScalar(9);q.vL=9;son('boing',q.p,.7);}},
  bota(q){const w=vel.dot(q.n),piso=q.n.y>.6;if(w<0)vel.addScaledVector(q.n,-w);vel.addScaledVector(q.n,piso?16.5:14.5);if(!piso)vel.y=Math.max(vel.y*.5,8.5);enSuelo=0;pared=0;dirigir();manos.forEach(m=>{m.ancla=null;soltarRed(m);pulso(m,.55,90);});q.cd=.45;this.salta(q);usado('resorte');envI(q,'b');},
  salta(q){q.vL=13;son('boing',q.p);const p=q.obj.position.clone().addScaledVector(q.n,.9);fx({tp:15,p,c:'#ffe14f',s:.6,s1:1.5,vida:.6,rot:Math.random()*6,add:0,imp:1});flotar(p.clone().add(new V(0,.2,0)),'¡BOING!','#ff5a7a',.7,.9);},
  golpe(q,imp,mio){if(q.cd>0)return;q.cd=.8;this.salta(q);if(mio){envI(q,'b');golpeBase(q.obj.position.clone().addScaledVector(q.n,1.3),2.4,22,new Set([q.blanco]),false,0);empujarBots(q.obj.position,3,16);}},
  red(q){this.salta(q);}});
const COLG=['#ff5a7a','#ffe14f','#38b6ff','#7ddc5a','#ff9a3c'];
definir('globo',{n:'Globo',w:5,c:'#ff5a7a',ayuda:'agarra la argolla',r:.66,cy:3.1,alto:1,vista:10000,lleva:1,tinte:'globo',cupo:26,
  partes:{globo:[seccion(new THREE.LatheGeometry(perfilS([[.001,-.80],[.085,-.77],[.05,-.70],[.17,-.55],[.40,-.25],[.56,.10],[.58,.36],[.46,.64],[.24,.80],[.001,.86]],24),30),FI('#ffffff',0,.35,.06),0,3.1,0),seccion(new THREE.SphereGeometry(.10,10,8),FI('#ffffff',0,.3,.7),-.24,3.52,.36,[1,1.5,.5],[0,-.5,.4])],
    cuerda:[seccion(tuboF([[0,2.35,0],[.05,2.05,.02],[-.04,1.8,0],[0,1.62,0]],.012,.012,5,14),FI('#f4f0e6',0,.9)),seccion(new THREE.TorusGeometry(.11,.02,8,22),FI('#1a1430',0,.7),0,1.5,0),seccion(new THREE.TorusGeometry(.11,.011,8,22),FI('#ffffff',0,.6,.3),0,1.5,.016)]},
  sitios(){return [...esparcir(callesI,10,20),...esparcir(techosI.filter(p=>p.y<30),6,24)].map((p,i)=>[p,rI()*6,{col:new THREE.Color(COLG[i%5])}]);},
  nace(q){q.v=new V();q.asaP=new V();q.roto=0;q.bat=1;},
  paso(q,dt){const m=manos.find(o=>o.ing===q);if(q.roto>0){q.roto-=dt;if(q.roto<=0){q.no=null;q.p.copy(q.casa);q.v.set(0,0,0);q.ap=0;q.bat=1;}return;}
    const ho=1.5*q.e;if(q.rm){const h=q.rm.r.manos?.[q.rm.h]?.g.position;if(h&&q.rm.r.ve)q.p.lerp(_pI.copy(h).setY(h.y-ho),Math.min(1,dt*14));else q.rm=null;}
    else if(m){q.bat-=dt/11;const g=new V(0,0,-1).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion)).setY(0).normalize();q.v.lerp(new V(g.x*4.4,q.casa.y+34>q.p.y?5.2:0,g.z*4.4),1-Math.exp(-dt*2));q.p.addScaledVector(q.v,dt);const t=q.p.clone().setY(q.p.y+3.1*q.e),n=chocar(t,.5);if(n){q.p.copy(t).setY(t.y-3.1*q.e);const w=q.v.dot(n);if(w<0)q.v.addScaledVector(n,-w);}q.asaP.copy(q.p).setY(q.p.y+ho);if(q.bat<=0){this.golpe(q,new V(),true);return;}}
    else if(q.p.distanceTo(q.casa)>.6){q.v.lerp(new V(0,5,0),dt);q.p.addScaledVector(q.v,dt);if(q.p.y>q.casa.y+46){q.roto=4;q.no={globo:1,cuerda:1};}}
    q.B.compose(_pI.copy(q.p).add(new V(0,Math.sin(uT.value*1.3+q.f)*.06,0)),_qI.setFromEuler(_eI.set(Math.sin(uT.value+q.f)*.05-q.v.z*.02,q.an,Math.cos(uT.value*.8+q.f)*.05+q.v.x*.02)),_sI.setScalar(q.e*(q.ap||.001)));q.m.globo.copy(q.B);q.m.cuerda.copy(q.B);q.obj.position.copy(q.p).setY(q.p.y+3.1*q.e);},
  asa:(q,p)=>{const y=THREE.MathUtils.clamp(p.y,q.p.y+1.35*q.e,q.p.y+2.2*q.e);return p.distanceTo(_pI.set(q.p.x,y,q.p.z));},
  toma(q,m){q.asaP.copy(q.p).setY(q.p.y+1.5*q.e);manos.forEach(o=>{o.ancla=null;});soltarRed(m);son('burbuja',q.p,.6);pulso(m,.4,60);envI(q,'asir',{h:manos.indexOf(m)});avisar('El globo te sube. Suéltalo cuando quieras');},
  suelta(q){vel.copy(q.v);envI(q,'suelta',{v:A2(q.v)});},
  golpe(q,imp,mio){if(q.roto>0)return;usado('globo');q.roto=10;q.no={globo:1,cuerda:1};for(const m of manos)if(m.ing===q)soltarIngenio(m);q.rm=null;if(mio)envI(q,'pop');const p=q.obj.position,c='#'+q.col.getHexString();son('globo_pop',p);onda(p,c,3);confeti(p,16);fx({tp:15,p,c,s:.8,s1:2,vida:.6,rot:Math.random()*6,add:0,imp:1});flotar(p.clone(),'¡POP!',c,.7,.9);for(let i=0;i<14;i++)fx({tp:4,p:p.clone().add(alAzar(.4)),c,s:.22,vida:1,vel:alAzar(6),g:8,add:0});if(mio){golpeBase(p,3.3,24,new Set([q.blanco]),false,0);empujarBots(p,3.4,12);}},
  red(q,d){if(d.a==='pop')this.golpe(q,new V(),false);}});

// ===== BOSQUE ENCANTADO: además de los hongos, lianas para columpiarse =====
definir('liana',{copiaY:6.1,n:'Liana columpio',w:6,c:'#8dffb4',ayuda:'agárrala y columpiate',r:0,cy:-5.4,alto:1.2,vista:9000,libres:['cuerda','rama'],
  partes:(()=>{const co=FI('#5a452e',0,.95,0,14),mu=FI('#4f6b2c',0,.95,0,10),ho=FI('#5b8f34',0,.9,0,10),h2=FI('#7fb84a',0,.9,.05,10),lu=FI('#a8ffd0',0,.5,1.3);
    return {rama:[seccion(tuboF([[-.5,-.03,0],[-.25,.03,.012],[0,.045,0],[.25,.03,-.012],[.5,-.03,0]],.036,.030,9,18),co),...Array.from({length:26},(_,i)=>{const x=(i/25-.5)*.96;return seccion(geoHojita,i%3?ho:h2,x,.045-x*x*.28+.035*Math.sin(i*3),.03*Math.cos(i*5),[.020,.042,.020],[1+Math.sin(i),i*2.4,Math.cos(i*3)]);}),...Array.from({length:7},(_,i)=>{const x=(i/6-.5)*.86;return seccion(geoPiedra(0,i),mu,x,.07-x*x*.28,0,[.045,.016,.036]);})],
      cuerda:[seccion(tuboF([[0,0,0],[.03,-.2,.02],[-.02,-.45,-.02],[.02,-.72,.01],[0,-1,0]],.052,.040,8,26).scale(1,1,1),FI('#6a5a34',0,.95,0,14)),...Array.from({length:30},(_,i)=>seccion(geoHojita,i%3?ho:h2,Math.sin(i*2.1)*.09,-.03-i*.031,Math.cos(i*1.7)*.09,[.17,.030,.17],[.7+Math.sin(i),i*2.4,Math.cos(i*3)*.6])),...Array.from({length:7},(_,i)=>seccion(new THREE.SphereGeometry(.055,10,7),lu,Math.sin(i*2)*.11,-.18-i*.125,Math.cos(i*2)*.11,[1,.15,1])),seccion(new THREE.SphereGeometry(.12,12,9),FI('#7a6840',0,.95,0,14),0,-.985,0,[1,.13,1]),seccion(new THREE.TorusGeometry(.13,.02,6,18),lu,0,-.972,0,[1,1,.14],[Math.PI/2,0,0])]};})(),
  // En cadena, cada 10 m a lo largo de una calle: se pasa de una a otra
  sitios(){const F=[];for(const v of [0,1])for(let i=-3;i<4;i++){let R=[];const corta=()=>{for(let a=0;a+4<=R.length;a+=6)F.push(R.slice(a,a+6));R=[];};
      for(let t=-90;t<=80;t+=10){let ok=null;for(const y of [12.6,11,14.2,9.8]){const p=v?new V(t,y,i*30):new V(i*30,y,t),cruce=((t%30)+30)%30===0;for(const d of cruce?[new V(.7071,0,.7071),new V(.7071,0,-.7071)]:[v?new V(0,0,1):new V(1,0,0)]){const M=cruce?15:9,a=rayar(p,d,M),b=rayar(p,d.clone().negate(),M);if(!a||!b||a.distance<3||b.distance<3||![3.4,6.2,8.6].every(q=>y-q<2||huecoI(p.clone().setY(y-q),1.3))||!huecoI(p.clone().setY(2.1),.85)||(rayar(p,new V(0,-1,0),20)?.point.y??9)>.35)continue;p.eje=v?new V(1,0,0):new V(0,0,1);p.la=a.distance+b.distance;p.an=Math.atan2(-d.z,d.x);p.o=p.clone().addScaledVector(d,(a.distance-b.distance)/2);ok=p;break;}if(ok)break;}
        if(ok)R.push(ok);else corta();}corta();}
    const C=F.filter(L=>L.length>=4).map(L=>({L,c:L.reduce((a,p)=>a.add(p),new V()).divideScalar(L.length)})),E=esparcir(C.map(o=>o.c),4,24);return C.filter(o=>E.includes(o.c)).flatMap(o=>o.L).slice(0,26).map(p=>[p,p.an,{la:p.la,ce:p.o,eje:p.eje}]);},
  nace(q){const w=rayar(q.p.clone().setY(q.p.y-.3),new V(0,-1,0),40);q.piso=w?w.point.y:0;q.L=Math.max(2,(q.p.y-q.piso-1.9)/q.e);q.dirV=new V(0,-1,0);q.vb=new V();q.la=q.la||4;q.ce=q.ce||q.p;},
  punta:q=>q.p.clone().addScaledVector(q.dirV,q.L*q.e),
  paso(q,dt){const m=manos.find(o=>o.ing===q),me=new V(Math.sin(uT.value*.8+q.f)*.03,-1,Math.cos(uT.value*.63+q.f)*.025);let s=1;
    if(m){const d=posMano(m).sub(q.p),l=d.length();me.copy(d).divideScalar(l);s=Math.max(1,l/(q.L*q.e*.86));q.dirV.copy(me);if(!m.red){soltarIngenio(m);}
      else{const g=Math.max(1.6,q.p.y-q.piso-3.2);if(m.largo>g)m.largo=Math.max(g,m.largo-dt*2.4);else if(m.largo<g*.7&&vel.lengthSq()>49)m.largo=Math.min(g*.7,m.largo+dt*5); /* con mucha velocidad la mano resbala hacia abajo: el arco es amplio y no das la vuelta */ // te recoge un poco para no arrastrar los pies
        if(m.hv){const b=_pI.copy(m.hv).multiplyScalar(-1).setY(0),h=Math.hypot(vel.x,vel.z);if(b.lengthSq()>.25){if(h>.5){const k=(b.x*vel.x+b.z*vel.z)/h;if(k>0&&h<13){const f=1+Math.min(2.2,k)*3.4*dt/h;vel.x*=f;vel.z*=f;}}else vel.addScaledVector(b,dt*3);}}
        if(q.eje){const l=vel.x*q.eje.z-vel.z*q.eje.x,k=l*(1-Math.exp(-dt*1.6));vel.x-=q.eje.z*k;vel.z+=q.eje.x*k;}}} /* a lo largo de la calle: no acabas dando vueltas y llegas a la siguiente; el balanceo crece si mueves el cuerpo a favor */else{me.normalize();q.vb.addScaledVector(me.sub(q.dirV),dt*10).multiplyScalar(Math.exp(-dt*2.2));q.dirV.addScaledVector(q.vb,dt).normalize();}
    q.obj.position.copy(this.punta(q));_qI.setFromUnitVectors(new V(0,-1,0),q.dirV);q.m.cuerda.compose(q.p,_qI,_sI.set(q.e,q.L*q.e*s*q.ap||.001,q.e));{const n=m?vel.lengthSq()/Math.max(3,m.largo||6)/9.8:0;q.ram??=new Muelle(0,2.3,.40);q.ram.paso(m?Math.min(1,.45+n*.35):0,dt);const b=THREE.MathUtils.clamp(q.ram.x,-.35,1.15);q.m.rama.compose(q.ce,_qI.setFromAxisAngle(YY,q.an),_sI.set(q.la*(q.ap||.001),7*q.e*(1-b*.62)*q.ap||.001,7*q.e*q.ap||.001));} // la rama se arquea con tu peso y con la fuerza del balanceo
    if(!m&&q.p.distanceToSquared(cabeza())<400)for(const o of manos){if(!o.pad||o.arma||o.poder||o.red||o.ing||o.disco)continue;const l=this.asa(q,posMano(o));if(l<.52){const z=THREE.MathUtils.clamp(posMano(o).sub(q.p).dot(q.dirV),q.L*q.e*.35,q.L*q.e);LIA.ver(q.p.clone().addScaledVector(q.dirV,z));if(o.lia!==q){o.lia=q;roce(o,.22,30);}}else if(o.lia===q)o.lia=null;}
    if(!m&&Math.random()<.04)fx({tp:0,p:q.obj.position.clone().add(alAzar(.4)),c:'#c8ffd8',s:.06,vida:.9});},
  asa(q,p){const l=THREE.MathUtils.clamp(p.clone().sub(q.p).dot(q.dirV),q.L*q.e*.35,q.L*q.e);return Math.max(0,p.distanceTo(q.p.clone().addScaledVector(q.dirV,l))-.38);}, // se agarra a 0,9 m
  toma(q,m){soltarRed(m);m.red=q.p.clone();m.redT=relojJuego;m.liana=q;m.largo0=0;m.jal=m.recoge=0;m.tiron=false;m.gir=1;igualarRedes();manos.forEach(o=>o.ancla=null);if(enSuelo>0){enSuelo=0;vel.y=Math.max(vel.y,2.4);m.largo=Math.max(1.6,m.largo-.25);}son('liana',q.obj.position);pulso(m,.5,60);},
  suelta(q,m){if(m.liana!==q)return;m.liana=null;const h=vel.length();soltarRed(m);const e=THREE.MathUtils.clamp((13-h)/4,0,1);if(h>4)vel.multiplyScalar(1+Math.min(.25,2.8/h)*e);vel.y+=2.2*e;q.vb.copy(vel).multiplyScalar(.10);son('red_suelta');}});

// Resalte del punto de agarre
const LIA=(()=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.17,16,10),auraDe('#8dffb4',1.1));o.visible=false;scene.add(o);return {o,t:0,ver(p){o.position.copy(p);o.visible=true;this.t=.12;}};})();

// ===== PLANETA ZYRK: burbujas sin gravedad y vainas que estallan =====
const RBU=5.4;
definir('burbuja',{n:'Burbuja ingrávida',w:7,c:'#7dffc4',ayuda:'entra y nada con los brazos',r:0,cy:0,alto:-3.6,vista:16000,libres:['piedras','film'],copiaY:3.4,
  partes:{film:{geo:new THREE.IcosahedronGeometry(1,5),modo:2},piedras:Array.from({length:13},(_,i)=>{const y=1-2*(i+.5)/13,a=i*2.4,r=Math.sqrt(1-y*y)*(.45+.4*((i*7)%5)/5);return seccion(geoPiedra(1,i),i%4?FI('#8a5a78',0,.9,0,23):FI('#7dffc4',0,.3,.7,11),Math.cos(a)*r,y*.72,Math.sin(a)*r,.03+.028*((i*5)%4),[i,i*2,0]);})},
  sitios(){const L=[];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const y of [8.5,10.5,17]){const p=new V(i*30,y,j*30);if(huecoI(p,3.6)&&Math.abs(p.z-60)>9){L.push(p);break;}}return esparcir(L,8,34).map(p=>[p,0]);},
  paso(q,dt,c){const R=RBU*q.e*(1+.02*Math.sin(uT.value*1.4+q.f)),b=c.clone().setY(c.y-.35),d=b.distanceTo(q.p),dn=d<R;q.m.film.compose(q.p,_qI.identity(),_sI.setScalar(R*(q.ap||.001)));q.m.piedras.compose(q.p,_qI.setFromEuler(_eI.set(uT.value*.06,uT.value*.11+q.f,0)),_sI.setScalar(R*(q.ap||.001)));q.col.set('#7dffc4');
    if(dn){enBurb=q;if(!q.den){usado('burbuja');son('burbuja_mundo',q.p,.35);manos.forEach(m=>roce(m,.25,80));}enSuelo=0;vel.multiplyScalar(Math.exp(-dt*.55));
      for(const m of manos)if(m.pad&&!m.red&&!m.ing&&m.hv){const s=m.hv,l=s.length();if(l>.9){const g=new V(0,0,-1).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion)),at=-s.dot(g)/l,k=Math.max(at,-s.y/l,0);if(k>.25){vel.addScaledVector(s,-dt*3.6*k);if(vel.length()>11)vel.setLength(11);if(Math.random()<.3){roce(m,.10,12);fx({tp:4,p:posMano(m),c:'#a8ffe0',s:.09,vida:.7,vel:s.clone().multiplyScalar(.3),add:.6});}}}}}
    else if(q.den){const r=vel.length();if(r>2.5)vel.multiplyScalar(Math.min(1.35,18/r));son('burbuja_pop',c,.5);}q.den=dn;
    if(mando0())for(const o of bots)if(o.obj.visible&&centroBot(o).distanceTo(q.p)<R)o.vel.y=Math.max(o.vel.y,1.1);}});
definir('vaina',{n:'Vaina explosiva',w:7,c:'#ff8ae0',ayuda:'revienta al tocarla o dispararle',r:.6,cy:0,alto:1.3,vista:8000,cupo:26,
  partes:{base:(()=>{const pi=FI('#7a3a80',0,.65,0,16),bu=FI('#d8609a',0,.5,.10,16),lu=FI('#ffd27a',0,.4,1.3),tu=FI('#4a8f9a',0,.7,0,16);return [seccion(new THREE.SphereGeometry(.46,20,15),bu,0,.62,0,[1,1.18,1]),...Array.from({length:7},(_,i)=>{const a=i*.8976;return seccion(tuboF([[Math.cos(a)*.10,0,Math.sin(a)*.10],[Math.cos(a)*.44,.28,Math.sin(a)*.44],[Math.cos(a)*.52,.68,Math.sin(a)*.52],[Math.cos(a)*.26,1.10,Math.sin(a)*.26],[Math.cos(a)*.03,1.24,Math.sin(a)*.03]],.055,.018,7,14),pi);}),...Array.from({length:14},(_,i)=>{const y=1-2*(i+.5)/14,a=i*2.4+.45,r=Math.sqrt(1-y*y);return seccion(new THREE.SphereGeometry(.05,8,6),lu,Math.cos(a)*r*.44,.62+y*.52,Math.sin(a)*r*.44);}),...Array.from({length:6},(_,i)=>{const a=i*1.047+.5;return seccion(tuboF([[Math.cos(a)*.1,.06,Math.sin(a)*.1],[Math.cos(a)*.6,.10,Math.sin(a)*.6],[Math.cos(a)*.95,.02,Math.sin(a)*.95]],.07,.015,6,8),tu);})];})()},
  sitios(){return [...esparcir(paredesI(1.6,3.4),11,16).map(p=>[p,0,{n:p.n}]),...esparcir(callesI,7,26).map(p=>[p,0,{n:YY.clone()}])];},
  nace(q){q.n=q.n||YY.clone();q.obj.position.copy(q.p).addScaledVector(q.n,.62*q.e);q.roto=0;q.hin=0;},
  paso(q,dt,c){if(q.roto>0){q.roto-=dt;if(q.roto>1.4)return;q.no=null;const k=Math.max(.02,1-q.roto/1.4);basar(q,k);return;}let s=1+.035*Math.sin(uT.value*2.4+q.f);
    if(q.hin>0){q.hin-=dt;s=1+.45*(1-q.hin/.32)+.04*Math.sin(uT.value*60);if(q.hin<=0){this.estalla(q);return;}}else if(q.ap>=1&&muerto<=0){const o=q.obj.position;if(manos.some(m=>m.pad&&posMano(m).distanceTo(o)<.58*q.e)||c.distanceTo(o)<.8*q.e||c.clone().setY(c.y-.8).distanceTo(o)<.75*q.e)this.golpe(q,new V(),true);}
    if(q.ap>=1)basar(q,s);},
  golpe(q,imp,mio){if(q.roto>0||q.hin>0)return;usado('vaina');q.hin=.32;q.mio=mio;son('burbuja',q.obj.position,.8);if(mio)envI(q,'v');},
  estalla(q){q.roto=13;q.no={base:1};const p=q.obj.position.clone();son('vaina',p);fogonazo(p,'#ff8ae0',9,18,.45);onda(p,'#ff9ae0',4);for(let i=0;i<22;i++)fx({tp:i%3?4:8,p:p.clone().add(alAzar(.4)),c:i%3?i%2?'#ff8ae0':'#b8ff6a':'#8a5a9a',s:.24,s1:i%3?.1:1.6,vida:1.1,vel:alAzar(6).addScaledVector(q.n,2),g:i%3?4:0,add:i%3?.6:0,a:.7});
    const c=cabeza().setY(cabeza().y-.4),d=c.sub(p),l=d.length();if(l<4.4&&muerto<=0){vel.addScaledVector(d.divideScalar(l||1),13*(1-l/6)).addScaledVector(q.n,4);vel.y=Math.max(vel.y,6.5);enSuelo=0;manos.forEach(m=>{m.ancla=null;pulso(m,.7,110);});}
    if(q.mio){golpeBase(p,3.9,40,new Set([q.blanco]),false,1.1);empujarBots(p,4,12);const s=suelo(p);if(p.y-s.y<4)crearZona('veneno',s,2.4);}},
  red(q,d){if(d.a==='v')this.golpe(q,new V(),false);}});
// Tinta Pop: los golpes se leen como en una historieta
const GOLPES=['¡POW!','¡ZAS!','¡BAM!','¡CRASH!','¡PUM!'];
function historieta(p){if(mundo.i!==5)return;const c=['#ffe14f','#ff5a7a','#38b6ff'][Math.floor(Math.random()*3)];fx({tp:15,p,c,s:.5,s1:1.15,vida:.7,rot:Math.random()*6,add:0,imp:1});flotar(p.clone().add(new V(0,.15,0)),GOLPES[Math.floor(Math.random()*5)],c,.55,.8);}

// ===================================================================
//  COSAS QUE CEDEN · autos con suspensión y toldos de puesto que bajan con el peso. Solo es aspecto: las cajas de choque no se mueven.
//  Cada visor lo calcula con lo que ve: no viaja nada por la red. Solo se mueve lo que alguien pisa o golpea
// ===================================================================
const ceden=new Set(),_cM=new THREE.Matrix4(),_cN=new THREE.Matrix4(),_cP=new V(),_cQ=new THREE.Quaternion(),_cE=new THREE.Euler();
// y: cuánto baja (m). rx, rz: cabeceo y ladeo (radianes)
const nuevaCeda=()=>({y:new Muelle(0,3,.40),rx:new Muelle(0,2.7,.40),rz:new Muelle(0,2.7,.40),n:0,cx:0,cz:0,dentro:new Set()});
// Autos de la calle y puestos, con su tamaño y su giro
function fichaCeda(g){if(g.ced!==undefined)return g.ced;const B=cajaGrupo(g),a=g.au;if(!a&&g.n!=='Puesto de mercado')return g.ced=null;const S=g.ced=nuevaCeda();S.g=g;S.an=a?.v?-Math.PI/2:0;S.c=B.getCenter(new V()).setY(B.min.y);S.hy=B.max.y-B.min.y;const t=B.getSize(new V());S.hx=(a?.v?t.z:t.x)/2;S.hz=(a?.v?t.x:t.z)/2;S.piso=a?.5:2.2;return S;}
const enCeda=(S,p,q)=>{const x=p.x-S.c.x,z=p.z-S.c.z,c=Math.cos(S.an),s=Math.sin(S.an);return q.set(x*c-z*s,p.y-S.c.y,x*s+z*c);};
let puestosC=null,puestosN=-1;
function cercaCeden(p,r){if(puestosN!==OBJ.length){puestosN=OBJ.length;puestosC=OBJ.filter(g=>g.n==='Puesto de mercado');}const L=[];
  for(const g of calles.lista){const a=g.au;if(Math.abs(a.x-p.x)<r&&Math.abs(a.z-p.z)<r&&autoEntero(g))L.push(fichaCeda(g));}
  for(const g of puestosC){const S=fichaCeda(g);if(Math.abs(S.c.x-p.x)<r&&Math.abs(S.c.z-p.z)<r&&!g.partes.some(o=>o.ido||o.v===false))L.push(S);}
  for(const C of copias)if(C.ced&&C.ced.c.distanceToSquared(p)<r*r*2&&C.ced.recto)L.push(C.ced);return L;}
// Empujón en un punto: dir en el mundo, k de 0 a 1,5
function golpeCeda(S,p,dir,k){if(!S)return;k=Math.min(2.2,k);const l=enCeda(S,p,_cP),c=Math.cos(S.an),s=Math.sin(S.an),x=dir.x*c-dir.z*s,z=dir.x*s+dir.z*c,n=Math.hypot(x,z,dir.y)||1;S.y.v-=k*(.22+.35*Math.max(0,-dir.y/n));S.rx.v+=k*(.85*z/n-.40*(l.z/S.hz)*dir.y/n);S.rz.v-=k*(1.25*x/n-.50*(l.x/S.hx)*dir.y/n);ceden.add(S);}
const sacudirCaja=(b,p,dir,k)=>{const g=b?.grupo;if(b?.copia?.ced)golpeCeda(b.copia.ced,p,dir,k);else if(g&&(g.au&&autoEntero(g)||g.n==='Puesto de mercado'))golpeCeda(fichaCeda(g),p,dir,k);};
// Las explosiones también los sacuden. golpeBase es de Poderes: se llama igual que siempre y después se mira qué había cerca
{const antes=golpeBase;golpeBase=function(p,radio,...x){const r=antes(p,radio,...x);if(radio>1)for(const S of cercaCeden(p,radio+2.5)){const d=_cP.copy(S.c).setY(S.c.y+.6).sub(p),l=d.length();if(l<radio+2.4)golpeCeda(S,p,d.clone(),3.2*(1-l/(radio+2.6)));}return r;};}
const _pie=new V(),yoC={};
function pisaCeda(quien,x,y,z,vy){
  for(const S of cercaCeden(_pie.set(x,y,z),3)){const l=enCeda(S,_pie,_cP);if(Math.abs(l.x)>S.hx+.15||Math.abs(l.z)>S.hz+.15||l.y<S.piso||l.y>S.hy+.24)continue;
    S.n++;S.cx+=l.x/S.hx;S.cz+=l.z/S.hz;S.hoy=relojJuego;ceden.add(S);if(!S.dentro.has(quien)){S.dentro.add(quien);const k=Math.min(1.3,Math.max(0,-vy-1)*.13);S.y.v-=k;S.rx.v+=k*.55*l.z/S.hz;S.rz.v-=k*.75*l.x/S.hx;}}
}
function pasoCeden(dt){
  if(dt<=0)return;for(const S of ceden){S.n=S.cx=S.cz=0;}
  const c=cabeza();yoC.vy=enSuelo>0?yoC.vy*.6:Math.min(vel.y,(yoC.vy||0)*.9);if(enSuelo>0)pisaCeda('yo',c.x,c.y-.8,c.z,yoC.vy||0);
  for(const m of manos){if(m.ancla&&!m.ceA){const v=m.vel,l=v.length();if(l>1.2)for(const S of cercaCeden(m.ancla,3)){const q=enCeda(S,m.ancla,_cP);if(Math.abs(q.x)<S.hx+.2&&Math.abs(q.z)<S.hz+.2&&q.y<S.hy+.2)golpeCeda(S,m.ancla,v,l*.10);}}m.ceA=!!m.ancla;}
  for(const r of Rs)if(r.meta&&r.ve&&r.an)pisaCeda(r,r.g.position.x,r.g.position.y-.8,r.g.position.z,r.an.v.y);
  for(const S of ceden){const n=S.n;if(!n)S.dentro.clear();
    S.y.paso(-.022*Math.min(3,n),dt);S.rx.paso(n?.011*S.cz:0,dt);S.rz.paso(n?-.016*S.cx:0,dt);const t=(m,a)=>{if(Math.abs(m.x)>a){m.x=a*Math.sign(m.x);m.v*=.3;}};t(S.y,.075);t(S.rx,.030);t(S.rz,.040);
    const q=!n&&[S.y,S.rx,S.rz].every(m=>Math.abs(m.x)<.0006&&Math.abs(m.v)<.008);if(q){for(const m of [S.y,S.rx,S.rz])m.x=m.v=0;ceden.delete(S);}S.pinta?S.pinta(S):S.g.au?pintarAuto(S):pintarToldo(S);}
}
// La carrocería baja y se ladea sobre las ruedas. Se escribe solo su lugar en el dibujo común
const formaCeda=(S,M)=>M.multiply(_cN.makeRotationFromEuler(_cE.set(S.rx.x,0,S.rz.x))).multiply(_cN.makeScale(1,1+S.y.x/1.3,1));
function pintarAuto(S){const a=S.g.au;formaCeda(S,a.M.makeRotationY(S.an).setPosition(a.x,a.y,a.z));
  for(let l=0;l<calles.m.length;l+=2){const m=calles.m[l],A=m.instanceMatrix.array;for(let i=0;i<m.count;i++)if(Math.abs(A[i*16+12]-a.x)<.01&&Math.abs(A[i*16+14]-a.z)<.01&&Math.abs(A[i*16+13]-a.y)<.01){for(const o of [m,calles.m[l+1]]){o.setMatrixAt(i,a.M);o.instanceMatrix.needsUpdate=true;}return;}}}
// Toldo del puesto: la lona y sus franjas bajan juntas. Se cambia la altura en la ficha de la ciudad y en el lote que se ve
function pintarToldo(S){const dy=S.y.x*1.5;if(Math.abs(dy-(S.dy||0))<.0008&&dy!==0)return;S.dy=dy;S.lona??=S.g.partes.filter(o=>o.min.y-S.c.y>2.4);
  const pon=(A,n,o,c)=>{for(let i=0;i<n;i++){const k=i*RG;if(Math.abs(A[k+13]-c[0])<.002&&Math.abs(A[k+15]-c[2])<.002&&Math.abs(A[k+14]-c[1])<.002){A[k+1]=(o.min.y+o.max.y)/2+dy;return true;}}return false;},toca=new Set();
  for(const o of S.lona){const c=(o.orig||(o.orig=cuna(o))).c,f=o.sector?.f;if(f)for(const k of ['caja','deco'])if(f[k]&&pon(f[k].a,f[k].n,o,c))break;for(const k of ['caja','lejosC'])if(pon(lotes[k].a,lotes[k].n,o,c)){toca.add(k);break;}}
  for(const k of toca)lotes[k].ib.needsUpdate=true;}
