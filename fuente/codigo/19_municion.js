// ===================================================================
//  LO QUE ENCUENTRAS EN EL MAPA · en las partidas empiezas solo con el escudo
// ===================================================================
const bloqueado=()=>!sandbox&&!(partida.on?partida.fase==='juego':!!con);
let tBloq=-9;function avisaBloqueo(){if(relojJuego-tBloq>2){tBloq=relojJuego;avisar(partida.on?'Espera a que empiece la partida':invitado?'Conectando con la sala…':'Elige un modo para empezar');son('error');}}
const tengo=new Set(['egida']),puedeHab=k=>sandbox||tengo.has(k),ordenHab=()=>sandbox?ORDEN:ORDEN.filter(k=>tengo.has(k));
// Deja al jugador como al nacer: solo la Égida en las dos manos
function nacer(){
  for(const k in enfria)delete enfria[k];tengo.clear();tengo.add('egida');manos.forEach(o=>o.relojK='');
  disco.tiene=false;disco.usos=0;manos.forEach(m=>{soltarCarga(m,false);m.jalaC=null;});for(const t in reserva)reserva[t]=sandbox?FUEGO[t].cap*2:0;if(sandbox){hab.right='egida';hab.left='destello';try{const g=JSON.parse(localStorage.getItem('hab')||'{}');for(const l of ['right','left'])if(HAB[g[l]])hab[l]=g[l];}catch(e){}return;}
  hab.right=hab.left='egida';hab.ulti=0;inv=[null,null,null];marcador();
}
// Al caer sueltas todo ahí mismo y tus habilidades vuelven a repartirse por el mapa
function perderTodo(p){
  if(sandbox)return;for(const a of [alas,...manos.map(m=>m.guante)]){if(!a)continue;a.puesto=false;a.obj.visible=true;a.quieto=false;a.vel.set((Math.random()-.5)*3,3,(Math.random()-.5)*3);a.obj.position.copy(p);}
  for(const a of armas)if(a.funda){a.funda=0;a.obj.visible=true;a.obj.scale.setScalar(1);a.quieto=false;a.vel.set((Math.random()-.5)*3,3,(Math.random()-.5)*3);a.obj.position.copy(p);}
  alas=false;manos.forEach(m=>{m.guante=m.red=m.jala=null;});
  if(disco.tiene)crearDon('disco',p.clone().setY(suelo(p).y+1.1),true);soltarReserva(p);for(const k of tengo){if(k==='egida')continue;const c=p.clone(),s=SALIDAS.map(q=>[q,Math.abs(q.distanceTo(c)-24)+Math.random()*16]).sort((a,b)=>a[1]-b[1])[0][0];crearDon(k,new V(s.x+(Math.random()-.5)*4,1.15,s.z+(Math.random()-.5)*4),true);}
  nacer();
}
// Suelta las balas que llevaba, hasta dos cajas por tipo; las ven todos y las recoge el primero
function soltarReserva(p){
  const l=[];for(const t in reserva)for(let i=0,r=reserva[t];i<2&&r>0;i++){const n=Math.min(FUEGO[t].da,r);r-=n;const c=soltarBalas(p.clone().add(new V((Math.random()-.5)*2.4,0,(Math.random()-.5)*2.4)),t,n);c.nid='M'+TOK+(++nItem);l.push({t,n,id:c.nid,p:F3(c.p.toArray())});}
  if(l.length)envObj('balas',{p:A2(p),l});
}
const DISCO_D={n:'Disco de luz',c:'#39d5ff'},fichaDon=k=>k==='disco'?DISCO_D:HAB[k],dones=[],texDon={};
function dibujoDon(k){if(texDon[k])return texDon[k];const v=document.createElement('canvas');v.width=v.height=192;const g=v.getContext('2d'),c=fichaDon(k).c,f=g.createRadialGradient(96,96,20,96,96,94);f.addColorStop(0,'#0b1130f2');f.addColorStop(.78,'#0b1130d8');f.addColorStop(.86,c);f.addColorStop(.93,c+'66');f.addColorStop(1,c+'00');g.fillStyle=f;g.beginPath();g.arc(96,96,95,0,7);g.fill();if(k==='disco'){g.strokeStyle=c;g.lineWidth=12;g.beginPath();g.arc(96,96,42,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(96,96,12,0,7);g.fill();}else iconoHab(g,k,96,96,52,c);return texDon[k]=new THREE.CanvasTexture(v);}
const geoArosDon=(()=>{const g=new THREE.Group();for(const r of [[0,0,0],[1.1,0,.6]])g.add((o=>{o.rotation.set(...r);return o;})(new THREE.Mesh(new THREE.TorusGeometry(.33,.011,6,30),basico('#ffffff'))));return fundir(g).children[0].geometry;})();
function crearDon(k,p,extra){
  const c=fichaDon(k).c,g=new THREE.Group(),s=new THREE.Sprite(new THREE.SpriteMaterial({map:dibujoDon(k),depthWrite:false,transparent:true,fog:false})),a=new THREE.Mesh(geoArosDon,basico(c)),h=new THREE.Mesh(geoHazDon,auraDe(c,.32));s.scale.setScalar(.46);h.position.y=2.2;let di=null;const color=k==='disco'?(partida.on&&partida.modo!=='todos'?yo.eq:dones.length%2):0;if(k==='disco'){di=mallaDisco();di.pintar(NEON[color]);di.g.visible=true;di.g.rotation.x=Math.PI/2;di.g.scale.setScalar(1.55);g.add(di.g);h.material=auraDe(NEON[color],.32);s.visible=a.visible=false;}const t=new THREE.Sprite(new THREE.SpriteMaterial({map:texturaTexto(fichaDon(k).n,c),depthWrite:false,transparent:true,fog:false}));t.position.y=.52;t.renderOrder=8;g.add(s,a,h,t);g.position.copy(p);g.visible=false;scene.add(g);const d={k,p:p.clone(),obj:g,a,t,h,di,color,f:Math.random()*6,extra,on:true};dones.push(d);return d;
}
const geoHazDon=new THREE.CylinderGeometry(.05,.17,4.6,12,1,true);
const SITIOD=[[3.4,-7],[-26,3.2],[30,24],[-4,-36],[3.2,46],[62,-3]];
function vuelveDisco(d){if(!d.di||!sandbox||d.extra)return;const q=d.p.clone();luego(12,()=>{if(sandbox&&!dones.some(o=>o.di&&o.p.distanceTo(q)<.6))crearDon('disco',q).nid=d.nid;});}
function quitarDon(d){scene.remove(d.obj);d.t.material.dispose();const i=dones.indexOf(d);if(i>=0)dones.splice(i,1);}
// Reparto de cada ronda: igual para todos porque sale de la misma semilla
function repartirDones(){
  [...dones].forEach(quitarDon);if(sandbox){for(const [x,z] of SITIOD){const p=new V(x,1.15,z);chocar(p,.35);crearDon('disco',p).nid='D'+x;}return;}if(!partida.on)return;let z=(partida.sem||7)*7919%2147483647||77;const r=()=>(z=(z*16807)%2147483647)/2147483647;
  const L=[];const hum=[...partida.j.keys()].filter(i=>i<100).length;for(const k of ORDEN)if(k!=='egida')for(let i=0;i<2+Math.floor(Math.max(0,hum-1)/2);i++)L.push(k);L.push('fractura','disco','disco','disco');for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
  const S=SALIDAS.filter(p=>Math.abs(p.x)<62&&Math.abs(p.z)<62),T=azoteas.filter(p=>Math.hypot(p.x,p.z)<58&&p.y<24&&!cajas.some(b=>b.containsPoint(new V(p.x,p.y+1,p.z))));for(const l of [S,T])for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]];}
  const fijos=[[2.6,40],[-2.6,40],[2.6,-40],[-2.6,-40],[0,50],[0,-50]];L.forEach((k,i)=>{let p;if(i<fijos.length)p=new V(fijos[i][0],1.15,fijos[i][1]);else if(i%4===3&&T.length){const q=T.pop();p=new V(q.x,q.y+1.1,q.z);}else{const q=S.pop();p=new V(q.x+(r()-.5)*5,1.15,q.z+(r()-.5)*5);}const n=chocar(p,.35);crearDon(k,p).nid='d'+i;});
}
function darHab(m,k){
  const l=m.lado==='left'?'left':'right',D=fichaDon(k),b=l==='left'?'X':'A';if(k==='disco'){disco.tiene=true;disco.usos=3;avisar('Disco de luz: está en tu espalda, detrás del hombro');}
  else{const nueva=!tengo.has(k);tengo.add(k);if(nueva||hab[l]!==k)hab[l]=k;recarga[k]=0;if(k==='elixir')hab.frascos=nueva?2:Math.min(3,hab.frascos+1);if(k==='cometa')hab.cometas=2;if(k==='fractura')hab.ulti=Math.max(hab.ulti,60);avisar(b+': '+D.n+(tengo.size>2?' · Mantén '+(l==='left'?'Y':'B')+' para cambiar':''));}
  manos.forEach(o=>o.relojK='');marcador();son('habilidad_toma');pulso(m,.7,110);
}
function pasoDones(dt){
  const c=cabeza(),no=bloqueado();for(let i=dones.length-1;i>=0;i--){const d=dones[i];d.f+=dt;const l=d.p.distanceTo(c);d.obj.visible=l<36&&!d.tapa;if(!d.obj.visible)continue;d.obj.position.y=d.p.y+Math.sin(d.f*2.2)*.07;d.a.rotation.set(d.f*.7,d.f*1.5,0);if(d.di)d.obj.rotation.y=d.f*1.5;d.t.visible=l<11;if(l<11){const k=.7+l*.07;d.t.scale.set(k,k*.1875,1);}d.h.visible=l>3;d.a.visible=!d.di&&l<30;
    if(l<16&&Math.random()<.12)fx({tp:0,p:d.p.clone().add(alAzar(.4)),c:fichaDon(d.k).c,s:.06,vida:.8,vel:new V(0,.8,0)});
    if(no||muerto>0||l>3)continue;let m=null,mj=.46;for(const o of manos)if(o.pad){const q=posMano(o).distanceTo(d.obj.position);if(q<mj){mj=q;m=o;}}if(!m&&Math.hypot(c.x-d.p.x,c.z-d.p.z)<.45&&Math.abs(c.y-d.p.y)<.9)m=manos.find(o=>o.pad&&hab[o.lado==='left'?'left':'right']==='egida')||manos.find(o=>o.pad);if(!m)continue;
    if(d.di){if(disco.tiene&&disco.usos>=3){d.t.visible=true;continue;}if(disco.est!=='espalda')continue;disco.color=d.color;disco.m.pintar(colorDisco());}
    darHab(m,d.k);if(d.di)disco.rec={m,t:.8}; /* si cierras la mano al tocarlo, se queda en ella */ vuelveDisco(d);gastado(d);
    const p=d.obj.position,q=fichaDon(d.k).c;sello('mistico',p.clone(),c.clone().sub(p).normalize(),.5,.5,q);for(let j=0;j<18;j++)fx({tp:j%3?11:1,p,c:j%4?q:'#ffffff',s:.18,vida:.5,vel:alAzar(4),g:3});quitarDon(d);}
}
// Lo que esté pegado al panel se aparta para que se pueda leer
const tapados=[];function despejarPanel(){
  const v=panel.g.visible;if(!v){if(tapados.length){for(const o of tapados){if(o.obj.userData.tapa){o.obj.visible=true;o.obj.userData.tapa=false;}o.tapa=false;}tapados.length=0;}return;}
  const p=panel.g.position,c=cabeza(),r=p.distanceTo(c)+.7;for(const o of [...armas,...poderes,...frutas,...dones,...cosas,...municiones])if(o.obj?.visible&&!o.dueno&&o.obj.position.distanceTo(c)<r&&!tapados.includes(o)){o.obj.visible=false;o.obj.userData.tapa=true;o.tapa=true;tapados.push(o);}else if(o.tapa&&o.obj)o.obj.visible=false;}
