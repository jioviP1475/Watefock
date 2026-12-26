// ===================================================================
//  HABILIDADES · una por mano (A o X). Mantén B o Y para abrir la rueda y cambiarla
// ===================================================================
const HAB={
  elixir:{n:'Elixir Estelar',c:'#ff5a7a',s:'vida',cd:2,g:'cura',d:'Mantén el botón y llévate el frasco a la boca: recupera 90 de vida poco a poco. 3 por ronda.'},
  santuario:{n:'Santuario',c:'#8dffb0',s:'vida',cd:24,g:'cura',d:'Planta un cristal que cura a quien lo invoca durante 8 segundos y limpia el veneno.'},
  egida:{n:'Égida',c:'#5ad0ff',s:'agua',cd:3,g:'escudo',d:'Mantén: escudo en la mano. Guarda la fuerza de los golpes; al soltar, la devuelve en una onda. Súbelo justo a tiempo para reflejar.'},
  burbuja:{n:'Burbuja Astral',c:'#8fa8ff',s:'mistico',cd:20,g:'escudo',d:'Esfera que absorbe 90 de daño durante 5 segundos. Al romperse empuja a todos.'},
  muralla:{n:'Muralla',c:'#d8a860',s:'tierra',cd:12,g:'defensa',d:'Mantén para ver dónde sale y suelta: un muro sólido que tapa balas y hechizos 12 segundos.'},
  destello:{n:'Paso Dimensional',c:'#c08bff',s:'vacio',cd:5,g:'movilidad',d:'Mantén, apunta y suelta: apareces allí y dejas un eco que confunde a los enemigos.'},
  cometa:{n:'Cometa',c:'#ffb04a',s:'fuego',cd:3.5,g:'movilidad',d:'Sales disparado hacia donde apuntas. Un instante no te pueden dañar y golpeas lo que cruzas.'},
  crono:{n:'Cronósfera',c:'#ffe27a',s:'luz',cd:16,g:'control',d:'Esfera donde el tiempo casi se detiene: frena enemigos, balas y hechizos 5 segundos.'},
  mina:{n:'Trampa Gravitatoria',c:'#a43cff',s:'vacio',cd:9,g:'control',d:'Se pega donde cae. Cuando alguien se acerca, lo levanta y lo estrella contra el suelo.'},
  mano:{n:'Mano Arcana',c:'#7dffe0',s:'viento',cd:4,g:'control',d:'Mantén para levantar autos, escombros, enemigos o hechizos enemigos. Suelta con un gesto para lanzarlos.'},
  rayo:{n:'Rayo Astral',c:'#7fb8ff',s:'rayo',cd:18,g:'ataque',d:'Carga medio segundo y dispara un haz continuo que corta edificios. Muévelo con la mano.'},
  guardian:{n:'Guardián Espectral',c:'#9fd0ff',s:'dragon',cd:28,g:'ataque',d:'Invoca un caballero que persigue y corta a tus enemigos durante 14 segundos.'},
  fractura:{n:'Fractura',c:'#ff4fd8',s:'fractura',cd:0,g:'definitiva',d:'Se carga al pelear. Rompe la realidad donde apuntes: gran explosión y cambio de universo.'}
};
const ORDEN=Object.keys(HAB).filter(k=>k!=='fractura'),recarga={},hab={right:'egida',left:'destello',frascos:3,ulti:0,cometas:2,curaT:0,curaR:0};
try{const g=JSON.parse(localStorage.getItem('hab')||'{}');for(const l of ['right','left'])if(HAB[g[l]])hab[l]=g[l];}catch(e){}
const habDe=m=>hab[m.lado==='left'?'left':'right'],enCd=k=>recarga[k]>0;
const objHab=[]; // cosas vivas de las habilidades: {t,paso,fin,...}
const burbuja={t:0,v:0,rec:0,m:new THREE.Mesh(new THREE.SphereGeometry(1,40,28),matEscudo('#8fa8ff')),m2:new THREE.Mesh(new THREE.SphereGeometry(1,40,28),matEscudo('#8fa8ff')),t2:0};
const egida={m:null,v:120,guarda:0,t:0,on:false,malla:null,malla2:null};
for(const k of ['malla','malla2']){const g=new THREE.Group(),e=new THREE.Mesh(new THREE.SphereGeometry(.62,36,18,0,6.2832,0,.92).rotateX(-Math.PI/2).translate(0,0,.42),matEscudo('#5ad0ff'));g.add(e);const a=new THREE.Mesh(new THREE.TorusGeometry(.493,.0055,6,6),basico('#5ad0ff'));a.position.z=.045;g.add(a);const b=new THREE.Mesh(new THREE.TorusGeometry(.53,.003,5,48),basico('#5ad0ff'));b.position.z=.03;g.add(b);g.visible=false;scene.add(g);egida[k]=g;g.userData.e=e.material;}
burbuja.m.visible=burbuja.m2.visible=false;scene.add(burbuja.m,burbuja.m2);
const cargarUlti=n=>{if(!puedeHab('fractura'))return;const a=hab.ulti;hab.ulti=Math.min(100,hab.ulti+n);if(a<100&&hab.ulti>=100){avisar('¡Fractura lista! Elígela en la rueda');son('ulti');manos.forEach(m=>pulso(m,.7,150));}};
function gastar(k){recarga[k]=HAB[k].cd;}
const puntoApunte=(m,max=16)=>{const o=posMano(m),d=apunta(m),h=rayar(o,d,max);return h?{p:h.point,caja:h.caja,d,o,l:h.distance}:{p:o.clone().addScaledVector(d,max),d,o,l:max};};
// ---- Entrada ----
function entradaHab(m,x,agarre,p){
  if(x&&!m.xHab&&!m.habOn&&bloqueado()){avisaBloqueo();m.xHab=x;return;}const k=habDe(m);
  if(x&&!m.xHab&&!m.habOn){
    const cadera1=[-1,1].some(l=>p.distanceTo(cadera(l))<.3)&&(m.arma&&!m.arma.espada||armas.some(a=>a.funda));
    if(cadera1||m.arma?.tipo==='baston'||m.disco||agarre&&boton(m,1)&&manos.every(o=>boton(o,1)))return void(m.xHab=x);
    if(k==='fractura'?hab.ulti<100:enCd(k)&&!(k==='cometa'&&hab.cometas>0)||k==='elixir'&&hab.frascos<=0){son('error');pulso(m,.2,30);avisar(k==='fractura'?'Fractura al '+Math.floor(hab.ulti)+' %':k==='elixir'&&hab.frascos<=0?'Sin frascos hasta la próxima ronda':HAB[k].n+': '+Math.ceil(recarga[k])+' s');}
    else{m.habOn={k,t:0};iniciarHab(m,m.habOn);}
  }
  m.xHab=x;
}
function pasoManoHab(m,dt){
  if(!m.habOn)return;const h=m.habOn;h.t+=dt;const sigue=boton(m,4)&&m.pad;
  if(MANT[h.k])MANT[h.k](m,h,dt);
  if(m.habOn&&(!sigue||h.corta)){m.habOn=null;SOLTAR[h.k]?.(m,h);h.sello?.fin();}
}
function iniciarHab(m,h){
  const H=HAB[h.k];pulso(m,.4,40);son('habilidad');0;
  h.sello=sello(H.s,posMano(m),apunta(m),.2,9,H.c,o=>{const q=posMano(m),d=apunta(m);o.position.copy(q).addScaledVector(d,.17);o.quaternion.setFromUnitVectors(new V(0,0,1),d);});
  if(h.k==='elixir'){h.obj=frasco();scene.add(h.obj);h.sello.fin();}
  if(h.k==='egida'){egida.on=true;egida.t=0;egida.m=m;egida.guarda=0;h.sello.fin();egida.malla.userData.e.uniforms.na.value=0;}
}
function frasco(){const g=new THREE.Group(),v=new THREE.Mesh(new THREE.LatheGeometry([[.001,-.06],[.036,-.055],[.046,-.025],[.044,0],[.018,.035],[.014,.06],[.019,.064]].map(q=>new THREE.Vector2(...q)),20),matEnergia('#ff4a6a')),t=new THREE.Mesh(new THREE.CylinderGeometry(.013,.015,.022,10),oro),a=new THREE.Mesh(new THREE.TorusGeometry(.046,.004,6,24),oro);t.position.y=.075;a.rotation.x=Math.PI/2;a.position.y=-.02;g.add(v,t,a);return g;}
// ---- Mientras se mantiene ----
const MANT={
  elixir(m,h,dt){const p=posMano(m),b=cabeza().add(new V(0,-.09,-.07).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion)));h.obj.position.copy(p).add(new V(0,.02,-.07).applyQuaternion(m.bola.quaternion));const l=p.distanceTo(b);h.obj.quaternion.setFromUnitVectors(ARRIBA,l<.4?b.clone().sub(h.obj.position).setY(-.15).normalize():ARRIBA);
    if(l<.24){hab.frascos--;hab.curaT=3;hab.curaR=0;gastar('elixir');h.bebio=true;h.corta=true;emitir('luz',b,8,1.5,.1);for(let i=0;i<10;i++)fx({tp:0,p:cabeza().add(new V((Math.random()-.5)*.8,-.8,(Math.random()-.5)*.8)),c:i%2?'#ff7a9a':'#ffd0dc',s:.07,vida:1.2,vel:new V(0,1.1,0)});son('bebe');luego(.12,()=>son('cura'));enviarHab('elixir',cabeza());avisar('Frascos: '+hab.frascos);pulso(m,.6,120);}},
  egida(m,h,dt){egida.t+=dt;const d=apunta(m),p=posMano(m).addScaledVector(d,.16),g=egida.malla;g.visible=true;g.position.copy(p);g.quaternion.setFromUnitVectors(new V(0,0,-1),d);g.scale.setScalar(Math.min(1,.4+egida.t*5));egida.dir=d.clone();egida.p=p;const u=g.userData.e;pasoEscudo(u,dt);u.uniforms.vi.value=Math.max(.25,egida.v/120);
    if(egida.guarda>4&&Math.random()<.4)fx({tp:11,p:p.clone().add(alAzar(.5)),c:'#ffe27a',s:.08,vida:.25,vel:d.clone().multiplyScalar(-1)});if(egida.v<=0){h.corta=true;h.rota=true;}},
  muralla(m,h){const a=puntoApunte(m,15);let p=a.p;if(a.l>=15||!a.caja?.fijo)p=suelo(a.p.clone());if(!h.vis){h.vis=Array.from({length:5},()=>{const o=new THREE.Mesh(cubo,auraDe('#ffd27a',.9));scene.add(o);return o;});}const an=Math.atan2(a.d.x,a.d.z);h.p=p;h.an=an;h.vis.forEach((o,i)=>{o.position.set(p.x+Math.cos(an)*(i-2)*1.15,p.y+1.35,p.z-Math.sin(an)*(i-2)*1.15);o.scale.set(1.1,2.7,.55);o.rotation.y=an;});},
  destello(m,h){const a=puntoApunte(m,15),p=a.p.clone();if(a.l<15)p.addScaledVector(a.d,-.45);const q=p.clone();if(a.caja&&Math.abs(a.p.y-a.caja.max.y)<.03)q.y=a.caja.max.y+1.25;chocar(q,.35);h.p=q;
    if(!h.marca){h.marca=sello('vacio',q,ARRIBA,.75,60,'#c08bff');h.linea=new THREE.Mesh(tubo,matArco('#a86aff'));h.linea.frustumCulled=false;scene.add(h.linea);}h.marca.o.position.set(q.x,q.y-1.1,q.z);estirar(h.linea,posMano(m),q);h.linea.scale.x=h.linea.scale.z=.28;fx({tp:0,p:q.clone().add(alAzar(.5)),c:'#c08bff',s:.08,vida:.4,vel:new V(0,1,0)});},
  mano(m,h,dt){const o=posMano(m),d=apunta(m);
    if(!h.ob){if(h.t<.05)return;h.ob=tomarConMente(o,d);if(!h.ob){if(h.t>.25){h.corta=true;h.nada=true;avisar('Nada que levantar ahí');}return;}pulso(m,.7,90);son('mano_toma');0;h.d=Math.min(5,Math.max(2.6,h.ob.pos().distanceTo(o)*.45));h.v=new V();}
    const q=h.ob.pos(),meta=o.clone().addScaledVector(d,h.d);h.v.lerp(meta.sub(q).multiplyScalar(9),Math.min(1,dt*9));h.ob.mover(q.addScaledVector(h.v,dt),dt);luz(q,'#7dffe0',3,9);
    if(Math.random()<.6){const p=o.clone().lerp(q,Math.random());fx({tp:0,p:p.add(alAzar(.12)),c:'#7dffe0',s:.07,vida:.35});}if(Math.random()<.3)fx({tp:13,p:q.clone().add(alAzar(.6)),c:'#7dffe0',s:.5,vida:.15});if(Math.random()<.12)roce(m,.1,14);},
  rayo(m,h,dt){
    const o=posMano(m),d=h.d=h.d?h.d.lerp(apunta(m),Math.min(1,dt*7)).normalize():apunta(m);
    if(h.t<.55){if(!h.grande){h.grande=sello('rayo',o,d,.75,.8,'#7fb8ff',s=>{s.position.copy(posMano(m)).addScaledVector(apunta(m),.45);s.quaternion.setFromUnitVectors(new V(0,0,1),apunta(m));});son('haz_carga');}for(let i=0;i<2;i++){const a=alAzar(1.4),p=o.clone().addScaledVector(d,.4);fx({tp:11,p:p.clone().add(a),c:'#8fc8ff',s:.1,vida:.28,vel:a.multiplyScalar(-4)});}h.tic=0;return;}
    if(!h.haz){h.haz=crearHaz('#6fb0ff');gastar('rayo');son('haz');0;h.vistos=0;}
    const w=rayar(o,d,60),l=w?w.distance:60,f=o.clone().addScaledVector(d,l),ini=o.clone().addScaledVector(d,.22);h.haz.poner(ini,f,.24+Math.sin(uT.value*40)*.02,1);hab.haz=[ini,f];luz(f,'#8fc8ff',7,16);luz(o,'#8fc8ff',2,6);if(Math.random()<.35)pulso(m,.25,20);vel.addScaledVector(d,-3.2*dt);
    if(w){fx({tp:7,p:f,c:'#7fb8ff',s:.4,s1:1,vida:.3,add:.4});fx({tp:11,p:f,c:'#d8ecff',s:.2,vida:.4,vel:alAzar(7),g:6});}
    h.tic-=dt;if(h.tic<0){h.tic=.2;const li=new THREE.Line3(ini,f);for(const b of botsE())if(li.closestPointToPoint(centroBot(b),true,new V()).distanceTo(centroBot(b))<.85)herirBot(b,12);cosas.forEach(q=>{if(li.closestPointToPoint(q.obj.position,true,new V()).distanceTo(q.obj.position)<q.r+.3)acertar(q,d.clone().multiplyScalar(6));});
      for(const r of rivales()){const q=pechoR(r);if(li.closestPointToPoint(q,true,new V()).distanceTo(q)<.7)conR(r,()=>golpear(9,d.clone().multiplyScalar(2.5)));}
      h.n=(h.n||0)+1;if(w&&h.n%2===0){if(!w.caja.fijo){romper(f,1.8);enviar({t:'x',p:f.toArray(),r:1.8});}else pintarSup(f,'rayo',1.6);}}
    if(h.t>2.9)h.corta=true;}
};
// ---- Al soltar ----
const SOLTAR={
  elixir(m,h){scene.remove(h.obj);},
  egida(m,h){egida.on=false;egida.malla.visible=false;
    if(h.rota){estallido('agua',egida.p,1.2);avisar('¡Égida rota!');recarga.egida=9;egida.v=120;manos.forEach(o=>pulso(o,1,160));son('escudo_roto');return;}
    if(egida.guarda>0){const d=egida.dir,q=posMano(m).addScaledVector(d,2.6),da=Math.min(50,Math.round(16+egida.guarda*.45));sello('agua',posMano(m).addScaledVector(d,.5),d,1.5,.5,'#ffe27a');onda(q,'#ffe27a',3.6);estallido('luz',q,2.2);golpeBase(q,3.6,da,new Set(),false,da>38?1.8:0);empujarBots(q,4,9);son('onda',q);0;pulso(m,1,170);enviarHab('onda',q,d);gastar('egida');}
    else recarga.egida=.6;},
  santuario(m){const p=suelo(puntoApunte(m,11).p.clone());gastar('santuario');crearSantuario(p,true);enviarHab('santuario',p);},
  burbuja(m){gastar('burbuja');burbuja.t=5;burbuja.v=90;burbuja.rec=0;burbuja.m.material.uniforms.na.value=0;sello('mistico',cabeza().setY(cabeza().y-1),ARRIBA,1.3,.8,'#8fa8ff');son('burbuja');0;0;},
  muralla(m,h){h.vis?.forEach(o=>{scene.remove(o);o.material.dispose();});if(!h.p)return;gastar('muralla');crearMuralla(h.p,h.an);enviarHab('muralla',h.p,new V(h.an,0,0));},
  destello(m,h){h.marca?.fin();if(h.linea)scene.remove(h.linea);if(!h.p)return;gastar('destello');const a=cabeza(),b=h.p;teleportar(b);efectoDestello(a,b);enviarHab('destello',a,b);hab.eco={p:a.clone(),t:2.2};},
  cometa(m){if(hab.cometas>0)hab.cometas--;gastar('cometa');const d=apunta(m),c=cabeza();vel.copy(d).multiplyScalar(19);vel.y+=1.5;invul=Math.max(invul,.35);manos.forEach(o=>{o.ancla=null;soltarRed(o);});gravT=.25;hab.dash={t:.38,vistos:new Set(),es:crearEstela('#ffb04a',.4,()=>cabeza().add(new V(0,-.45,0)),22,.4)};sello('fuego',c.clone().addScaledVector(d,-.6),d,1,.5,'#ffb04a');son('cometa');0;manos.forEach(o=>pulso(o,.8,90));enviarHab('cometa',c,d);},
  crono(m){lanzarOrbe(m,'crono','#ffe27a',17,p=>{crearCrono(p,true);enviarHab('crono',p);});gastar('crono');},
  mina(m){lanzarOrbe(m,'mina','#a43cff',15,p=>{crearMina(p,true);enviarHab('mina',p);});gastar('mina');},
  mano(m,h){if(h.nada||!h.ob)return;gastar('mano');const d=apunta(m),g=m.vel.clone().sub(vel),r=g.length(),v=(r>2?g.normalize().lerp(d,.55).normalize():d).multiplyScalar(24+Math.min(8,r*1.5)),q=h.ob.pos(),t=cercano(q.clone().addScaledVector(v,.5),9,false);if(t){const w=t.sub(q).normalize();if(w.angleTo(v)<.45)v.lerp(w.multiplyScalar(v.length()),.6);}h.ob.lanzar(v);pulso(m,.9,110);son('mano_lanza');},
  rayo(m,h){h.haz?.quitar();hab.haz=null;if(!h.haz)recarga.rayo=1;},
  guardian(m){const p=suelo(puntoApunte(m,9).p.clone());gastar('guardian');crearGuardian(p,true);},
  fractura(m){hab.ulti=0;const a=puntoApunte(m,45);lanzarOrbe(m,'fractura','#ff4fd8',34,p=>{golpeFractura(p,true);const i=siguienteMundo();enviarHab('fractura',p);if(!con||!invitado)abrirFractura(i,p.clone().setY(p.y+3),true,true);else enviar({t:'pm',i,p:p.toArray()});});}
};
let deAliado=false;
const enviarHab=(k,p,d)=>enviar({t:'a',k,p:p.toArray().map(v=>+v.toFixed(2)),d:d?.toArray().map(v=>+v.toFixed(3))});
function empujarBots(p,r,f){for(const b of botsE())if(b.obj.position.distanceTo(p)<r+1){b.empuje=(b.empuje||new V()).copy(b.obj.position).sub(p).setY(0).normalize().multiplyScalar(f*REGLA.empuje());b.vel.y=4;}}
function teleportar(p){rig.position.add(p.clone().sub(cabeza()));vel.multiplyScalar(.3);vel.y=Math.max(0,vel.y);manos.forEach(m=>{m.ancla=m.red=m.rel=m.relRed=null;m.previa.copy(posMano(m));pulso(m,.9,120);});cegar=.22;}
let cegar=0;
function efectoDestello(a,b){for(const p of [a,b]){fogonazo(p,'#c08bff',6,14);sello('vacio',p.clone().setY(p.y-.9),ARRIBA,1.1,.6,'#c08bff');for(let i=0;i<14;i++)fx({tp:11,p:p.clone().add(new V((Math.random()-.5)*.7,-Math.random()*1.3,(Math.random()-.5)*.7)),c:i%2?'#c08bff':'#ff9ae8',s:.14,vida:.5,vel:new V(0,p===a?4:-1.5,0).add(alAzar(1.5))});}const l=a.distanceTo(b);for(let i=0;i<l*2;i++)fx({tp:0,p:a.clone().lerp(b,i/(l*2)).add(alAzar(.15)),c:'#d8a8ff',s:.12,vida:.3+i*.012});son('destello',b);0;0;
  const e=eco();e.position.copy(a).setY(a.y);scene.add(e);objHab.push({t:2.2,paso(t,dt){e.children.forEach(o=>o.material.uniforms.o.value=Math.min(1.2,t));if(Math.random()<.2)fx({tp:5,p:e.position.clone().add(alAzar(.5)),c:'#c08bff',s:.08,vida:.5});},fin(){scene.remove(e);}});}
