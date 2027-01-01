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
const habDe=m=>latidos()?'egida':hab[m.lado==='left'?'left':'right'],enCd=k=>recarga[k]>0;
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
  if(latidos()&&entradaLatido(m,x,agarre,p))return;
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
// ===================================================================
//  LATIDOS · poderes nuevos, grupo 1. Un núcleo en cada muñeca; mantener A o X lanza el de esa mano y,
//  a los 0,45 s, el segundo latido lo une con el de la otra. El gesto da dirección y fuerza: nunca elige el poder.
//  Solo en el Sandbox y apagado al empezar (pestaña «Latidos»). Con esto apagado, nada cambia.
// ===================================================================
const LAT={on:false,inf:false,nuc:[],ascuas:[],n:0,avisos:{},sec:0,racha:-9,cima:null,vientoT:-9,vistos:0,T2:.45},latidos=()=>LAT.on&&sandbox;
const BASE={aire:{n:'Aire',c:'#a9f0dc',bebe:'cae 12 metros o cruza un aro'},fuego:{n:'Fuego',c:'#ff7a2a',bebe:'acerca la mano a unas llamas'}};
const PODER={
  viento:{n:'Contraviento',cd:2.5,c:'#a9f0dc',d:'empuja con la palma y sales al lado contrario'},
  ascua:{n:'Ascua',cd:4,c:'#ff7a2a',d:'lánzala por encima del hombro; un toque corto la hace estallar'},
  hilo:{n:'Hilo Solar',cd:12,c:'#ffd76a',d:'estira el brazo y déjalo quieto; luego barre'},
  picada:{n:'Picada',cd:8,c:'#9fd4ff',d:'levanta la mano sobre la cabeza y bájala; cae donde miras'}
};
const SOLO={aire:'viento',fuego:'ascua'},UNION={'aire+fuego':'hilo','fuego+fuego':'picada'},unionDe=(a,b)=>UNION[[a,b].sort().join('+')]||null;
const otraM=m=>manos.find(o=>o!==m),_L=Array.from({length:12},()=>new V()),F2=a=>a.map(v=>Math.round(v*100)/100);
const enviarLat=(k,o,d,i=0,x)=>enviar({t:'h',i,k:'l_'+k,o:F2(o.toArray()),d:F2(d.toArray()),x});
// ---- El núcleo: seis pulsos alrededor de su símbolo, en una sola malla ----
const geoNucleo=(()=>{const hechas={};return b=>{if(hechas[b])return hechas[b];const P=[],N=[],K=[],mete=(g,k,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{g=(g.index?g.toNonIndexed():g).clone();const o=new THREE.Object3D();o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);o.updateMatrix();g.applyMatrix4(o.matrix);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)K.push(k);};
  mete(new THREE.CylinderGeometry(1,1.08,.2,24),-2,[0,0,-.1],[Math.PI/2,0,0]);
  for(let i=0;i<6;i++)mete(new THREE.TorusGeometry(.8,.13,5,5,.72),i,[0,0,.05],[0,0,1.5708-.36-i*1.0472]);
  if(b==='aire'){mete(new THREE.TorusGeometry(.34,.075,5,10,3.5),-1,[0,0,.1],[0,0,.5]);mete(new THREE.TorusGeometry(.15,.07,5,8,3.5),-1,[0,0,.1],[0,0,3.64]);} // dos arcos que giran
  else{const f=new THREE.Shape();f.moveTo(0,.5);f.quadraticCurveTo(.34,.06,.26,-.2);f.quadraticCurveTo(0,-.52,-.26,-.2);f.quadraticCurveTo(-.34,.06,0,.5);const h=new THREE.Path();h.absarc(0,-.13,.11,0,6.2832,true);f.holes.push(h);mete(new THREE.ExtrudeGeometry(f,{depth:.12,bevelEnabled:false,curveSegments:5}),-1,[0,0,.04]);} // una punta con una brasa
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));g.comun=true;return hechas[b]=g;};})();
const matNucleo=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},n:{value:6},l:{value:0},b:{value:0}},vertexShader:'attribute float aK;uniform float l;varying float k;varying vec3 vN,vV;void main(){k=aK;vec3 p=position;if(aK<-.5&&aK>-1.5)p*=1.+l*.3;vec4 m=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 c;uniform float n,l,b;varying float k;varying vec3 vN,vV;void main(){float f=max(0.,dot(normalize(vN),normalize(vV)));vec3 o;if(k<-1.5)o=mix(vec3(.05,.06,.08),c*.22,l)*(.45+.7*f);else if(k<-.5)o=c*(.55+.5*f)*(n<.5?.25:1.)+vec3(l*.45);else{float e=step(k+.5,n),q=step(k/6.,b-.001);o=mix(vec3(.10,.12,.15)*(.5+f),c*(.7+.5*f)+.18,e);o=mix(o,vec3(1.),q*.8);}gl_FragColor=vec4(o,1.);}'});
function ponerNucleo(m,q){ // en la muñeca, sobre el reloj de las habilidades
  if(m.nucM){m.nucM.removeFromParent();m.nucM.material.dispose();m.nucM=null;}m.nuc=q||null;if(m.reloj)m.reloj.o.visible=!q;if(!q)return;
  const o=m.nucM=new THREE.Mesh(geoNucleo(q.base),matNucleo(BASE[q.base].c));o.scale.setScalar(.031);o.position.set(0,.056,.085);m.bola.add(o);q.la=0;q.ab=0;q.ix=q.ix||new Muelle(0,5,.35);q.iz=q.iz||new Muelle(0,5,.35);
}
// ---- Núcleos en el mapa ----
const SITION=[['fuego',4,-9],['aire',-4,-9],['fuego',26,3.4],['aire',-26,-3.4],['fuego',-3.4,27],['aire',3.4,33],['fuego',-34,-27],['aire',33,-33],['fuego',33,27],['aire',-27,34]];
function crearNucleo(id,base,p,pulsos=6,bebe=0){const q=LAT.nuc.find(o=>o.id===id);if(q)quitarNucleo(q);const o=new THREE.Mesh(geoNucleo(base),matNucleo(BASE[base].c));o.scale.setScalar(.13);o.position.copy(p);scene.add(o);const n={id,base,p:p.clone(),pulsos,bebe,obj:o,on:true,v:0,f:Math.random()*6};LAT.nuc.push(n);return n;}
function quitarNucleo(n){scene.remove(n.obj);n.obj.material.dispose();const i=LAT.nuc.indexOf(n);if(i>=0)LAT.nuc.splice(i,1);}
function encenderLatidos(si,lista){ // lista: para quien entra tarde
  LAT.on=si;[...LAT.nuc].forEach(quitarNucleo);LAT.ascuas.length=0;manos.forEach(m=>{if(m.habOn?.k==='latido')cortaLatido(m);ponerNucleo(m,null);m.relojK='';});if(!si)return;
  if(lista)for(const [id,b,x,y,z,pu,be,on] of lista){const n=crearNucleo(id,b,new V(x,y,z),pu,be);n.on=!!on;n.v=on?0:8;n.obj.visible=!!on;n.suelto=id[0]!=='n';}
  else SITION.forEach(([b,x,z],i)=>{const p=new V(x,1.1,z);chocar(p,.35);p.y=suelo(p).y+1.15;crearNucleo('n'+i,b,p);});
}
const listaNucleos=()=>LAT.nuc.map(n=>[n.id,n.base,...F2(n.p.toArray()),n.pulsos,n.bebe,n.on?1:0]);
function tomarNucleo(m,n){const va=m.nuc;n.on=false;n.v=8;n.obj.visible=false;ponerNucleo(m,{base:n.base,pulsos:n.pulsos,bebe:n.bebe});son('nuc_toma');pulso(m,.7,70);avisar((m.lado==='left'?'X':'A')+': '+PODER[SOLO[n.base]].n+', '+PODER[SOLO[n.base]].d);
  enviarLat('toma',n.p,n.p,0,{id:n.id});if(n.suelto)quitarNucleo(n);if(va)soltarNucleo(va,n.p.clone());}