// Burbuja de otro universo: botín en el centro
function sitioBurbuja(){const c=cabeza(),l=SALIDAS.map(p=>[p,Math.abs(p.distanceTo(c)-26)+Math.random()*12]).sort((a,b)=>a[1]-b[1]);return l[0][0].clone();}
function botinBurbuja(p){if(tuto.on||!sandbox&&!partida.on||!mando0())return;const q=p.clone().setY(1.6);for(let i=0;i<4;i++)luego(.4+i*.18,()=>soltarPremio(q.clone(),i));const l=ORDEN.filter(k=>k!=='egida'&&!tengo.has(k));if(!sandbox)for(let i=0;i<2&&l.length;i++){const k=l.splice(Math.floor(Math.random()*l.length),1)[0];crearDon(k,q.clone().add(new V(i?1.6:-1.6,-.4,1.2)),true);}frutaExtra(q.clone()).vuela=new V(2,5,-2);}
// ===================================================================
//  MUNICIÓN, RECARGA Y DOS MANOS
//  Cada arma lleva su cargador; las balas de repuesto van en tu cinturón.
//  Recarga rápida: apunta el arma al piso o haz clic en la palanca derecha.
//  Recarga manual: agarra un cargador del cinturón, acércalo al arma y jala la corredera.
// ===================================================================
const libreM=o=>!!o.pad&&!o.arma&&!o.poder&&!o.disco&&!o.red&&!o.jala&&!o.habOn&&!o.guiando;
const otraMano=m=>manos.find(o=>o!==m);
function enCinto(p){const r=p.clone().sub(cabeza()).applyAxisAngle(ARRIBA,-giroCuerpo());return Math.abs(r.x)<.44&&r.y<-.40&&r.y>-.92&&r.z>-.36&&r.z<.24;}
const enArma=(a,v)=>v.clone().applyQuaternion(a.obj.quaternion).add(a.obj.position);
const faltan=a=>FUEGO[a.tipo]&&(a.n<FUEGO[a.tipo].cap||!a.mag);
const quedan=t=>sandbox&&probar.balas?999:reserva[t];
const gastaR=(t,n)=>{if(!(sandbox&&probar.balas))reserva[t]=Math.max(0,reserva[t]-n);};
const devuelve=(t,n)=>{reserva[t]=Math.min(FUEGO[t].max,reserva[t]+n);};
// ---- Pieza que cae al piso (cargador vacío, cartucho) ----
function caePieza(t,p,q,v){const o=cargaDe(t);o.position.copy(p);o.quaternion.copy(q);scene.add(o);caidas.push({o,v,g:alAzar(6),t:2.6});if(caidas.length>8)scene.remove(caidas.shift().o);}
function pasoCaidas(dt){for(let i=caidas.length-1;i>=0;i--){const c=caidas[i];c.t-=dt;c.v.y-=9.8*dt;c.o.position.addScaledVector(c.v,dt);c.o.rotation.x+=c.g.x*dt;c.o.rotation.z+=c.g.z*dt;const n=chocar(c.o.position,.03);if(n){c.v.addScaledVector(n,-1.35*Math.min(0,c.v.dot(n))).multiplyScalar(.6);c.g.multiplyScalar(.5);}if(c.t<.4)c.o.scale.setScalar(Math.max(.01,c.t/.4));if(c.t<0){scene.remove(c.o);caidas.splice(i,1);}}}
function sacarCargador(a){const P=a.obj.userData.partes?.cargador;if(P&&a.mag){a.obj.updateMatrixWorld(true);caePieza(a.tipo,P.getWorldPosition(new V()),P.getWorldQuaternion(new THREE.Quaternion()),FUEGO[a.tipo].saca.clone().applyQuaternion(a.obj.quaternion).multiplyScalar(1.2).add(vel));}a.mag=false;son('carga_saca',a.obj.position);}
function cerrarCorredera(a){a.abierta=false;a.pc=1;a.cierra=true;son('corredera',a.obj.position);a.vista=null;}
// ---- Al jalar el gatillo ----
function puedeTirar(m,a){
  if(a.re){if(a.tipo==='escopeta'&&a.n>0)a.re=null;else return false;}
  if(a.mag&&a.n>0){if(a.abierta){if(!m.antes){cerrarCorredera(a);a.espera=.16;pulso(m,.4,30);}return false;}return true;} // el primer gatillazo suelta la corredera
  if(!m.antes){son('seco');pulso(m,.22,22);avisar(quedan(a.tipo)>0?'Sin balas: apunta al piso para recargar, o usa el cinturón':'Sin balas: busca una caja de munición');}return false;
}
function trasTirar(m,a){a.n--;a.pc=1;a.cierra=true;a.vista=null;if(a.n<=0&&a.tipo!=='cohete'){a.abierta=true;if(a.tipo!=='escopeta')a.cierra=false;}if(a.tipo==='escopeta'){a.cierra=false;a.pc=0;a.bom=.0001;}if(a.tipo==='cohete')a.mag=false;}
// ---- Recarga rápida: el arma la hace sola ----
function recargaRapida(m,a){
  const F=FUEGO[a.tipo];if(!F||a.re||!faltan(a)||a.espera>.35)return false;
  if(quedan(a.tipo)<=0){if(!(a.sinT>relojJuego-1.6)){a.sinT=relojJuego;avisar('No te quedan '+F.n);son('error');pulso(m,.2,30);}return false;}
  a.re={t:0,f:0};a.fina=false;a.vista=null;pulso(m,.35,40);if(a.tipo==='pistola'||a.tipo==='metralleta'){devuelve(a.tipo,a.n);a.n=0;sacarCargador(a);}return true;
}
function pasoRapida(m,a,dt){
  const R=a.re,F=FUEGO[a.tipo];R.t+=dt;const u=R.t/F.rap;
  if(a.tipo==='escopeta'){ // cartucho por cartucho; el gatillo la interrumpe
    a.pm=Math.max(0,1-(R.t%F.rap)/F.rap*1.6);if(R.t>=F.rap){R.t-=F.rap;if(quedan('escopeta')>0){gastaR('escopeta',1);a.n++;a.vista=null;son('cartucho',a.obj.position);pulso(m,.35,25);}if(a.n>=F.cap||quedan('escopeta')<=0){a.re=null;if(a.abierta){a.abierta=false;a.bom=.2;}}}return;}
  if(R.f===0&&u>.32){R.f=1;a.mag=true;a.pm=1.5;}
  if(R.f===1){a.pm=Math.max(0,1.5*(1-(u-.32)/.34));if(u>.66){R.f=2;a.pm=0;const n=Math.min(F.cap,quedan(a.tipo));gastaR(a.tipo,n);a.n=n;a.vista=null;son('carga_mete',a.obj.position);pulso(m,.6,45);}}
  if(u>=1){a.re=null;if(a.abierta||a.tipo!=='cohete')cerrarCorredera(a);pulso(m,.4,30);}
}
// ---- Cargador en la mano libre ----
function tomarCarga(o,a){
  const t=a.tipo,F=FUEGO[t];if(quedan(t)<=0){if(!(a.sinT>relojJuego-1.6)){a.sinT=relojJuego;avisar('No te quedan '+F.n);son('error');}return false;}
  const n=Math.min(t==='escopeta'?Math.min(2,F.cap-a.n):F.cap,quedan(t));if(n<=0)return false;gastaR(t,n);const obj=cargaDe(t);scene.add(obj);o.lleva={t,n,obj,de:a,sig:0};a.vista=null;pulso(o,.45,35);son('carga_saca',null,.7);return true;
}
function soltarCarga(o,guarda=true){const L=o.lleva;if(!L)return;o.lleva=null;scene.remove(L.obj);if(guarda)devuelve(L.t,L.n);if(L.de)L.de.vista=null;}
function pasoCarga(o,a,dt){
  const L=o.lleva,q=o.rayo.getWorldQuaternion(new THREE.Quaternion()),p=posMano(o).add(new V(0,.02,-.035).applyQuaternion(q));L.obj.position.copy(p);L.obj.quaternion.copy(q);if(L.t==='cohete')L.obj.position.add(new V(0,.03,-.05).applyQuaternion(q));
  if(!a||a.tipo!==L.t||L.de!==a){if(!boton(o,1)||!a)soltarCarga(o);return;}
  const F=FUEGO[L.t],w=enArma(a,F.pozo),d=p.distanceTo(w),r=L.t==='cohete'?.24:.155;
  if(d<r*1.7){ // cerca de la boca, el cargador se alinea solo
    const k=THREE.MathUtils.clamp(1-(d-r)/(r*.7),0,1),P=a.obj.userData.partes?.cargador,pq=P?P.getWorldQuaternion(new THREE.Quaternion()):a.obj.quaternion;L.obj.position.lerp(enArma(a,F.pozo).addScaledVector(F.saca.clone().applyQuaternion(a.obj.quaternion),L.t==='cohete'?.02:.06),k*.8);L.obj.quaternion.slerp(pq,k*.9);
    if(L.t!=='escopeta'&&L.t!=='cohete'&&a.mag&&d<r*1.5){devuelve(a.tipo,a.n);a.n=0;sacarCargador(a);a.abierta=true;a.vista=null;pulso(a.dueno,.3,25);} // el viejo cae para dejar sitio
  }
  if(d<r||!boton(o,1)&&d<r*1.35){
    if(a.re)a.re=null;
    if(L.t==='escopeta'){L.sig-=dt;if(L.sig<=0){L.sig=.17;L.n--;a.n++;a.vista=null;a.pm=1;son('cartucho',w);pulso(o,.4,22);pulso(a.dueno,.25,18);if(a.n>=F.cap){devuelve('escopeta',L.n);L.n=0;}if(L.n<=0){scene.remove(L.obj);o.lleva=null;a.fina=true;if(!a.abierta)return;avisar('Bombea el guardamanos o jala el gatillo');}}}
    else{scene.remove(L.obj);o.lleva=null;a.n=L.n;a.mag=true;a.pm=.55;a.fina=true;a.vista=null;son('carga_mete',w);pulso(o,.7,45);pulso(a.dueno,.5,40);if(L.t==='cohete')a.abierta=false;else if(a.abierta)avisar(L.t==='pistola'?'Jala la corredera hacia atrás o aprieta el gatillo':'Jala la palanca de carga o aprieta el gatillo');}
    return;}
  if(!boton(o,1)){if(p.y>cabeza().y-1.5&&!enCinto(p))caePieza(L.t,p,q,(o.vel||new V()).clone().multiplyScalar(.6));soltarCarga(o);} // si lo sueltas lejos vuelve a tu reserva
}
// ---- Al cerrar la mano libre cerca del arma que lleva la otra ----
function agarreArma(o,p){
  const m=otraMano(o),a=m.arma;if(!a||!libreM(o)||o.lleva||a.puesto)return false;const F=FUEGO[a.tipo],G=AGARRA[a.tipo];
  if(F&&faltan(a)&&a.tipo!=='baston'&&enCinto(p)&&p.distanceTo(a.obj.position)>.16&&tomarCarga(o,a))return true;
  if(F?.jala&&(a.abierta||a.n>0&&!a.seg&&a.tipo==='pistola'&&p.distanceTo(enArma(a,F.jala))<.07)&&p.distanceTo(enArma(a,F.jala))<.14){o.jalaC={a,z:ejeAtras(a,p)};pulso(o,.35,25);return true;}
  if(F&&a.mag&&(a.tipo==='pistola'||a.tipo==='metralleta')&&!a.re){const l=p.clone().sub(a.obj.position).applyQuaternion(a.obj.quaternion.clone().invert());if(l.distanceTo(F.pozo.clone().addScaledVector(F.saca,a.tipo==='pistola'?.055:.10))<.085&&a.n<F.cap){const n=a.n;sacarManual(o,a,n);return true;}}
  if(G&&!a.re){const l=p.clone().sub(a.obj.position).applyQuaternion(a.obj.quaternion.clone().invert()),s=THREE.MathUtils.clamp(l.clone().sub(G.b).dot(G.d),G.min,G.max),q=G.b.clone().addScaledVector(G.d,s);if(q.distanceTo(l)<G.r){a.seg=o;o.apoyo=a;a.zs=s;a.zs0=s;a.q2=a.obj.quaternion.clone();a.zm=ejeAtras(a,p);pulso(o,.5,40);son('toma',null,.7);return true;}}
  return false;
}
function sacarManual(o,a,n){const obj=cargaDe(a.tipo);scene.add(obj);a.mag=false;a.n=0;a.abierta=true;a.vista=null;o.lleva={t:a.tipo,n,obj,de:null,sig:0,vieja:true};son('carga_saca');pulso(o,.4,30);}
const ejeAtras=(a,p)=>p.clone().sub(posMano(a.dueno)).dot(new V(0,0,1).applyQuaternion(a.q2&&a.seg?a.q2:a.obj.quaternion));
function soltarApoyo(a){if(a.seg){a.seg.apoyo=null;a.seg=null;}a.q2=null;}
// ---- Orientación con las dos manos: la línea entre ellas manda, el giro lo pone la mano del gatillo ----
const _qd=new THREE.Quaternion();
function dosManos(a,dt){
  const m=a.dueno,o=a.seg,G=AGARRA[a.tipo],qm=a.obj.quaternion.clone(),p=posMano(o),org=posMano(m);let meta=qm;
  if(!G.par){const f=G.b.clone().addScaledVector(G.d,a.zs).add(new V(m.lado==='left'?.022:-.022,a.espada?0:.04,a.espada?-.028:-.045)),d=p.clone().sub(org),w=f.clone().applyQuaternion(qm).normalize(),l=d.length();
    if(l>.05){d.divideScalar(l);if(f.dot(G.d)<0&&G.filo)meta=qm;else{const an=w.angleTo(d);if(an>1.35){soltarApoyo(a);return;}meta=_qd.setFromUnitVectors(w,d).multiply(qm).clone();}}}
  if(!a.q2)a.q2=qm.clone();const an=a.q2.angleTo(meta);a.q2.slerp(meta,1-Math.exp(-dt*(G.par?11+an*130:17+an*190))); // quieta filtra el temblor; en movimiento no se atrasa
  a.obj.quaternion.copy(a.q2);a.obj.position.set((m.lado==='left'?1:-1)*.022,a.espada?0:.04,a.espada?-.028:-.045).applyQuaternion(a.q2).add(org);
}
function manoEnArma(o){const a=o.apoyo;if(!a||!a.dueno)return false;const G=AGARRA[a.tipo],P=a.tipo==='escopeta'?(a.pc||0)*FUEGO.escopeta.rec:0,l=o.lado==='left'?1:-1,q=a.q2||a.obj.quaternion;
  o.bola.position.copy(enArma(a,G.b.clone().addScaledVector(G.d,a.zs).add(new V(G.des[0]*l,G.des[1],G.des[2]+P))));o.bola.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(G.giro[0],-G.giro[1]*l,G.giro[2]*l,'YXZ')));return true;}