let geoEco=null;function eco(){if(!geoEco){const g=new THREE.Group(),l=[];cuerpoNuevo(g,rojo,traje);g.add(casco());g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh)l.push([(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld)]);});geoEco=junta(l);}const g=new THREE.Group();g.rotation.y=giroCuerpo();g.add(new THREE.Mesh(geoEco,auraDe('#c08bff',1)));return g;}
function crearHaz(c){const g=new THREE.CylinderGeometry(1,1,1,16,1,true),m=[matHaz(c),matHaz('#ffffff')],o=m.map((k,i)=>{const q=new THREE.Mesh(g,k);q.frustumCulled=false;q.renderOrder=5+i;scene.add(q);return q;});return {poner(a,b,r,al=1){o.forEach((q,i)=>{estirar(q,a,b);q.scale.x=q.scale.z=r*(i?.42:1.6);m[i].uniforms.l.value=a.distanceTo(b);m[i].uniforms.a.value=al*(i?.8:1);});},quitar(){o.forEach(q=>scene.remove(q));g.dispose();m.forEach(k=>k.dispose());}};}
// ---- Santuario ----
function crearSantuario(p,mia){const ali=!mia&&esAliado(R);
  const g=new THREE.Group(),c=new THREE.Mesh(new THREE.OctahedronGeometry(.3),matCristal('#a8ffcc')),a=new THREE.Mesh(new THREE.SphereGeometry(3.4,32,18,0,6.2832,0,Math.PI/2),matEscudo('#5affa0'));c.scale.y=2;c.position.y=1.3;g.add(c,a);g.position.copy(p);scene.add(g);const s=sello('vida',p.clone().setY(p.y+.12),ARRIBA,3.3,8.2,'#7dffaa');son('santuario',p);luego(.1,()=>0);let tic=0;
  objHab.push({t:8,paso(t,dt){c.rotation.y+=dt*2;c.position.y=1.3+Math.sin(t*3)*.12;pasoEscudo(a.material,dt);const k=Math.min(1,(8-t)*3,t*3);g.scale.setScalar(Math.max(.01,k));luz(p.clone().setY(p.y+1.3),'#5affa0',3,9);if(Math.random()<.4)fx({tp:Math.random()<.3?3:0,p:p.clone().add(new V((Math.random()-.5)*6,.1,(Math.random()-.5)*6)),c:Math.random()<.5?'#a8ffcc':'#fff2b0',s:.09,vida:1.7,vel:new V(0,1.3,0)});
    tic-=dt;if(tic<0){tic=.5;if((mia||ali)&&cabeza().distanceTo(p)<4)curar(5);pintarSup(p,'luz',3.4,1,mia?1:2,false);}},fin(){scene.remove(g);a.material.dispose();}});
}
// ---- Muralla: cada universo levanta la suya ----
function crearMuralla(p,an){
  const est=mundo.i,m=[fis('#3a4458',.6,.35),fis('#cdb98c',0,.85,0,{plano:1}),null,fis('#2a2020',.2,.7,0,{plano:1}),fis('#081220',.5,.12),fis('#ff8a5a',0,.8,.1),fis('#5a4632',0,.95,0,{capa:14}),fis('#7a3f86',0,.6,.06,{capa:16})][est]||matCristal('#bff3ff');
  for(let i=0;i<5;i++)luego(i*.05,()=>{const x=p.x+Math.cos(an)*(Math.abs(i-2)*(i%2?1:-1)*0+(i-2))*1.15,z=p.z-Math.sin(an)*(i-2)*1.15,g=new THREE.Group(),h=2.6+((i*7)%3)*.25;
    if(est===2){for(let k=0;k<3;k++){const o=new THREE.Mesh(new THREE.OctahedronGeometry(.5),m);o.scale.set(1.15,h*.95+k*.1,.7);o.position.set((k-1)*.38,h*.42,(k%2)*.12);o.rotation.z=(k-1)*.12;g.add(o);}}
    else{const o=new THREE.Mesh(new THREE.BoxGeometry(1.14,h,.5),m);o.position.y=h/2;g.add(o);const li=basico(MUNDOS[est].c);for(const y of [.45,h-.35]){const l=new THREE.Mesh(new THREE.BoxGeometry(1.0,.05,.54),li);l.position.y=y;g.add(l);}const r=new THREE.Mesh(new THREE.OctahedronGeometry(.16),li);r.position.set(0,h*.55,.24);r.scale.set(1,1.6,.6);g.add(r);const r2=r.clone();r2.position.z=-.24;g.add(r2);}
    g.position.set(x,p.y,z);g.rotation.y=an;const c=Math.abs(Math.cos(an)),s=Math.abs(Math.sin(an));estructura(g,new V(x,p.y,z),1.14*c+.5*s,h,12,{fondo:1.14*s+.5*c,el:'tierra'});emitir(est===2?'hielo':'tierra',new V(x,p.y+.3,z),4,5);if(i%2===0)son('roca',g.position,.5);});
  sello('tierra',p.clone().setY(p.y+.12),ARRIBA,3,.9,'#ffd27a');son('muralla',p);
}
// ---- Orbe que se lanza con arco ----
function lanzarOrbe(m,tipo,c,rap,alLlegar){
  const o=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,3),matEnergia(c)),a=new THREE.Mesh(new THREE.SphereGeometry(.26,18,12),matAura(c));o.add(a);const d=apunta(m),pos=posMano(m).addScaledVector(d,.25),v=d.multiplyScalar(rap);v.y+=tipo==='fractura'?0:2;scene.add(o);const es=crearEstela(c,.13,()=>pos,22,.4);son('orbe');0;pulso(m,.7,70);
  const q={t:3,paso(t,dt){v.y-=(tipo==='fractura'?0:9)*dt;const l=v.length()*dt,w=rayar(pos,v.clone().normalize(),l+.12),b=cercano(pos,.9,false);o.rotation.x+=dt*9;o.rotation.y+=dt*7;luz(pos,c,3,8);if(w||b||t<.1){q.t=0;alLlegar(w?w.point.clone().addScaledVector(v.clone().normalize(),-.12):pos.clone());return;}pos.addScaledVector(v,dt);o.position.copy(pos);if(Math.random()<.5)fx({tp:0,p:pos,c,s:.12,vida:.4,vel:alAzar(.7)});},fin(){scene.remove(o);es.vivo=false;}};objHab.push(q);
}
// ---- Cronósfera ----
const cronos=[];
function crearCrono(p,mia){const ali=!mia&&esAliado(R);
  const R0=4.6,a=new THREE.Mesh(new THREE.SphereGeometry(R0,40,26),matEscudo('#ffe27a')),g=new THREE.Group(),b=basico('#fff0b0');for(let i=0;i<12;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(.05,i%3?.28:.6,.05),b);o.position.set(Math.cos(i*.5236)*3,Math.sin(i*.5236)*3,0);o.rotation.z=i*.5236+1.57;g.add(o);}const ag=[1,2].map(i=>{const o=new THREE.Mesh(new THREE.BoxGeometry(.06,i*1.2,.05).translate(0,i*.6,0),b);g.add(o);return o;});
  g.position.copy(p).setY(p.y+1.4);a.position.copy(g.position);scene.add(g,a);sello('luz',suelo(p).add(new V(0,.12,0)),ARRIBA,R0,5.2,'#ffe27a');const z={p:g.position.clone(),r:R0,mia,ali};cronos.push(z);son('crono',p);luego(.15,()=>0);luego(.3,()=>0);fogonazo(z.p,'#ffe27a',5,14);
  objHab.push({t:5,paso(t,dt){const k=Math.max(.01,Math.min(1,(5-t)*5,t*4));a.scale.setScalar(k);g.scale.setScalar(k);g.lookAt(cabeza());g.rotateZ(0);ag[0].rotation.z-=dt*.35;ag[1].rotation.z-=dt*1.4;pasoEscudo(a.material,dt);if(Math.floor(t*2)!==Math.floor((t+dt)*2))son('tic',z.p);for(const b of botsE())if(b.obj.position.distanceTo(z.p)<R0+.8&&mia)b.crono=.12;if(!mia&&!ali&&cabeza().distanceTo(z.p)<R0)lentoT=Math.max(lentoT,.15);if(Math.random()<.25)fx({tp:14,p:z.p.clone().add(alAzar(R0*.8)),c:'#ffe9a0',s:.14,vida:1});},fin(){scene.remove(a,g);a.material.dispose();cronos.splice(cronos.indexOf(z),1);}});
}
const freno=(p,mio)=>{for(const z of cronos)if(p.distanceToSquared(z.p)<z.r*z.r&&(z.mia||z.ali?!mio:mio))return .1;for(const q of INGENIOS.burbuja.l)if(q.on&&p.distanceToSquared(q.p)<29*q.e*q.e)return .35;return 1;}; // solo frena lo del otro; la burbuja ingrávida frena todo
// ---- Trampa gravitatoria ----
function crearMina(p,mia){const ali=!mia&&esAliado(R),de=R;
  const g=new THREE.Group(),n=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,2),matEnergia('#a43cff'));g.add(n);const ar=[0,1,2].map(i=>{const o=new THREE.Mesh(new THREE.TorusGeometry(.24+i*.05,.012,6,28),basico(i%2?'#ff9a3c':'#c08bff'));g.add(o);return o;});g.position.copy(p).setY(p.y+.22);scene.add(g);const s=sello('vacio',suelo(p).add(new V(0,.1,0)),ARRIBA,1.2,30,'#a43cff');let fase=0,ft=0,preso=[];if(mia){const l=objHab.filter(o=>o.mina&&o.mia);if(l.length>=3)l[0].t=0;}
  objHab.push({t:30,mina:1,mia,paso(t,dt){ar.forEach((o,i)=>{o.rotation.x+=dt*(1+i)*(fase?5:1);o.rotation.y+=dt*(2-i)*(fase?5:1);});luz(g.position,'#a43cff',fase?6:1.2,fase?12:5);
    if(!fase){const q=mia?cercano(g.position,3.1,false):!ali&&cabeza().distanceTo(g.position)<3.1?cabeza():null;if(q&&t<29.4){fase=1;s.fin();sello('vacio',suelo(p).add(new V(0,.12,0)),ARRIBA,4,1.4,'#a43cff');son('mina',p);0;preso=mia?botsE().filter(b=>b.obj.position.distanceTo(g.position)<4.6):[];}return;}
    ft+=dt;for(let i=0;i<2;i++){const a=Math.random()*6.28,r=1+Math.random()*3;fx({tp:11,p:g.position.clone().add(new V(Math.cos(a)*r,0,Math.sin(a)*r)),c:Math.random()<.5?'#c08bff':'#ff9a3c',s:.1,vida:.5,vel:new V(-Math.sin(a)*2,5,Math.cos(a)*2)});}
    if(ft<1){for(const b of preso){b.congelado=.3;b.vel.y=0;const q=g.position.clone().add(new V(0,3,0)).sub(b.obj.position);b.obj.position.addScaledVector(q,dt*2.6);}if(!mia&&!ali&&cabeza().distanceTo(g.position)<5){vel.lerp(g.position.clone().add(new V(0,3.5,0)).sub(cabeza()).multiplyScalar(2),dt*4);}}
    else{this.t=0;for(const b of preso)b.vel.y=-24;const q=suelo(p);estallido('vacio',q.clone().setY(q.y+.5),3.4);onda(q,'#a43cff',5);emitir('tierra',q.clone().setY(q.y+.4),12,8);marcar('tierra',q,3);if(mia){golpeBase(q.clone().setY(q.y+1),5,42,new Set(),false,1.6);}else if(!ali&&cabeza().distanceTo(q)<6)vel.y=-14;}},fin(){scene.remove(g);s.fin();}});
}
// ---- Mano Arcana: telequinesis ----
const volando=[];
function tomarConMente(o,d){
  const r=new THREE.Ray(o,d),mejor=(l,p,r0)=>{let m=null,mj=r0;for(const x of l){const q=p(x),s=q.clone().sub(o);if(s.dot(d)<.5||s.length()>24)continue;const k=r.distanceToPoint(q)-s.length()*.02;if(k<mj){mj=k;m=x;}}return m;};
  const pr=mejor(proyectiles.filter(q=>q.hostil||q.ajena),q=>q.obj.position,1.3); // atrapar un hechizo enemigo en el aire
  if(pr){proyectiles.splice(proyectiles.indexOf(pr),1);avisar('¡Hechizo atrapado!');return objetoMental(pr.obj,.6,45,'fuego');}
  const b=mejor(botsE(),centroBot,.75);if(b)return {pos:()=>centroBot(b),mover(p){b.congelado=.4;b.vel.set(0,0,0);b.obj.position.copy(p).setY(Math.max(0,p.y-.9));b.obj.rotation.x=Math.sin(uT.value*9)*.25;},lanzar(v){b.obj.rotation.x=0;b.congelado=1.4;volando.push({b,v:v.clone(),t:1.6});}};
  const au=mejor(entorno.filter(e=>e.el==='gasolina'&&!e.usado),e=>e.p.clone().setY(.9),1.7);if(au){const g=levantarAuto(au);if(g)return objetoMental(g,1.4,55,'auto');}
  const e=mejor(escombros,x=>x.obj.position,.8);if(e){escombros.splice(escombros.indexOf(e),1);return objetoMental(roca(.45,'#'+e.c.getHexString()),.5,40,'roca',e.obj.position);}
  const w=rayar(o,d,14);if(w&&!w.caja.fijo){const c=w.caja.color;romper(w.point,1.7);enviar({t:'x',p:w.point.toArray(),r:1.7});return objetoMental(roca(.62,c),.65,45,'roca',w.point);}
  if(w){pintarSup(w.point,'vacio',1.4);emitir('tierra',w.point,8,5);return objetoMental(roca(.5,'#4a4c55'),.55,40,'roca',w.point);}
  return null;
}
const roca=(r,c,cp=1)=>new THREE.Mesh(geoPiedra(3,1+Math.floor(Math.random()*9)).scale(r,r,r),fis(c,0,.95,0,{capa:cp}));
function levantarAuto(e,avisa=true){ // reúne las piezas del auto en una sola malla y libera la calle
  const g=new THREE.Group(),z=new THREE.Box3().setFromCenterAndSize(e.p.clone().setY(.9),new V(4.6,2.2,4.6)),l=cajas.filter(b=>!b.fijo&&b.tipo>=0&&b.auto&&z.containsPoint(b.getCenter(new V())));if(!l.length)return null;const c=l[0].getCenter(new V()).setY(.8),G=l[0].grupo,sano=G?.au&&autoEntero(G);
  const meter1=b=>{const s=b.getSize(new V()),q=b.getCenter(new V()),o=piezaAuto(s.x,s.y,s.z,b.color,b.red?.r,b.rueda);o.position.copy(q).sub(c);g.add(o);};
  l.forEach(b=>{if(!sano)meter1(b);quitarCaja(b);});for(const s of sectores.values())for(const b of s.decos)if(b.v&&b.auto&&z.containsPoint(b.p)){if(!sano)meter1(b);b.v=false;s.sucio=true;}
  e.usado=true;if(sano){const w=autoCopia(G.au.c);w.rotation.y=G.au.v?-Math.PI/2:0;w.position.y=G.au.y-.18;g.add(w);}else fundir(g);g.position.copy(c);if(avisa)enviar({t:'au',i:entorno.indexOf(e)});return g;
}
function objetoMental(obj,r,dano,clase,p){
  if(p)obj.position.copy(p);if(!obj.parent)scene.add(obj);
  return {pos:()=>obj.position.clone(),mover(q,dt){obj.position.copy(q);obj.rotation.x+=dt*1.3;obj.rotation.y+=dt*.9;},lanzar(v){lanzarMasa(obj,v,r,dano,clase,true);enviar({t:'a',k:'masa',p:obj.position.toArray(),d:v.toArray(),c:clase});}};
}
function lanzarMasa(obj,v,r,dano,clase,mia){const de=R;
  const es=crearEstela(clase==='fuego'?'#ff7a2a':'#7dffe0',r*.6,()=>obj.position,20,.4);
  objHab.push({t:4,paso(t,dt){v.y-=7*dt;const l=v.length()*dt,p=obj.position,w=rayar(p,v.clone().normalize(),l+r*.6),b=conR(de,()=>cercano(p,r+.75,!mia));obj.rotation.x+=dt*7;obj.rotation.z+=dt*5;
    if(w||b||t<.1){this.t=0;const q=w?w.point:p.clone();if(clase==='auto'){explosion(q,'#ff6a1a',6.5);golpeBase(q,5.5,dano,new Set(),!mia,3.4);if(mia)pintarSup(suelo(q),'fuego',4);luego(.18,()=>{estallido('fuego',q.clone().add(alAzar(1.5)),2.8);son('explosion_chica',q);});}
      else{estallido(clase==='fuego'?'fuego':'tierra',q,2.6);if(clase!=='fuego')for(let i=0;i<5;i++)escombro(q.clone(),'#6a6460',alAzar(6).add(new V(0,4,0)));golpeBase(q,2.8,dano,new Set(),!mia,1.8);son('toca_tierra',q);}return;}
    p.addScaledVector(v,dt);if(Math.random()<.5)fx({tp:8,p,c:'#a09a90',s:.3,s1:.9,vida:.5,a:.35,add:0});},fin(){scene.remove(obj);es.vivo=false;}});
}
function pasoVolando(dt){for(let i=volando.length-1;i>=0;i--){const q=volando[i],b=q.b;q.t-=dt;q.v.y-=12*dt;const p=centroBot(b),w=rayar(p,q.v.clone().normalize(),q.v.length()*dt+.5);if(w||q.t<0||!b.obj.visible){volando.splice(i,1);if(b.obj.visible){estallido('tierra',w?w.point:p,1.8);herirBot(b,40);golpeBase(p,2.6,30,new Set([b]),false,1.6);}continue;}b.obj.position.addScaledVector(q.v,dt);if(b.obj.position.y<0)b.obj.position.y=0;b.congelado=Math.max(b.congelado,.3);}}
// ---- Guardián espectral ----
const guardias=new Map();
function mallaGuardian(){
  const g=new THREE.Group(),m=fis('#2f5fae',.8,.25,.10),o=fis('#a8c4e8',.95,.2,.04),l=fis('#6fc0ff',0,.3,1.1),e=new THREE.SphereGeometry(1,18,12),P=(q,geo,k,x,y,z,s=[1,1,1],r=[0,0,0])=>{const a=new THREE.Mesh(geo,k);a.position.set(x,y,z);a.scale.set(...s);a.rotation.set(...r);q.add(a);};
  const c=new THREE.Group();P(c,new THREE.LatheGeometry([[.001,.5],[.34,.45],[.22,.95],[.2,1.15],[.3,1.5],[.27,1.72],[.1,1.82],[.001,1.83]].map(q=>new THREE.Vector2(...q)),20),m,0,0,0,[1,1,.72]);for(const s of [-1,1]){P(c,e,o,.38*s,1.68,0,[.17,.12,.18]);P(c,new THREE.ConeGeometry(.05,.3,6),o,.46*s,1.85,0,[1,1,1],[0,0,-s*.5]);}
  P(c,e,o,0,2.02,0,[.17,.2,.18]);P(c,new THREE.BoxGeometry(.2,.03,.04),l,0,2.03,.17);P(c,new THREE.ConeGeometry(.06,.5,6),l,0,2.32,-.04,[1,1,1],[-.3,0,0]);P(c,new THREE.OctahedronGeometry(.07),l,0,1.5,.21);fundir(c);g.add(c);
  const br=new THREE.Group();br.position.set(.4,1.62,0);const b=new THREE.Group();P(b,new THREE.CapsuleGeometry(.075,.55,5,12),m,0,-.34,0);const es=new THREE.Mesh(geoEspectro,l);es.position.set(0,-.72,.5);es.rotation.x=Math.PI/2;es.scale.set(.95,1.0,1.2);b.add(es);fundir(b);br.add(b);g.add(br);const br2=new THREE.Group();br2.position.set(-.4,1.62,0);P(br2,new THREE.CapsuleGeometry(.075,.55,5,12),m,0,-.34,0,[1,1,1],[-.3,0,.1]);g.add(br2);
  const au=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,2.2,18,1,true),auraDe('#7fb8ff',.35));au.position.y=1.1;g.add(au);g.userData={br};return g;
}
function crearGuardian(p,mia){const de=R;
  const dq=mia?-1:R.id;if(guardias.get(dq))guardias.get(dq).t=0;const g=mallaGuardian();g.position.copy(p);scene.add(g);sello('dragon',p.clone().setY(p.y+.12),ARRIBA,1.9,1.4,'#9fd0ff');fogonazo(p.clone().setY(p.y+1),'#9fd0ff',7,16);for(let i=0;i<20;i++)fx({tp:11,p:p.clone().add(new V((Math.random()-.5)*2,0,(Math.random()-.5)*2)),c:'#bfe4ff',s:.16,vida:.8,vel:new V(0,5+Math.random()*4,0)});son('guardian',p);luego(.2,()=>0);0;
  let gol=0,sw=0,vy=0;const q={t:14,g,mia,paso(t,dt){const k=Math.min(1,(14-t)*2,t*2);g.scale.setScalar(Math.max(.01,k));luz(g.position.clone().setY(g.position.y+1.4),'#7fb8ff',2,7);gol-=dt;sw=Math.max(0,sw-dt*3.2);g.userData.br.rotation.set(sw>0?-2.7+(1-sw)*3.1:-.5,0,sw>0?-.3:0);if(Math.random()<.3)fx({tp:0,p:g.position.clone().add(new V((Math.random()-.5)*.9,Math.random()*2,(Math.random()-.5)*.9)),c:'#9fd0ff',s:.08,vida:.8,vel:new V(0,.8,0)});
    let ob=conR(de,()=>cercano(g.position.clone().setY(g.position.y+1),30,!mia));const d=ob?ob.clone().sub(g.position).setY(0):cabeza().sub(g.position).setY(0),l=d.length();if(l>.1)g.rotation.y=Math.atan2(d.x,d.z);
    if(l>(ob?1.7:3)){g.position.addScaledVector(d.normalize(),dt*6.5);g.position.y+=Math.sin(t*12)*.006;}else if(ob&&gol<0){gol=1.25;sw=1;son('espada_aire',g.position);0;luego(.16,()=>{const h=g.position.clone().addScaledVector(new V(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y)),1.5).setY(g.position.y+1.1);sello('dragon',h,new V(Math.sin(g.rotation.y),.4,Math.cos(g.rotation.y)),.9,.3,'#cfe8ff');for(let i=0;i<8;i++)fx({tp:11,p:h,c:'#d8ecff',s:.16,vida:.3,vel:alAzar(7)});golpeBase(h,1.9,20,new Set(),!mia,0);});}
    const n=chocar(g.position.clone().setY(g.position.y+.5),.35);vy-=12*dt;g.position.y+=vy*dt;const z=g.position.clone();z.y+=.5;const c=chocar(z,.45);if(c){g.position.set(z.x,z.y-.5,z.z);if(c.y>.5)vy=0;else if(Math.abs(c.y)<.4&&l>2)vy=Math.max(vy,5.5);}if(g.position.y<0){g.position.y=0;vy=0;}},
    fin(){scene.remove(g);if(guardias.get(dq)===q)guardias.delete(dq);for(let i=0;i<16;i++)fx({tp:0,p:g.position.clone().add(new V((Math.random()-.5)*.8,Math.random()*2,(Math.random()-.5)*.8)),c:'#9fd0ff',s:.12,vida:1,vel:new V(0,1.5,0)});}};
  guardias.set(dq,q);objHab.push(q);if(mia)enviarHab('guardian',p);
}
function golpeFractura(p,mia){estallido('mistico',p,6);estallido('vacio',p,4);onda(p,'#ff4fd8',10);sello('fractura',suelo(p).add(new V(0,.14,0)),ARRIBA,8,1.4,'#ff4fd8');son('juicio',p);0;golpeBase(p,8,50,new Set(),!mia,4);if(mia)empujarBots(p,9,12);}
// ---- Daño que recibes: burbuja y égida ----
// ¿El golpe es de una bala? Se sabe por su empuje: 3 si dispara una persona, la velocidad de la bala si dispara un bot y 1,5 si el aviso del bot llega por red.
// Si algún día el mensaje de daño dice de qué arma viene, usar eso aquí. Cohetes, virotes, disco y golpes de cerca no cuentan: son la forma de vencer al Dragón
function esBala(dir){const l=dir?dir.length():0;return Math.abs(l-3)<.02||l>30||Math.abs(l-1.5)<.02&&golpePor>=100&&!!bots[golpePor-100]&&bots[golpePor-100].obj.position.distanceTo(cabeza())>4;}
function defensa(d,dir){ // devuelve el daño que pasa
  {const g=esBala(dir)&&hechizos.find(q=>q.mia&&q.guardia>0);if(g){d-=g.traga(d,dir?dir.clone().negate().setY(0).normalize():alAzar(1));manos.forEach(m=>pulso(m,.3,40));if(d<=0)return 0;}}
  if(burbuja.t>0){const n=dir?dir.clone().negate().normalize():alAzar(1);golpeEscudo(burbuja.m.material,n);const a=Math.min(burbuja.v,d);burbuja.v-=a;burbuja.rec+=a;son('escudo');manos.forEach(m=>pulso(m,.35,40));fx({tp:12,p:cabeza().add(new V(0,-.5,0)).addScaledVector(n,1),c:'#8fa8ff',s:.2,s1:.9,vida:.35});if(burbuja.v<=0)romperBurbuja();return d-a;}
  if(dir&&egida.on&&dir.clone().normalize().dot(egida.dir)<-.05){
    const u=egida.malla.userData.e,l=new V((Math.random()-.5)*.6,(Math.random()-.5)*.6,-1).normalize();golpeEscudo(u,l);fogonazo(egida.p,'#8fe0ff',4,8,.25);for(let i=0;i<10;i++)fx({tp:11,p:egida.p,c:i%2?'#bff0ff':'#ffe27a',s:.12,vida:.35,vel:egida.dir.clone().multiplyScalar(4).add(alAzar(5))});
    if(egida.t<.3){avisar('¡Reflejo perfecto!');flotar(egida.p.clone().add(new V(0,.35,0)),'¡Reflejo!','#ffe27a',.3,1);son('reflejo');manos.forEach(m=>pulso(m,1,150));lanzarHechizo('bolt',egida.p.clone().addScaledVector(egida.dir,.3),cercano(egida.p,45,false)||egida.p.clone().addScaledVector(egida.dir,25),false,0,{e:'luz',n:Math.min(1,d/45),r:42});egida.guarda+=d*.5;}
    else{egida.v-=d;egida.guarda+=d;son('escudo');manos.forEach(m=>pulso(m,.6,70));}
    return 0;}
  return d;
}
function romperBurbuja(){if(burbuja.t<=0)return;burbuja.t=0;const p=cabeza().add(new V(0,-.5,0));onda(p,'#8fa8ff',4);estallido('mistico',p.clone().add(new V(0,-.3,0)),1.4);empujarBots(p,4.5,10);if(burbuja.rec>10)golpeBase(p,4.2,Math.min(35,Math.round(12+burbuja.rec*.3)),new Set(),false,0);son('burbuja_pop',p);0;enviarHab('pop',p);}
// ---- Rueda de selección ----
const rueda={g:new THREE.Group(),m:null,sel:null,v:document.createElement('canvas'),ini:new V()};
{const v=rueda.v;v.width=v.height=1024;rueda.t=new THREE.CanvasTexture(v);rueda.t.anisotropy=4;const o=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:rueda.t,transparent:true,depthTest:false,depthWrite:false,fog:false}));o.renderOrder=30;rueda.g.add(o);rueda.p=new THREE.Mesh(new THREE.SphereGeometry(.009,12,8),new THREE.MeshBasicMaterial({color:'#ffffff',depthTest:false}));rueda.p.renderOrder=31;rueda.g.add(rueda.p);rueda.g.visible=false;scene.add(rueda.g);}
function iconoHab(g,k,x,y,r,c){
  g.save();g.translate(x,y);g.scale(r/40,r/40);g.strokeStyle=g.fillStyle=c;g.lineWidth=5.5;g.lineCap=g.lineJoin='round';const L=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();},A=(x,y,r,a=0,b=7)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke();},F=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();};
  ({elixir(){L([-7,-28],[7,-28]);L([-6,-28],[-6,-12],[-20,8]);L([6,-28],[6,-12],[20,8]);A(0,10,21,-.1,3.24);g.beginPath();g.arc(0,10,14,0,3.14);g.fill();},santuario(){A(0,0,28,Math.PI,0);L([-28,0],[28,0]);L([0,8],[0,28]);L([-10,18],[10,18]);},egida(){g.beginPath();g.moveTo(0,-30);g.lineTo(25,-20);g.quadraticCurveTo(24,16,0,31);g.quadraticCurveTo(-24,16,-25,-20);g.closePath();g.stroke();F([0,-14],[11,0],[0,14],[-11,0]);},burbuja(){A(0,0,29);A(-8,-8,10,3.2,4.8);A(0,0,3);},muralla(){for(const [a,b,w] of [[-28,-22,26],[2,-22,26],[-28,-2,14],[-10,-2,20],[14,-2,14],[-28,18,26],[2,18,26]])g.strokeRect(a,b,w,14);},
    destello(){A(-16,10,12);A(18,-12,12);g.setLineDash([3,9]);L([-7,3],[10,-7]);g.setLineDash([]);F([24,-12],[14,-20],[14,-4]);},cometa(){A(14,-12,13);L([4,-2],[-26,26]);L([0,-14],[-20,4]);L([16,2],[-2,24]);},crono(){A(0,0,29);L([0,-18],[0,0],[13,9]);L([0,-29],[0,-24]);L([29,0],[24,0]);L([0,29],[0,24]);L([-29,0],[-24,0]);},mina(){A(0,4,11);L([-28,28],[28,28]);L([0,-8],[0,-28]);F([0,-32],[8,-20],[-8,-20]);L([-20,-2],[-20,-18]);L([20,-2],[20,-18]);},mano(){L([-14,28],[-20,4],[-20,-10]);L([-10,2],[-10,-20]);L([0,2],[0,-25]);L([10,2],[10,-20]);L([14,28],[20,6],[26,-6]);L([-14,28],[14,28]);},
    rayo(){L([-28,24],[4,-4]);g.lineWidth=12;L([4,-4],[24,-22]);g.lineWidth=4;L([14,-28],[28,-30],[30,-14]);L([-20,4],[-8,14]);},guardian(){L([0,-32],[0,12]);L([-13,12],[13,12]);L([0,12],[0,30]);L([-7,-24],[0,-32],[7,-24]);A(-22,-4,5);A(22,-4,5);},fractura(){L([6,-32],[-8,-8],[8,2],[-6,32]);L([-8,-8],[-26,-14]);L([8,2],[27,8]);L([-26,14],[-10,14]);L([12,-18],[24,-24]);}})[k]();g.restore();
}
function pintarRueda(){
  const ORDEN=ordenHab(),g=rueda.v.getContext('2d'),C=512,n=ORDEN.length;g.clearRect(0,0,1024,1024);
  ORDEN.forEach((k,i)=>{const H=HAB[k],a=i/n*6.2832-1.5708,on=rueda.sel===k,cd=recarga[k]>0&&!(k==='cometa'&&hab.cometas>0),d=.018;g.beginPath();g.arc(C,C,on?500:480,a-Math.PI/n+d,a+Math.PI/n-d);g.arc(C,C,258,a+Math.PI/n-d*1.6,a-Math.PI/n+d*1.6,true);g.closePath();g.fillStyle=on?H.c+'e6':'#0c1230e0';g.fill();g.lineWidth=on?7:3;g.strokeStyle=on?'#ffffff':H.c+'99';g.stroke();
    const x=C+Math.cos(a)*372,y=C+Math.sin(a)*372;iconoHab(g,k,x,y-(cd?14:0),46,on?'#0a0e26':cd?'#6a7398':H.c);if(cd||k==='elixir'){g.fillStyle=on?'#0a0e26':'#ffffff';g.font='800 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='elixir'&&!cd?'×'+hab.frascos:Math.ceil(recarga[k])+' s',x,y+58);}});
  const k=rueda.sel||(puedeHab('fractura')?'fractura':habDe(rueda.m)),H=HAB[k],f=k==='fractura';g.beginPath();g.arc(C,C,240,0,7);g.fillStyle='#0a0f28f0';g.fill();g.lineWidth=6;g.strokeStyle=H.c;g.stroke();if(f){g.beginPath();g.lineWidth=16;g.strokeStyle='#ff4fd8';g.arc(C,C,226,-1.5708,-1.5708+hab.ulti/100*6.2832);g.stroke();}
  iconoHab(g,k,C,C-128,44,H.c);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffff';let t=42;do{g.font='800 '+t+'px sans-serif';t-=2;}while(g.measureText(H.n).width>390);g.fillText(H.n,C,C-52);g.fillStyle='#c8d4ff';if(f&&hab.ulti<100)g.fillText;parrafo(g,(f?Math.floor(hab.ulti)+' %. ':'')+H.d,C,C-6,372,25,31,6);rueda.t.needsUpdate=true;
}
function abrirRueda(m){if(bloqueado())return avisaBloqueo();if(!sandbox&&tengo.size<2){avisar('Recoge habilidades en el mapa');son('error');return;}rueda.m=m;const p=posMano(m),c=cabeza(),d=p.clone().sub(c);if(d.length()<.5)p.copy(c).add(d.setLength(.5));rueda.g.position.copy(p).addScaledVector(d.normalize(),.06);rueda.g.lookAt(c);rueda.g.visible=true;rueda.ini.copy(posMano(m)).sub(c);rueda.sel=habDe(m)==='fractura'?null:habDe(m);pintarRueda();pulso(m,.5,50);son('abre',null,.8);}
function pasoRueda(){
  const m=rueda.m;if(!m)return;rueda.g.visible=true;const c=cabeza(),q=posMano(m).sub(c).sub(rueda.ini).applyQuaternion(rueda.g.quaternion.clone().invert());rueda.g.position.add(vel.clone().multiplyScalar(0));const l=Math.hypot(q.x,q.y),x=Math.min(l*1.5,.27)/Math.max(l,.001);rueda.p.position.set(q.x*x,q.y*x,.01);rueda.g.position.copy(c).add(rueda.ini).addScaledVector(rueda.ini.clone().normalize(),.06);
  const ORDEN=ordenHab();let s=null;if(l>.055){let a=Math.atan2(q.x,q.y);if(a<0)a+=6.2832;s=ORDEN[Math.round(a/6.2832*ORDEN.length)%ORDEN.length];}
  if(s===null&&!puedeHab('fractura'))s=habDe(m);if(s!==rueda.sel){rueda.sel=s;pintarRueda();pulso(m,.35,18);son('toque');}
}
function cerrarRueda(){const m=rueda.m;rueda.m=null;rueda.g.visible=false;if(!m)return;const k=rueda.sel||(puedeHab('fractura')?'fractura':habDe(m));hab[m.lado==='left'?'left':'right']=k;if(sandbox)try{localStorage.setItem('hab',JSON.stringify({right:hab.right,left:hab.left}));}catch(e){}avisar((m.lado==='left'?'X':'A')+': '+HAB[k].n);son('elige');pulso(m,.7,70);tuto.rueda=true;manos.forEach(o=>o.relojK='');}
// ---- Reloj de muñeca: habilidad de cada mano y su recarga ----
function crearReloj(m){const v=document.createElement('canvas');v.width=v.height=160;const t=new THREE.CanvasTexture(v),o=new THREE.Mesh(new THREE.CircleGeometry(.029,28),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,fog:false})),a=new THREE.Mesh(new THREE.TorusGeometry(.030,.003,8,32),metalO);o.add(a);o.position.set(0,.052,.085);o.rotation.set(-Math.PI/2+.55,0,0);m.bola.add(o);m.reloj={v,t,o};}