function soltarNucleo(q,p){if(q.pulsos<1&&q.bebe>1)return;const id=miId+'s'+(++LAT.n);p.y=suelo(p).y+1.15;const n=crearNucleo(id,q.base,p,q.pulsos,q.bebe);n.suelto=true;n.espera=.8;enviarLat('suelta',p,p,0,{id,b:q.base,n:q.pulsos,e:q.bebe});}
// ---- Entrada: la mano que sostiene la telaraña ignora A y X ----
function entradaLatido(m,x,agarre,p){ // true: ya quedó atendido
  if(!x||m.xHab||m.habOn)return false;if(m.red){m.xHab=x;return true;}if(!m.nuc)return false; // sin núcleo, la Égida de siempre
  m.xHab=x;const cadera1=[-1,1].some(l=>p.distanceTo(cadera(l))<.3)&&(m.arma&&!m.arma.espada||armas.some(a=>a.funda));
  if(cadera1||m.arma?.tipo==='baston'||m.disco||agarre&&boton(m,1)&&manos.every(o=>boton(o,1)))return true;
  m.habOn={k:'latido',t:0,f:0,p:SOLO[m.nuc.base],alto:-9,sube:0,quieto:0,duda:0};pulso(m,.4,40);son('lat_1');return true;
}
function cortaLatido(m){const h=m.habOn;m.habOn=null;h.marca?.fin();}
const mirada=()=>_L[9].set(0,0,-1).applyQuaternion(camera.quaternion).applyQuaternion(rig.quaternion);
function puntoMirada(max){const o=cabeza(),d=mirada().clone(),t=blancoCerca(new THREE.Ray(o,d),max);if(t)return suelo(t.clone());const w=rayar(o,d,max),p=w?w.point.clone().addScaledVector(d,-.25):o.clone().addScaledVector(d,max);return suelo(p);}
// Velocidad de la mano respecto a la cabeza: el balanceo y los giros del cuerpo no cuentan como gesto
function leerGesto(m,h,dt){
  const l=_L[0].copy(m.grip.position).sub(camera.position).multiplyScalar(1.35);if(!h.pl){h.pl=l.clone();h.vl=new V();}
  h.vl.lerp(_L[1].copy(l).sub(h.pl).divideScalar(Math.max(dt,.004)).clampLength(0,14),1-Math.exp(-45*dt));h.pl.copy(l);
  const v=_L[2].copy(h.vl).applyQuaternion(rig.quaternion),rel=_L[3].copy(l).applyQuaternion(rig.quaternion),g=giroCuerpo(),fr=_L[4].set(-Math.sin(g),0,-Math.cos(g)),r=v.length(),s=m.lado==='left'?-1:1;
  h.alto=Math.max(l.y,h.alto-dt*1.6);h.sube=l.y>.04?Math.min(.7,h.sube+dt*6):Math.max(0,h.sube-dt);
  const u=_L[5].copy(rel);u.y+=.3;const fuera=v.dot(u.normalize()),de=v.dot(fr),brazo=_L[6].set(rel.x-Math.cos(g)*.155*s,rel.y+.36,rel.z+Math.sin(g)*.155*s).length();
  h.quieto=brazo>.6&&r<.9?h.quieto+dt:0;let q=0; // 1 correcto, -1 claro pero otro
  if(h.p==='viento')q=r>1.9&&fuera>r*.4?1:r>2.9&&fuera>0?-1:0;
  else if(h.p==='ascua')q=r>2.2&&de>r*.3&&h.alto>-.24?1:r>2.6&&de>r*.5?-1:0;
  else if(h.p==='hilo'){if(h.quieto>.15)q=1;else if(r>2.8&&de>r*.5&&!h.duda)h.duda=.5;}
  else if(h.sube>.4&&v.y<-2&&-v.y>r*.55)q=1;else if(r>2.8&&de>r*.6&&!h.duda)h.duda=.3;
  if(h.duda>0&&!q&&(h.duda-=dt)<=0)q=-1;
  return {q,r,v};
}
MANT.latido=(m,h,dt)=>{
  const n=m.nuc,o=otraM(m);if(!n){h.corta=true;return;}if(h.f===1)return; // ya salió: mientras aprietes, lo diriges
  if(h.f===2)return;
  if(!h.dos&&h.t>=LAT.T2){h.dos=1;const u=o.nuc&&unionDe(n.base,o.nuc.base);
    if(o.nuc&&!u){son('lat_seco');pulso(m,.3,25);if(!LAT.avisos.seco){LAT.avisos.seco=1;avisar('Esos dos núcleos todavía no se unen');}}
    else if(u&&(recarga['l_'+u]>0||o.nuc.pulsos<1||n.pulsos<1)){son('lat_seco');pulso(m,.3,25);avisar(recarga['l_'+u]>0?PODER[u].n+': '+Math.ceil(recarga['l_'+u])+' s':'Falta un pulso para '+PODER[u].n);}
    else if(u){h.p=u;h.union=true;h.g=null;h.duda=0;h.quieto=Math.min(h.quieto,.02);son('lat_2');pulso(m,.85,70);pulso(o,.45,50);if(!LAT.avisos[u]){LAT.avisos[u]=1;avisar(PODER[u].n+': '+PODER[u].d);}}}
  const P=PODER[h.p],ma=posMano(m),e=leerGesto(m,h,dt);
  // preparación: la energía se junta en la mano; en Picada sube desde el codo
  h.chis=(h.chis||0)-dt;if(h.chis<0){h.chis=h.union?.045:.085;const i=manos.indexOf(m);if(h.p==='picada'){const c=brazos[i][2].position,k=Math.random();fx({tp:11,p:c.clone().lerp(ma,k),c:'#bfe2ff',s:.05,vida:.18,vel:ma.clone().sub(c).multiplyScalar(2.2)});}else{const a=alAzar(.17);fx({tp:h.p==='viento'?0:11,p:ma.clone().add(a),c:P.c,s:.045,vida:.2,vel:a.multiplyScalar(-4.5).add(vel)});}}
  if(h.p==='picada'&&h.sube>.25){const p=puntoMirada(32);if(!h.marca)h.marca=marcaPicada(p,()=>m.habOn===h&&!h.f);h.marca.p.copy(p);}
  if(e.q){if(!h.g)h.g={q:e.q,r:0,v:new V(),t:0};if(e.q>0)h.g.q=1;if(e.r>=h.g.r){h.g.r=e.r;h.g.v.copy(e.v);}}
  if(h.g){h.g.t+=dt;if(h.p==='hilo'||h.p==='picada'||e.r<h.g.r*.85||h.g.t>.12)lanzarLatido(m,h);}
};
SOLTAR.latido=(m,h)=>{
  if(h.f)return;if(h.g)return lanzarLatido(m,h); // soltó en pleno gesto: sale igual
  const a=h.t<.3&&LAT.ascuas.find(a=>a.mia&&!a.fin);if(a)return estallaAscua(a); // toque corto
  son('lat_no');
};
function lanzarLatido(m,h){
  const k=h.p,P=PODER[k],n=m.nuc,o=otraM(m),g=h.g,bien=g.q>0,alc=bien?1:.75;h.g=null;
  if(recarga['l_'+k]>0){h.f=2;son('error');pulso(m,.2,30);avisar(P.n+': '+Math.ceil(recarga['l_'+k])+' s');return;}
  if(n.pulsos<1){h.f=2;son('error');pulso(m,.2,30);avisar('Sin pulsos: '+BASE[n.base].bebe);return;}
  h.f=1;recarga['l_'+k]=P.cd;if(!LAT.inf){gastarPulso(m);if(h.union)gastarPulso(o);}n.la=1;
  const i=manos.indexOf(m),p=posMano(m),f=Math.max(.6,Math.min(1,g.r/5)),id=miId+'l'+(++LAT.n);let d=g.v.lengthSq()>.01?g.v.clone().normalize():apunta(m),x={id,a:alc};pulso(m,1,90);
  if(k==='viento')x.f=+f.toFixed(2);
  else if(k==='ascua'){ // cae donde miras, corrida hacia el lado al que lanzaste; cerca de un rival, lo busca
    const c=cabeza(),mi=mirada().clone(),al=28*alc,v=17*(.84+.16*f)*Math.sqrt(alc),w=rayar(c,mi,al),t=blancoCerca(new THREE.Ray(c,mi),al),q=t||c.clone().addScaledVector(mi,w?w.distance:al),e=tiroA(p,q,v),a=giroCorto(Math.atan2(d.x,d.z)-Math.atan2(e.x,e.z));
    d=Math.hypot(d.x,d.z)>.3&&Math.abs(a)<1.2?e.applyAxisAngle(ARRIBA,a*(t?conf.vineta?0:.1:conf.vineta?.15:.35)):e;d.multiplyScalar(v).addScaledVector(vel,.2);}
  else if(k==='hilo')d=apunta(m);else d=puntoMirada(32*alc);
  enviarLat(k,p,d,i,x);m.guiando=h.vivo=PONER[k](p,d,i,x,null);
}
const tiroA=(o,t,v)=>{const d=t.clone().sub(o),s=d.length()/v;d.y+=4.5*s*s;return d.normalize();}; // compensa la caída del Ascua
function gastarPulso(m){const n=m.nuc;if(!n)return;n.pulsos=Math.max(0,n.pulsos-1);if(n.pulsos<1){if(n.bebe>1){luego(.5,()=>{if(m.nuc===n){ponerNucleo(m,null);son('nuc_fin');avisar('Núcleo de '+BASE[n.base].n+' agotado: busca otro');}});}else avisar('Último pulso de '+BASE[n.base].n+': '+BASE[n.base].bebe);}}
// Dirección mientras se mantiene: la misma que ya viaja en la postura
const guiaLat=h=>h.mia?manos[h.i]?.guiando===h&&manos[h.i].apunte?.clone()||null:h.de&&h.de.meta?.m[h.i]?.ap?new V().fromArray(h.de.meta.m[h.i].ap):null;
const nuevoLat=(h,i,de)=>{Object.assign(h,{t:0,objs:[],i,mia:!de,de:de||undefined,ali:!!de&&esAliado(de)});hechizos.push(h);return h;};
// ---- Recibir lo de otro jugador ----
function recibirLatido(k,o,d,i,x){
  if(k==='estado'){if(R.id===0&&invitado)encenderLatidos(!!x.on,x.l);return;}if(!LAT.on)return;
  const a=x?.id&&LAT.ascuas.find(a=>a.id===x.id);
  if(k==='toma'){const n=LAT.nuc.find(n=>n.id===x.id);if(n){n.on=false;n.v=8;n.obj.visible=false;if(n.suelto)quitarNucleo(n);}}
  else if(k==='suelta'&&BASE[x.b]){const n=crearNucleo(x.id,x.b,o,x.n,x.e);n.suelto=true;n.espera=.8;}
  else if(k==='pega'){if(a){a.p.copy(o);a.pega=Math.max(a.pega,.01);a.n.copy(d);}}
  else if(k==='estalla'){if(a)finAscua(a,o,x);}
  else if(k==='apaga'){if(a)apagaAscua(a,!!x.v);}
  else if(k==='vuelve'){if(a)vuelveAscua(a,o,d,R);}
  else if(k==='cae'){const h=hechizos.find(h=>h.id===x.id);if(h&&!h.cae)caePicada(h,o);}
  else if(k==='choque'){if(x.a===miId&&relojJuego-LAT.vientoT<1.6){LAT.vientoT=-9;golpear(25,new V(0,.01,0));}}
  else if(PONER[k])PONER[k](o,d,i,x,R);
}
// ===== Contraviento =====
const geoArcos=(()=>{const L=[];[[.3,0],[.58,.3],[.9,.66]].forEach(([r,z],i)=>{for(const g of [0,Math.PI]){const t=new THREE.TorusGeometry(r,.026+.006*i,4,13,1.75-.2*i);t.rotateZ(1.5708-(1.75-.2*i)/2);t.rotateX(.62);t.translate(0,0,z);t.rotateZ(g+.5+i*.28);L.push([t]);}});const g=junta(L);g.comun=true;return g;})();
const matArcos=()=>new THREE.ShaderMaterial({uniforms:{k:{value:0},c:{value:new THREE.Color('#d8fff2')}},...PREM,side:THREE.DoubleSide,vertexShader:VERT3,fragmentShader:'uniform float k;uniform vec3 c;varying vec3 vN,vP,vW;void main(){vec3 v=cameraPosition-vW;float d=length(v),f=abs(dot(normalize(vN),v/d)),a=(1.-k)*smoothstep(0.,.2,k+.05)*(.35+.65*f)*smoothstep(.5,1.5,d);gl_FragColor=vec4(c*a*.85,a*.5);}'});
const enCono=(o,d,p,max=5)=>{const q=_L[10].copy(p).sub(o),l=q.length();return l<1.1||l<max&&q.dot(d)>l*.76;};
function empujaBot(b,d,f,dano){const e=d.clone().multiplyScalar(f);if(mando0()){(b.empuje=b.empuje||new V()).copy(e).setY(0);b.vel.y=Math.max(b.vel.y,2.5+Math.max(0,e.y));}else enviar({t:'bh',para:0,i:b.id-100,em:F3([e.x,0,e.z]),y:+(2.5+Math.max(0,e.y)).toFixed(2)});}
const PONER={
  viento(o,d,i,x,de){
    d=d.clone().normalize();const g=new THREE.Mesh(geoArcos,matArcos()),h=nuevoLat({dur:.42},i,de),ali=h.ali,f=x.f||1,al=5*x.a;g.quaternion.setFromUnitVectors(FRENTE,d);scene.add(g);
    h.paso=t=>{const k=Math.min(1,t/.42),e=1-(1-k)*(1-k);g.position.copy(o).addScaledVector(d,.3+e*(al-1.2));g.scale.setScalar(.5+e*1.25);g.material.uniforms.k.value=k;};h.paso(0);h.fin=()=>{scene.remove(g);g.material.dispose();};
    son('viento_sopla',de?o:null,.6+.4*f);const ojo=cabeza(),n=Math.round(5+9*f); // más fuerza, más polvo
    for(let j=0;j<n;j++){const q=o.clone().addScaledVector(d,.5+Math.random()).add(alAzar(.25));if(q.distanceTo(ojo)>.8)fx({tp:j%3?0:3,p:q,c:j%3?'#d9efe6':'#b9a978',s:j%3?.06:.08,vida:.45+Math.random()*.4,vel:d.clone().multiplyScalar(6+6*Math.random()*f).add(alAzar(1.4)),g:j%3?0:2});}
    const w=rayar(o,d,al);if(w)for(let j=0;j<5;j++)fx({tp:8,p:w.point.clone().addScaledVector(d,-.1),c:'#a9a298',s:.2,s1:.8,vida:.7,vel:alAzar(1.6),a:.4,add:0});
    if(de){ // me empuja un rival
      const c=cabeza().setY(ojo.y-.35);if(ali||muerto>0||invul>0||!enCono(o,d,c,al)||w&&w.distance<c.distanceTo(o)-.4)return h;
      if(manos.some(m=>m.ancla)){manos.forEach(m=>m.ancla&&pulso(m,.8,120));return h;} // agarrado a una pared, aguantas
      const v=Math.min(8,8*REGLA.empuje());vel.addScaledVector(d,v);vel.y=Math.max(vel.y,2.2);manos.forEach(m=>pulso(m,.6,90));
      const p=rayar(c,d,3.2);if(p&&p.distance<3.2)luego(Math.max(.05,p.distance/v),()=>{son('viento_choque',null);enviarLat('choque',cabeza(),d,0,{a:de.id});});return h;}
    LAT.vientoT=relojJuego;
    const suelto=!(enSuelo>0)&&!manos.some(m=>m.ancla||m.red); // en el aire, dos seguidos como máximo
    if(!suelto)LAT.sec=0;if(!suelto||LAT.sec<2){if(suelto)LAT.sec++;const s=d.clone().negate(),imp=(mundo.i===4?5:8)*(.8+.2*f),a=vel.dot(s);amort.t=0;manos.forEach(m=>m.ancla=null);vel.addScaledVector(s,(a<0?imp:Math.max(a,Math.min(a+imp,12)))-a);}
    else avisar('Toca algo antes de volver a impulsarte');
    for(const b of botsE()){const c=centroBot(b);if(!enCono(o,d,c,al)||w&&w.distance<c.distanceTo(o)-.5)continue;empujaBot(b,d,Math.min(8,8*REGLA.empuje()));const p=rayar(c,_L[11].copy(d).setY(0).normalize().clone(),3);if(p)luego(Math.max(.05,p.distance/8),()=>{if(b.obj.visible){herirBot(b,25);son('viento_choque',centroBot(b));}});}
    for(const q of [...cosas])if(enCono(o,d,q.obj.position,al))acertar(q,d.clone().multiplyScalar(9));
    for(const a of [...LAT.ascuas])if(!a.fin&&enCono(o,d,a.p,al+1)){const v=d.clone().multiplyScalar(17),w=a.h.de?.meta&&!a.mia?pechoR(a.h.de):null,t=w&&w.clone().sub(a.p).angleTo(d)<.7?w:blancoCerca(new THREE.Ray(a.p,d),24);if(t)v.copy(tiroA(a.p,t,17).multiplyScalar(17));else v.y+=2;enviarLat('vuelve',a.p,v,0,{id:a.id});vuelveAscua(a,a.p,v,null);avisar('¡Ascua devuelta!');}
    for(const l of [1.2,2.4,3.6]){const q=suelo(o.clone().addScaledVector(d,l)),c=celda(q.x,q.z);if(q.y<1&&o.y<4.5&&c>=0&&CA[c]>.34){pintarSup(q.addScaledVector(d,1.8).setY(.1),'fuego',2,1);break;}} // aviva las llamas
    return h;
  },
  ascua(o,d,i,x,de){
    const h=nuevoLat({dur:9},i,de),a={id:x.id,h,mia:!de,p:o.clone(),v:d.clone(),n:new V(0,1,0),pega:0,lat:0,rec:0,max:28*x.a,prac:!!x.pr};LAT.ascuas.push(a);h.asc=a;
    const g=a.g=new THREE.Mesh(geoAscua,matAscua());g.position.copy(o);scene.add(g);a.es=crearEstela('#ff8a3a',.09,()=>a.pega?null:a.p,14,.22);son('ascua_lanza',de?o:null);
    h.paso=(t,dt)=>pasoAscua(a,h,dt);h.fin=()=>{a.fin=true;scene.remove(g);g.material.dispose();a.es.vivo=false;const j=LAT.ascuas.indexOf(a);if(j>=0)LAT.ascuas.splice(j,1);};return h;
  },
  hilo(o,d,i,x,de){
    const h=nuevoLat({dur:2.5},i,de),g=new THREE.Mesh(geoHiloS,matHiloS()),U=g.material.uniforms,pt=new THREE.Mesh(geoAscua,basico('#fff0c0'));g.frustumCulled=false;g.renderOrder=6;pt.visible=false;scene.add(g,pt);
    let dir=d.clone().normalize(),tic=.5,pas=0,sum=new Map(),mu=null,quemado=false,sinGuia=0,encendido=false;son('hilo_carga',de?o:null);
    h.paso=(t,dt)=>{
      const A=de?_L[7].fromArray(de.meta?.m[i]?.p||o.toArray()):_L[7].copy(posMano(manos[i])),G=guiaLat(h);
      if(G){sinGuia=0;const q=G.sub(A).normalize(),an=dir.angleTo(q),mx=1.047*dt;if(an>1e-3)dir.lerp(q,Math.min(1,mx/an)).normalize();}else if((sinGuia+=dt)>(de?.3:.02)&&t>.1){h.dur=0;return;} // 60° por segundo; soltar lo apaga
      const w=rayar(A,dir,35*x.a);let l=w?w.distance:35*x.a,quien=null;
      const li=new THREE.Line3(A.clone(),A.clone().addScaledVector(dir,l)),q=new V(),ve=(p,r,ob)=>{li.closestPointToPoint(p,true,q);const s=q.distanceTo(A);if(q.distanceTo(p)<r&&s<l){l=s;quien=ob;}};
      if(de){if(!h.ali&&muerto<=0)ve(cabeza().setY(cabeza().y-.35),.42,'yo');}for(const b of bots)if(b.obj.visible&&(de||b.eq!==yo.eq))ve(centroBot(b),.55,b);for(const r of de?[]:rivales())ve(pechoR(r),.45,r);
      const B=A.clone().addScaledVector(dir,l),M=A.clone().lerp(B,.5);if(!mu)mu=new MuelleV(M,3.2,.55);const c=mu.paso(M,dt).clone().sub(M).clampLength(0,Math.min(.45,l*.05)); // la mitad va con retraso; la punta, donde apuntas
      U.A.value.copy(A).addScaledVector(dir,.12);U.B.value.copy(B);U.M.value.copy(c);
      if(t<.5){U.r.value=.006+.008*t;U.a.value=.3+t*.9;return;}
      if(!encendido){encendido=true;son('hilo_haz',de?A.clone():null);if(!de)pulso(manos[i],.6,80);}
      U.r.value=.036+.004*Math.sin(t*60);U.a.value=Math.min(1,(2.5-t)*6);U.l.value=Math.min(1,(t-.5)*9); // se enciende desde la mano
      pt.visible=B.distanceTo(cabeza())>1.5;pt.position.copy(B);pt.scale.setScalar(.05+.012*Math.sin(t*47));luz(B.clone().addScaledVector(dir,-.2),'#ffcf6a',B.distanceTo(cabeza())<2.5?1:4,9);if(Math.random()<dt*26)fx({tp:11,p:B,c:'#ffd88a',s:.09,vida:.35,vel:alAzar(3).addScaledVector(dir,-2),g:6});
      if(de)return;
      if((pas-=dt)<=0){pas+=.25;if(quien&&h.golpes<8)sum.set(quien,(sum.get(quien)||0)+9);h.golpes++;for(const q of [...cosas])if(li.closestPointToPoint(q.obj.position,true,new V()).distanceTo(q.obj.position)<q.r+.15&&q.obj.position.distanceTo(A)<l+.4)acertar(q,dir.clone().multiplyScalar(4));}
      if((tic-=dt)<=0){tic+=.5;h.paga();if(!quien&&w){if(!w.caja.fijo){romper(B,.9);enviar({t:'x',p:F3(B.toArray()),r:.9});}else if(B.y<1)marcar('fuego',B,.55);}
        if(!quemado){const e=entorno.find(e=>e.el==='gasolina'&&!e.usado&&Math.hypot(e.p.x-B.x,e.p.z-B.z)<e.r+.3&&B.y<3);if(e){quemado=true;reaccionar('fuego',e,h);}}
        const c=celda(B.x,B.z);if(B.y<1&&c>=0&&MU[c]>.2)pintarSup(B,'fuego',1.2,.6);}
    };
    h.golpes=0;h.paga=()=>{for(const [o,n] of sum)o.g?conR(o,()=>golpear(n,dir.clone().multiplyScalar(1.2))):herirBot(o,n);sum.clear();};
    h.fin=()=>{if(!de&&sandbox)h.paga();scene.remove(g,pt);g.material.dispose();};return h;
  },
  picada(o,p,i,x,de){
    const h=nuevoLat({dur:1.6,id:x.id},i,de),a0=32*x.a;p=p.clone();h.mira=true;const marca=marcaPicada(p,()=>!h.cae&&hechizos.includes(h));marca.cierra=0;son('picada_silba',p);h.p=p;
    h.paso=(t,dt)=>{
      if(h.cae){if(t>h.cae+.4)h.dur=0;return;}
      const G=guiaLat(h);if(G&&t<.62){const q=_L[8].copy(G).sub(p).setY(0),l=q.length();if(l>.05){p.addScaledVector(q.divideScalar(l),Math.min(l,5*dt));const y=suelo(_L[8].copy(p).setY(Math.max(p.y,G.y)+1.2)).y;p.y=y;}const r=_L[8].copy(p).sub(o).setY(0);if(r.length()>a0)p.set(o.x,p.y,o.z).add(r.setLength(a0));}
      marca.p.copy(p);marca.cierra=Math.min(1,t/.7);if(Math.random()<dt*14)fx({tp:11,p:p.clone().add(new V((Math.random()-.5)*2.4,.1,(Math.random()-.5)*2.4)),c:'#bfe2ff',s:.07,vida:.25,vel:new V(0,3,0)});
      if(t<.7||de&&t<1.05)return;if(de)return caePicada(h,p); // el rayo lo confirma quien lo lanzó; si no llega, cae igual
      const au=cajas.find(b=>b.auto&&!b.ido&&b.distanceToPoint(p)<2);if(au){const c=au.getCenter(new V());p.set(c.x,p.y,c.z);} // el metal lo atrae
      const w=rayar(p.clone().setY(p.y+70),ABAJO,71),q=w?w.point.clone():p.clone();enviarLat('cae',q,q,i,{id:x.id});caePicada(h,q); // un techo lo detiene
      const vistos=new Set(),c=q.clone().setY(q.y+.9);golpeBase(c,1.6,55,vistos,false);golpeBase(c,4,25,vistos,false);
      const agua=charcoDe(q);if(agua.size){const moja=p=>p.y-suelo(p).y<1.9&&agua.has(celda(p.x,p.z));for(const b of botsE())if(!vistos.has(b)&&b.obj.position.y<1&&moja(b.obj.position)){vistos.add(b);herirBot(b,25);}for(const r of rivales())if(!vistos.has(r)&&r.g.position.y<2.3&&moja(r.g.position)){vistos.add(r);conR(r,()=>golpear(25,new V(0,1,0)));}}
      const e=entorno.find(e=>e.el==='gasolina'&&!e.usado&&Math.hypot(e.p.x-q.x,e.p.z-q.z)<e.r+1);if(e)reaccionar('fuego',e,h);
    };
    return h;
  }
};
// ===== Ascua: vuela, se pega, late y estalla =====
const geoAscua=(()=>{const g=new THREE.IcosahedronGeometry(1,2);g.comun=true;return g;})();
const matAscua=()=>new THREE.ShaderMaterial({uniforms:{uT,l:{value:0}},vertexShader:VERT3,fragmentShader:RUIDO+'uniform float uT,l;varying vec3 vN,vP,vW;void main(){float n=n3(vP*3.1),g=n3(vP*6.+vec3(0.,uT*1.4,0.)),r=smoothstep(.30,.05,abs(n-.5))*(.5+g),f=abs(dot(normalize(vN),normalize(cameraPosition-vW)));gl_FragColor=vec4(mix(vec3(.07,.03,.02),vec3(1.,.34,.05),r)+vec3(1.,.75,.35)*pow(r,3.)*.9+vec3(1.,.45,.12)*(l*.9+.25*(1.-f)),1.);}'});
const quienManda=a=>a.mia||a.prac; // quien la lanzó decide cuándo estalla; en la práctica, tú
function pasoAscua(a,h,dt){
  const g=a.g,p=a.p,v=a.v;if(a.fin)return;
  if(!a.pega){
    v.y-=9*dt;const G=guiaLat(h);if(G){const q=G.sub(p).normalize().multiplyScalar(v.length()).sub(v);q.y*=.3;v.add(q.clampLength(0,7*dt));} // se curva mientras mantienes
    const l=v.length()*dt,u=_L[7].copy(v).normalize(),w=rayar(p,u.clone(),l+.1);
    if(quienManda(a)){const t=a.prac?[cabeza().setY(cabeza().y-.3)]:objetivos(false),s=new THREE.Line3(p,p.clone().addScaledVector(v,dt)),c=t.find(q=>s.closestPointToPoint(q,true,_L[8]).distanceTo(q)<.7);if(c&&(!w||w.distance>p.distanceTo(c)-.7)){p.copy(_L[8]);return estallaAscua(a);}}
    if(w){p.copy(w.point).addScaledVector(u,-.07);a.pega=.01;a.n.copy(caraDe(w,u.clone()));son('ascua_pega',p);if(quienManda(a))enviarLat('pega',p,a.n,0,{id:a.id});for(let i=0;i<4;i++)fx({tp:11,p,c:'#ffb04a',s:.08,vida:.35,vel:alAzar(2),g:5});}
    else{p.addScaledVector(v,dt);a.rec+=l;if(a.rec>a.max+6||p.y<-4){if(quienManda(a))estallaAscua(a);return;}}
    const r=v.length();g.position.copy(p);g.quaternion.setFromUnitVectors(FRENTE,u);g.rotateZ(a.rec*3);const e=Math.min(.55,r*.022);g.scale.set(.13*(1-e*.45),.13*(1-e*.45),.13*(1+e)); // se estira con su velocidad real
    a.chis=(a.chis||0)-dt;if(a.chis<0){a.chis=.04;fx({tp:11,p,c:'#ffa04a',s:.07,vida:.4,vel:alAzar(.8),g:3});}
  }else{
    a.pega+=dt;const f=Math.min(1,a.pega/4);a.lat-=dt;if(a.lat<0){a.lat=.62-.5*f;a.gol=1;son('ascua_tic',p,.5+.5*f,1+f*.7);}a.gol=Math.max(0,(a.gol||0)-dt*7); // late cada vez más rápido
    g.position.copy(p);g.scale.setScalar(.13*(1+a.gol*.35));g.material.uniforms.l.value=a.gol;
    if(quienManda(a)&&a.pega>.35){const c=a.prac?(cabeza().distanceTo(p)<1.9?1:0):cercano(p,1.9,false);if(c||a.pega>4)return estallaAscua(a);}else if(a.pega>5.2){h.dur=0;return;}
  }
  luz(p,'#ff7a2a',1.6+(a.gol||0)*2,5);
  if(!quienManda(a))return;
  const c=celda(p.x,p.z);if(p.y<.65&&c>=0&&AG[c]>.35){enviarLat('apaga',p,p,0,{id:a.id,v:1});return apagaAscua(a,true);} // el agua la apaga
  for(const b of balas)if(a.mia?b.ajena:!b.ajena){const q=b.obj.position,s=new THREE.Line3(q,_L[9].copy(q).addScaledVector(b.vel,-dt).clone());if(s.closestPointToPoint(p,true,_L[8]).distanceTo(p)<.3){enviarLat('apaga',p,p,0,{id:a.id});return apagaAscua(a,false);}}
}
function estallaAscua(a){
  const p=a.p.clone(),v=new Set(),x={id:a.id,q:[]},ob=[];
  if(a.prac){if(cabeza().distanceTo(p)<2.5)recibirDano(45,cabeza().sub(p).setLength(4));}
  else{for(const b of botsE())if(centroBot(b).distanceTo(p)<2.5)ob.push(b);for(const r of rivales())if(Math.min(r.g.position.distanceTo(p),pechoR(r).distanceTo(p))<2.5)x.q.push(r.id);
    golpeBase(p,2.5,45*REGLA.dano(1),v,false);for(const b of ob)for(let i=1;i<4;i++)luego(i*.6,()=>{if(b.obj.visible)herirBot(b,5);});} // arde tres veces
  const e=entorno.find(e=>e.el==='gasolina'&&!e.usado&&Math.hypot(e.p.x-p.x,e.p.z-p.z)<e.r+1.2&&p.y<3.5);enviarLat('estalla',p,p,0,x);finAscua(a,p,x);if(e&&!a.prac)reaccionar('fuego',e,a.h);
}
function finAscua(a,p,x){
  if(a.fin)return;a.fin=true;a.h.dur=0;const ojo=cabeza(),l=ojo.distanceTo(p),de=a.mia?null:R;
  if(!a.prac){romper(p,1.1);anotaRoto({p:p.toArray(),r:1.1});}marcar('fuego',p,1.7);if(suelo(p).distanceTo(p)<1.2&&p.y<4)pintarSup(suelo(p),'fuego',1.4,.5,a.mia?1:2,false); // llama débil: prende plantas y seca, no quema a nadie
  son('ascua_estalla',p);fogonazo(p,'#ff9a3c',l<2.5?2.5:6,10,.22);
  const g=new THREE.Mesh(geoAscua,matBrasa()),U=g.material.uniforms;g.position.copy(p);scene.add(g);objHab.push({t:.18,paso(t){const k=1-t/.18;U.k.value=k;g.scale.setScalar(.35+2.1*Math.sqrt(k));g.visible=cabeza().distanceTo(p)>3.4;},fin(){scene.remove(g);g.material.dispose();}});g.visible=false;
  for(let i=0;i<12;i++){const d=alAzar(1);if(l<2.6&&d.dot(_L[8].copy(ojo).sub(p))>0)d.negate();fx({tp:i%3?11:6,p:p.clone().addScaledVector(d,.2),c:i%3?'#ffb04a':'#3a2a22',s:i%3?.13:.1,vida:.5+Math.random()*.4,vel:d.multiplyScalar(7),g:9});}
  manos.forEach(m=>pulso(m,Math.max(0,.9-l/14),110));
  if(x.q?.includes(miId)&&!a.mia)for(let i=1;i<4;i++)luego(i*.6,()=>{if(muerto<=0)recibirDano(5,null,null,de&&de.id);}); // arde tres veces: lo cuenta quien lo sufre
}
const matBrasa=()=>new THREE.ShaderMaterial({uniforms:{k:{value:0},uT},...PREM,side:THREE.DoubleSide,vertexShader:VERT3,fragmentShader:RUIDO+'uniform float k,uT;varying vec3 vN,vP,vW;void main(){vec3 v=cameraPosition-vW;float d=length(v),b=1.-abs(dot(normalize(vN),v/d)),n=n3(vP*3.5+uT),a=smoothstep(k*.9,k*.9+.25,n+.18)*(1.-k)*(.05+1.15*b*b)*smoothstep(1.2,2.6,d);gl_FragColor=vec4(mix(vec3(1.,.28,.04),vec3(1.,.85,.5),n*(1.-k))*a*1.3,a*.5);}'});
function apagaAscua(a,vapor){
  if(a.fin)return;a.fin=true;a.h.dur=0;const p=a.p.clone();son('ascua_apaga',p);
  if(!vapor){for(let i=0;i<6;i++)fx({tp:8,p,c:'#5a524c',s:.1,s1:.35,vida:.6,vel:alAzar(.8).add(new V(0,.8,0)),a:.5,add:0});return;}
  const b=suelo(p);let e=0;objHab.push({t:1.3,paso(t,dt){const c=cabeza();if(Math.hypot(c.x-b.x,c.z-b.z)<1.4&&c.y<b.y+3.2&&c.y>b.y)vel.y=Math.max(vel.y,4);if((e-=dt)<0){e=.07;const q=b.clone().add(new V((Math.random()-.5)*2,.1,(Math.random()-.5)*2));if(q.distanceTo(c)>1.5)fx({tp:8,p:q,c:'#e9f1f6',s:.25,s1:.8,vida:.8,vel:new V(0,2.6,0),a:.35,add:0});}}}); // columna de vapor: te levanta
}
function vuelveAscua(a,p,v,de){a.p.copy(p);a.v.copy(v);a.pega=a.gol=0;a.rec=0;a.g.material.uniforms.l.value=0;const ant=a.h;ant.mia=a.mia=!de;ant.de=de||undefined;a.prac=false;ant.i=-1;ant.t=0;for(const m of manos)if(m.guiando===ant)m.guiando=null;son('ascua_lanza',p);}
// ===== Hilo Solar =====
const geoHiloS=(()=>{const g=new THREE.CylinderGeometry(1,1,1,7,14,true);g.translate(0,.5,0);g.comun=true;return g;})();
const matHiloS=()=>new THREE.ShaderMaterial({uniforms:{uT,A:{value:new V()},B:{value:new V()},M:{value:new V()},r:{value:.01},a:{value:0},l:{value:1}},...PREM,side:THREE.DoubleSide,
  vertexShader:'uniform vec3 A,B,M;uniform float r,l;varying vec3 vN,vW;varying float y;void main(){y=position.y*l;vec3 z=normalize(B-A),x=normalize(cross(z,abs(z.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),w=cross(z,x),n=x*position.x+w*position.z;vec3 p=mix(A,B,y)+M*4.*y*(1.-y)+n*r*2.6*(.3+.7*smoothstep(0.,3.,y*distance(A,B)))*(.45+.55*smoothstep(0.,2.,(1.-y)*distance(A,B)));vN=n;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform vec3 A,B;uniform float a,uT;varying vec3 vN,vW;varying float y;void main(){vec3 v=cameraPosition-vW,z=normalize(B-A);float d=length(v);v-=z*dot(v,z);float k=abs(dot(normalize(vN),normalize(v))),n=pow(k,7.),s=(pow(k,2.2)*.55+n*1.3)*a*smoothstep(.3,1.3,d)*(.9+.1*sin(y*70.-uT*40.));gl_FragColor=vec4(mix(vec3(1.,.55,.12),vec3(1.,.96,.82),n)*s,s*.5);}'});