// ---- Cada cuadro ----
function pasoArmas(dt){
  pasoCaidas(dt);let conF=null,pide=false;
  for(const a of armas){if(a.seg&&(!a.dueno||a.seg.apoyo!==a||!boton(a.seg,1)||a.seg.arma||a.seg.red||posMano(a.seg).distanceTo(enArma(a,AGARRA[a.tipo].b.clone().addScaledVector(AGARRA[a.tipo].d,a.zs)))>.42))soltarApoyo(a);if(a.dueno||a.quieto)continue;if(a.re)a.re=null;}
  for(const m of manos){
    const a=m.arma,F=a&&FUEGO[a.tipo],o=otraMano(m);
    if(o.lleva&&!m.arma)pasoCarga(o,null,dt);
    if(m.jalaC&&(!boton(m,1)||m.jalaC.a.dueno!==o)){const J=m.jalaC;m.jalaC=null;if(J.lista)cerrarCorredera(J.a);else J.a.cierra=!J.a.abierta;}
    if(!F){if(a)a.q2=a.seg?a.q2:null;continue;}conF=a;if(faltan(a)&&(a.n<=Math.ceil(F.cap*.34)||!a.mag))pide=true;
    // gesto y botón de recarga rápida
    const d=new V(0,0,-1).applyQuaternion(a.obj.quaternion);if(m.ancla)a.piso=relojJuego;a.abajo=d.y<-.93&&!boton(m,0)&&!m.ancla&&!(a.piso>relojJuego-.45)&&m.vel.clone().sub(vel).length()<1.6&&!(a.ultT>relojJuego-.45)?(a.abajo||0)+dt:0;
    if((a.abajo>.2||m.lado==='right'&&boton(m,3)&&!m.clicR||o.lado==='right'&&!o.arma&&boton(o,3)&&!o.clicR)&&!o.lleva&&!o.jalaC)recargaRapida(m,a);
    if(m.lado==='right')m.clicR=boton(m,3);else if(o.lado==='right'&&!o.arma)o.clicR=boton(o,3);
    if(a.re)pasoRapida(m,a,dt);else if(!o.lleva||L0(o)!==a.tipo)a.pm=Math.max(0,(a.pm||0)-dt*7);
    // con el agarre cerrado, pasar por el cinturón saca otro cargador sin soltar el botón
    if(o.lleva)pasoCarga(o,a,dt);else if(libreM(o)&&!o.apoyo&&!o.jalaC&&boton(o,1)&&o.recien>relojJuego-6&&faltan(a)&&a.tipo==='escopeta'&&enCinto(posMano(o)))tomarCarga(o,a);if(o.lleva)o.recien=relojJuego;
    const z=libreM(o)&&!o.lleva&&faltan(a)&&quedan(a.tipo)>0&&enCinto(posMano(o));if(z&&!o.enC)pulso(o,.14,18);o.enC=z; // un toque leve: ahí está el cinturón
    // corredera con la mano
    if(o.jalaC){const J=o.jalaC,k=THREE.MathUtils.clamp((ejeAtras(a,posMano(o))-J.z)/(F.rec*1.1),0,1);if(k>.86&&!J.lista){J.lista=true;pulso(o,.5,30);son('corredera_a',a.obj.position);}a.pc=J.lista?Math.max(k,.0):Math.max(k,a.abierta?.9:0);a.cierra=false;if(J.lista&&k<.25){o.jalaC=null;cerrarCorredera(a);pulso(o,.6,40);}}
    // guardamanos de la escopeta: con la segunda mano bombeas tú, y más rápido
    if(a.tipo==='escopeta'){
      if(a.seg){const k=THREE.MathUtils.clamp((ejeAtras(a,posMano(a.seg))-a.zm)/.075,0,1);if(a.bom>0||a.abierta&&a.n>0){if(k>.8&&!a.atras){a.atras=true;son('bomba',a.obj.position,.9);pulso(a.seg,.55,35);}if(a.atras&&k<.3){a.atras=false;a.bom=0;a.abierta=false;a.espera=Math.min(a.espera,.05);a.vista=null;pulso(a.seg,.5,30);}}if(a.atras||k>.12)a.pc=k;else if(!(a.bom>0))a.pc=0;a.zm+=(ejeAtras(a,posMano(a.seg))-a.zm)*Math.min(1,dt*(k<.12?1.2:.0));}
      if(a.bom>0&&!a.atras){a.bom+=dt;const u=(a.bom-(a.seg?.62:.26))/.36;if(u>0&&!a.sonB&&!a.seg){a.sonB=true;}if(u>0)a.pc=u<.5?u*2:Math.max(0,2-u*2);if(u>=1){a.bom=0;a.sonB=false;a.pc=0;if(a.n>0)a.abierta=false;}}
    }else if(a.cierra)a.pc=Math.max(0,(a.pc||0)-dt*13);else if(a.abierta&&!o.jalaC)a.pc=Math.min(1,(a.pc||0)+dt*16);
    contadorArma(m,a,dt);
  }
  for(const a of armas)verPartes(a,dt);
  cintoVe(conF,pide,dt);
}
const L0=o=>o.lleva?.t;
// Corredera y cargador pesan: se retrasan, golpean el tope y se asientan. Solo se mueven las piezas; a.obj, de donde sale la bala, no cambia
const _iV=new V(),_iQ=new THREE.Quaternion();
function inercia(a,dt){
  const o=a.obj;let I=a.ine;if(!I||I.p.distanceToSquared(o.position)>4)I=a.ine={p:o.position.clone(),q:o.quaternion.clone(),v:new V(),vl:new V(),g:new V(),co:new Muelle(0,15,.42),cx:new Muelle(0,8,.3),cz:new Muelle(0,8,.3),cy:new Muelle(0,11,.4),pc:a.pc||0,pm:a.pm||0,mag:a.mag};
  if(dt<=0)return I;_iV.copy(o.position).sub(I.p).divideScalar(dt).clampLength(0,20);I.p.copy(o.position);I.v.lerp(_iV,1-Math.exp(-40*dt));I.vl.lerp(I.v,1-Math.exp(-9*dt));
  _iQ.copy(o.quaternion).invert();const d=_iV.copy(I.v).sub(I.vl).applyQuaternion(_iQ),q=I.q.invert().premultiply(_iQ).invert(),s=(q.w<0?-2:2)/dt;I.g.lerp(new V(q.x*s,q.y*s,q.z*s).clampLength(0,14),1-Math.exp(-30*dt));I.q.copy(o.quaternion);
  const pc=a.pc||0,pm=a.pm||0;if(I.pc>.02&&pc<=0)I.co.v-=.55;if(I.pc<.8&&pc>.95)I.co.v+=.35;if(I.pm>.02&&pm<=0){I.cy.v+=.42;I.cx.v+=2.2;}I.pc=pc;I.pm=pm; // choca contra el tope
  const t=(x,m)=>THREE.MathUtils.clamp(x,-m,m);I.co.paso(t(-d.z*.0011,.0045),dt);I.cx.paso(t(d.z*.014-I.g.x*.006,.05),dt);I.cz.paso(t(-d.x*.014-I.g.z*.006,.05),dt);I.cy.paso(t(-d.y*.0006,.002),dt);return I;
}
function verPartes(a,dt){if(a.peso){if(a.dueno)pasoPeso(a.peso,dt,a.dueno.lado==='left'?-1:1);else if(!a.peso.quieta)reposarPeso(a.peso);}const P=a.obj.userData.partes;if(!P||!a.obj.visible||a.cer===false)return;const d2=a.obj.position.distanceToSquared(cabeza()),ce=a.dueno||d2<260;if(a.obj.userData.p12)nivelP12(a.obj,!!a.dueno||d2<2.4);if(P.corredera)P.corredera.visible=ce;if(!ce){if(P.cargador)P.cargador.visible=false;return;}const F=FUEGO[a.tipo],I=a.dueno?inercia(a,dt):a.ine=null;
  if(P.corredera){const b=P.corredera.userData.p0||(P.corredera.userData.p0=P.corredera.position.clone());P.corredera.position.copy(b);P.corredera.position.z+=(a.pc||0)*F.rec+(I?THREE.MathUtils.clamp(I.co.x,-.002,.006):0);}
  if(P.cargador){const b=P.cargador.userData.p0||(P.cargador.userData.p0=P.cargador.position.clone());P.cargador.visible=a.tipo==='cohete'?a.n>0||a.re?.f===1:a.mag!==false;P.cargador.position.copy(b).addScaledVector(F.saca,(a.pm||0)*(a.tipo==='cohete'?.3:.12));const r=P.cargador.userData.r0??=P.cargador.rotation.clone();P.cargador.rotation.copy(r);if(I&&a.tipo!=='cohete'){P.cargador.rotation.x+=THREE.MathUtils.clamp(I.cx.x,-.07,.07);P.cargador.rotation.z+=THREE.MathUtils.clamp(I.cz.x,-.07,.07);P.cargador.position.y+=THREE.MathUtils.clamp(I.cy.x,-.004,.003);}}}
