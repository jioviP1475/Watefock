// ===================================================================
//  PARTIDAS · tres modos. El anfitrión (o tú, si juegas solo) lleva la cuenta y la reparte
// ===================================================================
const COLEQ=['#3a9bff','#ff8a1f'],NOMEQ=['Azul','Naranja'],COLJ=['#ff5264','#3ddc84','#ffd23d','#b07bff','#39d5ff','#ff8a1f'],COLNOM=['Rojo','Verde','Amarillo','Morado','Celeste','Naranja'];
const NOMB=['Vega','Lince','Onda','Flama','Trueno','Nube'];
const nombreDe=id=>id==null?'':id===miId?'Tú':id>=100?NOMB[id-100]:COLNOM[id%6];
const MODOS={
  equipos:{n:'Batalla por equipos',c:'#3a9bff',l:'Azules contra naranjas',reg:['Empiezas solo con tu escudo: botón A o X','Recoge armas, poderes y habilidades por el mapa','Si caes, vuelves en 3 segundos'],metas:[10,20,30],u:'eliminaciones'},
  zonas:{n:'Captura de zonas',c:'#7dffaa',l:'Conquista A, B y C',reg:['Quédate en una zona para conquistarla: suma puntos sola','Empiezas solo con tu escudo: botón A o X','Recoge armas, poderes y habilidades por el mapa'],metas:[80,120,200],u:'puntos'},
  todos:{n:'Todos contra todos',c:'#ff5264',l:'Cada quien por su cuenta',reg:['Todos son tus enemigos: cada eliminación suma 1','Empiezas solo con tu escudo: botón A o X','Recoge armas, poderes y habilidades por el mapa'],metas:[8,12,20],u:'eliminaciones'}
};
const DIF=[{n:'fácil',d:8,p:.075,v:3.6,c:1.45},{n:'normal',d:12,p:.045,v:4.4,c:1},{n:'difícil',d:17,p:.022,v:5.2,c:.72}];
conf.par=Object.assign({dur:1,meta:1,bots:true,dif:1},conf.par||{});
const DURS=[3,5,8];
const partida={on:false,modo:null,fase:'',t:0,meta:0,pts:[0,0],j:new Map(),z:[],env:0,seg:-1,cap:0};
const puedeDanar=()=>!partida.on||partida.fase==='juego';
let muerto=0,golpePor=null,golpeT=-99;
const eqDe=id=>partida.j.get(id)?.eq??id;
// ---- Zonas A, B y C ----
const SITIOZ=[[-30,0],[0,-8],[30,0]];
const matZonaC=()=>new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color('#ffffff')},p:{value:0},c2:{value:new THREE.Color('#ffffff')},m:{value:0}},...PREM,side:THREE.DoubleSide,vertexShader:'varying vec2 u;varying vec3 vW;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT,p,m;uniform vec3 c,c2;varying vec2 u;varying vec3 vW;void main(){float a;vec3 k=c;if(m<.5){vec2 q=u*2.-1.;float r=length(q),g=atan(q.x,q.y)/6.2832+.5,l=step(g,p);k=mix(c,c2,l*step(.80,r));a=smoothstep(.985,.96,r)*(smoothstep(.93,.965,r)*.9+step(.82,r)*step(r,.915)*(.18+.75*l)+.10+.10*step(.94,fract(r*4.-uT*.35)));if(r>1.)discard;}
    else{float d=distance(cameraPosition,vW);a=pow(1.-u.y,2.2)*(.34+.1*sin(uT*2.+u.x*60.))*smoothstep(.5,2.4,d);}gl_FragColor=vec4(k*a,a*.35);}`});
function crearZonaC(i){
  const [x,z]=SITIOZ[i],g=new THREE.Group(),m1=matZonaC(),m2=matZonaC(),R0=5;m2.uniforms.m.value=1;const a=new THREE.Mesh(new THREE.CircleGeometry(R0,56),m1),b=new THREE.Mesh(new THREE.CylinderGeometry(R0,R0,2.4,48,1,true),m2);a.rotation.x=-Math.PI/2;a.position.y=.16;b.position.y=1.3;a.renderOrder=b.renderOrder=2;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texturaTexto('ABC'[i],'#ffffff'),depthTest:false,depthWrite:false,fog:false}));s.scale.set(9,1.7,1);s.position.y=6.5;s.renderOrder=8;g.add(a,b,s);g.position.set(x,0,z);g.visible=false;scene.add(g);
  return {g,m1,m2,s,x,z,r:R0,due:-1,p:0};
}
let zonasC=null;
function verZonasC(){
  const on=partida.on&&partida.modo==='zonas';if(on&&!zonasC)zonasC=[0,1,2].map(crearZonaC);if(!zonasC)return;
  for(const z of zonasC){z.g.visible=on;if(!on)continue;const c=z.due<0?'#e6ecff':COLEQ[z.due];z.m1.uniforms.c.value.set(c);z.m2.uniforms.c.value.set(c);z.m1.uniforms.c2.value.set(z.p<0?COLEQ[0]:COLEQ[1]);z.m1.uniforms.p.value=Math.abs(z.p);z.s.material.color.set(c);const d=Math.hypot(cabeza().x-z.x,cabeza().z-z.z);z.s.scale.set(5+d*.16,(5+d*.16)*.1875,1);z.s.material.opacity=d<7?.25:.95;}
}
// ---- Salidas ----
const SALIDAS=[];for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const [a,b] of [[0,0],[15,0],[0,15]]){const x=i*30+a,z=j*30+b;if(Math.abs(z-60)>4&&!cajas.some(c=>!c.fijo&&c.distanceToPoint(new V(x,1,z))<1.4))SALIDAS.push(new V(x,0,z));}
function vivosDe(f){const l=[];if(muerto<=0&&f(yo.eq,miId))l.push(cabeza());for(const r of Rs)if(r.meta&&!r.meta.mu&&f(r.eq,r.id))l.push(r.g.position);for(const b of bots)if(b.obj.visible&&f(b.eq,b.id))l.push(b.obj.position);return l;}
function salidaDe(eq,id,inicio){
  if(partida.modo!=='todos'){const s=eq===0?1:-1,n=[...partida.j.values()].filter(q=>q.eq===eq).findIndex(q=>q.id===id);if(inicio)return new V((n-1)*3,0,s*(45+(n%2)*2));}
  const en=vivosDe(e=>e!==eq),c=SALIDAS.map(p=>{let d=48;for(const q of en)d=Math.min(d,Math.hypot(q.x-p.x,q.z-p.z));if(partida.modo!=='todos')d-=Math.abs(p.z-(eq===0?45:-45))*.7;return [p,d+Math.random()*7];}).sort((a,b)=>b[1]-a[1]);return c[0][0].clone();
}
function aparecer(p){rig.rotation.y+=Math.atan2(p.x,p.z)-giroCuerpo();const c=cabeza();rig.position.x+=p.x-c.x;rig.position.z+=p.z-c.z;rig.position.y=p.y+.05;vel.set(0,0,0);manos.forEach(m=>{m.ancla=m.red=m.rel=m.relRed=null;m.previa.copy(posMano(m));});camAntes.copy(camera.position);}
function equiparViejo(){for(const m of manos)if(!m.guante)darArma(m,'guante');if(!armas.some(a=>a.funda===1)){let a=armas.find(a=>a.tipo==='pistola'&&!a.dueno&&!a.funda&&!a.puesto&&!a.quieto)||null;if(!a){a=crearArma('pistola',0,-20,0);a.extra=true;armas.push(a);}a.quieto=false;a.funda=1;}}
// ---- Empezar ----
function prepararPartida(modo){
  if(invitado&&con)return;const C=conf.par,hum=[miId,...Rs.map(r=>r.id)],eqs=modo!=='todos';let n=C.bots||hum.length<2?Math.max(0,6-hum.length):0;if(!C.bots&&hum.length===1)n=eqs?5:4;if(!C.bots&&eqs&&hum.length>1&&hum.length%2)n=1;
  const l=[];hum.forEach((id,i)=>l.push([id,eqs?i%2:id]));for(let i=0;i<n;i++){const a=l.filter(q=>q[1]===0).length,b=l.filter(q=>q[1]===1).length;l.push([100+i,eqs?(a<=b?0:1):100+i]);}
  const d={t:'pi',sem:1+Math.floor(Math.random()*99999),modo,dur:DURS[C.dur]*60,meta:MODOS[modo].metas[C.meta],dif:C.dif,j:l};enviar(d);iniciarPartida(d);
}
function iniciarPartida(d){
  if(tuto.on){tuto.on=false;}sandbox=false;partida.sem=d.sem||7;modoBots.quietos=modoBots.manso=false;mundo.auto=true;conRunas=true;partida.on=true;partida.modo=d.modo;partida.dur=d.dur;partida.t=d.t||0;partida.meta=d.meta;partida.dif=d.dif;partida.pts=[0,0];partida.fase='explica';partida.t=9;partida.seg=-1;partida.cap=16;partida.gana=null;
  partida.j=new Map(d.j.map(([id,eq])=>[id,{id,eq,b:0,m:0}]));yo.eq=eqDe(miId);Rs.forEach(r=>r.eq=eqDe(r.id));botsOn=true;muerto=0;golpePor=null;
  if(zonasC)zonasC.forEach(z=>{z.due=-1;z.p=0;});
  bots.forEach((b,i)=>{b.eq=eqDe(b.id);b.enJuego=partida.j.has(b.id);});ronda();bots.forEach(b=>{b.obj.visible=b.barra.visible=b.enJuego;if(b.enJuego)b.obj.position.copy(salidaDe(b.eq,b.id,true));});
  porCentrar=false;aparecer(salidaDe(yo.eq,miId,true));verZonasC();abrirPanel('explica');marcador();
}
function sumarTarde(id){ // alguien entra con la partida empezada: va al equipo con menos gente, en lugar de un bot si hace falta
  let eq=id;if(partida.modo!=='todos'){const n=e=>[...partida.j.values()].filter(q=>q.eq===e&&q.id<100).length;eq=n(0)<=n(1)?0:1;}
  const b=[...partida.j.values()].reverse().find(q=>q.id>=100&&(partida.modo==='todos'||q.eq===eq));if(b){partida.j.delete(b.id);const o=bots[b.id-100];o.enJuego=false;o.obj.visible=o.barra.visible=o.marca.visible=false;}
  partida.j.set(id,{id,eq,b:0,m:0});const r=porId(id);if(r)r.eq=eq;const q=partida.t,f=partida.fase;clientes.get(id)?.send({t:'pi',de:0,modo:partida.modo,dur:partida.dur,meta:partida.meta,dif:partida.dif,sem:partida.sem,j:[...partida.j.values()].map(q=>[q.id,q.eq])});partida.env=0;
}
function cancelarPartida(){cuentaS.t=0;cuentaS.s.visible=false;partida.on=false;partida.fase='';muerto=0;yo.eq=miId;Rs.forEach(r=>r.eq=r.id);bots.forEach(b=>{b.eq=99;b.enJuego=false;b.marca.visible=false;b.obj.visible=b.barra.visible=false;});verZonasC();}
// ---- Marcador compartido ----
function mandarPartida(){enviar({t:'pt',f:partida.fase,q:+partida.t.toFixed(1),p:partida.pts.map(v=>+v.toFixed(1)),j:[...partida.j.values()].map(q=>[q.id,q.eq,q.b,q.m]),z:partida.modo==='zonas'?zonasC.map(z=>[z.due,+z.p.toFixed(2)]):undefined});}
function leerPartida(d){
  if(d.f==='cierra'){if(partida.on){cancelarPartida();ronda();if(panel.g.visible){pausado=false;panel.g.visible=false;}cartel.visible=true;avisar('El anfitrión elige el siguiente modo');}return;}
  if(!partida.on)return;if(d.f==='juego'&&partida.fase==='explica')arrancar();partida.t=d.q;partida.pts=d.p;const v=new Set();
  for(const [id,eq,b,m] of d.j){v.add(id);const q=partida.j.get(id)||{id};Object.assign(q,{eq,b,m});partida.j.set(id,q);const r=porId(id);if(r)r.eq=eq;if(id>=100){bots[id-100].eq=eq;bots[id-100].enJuego=true;}}
  for(const id of [...partida.j.keys()])if(!v.has(id)){partida.j.delete(id);if(id>=100){const o=bots[id-100];o.enJuego=false;o.obj.visible=o.barra.visible=o.marca.visible=false;}}
  if(d.z&&zonasC)d.z.forEach(([due,p],i)=>{const z=zonasC[i];if(z.due!==due)cambioZona(i,due);z.p=p;});marcador();
}
function arrancar(){partida.fase='juego';partida.t=partida.dur;if(panel.modo==='explica'&&panel.g.visible){panel.g.visible=false;cartel.visible=true;pausado=false;}aparecer(salidaDe(yo.eq,miId,true));vida=250;invul=1.5;son('inicio');cuentaGrande('¡YA!',MODOS[partida.modo].c,.9);manos.forEach(m=>pulso(m,1,200));tension(.6);marcador();}
function cambioZona(i,due){const z=zonasC[i],antes=z.due;z.due=due;const p=new V(z.x,1,z.z);if(due>=0){onda(p,COLEQ[due],6);son(due===yo.eq?'captura':'pierde');avisar(due===yo.eq?'¡Zona '+'ABC'[i]+' conquistada!':'El rival tomó la zona '+'ABC'[i]);}else if(antes===yo.eq){avisar('Pierdes la zona '+'ABC'[i]);son('error');}}
const mando0=()=>!con||!invitado;
function cayoAlguien(id,por){
  const j=partida.j.get(id);if(partida.on&&partida.fase!=='juego')return;
  if(por===miId&&id!==miId){bajas++;avisar('¡Eliminaste a '+nombreDe(id)+'!');son('punto');cargarUlti(10);const p=porId(id)?.g.position||bots[id-100]?.obj.position;if(p)flotar(p.clone().add(new V(0,1,0)),'+1','#ffe27a',.7,1.4);}
  else if(partida.on&&id!==miId&&por!=null)avisar(nombreDe(por)+' eliminó a '+nombreDe(id));
  if(!partida.on||!mando0()||!j)return;j.m++;const k=partida.j.get(por);if(k&&k.eq!==j.eq){k.b++;if(partida.modo==='equipos')partida.pts[k.eq]++;}
  partida.env=0;marcador();
}
function morir(){
  const por=relojJuego-golpeT<9?golpePor:null,p=cabeza();muertes++;enviar({t:'k',por});estallido('mistico',p.clone().setY(p.y-.5),1.8);son('eliminado');
  if(!partida.on){vida=250;invul=3;reaparecer();avisar(por!=null?'Te eliminó '+nombreDe(por):'Caíste');return;}
  muerto=3;partida.por=por;cayoAlguien(miId,por);manos.forEach(m=>{if(m.habOn){const h=m.habOn;m.habOn=null;h.sello?.fin();h.obj&&scene.remove(h.obj);h.vis?.forEach(o=>scene.remove(o));h.marca?.fin();h.linea&&scene.remove(h.linea);h.haz?.quitar();}vaciarMano(m);m.jala=null;m.guiando=null;quitarOrbe(m);});egida.on=false;egida.malla.visible=false;hab.haz=null;capa.t=tabla.t=0;rueda.m=null;rueda.g.visible=false;perderTodo(p);marcador();
}
function reaparecer(){muerto=0;vida=250;mana=100;invul=2.5;lentoT=0;hab.curaT=0;aparecer(partida.on?salidaDe(yo.eq,miId):SALIDAS[Math.floor(Math.random()*SALIDAS.length)]);son('inicio',null,.6);marcador();}
// ---- Números grandes delante de ti ----
const cuentaS=(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texturaTexto('3','#ffffff'),transparent:true,depthTest:false,depthWrite:false,fog:false}));s.position.set(0,.05,-1.7);s.renderOrder=22;s.visible=false;camera.add(s);return {s,t:0,d:1};})();
function cuentaGrande(t,c='#ffffff',d=.9){cuentaS.s.material.map=texturaTexto(t,c);cuentaS.t=cuentaS.d=d;}
function pasoCuenta(dt){const q=cuentaS;if(q.t<=0){q.s.visible=false;return;}q.t-=dt;const k=q.t/q.d;q.s.visible=true;q.s.material.opacity=Math.min(1,k*3);const e=(1.5+.7*k)*1.2;q.s.scale.set(e,e*.1875,1);}
// ---- Paso ----
function pasoPartida(dt){
  pasoCuenta(dt);verZonasC();
  if(muerto>0){const a=Math.ceil(muerto);muerto-=dt;invul=.5;vel.multiplyScalar(1-Math.min(1,dt*6));if(Math.ceil(muerto)!==a&&muerto>0)son('cuenta');if(cuentaS.t<=0||Math.ceil(muerto)!==a)cuentaGrande('Vuelves en '+Math.max(1,Math.ceil(muerto)),'#ffffff',1.05);if(muerto<=0)reaparecer();}
  if(!partida.on)return;const P=partida,m=mando0();
  if(P.fase==='explica'){P.t-=dt;const n=Math.ceil(P.t);if(n!==P.seg){P.seg=n;if(n<=3&&n>0){son('cuenta',null,1,n===1?1.12:1);cuentaGrande(String(n),MODOS[P.modo].c,.95);if(panel.modo==='explica')panel.g.visible=false,cartel.visible=true;}else if(panel.modo==='explica'&&panel.g.visible)pintarPanel();}if(P.t<=0){if(m){arrancar();P.env=0;}else P.t=.01;}}
  else if(P.fase==='juego'){
    P.t=Math.max(0,P.t-dt);const n=Math.ceil(P.t);if(n!==P.seg){P.seg=n;marcador();if(n<=10&&n>0)son('cuenta',null,.8);if(n===60)avisar('¡Queda un minuto!');}
    if(m){
      if(P.modo==='zonas')zonasC.forEach((z,i)=>{const k=e=>vivosDe(q=>q===e).filter(p=>p.y<5&&Math.hypot(p.x-z.x,p.z-z.z)<z.r).length,a=k(0),b=k(1),d=Math.max(-2,Math.min(2,b-a));z.disp=a>0&&b>0;
        if(d)z.p=Math.max(-1,Math.min(1,z.p+d*.2*dt));else if(!a&&!b){const o=z.due<0?0:z.due?1:-1;z.p+=(o-z.p)*Math.min(1,dt*.25);}
        const due=z.due<0?(z.p>=1?1:z.p<=-1?0:-1):z.due===0&&z.p>0||z.due===1&&z.p<0?-1:z.due;if(due!==z.due){cambioZona(i,due);P.env=0;}if(z.due>=0)P.pts[z.due]+=dt*.5;});
      P.cap-=dt;if(P.cap<0){P.cap=34;soltarCapsula();}
      const T=P.modo==='todos'?Math.max(0,...[...P.j.values()].map(q=>q.b)):Math.max(...P.pts);
      if(T>=P.meta||P.t<=0){const d={t:'pf'};mandarPartida();enviar(d);terminarPartida(d);}
    }
  }else if(P.fase==='fin'){P.t-=dt;}
  if(m&&(P.env-=dt)<0){P.env=1;mandarPartida();}
}
function tabla0(){return [...partida.j.values()].sort((a,b)=>b.b-a.b||a.m-b.m);}
function terminarPartida(){
  const P=partida;if(P.fase==='fin')return;P.fase='fin';P.t=20;let g;if(P.modo==='todos'){const l=tabla0(),e=l.filter(q=>q.b===l[0].b&&q.m===l[0].m);g=e.length>1?null:l[0].eq;P.gana=g==null?'Empate':l[0].id===miId?'¡Ganaste!':'Gana '+nombreDe(l[0].id);}else{const [a,b]=P.pts.map(v=>Math.floor(v));g=a===b?null:a>b?0:1;P.gana=g==null?'Empate':'Gana el equipo '+NOMEQ[g].toLowerCase();}
  P.eqG=g;const yoG=g!=null&&g===yo.eq;if(muerto>0)reaparecer();son(g==null?'logro':yoG?'victoria':'derrota');if(yoG)for(let k=0;k<5;k++)luego(k*.35,()=>{const p=cabeza().add(new V((Math.random()-.5)*8,2+Math.random()*2,-5).applyAxisAngle(ARRIBA,giroCuerpo()));confeti(p,26);});
  bots.forEach(b=>{b.congelado=0;b.desarme=0;});abrirPanel('fin');marcador();
}
function confeti(p,n=20){for(let i=0;i<n&&parts.length<cal.fx*presup;i++)parts.push({p:p.clone(),c:cf(COLJ[i%6]),s:.07,vel:alAzar(4+Math.random()*3).add(new V(0,2.5,0)),vida:1.2+Math.random(),g:4,dr:1.6,f:0,rot:Math.random()*6});fogonazo(p,COLJ[n%6],3,8,.2);}
// ---- Lo que se ve en el marcador de la cabeza ----
const reloj2=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function hudPartida(g){
  if(!partida.on)return false;const P=partida;g.textAlign='left';
  if(P.modo==='todos'){const l=tabla0(),i=l.findIndex(q=>q.id===miId),q=l[i]||{b:0};g.fillStyle=COLJ[miId%6];escribir(g,q.b+' de '+P.meta,172,46,150,38);g.fillStyle='#ffffff';escribir(g,(i+1)+'.º de '+l.length,322,46,90,26);}
  else{[0,1].forEach(e=>{g.fillStyle=COLEQ[e];redondo(g,166+e*118,24,108,44,8);g.fill();g.fillStyle='#0a0f28';g.textAlign='center';escribir(g,String(Math.floor(P.pts[e])),220+e*118,48,96,36);if(e===yo.eq){g.strokeStyle='#ffffff';g.lineWidth=4;redondo(g,166+e*118,24,108,44,8);g.stroke();}});g.textAlign='left';}
  g.fillStyle=P.t<30&&P.fase==='juego'?'#ff8a8a':'#ffffff';g.textAlign='right';escribir(g,reloj2(Math.ceil(P.t)),492,48,78,30);g.textAlign='left';
  if(P.modo==='zonas'&&zonasC)zonasC.forEach((z,i)=>{const x=172+i*62;g.fillStyle=z.due<0?'#56628f':COLEQ[z.due];redondo(g,x,75,52,32,7);g.fill();g.fillStyle='#ffffff';g.textAlign='center';escribir(g,'ABC'[i],x+26,90,40,23);g.fillStyle='#ffffff';g.fillRect(x+4,101,44*Math.abs(z.p),3);});
  else{g.fillStyle='#b9c6ee';escribir(g,P.modo==='todos'?'Todos contra todos':'Meta: '+P.meta,172,90,220,22);}
  g.fillStyle='#b9c6ee';g.textAlign='left';const q=P.j.get(miId);if(q)escribir(g,'Bajas '+q.b+'  Caídas '+q.m,172,125,222,22);
  return true;
}
// ---- Enemigos y compañeros controlados por el juego ----
bots.forEach((b,i)=>{b.id=100+i;b.eq=99;b.enJuego=false;b.marca=crearMarca();b.ph=i*1.7;});
const senuelos=[];const modoBots={n:6,quietos:false};
function revivir(b){
  const i=bots.indexOf(b),P=partida.on,on=P?!!b.enJuego:sandbox&&botsOn&&i<modoBots.n;b.obj.position.copy(P&&partida.fase==='juego'?salidaDe(b.eq,b.id):b.casa);b.vida=100;b.vel.set(0,0,0);b.lento=0;b.t=0;b.obj.visible=b.barra.visible=on;b.congelado=0;b.escudo=b.arma==='fuego'?45:0;b.burbuja.visible=b.escudo>0;b.empuje?.set(0,0,0);b.obj.rotation.x=0;b.tela.poner(100);b.tela.antes=1;b.tela.apagar();b.obj2=null;b.rt=0;b.goma=0;b.desarme=on&&P?4+Math.random()*5:0;b.armaV.visible=!(b.desarme>0);if(b.marca)b.marca.visible=false;
  if(on&&P&&partida.fase==='juego'){fogonazo(centroBot(b),COLEQ[b.eq]||'#ffffff',4,8);sello('mistico',b.obj.position.clone().setY(b.obj.position.y+.12),ARRIBA,1.2,.7,COLEQ[b.eq]||'#ffffff');}
}
function herirBot(b,d,por=miId){
  if(!b.obj.visible||!puedeDanar())return;const mio=por===miId;if(mio&&b.eq===yo.eq)return;if(mio){d=sorpresa(d);cargarUlti(d*.3);tension(.1);}
  const c=centroBot(b);
  if(!mando0()){if(mio){enviar({t:'bh',para:0,i:b.id-100,d});b.golpeV.value=1;if(b.escudo>0)son('escudo',c);else{historieta(c.clone().add(new V(0,.4,0)));flotar(b.obj.position.clone().add(new V((Math.random()-.5)*.6,2.3,0)),String(d),'#ffd23d',.45,.9);golpeFx(c,'#ffb84a');chispas(c,'#ffd23d',5,6,.12);son('golpe',c);}}return;}
  if(b.escudo>0){b.escudo-=d;const n=cabeza().sub(c).normalize();golpeEscudo(b.burbuja.material,n);son('escudo',c);if(b.escudo<=0){b.burbuja.visible=false;b.reEsc=11;estallido('mistico',c,1.6);son('escudo_roto',c);b.congelado=Math.max(b.congelado,1);flotar(c.clone().add(new V(0,1.4,0)),'¡Escudo roto!','#c08bff',.5,1);}return;}
  historieta(c.clone().add(new V(0,.4,0)));b.golpeV.value=1;b.vida-=d;b.tela.poner(Math.max(0,b.vida));if(mio)flotar(b.obj.position.clone().add(new V((Math.random()-.5)*.6,2.3,0)),String(d),'#ffd23d',.45,.9);
  golpeFx(c,'#ffb84a');chispas(c,'#ffd23d',5,6,.12);son('golpe',c);
  if(b.vida<=0){caeBot(b);if(partida.on)cayoAlguien(b.id,por);else if(mio){bajas++;cargarUlti(8);}}
  marcador();
}
function caeBot(b){if(Math.random()<.6)soltarBalas(centroBot(b));b.obj.visible=b.barra.visible=b.marca.visible=false;b.t=partida.on?3.5:8;const q=centroBot(b);estallido(b.arma==='fuego'?'mistico':'rayo',q,2.4);son('eliminado',q);for(let i=0;i<5;i++)escombro(q.clone().add(alAzar(.4)),'#4a5468',alAzar(5).add(new V(0,5,0)));}
function golpeInvitado(d){const b=bots[d.i];if(!b||!partida.on&&!sandbox)return;if(d.c)b.congelado=Math.max(b.congelado,d.c);if(d.y)b.vel.y=d.y;if(d.em)(b.empuje=b.empuje||new V()).fromArray(d.em);if(d.p){b.obj.position.fromArray(d.p);b.vel.set(0,0,0);}if(d.d)herirBot(b,d.d,R.id);}
// A quién ataca: la persona, compañero o señuelo enemigo más cercano que pueda ver
function elegirObjetivo(b){
  const o=b.obj.position,l=[];for(const s of senuelos)if(s.eq!==b.eq)l.push({p:s.p,q:()=>s.p,k:.4,s});
  if(yo.eq!==b.eq&&muerto<=0&&capa.t<=0)l.push(hab.eco&&o.distanceTo(hab.eco.p)<26?{p:hab.eco.p,q:()=>hab.eco?.p||cabeza(),k:.6}:{p:cabeza(),q:cabeza,yo:1,k:1});
  for(const r of Rs)if(r.eq!==b.eq&&r.meta&&!r.meta.mu&&!r.meta.iv)l.push({p:r.g.position,q:()=>r.g.position.clone(),r,k:1});
  if(partida.on)for(const z of bots)if(z!==b&&z.obj.visible&&z.eq!==b.eq)l.push({p:z.obj.position,q:()=>centroBot(z),b:z,k:1.1});
  let m=null,mj=1e9;for(const q of l){const d=q.p.distanceTo(o)*q.k*(b.obj2&&(q.yo&&b.obj2.yo||q.r&&q.r===b.obj2.r||q.b&&q.b===b.obj2.b)?.8:1);if(d<mj){mj=d;m=q;}}return m;
}
function danoDe(b,q,d,dir,k){if(q.yo)recibirDano(d,k||null,dir,b.id);else if(q.r)enviar({t:'g',para:q.r.id,d,k:F3((k||dir.clone().multiplyScalar(1.5)).toArray()),por:b.id});else if(q.b)herirBot(q.b,d,b.id);else if(q.s)q.s.golpe();}
// Camino por las calles: la ciudad es una cuadrícula de 30 m
const rejilla=v=>Math.max(-90,Math.min(90,Math.round(v/30)*30));
function rumboCalle(p,m){
  const tx=rejilla(m.x),tz=rejilla(m.z),xs=rejilla(p.x),zs=rejilla(p.z);if(Math.hypot(m.x-p.x,m.z-p.z)<7)return m;
  const ex=Math.abs(p.x-xs)<4.6,ez=Math.abs(p.z-zs)<4.6;if(Math.hypot(p.x-tx,p.z-tz)<5)return m;
  if(ex&&Math.abs(p.z-tz)>3.5)return new V(xs,0,tz);if(ez&&Math.abs(p.x-tx)>3.5)return new V(tx,0,zs);if(ex||ez)return new V(tx,0,tz);
  return Math.abs(p.x-xs)<Math.abs(p.z-zs)?new V(xs,0,p.z):new V(p.x,0,zs);
}
function metaBot(b,q){ // en Control de zonas primero manda la zona
  if(partida.on&&partida.modo==='zonas'){if(b.zi==null||(b.zt=(b.zt||0)-1)<0){b.zt=14+Math.random()*10;const l=zonasC.map((z,i)=>[i,Math.hypot(z.x-b.obj.position.x,z.z-b.obj.position.z)+(z.due===b.eq?45:0)+Math.random()*30]);b.zi=l.sort((a,c)=>a[1]-c[1])[0][0];}const z=zonasC[b.zi];b.enZ=Math.hypot(z.x-b.obj.position.x,z.z-b.obj.position.z)<z.r*.7;if(b.enZ&&z.due===b.eq&&Math.abs(z.p)>.95&&Math.random()<.02)b.zi=null;return new V(z.x+Math.sin(b.ph+relojJuego*.5)*2.6,0,z.z+Math.cos(b.ph*2+relojJuego*.4)*2.6);}
  return q?q.p:null;
}
function practica(dt){
  if(!sandbox&&!partida.on)return;
  if(!mando0()){vuelvenSandbox(dt);return botsRemotos(dt);}
  const t=performance.now()/1000,dt0=dt,P=partida.on,D=P?DIF[partida.dif]:DIF[1],lucha=!P||partida.fase==='juego';
  for(const b of bots){
    if(P&&!b.enJuego)continue;
    b.crono=(b.crono||0)-dt0;dt=b.crono>0?dt0*.13:dt0;b.golpeV.value=Math.max(0,b.golpeV.value-dt0*5);
    if(!b.obj.visible){b.t-=dt;if(b.t<0&&botsOn&&(P||bots.indexOf(b)<modoBots.n))revivir(b);continue;}
    const real=cabeza();
    if(b.escudo>0){b.burbuja.visible=true;b.burbuja.material.uniforms.vi.value=Math.max(.2,b.escudo/45);pasoEscudo(b.burbuja.material,dt0);}else if(b.arma==='fuego'&&(b.reEsc=(b.reEsc??11)-dt)<0){b.escudo=45;b.burbuja.material.uniforms.na.value=0;}
    if(b.empuje&&b.empuje.lengthSq()>.2){b.obj.position.addScaledVector(b.empuje,dt);b.empuje.multiplyScalar(1-Math.min(1,dt*3));}
    if(!b.obj2||(b.rt=(b.rt||0)-dt0)<0){b.rt=.45+Math.random()*.2;b.obj2=elegirObjetivo(b);b.meta2=metaBot(b,b.obj2);}
    const q=b.obj2,jug=q?q.q().clone():null;if(q?.b&&!q.b.obj.visible||q?.yo&&(muerto>0||capa.t>0))b.rt=0;
    const d=jug?jug.clone().sub(b.obj.position):new V(0,0,1);d.y=0;const lejos=jug?d.length():99;if(lejos>.01)d.normalize();
    if(b.vida<45&&b.congelado<=0&&(b.huye=(b.huye||0)-dt)<0&&lejos<9){b.huye=6;const a=centroBot(b),p=b.obj.position.clone().add(new V(-d.z,0,d.x).setLength(Math.random()<.5?5:-5));p.y+=.6;if(!chocar(p.clone(),.45)){efectoDestello(a,p.clone().setY(p.y+.5));b.obj.position.copy(p);}}
    b.lento-=dt;b.salto-=dt;b.tiro-=dt;b.golpe-=dt;b.swing-=dt;
    if(b.congelado>0){b.congelado-=dt;b.tiro=Math.max(b.tiro,.4);b.golpe=Math.max(b.golpe,.4);}
    const gun=b.obj.position.clone().add(new V(0,1.3,0)),mira=jug?jug.clone().sub(gun):new V(0,0,1),dm=mira.length(),ve=!!jug&&dm<34&&((b.vt=(b.vt||0)-dt0)<0?(b.vt=.12+Math.random()*.06,b.veo=!rayar(gun,mira.clone().normalize(),dm)):b.veo);
    // a dónde va: directo si lo ve; si no, por las calles
    const alc=b.arma==='espada'?1.8:P?7:5.5,zona=P&&partida.modo==='zonas';let rum=d,mov=0;
    const vmax=(b.lento>0?1.4:P?D.v:3.2);
    if(b.congelado<=0&&lucha&&!modoBots.quietos){
      if(P&&b.meta2){const m=zona&&!(b.arma==='espada'&&ve&&lejos<9)?b.meta2:jug||b.meta2,w=ve&&!zona?m:rumboCalle(b.obj.position,m),dd=w.clone().sub(b.obj.position).setY(0),l=dd.length();
        if(zona){if(l>.8){rum=dd.normalize();mov=vmax*(b.enZ?.6:1);}}else if(!ve||lejos>alc){rum=dd.normalize();mov=vmax;}else if(b.arma!=='espada'){rum=new V(-d.z,0,d.x).multiplyScalar(Math.sin(t*.7+b.ph)>0?1:-1);mov=vmax*.55;}}
      else if(!P&&lejos>alc&&lejos<22)mov=vmax;
    }
    b.rodeo=(b.rodeo||0)-dt;if(b.trab&&b.rodeo<0){b.rodeo=1.2;b.lado=Math.random()<.5?1:-1;}
    const ir=b.rodeo>0?rum.clone().applyAxisAngle(ARRIBA,b.lado*1.35):rum;
    b.vel.x=ir.x*mov;b.vel.z=ir.z*mov;b.vel.y-=14*dt*(lunaT>0?.4:1);b.obj.position.addScaledVector(b.vel,dt);
    let suelo=false,trab=false;
    for(const alt of [.4,1.1]){const p=b.obj.position.clone();p.y+=alt;const n=chocar(p,.4);if(n){if(n.y>.5)suelo=true;else if(alt>1)trab=true;b.obj.position.set(p.x,p.y-alt,p.z);}}
    const sepM=P?2.4:9;for(const o of bots)if(o!==b&&o.obj.visible){const sep=b.obj.position.clone().sub(o.obj.position);sep.y=0;const l=sep.length();if(l<sepM&&l>.01)b.obj.position.addScaledVector(sep,(sepM-l)/l*Math.min(1,2*dt));}
    if(lejos<1.55&&jug&&Math.abs(jug.y-b.obj.position.y)<2.4&&lejos>.01)b.obj.position.addScaledVector(d,-(1.55-lejos)*Math.min(1,dt*14)); // guarda distancia con quien ataca
    b.suelo=suelo;b.trab=trab;b.recT=Math.max(0,(b.recT||0)-dt);if(suelo&&b.vel.y<0)b.vel.y=0;
    if(suelo&&b.salto<=0&&lucha&&!modoBots.quietos&&(jug&&jug.y-b.obj.position.y>1.9&&lejos>1.5&&lejos<14||trab)){b.vel.y=7.5;b.salto=1.1;}
    if(b.obj.position.y<-5||Math.abs(b.obj.position.x)>140||Math.abs(b.obj.position.z)>140){revivir(b);continue;}
    const mirar=ve||lejos<6?d:mov>0?rum:null;if(mirar){const a=Math.atan2(mirar.x,mirar.z),k=((a-b.obj.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;b.obj.rotation.y+=k*Math.min(1,dt*9);}
    if(b.desarme>0&&lucha&&(b.desarme-=dt)<=0){b.armaV.visible=true;son('toma',gun);fogonazo(gun,'#ffffff',2,5,.2);for(let k=0;k<8;k++)fx({tp:11,p:gun,c:'#ffe6b0',s:.12,vida:.35,vel:alAzar(2.5)});}const ataca=lucha&&!(b.desarme>0)&&jug&&!modoBots.quietos&&!(modoBots.manso&&!P);
    if(b.prep>0&&(b.prep-=dt)<=0&&b.congelado<=0){b.swing=.4;son('espada_aire',gun);if(lejos<2.9&&jug&&Math.abs(jug.y-b.obj.position.y)<2.8)danoDe(b,q,Math.round(D.d*1.5),d);}
    if(ataca&&b.arma==='espada'&&lejos<2.4&&b.golpe<=0){b.golpe=2.2*D.c;b.prep=.55;} // levanta la espada antes de golpear: da tiempo a esquivar o cubrirse
    if(ataca&&b.arma==='pistola'&&b.tiro<=0&&ve&&lejos<28){
      b.tiro=(P?1.25:2.3)*D.c*(.85+Math.random()*.3);b.cart=(b.cart??8)-1;if(b.cart<=0){b.cart=8;b.tiro+=2;b.recT=2;luego(.35,()=>son('carga_saca',gun,.8));luego(1.4,()=>son('carga_mete',gun,.9));}const dir=mira.clone().normalize().add(new V().randomDirection().multiplyScalar(D.p)).normalize();
      const bala=new THREE.Mesh(balaGeo,matBalaE);fogonazo(gun,'#ff4d5e',3,7,.12);son('pistola',gun,.7);bala.position.copy(gun).addScaledVector(dir,.6);scene.add(bala);const v=dir.multiplyScalar(38);
      if(P)enviar({t:'b',p:F3(bala.position.toArray()),v:F3(v.toArray()),s:'pistola'});balas.push({obj:bala,vel:v,vida:2.5,ajena:true,hostil:true,eqB:b.eq,por:b.id,dano:D.d,ob:q});
    }
    if(ataca&&b.arma==='fuego'&&b.tiro<=0&&ve&&lejos>3&&lejos<24){
      b.tiro=(P?2.6:3.5)*D.c;const dir=mira.clone().normalize();lanzar('fuego',gun.clone().addScaledVector(dir,.6),dir.multiplyScalar(16),true,false,true);const pr=proyectiles[proyectiles.length-1];pr.eqB=b.eq;pr.por=b.id;pr.dano=Math.round(D.d*1.8);son('lanza_fuego',gun,.8);
      if(P)enviar({t:'p',k:'fuego',p:F3(pr.obj.position.toArray()),v:F3(pr.vel.toArray())});
    }
    animarBot(b,dt,lejos<34?jug:null,lejos<30&&!!jug);
  }
  vuelvenSandbox(dt0);
}
function vuelvenSandbox(dt){for(const o of sandbox?[...poderes,...frutas]:[]){if(o.obj.visible||o.extra){o.vuelve=5;continue;}o.vuelve-=dt;if(o.vuelve<0&&o.obj.position.distanceTo(cabeza())>5)o.obj.visible=true;}}
function animarBot(b,dt,mira,apuntaA){
  animarCuerpo(b,b.congelado>0?0:dt,mira,apuntaA);
  b.barra.position.copy(b.obj.position).setY(b.obj.position.y+2.25);ponerMarca(b.marca,b.obj.position,b.eq,true,2.85);
}
// ---- Los invitados reciben los bots del anfitrión ----
const estadoBots=()=>bots.filter(b=>(b.enJuego||sandbox)&&b.obj.visible).map(b=>[b.id-100,...b.obj.position.toArray().map(v=>+v.toFixed(2)),+b.obj.rotation.y.toFixed(2),Math.max(0,Math.ceil(b.vida)),(b.prep>0?1:0)|(b.swing>0?2:0)|(b.escudo>0?4:0)|(b.congelado>0?8:0)|(b.desarme>0?16:0)]);
function botsNet(l){const v=new Set();for(const [i,x,y,z,r,vi,f] of l){v.add(i);const b=bots[i];b.enJuego=true;b.red=b.red||new V();b.red.set(x,y,z);b.redR=r;if(!b.obj.visible){b.obj.position.copy(b.red);b.obj.visible=b.barra.visible=true;b.vida=100;b.congelado=0;}if(b.vida!==vi){if(vi<b.vida)b.golpeV.value=1;b.vida=vi;b.tela.poner(vi);}b.prep=f&1?.2:0;if(f&2&&!(b.swing>0))b.swing=.4;b.armaV.visible=!(f&16);b.escudo=f&4?45:0;b.burbuja.visible=b.escudo>0;}bots.forEach((b,i)=>{if(!v.has(i)&&b.obj.visible)caeBot(b);});}
function botsRemotos(dt){
  const t=performance.now()/1000;for(const b of bots){if(!b.obj.visible||!b.red)continue;b.golpeV.value=Math.max(0,b.golpeV.value-dt*5);b.swing-=dt;if(b.escudo>0)pasoEscudo(b.burbuja.material,dt);
    // si una habilidad mía lo frenó, lanzó o movió, se lo cuento al anfitrión
    b.av=(b.av||0)-dt;const mov=b.congelado>0&&b.obj.position.distanceTo(b.red)>.6,em=b.empuje&&b.empuje.lengthSq()>.5,sube=b.vel.y>1||b.vel.y<-8;if(b.av<0&&(b.congelado>.05||b.crono>0||em||sube)){b.av=.12;enviar({t:'bh',para:0,i:b.id-100,c:b.congelado>0?+b.congelado.toFixed(1):b.crono>0?.25:undefined,em:em?F3(b.empuje.toArray()):undefined,y:sube?b.vel.y:undefined,p:mov?F3(b.obj.position.toArray()):undefined});b.congelado=0;b.empuje?.set(0,0,0);b.vel.y=0;b.guia=mov?.3:0;}
    if((b.guia=(b.guia||0)-dt)<=0){const a=b.obj.position,l=a.distanceTo(b.red);if(l>9)a.copy(b.red);else a.lerp(b.red,1-Math.exp(-11*dt));b.and=l>.08;}const k=((b.redR-b.obj.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;b.obj.rotation.y+=k*Math.min(1,dt*10);{const o=cabeza();animarBot(b,dt,b.obj.position.distanceToSquared(o)<1156?o:null,true);}}
}
// ===================================================================
//  SIETE OBJETOS · cada uno con su gesto, su mecánica y su función
// ===================================================================
const capa={t:0,h:0},tabla={t:0,m:null,a:null,h:.45,o:null,es:null,vistos:new Map()},gomas=[];let lunaT=0,reboteT=0,golpeSombra=0;
const DUR_CAPA=6,DUR_TABLA=12;
const dirMano=apunta;
// Atacar desde la sombra: el primer golpe pega más y te descubre
function sorpresa(d){if(capa.t>0&&d>3){finCapa(true);return Math.round(d*1.5);}return d;}
// s: cuánto hay que esperar. La capa y la tabla empiezan a contar cuando se acaba su efecto
function gastarUso(m,a,s){
  const t=a.tipo;desgastar(a);a.espera=.12;if(t!=='capa'&&t!=='tabla')esperar(t,s??NUEVO[t].cd);
  if(a.cargas>0)avisar(NUEVO[t].n+': '+a.cargas+(a.cargas===1?' uso':' usos'));
}
function agotar(a){const p=a.obj.position.clone();for(let i=0;i<14;i++)fx({tp:0,p:p.clone().add(alAzar(.1)),c:NUEVO[a.tipo]?.c||COLARMA[a.tipo]||'#dfe8f0',s:.09,vida:.6,vel:alAzar(1.4)});son('suelta',p);if(alas===a)alas=false;if(a.tipo==='baston')barrera.on=false;if(a.dueno)soltarApoyo(a);if(a.dueno)a.dueno.arma=null;a.dueno=null;a.funda=0;a.puesto=true;a.obj.visible=false;a.agota=0;}
const envObj=(k,x={})=>enviar({t:'a',k:'o:'+k,...x});const A2=v=>v.toArray().map(q=>+q.toFixed(2));
// ---- Gatillo de cada objeto ----
const USO={
  camara(m,a,g,nuevo){
    if(a.foto&&a.ponT>0){ // un toque lo suelta y cae; mantener 0,4 s lo deja fijo donde está
      if(g){a.ponT+=dtReal;if(a.ponT>.4){a.ponT=0;m.bloq=true;pulso(m,1,120);ponerCopia(m,a,false);}}else{a.ponT=0;ponerCopia(m,a,true);}return;}
    a.ponT=0;if(!nuevo||a.espera>0)return;const o=posMano(m),d=apunta(m);
    if(!a.foto){
      let f=sujetoFoto(o,d,a.est);const no=f?.D.k==='no'&&f.n;if(no)f=null;a.espera=.4;son('camara',null);fogonazo(f?f.p:o.clone().addScaledVector(d,3),'#ffffff',7,12,.22);pulso(m,.6,50);if(!f){avisar(no?no+': no se puede copiar':a.est?'Apunta a un edificio\nA o X: volver a objetos':'Apunta a un objeto\nA o X: copiar edificios');son('error');return;}
      a.foto=f;f.fig=hacerFigura(f.D);f.yaw0=Math.atan2(d.x,d.z);a.papel=papelFoto(f);a.papel.position.set(0,.03,.03);a.papel.userData.t=0;a.obj.add(a.papel);visor.pos=null;avisar((seSuelta(f.D)?'Toca: cae · Mantén: queda fijo':'Gatillo: colocar')+'\nPalanca: acercar · Otra mano: girar');
    }else if(seSuelta(a.foto.D)){a.ponT=.001;roce(m,.15,20);}else ponerCopia(m,a,false);
  },
  tabla(m,a,g,nuevo){if(!nuevo||a.espera>0||tabla.t>0)return;gastarUso(m,a);subirTabla(m,a);},
  tambor(){},
  iman(m,a,g,nuevo){
    if(!nuevo||a.espera>0)return;const q=marcarIman(posMano(m),apunta(m));if(!q){son('error');avisar('Apunta a un enemigo, un auto o una pared');return;}
    son('iman',q.p());pulso(m,.7,70);{const c2=a.uno?'#2f8bff':'#ff5a7a';for(let i=0;i<12;i++)fx({tp:11,p:q.p(),c:c2,s:.16,vida:.4,vel:alAzar(4)});}
    if(!a.uno){a.uno=q;a.unoT=8;avisar('Primer polo puesto. Marca el segundo');a.espera=.25;return;}
    const u=a.uno;a.uno=null;if(u.p().distanceTo(q.p())<1.2&&u.k===q.k){avisar('Marca otra cosa');return;}gastarUso(m,a);unir(u,q);
  },
  dado(m,a,g,nuevo){if(!nuevo||a.espera>0||a.rueda)return;const d=apunta(m);lanzarDado(m,a,d.multiplyScalar(9).add(new V(0,2.5,0)));},
  capa(m,a,g,nuevo){if(!nuevo)return;if(capa.t>0){if(capa.t<DUR_CAPA-.5)finCapa();return;}if(a.espera>0)return;gastarUso(m,a);capa.t=DUR_CAPA;capa.h=0;son('capa');pulso(m,.7,120);const c=cabeza();for(let i=0;i<26;i++)fx({tp:5,p:c.clone().add(new V((Math.random()-.5)*.9,-Math.random()*1.4,(Math.random()-.5)*.9)),c:i%2?'#8f7bff':'#3a2a6e',s:.16,vida:.7,vel:new V(0,.8,0)});avisar('Eres invisible. Atacar te descubre');envObj('capa',{p:A2(c)});},
  resortera(m,a,g,nuevo){ // con una mano: mantener y soltar el gatillo
    if(a.estira)return;if(g&&a.espera<=0){a.cg=Math.min(1,(a.cg||0)+dtReal*1.44);if(Math.random()<.2)roce(m,.1+a.cg*.15,12);}else if(!g&&a.cg>0){const k=a.cg;a.cg=0;if(k>.12)lanzarGoma(m,a,apunta(m),k);}}
};
// Dos modos: «Objeto», el normal, nunca toma edificios; «Estructura» se activa a propósito
const MAXOBJ=6;
function modoCamara(m,a){if(a.foto){soltarFoto(a);avisar('Foto descartada');son('suelta');return;}a.est=!a.est;visor.s=null;visor.t=0;son('elige');pulso(m,.5,50);avisar(a.est?'Cámara: ESTRUCTURA\nCopia edificios enteros':'Cámara: OBJETO\nCopia cosas de hasta 6 metros');}
function ponerCopia(m,a,cae){
  const f=posarCopia(m,a,.001),p=f.p.clone(),q=f.q.clone(),an=new THREE.Euler().setFromQuaternion(q,'YXZ').y,D={...f.D,n:f.n};if(D.i!==undefined&&OBJ[D.i]?.h)D.h=OBJ[D.i].h;
  if(cae){D.cae=1;if(f.vc&&f.vc.length()>1.5)D.v0=F3(f.vc.clone().clampLength(0,9).toArray());}if(D.k==='g'||D.k==='c')D.id='k'+TOK+'_'+(++nCap);
  p.fromArray(F3(p.toArray()));q.fromArray(F3(q.toArray())).normalize();{const t=f.fig.T,L=Math.max(t.x,t.y,t.z);gastarUso(m,a,L>MAXOBJ?25:L>3.2?10:4);}soltarFoto(a);pulso(m,.8,90);const E={...D};crearCopia(D,p,an,true,yo.eq,q);if(D.id)E.id=D.id;if(!['a','f','d','cp'].includes(D.k))envObj('foto',{p:F3(p.toArray()),D:E,an,q:F3(q.toArray())});
}
// ===================================================================
//  CUERPOS SUELTOS · lo que se suelta con la cámara cae, rueda, choca y golpea. Edificios, paredes y árboles no
//  Todos hacen la misma cuenta, con pasos iguales; cuando se detiene, quien lo soltó dice dónde quedó.
// ===================================================================
const SUELTOS=/^(Auto|Banco|Hidrante|Basurero|Farola|Jardinera|Contenedor|Tanque de agua|Puesto de mercado|Aire acondicionado|Paneles solares)$/;
const seSuelta=D=>['a','b','o','f','m'].includes(D.k)||D.k==='g'&&SUELTOS.test(OBJ[D.i]?.n)||D.k==='c'&&!D.v&&Math.max(...D.s)<=2.6;
const libres=[],PL=1/120,_rL=new V(),_pL=new V(),_nL=new V(),_xL=new V(),_iL=new THREE.Quaternion();
function soltarCuerpo(L){ // L: h (medio tamaño), c (centro), q, cil, mia, id, yo, vivo(), mueve(), duerme(), despierta()
  const h=L.h,r=L.r=Math.min(.10,Math.min(h.x,h.y,h.z)*.9),P=L.P=[];L.v=L.v||new V();L.w=new V();L.t=L.ac=L.calma=L.imp=0;L.vistos=new Map();
  if(L.cil)for(const y of [-1,1])for(let i=0;i<10;i++){const a=i*.6283;P.push(new V(Math.cos(a)*(h.x-r),y*(h.y-r),Math.sin(a)*(h.x-r)));}
  else{for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])P.push(new V(x*(h.x-r),y*(h.y-r),z*(h.z-r)));if(Math.max(h.x,h.y,h.z)>.7)for(const e of ['x','y','z'])for(const s of [-1,1]){const p=new V();p[e]=s*(h[e]-r);P.push(p);}}
  L.I=new V(3/(h.y*h.y+h.z*h.z),3/(h.x*h.x+h.z*h.z),3/(h.x*h.x+h.y*h.y));libres.push(L);return L;
}
const _aL=(L,u)=>u.applyQuaternion(_iL.copy(L.q).invert()).multiply(L.I).applyQuaternion(L.q); // giro que produce un empujón
function impulsoL(L,r,n,j){L.v.addScaledVector(n,j);L.w.add(_aL(L,_xL.copy(r).cross(n).multiplyScalar(j)));}
const cedeL=(L,r,n)=>1+_aL(L,_xL.copy(r).cross(n)).cross(r).dot(n);
function pasoCuerpo(L,dt){
  L.v.y-=9.8*dt;L.c.addScaledVector(L.v,dt);const g=L.w.length();if(g>1e-4)L.q.premultiply(_iL.setFromAxisAngle(_xL.copy(L.w).divideScalar(g),g*dt)).normalize();
  let toca=0;for(const P of L.P){
    _rL.copy(P).applyQuaternion(L.q);const p=_pL.copy(_rL).add(L.c),y0=p.x,y1=p.y,y2=p.z,n0=chocar(p,L.r);if(!n0)continue;const n=_nL.copy(n0);toca++;L.c.x+=(p.x-y0)*.9;L.c.y+=(p.y-y1)*.9;L.c.z+=(p.z-y2)*.9;
    const r=_rL.addScaledVector(n,-L.r).clone(),u=L.w.clone().cross(r).add(L.v),vn=u.dot(n);if(vn>=0)continue;if(-vn>L.imp)L.imp=-vn;
    const j=-(1+(vn<-1.6?.24:0))*vn/cedeL(L,r,n);impulsoL(L,r,n,j);u.addScaledVector(n,-vn);const l=u.length();if(l>1e-4){u.divideScalar(l);impulsoL(L,r,u,-Math.min(.55*j,l/cedeL(L,r,u)));}
  }
  L.w.multiplyScalar(Math.exp(-dt*(toca?L.cil?1.1:2.2:.35))).clampLength(0,14);if(toca)L.v.multiplyScalar(Math.exp(-dt*.7));L.v.clampLength(0,24);
  L.ap=toca?.05:(L.ap||0)-dt;L.calma=L.ap>0&&L.v.lengthSq()<.03&&L.w.lengthSq()<.06?L.calma+dt:0;L.t+=dt;
}
function dormirL(L,aviso){L.quieto=true;L.v.set(0,0,0);L.w.set(0,0,0);L.rev=.4;L.mueve(L);L.duerme?.(L);if(aviso&&L.mia&&L.id)enviar({t:'en',k:'copia',id:L.id,p:A3(L.c),q:L.q.toArray().map(v=>+v.toFixed(4))});}
const A3=v=>v.toArray().map(q=>+q.toFixed(3));
function apoyoL(L){let m=1e9;const Q=L.P.map(P=>P.clone().applyQuaternion(L.q).add(L.c));for(const p of Q)m=Math.min(m,p.y);return m-L.r<.06||Q.some(p=>p.y<m+.12&&chocar(p.clone().setY(p.y-L.r-.06),.05));}
function pasoLibres(dt){
  for(let i=libres.length-1;i>=0;i--){const L=libres[i];if(!L.vivo()||L.c.y<-6){libres.splice(i,1);if(L.c.y<-6)L.cae?.();continue;}
    if(L.quieto){if((L.rev-=dt)<0){L.rev=.35+Math.random()*.1;if(!apoyoL(L)){L.quieto=false;L.t=L.ap=L.calma=0;L.despierta?.(L);}}continue;} // si le quitan el apoyo, vuelve a caer
    L.imp=0;L.ac=Math.min(.12,L.ac+dt);while(L.ac>=PL&&!L.quieto){L.ac-=PL;pasoCuerpo(L,PL);if(L.calma>.3||L.t>9){dormirL(L,true);break;}}if(L.quieto)continue;L.mueve(L);
    if(L.imp>1.4&&!(L.son>relojJuego)){L.son=relojJuego+.12;const k=Math.min(1,L.imp*.11);son(L.metal?'metal':'bloque',L.c,k,L.metal?.7:1);if(L.imp>4&&L.h.x*L.h.z>.6)for(let k=0;k<6;k++)fx({tp:8,p:L.c.clone().setY(L.c.y-L.h.y).add(alAzar(L.h.x)),c:'#b9b0a4',s:.4,s1:1.3,vida:.7,vel:alAzar(2.5),a:.5,add:0});}
    const v=L.v.length();if(L.mia&&v>4.5){const s=new Set([L.yo]);for(const [k,t] of L.vistos)if(relojJuego-t<1)s.add(k);const n=s.size,G=Math.max(L.h.x,L.h.y,L.h.z)>1;golpeBase(L.c,Math.max(L.h.x,L.h.z)+.5,Math.min(G?55:35,Math.round(25+(v-4.5)*(G?3.5:1.5))),s,false,0);if(s.size>n){for(const k of s)if(!L.vistos.has(k)&&k!==L.yo)L.vistos.set(k,relojJuego);empujarBots(L.c,Math.max(L.h.x,L.h.z)+1,G?9:4);son('golpe',L.c);}}
  }
}
function copiaRed(d){const L=libres.find(q=>q.id===d.id);if(!L||L.mia)return;const c=new V().fromArray(d.p);if(L.quieto){if(L.c.distanceTo(c)<.04)return;L.despierta?.(L);}L.c.copy(c);L.q.fromArray(d.q).normalize();dormirL(L);} // la última palabra es de quien lo soltó
function quitarPolos(a){if(a.lin){scene.remove(a.lin,a.pol);a.lin=a.pol=null;}}
function finCapa(ataque){if(capa.t<=0)return;capa.t=0;esperar('capa',NUEVO.capa.cd);son('capa_fin');const c=cabeza();for(let i=0;i<18;i++)fx({tp:0,p:c.clone().add(new V((Math.random()-.5)*.8,-Math.random()*1.3,(Math.random()-.5)*.8)),c:'#8f7bff',s:.12,vida:.5,vel:alAzar(1.5)});avisar(ataque?'¡Golpe desde la sombra!':'Vuelves a ser visible');}
function lugarDe(m,max){const a=puntoApunte(m,max);let p=a.p.clone();if(a.caja&&!a.caja.fijo&&Math.abs(a.p.y-a.caja.max.y)>.05)p.addScaledVector(a.d,-1.2);return suelo(p.setY(p.y+.3));}
// ---- 1. Cámara Copiona ----
// Copia exactamente lo que marca el recuadro: las mismas piezas, colores y medidas, en su tamaño original.
// De cerca, un edificio da la pared que estás mirando; de lejos, cuando cabe en la foto, el edificio entero.
const _ident=new THREE.Quaternion(),PLOMO=new Set(['cn','i','u','r','x','cp','d','m','p','f','o']);
const cajaOrig=o=>{const or=o.orig||(o.orig=cuna(o)),c=new V(...or.c),h=new V(...or.s).multiplyScalar(.5);return new THREE.Box3(c.clone().sub(h),c.add(h));};
function zonaPared(gr,b,q,d,mx=0){
  const n=caraDe({caja:b,point:q},d),e=Math.abs(n.y)>.6?'y':Math.abs(n.x)>Math.abs(n.z)?'x':'z',s=n[e]<0?-1:1,B=cajaOrig(b),z=new THREE.Box3(),L=mx?{x:mx,y:mx,z:mx}:{x:e==='y'?4.2:4.4,y:3.6,z:e==='y'?4.2:4.4};
  if(b.red&&e!=='y'){const k=e==='x'?'z':'x',r=b.red.r;if(B.max[k]-B.min[k]-2*r>2.4&&q[k]>B.min[k]+r*.6&&q[k]<B.max[k]-r*.6){B.min[k]+=r;B.max[k]-=r;}} // la parte recta, sin la esquina curva
  for(const k of ['x','y','z']){if(k===e){const c=s>0?B.max[k]:B.min[k];z.min[k]=s>0?Math.max(B.min[k],c-.4):c;z.max[k]=s>0?c:Math.min(B.max[k],c+.4);}
    else{const l=B.max[k]-B.min[k],m=Math.min(l,L[k])/2,c=l<=L[k]?(B.min[k]+B.max[k])/2:Math.max(B.min[k]+m,Math.min(B.max[k]-m,q[k]));z.min[k]=c-m;z.max[k]=c+m;}}
  const c=z.getCenter(new V()),t=z.getSize(new V());return {z,D:{k:'w',...(gr?{i:gr.i}:{b:{c:cajaOrig(b).getCenter(new V()).toArray(),s:cajaOrig(b).getSize(new V()).toArray(),co:b.color,t:b.tipo,v:b.ventanas||0}}),z:F3([...c.toArray(),...t.toArray()]),e,s}};
}
// Piezas de una pared: el pedazo de muro y los adornos que tiene delante
function piezasPared(D){
  const [x,y,z,a,b,c]=D.z,Z=new THREE.Box3().setFromCenterAndSize(new V(x,y,z),new V(a,b,c)),F=Z.clone(),R=[];if(D.s>0)F.max[D.e]+=.95;else F.min[D.e]-=.95;
  const l=D.b?[{orig:{c:D.b.c,s:D.b.s},color:D.b.co,tipo:D.b.t,ventanas:D.b.v}]:OBJ[D.i]?OBJ[D.i].partes.filter(o=>!o.fuera):[];
  for(const o of l){const ad=o.v!==undefined,B=cajaOrig(o),I=B.clone().intersect(ad?F:Z);if(I.isEmpty()||o.oculto)continue;const t=I.getSize(new V()),T=B.getSize(new V());if(Math.min(t.x,t.y,t.z)<.012)continue;const todo=T.distanceTo(t)<.02;if((o.esf||o.baranda||o.rueda)&&!todo)continue;
    R.push({orig:o.orig,color:o.color,tipo:o.tipo,ventanas:o.ventanas,red:o.red,baranda:o.baranda,esf:o.esf,rueda:o.rueda,v:o.v,suelto:!ad,corte:todo?null:{c:I.getCenter(new V()).toArray(),s:t.toArray()}});}
  return R;
}
const cajaGrupo=g=>{if(!g.b){g.b=new THREE.Box3();for(const o of g.partes)if(!o.fuera)g.b.union(o.orig?new THREE.Box3(new V(...o.orig.c).sub(new V(...o.orig.s).multiplyScalar(.5)),new V(...o.orig.c).add(new V(...o.orig.s).multiplyScalar(.5))):o);}return g.b;};
// Rayo contra los adornos de la ciudad (balcones, letreros, bancos, hojas...)
function rayarDeco(o,d,max){let mj=max,q=null;for(const s of sectores.values()){const x=s.x-o.x,z=s.z-o.z,l=Math.max(0,x*d.x+z*d.z),h=Math.hypot(d.x,d.z);if(l/(h||1)>max+22||Math.hypot(x-d.x*l/(h*h||1)*1,z-d.z*l/(h*h||1)*1)>23)continue;for(const b of s.decos){if(!b.v||b.baranda)continue;const t=rayoCaja(b,o,d,mj);if(t>0){if(b.esf){const c=b.getCenter(new V()),r=b.getSize(new V()).multiplyScalar(.46),w=o.clone().addScaledVector(d,t).sub(c),k=o.clone().sub(c).divide(r),e=d.clone().divide(r),A=e.dot(e),B=k.dot(e),C=k.dot(k)-1;if(B*B-A*C<0)continue;}mj=t;q=b;}}}return q&&{distance:mj,caja:q};}
const cajaCopia=C=>{const q=new THREE.Box3();for(const b of C.cj)q.union(b);return q;};
const alturaDe=(e,s)=>{if(!e.geo.boundingBox)e.geo.computeBoundingBox();return e.geo.boundingBox.max.y*s;};
// Objetos de la ciudad que caben en el modo Objeto, con su caja: así se pueden elegir aunque el rayo pase por un hueco
let chicosN=-1,chicos=[];function objetosChicos(){if(chicosN!==OBJ.length){chicosN=OBJ.length;chicos=OBJ.filter(g=>{if(!g.partes.length)return false;const t=cajaGrupo(g).getSize(new V());return Math.max(t.x,t.y,t.z)<=MAXOBJ&&t.y>.3;});}return chicos;}
function sujetoFoto(o,d,est=false){
  const w=rayar(o,d,60),lim=w?w.distance:60;let mj=null;const cb=new THREE.Box3(),tv=new V();
  const ve=(p,r,n,D,b)=>{const s=p.clone().sub(o),l=s.dot(d);if(l<.12||l-r>lim+.2)return;const q=Math.sqrt(Math.max(0,s.lengthSq()-l*l)),tol=r+.04+l*(r<.6?.020:.010);if(q>tol)return;const nota=q/tol+l*.006;if(!mj||nota<mj.nota)mj={nota,n,D,p:p.clone(),b:b||null,r,l,o3:ve.o3};};
  const obj=(x,n,D,k=.8)=>{cb.setFromObject(x);if(cb.isEmpty())return;const t=cb.getSize(tv),c=cb.getCenter(new V());ve.o3=x;ve(c,Math.max(.07,Math.max(t.x,t.y,t.z)*.5*k),n,D,cb.clone());ve.o3=null;};const cerca=p=>{tv.copy(p).sub(o);const l=tv.dot(d);return l>0&&l<62&&tv.lengthSq()-l*l<9;};
  if(!est){for(const b of bots)if(b.obj.visible)ve(centroBot(b),.72,'Enemigo',{k:'x',t:b.arma});
  for(const r of Rs)if(r.meta&&!r.meta.mu&&r.ve)ve(r.g.position.clone().setY(r.g.position.y-.45),.65,nombreDe(r.id),{k:'x',t:'jugador',co:'#'+r.mat.uniforms.uCol.value.getHexString()});
  for(const a of armas)if(!a.dueno&&!a.funda&&!a.puesto&&a.obj.visible&&cerca(a.obj.position))obj(a.obj,NARMA[a.tipo]||NUEVO[a.tipo]?.n||(a.tipo==='guante'?'Guantes':'Alas'),{k:'a',t:a.tipo,n:a.n,mg:a.mag?1:0,ca:LIM[a.tipo]?usosDe(a):undefined});
  for(const q of municiones)if(q.on&&q.obj.visible&&cerca(q.obj.position))obj(q.m,'Caja de '+FUEGO[q.t].n,{k:'m',t:q.t,ba:q.n});
  for(const f of frutas)if(f.obj.visible&&cerca(f.obj.position))obj(f.obj,'Fruta',{k:'f'});
  for(const q of poderes)if(q.obj.visible&&cerca(q.obj.position))ve(q.obj.position,.2,NOMBRE[q.tipo],{k:'p',t:q.tipo});
  for(const q of dones)if(q.obj.visible&&cerca(q.obj.position))ve(q.obj.position,.33,fichaDon(q.k).n,{k:'no'});
  for(const c of cosas)if(c.obj.visible!==false&&c.tipo!=='hidrante'&&c.tipo!=='ingenio'&&cerca(c.obj.position))obj(c.obj,{barril:'Barril '+({fuego:'de fuego',hielo:'de hielo',rayo:'eléctrico',veneno:'tóxico'}[c.el]||''),bola:'Bola gigante',capsula:'Cápsula'}[c.tipo]||'Objeto',c.tipo==='barril'?{k:'b',t:c.el}:c.tipo==='bola'?{k:'o'}:{k:'no'});
  for(const c of canones)if(cerca(c.g.position))obj(c.g,'Cañón humano',{k:'cn'});
  for(const i of impulsos)if(cerca(i.g.position))ve(i.g.position.clone().setY(i.g.position.y+.35),.95,'Plataforma de impulso',{k:'i'});
  for(const q of ingenios)if(q.on&&q.ve&&!(q.roto>0)&&cerca(q.obj.position)){const b=cajaIngenio(q),t=b.getSize(new V()),c=b.getCenter(new V());ve(c,q.t==='burbuja'?1.1:Math.min(1.6,Math.max(t.x,t.y,t.z)*.42),q.D.n,{k:'u',t:q.t,par:q.par,co:'#'+q.col.getHexString()},b);}
  for(const e of floras)if(e.geo&&e.malla.visible&&!e.fijo&&e.id!==undefined)for(let i=0;i<e.malla.count;i++){e.malla.getMatrixAt(i,matTmp);tv.setFromMatrixPosition(matTmp).sub(o);const l=tv.dot(d);if(l<0||l>45||tv.lengthSq()-l*l>16)continue;const s=Math.hypot(matTmp.elements[0],matTmp.elements[1],matTmp.elements[2]);if(!e.geo.boundingBox)e.geo.computeBoundingBox();const b=e.geo.boundingBox.clone().applyMatrix4(matTmp),t=b.getSize(new V()),c=b.getCenter(new V());ve(c,Math.min(Math.max(t.x,t.z),t.y)*.5+.05,e.n||'Planta',{k:e.rebota?'r':'e',e:e.id,s:+s.toFixed(2)},b);}
  for(const q of criaturas)if(q.e.malla.visible&&cerca(q.p)){const h=alturaDe(q.e,q.s);ve(q.p.clone().setY(q.p.y+(q.modo==='pasea'?h*.55:0)),Math.max(.3,h*.42),q.e.n||'Criatura',{k:'q',e:q.e.id,s:+q.s.toFixed(2)});}
  }
  // lo que está delante gana: un objeto pequeño a la vista tiene prioridad sobre la pared del fondo
  if(mj&&mj.b){const t=mj.b.getSize(tv);if(Math.max(t.x,t.y,t.z)>MAXOBJ)mj=null;}
  if(!est){ // y entre las cosas de la calle, la que el rayo cruza primero, aunque sea por un hueco
    const R1=new THREE.Ray(o,d),k=new V();let g0=null,gl=mj?mj.l-.2:60;for(const g of objetosChicos()){const B=cajaGrupo(g);if(g.partes.every(p=>p.ido||p.v===false))continue;if(B.containsPoint(o))continue;const cx=(B.min.x+B.max.x)/2-o.x,cz=(B.min.z+B.max.z)/2-o.z;if(cx*d.x+cz*d.z<-4||cx*cx+cz*cz>3600)continue;const q=R1.intersectBox(B,k);if(!q)continue;const l=q.distanceTo(o);if(l<gl&&l<=lim+.05){gl=l;g0=g;}}
    const ex=rayarDeco(o,d,Math.min(60,lim+.02)),eg=(ex?ex.caja:w?.caja)?.grupo,el=ex?ex.distance:lim;if(eg&&eg!==g0&&objetosChicos().includes(eg)&&(!mj||el<mj.l+.6)){g0=eg;gl=el;} // si de verdad toca algo, eso es lo que quieres
    if(g0){const c=cajaGrupo(g0);return {n:g0.n,D:{k:'g',i:g0.i},p:c.getCenter(new V()),b:c,toque:o.clone().addScaledVector(d,gl)};}
  }
  if(mj){if(!mj.b){mj.b=new THREE.Box3().setFromCenterAndSize(mj.p,new V(mj.r*1.5,mj.r*2.2,mj.r*1.5));}return mj;}
  const de=rayarDeco(o,d,Math.min(60,lim+.02)),b=de?de.caja:w?.caja;if(!b||b.fijo||b.copia){if(!b?.copia)return null;const c=cajaCopia(b.copia),t=c.getSize(new V());return Math.max(t.x,t.y,t.z)>MAXOBJ&&!est?null:{...b.copia.s,p:b.getCenter(new V()),b:c};}if(b.oculto&&!b.grupo)return null;if(b.max.y<.3&&(!b.grupo||b.max.x-b.min.x>2.4||b.max.z-b.min.z>2.4))return null;
  const dis=de?de.distance:w.distance,toque=o.clone().addScaledVector(d,dis);
  if(b.grupo){const c=cajaGrupo(b.grupo),t=c.getSize(new V()),L=Math.max(t.x,t.y,t.z),entero=()=>({n:b.grupo.n+(L>9?(/^(Grúa|Torre|Pirámide|Antena|Vía|Manzana)/.test(b.grupo.n)?' completa':/^Oficinas/.test(b.grupo.n)?' completas':' completo'):''),D:{k:'g',i:b.grupo.i},p:c.getCenter(new V()),b:c,toque});
    if(est||L<=MAXOBJ)return entero();if(dis>4)return null;
    if(Math.min(t.x,t.z)<3.2||dis>Math.max(12,Math.min(36,L*.62)))return entero();
    const m=w&&w.caja.grupo===b.grupo&&!w.caja.oculto?w.caja:b.v===undefined?b:b.grupo.partes.filter(q=>q.v===undefined&&!q.fuera&&!q.oculto&&q.distanceToPoint(toque)<1.6).sort((x,y)=>x.distanceToPoint(toque)-y.distanceToPoint(toque))[0];if(!m)return null;
    const {z,D}=zonaPared(b.grupo,m,w&&w.caja===m?w.point:toque,d,3);return {n:(D.e==='y'?'Techo de ':'Pared de ')+b.grupo.n,D,p:z.getCenter(new V()),b:z,toque};}
  const or=b.orig||cuna(b),c=new V(...or.c),t=new V(...or.s);if(Math.max(t.x,t.y,t.z)>MAXOBJ){if(!w||b.v!==undefined||!est&&dis>4)return null;const {z,D}=zonaPared(null,b,w.point,d,est?0:3);return {n:D.e==='y'?'Superficie':'Pared',D,p:z.getCenter(new V()),b:z,toque};}return {n:b.ventanas?'Fachada':'Bloque',D:{k:'c',c:or.c,s:or.s,co:b.color,t:b.tipo,v:b.ventanas||0,r:b.red||null},p:c,b:new THREE.Box3().setFromCenterAndSize(c,t),toque:w?.point};
}
const matMini=(k,M,F,s,Ro)=>new THREE.ShaderMaterial({uniforms:{...U,uMini:M,uFan:F,uEs:{value:s},uRo:Ro},defines:{...DEFS,MINI:1,...(k===2?{HOJAS:1}:curva(k)?{RED:1}:{}),...(k===4?{BARANDA:1}:{})},vertexShader:VCIUDAD,fragmentShader:FCIUDAD,side:k===2||k===4?THREE.DoubleSide:THREE.FrontSide});
// ---------- Maqueta: las piezas originales de la ciudad, dibujadas en otro sitio y a otra escala ----------
function maqueta(D){
  const P=D.k==='w'?piezasPared(D):D.k==='g'?OBJ[D.i].partes.filter(o=>!o.fuera&&(o.sector||1)):[{orig:{c:D.c,s:D.s},color:D.co,tipo:D.t,ventanas:D.v,red:D.r,suelto:1}],g=new THREE.Group(),B=D.k==='w'?new THREE.Box3().setFromCenterAndSize(new V(...D.z),new V(...D.z.slice(3))):D.k==='g'?cajaGrupo(OBJ[D.i]):new THREE.Box3().setFromCenterAndSize(new V(...D.c),new V(...D.s)),T=B.getSize(new V()),s=1,M={value:new THREE.Matrix4()},Ro={value:new THREE.Matrix3()},F={value:0},c0=B.getCenter(new V()).setY(B.min.y),mats=[];
  let solidas=P.filter(o=>o.suelto||o.v===undefined);if(!solidas.length)solidas=P.filter(o=>!o.esf);const malla=(vis,k)=>{if(!vis.length)return;const base=baseDe(k),geo=base.clone(),n=vis.length,at=q=>new THREE.InstancedBufferAttribute(new Float32Array(n*q),q);if(curva(k))geo.setAttribute('aRad',at(2));if(k===4)geo.setDrawRange(0,geoPrisma.userData.muros);geo.setAttribute('aTipo',at(4));geo.setAttribute('aCen',at(3));geo.setAttribute('aTam',at(3));
    const m=matMini(k,M,F,s,Ro),q=new THREE.InstancedMesh(geo,m,n);mats.push(m);q.instanceColor=at(3);q.frustumCulled=false;
    vis.forEach((o,i)=>{const or=o.orig||(o.orig=cuna(o)),[x,y,z]=or.c,[a,b,e]=or.s,co=o.corte||or;q.setMatrixAt(i,matTmp.compose(posTmp.set(...co.c),quatNulo,tamTmp.set(...co.s)));q.setColorAt(i,colorTmp.set(o.color));geo.attributes.aCen.setXYZ(i,x,y,z);geo.attributes.aTam.setXYZ(i,a,b,e);if(curva(k))geo.attributes.aRad.setXY(i,o.red.r,o.red.m+(o.red.ch?16:0));const h=Math.sin(x*12.9+z*78.2)*43758.5;geo.attributes.aTipo.setXYZW(i,o.tipo??tipoDe(o.color),o.ventanas===true?1:o.ventanas||0,k===2||k>5?0:1,h-Math.floor(h));});g.add(q);};
  malla(P.filter(o=>!o.esf&&!o.red&&!o.oculto&&!o.rueda),0);malla(P.filter(o=>o.rueda&&!ejeX(o)),6);malla(P.filter(o=>o.rueda&&ejeX(o)),7);malla(P.filter(o=>o.esf),2);malla(P.filter(o=>o.red&&!o.baranda&&!o.oculto),3);malla(P.filter(o=>o.baranda),4);
  return {obj:g,s,T,F,c0,P:solidas,mover(p,k=1,q=_ident){Ro.value.setFromMatrix4(matTmp.makeRotationFromQuaternion(q));M.value.compose(posTmp.copy(c0).multiplyScalar(-k).applyQuaternion(q).add(p),q,tamTmp.setScalar(k));},quitar(){g.removeFromParent();for(const q of g.children){q.geometry.dispose();q.dispose();}mats.forEach(m=>m.dispose());this.rt?.dispose();}};
}
// Copia de un objeto suelto: su propio modelo, al mismo tamaño
function figura(D){
  let o=null,k=1,y=0;const E=D.e!==undefined?ESPECIES[D.e]:null;
  let T=null;if(D.k==='a')o=modelo(D.t);else if(D.k==='m')o=modeloCaja(D.t);else if(D.k==='f')o=frutas[0].obj.clone();else if(D.k==='p')o=new THREE.Group().add(esfera(D.t,.13)),T=new V(.3,.3,.3);
  else if(D.k==='d'){o=new THREE.Group();const t=new THREE.Sprite(new THREE.SpriteMaterial({map:dibujoDon(D.t),transparent:true,depthWrite:false}));t.scale.setScalar(.46);o.add(t);T=new V(.46,.46,.46);}
  else if(D.k==='b'){o=modeloBarril(D.t);}else if(D.k==='o'){const b=crearBola(new V(0,-90,0),true);cosas.splice(cosas.indexOf(b),1);o=b.obj;scene.remove(o);}
  else if(D.k==='cn'){const c=crearCanon(0,-90,0,true,1);canones.splice(canones.indexOf(c),1);o=c.g;scene.remove(o);}else if(D.k==='i'){o=impulsos[0].g.clone();}
  else if(D.k==='x'){const C=cuerpoDe(D);o=new THREE.Group();o.add(C.torso);C.cab.position.y=C.hy||1.64;o.add(C.cab);for(const l of [-1,1]){const q=C.pierna();q.position.set(.12*l,.7,0);o.add(q);const b=C.brazo(l);b.position.set((C.bx||.3)*l,C.by||1.33,0);o.add(b);}fundir(o);}
  else if(E){o=new THREE.Mesh(E.geo,matFisV);if(!E.geo.boundingBox)E.geo.computeBoundingBox();k=D.s||1;}
  else if(D.k==='u'){o=INGENIOS[D.t].modelo();}else if(D.k==='cp'){o=armarCapsula();}
  const g=new THREE.Group();if(o){if(D.k==='x'){const w=new THREE.Group();w.add(o);o=w;}o.position.set(0,0,0);o.visible=true;o.scale.multiplyScalar(k);g.add(o);}const c0=new V();if(T)c0.y=-T.y/2;else{g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g);T=b.isEmpty()?new V(.5,.5,.5):b.getSize(new V());if(!b.isEmpty())b.getCenter(c0).setY(b.min.y);}
  return {obj:g,s:k,y:-c0.y,c0,T,F:{value:0},mover(p,e=1,q=_ident){g.position.copy(c0).multiplyScalar(-e).applyQuaternion(q).add(p);g.quaternion.copy(q);g.scale.setScalar(e);},quitar(){g.removeFromParent();this.rt?.dispose();}};
}
// El cuerpo del enemigo o del jugador fotografiado, con su propio color
function cuerpoDe(D){if(D.t!=='jugador')return cuerpoBot(D.t||'pistola');const mat=fis(D.co||'#2fb36a',.35,.38),t=new THREE.Group(),w=new THREE.Group();cuerpoNuevo(w,mat,traje);w.position.y=1.5;w.rotation.y=Math.PI;t.add(w);const h=new THREE.Group(),c=casco(mat);c.rotation.y=Math.PI;h.add(c);
  return {torso:t,cab:h,hy:1.5,by:1.16,bx:.22,pierna:()=>new THREE.Group(),brazo:l=>{const g=new THREE.Group();g.add(capsula(.048,.26,traje,.02*l,-.17,0));const k=crearMano(0x2fb36a).g;k.position.set(.03*l,-.40,0);k.rotation.x=Math.PI/2;g.add(k);return g;}};}
const hacerFigura=D=>D.k==='g'&&OBJ[D.i]?.au?figuraAuto(D):D.k==='g'||D.k==='c'||D.k==='w'?maqueta(D):figura(D);
// Dónde y cómo queda la copia: donde apunta la mano, en el aire o pegada a lo que toque, derecha o girada con la otra mano
const _ql=new THREE.Quaternion(),_qy=new THREE.Quaternion();
function posarCopia(m,a,dt){
  const f=a.foto,T=f.fig.T,L=Math.max(T.x,T.y,T.z),R=T.length()*.5,o=posMano(m),d=apunta(m),c0=cabeza();
  if(!f.gu){f.gu=new THREE.Quaternion();f.yaw0=f.yaw0??Math.atan2(d.x,d.z);f.dis=Math.max(.55,Math.min(58,Math.max(R*1.25+.75,Math.sqrt(Math.max(T.x,T.z)*T.y/1.1)+Math.max(T.x,T.z)*.5)));}
  const e=m.pad?.axes[3]||0;if(Math.abs(e)>.25){f.dis=Math.max(.3+R*.25,Math.min(60,f.dis*Math.exp(-e*1.5*dt)));f.toc=(f.toc||0)-dt;if(f.toc<0){f.toc=.12;roce(m,.12,12);}}
  let yaw=(Math.abs(d.y)>.93?giroCuerpo()+Math.PI:Math.atan2(d.x,d.z))-f.yaw0;const r90=Math.round(yaw/(Math.PI/2))*Math.PI/2;if(Math.abs(yaw-r90)<.13)yaw=r90; // cerca de la cuadrícula de la ciudad, encaja
  _qy.setFromAxisAngle(ARRIBA,yaw);const g=manos.find(q=>q!==m&&q.giraF&&q.pad&&boton(q,1)&&!q.arma&&!q.poder);
  if(g&&!PLOMO.has(f.D.k)){const h=g.bola.getWorldQuaternion(new THREE.Quaternion());if(!f.g0){f.g0=h.clone().invert();f.gb=_qy.clone().multiply(f.gu);pulso(g,.3,30);}f.gu.copy(_qy).invert().multiply(h.multiply(f.g0)).multiply(f.gb);}
  else if(f.g0){f.g0=null;const w=_qy.clone().multiply(f.gu),E=new THREE.Euler().setFromQuaternion(w,'YXZ'),v=[E.x,E.y,E.z].map(x=>{const k=Math.round(x/(Math.PI/4))*Math.PI/4;return Math.abs(x-k)<.16?k:x;});w.setFromEuler(E.set(v[0],v[1],v[2],'YXZ'));f.gu.copy(_qy).invert().multiply(w);pulso(m,.3,30);}
  const q=f.q=(f.q||_qy.clone());_ql.copy(_qy).multiply(f.gu);q.slerp(_ql,g?1:Math.min(1,dt*18));
  const h=T.clone().multiplyScalar(.5),c=o.clone().addScaledVector(d,f.dis),w=rayar(o,d,f.dis+R*.6);f.pega=false;
  if(w&&w.distance<f.dis+R*.6&&!w.caja.copia?.fant){const n=caraDe(w,d),k=n.clone().applyQuaternion(q.clone().invert()),s=Math.abs(k.x)*h.x+Math.abs(k.y)*h.y+Math.abs(k.z)*h.z;if(w.distance<f.dis+s+.25){c.copy(w.point).addScaledVector(n,s+.002);f.pega=true;}}
  // que nunca te quede encima
  const qi=q.clone().invert(),li=new V();for(let k=0;k<60;k++){li.copy(c0).setY(c0.y-.6).sub(c).applyQuaternion(qi);if(Math.abs(li.x)>h.x+.45||Math.abs(li.y)>h.y+.95||Math.abs(li.z)>h.z+.45)break;const s=d.clone().setY(0);if(s.lengthSq()<.01)s.set(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo());c.addScaledVector(s.normalize(),.12+L*.01);}
  if(!w||w.caja.fijo||f.pega&&caraDe(w,d).y>.6){ // ni pegada a la cara: algo grande guarda su distancia aunque apuntes al piso cerca de ti. La palanca sí la acerca
    const A=Math.max(T.x,T.z),Dm=A>1.5?Math.min(f.dis,Math.sqrt(A*T.y/1.1)+A*.5):0,s=new V(c.x-c0.x,0,c.z-c0.z),l=s.length(),falta=Dm-l;
    if(falta>.02){if(l<.05)s.set(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo());s.normalize();const k=s.clone().applyQuaternion(qi),e=Math.abs(k.x)*h.x+Math.abs(k.y)*h.y+Math.abs(k.z)*h.z,v=rayar(c.clone().setY(Math.max(.6,c.y)),s,falta+e);c.addScaledVector(s,Math.max(0,Math.min(falta,v?v.distance-e-.02:falta)));}
  }
  { // ni enterrada: si la base baja del suelo que tiene debajo, se apoya en él
    const m=new V(0,1,0).applyQuaternion(qi),hy=Math.abs(m.x)*h.x+Math.abs(m.y)*h.y+Math.abs(m.z)*h.z,y0=Math.max(c.y,0)+Math.min(hy,1)+.1,u=rayar(new V(c.x,y0,c.z),ABAJO,hy+3);if(u&&!u.caja.copia?.fant&&c.y-hy<u.point.y){c.y=u.point.y+hy+.002;f.pega=true;}
  }
  if(dt>.002){f.vc=(f.vc||new V()).lerp(f.ca?c.clone().sub(f.ca).divideScalar(dt).clampLength(0,20):_cero,Math.min(1,dt*12));(f.ca=f.ca||new V()).copy(c);} // con qué velocidad lo mueves, por si lo lanzas
  f.c=f.c&&f.c.distanceTo(c)<8?f.c.lerp(c,Math.min(1,dt*20)):c;f.p=f.c.clone().sub(new V(0,h.y,0).applyQuaternion(q));return f;
}
let limpiando=false;
// Parte de la vista que tapa una caja (0 a 1), mirando por una cuadrícula de rayos dentro del campo de visión
const _vT=new V(),_oT=new V(),_qT=new THREE.Quaternion(),_qI2=new THREE.Quaternion();
function tapaVista(c,q,T){
  _qI2.copy(q).invert();_qT.copy(rig.quaternion).multiply(camera.quaternion).premultiply(_qI2);_oT.copy(cabeza()).sub(c).applyQuaternion(_qI2);const hx=T.x/2,hy=T.y/2,hz=T.z/2;let n=0;
  for(let i=0;i<10;i++)for(let j=0;j<9;j++){_vT.set((i-4.5)/4.5*1.19,(j-4)/4*1.11,-1).applyQuaternion(_qT);let a=0,b=1e9;for(const [o,d,h] of [[_oT.x,_vT.x,hx],[_oT.y,_vT.y,hy],[_oT.z,_vT.z,hz]]){if(Math.abs(d)<1e-6){if(Math.abs(o)>h)b=-1;continue;}const u=(-h-o)/d,v=(h-o)/d;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));}if(b>a)n++;}
  return n/90;
}
// ¿Dos cajas giradas se atraviesan? (ejes separadores)
function seCruzan(c1,h1,q1,c2,h2,q2){
  const e=q=>[new V(1,0,0).applyQuaternion(q),new V(0,1,0).applyQuaternion(q),new V(0,0,1).applyQuaternion(q)],A=e(q1),B=e(q2),d=c2.clone().sub(c1),a=[h1.x,h1.y,h1.z],b=[h2.x,h2.y,h2.z],L=[...A,...B];for(const x of A)for(const y of B){const z=x.clone().cross(y);if(z.lengthSq()>1e-4)L.push(z.normalize());}
  return L.every(n=>Math.abs(d.dot(n))<A.reduce((t,x,i)=>t+a[i]*Math.abs(x.dot(n)),0)+B.reduce((t,x,i)=>t+b[i]*Math.abs(x.dot(n)),0));
}
// La copia que estás colocando, ¿atraviesa algo que ya está ahí?
function cruzaAlgo(c,q,T){
  const h=T.clone().multiplyScalar(.47).subScalar(.02);h.set(Math.max(.01,h.x),Math.max(.01,h.y),Math.max(.01,h.z));const w=envoltura(h,q),b=new THREE.Box3(c.clone().sub(w),c.clone().add(w)),k=new V(),t=new V();
  for(const o of cajas){if(o.fijo||!b.intersectsBox(o))continue;if(o.giro?seCruzan(c,h,q,o.giro.c,o.giro.b.max,o.giro.q):seCruzan(c,h,q,o.getCenter(k),o.getSize(t).multiplyScalar(.5),_ident))return true;}
  const i=q.clone().invert();for(const o of cosas){if(o.tipo!=='barril'&&o.tipo!=='bola')continue;k.copy(o.obj.position).sub(c).applyQuaternion(i);if(Math.hypot(Math.max(0,Math.abs(k.x)-h.x),Math.max(0,Math.abs(k.y)-h.y),Math.max(0,Math.abs(k.z)-h.z))<(o.tipo==='bola'?1.3:.36))return true;}
  return false;
}
// ---------- V3: holograma para todo lo que todavía no está puesto ----------
const matHolo=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){vec3 N=normalize(n),W=normalize(v);float f=pow(1.-abs(dot(N,W)),2.),l=.45+.4*abs(N.y)+.15*abs(N.x);gl_FragColor=vec4(vec3(.25,1.,.85)*(l*.7+f*.7),.42+f*.4);}'});
function holo(f){f.obj.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.isShaderMaterial||o.isMesh&&!o.isInstancedMesh&&o.material!==matHolo&&!o.material.transparent)o.material=matHolo;});}
const visor={g:null,t:0,s:null,copia:null};
// ---------- Resalte: se ilumina la forma exacta que se va a copiar, en su sitio ----------
const RS={k:'',f:null,o:null,t:0,s:null};
function quitarResalte(){if(RS.f)RS.f.quitar();if(RS.o)scene.remove(RS.o);RS.f=RS.o=null;}
function resaltar(s){const D=s&&s.D,k=!D?'':D.k==='g'?'g'+D.i:D.k==='w'?'w'+D.i+D.z.join():s.o3?s.o3.uuid:'';RS.s=s;if(k===RS.k)return;RS.k=k;quitarResalte();RS.t=k?.12:0;}
function pasoResalte(dt){
  if(RS.t>0&&(RS.t-=dt)<=0&&RS.s){const s=RS.s,D=s.D; // espera un instante: no arma nada mientras barres la calle con la mano
    if(s.o3){const g=RS.o=new THREE.Group();s.o3.updateWorldMatrix(true,true);s.o3.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||!q.visible||q.material?.transparent||q.material?.isSpriteMaterial)return;const w=new THREE.Mesh(q.geometry,matHolo);w.matrixAutoUpdate=false;w.userData.de=q;g.add(w);});scene.add(g);}
    else if(D.k==='g'||D.k==='w'){const t=s.b.getSize(new V());if(Math.max(t.x,t.y,t.z)<=MAXOBJ+.5){const f=RS.f=hacerFigura(D);holo(f);f.F.value=.55;scene.add(f.obj);f.mover(f.c0.clone().setY(f.c0.y-f.T.y*.006),1.012);}}}
  if(RS.o)for(const w of RS.o.children){w.matrix.copy(w.userData.de.matrixWorld).multiply(_mR);w.matrixWorldNeedsUpdate=true;w.visible=w.userData.de.visible;}
}
const _mR=new THREE.Matrix4().makeScale(1.03,1.03,1.03);
function pasoCamara(m,a,dt){
  if(!visor.g){const g=visor.g=new THREE.Group();visor.marco=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:0x7dffe0,transparent:true,opacity:.95,fog:false}));visor.marco.renderOrder=11;
    visor.esq=new THREE.Group();const mE=new THREE.MeshBasicMaterial({color:0x7dffe0,depthTest:false,transparent:true,fog:false});for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])for(const v of [0,1]){const h=new THREE.Mesh(new THREE.BoxGeometry(v?.035:.26,v?.26:.035,.012),mE);h.renderOrder=11;h.position.set(x*(v?1:.87),y*(v?.87:1),0);visor.esq.add(h);}
    visor.t2=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false,transparent:true,fog:false}));visor.t2.renderOrder=12;visor.aro=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),basico('#7dffe0'));g.add(visor.marco,visor.esq,visor.t2,visor.aro);scene.add(g);}
  visor.uso=2;visor.t-=dt;const o=posMano(m),d=apunta(m);visor.g.visible=true;
  if(a.foto){const f=posarCopia(m,a,dt),g=f.fig;visor.t2.visible=visor.esq.visible=visor.aro.visible=false;visor.marco.visible=true;visor.marco.position.copy(f.c);visor.marco.quaternion.copy(f.q);visor.marco.scale.copy(g.T).addScalar(.02);visor.marco.material.color.set(f.g0?'#ffe27a':f.pega?'#8dffb0':'#7dffe0');if(!g.obj.parent)scene.add(g.obj);g.obj.visible=true;g.F.value=.30;g.mover(f.p,1,f.q);
    if(!f.holo){f.holo=true;if(!g.P||f.D.k==='g'&&OBJ[f.D.i]?.au)holo(g);}
    // si taparía más de un cuarto de la vista quedan solo los bordes; si atraviesa algo, avisa en ámbar
    {const v=tapaVista(f.c,f.q,g.T);f.tapa=v>(f.tapa?.16:.22);}
    if((f.rv=(f.rv||0)-dt)<0){f.rv=.09;const x=cruzaAlgo(f.c,f.q,g.T);if(x&&!f.cruza)roce(m,.25,40);f.cruza=x;}
    if(f.tapa)g.obj.visible=false;if(f.cruza){visor.marco.material.color.set('#ff9a2e');if(visor.n!=='!'){visor.n='!';visor.t2.material.map=texturaTexto('Se cruza con otra cosa','#ffb45a');visor.t2.material.needsUpdate=true;}
      const c=cabeza(),u=f.c.clone().sub(c),l=Math.min(3.2,u.length());visor.t2.visible=true;visor.t2.position.copy(c).addScaledVector(u.normalize(),l).add(new V(0,l*.16,0));visor.t2.scale.set(l*.36,l*.0675,1);esquivaMarcador(visor.t2);}
    if(m.lado==='right'&&boton(m,3)&&!m.tiraF){soltarFoto(a);son('suelta');avisar('Foto descartada');}m.tiraF=boton(m,3);resaltar(null);return;}visor.marco.quaternion.identity();
  visor.aro.visible=false;if(visor.t<0){visor.t=.07;visor.s=sujetoFoto(o,d,a.est);resaltar(visor.s);}const s=visor.s;pasoResalte(dt);visor.marco.visible=visor.t2.visible=visor.esq.visible=!!s;if(!s)return;
  const t=s.b.getSize(new V()),c=s.b.getCenter(new V()),ce=s.toque&&Math.max(t.x,t.y,t.z)>6?s.toque:c,ds=ce.distanceTo(cabeza()),k=Math.max(.05,Math.min(Math.max(t.x,t.y,t.z)*.6,ds*.30));visor.marco.position.copy(c);visor.marco.scale.set(t.x+.05,t.y+.05,t.z+.05);visor.marco.visible=Math.max(t.x,t.y,t.z)<30;
  visor.esq.position.lerp(ce,visor.esq.position.distanceTo(ce)>5?1:Math.min(1,dt*24));visor.esq.scale.setScalar(Math.max(ds*.045,Math.min(k,ds*.16)));visor.esq.lookAt(cabeza());
  if(visor.n!==s.n){visor.n=s.n;visor.t2.material.map=texturaTexto(s.n,'#7dffe0');}const q=visor.esq.scale.x;visor.t2.position.copy(visor.esq.position).add(new V(0,q*1.22,0));visor.t2.scale.set(ds*.30,ds*.056,1);esquivaMarcador(visor.t2);
}
const anguloRecto=d=>Math.round(Math.atan2(d.x,d.z)/(Math.PI/2))*Math.PI/2;
// Foto de verdad en el papel que sale de la cámara
function papelFoto(q){
  const f=q.fig,rt=f.rt=new THREE.WebGLRenderTarget(192,192),S=new THREE.Scene(),p=cabeza().add(new V(0,30,0)),c=new THREE.PerspectiveCamera(32,1,.02,60+f.T.length()*4),pa=f.obj.parent;let R;S.add(f.obj);f.obj.visible=true;f.F.value=0;f.mover(p,1);
  p.y+=f.T.y*.5;R=f.T.length()*.5;const de=q.D.k==='w'?(q.D.e==='x'?new V(q.D.s,.25,.5):q.D.e==='z'?new V(.5,.25,q.D.s):new V(.4,q.D.s,.5)):new V(.62,.42,.9);
  c.position.copy(p).add(de.normalize().multiplyScalar(Math.max(.2,R*3.7)));c.lookAt(p);c.updateMatrixWorld();const cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();
  fuera(()=>{renderer.setClearColor(0x86a9c8,1);renderer.setRenderTarget(rt);renderer.clear();renderer.render(S,c);renderer.setClearColor(cc,ca);});if(pa)pa.add(f.obj);else f.obj.removeFromParent();
  const v=document.createElement('canvas');v.width=128;v.height=152;const x=v.getContext('2d');x.fillStyle='#fdfaf2';x.fillRect(0,0,128,152);x.fillStyle='#26304f';x.textAlign='center';x.textBaseline='middle';let n=22;do{x.font='700 '+n+'px sans-serif';n--;}while(x.measureText(q.n).width>116&&n>9);x.fillText(q.n,64,134);
  const g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(.085,.101),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(v),side:THREE.DoubleSide,fog:false})),b=new THREE.Mesh(new THREE.PlaneGeometry(.075,.075),new THREE.MeshBasicMaterial({map:rt.texture,fog:false}));b.position.set(0,.0085,.0008);g.add(a,b);return g;
}
function soltarFoto(a){if(a.papel){a.obj.remove(a.papel);a.papel=null;}if(a.foto?.fig)a.foto.fig.quitar();a.foto=null;}
// ---------- La copia se vuelve real ----------
const copias=[],copiasU=[],vivasC=[];
function anotarCopia(e,D,p,an,q,eq,de,mia){
  e.dat={D,p,an,q,eq,de};for(let i=vivasC.length-1;i>=0;i--)if(!vivasC[i].ok())vivasC.splice(i,1);vivasC.push(e);
  const l=vivasC.filter(v=>v.dat.de===de),G=l.filter(v=>v.grande),f=new Set(G.slice(0,-1)),k=l.filter(v=>!f.has(v));k.slice(0,Math.max(0,k.length-3)).forEach(v=>f.add(v));
  if(!f.size)return;for(const v of f){vivasC.splice(vivasC.indexOf(v),1);v.quita();}if(mia)avisar(G.length>1?'Solo una copia grande a la vez: la anterior se deshace':'Máximo 3 copias: la más antigua se deshace');
}
function crearCopia(D,p,an,mia,eq,q0,de0){
  const duen=de0??(mia?miId:R?.id??0);
  const Q=(q0||new THREE.Quaternion().setFromAxisAngle(ARRIBA,an)).clone();if(PLOMO.has(D.k))Q.setFromAxisAngle(ARRIBA,an);
  p=p.clone();sello('luz',p.clone().setY(p.y+.12),ARRIBA,1.2,.7,'#7dffe0');fogonazo(p.clone().setY(p.y+.8),'#d8fff6',4,9,.3);for(let i=0;i<12;i++)fx({tp:11,p:p.clone().add(new V((Math.random()-.5)*1.6,Math.random()*1.8,(Math.random()-.5)*1.6)),c:i%2?'#7dffe0':'#ffffff',s:.12,vida:.45,vel:new V(0,2.4,0)});son('revela',p);
  const alto=y=>new V(0,y,0).applyQuaternion(Q).add(p);
  if(D.k==='x'){const o=crearSenuelo(p,an,D,mia,eq,1);anotarCopia({ok:()=>o.t>0&&senuelos.includes(o.sen),quita(){o.t=Math.min(o.t,.01);},o},D,p,an,Q,eq,duen,mia);return o;}
  if(D.k==='a'){if(!mia)return;const a=crearArma(D.t,0,-60,0);a.extra=true;a.trae=0;if(NUEVO[D.t])a.cargas=1;else if(D.ca!==undefined)a.cargas=D.ca;if(FUEGO[D.t]&&D.n!==undefined){a.n=D.n;a.mag=!!D.mg;a.vista=null;}armas.push(a);a.quieto=false;{const f=figura(D);f.mover(p,1,Q);a.obj.position.copy(f.obj.position);a.obj.quaternion.copy(Q);f.quitar();}a.flota=!D.cae;a.vel.fromArray(D.v0||[0,0,0]);if(D.cae)a.sim=.001;return a;}
  if(D.k==='m'){const c=crearMunicion(D.t,alto(.2),true,D.ba);D.id=c.nid=D.id||'M'+TOK+(++nItem);if(D.cae)c.vy=0;return;}
  if(D.k==='f'){if(mia){const c=frutaExtra(alto(.11));if(D.cae)c.vuela=new V().fromArray(D.v0||[0,0,0]);}return;}
  if(D.k==='p'){const o=new THREE.Group().add(esfera(D.t,.13)),r=rotulo(NOMBRE[D.t],'#ffffff',1);o.position.copy(alto(.15));r.position.y=.42;o.add(r);scene.add(o);D.id=D.id||'P'+TOK+(++nItem);const q={tipo:D.t,obj:o,t:0,y:p.y+.15,rot:r,extra:true,nid:D.id};poderes.push(q);objHab.push({t:40,paso(){},fin(){scene.remove(o);const i=poderes.indexOf(q);if(i>=0)poderes.splice(i,1);}});return;}
  if(D.k==='d'){if(mia)crearDon(D.t,alto(.23),true);return;}
  if(D.k==='cp'){if(mia)soltarCapsula(p);return;}
  if(D.k==='u'){const q=crearIngenio(D.t,p.clone().setY(p.y+(INGENIOS[D.t].copiaY||0)),INGENIOS[D.t].solidos?Math.round(an/1.5708)*1.5708:an,1,true,{...(D.id?{id:D.id}:{}),par:D.par,...(D.co?{col:new THREE.Color(D.co)}:{})});D.id=q.id;copiasU.push(q);const o={t:60,paso(){if(!ingenios.includes(q))this.t=0;},fin(){if(ingenios.includes(q))quitarIngenio(q);const i=copiasU.indexOf(q);if(i>=0)copiasU.splice(i,1);}};objHab.push(o);anotarCopia({ok:()=>ingenios.includes(q)&&o.t>0,quita(){o.t=0;},o},D,p,an,Q,eq,duen,mia);return q;}
  if(D.k==='b'){const b=crearBarril(D.t,p,true,D.id);b.obj.position.copy(alto(.5));b.obj.quaternion.copy(Q);b.casa.copy(b.obj.position);D.id=b.id;
    if(D.cae){const L=soltarCuerpo({h:new V(.335,.49,.335),cil:true,metal:true,c:b.obj.position.clone(),q:Q.clone(),v:new V().fromArray(D.v0||[0,0,0]),mia,id:D.id,yo:b,vivo:()=>cosas.includes(b)&&!b.fin,mueve(L){b.obj.position.copy(L.c);b.obj.quaternion.copy(L.q);b.casa.copy(L.c);Q.copy(L.q);p.set(0,-.5,0).applyQuaternion(L.q).add(L.c);},duerme(){D.z=1;D.v0=undefined;},despierta(){D.z=0;}});if(D.z)dormirL(L);}
    anotarCopia({ok:()=>cosas.includes(b)&&!b.fin,quita(){deshacerCosa(b);}},D,p,an,Q,eq,duen,mia);return;}
  if(D.k==='o'){const b=crearBola(p,true,undefined,D.id);D.id=b.id;if(D.cae)b.v.fromArray(D.v0||[0,0,0]);else b.fija=true;anotarCopia({ok:()=>cosas.includes(b)&&!b.fin,quita(){deshacerCosa(b);},p:()=>b.obj.position.clone().setY(b.obj.position.y-1.35)},D,p,an,Q,eq,duen,mia);return;}
  // el resto dura un rato
  if(D.k==='g'&&!OBJ[D.i])return;const f=hacerFigura(D),C={f,s:{n:D.n||'Copia',D},cj:[],mia};scene.add(f.obj);C.de=duen;copias.push(C);
  C.vida=D.k==='w'?3:Math.max(f.T.x,f.T.y,f.T.z)>9?6:Math.max(f.T.x,f.T.y,f.T.z)>2?2:1;let nac=0,listo=false,extra=null,libre=null;const esAuto=D.k==='g'&&OBJ[D.i].n==='Auto',nom=D.k==='g'?OBJ[D.i].n:'';
  if(esAuto){const S=C.ced=nuevaCeda();S.c=p.clone();S.hx=f.T.x/2;S.hz=f.T.z/2;S.hy=f.T.y;S.piso=.5;S.an=0;S.gr=!!OBJ[D.i].au?.v;S.pinta=()=>{};}
  const solido=()=>{listo=true;if(C.ced&&!D.cae){C.ced.y.v-=.9;ceden.add(C.ced);}
    if(f.P){const L=f.P.map(b=>({b,or:b.corte||b.orig||(b.orig=cuna(b))})).map(q=>({...q,v:q.or.s[0]*q.or.s[1]*q.or.s[2]})).sort((a,b)=>b.v-a.v).slice(0,Math.max(f.T.x,f.T.y,f.T.z)>9?46:26);for(const {b,or} of L){if(Math.max(...or.s)<.12)continue;
      const h=new V(...or.s.map(v=>Math.max(.025,v/2))),c=new V(...or.c).sub(f.c0).applyQuaternion(Q).add(p),w=envoltura(h,Q),q=caja(c.x,c.y,c.z,w.x*2,w.y*2,w.z*2,b.color,false,true,true),R=b.red&&!b.corte?b.red:null;q.fijo=false;q.oculto=true;q.temporal=true;q.tipo=b.tipo;q.copia=C;girarCaja(q,c,Q,h,R&&{r:R.r,m:R.m,ch:R.ch,cx:R.cx-or.c[0],cz:R.cz-or.c[2],hx:R.hx,hz:R.hz});C.cj.push(q);}}
    {const el={Auto:'gasolina','Árbol':'planta',Arbolito:'planta',Farola:'rayo',Fuente:'agua'}[nom];if(el){const e={el,p:p.clone(),r:Math.max(.9,Math.max(f.T.x,f.T.z)*.6),extra:true};entorno.push(e);extra=()=>{const i=entorno.indexOf(e);if(i>=0)entorno.splice(i,1);};C.vive=()=>!e.usado;}}
    if(nom==='Hidrante'){const h={tipo:'hidrante',id:'x'+(++nCap),obj:new THREE.Object3D(),r:.4,extra:true,golpe(){if(!h.fin)abrirHidrante(h,true);}};h.obj.position.copy(alto(.4));cosas.push(h);extra=()=>{const i=cosas.indexOf(h);if(i>=0)cosas.splice(i,1);};C.vive=()=>!h.fin;}
    if(D.k==='cn'){scene.remove(f.obj);const c=crearCanon(p.x,p.z,an,true,1);c.g.position.y=p.y;extra=()=>{scene.remove(c.g);const i=canones.indexOf(c);if(i>=0)canones.splice(i,1);};}
    if(D.k==='i'){const q={g:f.obj,x:p.x,z:p.z,y:p.y,r:1.55,t:0,copia:true};impulsos.push(q);extra=()=>{const i=impulsos.indexOf(q);if(i>=0)impulsos.splice(i,1);};}
    if(D.k==='r'){const h=f.s*1.45,q={x:p.x,z:p.z,y:p.y+h,r:Math.max(.55,f.s*1.05),w:-1};rebotes.push(q);extra=()=>{const i=rebotes.indexOf(q);if(i>=0)rebotes.splice(i,1);};}
    
    if(nom==='Árbol'&&mia)frutaExtra(alto(f.T.y+.2)).vuela=new V(.8,2,.6);
    if(esAuto&&!D.cae){const q=alto(.3);son('bloque',q);son('metal',q,1,.6);onda(q,'#c8d4e4',2.6);marcar('tierra',q,1.4);for(let i=0;i<10;i++){const a=i*.63;fx({tp:8,p:q.clone().add(new V(Math.cos(a),0,Math.sin(a))),c:'#b9b0a4',s:.5,s1:1.7,vida:.8,vel:new V(Math.cos(a)*4,.8,Math.sin(a)*4),a:.55,add:0});}if(mia){golpeBase(q,2.6,40,new Set(),false,0);empujarBots(q,3,8);}}};
  if(D.cae){const h=f.T.clone().multiplyScalar(.5);libre=soltarCuerpo({h,c:alto(h.y),q:Q.clone(),v:new V().fromArray(D.v0||[0,0,0]),mia,id:D.id,yo:C,metal:nom!=='Banco'&&nom!=='Jardinera'&&nom!=='Puesto de mercado',vivo:()=>C.o.t>0&&copias.includes(C),cae(){C.o.t=0;},
    mueve(L){Q.copy(L.q);p.set(0,-h.y,0).applyQuaternion(L.q).add(L.c);if(C.ced&&L.imp>1.2){C.ced.y.v-=Math.min(1.2,L.imp*.16);C.ced.rx.v+=(Math.random()-.5)*.2;ceden.add(C.ced);}},duerme(){D.z=1;D.v0=undefined;},
    despierta(){D.z=0;if(!listo)return;listo=false;const l=C.cj.splice(0);for(const b of l)if(!b.ido)quitarCaja(b);extra?.();extra=null;C.vive=null;}});if(D.z)dormirL(libre);}
  C.o={t:sandbox?180:45,paso(t,dt){nac=Math.min(1,nac+dt*3.4);const e=1-Math.pow(1-nac,3);if(!listo&&nac>=1&&(!libre||libre.quieto))solido();const u=e*(1+.06*Math.sin(nac*3.14));f.F.value=Math.max(0,.6*(1-nac));f.mover(p,Math.max(.01,u)*Math.min(1,this.t*3),Q);if(C.ced){const S=C.ced;S.c.copy(p);S.recto=listo&&Q.x*Q.x+Q.z*Q.z<.01;S.an=2*Math.atan2(Q.y,Q.w);if(ceden.has(S)){const w=f.obj.children[0];w.scale.y*=1+S.y.x/1.3;w.quaternion.multiply(_qI.setFromEuler(_eI.set(S.gr?S.rz.x:S.rx.x,0,S.gr?-S.rx.x:S.rz.x)));}}if(D.k==='q'){f.obj.position.y+=Math.sin(t*2)*.05;if(!C.cura&&ESPECIES[D.e].n==='Ciervo espiritual')for(const m of manos)if(m.pad&&posMano(m).distanceTo(f.obj.position.clone().add(new V(0,.7,0)))<.6){C.cura=1;curar(20);pulso(m,.4,90);son('santuario',p,.6);}}
      if(nom==='Farola'&&listo)luz(alto(f.T.y*.92),'#ffd9a0',2.4,7);if(listo&&(C.cj.some(b=>b.ido)||C.vive&&!C.vive()))this.t=0;},
    fin(){f.quitar();extra?.();for(const b of C.cj)if(!b.ido)quitarCaja(b);const i=copias.indexOf(C);if(i>=0)copias.splice(i,1);if(limpiando)return;const c=alto((f.T?.y||1)*.5);for(let k=0;k<12;k++)fx({tp:k%3?11:8,p:c.clone().add(alAzar(.5)),c:k%2?'#7dffe0':'#ffffff',s:.14,s1:k%3?0:.8,vida:.5,vel:alAzar(2.4),g:3});son('burbuja_pop',c,.7);}};objHab.push(C.o);anotarCopia({ok:()=>copias.includes(C)&&C.o.t>0,quita(){C.o.t=0;},grande:Math.max(f.T.x,f.T.y,f.T.z)>9,o:C.o},D,p,an,Q,eq,duen,mia);return C;
}
function deshacerCosa(b){b.fin=true;const i=cosas.indexOf(b);if(i>=0)cosas.splice(i,1);scene.remove(b.obj);const c=b.obj.position;for(let k=0;k<8;k++)fx({tp:11,p:c.clone().add(alAzar(.4)),c:'#7dffe0',s:.12,vida:.4,vel:alAzar(2)});son('burbuja_pop',c,.6);}
function crearSenuelo(p,an,clase,mia,eq,esc=1){
  const C=cuerpoDe(clase),g=new THREE.Group();g.add(C.torso);C.cab.position.y=C.hy||1.64;g.add(C.cab);const ps=[-1,1].map(l=>{const q=C.pierna();q.position.set(.12*l,.7,0);g.add(fundir(q));return q;});for(const l of [-1,1]){const q=C.brazo(l);q.position.set((C.bx||.3)*l,C.by||1.33,0);if(l>0)q.rotation.x=-1.5;g.add(fundir(q));}fundir(C.torso);fundir(C.cab);g.position.copy(p);g.rotation.y=an;g.scale.setScalar(esc);scene.add(g);
  const s={p:p.clone().setY(p.y+1.2),eq,golpe(){if(o.t>.2)o.t=.05;}},v=new V(Math.sin(an),0,Math.cos(an));senuelos.push(s);let vy=0;
  const o={t:8,sen:s,paso(t,dt){ps[0].rotation.x=Math.sin(t*9)*.6;ps[1].rotation.x=-Math.sin(t*9)*.6;g.position.addScaledVector(v,2.6*dt);vy-=12*dt;g.position.y+=vy*dt;const q=g.position.clone();q.y+=.45;const n=chocar(q,.42);if(n){g.position.set(q.x,q.y-.45,q.z);if(n.y>.5)vy=0;else v.applyAxisAngle(ARRIBA,1.3);}g.rotation.y=Math.atan2(v.x,v.z);s.p.copy(g.position).setY(g.position.y+1.2);p.copy(g.position);if(Math.random()<.12)fx({tp:14,p:s.p.clone().add(alAzar(.5)),c:'#7dffe0',s:.12,vida:.3});},
    fin(){senuelos.splice(senuelos.indexOf(s),1);scene.remove(g);confeti(s.p,34);onda(s.p,'#7dffe0',3);son('burbuja_pop',s.p);if(mia){golpeBase(s.p,3,22,new Set(),false,0);empujarBots(s.p,3.2,8);}}};objHab.push(o);return o;
}
// Árbol completo, igual a los de la ciudad, que se retira solo
function arbolTemporal(p,dur=24){
  const V0=['#3f8a4f','#4f9a5a','#2f6f45'],c=V0[Math.floor(Math.random()*3)],B=[caja(p.x,p.y+1.4,p.z,.4,2.8,.4,'#6b4a2b',false,true,true)],h=caja(p.x,p.y+3.6,p.z,2.4,1.8,2.4,c,false,true,true);h.oculto=true;B.push(h);B.forEach(b=>b.temporal=true);
  const D=[[0,3.7,0,2.5,1.9],[.75,3.3,.4,1.5,1.2],[-.7,3.35,-.45,1.6,1.3],[.35,4.5,-.4,1.6,1.3],[-.4,4.4,.45,1.5,1.2],[.1,5,0,1.1,.9]].map(([a,y,b,t,al],i)=>{const q=deco(p.x+a,p.y+y,p.z+b,t,al,t,i>2?'#6fc27a':i%2?'#3f8a4f':c);q.esf=true;q.sector.sucio=true;return q;}),e={el:'planta',p:p.clone(),r:1.8};entorno.push(e);
  const hojas=n=>{for(let i=0;i<n;i++)fx({tp:3,p:p.clone().add(new V((Math.random()-.5)*2.6,2.6+Math.random()*2.4,(Math.random()-.5)*2.6)),c:i%2?'#6fc27a':'#4f9a5a',s:.16,vida:1.6,vel:alAzar(2.5),g:2.4,add:0});};hojas(18);
  objHab.push({t:dur,paso(){if(!cajas.includes(B[0]))this.t=Math.min(this.t,.01);},fin(){B.forEach(b=>{if(cajas.includes(b))quitarCaja(b);});for(const q of D){let i=decos.indexOf(q);if(i>=0)decos.splice(i,1);i=q.sector.decos.indexOf(q);if(i>=0)q.sector.decos.splice(i,1);q.sector.sucio=true;}const i=entorno.indexOf(e);if(i>=0)entorno.splice(i,1);hojas(14);}});
}
// Árbol y muro que coloca el Sandbox
function revelar(k,p,an,f,mia,eq){
  sello('luz',p.clone().setY(p.y+.12),ARRIBA,1.6,.8,'#7dffe0');son('revela',p);
  if(k==='arbol'){arbolTemporal(p);if(mia)for(const s of [-1,1])frutaExtra(p.clone().add(new V(s*.9,1.3,.5)));}
  else{const c=Math.abs(Math.cos(an))>.7,w=c?4.4:.7,z=c?.7:4.4,ob=f.caja,co=f.color||'#8f949c',b=Object.assign(caja(p.x,p.y+1.7,p.z,w,3.4,z,co,!!(ob?ob.ventanas:f.ven),true,true),{temporal:true});if(ob){b.tipo=ob.tipo;b.auto=ob.auto;}b.orig=ob&&f.p?{c:[p.x,p.y+1.7,p.z],s:[w,3.4,z]}:undefined;emitir('tierra',p.clone().setY(p.y+.4),10,6);son('muralla',p,.7);objHab.push({t:16,paso(){},fin(){if(cajas.includes(b)){quitarCaja(b);emitir('tierra',p.clone().setY(p.y+1.5),14,6);son('roca',p);}for(const q of cajas.filter(q=>q.orig===b.orig&&b.orig))quitarCaja(q);}});}
}
// Volumen con esquinas curvas como malla suelta
function mallaRed(w,h,d,r,m){const s=new THREE.Shape(),a=w/2,b=d/2;r=Math.min(r,a,b);s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);return new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5}).rotateX(Math.PI/2).translate(0,h/2,0),m);}
const matAuto=c=>c==='#1b2238'?fis(c,.2,.08):c==='#15171c'?fis(c,0,.9):c==='#fff6d8'||c==='#ff3344'?fis(c,0,.3,1.4):fis(c,c==='#a4a9b1'||c==='#2b3040'?.8:.4,.3);
function piezaAuto(w,h,d,c,r,g){const m=matAuto(c);if(g){const e=w<d;return new THREE.Mesh(e?new THREE.CylinderGeometry(h/2,h/2,w,18).rotateZ(Math.PI/2):new THREE.CylinderGeometry(h/2,h/2,d,18).rotateX(Math.PI/2),m);}return r?mallaRed(w,h,d,r,m):new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);}