// ===== Picada =====
const geoMarcaP=(()=>{const g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);g.comun=true;return g;})();
const matMarcaP=()=>new THREE.ShaderMaterial({uniforms:{k:{value:0},a:{value:1},uT},...PREM,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float k,a,uT;varying vec2 u;void main(){float r=length(u),g=atan(u.y,u.x),b=smoothstep(.085,.02,abs(r-.9)),c=smoothstep(.08,.02,abs(r-mix(.86,.06,k))),d=step(.35,fract(g*1.9099+uT*.6))*.7+.3,s=(b*d*1.1+c*(.5+.6*k)+(.10+.22*k)*step(r,.9))*a*step(r,1.);gl_FragColor=vec4(mix(vec3(.45,.75,1.),vec3(1.),c*k)*s,max(s*.6,(.30+.25*k)*a*smoothstep(1.,.97,r)));}'});
function marcaPicada(p,vive){const o=new THREE.Mesh(geoMarcaP,matMarcaP()),q={p:p.clone(),cierra:0,fin(){q.ya=true;}};o.scale.setScalar(1.7);scene.add(o);objHab.push({t:6,paso(t){if(q.ya||!vive()){this.t=0;return;}o.position.copy(q.p).setY(q.p.y+.05);o.material.uniforms.k.value=q.cierra;o.material.uniforms.a.value=q.cierra?1:.6;},fin(){scene.remove(o);o.material.dispose();}});return q;}
const geoRayoP=()=>{const P=[],ix=[],tira=(pts,an)=>{for(const g of [0,1.5708]){const b=P.length/4;pts.forEach(([x,y,z],i)=>{const a=an*(1-.55*i/pts.length);P.push(x-Math.cos(g)*a,y,z-Math.sin(g)*a,-1,x+Math.cos(g)*a,y,z+Math.sin(g)*a,1);if(i<pts.length-1)ix.push(b+i*2,b+i*2+1,b+i*2+2,b+i*2+1,b+i*2+3,b+i*2+2);});}};
  const T=[];for(let i=0;i<=15;i++){const k=i/15,j=i&&i<15?1.3*k**.5:0;T.push([(Math.random()-.5)*j*2,k*42,(Math.random()-.5)*j*2]);}tira(T,.24);
  for(const i of [3,5,8]){const a=Math.random()*6.28,R=[T[i]];for(let k=1;k<5;k++)R.push([T[i][0]+Math.cos(a)*k*.9+(Math.random()-.5)*.5,T[i][1]-k*1.1,T[i][2]+Math.sin(a)*k*.9+(Math.random()-.5)*.5]);tira(R,.11);}
  const g=new THREE.BufferGeometry();g.setAttribute('aP',new THREE.Float32BufferAttribute(P,4));g.setAttribute('position',new THREE.Float32BufferAttribute(P.filter((_,i)=>i%4<3),3));g.setIndex(ix);return g;};
const matRayoP=new THREE.ShaderMaterial({uniforms:{a:{value:1}},...PREM,side:THREE.DoubleSide,vertexShader:'attribute vec4 aP;varying float x;varying vec3 w;void main(){x=aP.w;vec4 q=modelMatrix*vec4(aP.xyz,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'uniform float a;varying float x;varying vec3 w;void main(){float k=1.-abs(x),n=pow(k,4.),s=a*smoothstep(1.2,2.8,distance(cameraPosition,w));gl_FragColor=vec4((vec3(.35,.65,1.)*pow(k,1.3)+vec3(1.)*n)*s,n*s*.5);}'});
function caePicada(h,q){
  h.cae=h.t||.01;const g=new THREE.Mesh(geoRayoP(),matRayoP.clone()),ojo=cabeza(),l=ojo.distanceTo(q);g.position.copy(q);g.frustumCulled=false;scene.add(g);objHab.push({t:.26,paso(t){g.material.uniforms.a.value=t>.11?1:t/.11;},fin(){scene.remove(g);g.geometry.dispose();g.material.dispose();}});
  son('picada_cae',q);fogonazo(q.clone().setY(q.y+1.5),'#a8d4ff',l<3?2:7,18,.2);marcar('rayo',q,1.5);if(q.y<1&&charcoDe(q).size)pintarSup(q,'rayo',1.5,.21,0,false); // electrifica el charco a la vista; el daño ya se contó
  for(let i=0;i<10;i++){const d=alAzar(1);d.y=Math.abs(d.y)*.5;if(l<2.6&&d.dot(_L[8].copy(ojo).sub(q))>0)continue;fx({tp:11,p:q.clone().setY(q.y+.15),c:i%2?'#dff0ff':'#6fb8ff',s:.13,vida:.4,vel:d.multiplyScalar(8),g:9});}
  manos.forEach(m=>pulso(m,Math.max(0,.9-l/22),120));
}
function charcoDe(p){const S=new Set(),c=p.y<1?celda(p.x,p.z):-1;if(c<0)return S;const C=[c];for(const d of VEC)C.push(c+d);const L=C.filter(i=>AG[i]>.2);while(L.length&&S.size<320){const i=L.pop();if(S.has(i)||!(AG[i]>.2))continue;S.add(i);for(const d of VEC)L.push(i+d);}return S;}
// ===== Cada paso =====
function pasoLatidos(dt){
  if(!LAT.on)return;LAT.fuera=sandbox?0:(LAT.fuera||0)+dt;if(LAT.fuera>(invitado?4:0))return encenderLatidos(false);if(!sandbox)return; // un invitado puede recibir el estado un poco antes que el Sandbox
  const c=cabeza();if(con&&!invitado){const n=Rs.filter(r=>r.meta).length;if(n>LAT.vistos)enviarLat('estado',c,c,0,{on:1,l:listaNucleos()});LAT.vistos=n;} // alguien entró: le cuento cómo está
  for(const n of [...LAT.nuc]){if(!n.on){if(!n.suelto&&(n.v-=dt)<0){n.on=true;n.pulsos=6;n.bebe=0;}continue;}n.f+=dt;n.espera=Math.max(0,(n.espera||0)-dt);const l=n.p.distanceTo(c),o=n.obj;o.visible=l<34;if(!o.visible)continue;o.position.copy(n.p).y+=Math.sin(n.f*1.8)*.05;o.rotation.y=Math.atan2(c.x-n.p.x,c.z-n.p.z);o.rotation.z=Math.sin(n.f*.7)*.12;o.material.uniforms.n.value=n.pulsos;o.material.uniforms.l.value=Math.max(0,Math.sin(n.f*3.2))**4*.5;
    if(l>2||muerto>0||n.espera)continue;for(const m of manos){if(!m.pad||m.habOn||posMano(m).distanceTo(o.position)>.27)continue;const ag=boton(m,1);if(!m.nuc||ag&&!m.agN&&!m.arma){tomarNucleo(m,n);break;}}} // la muñeca vacía lo toma al tocarlo; para cambiarlo, agarre
  if(muerto>0)manos.forEach((m,i)=>{if(m.nuc){if(!i||!manos[0].nucCaido)soltarNucleo(m.nuc,c.clone());manos[0].nucCaido=true;ponerNucleo(m,null);}});else manos[0].nucCaido=false;
  const quieto=enSuelo>0||manos.some(m=>m.ancla||m.red||m.ing);if(quieto){LAT.sec=0;LAT.cima=null;}else LAT.cima=Math.max(LAT.cima??c.y,c.y);
  let aire=LAT.cima!==null&&LAT.cima-c.y>12;if(aire)LAT.cima=c.y;if(rachaT!==LAT.racha){LAT.racha=rachaT;aire=true;}
  for(const m of manos){m.agN=boton(m,1);const n=m.nuc;if(!n)continue;const h=m.habOn?.k==='latido'?m.habOn:null,U=m.nucM.material.uniforms;
    if(h?.f===1&&h.vivo&&hechizos.includes(h.vivo)&&h.vivo.i>=0){m.guiando=h.vivo;if(h.vivo.mira)m.apunte=puntoMirada(34);}
    // beber: 1,5 s en la fuente de su elemento, dos veces por núcleo
    if(n.pulsos<6&&n.bebe<2){const p=posMano(m);if(n.base==='aire'?aire:arde(p)){n.ab+=n.base==='aire'?1.5:dt;if(Math.floor(n.ab*4)!==Math.floor((n.ab-dt)*4))pulso(m,.25,25);}else n.ab=Math.max(0,n.ab-dt*2);if(n.ab>=1.5){n.ab=0;n.bebe++;n.pulsos=Math.min(6,n.pulsos+3);son('nuc_bebe');pulso(m,.8,110);avisar(BASE[n.base].n+': +3 pulsos'+(n.bebe>1?'. Ya no puede beber más':''));}}else n.ab=0;
    // late más rápido al cargar, y se inclina con la muñeca
    n.fa=(n.fa||0)+dt*(h&&!h.f?h.union?17:10:2.4);n.la=Math.max(0,(n.la||0)-dt*3);U.l.value=Math.max(n.la,Math.max(0,Math.sin(n.fa))**3*(h&&!h.f?1:.25));U.n.value=n.pulsos;U.b.value=n.ab/1.5;
    const v=_L[8].copy(m.vel).sub(vel).applyQuaternion(_rC.copy(m.bola.quaternion).invert()),o=m.nucM;o.rotation.set(-Math.PI/2+.55+n.ix.paso(Math.max(-.4,Math.min(.4,v.z*.09)),dt),0,n.iz.paso(Math.max(-.4,Math.min(.4,-v.x*.09)),dt));
  }
}
function arde(p){const i=celda(p.x,p.z);if(p.y<1.5&&i>=0&&CA[i]>.33)return true;if(fuegos.some(f=>f.p.distanceTo(p)<1.3))return true;if(zonas.some(z=>z.el==='fuego'&&enZona(z,p,1.8)))return true;return ingenios.some(q=>q.t==='fragua'&&q.br&&q.br.distanceTo(p)<.8);}
// ===== Pestaña del Sandbox. Va aquí porque el panel es de Mecánicas =====
TABS.push(['Latidos',()=>[{k:'lat_on',n:'Poderes nuevos: '+(LAT.on?'sí':'no'),c:'#ffe27a',d:'Un núcleo en cada muñeca. Mantén A o X y haz el gesto.',off:!mando0()},
  ...[['aire,fuego','Aire y Fuego','Aire a la izquierda, Fuego a la derecha. Juntos: Hilo Solar.'],['fuego,aire','Fuego y Aire','Fuego a la izquierda, Aire a la derecha. Juntos: Hilo Solar.'],['fuego,fuego','Fuego y Fuego','Juntos: Picada.'],['aire,aire','Aire y Aire','Su unión llega con el grupo 2.'],['','Sin núcleos','Las dos manos usan la Égida.']].map(([t,n,d])=>({k:'lat_par',t,n,c:t.startsWith('fuego')?BASE.fuego.c:BASE.aire.c,d,off:!LAT.on&&!mando0()})),
  {k:'lat_inf',n:'Pulsos sin límite: '+(LAT.inf?'sí':'no'),c:'#ffd27a',d:'Para practicar los gestos.'},{k:'lat_llama',n:'Llamas aquí',c:BASE.fuego.c,d:'Acerca la mano 1,5 segundos para recuperar 3 pulsos.'},{k:'lat_rival',n:'Ascua contra mí',c:'#ff5264',d:'Devuélvela con Contraviento, dispárale o aléjate.'}]]);
{const antes=elegir18;elegir18=function(m,c){
  if(!c.k.startsWith('lat_'))return antes(m,c);const avisa=()=>{if(con&&!invitado)enviarLat('estado',cabeza(),cabeza(),0,{on:LAT.on?1:0,l:listaNucleos()});};
  if(c.k==='lat_on'){encenderLatidos(!LAT.on);avisa();montar('objetos');return true;}if(c.k==='lat_inf'){LAT.inf=!LAT.inf;montar('objetos');return true;}
  if(c.k==='lat_par'){if(!LAT.on){encenderLatidos(true);avisa();}const l=c.t.split(',');manos.forEach(o=>{const b=l[o.lado==='left'?0:1];ponerNucleo(o,BASE[b]?{base:b,pulsos:6,bebe:0}:null);});for(const k in PODER)recarga['l_'+k]=0;avisar(c.n);return 'cierra';}
  if(c.k==='lat_llama'){pintarSup(suelo(delante(2.2)),'fuego',1.3,1,0);return 'cierra';}
  luego(.8,()=>{const c=cabeza(),o=delante(13);o.y=c.y+.6;const d=tiroA(o,c.setY(c.y-.3),15).multiplyScalar(15);PONER.ascua(o,d,-1,{id:'p'+(++LAT.n),a:1,pr:1},nadie);});return 'cierra';};}