// ---- Contador junto al arma ----
function contadorArma(m,a,dt){
  if(!a.cont){const v=document.createElement('canvas');v.width=160;v.height=72;const t=new THREE.CanvasTexture(v),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true}));s.scale.set(.092,.0414,1);s.renderOrder=7;scene.add(s);a.cont={v,t,s};}
  const k=[a.n,quedan(a.tipo),a.re?1:0,a.fina,a.abierta].join();
  if(a.vista!==k){a.vista=k;const g=a.cont.v.getContext('2d'),F=FUEGO[a.tipo],f=a.n/F.cap;g.clearRect(0,0,160,72);g.fillStyle='#0a0f22c8';redondo(g,2,2,156,68,14);g.fill();g.textBaseline='middle';g.textAlign='right';g.font='900 46px sans-serif';g.fillStyle=a.n<=0?'#ff5264':a.fina?'#ffe07a':f<=.34?'#ffb04a':'#ffffff';g.fillText(String(a.n),88,37);g.textAlign='left';g.font='bold 26px sans-serif';g.fillStyle='#a9b6de';g.fillText('/'+(quedan(a.tipo)>900?'∞':quedan(a.tipo)),94,42);a.cont.t.needsUpdate=true;}
  const l=m.lado==='left'?1:-1;a.cont.s.visible=true;{const p=!!a.obj.userData.p12;a.cont.s.scale.set(p?.064:.092,p?.0288:.0414,1);a.cont.s.position.copy(enArma(a,p?a.tipo==='pistola'?new V(l*.062,.036,.03):new V(l*.074,.004,.045):new V(l*.082,a.tipo==='cohete'?.05:.075,.015)));}a.cont.uso=relojJuego;
}
// ---- Cinturón con los cargadores ----
const cinto=(()=>{const g=new THREE.Group(),b=[];for(const l of [-1,1]){const u=new THREE.Group();u.add(pieza(.10,.085,.045,polimero,0,0,0),pieza(.104,.02,.05,negroM,0,.036,0));for(let i=0;i<3;i++)u.add(pieza(.022,.05,.024,metal,-.032+i*.032,.045,0),pieza(.024,.008,.026,laton,-.032+i*.032,.072,0));fundir(u);const a=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),auraDe('#ffd27a',.9));a.position.set(0,.04,-.03);u.add(a);b.push(a);u.rotation.y=-l*.35;u.position.set(l*.2,-.63,-.13);g.add(u);}g.visible=false;g.userData.b=b;scene.add(g);return g;})();
function cintoVe(a,pide,dt){cinto.visible=!!a&&muerto<=0;for(const x of armas)if(x.cont&&x.cont.uso!==relojJuego)x.cont.s.visible=false;if(!a)return;cinto.position.copy(cabeza());cinto.rotation.y=giroCuerpo();const k=pide&&quedan(a.tipo)>0?.55+.45*Math.sin(uT.value*7):0;cinto.userData.b.forEach(b=>{b.visible=k>0;b.material.uniforms.o.value=k*.8;});}
// ---- Cajas de munición repartidas por la ciudad ----
const municiones=[];
const modeloCaja=(()=>{const M={};return t=>{if(!M[t]){const g=new THREE.Group(),c=fis({pistola:'#3f5a4a',metralleta:'#54503a',escopeta:'#5a3530',cohete:'#3b4654'}[t],.12,.55,0,{capa:20}),b=fis(FUEGO[t].c,.1,.4,.5);
  g.add(pieza(.40,.035,.26,c,0,-.095,0),pieza(.40,.17,.02,c,0,0,-.12),pieza(.40,.17,.02,c,0,0,.12),pieza(.02,.17,.26,c,-.19,0,0),pieza(.02,.17,.26,c,.19,0,0),pieza(.41,.018,.27,negroM,0,.02,0),pieza(.41,.03,.275,b,0,-.045,0));const ta=pieza(.40,.02,.26,c,0,.155,-.215);ta.rotation.x=-1.15;g.add(ta);for(const l of [-1,1])g.add(tuboA([[-.04,.05],[-.045,.085],[.045,.085],[.04,.05]],.006,metal,l*.205));
  if(t==='cohete')for(const l of [-1,1]){const r=cargaCohete();r.scale.setScalar(.8);r.rotation.y=Math.PI/2;r.position.set(.03,.075,l*.05);g.add(r);}
  else if(t==='escopeta')for(let i=0;i<6;i++)for(let j=0;j<4;j++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.09,8),cartuchoR),q=new THREE.Mesh(new THREE.CylinderGeometry(.0225,.0225,.025,8),laton);r.position.set(-.145+i*.058,.035,-.085+j*.056);q.position.set(-.145+i*.058,.082,-.085+j*.056);g.add(r,q);}
  else for(let i=0;i<8;i++)for(let j=0;j<5;j++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.0135,.0135,.09,5,1,true),laton),q=new THREE.Mesh(new THREE.ConeGeometry(.0135,.034,5,1,true),metal);r.position.set(-.16+i*.0455,.035,-.088+j*.044);q.position.set(-.16+i*.0455,.097,-.088+j*.044);g.add(r,q);}
  M[t]=fundir(g).children.find(o=>o.isMesh).geometry;}return new THREE.Mesh(M[t],matFisV);};})();
function crearMunicion(t,p,extra,n){const g=new THREE.Group(),m=modeloCaja(t),h=new THREE.Mesh(geoHazDon,auraDe(FUEGO[t].c,.20)),s=rotulo(FUEGO[t].n[0].toUpperCase()+FUEGO[t].n.slice(1),FUEGO[t].c,.7);h.position.y=2.2;h.scale.set(.8,.8,.8);s.position.y=.34;s.renderOrder=8;g.add(m,h,s);g.position.copy(p);g.visible=false;scene.add(g);const c={t,p:p.clone(),obj:g,m,h,s,on:true,f:Math.random()*6,extra,v:0,n};municiones.push(c);return c;}
function quitarMunicion(c){scene.remove(c.obj);const i=municiones.indexOf(c);if(i>=0)municiones.splice(i,1);}
function recogerMunicion(c){
  const F=FUEGO[c.t];if(reserva[c.t]>=F.max){if(!(c.lleno>relojJuego-2)){c.lleno=relojJuego;avisar('Ya llevas todas las '+F.n+' que puedes');}return false;}
  const n=Math.min(c.n??F.da,F.max-reserva[c.t]);reserva[c.t]+=n;c.on=false;if(c.nid)envObj('cogida',{p:[0,0,0],id:c.nid});c.obj.visible=false;c.v=12;avisar('+'+n+' '+F.n);son('municion',null);for(let i=0;i<10;i++)fx({tp:i%3?11:0,p:c.obj.position.clone().add(alAzar(.15)),c:F.c,s:.08,vida:.5,vel:alAzar(2).add(new V(0,1.5,0)),g:4});manos.forEach(m=>{if(m.arma)m.arma.vista=null;});return true;}
function pasoMunicion(dt){
  const c=cabeza(),no=bloqueado();for(let i=municiones.length-1;i>=0;i--){const q=municiones[i];
    if(!q.on){if(q.extra)quitarMunicion(q);else if(sandbox&&(q.v-=dt)<=0)q.on=true;continue;}
    if(q.vy!==undefined){const s=suelo(q.p).y+.42;q.vy-=9.8*dt;q.p.y+=q.vy*dt;if(q.p.y<=s){q.p.y=s;if(q.vy<-2){q.vy*=-.3;son('metal',q.p,.4,1.2);}else q.vy=undefined;}} // copia soltada: cae al piso
    q.f+=dt;const l=q.p.distanceTo(c);q.obj.visible=l<32&&!q.tapa;if(!q.obj.visible)continue;q.m.rotation.y=q.f*.7;q.obj.position.y=q.p.y+Math.sin(q.f*2)*.04;q.s.visible=l<6.5;q.h.visible=l>4&&l<30;
    if(no||muerto>0||l>2.6)continue;let m=null;for(const o of manos)if(o.pad&&posMano(o).distanceTo(q.obj.position)<.42)m=o;if(!m&&Math.hypot(c.x-q.p.x,c.z-q.p.z)<.75&&c.y>q.p.y-.4&&c.y-q.p.y<2)m=manos.find(o=>o.arma)||manos[0];if(m&&recogerMunicion(q)){pulso(m,.45,45);if(q.extra)quitarMunicion(q);}}
}
// Reparto por las esquinas y algunas azoteas; igual en cada ronda
const SITIOM=(()=>{const L=[],T=['pistola','metralleta','escopeta','pistola','cohete','metralleta','escopeta','pistola'];let k=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){if((i+j)%2===0&&Math.abs(i)+Math.abs(j)>1)continue;const x=i*30,z=j*30;for(const [a,b] of [[3.2,9],[-3.2,-9],[9,3.2],[-9,-3.2]]){const p=new V(x+a,.42,z+b);if(cajas.some(c=>!c.fijo&&c.distanceToPoint(p)<.6))continue;L.push([T[k++%T.length],p]);break;}}
  techosCerca.slice(0,6).forEach((p,i)=>L.push([['cohete','metralleta','escopeta'][i%3],p.clone().setY(p.y+.42)]));return L;})();
{elegirSitios();for(const t in INGENIOS)for(const [p,an,x] of INGENIOS[t].sitios())crearIngenio(t,p,an||0,1,false,x||{});}
function repartirMunicion(){[...municiones].forEach(quitarMunicion);for(const [t,p] of SITIOM)crearMunicion(t,p);}
function soltarBalas(p,t,n){t=t||(()=>{const l=manos.map(m=>m.arma?.tipo).filter(k=>FUEGO[k]);return l.length&&Math.random()<.7?l[0]:['pistola','metralleta','escopeta'][Math.floor(Math.random()*3)];})();const q=p.clone();chocar(q,.3);q.y=suelo(q).y+.42;return crearMunicion(t,q,true,n);}
nacer();
function pasoRelojes(){for(const m of manos){if(!m.reloj)crearReloj(m);const k=habDe(m),H=HAB[k],f=k==='fractura'?1-hab.ulti/100:Math.max(0,(recarga[k]||0)/Math.max(.1,H.cd)),id=k+Math.round(f*40)+(k==='elixir'?hab.frascos:'')+(k==='cometa'?hab.cometas:'');if(id===m.relojK)continue;m.relojK=id;const g=m.reloj.v.getContext('2d');g.clearRect(0,0,160,160);g.fillStyle='#0a0f28';g.beginPath();g.arc(80,80,78,0,7);g.fill();iconoHab(g,k,80,80,46,f>0?'#5a648c':H.c);g.lineWidth=11;g.strokeStyle='#26305c';g.beginPath();g.arc(80,80,69,0,7);g.stroke();g.strokeStyle=H.c;g.beginPath();g.arc(80,80,69,-1.5708,-1.5708+(1-Math.min(1,f))*6.2832);g.stroke();m.reloj.t.needsUpdate=true;}}
let relojT=0;
function pasoHab(dt){
  for(const k in recarga)if(recarga[k]>0){recarga[k]-=dt*REGLA.cd();if(recarga[k]<=0&&k==='cometa'){hab.cometas=Math.min(2,hab.cometas+1);if(hab.cometas<2)recarga[k]=HAB.cometa.cd;}}
  manos.forEach(m=>pasoManoHab(m,dt));pasoRueda();pasoVolando(dt);
  if(!egida.on&&egida.v<120)egida.v=Math.min(120,egida.v+dt*14);
  if(hab.curaT>0){hab.curaT-=dt;hab.curaR+=dt*30;const n=Math.floor(hab.curaR/10);if(hab.curaR>=10&&vida>0){hab.curaR-=10;vida=Math.min(250,vida+10);marcador();fx({tp:0,p:cabeza().add(new V((Math.random()-.5)*.7,-.6,(Math.random()-.5)*.7)),c:'#ff8aa8',s:.08,vida:1,vel:new V(0,1,0)});}}
  if(hab.eco&&(hab.eco.t-=dt)<0)hab.eco=null;
  if(hab.dash){const d=hab.dash;d.t-=dt;const c=cabeza();fx({tp:9,p:c.clone().add(new V((Math.random()-.5)*.5,-.9,(Math.random()-.5)*.5)),c:'#ff9a2a',s:.4,vida:.35});golpeBase(c.clone().setY(c.y-.4),1.7,25,d.vistos,false,0);if(d.t<0){d.es.vivo=false;hab.dash=null;}}
  const b=burbuja;if(b.t>0){b.t-=dt;b.m.visible=true;b.m.position.copy(cabeza()).setY(cabeza().y-.45);b.m.scale.setScalar(1.05+Math.sin(uT.value*3)*.015);b.m.material.uniforms.vi.value=Math.max(.2,b.v/90);pasoEscudo(b.m.material,dt);if(b.t<=0){b.t=.001;romperBurbuja();}}else b.m.visible=false;
  for(let i=objHab.length-1;i>=0;i--){const o=objHab[i];o.t-=dt;if(o.t>0)o.paso(o.t,dt);if(o.t<=0){o.fin?.();const j=objHab.indexOf(o);if(j>=0)objHab.splice(j,1);}}
  cargarUlti(dt*.7);cegar=Math.max(0,cegar-dt);relojT-=dt;if(relojT<0){relojT=.12;pasoRelojes();}
}
// Escudos, burbuja y haz del rival R
function habRival(dt){
  const h=R.meta?.hb;R.eg.visible=!!h?.e;if(h?.e){R.eg.position.fromArray(h.e);R.eg.quaternion.setFromUnitVectors(new V(0,0,-1),new V().fromArray(h.e,3));pasoEscudo(R.eg.userData.e,dt);}
  R.bu.visible=!!h?.b;if(h?.b){R.bu.position.copy(R.g.position).setY(R.g.position.y-.45);R.bu.scale.setScalar(1.05);pasoEscudo(R.bu.material,dt);}
  if(h?.r){if(!R.haz)R.haz=crearHaz('#ff8a6a');const p=new V().fromArray(h.r),q=new V().fromArray(h.r,3);R.haz.poner(p,q,.24,1);luz(q,'#ff8a6a',6,15);}else if(R.haz){R.haz.quitar();R.haz=null;}
}
const estadoHab=()=>{const h={};if(egida.on&&egida.p)h.e=[...egida.p.toArray(),...egida.dir.toArray()].map(v=>+v.toFixed(2));if(burbuja.t>0)h.b=1;if(hab.haz)h.r=[...hab.haz[0].toArray(),...hab.haz[1].toArray()].map(v=>+v.toFixed(2));return h.e||h.b||h.r?h:undefined;};
function recibirHab(d,ali){
  const p=new V().fromArray(d.p),q=d.d&&new V().fromArray(d.d),k=d.k;
  if(k.startsWith('o:'))return recibirObj(k.slice(2),d,ali);
  if(k==='elixir')for(let i=0;i<10;i++)fx({tp:0,p:p.clone().add(alAzar(.5)),c:'#ff8aa8',s:.09,vida:1.2,vel:new V(0,1,0)});
  else if(k==='santuario')crearSantuario(p,false);else if(k==='muralla')crearMuralla(p,q.x);else if(k==='destello')efectoDestello(p,q);else if(k==='crono')crearCrono(p,false);else if(k==='mina')crearMina(p,false);else if(k==='guardian')crearGuardian(p,false);else if(k==='fractura')golpeFractura(p,false);
  else if(k==='onda'){onda(p,'#ffe27a',3.6);estallido('luz',p,2.2);}else if(k==='pop'){onda(p,'#8fa8ff',4);estallido('mistico',p,1.4);}
  else if(k==='cometa'){sello('fuego',p,q,1,.5,'#ffb04a');for(let i=0;i<14;i++)fx({tp:11,p:p.clone().addScaledVector(q,i*.5),c:'#ffb04a',s:.16,vida:.4,vel:alAzar(2)});}
  else if(k==='masa'){const o=d.c==='auto'&&R.auto?R.auto:roca(.55,d.c==='fuego'?'#ff7a2a':'#6a6460');if(d.c==='auto')R.auto=null;o.position.copy(p);scene.add(o);lanzarMasa(o,q,.6,0,d.c,false);}
}
function limpiarHab(){limpiando=true;[...objHab].forEach(o=>o.fin?.());limpiando=false;objHab.length=0;cronos.length=0;volando.length=0;espera.length=0;for(const k in recarga)recarga[k]=0;hab.frascos=3;hab.cometas=2;hab.curaT=0;hab.eco=null;if(hab.dash){hab.dash.es.vivo=false;hab.dash=null;}burbuja.t=0;egida.v=120;manos.forEach(m=>{if(m.habOn){const h=m.habOn;m.habOn=null;h.sello?.fin();h.obj&&scene.remove(h.obj);h.vis?.forEach(o=>scene.remove(o));h.marca?.fin();h.linea&&scene.remove(h.linea);h.haz?.quitar();h.ob&&(h.k==='mano')&&0;}});egida.on=false;egida.malla.visible=false;hab.haz=null;rueda.m=null;rueda.g.visible=false;sellos.forEach(s=>s.dur=0);}
marcador();limpiarSup();
nadie=R=crearR(-1);
{ // reparto fijo: igual para todos los jugadores
  const E=['fuego','hielo','rayo','veneno'];[[8,-2.6],[-12,2.8],[27.2,14],[-27.2,-12],[2.8,24],[-2.8,-36],[45,2.8],[-45,-2.8],[32.8,-45],[-32.8,45],[57.2,28],[-57.2,-32]].forEach(([x,z],i)=>{if(libreEn(x,z,.7))crearBarril(E[i%4],new V(x,0,z));});
  for(const [x,z] of [[0,-24],[-30,26]])if(libreEn(x,z,1.8))crearBola(new V(x,0,z));
  for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const [a,b] of [[-4.75,2.6],[4.75,-2.6]])crearHidrante(i*30+a,j*30+b);
  for(const [x,z,a] of [[2.6,14,0],[-33,-14,2],[33,17,-2]])if(libreEn(x,z,1.1))crearCanon(x,z,a);
}
bots.forEach(revivir);marcador();
const giroT=new Muelle(0,1.7,.9);
function avatar(dt){
  const h=cabeza(),q=rig.quaternion.clone().multiply(camera.quaternion),giro=giroCuerpo();
  // el cuerpo cuelga del cuello, no de los ojos: al agacharte a mirar queda detrás y no te tapa
  const cuello=new V(0,-.1,.06).applyQuaternion(q);h.x+=cuello.x;h.z+=cuello.z;
  // el pecho gira detrás de la cabeza, con peso. Solo es lo que se ve: el cinturón, las fundas y las zonas de agarre siguen donde estaban
  if(Math.abs(giroCorto(giro-giroT.x))>2.2){giroT.x=giro;giroT.v=0;}giroT.paso(giroT.x+giroCorto(giro-giroT.x),dt);const le=giroCorto(giro-giroT.x);if(Math.abs(le)>.7)giroT.x=giro-.7*Math.sign(le);const gt=giroT.x; // nunca más de 40 grados atrás: el hombro no se te mete en la vista
  torso.position.copy(h).setY(h.y-.07);torso.rotation.y=gt;torso.scale.set(.88,1,.88);torso.children[1].visible=false;
  manos.forEach((m,i)=>{
    const p=posMano(m);
    m.vel.copy(p).sub(m.previa).divideScalar(dt).clampLength(0,15);m.previa.copy(p);gestoSuelta(m,dt);
    rayoM(m,m.bola.quaternion);if(m.apoyo&&manoEnArma(m))p.copy(m.bola.position);else if(m.arma?.seg&&m.arma.q2)m.bola.quaternion.copy(m.arma.q2);
    const B=j=>m.pad?.buttons[j];
    const meta=m.disco?[.8,.8,.7]:m.apoyo?[.72,.92,.55]:m.lleva||m.jalaC?[.7,1,.75]:[m.arma?.85:Math.max(B(0)?.value||0,B(0)?.touched?.25:0),m.arma?1:B(1)?.value||0,m.arma||m.habOn||[3,4,5,6].some(j=>B(j)?.touched)?1:0];
    m.f=meta.map((v,j)=>THREE.MathUtils.lerp(m.f?.[j]||0,v,Math.min(1,20*dt)));
    cerrar(m.dedos,m.lado==='left'?-1:1,m.f);
    m.bola.children[0].material.color.set(m.guante?0xe8333f:0x8fa0c8);
    const lado=m.lado==='left'?-1:1;
    const hombro=new V(.155*lado,-.39,.075).applyAxisAngle(ARRIBA,gt).add(h);
    const muneca=new V(0,0,.085).applyQuaternion(m.bola.quaternion).add(m.ancla||p);
    ponerBrazo(brazos[i],hombro,muneca,lado,gt,dt);
    espalda[i].visible=!!alas;espalda[i].rotation.z=(i?1:-1)*(p.y-hombro.y)*.9;
    brazos[i].m.visible=!!m.pad;
  });
}

// Si el visor baja de ritmo, primero se recortan partículas y después nitidez en los bordes. Nunca cambia de golpe
const vig={t:0,n:0,mal:0,bien:0};
function vigilar(dt){vig.t+=dtCuadro;vig.n++;if(vig.t<1.5)return;const f=vig.n/vig.t;vig.t=vig.n=0;const meta=renderer.xr.getSession()?.frameRate||72;
  if(f<meta*.88){vig.mal++;vig.bien=0;}else{vig.bien++;vig.mal=0;}
  if(vig.mal>=2){vig.mal=0;presup=Math.max(.35,presup-.2);renderer.xr.setFoveation?.(Math.min(1,(renderer.xr.getFoveation?.()??cal.fov)+.25));cal.lejos=Math.max(45,cal.lejos-8);}
  else if(vig.bien>=8){vig.bien=0;presup=Math.min(1,presup+.1);}}
let dtReal=1/72,dtCuadro=1/72; // tiempo de cada paso y tiempo del cuadro entero
const camAntes=new V();
// ---------- El juego avanza con el tiempo real ----------
// Si el visor baja de 30 cuadros por segundo, cada cuadro se reparte en pasos de 1/30 s como máximo. Antes ese tiempo se perdía y todo iba en cámara lenta.
// Las manos y la cabeza se reparten igual: un gesto lento no cuenta como uno rápido. Un botón recién pulsado cuenta en el último paso, con la mano donde está de verdad.
const PASO=1/30,TOPE=.1,poses=[camera,...manos.flatMap(m=>[m.grip,m.rayo])].map(o=>({o,p:new V(),q:new THREE.Quaternion(),pa:new V(),qa:new THREE.Quaternion(),ok:false}));
function leerPoses(){for(const e of poses){e.p.copy(e.o.position);e.q.copy(e.o.quaternion);if(!e.ok||e.pa.distanceTo(e.p)>.45){e.pa.copy(e.p);e.qa.copy(e.q);e.ok=true;}}} // un salto del rastreo no se reparte
function ponerPoses(k){for(const e of poses){e.o.position.lerpVectors(e.pa,e.p,k);e.o.quaternion.slerpQuaternions(e.qa,e.q,k);if(k===1){e.o.position.copy(e.p);e.o.quaternion.copy(e.q);}e.o.updateMatrix();}rig.updateMatrixWorld(true);}
function guardarPoses(){for(const e of poses){e.pa.copy(e.p);e.qa.copy(e.q);}for(const m of manos)m.btP=m.pad?m.pad.buttons.map(b=>b.pressed):[];}
function simular(dt){ // todo lo que se mueve
  if(muerto>0){for(const m of manos){m.antes=boton(m,0);m.agarreAntes=boton(m,1);m.xAntes=m.xHab=boton(m,4);m.guardarAntes=boton(m,5);m.mira.visible=false;m.ancla=null;botonesMenu(m);}}else controles();
  fisica(dt);
  avatar(dt);volar(dt);objetos(dt);magia(dt);efectos(dt);hechizar(dt);chocarHechizos();pasoBaston(dt);pasoDisco(dt);pasarEstelas(dt);practica(dt);pasarZonas(dt);pasoHab(dt);pasoSup(dt);pisarSup(dt);pasoMundo(dt);pasoSellos(dt);pasoNuevos(dt);pasoObra(dt);pasoCosas(dt);pasoIngenios(dt);pasoAscuas(dt);pasoDones(dt);pasoItems(dt);pasoRapidez(dt);dinamica(dt);pasoAnillo(dt);pasoPartida(dt);caerBloques(dt);
}
const reloj=new THREE.Clock();
renderer.setAnimationLoop(()=>{
  dtReal=dtCuadro=reloj.getDelta();const dt=Math.min(dtCuadro,TOPE);
  if(renderer.xr.isPresenting){
    dibujarLotes();
    renderer.xr.updateCamera(camera);
    if(porCentrar){porCentrar=false;centrar();if(partida.on){aparecer(salidaDe(yo.eq,miId,true));}}
    else if(camAntes.distanceTo(camera.position)>.45)rig.position.sub(camera.position.clone().sub(camAntes).applyQuaternion(rig.quaternion)); // salto del rastreo o recentrado
    camAntes.copy(camera.position);
    scene.updateMatrixWorld();
    pasoPanel(dt);despejarPanel();pasoAudio(dt);
    if(pausado&&!con&&!partida.on||pausado&&!con&&partida.on){controlPausa();avatar(dt);for(const m of manos){m.relRed=m.rel=null;flotantes.forEach(f=>f.s.visible=false);m.bola.visible=!!m.pad;m.bola.position.copy(posMano(m));}renderer.render(scene,camera);pasoCielo(dt);return;}
    leerPoses();const pasos=Math.max(1,Math.ceil(dt/PASO-.001)),luces0=lucesT.length;
    for(let k=1;k<=pasos;k++){if(pasos>1){ponerPoses(k/pasos);for(const m of manos)m.btA=k<pasos?m.btP:null;dtReal=dt/pasos;lucesT.length=luces0;}simular(dt/pasos);if(pausado&&!con)break;} // con un solo paso, todo es igual que siempre
    if(pasos>1){ponerPoses(1);dtReal=dtCuadro;for(const m of manos)m.btA=null;}guardarPoses();
    pasoLetreros(dt);pintarCaida();pintarFilos();actualizarSectores();pasoSombra(dt);if(destello.intensity>.15)luz(destello.position,'#'+destello.color.getHexString(),destello.intensity*1.6,16);pasoLuces(dt);pasoSombras();vigilar(dt);red(dt);invul-=dt;if(avisoT>0&&(avisoT-=dt)<=0){aviso='';marcador();}
    if(rig.position.y<-10||Math.abs(rig.position.x)>170||Math.abs(rig.position.z)>170)centrar();
    for(const m of manos){
      m.bola.visible=!!m.pad;
      m.bola.position.copy(m.ancla||posMano(m));if(m.apoyo)manoEnArma(m);
      const fin=m.liana?null:m.red||m.jala?.obj.position;
      m.hilo.visible=false;hiloVisible(m,fin);
      if(false){
        const a=m.hilo.geometry.attributes.position,p=m.bola.position;
        a.setXYZ(0,p.x,p.y,p.z);a.setXYZ(1,fin.x,fin.y,fin.z);a.needsUpdate=true;
      }
    }
  }else{
    camera.position.set(Math.sin(uT.value*.08)*3,8,46);camera.lookAt(-9,14,-20);rig.updateMatrixWorld();dibujarLotes();actualizarSectores();pasoSombra(dt);if(!pausado){pasoSup(dt);pasoMundo(dt);pasoSellos(dt);}pasoLuces(dt);
  }
  pasoCielo(dt);
  renderer.render(scene,camera);
});

// ¿Hay una versión más nueva publicada que la que guardó el navegador?
document.getElementById('version').textContent='Versión '+VERSION;
fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.text()).then(t=>{const n=+(t.match(/const VERSION=(\d+)/)||[])[1];
  if(n>VERSION){const b=document.getElementById('actualizar');b.hidden=false;b.textContent='Actualizar a la versión '+n;b.onclick=()=>location.replace(location.pathname+'?v='+n);}}).catch(()=>{});
