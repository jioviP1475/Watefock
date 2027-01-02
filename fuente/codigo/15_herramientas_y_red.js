// ---- 2. Tabla Estelar ----
// Palanca izquierda: moverte hacia donde quieras respecto a tu mirada. Gatillo: volar directo a donde apunta la mano.
// Palanca derecha arriba o abajo: altura. Agarre: bajarse. Las paredes se suben solas y las cornisas se rodean.
function bajarTabla(){const T=tabla;T.t=0;if(T.a){esperar('tabla',NUEVO.tabla.cd);T.a.obj.visible=true;T.a=null;}vuelta=null;if(T.o&&T.o.visible){T.o.visible=false;if(T.es)T.es.vivo=false;T.es=null;onda(T.o.position,'#39d5ff',1.6);son('suelta');vel.multiplyScalar(.75);vel.y=Math.max(vel.y,2.5);}}
function subirTabla(m,a){const T=tabla;T.t=DUR_TABLA;T.m=m;T.a=a;T.vistos.clear();T.h=.45;T.sol=false;T.d=new V(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo());T.v=vel.clone().multiplyScalar(.6);T.al=0;T.inc=0;vuelta=null;son('tabla');manos.forEach(o=>{o.ancla=null;soltarRed(o);pulso(o,.5,90);});onda(cabeza().setY(cabeza().y-1.3),'#39d5ff',2.4);avisar('Palanca izquierda: moverte · Gatillo: volar a donde apuntas');}
const palanca=(l,e)=>{const m=manos.find(q=>q.lado===l),v=m?.pad?.axes[e]||0;return Math.abs(v)<.14?0:(Math.abs(v)-.14)/.86*Math.sign(v);};
function pasoTabla(dt){
  const T=tabla;if(T.t<=0){if(T.o&&T.o.visible||T.a)bajarTabla();return;}
  T.t-=dt;if(T.t<=0||!T.m?.pad||T.m.arma!==T.a)return bajarTabla();
  if(!T.o){const b=modelo('tabla');b.rotation.set(0,-Math.PI/2,0);const q=new THREE.Group();q.add(b);q.rotation.set(-Math.PI/2,0,Math.PI);q.scale.setScalar(1.9);T.o=new THREE.Group();T.o.rotation.order='YXZ';T.o.add(q);scene.add(T.o);}
  T.a.obj.visible=false;manos.forEach(o=>o.ancla=null);enSuelo=0;
  const c=cabeza(),m=T.m;if(!boton(m,0))T.sol=true;const gas=T.sol&&boton(m,0),g=giroCuerpo(),px=palanca('left',2),py=palanca('left',3),al=-palanca('right',3);
  // hacia dónde
  const q=new V(px,0,py).applyAxisAngle(ARRIBA,g).clampLength(0,1).multiplyScalar(13);if(gas)q.copy(apunta(m)).multiplyScalar(17);
  const hor=q.clone().setY(0),vh=hor.length(),dir=vh>.3?hor.clone().divideScalar(vh):null;
  // altura sobre lo que hay debajo, mirando un poco adelante para no chocar con autos ni bordillos
  let piso=-1;for(const f of [0,1.1,2.2]){const o=c.clone();if(dir)o.addScaledVector(dir,f);const b=rayar(o,new V(0,-1,0),60);if(b)piso=Math.max(piso,b.point.y);if(!dir)break;}if(piso<0)piso=0;
  // cerca del suelo sigue el terreno; en lo alto se queda a la altura donde la dejaste
  if(gas||T.gasA){T.h=THREE.MathUtils.clamp(c.y-1.5-piso,.45,60);T.ya=c.y;}else{T.h=THREE.MathUtils.clamp(T.h+al*8*dt,.45,60);if(T.alto)T.ya+=al*8*dt;}
  const alto=T.h>2.5;if(alto&&!T.alto)T.ya=c.y;if(!gas&&T.alto&&T.ya-1.5-piso<2.5)T.h=Math.max(.45,Math.min(2.5,T.ya-1.5-piso));T.alto=alto;T.gasA=gas;
  if(!gas)q.y=THREE.MathUtils.clamp(((alto?Math.max(T.ya,piso+1.95):piso+T.h+1.5)-c.y)*6,-9,10);else if(c.y-1.5<piso+.45)q.y=Math.max(q.y,(piso+.5+1.5-c.y)*6);
  // paredes: nunca se mete en ellas; si empujas contra la fachada, sube
  let sube=false;if(dir){let w=null;const L=1.15+vh*.16;for(const y of [.1,-.6,-1.3]){const h=rayar(c.clone().setY(c.y+y),dir,L);if(h&&!h.caja.fijo&&(!w||h.distance<w.distance))w=h;}
    if(w){const n=caraDe(w,dir),k=-dir.dot(n);if(Math.abs(n.y)<.5){const d=w.distance*k,entra=-q.dot(n),lim=(d-.80)*5;if(entra>lim){q.addScaledVector(n,entra-lim);if(k>.42||gas&&k>.3){sube=true;T.n=n;q.y=Math.max(q.y,11*k);T.h=.45;}}}}}
  if(sube&&!vuelta){const u=rayar(c,ARRIBA,.9);if(u)librar(T.n);}
  if(vuelta){pasoVuelta(dt);T.v.copy(vel);sube=true;}else{T.v.lerp(q,Math.min(1,dt*(q.lengthSq()<1?5.5:sube?9:6.5)));vel.copy(T.v);}
  // la tabla bajo los pies, inclinada según cómo te mueves
  const p=c.clone();p.y-=1.52;T.o.visible=true;T.o.position.lerp(p,T.o.position.distanceTo(p)>3?1:.8);const rh=Math.hypot(vel.x,vel.z);if(sube&&T.n)T.d.lerp(T.n.clone().negate(),Math.min(1,dt*10));else if(rh>1.5)T.d.lerp(new V(vel.x/rh,0,vel.z/rh),Math.min(1,dt*8));if(T.d.lengthSq()>.01)T.d.normalize();
  const yaw=Math.atan2(T.d.x,T.d.z);let gi=yaw-(T.y0??yaw);gi=Math.atan2(Math.sin(gi),Math.cos(gi));T.y0=yaw;T.al+=(THREE.MathUtils.clamp(gi/dt*.12,-.5,.5)-T.al)*Math.min(1,dt*7);T.inc+=((sube?-1.05:THREE.MathUtils.clamp(-vel.y*.06,-.55,.45))-T.inc)*Math.min(1,dt*8);T.o.rotation.set(T.inc,yaw,-T.al);
  if(!T.es)T.es=crearEstela('#39d5ff',.26,()=>T.o.position,26,.45);luz(p,'#39d5ff',3,8);
  if(rh+Math.abs(vel.y)>4&&Math.random()<.8)fx({tp:11,p:p.clone().addScaledVector(T.d,-.6).add(alAzar(.2)),c:Math.random()<.4?'#ffffff':'#5fe0ff',s:.13,vida:.4,vel:vel.clone().multiplyScalar(-.25).add(alAzar(1))});if(c.y-1.5-piso<1.2&&rh>6&&Math.random()<.35)fx({tp:8,p:p.clone().setY(piso+.15),c:'#c9d4e4',s:.35,s1:1.3,vida:.55,vel:alAzar(1.4).setY(.7),a:.35,add:0});
  if(rh>7){const q2=c.clone().setY(c.y-.9),v=new Set();for(const [k,t] of T.vistos)if(relojJuego-t<1.2)v.add(k);const n=v.size;golpeBase(q2,1.35,24,v,false,0);if(v.size>n){for(const k of v)if(!T.vistos.has(k)||relojJuego-T.vistos.get(k)>1.2)T.vistos.set(k,relojJuego);empujarBots(q2,1.6,11);son('golpe',q2);manos.forEach(o=>pulso(o,.6,70));}}
  if(T.t<2.5&&Math.floor(T.t*2)!==Math.floor((T.t+dt)*2))son('tic');
}
// ---- 3. Tambor Vital ----
const RITMO=.72;
function pasoTambor(m,a,dt){
  const o=manos.find(q=>q!==m);if(!a.aro){a.aro=new THREE.Mesh(new THREE.TorusGeometry(.1,.004,6,36),basico('#8dffb0'));a.aro.position.set(0,.09,-.18);a.aro.rotation.x=Math.PI/2+.25;a.obj.add(a.aro);a.fase=0;a.racha=0;}
  a.fase+=dt/RITMO;if(a.fase>=1){a.fase-=1;if(a.racha>0)roce(m,.12,18);}const f=a.fase,cer=Math.min(f,1-f)*RITMO;a.aro.scale.setScalar(.35+1.35*(1-f));a.aro.material=basico(cer<.15?'#ffffff':'#8dffb0');
  if(!o||a.espera>0)return;const cp=new V(0,.085,-.19).applyQuaternion(a.obj.quaternion).add(a.obj.position),p=posMano(o),n=new V(0,.97,.25).applyQuaternion(a.obj.quaternion),v=o.vel.clone().sub(m.vel);
  const cerca=p.distanceTo(cp)<.2;if(cerca&&v.dot(n)<-.9&&!a.dentro){a.dentro=true;golpeTambor(m,o,a,cp,cer<.17);}else if(!cerca||v.dot(n)>.1)a.dentro=false;
}
function golpeTambor(m,o,a,p,bien){
  a.racha=bien?a.racha+1:0;const n=bien?Math.min(12,5+a.racha*2):3,r=9;son('tambor',null,bien?1:.7,bien?1:.88);if(bien)son('tambor_bien',null,.6,1+Math.min(4,a.racha)*.06);pulso(o,bien?1:.5,bien?90:40);pulso(m,.5,50);onda(p,bien?'#8dffb0':'#9aa4b8',bien?2.6:.9);
  for(let i=0;i<(bien?10:3);i++)fx({tp:i%3?0:3,p:p.clone().add(alAzar(.15)),c:i%2?'#8dffb0':'#fff2b0',s:.1,vida:.9,vel:alAzar(1.2).add(new V(0,1.3,0))});
  if(vida<250){curar(n);flotar(p.clone().add(new V(0,.25,0)),'+'+n,'#8dffb0',.25,.8);}enviar({t:'cu',p:A2(cabeza()),r,n});
  if(bien&&a.racha%4===0){const c=cabeza().setY(cabeza().y-.7);onda(c,'#ffe27a',6);son('onda',c);empujarBots(c,6,11);golpeBase(c,5,14,new Set(),false,0);flotar(p.clone().add(new V(0,.45,0)),'¡Ritmo x'+a.racha+'!','#ffe27a',.35,1);}
  gastarUso(m,a,(usosDe(a)-1)%6===0?15:undefined);if(a.cargas>0)avisar((bien?'¡A ritmo! ':'Fuera de ritmo. ')+'Quedan '+a.cargas+(a.cargas%6===0?'\nDescansa 15 s':''));
}
// ---- 4. Imán Caótico ----
function marcarIman(o,d){
  const ray=new THREE.Ray(o,d),ap=(p,r)=>{const s=p.clone().sub(o),l=s.length();return l<34&&s.dot(d)>0&&ray.distanceToPoint(p)<r+l*.03&&!rayar(o,s.divideScalar(l),l-.6);};
  for(const b of botsE())if(ap(centroBot(b),.6))return {k:b,b,p:()=>centroBot(b)};for(const r of rivales())if(ap(r.g.position,.6))return {k:r,r,p:()=>pechoR(r)};
  for(const e of entorno)if(e.el==='gasolina'&&!e.usado&&ap(e.p.clone().setY(.9),1.6))return {k:e,e,p:()=>e.p.clone().setY(1)};
  const w=rayar(o,d,40);if(w)return {k:w.caja,s:w.caja,p:()=>w.point.clone(),pt:w.point.clone(),n:d.clone().negate()};return null;
}
function unir(a,b){
  const pa=a.p(),pb=b.p();envObj('iman',{p:A2(pa),d:A2(pb)});efectoIman(pa,pb);
  const mitad=pa.clone().lerp(pb,.5),choque=(p,d,h)=>{explosion(p,'#ff5a7a',4.4);golpeBase(p,3.8,d,new Set(),false,h);son('explosion',p);};
  const lanza=(q,meta,otro)=>{ // cada polo viaja hacia el otro
    const v=meta.clone().sub(q.p()),l=v.length();if(l<.1)return;v.normalize();
    if(q.b){q.b.congelado=1.2;q.b.vel.y=5;volando.push({b:q.b,v:v.multiplyScalar(Math.min(30,14+l)).add(new V(0,3.5,0)),t:1.6});}
    else if(q.r)conR(q.r,()=>golpear(22,v.multiplyScalar(Math.min(20,9+l*.6)).add(new V(0,3,0))));
    else if(q.e){const g=levantarAuto(q.e);if(g){lanzarMasa(g,v.multiplyScalar(24).add(new V(0,2.5,0)),1.4,48,'auto',true);enviar({t:'a',k:'masa',p:g.position.toArray(),d:v.toArray(),c:'auto'});}}
    else if(q.s&&!q.s.fijo){romper(q.pt,1.9);enviar({t:'x',p:q.pt.toArray(),r:1.9});const o=roca(.75,colorVivo(q.s.color,q.s.tipo),(MUNDOS[aqui()].t[q.s.tipo]||[0,0,1])[2]);lanzarMasa2(o,q.pt.clone().addScaledVector(v,1.2),v.clone().multiplyScalar(22));}
  };
  luego(.55,()=>{const x=a.b||a.r||a.e||a.s&&!a.s.fijo,y=b.b||b.r||b.e||b.s&&!b.s.fijo;son('iman_une',mitad);const m2=x&&y?a.p().lerp(b.p(),.5):null;if(x)lanza(a,y?m2:b.p());if(y)lanza(b,x?m2:a.p());if(!x&&!y)choque(mitad.setY(mitad.y+.6),30,1.5);else if(m2)luego(Math.min(1.1,pa.distanceTo(pb)*.5/20+.1),()=>choque(m2,26,1.6));});
}
function lanzarMasa2(o,p,v){o.position.copy(p);scene.add(o);lanzarMasa(o,v,.7,38,'roca',true);}
function efectoIman(pa,pb){son('iman_une',pa,.7);const arc=[0,1,2].map(i=>{const t=new THREE.Mesh(tubo,matArco(i%2?'#5a9aff':'#ff5a7a'));t.frustumCulled=false;scene.add(t);return t;});objHab.push({t:.8,paso(t){arc.forEach((o,i)=>{const a=pa.clone().add(alAzar(.25)),b=pb.clone().add(alAzar(.25));estirar(o,a,b);o.scale.x=o.scale.z=1.4+i*.8;});for(const [p,c] of [[pa,'#ff5a7a'],[pb,'#5a9aff']]){luz(p,c,5,10);if(Math.random()<.8)fx({tp:11,p:p.clone().add(alAzar(1.4)),c,s:.14,vida:.3,vel:alAzar(1)});}},fin(){arc.forEach(o=>scene.remove(o));}});}
// ---- 5. Dado del Destino ----
const CARAS=['Lluvia de pianos','Todo recargado','Festín de frutas','Suelo saltarín','Cambio de lugar','¡Premio!'];
function lanzarDado(m,a,v){if(m)m.arma=null;a.dueno=null;a.quieto=false;a.rueda={t:0,m,q:0};a.vel.copy(v);son('dado',a.obj.position);if(m)pulso(m,.6,60);}
function pasoDado(a,dt){
  const r=a.rueda;r.t+=dt;const p=a.obj.position;a.obj.rotation.x+=dt*(a.vel.length()*2+2);a.obj.rotation.z+=dt*(a.vel.length()*1.4);if(r.t>.1){const n=chocar(p.clone(),.1);if(n&&r.t-r.q>.12&&a.vel.length()>1){r.q=r.t;son('dado',p);}}
  luz(p,'#ffe14f',2,6);if(Math.random()<.5)fx({tp:14,p:p.clone().add(alAzar(.12)),c:'#ffe14f',s:.1,vida:.3});if(r.t<1.5&&!(r.t>.7&&a.vel.length()<1.2))return;
  a.rueda=null;const c=a.trampa??Math.floor(Math.random()*6);a.trampa=undefined;const q=p.clone();fortuna(c,q,true,yo.eq);envObj('dado',{p:A2(q),n:c});a.obj.rotation.set(0,0,0);gastarUso(null,a);
  if(a.cargas>0){const o=r.m&&!r.m.arma&&!r.m.poder&&!r.m.disco?r.m:null;a.vel.set(0,3,0);if(o)luego(.5,()=>{if(!a.dueno&&!a.puesto&&!o.arma&&!o.poder&&!o.disco){tomar(o,a);avisar('El dado vuelve: '+a.cargas+(a.cargas===1?' tirada':' tiradas'));}});}
}
// Habilidades listas y cargadores llenos para todos
function todoListo(){for(const k in recarga)recarga[k]=0;for(const a of armas)if((a.dueno||a.funda)&&FUEGO[a.tipo]){const n=Math.min(FUEGO[a.tipo].cap-a.n,quedan(a.tipo));if(n<=0)continue;gastaR(a.tipo,n);a.n+=n;a.mag=true;a.abierta=false;a.re=null;a.vista=null;}if(tengo.has('fractura')||sandbox)hab.ulti=Math.min(100,hab.ulti+25);son('habilidad_toma');manos.forEach(o=>{o.relojK='';pulso(o,.4,80);});marcador();}
function fortuna(c,p,mia,eq){
  sello('luz',suelo(p).add(new V(0,.12,0)),ARRIBA,2.6,1.2,'#ffe14f');son('dado_sale',p);fogonazo(p,'#ffe14f',8,16,.35);flotar(p.clone().add(new V(0,1.6,0)),(c+1)+' · '+CARAS[c],'#ffe14f',.9,2.6);avisar(CARAS[c]);confeti(p.clone().add(new V(0,.8,0)),16);
  if(c===0)for(let i=0;i<7;i++)luego(.5+i*.32,()=>{const o=cercano(p,14,!mia),w=i%2===0&&o&&mia?o.clone():p.clone().add(new V((Math.random()-.5)*15,0,(Math.random()-.5)*15));caerPiano(suelo(w.setY(w.y+1)),mia);});
  else if(c===1){todoListo();onda(p,'#9fd0ff',9);}
  else if(c===2)for(let i=0;mia&&i<7;i++)luego(i*.1,()=>{const f=frutaExtra(p.clone().add(new V(0,.4,0)));f.vuela=new V(Math.cos(i*.9)*3.4,5+Math.random()*2,Math.sin(i*.9)*3.4);son('burbuja_pop',p,.6);});
  else if(c===3){reboteT=10;onda(p,'#ff9ae8',9);}
  else if(c===4){if(mia){const b=botsE().sort((x,y)=>x.obj.position.distanceTo(cabeza())-y.obj.position.distanceTo(cabeza()))[0],r=rivales().sort((x,y)=>x.g.position.distanceTo(cabeza())-y.g.position.distanceTo(cabeza()))[0],a=cabeza();
      if(r&&(!b||r.g.position.distanceTo(a)<b.obj.position.distanceTo(a))){const q=r.g.position.clone();enviar({t:'a',para:r.id,k:'o:cambio',p:A2(a)});teleportar(q);efectoDestello(a,q);}else if(b){const q=b.obj.position.clone();b.obj.position.copy(a).setY(Math.max(0,a.y-1.4));b.congelado=.6;teleportar(q.setY(q.y+1.5));efectoDestello(a,q);}else avisar('No hay con quién cambiar');}}
  else if(mia){const q=p.clone();for(let i=0;i<3;i++)luego(.25+i*.15,()=>soltarPremio(q.clone().add(new V(0,.5,0)),i));confeti(p.clone().add(new V(0,1.4,0)),40);}
}
let geoPiano=null;function piano(){if(!geoPiano){const g=new THREE.Group(),n=fis('#17141c',.3,.12),b=fis('#f6f2ea',0,.35),k=fis('#0c0a10',0,.3),P=(geo,m,x,y,z,r=[0,0,0])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(...r);g.add(o);};const f=new THREE.Shape();f.moveTo(-.8,-.55);f.lineTo(.8,-.55);f.lineTo(.8,.1);f.bezierCurveTo(.7,.7,.2,.4,0,.9);f.bezierCurveTo(-.3,1.3,-.8,1.2,-.8,.8);f.closePath();P(new THREE.ExtrudeGeometry(f,{depth:.28,bevelEnabled:false}),n,0,.28,0,[Math.PI/2,0,0]);P(new THREE.ExtrudeGeometry(f,{depth:.03,bevelEnabled:false}),n,-.1,.85,0,[Math.PI/2,.55,0]);for(let i=0;i<14;i++)P(new THREE.BoxGeometry(.1,.05,.24),b,-.7+i*.108,.27,-.66);for(let i=0;i<13;i++)if(i%7!==2&&i%7!==6)P(new THREE.BoxGeometry(.055,.06,.15),k,-.65+i*.108,.31,-.62);P(new THREE.BoxGeometry(1.66,.1,.3),n,0,.2,-.66);for(const [x,z] of [[-.65,-.45],[.65,-.45],[-.45,.75]])P(new THREE.CylinderGeometry(.06,.04,.7,8),n,x,-.3,z);geoPiano=fundir(g).children[0].geometry;}return new THREE.Mesh(geoPiano,matFisV);}
function caerPiano(p,mia){
  const o=piano(),v=new V(0,-3,0);o.position.copy(p).setY(p.y+15);o.rotation.y=Math.random()*6;scene.add(o);sello('tierra',p.clone().setY(p.y+.12),ARRIBA,2.3,1.25,'#ff6a4a');
  objHab.push({t:4,paso(t,dt){v.y-=13*dt;o.position.y+=v.y*dt;o.rotation.z=Math.sin(t*7)*.18;if(o.position.y<p.y+.6){this.t=0;}},fin(){scene.remove(o);const q=p.clone().setY(p.y+.6);estallido('tierra',q,2.6);son('roca',q);son('derrumbe',q,.7);[0,1,2].forEach(i=>luego(i*.05,()=>son('nota',q,1,.55+Math.random()*1.1)));for(let i=0;i<7;i++)escombro(q.clone().add(alAzar(.4)),i%2?'#17141c':'#efe9dc',alAzar(6).add(new V(0,4,0)));if(mia)golpeBase(q,2.5,38,new Set(),false,1.2);}});
}
// Frutas y premios que salen de objetos o cápsulas
const frutasX=[];function frutaExtra(p){const m=frutas[Math.floor(Math.random()*frutas.length)].obj.clone();m.visible=true;m.position.copy(p);scene.add(m);const f={obj:m,t:0,extra:true,vida:40};frutas.push(f);frutasX.push(f);son('burbuja_pop',p,.5);return f;}
function soltarPremio(p,i=0,fijo){const l=fijo?[fijo]:[...Object.keys(NUEVO),'escopeta','metralleta','cohete','martillo','baston','espada','pistola','guante','guante','alas'],t=l[Math.floor(Math.random()*l.length)],a=crearArma(t,0,-60,0);a.extra=true;armas.push(a);a.quieto=false;a.obj.position.copy(p);const g=i*2.1+Math.random();a.vel.set(Math.cos(g)*2.6,5,Math.sin(g)*2.6);return a;}
// ---- 7. Resortera de Goma ----
function pasoResortera(m,a,dt){
  const o=manos.find(q=>q!==m),Q=a.obj.quaternion,bolsa=new V(0,.2,.05).applyQuaternion(Q).add(a.obj.position);if(!a.hilos){a.hilos=[0,1].map(()=>{const t=new THREE.Mesh(tubo,fis('#ff7ad0',0,.6,.1));t.frustumCulled=false;scene.add(t);return t;});a.bola=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),fis('#ff9ae8',0,.12,.25));scene.add(a.bola);}
  const p=o&&o.pad?posMano(o):null,ag=o&&boton(o,1);if(!a.estira&&p&&ag&&!o.arma&&!o.poder&&!o.disco&&a.espera<=0&&p.distanceTo(bolsa)<.22){a.estira=o;son('goma_estira');pulso(o,.4,40);o.agarreAntes=true;}
  let pos=bolsa.clone();if(a.cg>0)pos.addScaledVector(apunta(m),-.3*a.cg);
  if(a.estira){const d=p.clone().sub(bolsa),l=Math.min(.62,d.length());if(l>.02)pos.addScaledVector(d.normalize(),l);const k=l/.55,n=Math.floor(k*5);if(n!==a.nivG){if(n>(a.nivG||0)){roce(o,.12+k*.2,22);son('goma_estira',null,.5+k*.4,.85+k*.4);}a.nivG=n;}
    if(!ag){const dir=bolsa.clone().sub(pos);a.estira=null;a.nivG=0;if(l>.1){lanzarGoma(m,a,dir.normalize(),Math.min(1,k));pulso(o,.8,60);}}}
  a.hilos.forEach((t,i)=>{t.visible=true;estirar(t,new V((i?1:-1)*.066,.205,-.01).applyQuaternion(Q).add(a.obj.position),pos);t.scale.x=t.scale.z=.24;});a.bola.visible=a.espera<=0;a.bola.position.copy(pos);
}
const quitarHilos=a=>{if(a.hilos){a.hilos.forEach(t=>t.visible=false);a.bola.visible=false;a.estira=null;a.cg=0;}};
function lanzarGoma(m,a,dir,k){const o=a.obj.position.clone().add(new V(0,.2,0).applyQuaternion(a.obj.quaternion)),v=dir.clone().multiplyScalar(12+k*24);gastarUso(m,a);son('goma_lanza');pulso(m,.8,70);capa.t>0&&sorpresa(9);volarGoma(o,v,true);envObj('goma',{p:A2(o),d:A2(v)});}
function volarGoma(pos,v,mia){
  const de=mia?miId:R?.id;
  const o=new THREE.Mesh(new THREE.SphereGeometry(.12,18,14),fis('#ff9ae8',0,.12,.25));o.position.copy(pos);scene.add(o);const es=crearEstela('#ff9ae8',.09,()=>pos,18,.3);
  objHab.push({t:4,paso(t,dt){v.y-=9*dt;const l=v.length()*dt,d=v.clone().normalize(),w=rayar(pos,d,l+.12),s=1+Math.sin(t*30)*.12;o.scale.set(s,2-s,s);
    if(mia){const b=botsE().find(b=>centroBot(b).distanceTo(pos)<.95);if(b){this.t=0;herirBot(b,14);b.goma=2.4;b.congelado=2.4;b.vel.y=9;son('goma_rebota',pos);onda(pos,'#ff9ae8',1.8);flotar(pos.clone().add(new V(0,1.2,0)),'¡Boing!','#ff9ae8',.45,1);return;}
      const r=rivales().find(r=>pechoR(r).distanceTo(pos)<.85);if(r){this.t=0;conR(r,()=>golpear(14,d.clone().multiplyScalar(4).setY(12)));son('goma_rebota',pos);onda(pos,'#ff9ae8',1.8);return;}}
    if(w){this.t=0;const c=w.caja,q=w.point;let mj=1e9;const n=new V(0,1,0);for(const e of ['x','y','z'])for(const [li,sg] of [[c.min[e],-1],[c.max[e],1]]){const k=Math.abs(q[e]-li);if(k<mj&&d[e]*sg<0){mj=k;n.set(0,0,0)[e]=sg;}}crearGoma(q,n,de);return;}
    pos.addScaledVector(v,dt);o.position.copy(pos);},fin(){scene.remove(o);es.vivo=false;}});
}
const matGoma=()=>new THREE.ShaderMaterial({uniforms:{uT,k:{value:0},g:{value:0}},...PREM,side:THREE.DoubleSide,vertexShader:'varying vec2 u;varying vec3 vW,vN;uniform float uT,g;void main(){u=position.xz;vec3 p=position;float r=length(u);p.y=(1.-r*r)*(.16+g*.12*sin(uT*26.))+.02;vN=normalize(normalMatrix*vec3(u.x*.5,1.,u.y*.5));vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT,k,g;varying vec2 u;varying vec3 vW,vN;void main(){float r=length(u),an=atan(u.y,u.x),b=.86+.09*sin(an*5.+1.)+.05*sin(an*9.);if(r>b*k)discard;float e=smoothstep(b*k,b*k-.12,r),an2=smoothstep(.06,.0,abs(fract(r*3.-uT*.5)-.5));vec3 c=mix(vec3(1.,.38,.78),vec3(1.,.72,.93),an2*.5+g*.4);vec3 v=normalize(cameraPosition-vW);float s=pow(max(0.,dot(reflect(-v,vec3(0.,1.,0.)),normalize(vec3(.4,.8,.3)))),24.);c=c*(.45+.55*e)+s*.7;gl_FragColor=vec4(c*.9,.9);}`});
const geoGoma=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);{const p=[],n=[];for(let i=0;i<8;i++)for(let j=0;j<32;j++){const P=(a,b)=>[Math.cos(b*.19635)*a/8,0,Math.sin(b*.19635)*a/8];p.push(...P(i,j),...P(i+1,j+1),...P(i+1,j),...P(i,j),...P(i,j+1),...P(i+1,j+1));}for(let i=0;i<p.length/3;i++)n.push(0,1,0);geoGoma.setIndex(null);geoGoma.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geoGoma.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));geoGoma.deleteAttribute('uv');}
function crearGoma(p,n,de){ // de: quién la lanzó. Cada persona mantiene tres a la vez
  if(de!==undefined){const l=gomas.filter(q=>q.de===de&&q.h.t>0);if(l.length>=3)l[0].h.t=Math.min(l[0].h.t,.01);}if(gomas.length>=18)gomas[0].h.t=0;const m=matGoma(),o=new THREE.Mesh(geoGoma,m),q={p:p.clone().addScaledVector(n,.04),n:n.clone(),r:2.3,b:0,de};o.position.copy(q.p);o.quaternion.setFromUnitVectors(ARRIBA,n);o.scale.set(q.r,1,q.r);o.renderOrder=2;scene.add(o);son('goma_rebota',p,.8,.8);for(let i=0;i<8;i++)fx({tp:0,p,c:'#ff9ae8',s:.14,vida:.5,vel:alAzar(4).add(n.clone().multiplyScalar(3)),g:8});
  q.h={t:20,paso(t,dt){q.b=Math.max(0,q.b-dt*1.6);m.uniforms.g.value=q.b;m.uniforms.k.value=Math.min(1,(20-t)*5,t*2);},fin(){scene.remove(o);m.dispose();gomas.splice(gomas.indexOf(q),1);}};gomas.push(q);objHab.push(q.h);return q;
}
function rebotar(q,p){q.b=1;son('goma_rebota',p);fx({tp:12,p,c:'#ff9ae8',s:.5,s1:2.2,vida:.3,rot:0});}
function pasoGomas(dt){
  const c=cabeza();for(const q of gomas){
    const t=d=>{const w=c.clone();w.y-=d;return w;};for(const d of [1.35,.7,0]){const w=t(d),s=w.clone().sub(q.p),al=s.dot(q.n);s.addScaledVector(q.n,-al);if(al>-.4&&al<(q.n.y>.6?.75:.6)&&s.length()<q.r&&vel.dot(q.n)<2.5&&!(q.pr>relojJuego)){q.pr=relojJuego+.3;const v=Math.max(q.n.y>.6?13.5:12,-vel.dot(q.n)*1.05);vel.addScaledVector(q.n,v-vel.dot(q.n));if(q.n.y<.6)vel.y=Math.max(vel.y,5);manos.forEach(m=>{m.ancla=null;pulso(m,.7,80);});rebotar(q,w);break;}}
    if(mando0())for(const b of bots)if(b.obj.visible){const s=b.obj.position.clone().sub(q.p),al=s.dot(q.n);s.addScaledVector(q.n,-al);if(Math.abs(al)<.6&&s.length()<q.r&&b.vel.y<3){if(q.n.y>.6)b.vel.y=12;else(b.empuje=b.empuje||new V()).copy(q.n).multiplyScalar(9);rebotar(q,b.obj.position);}}
    for(const e of escombros){const s=e.obj.position.clone().sub(q.p);if(s.length()<q.r&&e.vel.dot(q.n)<0){e.vel.reflect(q.n).multiplyScalar(1.1);e.quieto=false;}}
  }
  for(const b of bots)if(b.goma>0){b.goma-=dt;b.obj.rotation.x+=dt*11;if(b.suelo&&b.vel.y<1){b.vel.y=7;son('goma_rebota',b.obj.position,.7);}if(b.goma<=0)b.obj.rotation.x=0;}
}
// ---- Cada cuadro ----
function pasoNuevos(dt){
  pasoLimites(dt);for(const a of armas){if(!NUEVO[a.tipo])continue;const m=a.dueno;
    if(a.agota>0&&(a.agota-=dt)<=0&&a.cargas<=0&&!(a.tipo==='tabla'&&tabla.t>0)){quitarHilos(a);agotar(a);continue;}if(!(a.agota>0)&&!(a.vuelveT>0)&&a.cargas<=0&&!a.puesto&&!a.agotado){if(a.tipo==='tabla'&&tabla.t>0)continue;a.agota=.1;}
    if(a.rueda){pasoDado(a,dt);continue;}
    if(a.tipo==='tambor'&&m)pasoTambor(m,a,dt);if(a.tipo==='resortera'){m?pasoResortera(m,a,dt):quitarHilos(a);}
    if(a.papel){a.papel.userData.t+=dt;const k=Math.min(1,a.papel.userData.t*2.2);a.papel.position.set(0,.02+k*.075,.035);a.papel.rotation.x=-.25*k;}
    if(a.uno&&((a.unoT-=dt)<0||!m)){a.uno=null;}if(a.lin)a.lin.visible=a.pol.visible=!!a.uno;if(a.uno){const p=a.uno.p();luz(p,'#ff5a7a',3,7);if(!a.lin){a.lin=new THREE.Mesh(tubo,matArco('#ff5a7a'));a.lin.frustumCulled=false;a.pol=new THREE.Mesh(new THREE.TorusGeometry(.5,.03,8,30),basico('#ff5a7a'));scene.add(a.lin,a.pol);}estirar(a.lin,new V(0,.03,-.2).applyQuaternion(a.obj.quaternion).add(a.obj.position),p);a.lin.scale.x=a.lin.scale.z=.35;a.pol.position.copy(p);a.pol.lookAt(cabeza());a.pol.scale.setScalar((1+.15*Math.sin(relojJuego*7))*(.6+p.distanceTo(cabeza())*.03));if(Math.random()<.5)fx({tp:11,p:p.clone().add(alAzar(.7)),c:'#ff5a7a',s:.12,vida:.3});}
  }
  {const m=manos.find(q=>q.arma?.tipo==='camara');if(m&&muerto<=0)pasoCamara(m,m.arma,dt);else if(visor.g){visor.g.visible=false;resaltar(null);}}
  pasoTabla(dt);pasoGomas(dt);
  if(capa.t>0){capa.t-=dt;if(Math.random()<.35)fx({tp:0,p:cabeza().add(new V((Math.random()-.5)*.9,-.7-Math.random()*.6,(Math.random()-.5)*.9)),c:'#8f7bff',s:.05,vida:.6});if(capa.t<=0){capa.t=.01;finCapa();}}
  const inv2=capa.t>0;if(inv2!==capa.v){capa.v=inv2;torso.visible=!inv2;brazos.forEach(b=>{b.mat??=b.m.material;b.m.material=inv2?b.aura??=auraBrazo(b):b.mat;});}
  if(lunaT>0)lunaT-=dt;if(reboteT>0){reboteT-=dt;const c=cabeza();if(Math.random()<.4)fx({tp:0,p:new V(c.x+(Math.random()-.5)*14,.2,c.z+(Math.random()-.5)*14),c:'#ff9ae8',s:.14,vida:.8,vel:new V(0,2.4,0),g:3});}
  for(let i=frutasX.length-1;i>=0;i--){const f=frutasX[i];f.vida-=dt;if(f.vuela){f.vuela.y-=9.8*dt;f.obj.position.addScaledVector(f.vuela,dt);const n=chocar(f.obj.position,.16);if(n&&n.y>.5&&f.vuela.y<0){if(f.vuela.y>-1.5){f.vuela=null;f.obj.position.y+=.55;}else{f.vuela.y*=-.45;f.vuela.x*=.6;f.vuela.z*=.6;}}else if(n){f.vuela.x*=-.4;f.vuela.z*=-.4;}}if(f.vida<0||!f.obj.visible){scene.remove(f.obj);frutas.splice(frutas.indexOf(f),1);frutasX.splice(i,1);}}
}
function limpiarNuevos(){for(const q of [...ingenios])if(q.extra)quitarIngenio(q);for(const a of armas)a.ascua=0;capa.t=0;tabla.t=0;lunaT=reboteT=0;for(const f of frutasX)scene.remove(f.obj);for(const f of frutasX)frutas.splice(frutas.indexOf(f),1);frutasX.length=0;
  for(let i=armas.length-1;i>=0;i--){const a=armas[i];quitarHilos(a);soltarFoto(a);a.uno=a.rueda=null;quitarPolos(a);a.cargas=NUEVO[a.tipo]?.usos;a.vu=undefined;a.agota=a.vuelveT=a.sinB=0;a.espera=0;if(a.extra){scene.remove(a.obj);a.obj.traverse(o=>o.geometry?.dispose());if(a.hilos){a.hilos.forEach(t=>scene.remove(t));scene.remove(a.bola);}armas.splice(i,1);}}}
// Lo que se coloca en el Sandbox lleva nombre propio: así la copia de un auto puesto por alguien es el mismo auto para todos
const grupoRed=D=>{if(D.h){const i=OBJ.findIndex(g=>g.h===D.h);if(i>=0)D.i=i;}};
// Lo que hacen los demás con estos objetos
function recibirObj(k,d,ali){
  const p=new V().fromArray(d.p),q=d.d&&new V().fromArray(d.d);
  if(k==='foto'){if(d.D)grupoRed(d.D),crearCopia(d.D,p,d.an,false,R.eq,d.q&&new THREE.Quaternion().fromArray(d.q).normalize());}else if(k==='iman')efectoIman(p,q);else if(k==='goma')volarGoma(p,q,false);else if(k==='capa'){son('capa',p);for(let i=0;i<14;i++)fx({tp:5,p:p.clone().add(alAzar(.6)),c:'#8f7bff',s:.14,vida:.6});}
  else if(k==='balas'){for(const q of d.l){const c=crearMunicion(q.t,new V().fromArray(q.p),true,q.n);c.nid=q.id;}}else if(k==='cogida'){const c=municiones.find(c=>c.nid===d.id);if(c)quitarMunicion(c);}
  else if(k==='dado')fortuna(d.n,p,false,R.eq);else if(k==='cambio'){const a=cabeza();teleportar(p);efectoDestello(a,p);avisar('¡'+nombreDe(R.id)+' te cambió de lugar!');}
}
// ===================================================================
//  ENTORNO VIVO · cosas de la calle que reaccionan a golpes, poderes y manos
//  cosas[]: todo lo que se puede golpear. Cada una sabe qué hacer en golpe(impulso, fuerte)
// ===================================================================
const COLB={fuego:'#ff6a1a',hielo:'#8fe8ff',veneno:'#a6e22e',rayo:'#ffe14f'},caps=[],surtidores=[];let nCap=0;
function acertar(d,imp){d.golpe?.(imp);}
const libreEn=(x,z,r=1.2)=>!cajas.some(b=>!b.fijo&&b.distanceToPoint(new V(x,.8,z))<r)&&!impulsos.some(i=>Math.hypot(i.x-x,i.z-z)<2.4);
// ---- Barriles elementales ----
// Bidón de acero con nervios, franja pintada y etiqueta del elemento
function modeloBarril(el){const g=new THREE.Group(),K=new THREE.Color({fuego:'#d8461a',hielo:'#4fb2d8',veneno:'#7cab2a',rayo:'#e2ad1c'}[el]||COLB[el]),O=new THREE.Color('#353b47'),m=fis('#7d848f',.95,.36,0,{capa:13}),pl=fis('#efe9da',.05,.55,0,{capa:20}),l=fis(COLB[el],0,.35,.75),n=fis('#1c2029',.2,.6),P=(geo,k,x,y,z,s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(geo,k);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...r);g.add(o);};
  const g0=new THREE.LatheGeometry([[.001,-.46],[.29,-.46],[.315,-.49],[.335,-.485],[.335,-.445],[.322,-.42],[.322,-.20],[.346,-.175],[.346,-.145],[.322,-.12],[.322,.12],[.346,.145],[.346,.175],[.322,.20],[.322,.42],[.335,.445],[.335,.485],[.315,.49],[.29,.46],[.001,.46]].map(q=>new THREE.Vector2(...q)),24);
  P(pinta(g0,(k,x,y)=>k.copy(Math.abs(y)<.13||Math.abs(y)>.36&&Math.abs(y)<.42?K:Math.abs(y)>.44?O:K).multiplyScalar(Math.abs(y)<.19&&Math.abs(y)>.13?.72:1).lerp(O,Math.abs(y)>.21&&Math.abs(y)<.36?.86:0)),fis('#ffffff',.42,.44,0,{capa:20}),0,0,0);
  for(const y of [-.482,.482])P(new THREE.TorusGeometry(.318,.016,6,30),m,0,y,0,[1,1,1],[Math.PI/2,0,0]);P(new THREE.CylinderGeometry(.052,.058,.045,12),m,.16,.475,.05);P(new THREE.CylinderGeometry(.026,.03,.04,10),m,-.17,.475,-.08);
  for(let i=0;i<3;i++){const a=i*2.094,s=[Math.sin(a)*.330,0,Math.cos(a)*.330];P(new THREE.CylinderGeometry(.13,.13,.012,22),pl,...s,[1,1,1],[Math.PI/2,0,-a]);const q=[s[0]*1.035,0,s[2]*1.035],e=(geo,k,sx,r=0)=>P(geo,k,...q,sx,[0,a,r]);if(el==='rayo')e(new THREE.ConeGeometry(.045,.17,3),n,[1,1,.12],Math.PI);else if(el==='hielo')for(const r of [0,1.047,2.094])e(new THREE.BoxGeometry(.018,.17,.008),n,[1,1,1],r);else if(el==='fuego'){e(new THREE.SphereGeometry(.055,12,8),n,[1,1,.10]);P(new THREE.ConeGeometry(.046,.11,10),n,q[0],.05,q[2],[1,1,.12],[0,a,0]);}else{e(new THREE.SphereGeometry(.05,12,8),n,[1.1,1,.12]);P(new THREE.BoxGeometry(.05,.035,.010),n,q[0],-.055,q[2],[1,1,1],[0,a,0]);}}
  P(new THREE.CylinderGeometry(.03,.03,.03,10),l,.16,.505,.05);return fundir(g);}
const GEOB={};function barrilDe(el){if(!GEOB[el])GEOB[el]=ligero(.62,()=>modeloBarril(el)).children.find(o=>o.isMesh).geometry;const g=new THREE.Group();g.add(new THREE.Mesh(GEOB[el],matFisV));return g;}
function crearBarril(el,p,extra,id0){
  const o=barrilDe(el),id=id0||'b'+(extra?miId+'x'+(++nCap):cosas.length);o.position.copy(p).setY(p.y+.5);scene.add(o);
  const b={tipo:'barril',id,el,obj:o,r:.55,casa:o.position.clone(),extra,golpe(){if(b.fin)return;b.fin=true;enviar({t:'en',k:'barril',id,el,p:A2(o.position)});luego(.09,()=>estallaBarril(b,true));}};cosas.push(b);return b;
}
function estallaBarril(b,mia){
  const p=b.obj.position.clone(),i=cosas.indexOf(b);if(i>=0)cosas.splice(i,1);b.fin=true;scene.remove(b.obj);if(!b.extra)gastados.push(b);
  explosion(p,COLOR[b.el],4.6);emitir(b.el,p,16,9);for(let k=0;k<4;k++)escombro(p.clone().add(alAzar(.3)),k%2?'#39404f':COLB[b.el],alAzar(7).add(new V(0,6,0)));
  if(mia){golpeBase(p,4.2,b.el==='fuego'?45:30,new Set(),false,b.el==='fuego'?2.6:1.4);const q=suelo(p);if(p.y-q.y<3)crearZona(b.el,q,3.2);if(b.el==='hielo')for(const z of botsE())if(z.obj.position.distanceTo(p)<4.5)z.congelado=2.2;const c=cabeza().distanceTo(p);if(c<3.2&&yoVulnerable())recibirDano(Math.round(26*(1-c/4)),cabeza().sub(p).setLength(5));}
}
const gastados=[],yoVulnerable=()=>muerto<=0&&invul<=0&&tabla.t<=0;
// ---- Bola gigante: empújala con las manos o a golpes y arrolla lo que encuentre ----
function crearBola(p,extra,R0=1.35,id0){
  const g=new THREE.Group(),m=fis(0xd8dde8,.35,.35),n=fis(0xe8433f,.1,.45),k=fis(0x2a3142,.6,.4);g.add(new THREE.Mesh(new THREE.SphereGeometry(R0,26,16),m));for(const r of [[0,0,0],[Math.PI/2,0,0],[0,Math.PI/2,0]]){const a=new THREE.Mesh(new THREE.TorusGeometry(R0*.995,.09,6,34),n);a.rotation.set(...r);g.add(a);}for(const [x,y,z] of [[1,1,1],[-1,1,1],[1,-1,1],[1,1,-1],[-1,-1,1],[-1,1,-1],[1,-1,-1],[-1,-1,-1]]){const s=new THREE.Mesh(new THREE.SphereGeometry(.2,10,6),k);s.position.set(x,y,z).normalize().multiplyScalar(R0*.96);g.add(s);}
  fundir(g);g.position.copy(p).setY(p.y+R0);scene.add(g);
  const b={tipo:'bola',id:id0||'g'+(extra?miId+'x'+(++nCap):cosas.length),obj:g,r:R0+.05,R0,extra,casa:g.position.clone(),v:new V(),mio:0,vistos:new Map(),golpe(imp){b.empuja(imp.clone().setLength(Math.min(13,4+imp.length()*.9)));},empuja(v){b.fija=false;b.v.add(v).clampLength(0,17);b.mio=6;son('bola',b.obj.position,Math.min(1,v.length()/9));enviar({t:'en',k:'bola',id:b.id,p:A2(b.obj.position),d:A2(b.v)});}};cosas.push(b);return b;
}
function pasoBola(b,dt){
  const p=b.obj.position;for(const m of manos){if(!m.pad)continue;const q=posMano(m).sub(p),l=q.length();if(l<b.R0+.12){const n=q.divideScalar(l),v=-m.vel.dot(n);if(v>1.2&&!(b.pt>relojJuego)){b.pt=relojJuego+.22;b.empuja(n.clone().multiplyScalar(-Math.min(11,v*2.1)));pulso(m,.7,70);}}}
  if(b.fija)return;b.v.y-=12*dt;const ra=b.v.length();if(ra<.05&&b.quieta)return;b.quieta=false;const pasos=Math.ceil(ra*dt/.3)||1;for(let k=0;k<pasos;k++){p.addScaledVector(b.v,dt/pasos);const n=chocar(p,b.R0);if(n){const v=b.v.dot(n);if(v<0){b.v.addScaledVector(n,-(1+(n.y>.6?.15:.55))*v);if(v<-4){son('bola',p,Math.min(1,-v/12));if(v<-7&&n.y<.5&&b.mio>0){const q=p.clone().addScaledVector(n,-b.R0);romper(q,1.9);enviar({t:'x',p:A2(q),r:1.9});}}}}}
  const f=Math.exp(-dt*(p.y<b.R0+.3?.42:.05));b.v.x*=f;b.v.z*=f;const h=new V(b.v.x,0,b.v.z),hl=h.length();if(hl>.05)b.obj.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new V(h.z/hl,0,-h.x/hl),hl*dt/b.R0));if(hl<.12&&Math.abs(b.v.y)<.3&&p.y<b.R0+.1){b.v.set(0,0,0);b.quieta=true;}
  if(p.y<-5||Math.abs(p.x)>140||Math.abs(p.z)>140){p.copy(b.casa);b.v.set(0,0,0);}
  b.mio-=dt;if(hl>4.5&&b.mio>0){const v=new Set();for(const [k,t] of b.vistos)if(relojJuego-t<1)v.add(k);v.add(b);const n=v.size;golpeBase(p,b.R0+.75,Math.min(55,Math.round(14+hl*3)),v,false,0);if(v.size>n){for(const k of v)if(!b.vistos.has(k))b.vistos.set(k,relojJuego);empujarBots(p,b.R0+1,13);son('golpe',p);}else for(const [k,t] of b.vistos)if(relojJuego-t>1)b.vistos.delete(k);}
}
// ---- Hidrantes: al romperse sale un chorro que levanta y moja ----
function crearHidrante(x,z){const o=new THREE.Object3D();o.position.set(x,.6,z);const h={tipo:'hidrante',id:'h'+cosas.length,obj:o,r:.48,golpe(){if(!h.fin){enviar({t:'en',k:'hidrante',id:h.id});abrirHidrante(h,true);}}};cosas.push(h);}
function abrirHidrante(h,mia){
  h.fin=true;const i=cosas.indexOf(h);if(i>=0)cosas.splice(i,1);gastados.push(h);const p=h.obj.position.clone().setY(.1);ocultarDecos(new THREE.Box3(new V(p.x-.6,.2,p.z-.6),new V(p.x+.6,1.6,p.z+.6)));son('hidrante',p);chispas(p.clone().setY(.8),'#ff5a4a',10,7,.12);escombro(p.clone().setY(1),'#c62a35',new V((Math.random()-.5)*4,11,(Math.random()-.5)*4));if(mia)pintarSup(p,'agua',4.2,1);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.95,.3,7,18,14,true),matColumna('#3f7fa6'));m.position.set(p.x,3.5,p.z);scene.add(m);let s=4;
  objHab.push({t:9,paso(t,dt){const k=Math.max(.01,Math.min(1,(9-t)*4,t*1.2));m.scale.set(k,k,k);m.position.y=3.5*k;if((s-=dt)<0){s=3.6;son('hidrante',p,.8);}if(Math.random()<.16)fx({tp:10,p:p.clone().add(new V((Math.random()-.5)*.7,.35,(Math.random()-.5)*.7)),c:'#a9cfe2',a:.6,s:.5,s1:1.35,vida:.6});if(Math.random()<.14)fx({tp:10,p:p.clone().add(new V((Math.random()-.5)*1.6,6.5*k,(Math.random()-.5)*1.6)),c:'#8fbdd2',a:.5,s:.5,s1:1.3,vida:.6,vel:new V(0,.5,0),g:5});for(let i=0;i<2;i++){const a=Math.random()*6.28,l=i?.3:1;fx({tp:11,p:p.clone().add(new V(Math.cos(a)*l,i?.3:6.3*k,Math.sin(a)*l)),c:'#9fd0ea',s:.1,vida:i?.45:.9,vel:new V(Math.cos(a)*(i?3.4:1.8),i?3.6:1.2,Math.sin(a)*(i?3.4:1.8)),g:i?13:9,a:.8});}
    const c=cabeza();if(Math.hypot(c.x-p.x,c.z-p.z)<1.25&&c.y<8.5){vel.y=Math.max(vel.y,9.5);manos.forEach(o=>o.ancla=null);}for(const b of bots)if(b.obj.visible&&mando0()&&Math.hypot(b.obj.position.x-p.x,b.obj.position.z-p.z)<1.2&&b.obj.position.y<6)b.vel.y=7;
    if(mia&&Math.floor(t)!==Math.floor(t+dt))pintarSup(p,'agua',3.6,.9);},fin(){scene.remove(m);m.geometry.dispose();}});
}
// ---- Cañón humano: mete la cabeza en la boca y sales volando hacia donde miras ----
const canones=[];
function crearCanon(x,z,an,extra,esc=1){
  const g=new THREE.Group(),b=new THREE.Group(),r=fis(0xc22f3a,.35,.35),a=fis(0xf0b43a,1,.22),n=fis(0x20263a,.6,.4),P=(q,geo,m,x,y,z,s=[1,1,1],ro=[0,0,0])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...ro);q.add(o);};
  P(b,new THREE.CylinderGeometry(.52,.6,1.7,28,1,true),fis(0xc22f3a,.35,.35,0,{doble:1}),0,0,-.55,[1,1,1],[-Math.PI/2,0,0]);P(b,new THREE.SphereGeometry(.6,24,14,0,6.2832,0,Math.PI/2),r,0,0,.3,[1,1,1],[Math.PI/2,0,0]);P(b,new THREE.CylinderGeometry(.46,.5,1.6,24,1,true),fis(0x0c0f1c,0,.9,0,{doble:1}),0,0,-.55,[1,1,1],[-Math.PI/2,0,0]);for(const [q,ra] of [[-1.38,.55],[-.5,.585],[.28,.61]])P(b,new THREE.TorusGeometry(ra,.065,10,34),a,0,0,q);P(b,new THREE.SphereGeometry(.13,14,10),a,0,0,.95);
  for(let i=0;i<5;i++){const w=i*1.257;P(b,new THREE.OctahedronGeometry(.1),a,Math.cos(w)*.57,Math.sin(w)*.57,-.95,[1,1,.35],[0,0,w]);}
  b.position.y=1.15;b.rotation.x=.62;fundir(b);for(const s of [-1,1]){P(g,new THREE.TorusGeometry(.5,.08,8,26),n,.72*s,.56,.1,[1,1,1],[0,Math.PI/2,0]);for(let i=0;i<4;i++)P(g,new THREE.BoxGeometry(.06,1,.06),a,.72*s,.56,.1,[1,1,1],[i*.785,0,0]);P(g,new THREE.BoxGeometry(.12,.5,.9),r,.6*s,.75,.15);}P(g,new THREE.BoxGeometry(1.3,.16,1.5),n,0,.28,.25);fundir(g);g.add(b);g.position.set(x,0,z);g.rotation.y=an;g.scale.setScalar(esc);scene.add(g);const c={g,b,x,z,t:0,cd:0,extra,an,e:esc};canones.push(c);return c;
}
const bocaCanon=c=>new V(0,1.15+Math.sin(.62)*1.25,-Math.cos(.62)*1.25).multiplyScalar(c.e).applyAxisAngle(ARRIBA,c.g.rotation.y).add(c.g.position);
function pasoCanones(dt){
  const h=cabeza(),q=new V(0,0,-1).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion));
  for(const c of canones){c.cd-=dt;const b=bocaCanon(c),d=h.distanceTo(b);c.b.position.z*=1-Math.min(1,dt*5);
    if(c.t<=0){if(c.cd<0&&muerto<=0&&(d<.8||manos.some(m=>m.pad&&boton(m,1)&&!m.agarreAntes&&posMano(m).distanceTo(b)<.55))){c.t=1.15;son('mecha',b);avisar('Mira hacia dónde quieres volar');manos.forEach(m=>{m.ancla=null;soltarRed(m);});}
      if(d<9&&Math.random()<.05)fx({tp:14,p:b.clone().add(alAzar(.5)),c:'#ffd36b',s:.14,vida:.6});continue;}
    c.t-=dt;const a=Math.atan2(-q.x,-q.z),k=((a-c.g.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;c.g.rotation.y+=k*Math.min(1,dt*7);const w=bocaCanon(c);rig.position.add(w.sub(h).multiplyScalar(Math.min(1,dt*14)));vel.set(0,0,0);manos.forEach(m=>m.ancla=null);if(Math.random()<.3)roce(manos[0],.2,20);fx({tp:11,p:c.g.position.clone().add(new V(0,1.2,.9).applyAxisAngle(ARRIBA,c.g.rotation.y)),c:'#ffb04a',s:.13,vida:.3,vel:alAzar(3)});
    if(c.t<=0){const v=q.clone().setY(0).normalize(),el=Math.max(.42,Math.min(1.1,Math.asin(Math.max(-1,Math.min(1,q.y)))+.35));vel.copy(v.multiplyScalar(Math.cos(el)).setY(Math.sin(el))).multiplyScalar(22.5);invul=Math.max(invul,.6);c.cd=2.5;c.b.position.z=.5;const w=bocaCanon(c);disparoCanon(w);enviar({t:'en',k:'canon',p:A2(w)});manos.forEach(m=>pulso(m,1,200));hab.dash={t:.9,vistos:new Set(),es:crearEstela('#ffd36b',.35,()=>cabeza().add(new V(0,-.5,0)),26,.5)};}
  }
}
function disparoCanon(p){son('canon',p);fogonazo(p,'#ffb04a',10,18,.4);onda(p,'#ffd36b',3);for(let i=0;i<9;i++)fx({tp:8,p:p.clone().add(alAzar(.4)),c:'#d8d2c8',s:.6,s1:2.2,vida:1.4,vel:alAzar(2.4),a:.6,add:0});confeti(p,18);}
// ---- Cápsula de suministros: cae del cielo; tócala o golpéala para abrirla ----
function soltarCapsula(p,extra){const q=p||SALIDAS[Math.floor(Math.random()*SALIDAS.length)].clone().multiplyScalar(.8);const w=p?q:SALIDAS.reduce((a,b)=>b.distanceTo(q)<a.distanceTo(q)?b:a);const d={t:'en',k:'cap',id:'c'+miId+'_'+(++nCap),p:A2(w)};enviar(d);caeCapsula(d.id,w.clone());}
const geoHazCap=new THREE.CylinderGeometry(.5,.5,60,16,1,true);
function armarCapsula(){
  const g=new THREE.Group(),b=fis(0xe9edf6,.3,.3),n=fis(0xffa31a,.2,.4),l=fis('#39d5ff',0,.3,1.8),k=fis(0x2a3142,.6,.4),P=(geo,m,x,y,z,s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...r);g.add(o);};
  P(new THREE.CapsuleGeometry(.42,.5,8,22),b,0,.75,0);P(new THREE.CylinderGeometry(.435,.435,.16,24),n,0,.75,0);P(new THREE.TorusGeometry(.44,.02,8,30),l,0,.86,0,[1,1,1],[Math.PI/2,0,0]);P(new THREE.TorusGeometry(.44,.02,8,30),l,0,.64,0,[1,1,1],[Math.PI/2,0,0]);for(let i=0;i<4;i++){const a=i*1.571+.4;P(new THREE.BoxGeometry(.09,.55,.2),k,Math.cos(a)*.42,.28,Math.sin(a)*.42,[1,1,1],[0,-a,.25]);}P(new THREE.OctahedronGeometry(.11),l,0,1.48,0);return fundir(g);
}
function caeCapsula(id,p){
  const g=molde('capsula',armarCapsula);
  g.position.copy(p).setY(p.y+60);scene.add(g);const haz=new THREE.Mesh(geoHazCap,auraDe('#39d5ff',.5));haz.position.copy(p).setY(p.y+30);scene.add(haz);son('capsula',p.clone().setY(8));avisar('¡Cae una cápsula de suministros!');
  const c={tipo:'capsula',id,obj:g,r:.75,p,t:0,haz,suelo:false,golpe(){if(c.suelo)c.abrir(true);},abrir(mia){if(c.fin)return;c.fin=true;const i=cosas.indexOf(c);if(i>=0)cosas.splice(i,1);caps.splice(caps.indexOf(c),1);scene.remove(g,haz);haz.material.dispose();const q=p.clone().setY(p.y+.8);estallido('luz',q,2);confeti(q,30);son('capsula_abre');if(mia){enviar({t:'en',k:'abre',id});for(let k=0;k<3;k++)soltarPremio(q.clone(),k);frutaExtra(q.clone()).vuela=new V(1.5,5,1.5);if(!sandbox){const l=ORDEN.filter(k=>!tengo.has(k));if(l.length)crearDon(l[Math.floor(Math.random()*l.length)],q.clone().add(new V(0,.7,0)),true);}avisar('¡Suministros!');}}};caps.push(c);cosas.push(c);return c;
}
function pasoCapsulas(dt){for(const c of [...caps]){c.t+=dt;if(!c.suelo){c.obj.position.y=Math.max(c.p.y,c.obj.position.y-dt*(13+c.t*7));fx({tp:7,p:c.obj.position.clone().setY(c.obj.position.y+1.8),c:'#ff9a3c',s:.5,s1:.2,vida:.35,add:.4});if(c.obj.position.y<=c.p.y+.01){c.suelo=true;estallido('tierra',c.p.clone().setY(c.p.y+.3),2.4);son('explosion_chica',c.p);onda(c.p,'#39d5ff',3.4);}}
  else{c.obj.rotation.y+=dt*.6;c.haz.material.uniforms.o.value=.32;if(c.t>70){c.abrir(false);continue;}if(manos.some(m=>m.pad&&posMano(m).distanceTo(c.obj.position.clone().setY(c.p.y+.75))<.62)||cabeza().distanceTo(c.obj.position.clone().setY(c.p.y+1))<.9)c.abrir(true);}}}
// ---- Mensajes de los demás ----
function eventoEntorno(d){
  if(d.k==='copia')return copiaRed(d);if(d.k==='ig')return redIngenio(d);if(d.k==='brasa')return lanzarBrasa(null,new V().fromArray(d.p),new V().fromArray(d.d),false);
  if(d.k==='cap')caeCapsula(d.id,new V().fromArray(d.p));else if(d.k==='abre'){const c=caps.find(c=>c.id===d.id);if(c)c.abrir(false);}else if(d.k==='canon')disparoCanon(new V().fromArray(d.p));
  else if(d.k==='barril'){const b=cosas.find(b=>b.id===d.id)||{obj:{position:new V().fromArray(d.p)},el:d.el,extra:1};estallaBarril(b,false);}else if(d.k==='hidrante'){const h=cosas.find(h=>h.id===d.id);if(h)abrirHidrante(h,false);}
  else if(d.k==='bola'){const b=cosas.find(b=>b.id===d.id);if(b){b.obj.position.fromArray(d.p);b.v.fromArray(d.d);b.mio=0;b.quieta=b.fija=false;}}
}
function pasoCosas(dt){for(const c of [...cosas])if(c.tipo==='bola')pasoBola(c,dt);pasoLibres(dt);pasoCanones(dt);pasoCapsulas(dt);}
function limpiarCosas(){
  for(const c of [...caps]){scene.remove(c.obj,c.haz);c.haz.material.dispose();}caps.length=0;for(let i=cosas.length-1;i>=0;i--){const c=cosas[i];if(c.extra||c.tipo==='capsula'){scene.remove(c.obj);cosas.splice(i,1);}}
  for(const g of gastados){if(g.tipo==='barril')scene.add(g.obj);if(!cosas.includes(g))cosas.push(g);}gastados.length=0;for(const c of cosas)c.fin=false;for(const c of cosas)if(c.tipo==='bola'){c.obj.position.copy(c.casa);c.v.set(0,0,0);c.quieta=true;c.mio=0;}
  for(let i=canones.length-1;i>=0;i--){const c=canones[i];c.t=c.cd=0;c.g.rotation.y=c.an;if(c.extra){scene.remove(c.g);canones.splice(i,1);}}
}

function ronda(){
  nuevaEpoca();  temporales.forEach(t=>scene.remove(t.o));temporales.length=0;restaurar();
  for(const lista of [proyectiles,ondas,picos,cayendo]){lista.forEach(o=>scene.remove(o.obj));lista.length=0;}
  parts.length=escombros.length=0;fuegos.length=0;hechizos.forEach(h=>{h.fin?.();h.objs.forEach(soltar);});hechizos.length=0;gravT=oscuro=0;pozos.forEach(z=>scene.remove(z.obj));pozos.length=0;[...zonas].forEach(z=>quitarZona(z,false));lentoT=0;mana=100;manos.forEach(m=>{m.guiando=null;quitarOrbe(m);});inv=[null,null,null];poderes.forEach(o=>o.obj.visible=true);reiniciar();autosX.forEach(e=>{const i=entorno.indexOf(e);if(i>=0)entorno.splice(i,1);});autosX.length=0;marcador();
  marcas.forEach(m=>{scene.remove(m.o);m.o.material.dispose();});marcas.length=0;limpiarHab();limpiarSup();
  partida.on&&partida.modo!=='todos'?nuevoDisco(yo.eq):nuevoDisco(); // al azar, salvo por equipos
  restaurar();nacer();repartirDones();repartirMunicion();limpiarHuecos();
  marcador();
}
function crearRayo(){return Array.from({length:10},()=>{const t=new THREE.Mesh(tubo,matArco('#7fd4ff'));t.visible=false;t.frustumCulled=false;scene.add(t);return t;});}
const rayos=[0,1,2,3].map(crearRayo),nucleos=[0,1,2,3].map(crearRayo);nucleos.flat().forEach(t=>t.material=matArco('#cfe8ff'));
function trazar(segs,a,b,ancho,temblor){
  let antes=a;
  segs.forEach((t,i)=>{
    const sig=a.clone().lerp(b,(i+1)/10);if(i<9)sig.add(new V().randomDirection().multiplyScalar(temblor));
    estirar(t,antes,sig);t.scale.x=t.scale.z=ancho;t.visible=true;antes=sig;
  });
}
function magia(dt){
  const ahora=performance.now()/1000,ojos=cabeza();
  for(const o of poderes){
    o.obj.position.y=o.y+Math.sin(ahora*3)*.1;o.obj.rotation.y=ahora*2;{const d=o.obj.position.distanceTo(ojos);o.obj.children[0].visible=d<40;o.rot.visible=d>1.3&&d<14;const k=.45+d*.09;o.rot.scale.set(k,k*.1875,1);}
  }
  [...rayos,...nucleos].flat().forEach(t=>t.visible=false);
  manos.forEach((m,i)=>{
    m.fin=null;if(m.preview)m.preview.rotation.y=ahora*5;
    if(!(m.carga>0))return;
    m.carga-=dt;m.tic-=dt;
    const a=posMano(m),dir=apunta(m);lanzador.set(a,dir);
    const h=rayar(lanzador.ray.origin,lanzador.ray.direction);
    m.fin=h&&h.distance<35?h.point.clone():a.clone().addScaledVector(dir,35);
    trazar(rayos[i],a,m.fin,2.4,.8);trazar(nucleos[i],a,m.fin,.7,.45);
    if(m.tic<0){
      m.tic=.25;pulso(m,.8,100);son('toca_rayo',m.fin);chispas(m.fin,COLOR.rayo,20,11,.14);onda(m.fin,'#8fd8ff',2);
      if(h&&h.distance<35){romper(m.fin,2.2);enviar({t:'x',p:m.fin.toArray(),r:2.2});}
      const linea=new THREE.Line3(a,m.fin);
      if(!m.dio&&tocaRival(linea,99)){m.dio=true;golpear(35,dir.clone().multiplyScalar(6));}
      const e=tocaEnemigo(linea,99);if(e&&!m.dados.includes(e)){m.dados.push(e);herirBot(e,35);}
      cosas.forEach(d=>{if(linea.closestPointToPoint(d.obj.position,true,new V()).distanceTo(d.obj.position)<d.r+.3)acertar(d,dir.clone().multiplyScalar(5));});
    }
    if(m.carga<=0)soltarPoder(m);
  });
  for(const r of rivales())r.meta.m.forEach((d,i)=>{if(d.z)trazar(rayos[2+i],r.manos[i].g.position,new V().fromArray(d.z),2.4,.8);});
  for(let i=proyectiles.length-1;i>=0;i--){
    const q=proyectiles[i],o=q.obj;
    o.rotation.x+=dt*4;o.rotation.y+=dt*5;
    if(q.sube){
      q.sube.t-=dt;o.position.y+=dt*2.6;
      if(q.sube.t<=0){
        lanzador.set(o.position,apunta(q.sube.m));
        const desde=cabeza(),mira=apunta(q.sube.m);lanzador.set(desde,mira);
        const h=rayar(lanzador.ray.origin,lanzador.ray.direction);
        q.vel=(h?h.point.clone():desde.addScaledVector(mira,30)).sub(o.position).setLength(24);q.sube=null;
        enviar({t:'p',k:'tierra',p:o.position.toArray(),v:q.vel.toArray()});
      }
      continue;
    }
    q.vida-=dt;q.edad+=dt;
    if(q.tipo==='mistico'&&q.edad>.25){
      const meta=objetivos(false).filter(p=>!q.ajena&&p.distanceTo(o.position)<25)[0];
      if(meta)q.vel.lerp(meta.clone().sub(o.position).setLength(q.vel.length()),Math.min(1,2.5*dt));
    }
    q.vel.y-={fuego:5,tierra:2,mistico:1,hielo:2,vacio:0}[q.tipo]*dt;
    const paso=q.vel.clone().multiplyScalar(dt*freno(o.position,!q.ajena)),largo=paso.length(),linea=new THREE.Line3(o.position.clone(),o.position.clone().add(paso));
    lanzador.set(linea.start,paso.clone().normalize());
    const h=rayar(lanzador.ray.origin,lanzador.ray.direction);
    let p=h&&h.distance<=largo+.2?h.point:null;
    if(!p&&!q.ajena&&(tocaRival(linea,largo)||tocaEnemigo(linea,largo)||cosas.some(d=>linea.closestPointToPoint(d.obj.position,true,new V()).distanceTo(d.obj.position)<d.r+.2)))p=linea.end;
    o.position.add(paso);
    if(q.tipo==='fuego'){luz(o.position,'#c04aff',4,11);fx({tp:7,p:o.position,c:'#c04aff',s:.32,s1:.75,vida:.35,add:.3});}else emitir(q.tipo,o.position,1,1.5);
    if(q.hostil&&!p&&daEnBot(q,linea,largo,.55))p=linea.end;
    if(p||q.vida<0){if(p)impacto(q,p);scene.remove(o);proyectiles.splice(i,1);}
  }
  for(let i=fuegos.length-1;i>=0;i--){
    const f=fuegos[i];f.t-=dt;
    if(Math.random()<.3)fx({tp:9,p:f.p.clone().add(new V((Math.random()-.5)*1.6,0,(Math.random()-.5)*1.6)),c:'#ff7a1f',s:.6+Math.random()*.5,vida:.7});
    if(f.t<0)fuegos.splice(i,1);
  }
  for(let i=parts.length-1;i>=0;i--){
    const q=parts[i];q.vida-=dt;q.vel.y-=q.g*dt;if(q.dr)q.vel.multiplyScalar(1-Math.min(.9,q.dr*dt));if(q.k)comportar(q,dt);q.p.addScaledVector(q.vel,dt);
    if(q.vida<0)parts.splice(i,1);
  }
}

// ===================================================================
//  VARIOS JUGADORES · el anfitrión hace de centro: hasta 6 personas en la misma sala
//  R es siempre "el rival del que se está hablando"; conR(r,f) lo cambia mientras dura f
// ===================================================================
let nadie=null,par=null,con=null,envio=0,nEnv=0,miId=0;const clientes=new Map(),Rs=[],Rlibres=[];let R=null;
const yo={eq:0},MAXJ=6;
const conR=(r,f)=>{const a=R;R=r;try{return f();}finally{R=a;}};
const porId=id=>Rs.find(r=>r.id===id);
const esAliado=o=>partida.on&&o&&o.eq===yo.eq;
const botsE=()=>bots.filter(b=>b.obj.visible&&b.eq!==yo.eq);
const rivales=()=>con?Rs.filter(r=>r.meta&&!r.meta.mu&&r.eq!==yo.eq):[];
const pechoR=r=>r.g.position.clone().setY(r.g.position.y-.35);
// A quién puede perseguir un ataque: los enemigos de quien lo lanzó
function objetivos(ajena){
  if(!ajena)return [...botsE().map(centroBot),...rivales().map(pechoR)];
  const e=R.eq,l=[];if(yo.eq!==e&&muerto<=0)l.push(cabeza());for(const r of Rs)if(r!==R&&r.meta&&!r.meta.mu&&r.eq!==e)l.push(pechoR(r));for(const b of bots)if(b.obj.visible&&b.eq!==e)l.push(centroBot(b));return l;
}
// ===== Disco de luz: lo llevas en la espalda, rebota de verdad y vuelve a tu mano =====
const NEON=['#19d0ff','#ff8a1f'];
function mallaDisco(){
  const g=new THREE.Group(),n=new THREE.MeshBasicMaterial({color:NEON[0]}),o=fis(0x10141f,.8,.22);
  const cu=new THREE.Mesh(new THREE.CylinderGeometry(.155,.155,.018,40),o),bo=new THREE.Mesh(new THREE.TorusGeometry(.162,.0085,8,48),n),bl=new THREE.Mesh(new THREE.TorusGeometry(.162,.0035,6,48),basico('#ffffff')),ce=new THREE.Mesh(new THREE.TorusGeometry(.062,.006,6,32),n);
  bo.rotation.x=bl.rotation.x=ce.rotation.x=Math.PI/2;bl.scale.setScalar(1.045);ce.scale.z=2.4;g.add(cu,bo,bl,ce);
  for(let i=0;i<3;i++)for(const s of [-1,1]){const a=new THREE.Mesh(new THREE.BoxGeometry(.05,.002,.006),n);a.position.set(Math.cos(i*2.094)*.11,s*.0105,Math.sin(i*2.094)*.11);a.rotation.y=-i*2.094;g.add(a);}
  const au=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,8,40),auraDe(NEON[0],1.1));au.rotation.x=Math.PI/2;g.add(au);g.visible=false;scene.add(g);
  return {g,pintar(c){n.color.set(c);au.material.uniforms.c.value.set(c);}};
}
const disco={tiene:false,usos:0,color:0,est:'espalda',m:mallaDisco(),pos:new V(),v:new V(),reb:0,t:0,el:null,perf:false,prep:false,mano:null,golpes:new Map(),h:null,estela:null,giro:0};
const colorDisco=()=>NEON[disco.color];
function nuevoDisco(c=Math.random()<.5?0:1){if(disco.tiene)disco.usos=3;disco.color=c;disco.m.pintar(colorDisco());guardarDisco();}
// Al gastar los tres lanzamientos se deshace: hay que buscar otro
function gastarDisco(m){disco.tiene=false;disco.usos=0;disco.m.g.visible=false;const p=m?posMano(m):cabeza();for(let i=0;i<14;i++)fx({tp:i%3?11:1,p,c:i%4?colorDisco():'#ffffff',s:.14,vida:.5,vel:alAzar(3),g:3});avisar(sandbox?'Disco agotado: vuelve en 10 s':'Disco agotado: busca otro en la ciudad');if(sandbox)luego(VUELVE,()=>{if(sandbox&&!disco.tiene){disco.tiene=true;disco.usos=3;guardarDisco();avisar('Disco de luz: de nuevo en tu espalda');marcador();}});marcador();}
function guardarDisco(){disco.est='espalda';if(disco.mano)disco.mano.disco=false;disco.mano=null;if(disco.estela)disco.estela.vivo=false;disco.estela=null;disco.el=null;}
const enEspalda=p=>{const r=p.clone().sub(cabeza()).applyAxisAngle(ARRIBA,-giroCuerpo());return r.z>.03&&r.y>-.45&&r.y<.4&&Math.abs(r.x)<.5;};
function tomarDisco(m,fijo){
  if(!disco.tiene)return false;if(bloqueado())return avisaBloqueo(),true;
  if(disco.est!=='espalda')return false;
  if(disco.usos<=0){gastarDisco(m);son('error');return true;}
  disco.est='mano';disco.mano=m;m.disco=true;m.discoFijo=!!fijo;m.velH=[];m.loD=null;pulso(m,.6,60);son('disco_toma');0;avisar('Disco: lánzalo soltando el agarre, o con el gatillo');return true;
}
function lanzarDisco(m,dir,rap){
  disco.usos--;disco.est='vuela';m.disco=m.discoFijo=false;disco.mano=m;disco.pos.copy(posMano(m)).addScaledVector(dir,.35);disco.v.copy(dir).setLength(THREE.MathUtils.clamp(rap,20,34));
  disco.reb=0;disco.t=0;disco.el=null;disco.golpes.clear();disco.h={t:0,reac:0,zonas:9};disco.estela=crearEstela(colorDisco(),.13,()=>disco.pos,34,.55);
  pulso(m,.8,70);son('disco_lanza');0;marcador();
}
const presas=()=>{const l=botsE().map(b=>({k:b,p:centroBot(b)}));for(const r of rivales())l.push({k:r,p:pechoR(r)});cosas.forEach(d=>{if(d.tipo!=='hidrante'&&d.tipo!=='ingenio')l.push({k:d,p:d.obj.position.clone()});});return l;};
// Tras un rebote corrige un poco hacia un blanco que ya estaba casi en su camino
function afinar(dir,max,mezcla){
  let mj=max,to=null;for(const q of presas()){if((disco.golpes.get(q.k)||0)>=2)continue;const d=q.p.clone().sub(disco.pos),l=d.length();if(l>32||l<.5)continue;d.divideScalar(l);const a=d.angleTo(dir);if(a<mj&&!rayar(disco.pos,d,l-.4)){mj=a;to=d;}}
  if(to)dir.lerp(to,mezcla).normalize();return !!to;
}
function chispaDisco(p,n){const c=colorDisco();chispas(p,c,9,8,.09,5);chispas(p,'#ffffff',5,6,.06,5);onda(p,c,.9);son('disco_rebota',p,1,.92+disco.reb*.05);if(disco.mano)pulso(disco.mano,.35-disco.reb*.04,28);enviar({t:'db',p:p.toArray(),c:disco.color});}
function pasoDisco(dt){
  const D=disco,g=D.m.g;D.giro+=dt*(D.est==='vuela'||D.est==='vuelve'?26:D.est==='mano'?5:0);
  if(D.est==='espalda'){ // plano contra la espalda, con las cargas que quedan; sin recogerlo no llevas nada
    g.visible=D.tiene;if(!D.tiene)return;if(D.rec){const m=D.rec.m;if((D.rec.t-=dt)<0)D.rec=null;else if(boton(m,1)&&!m.arma&&!m.poder&&!m.red&&!m.disco&&tomarDisco(m)){D.rec=null;return;}}const y=torso.rotation.y;g.position.copy(torso.position).add(new V(0,-.36,.215).applyAxisAngle(ARRIBA,y));g.rotation.set(Math.PI/2,0,-y,'XYZ');g.quaternion.setFromEuler(new THREE.Euler(Math.PI/2,y,0,'YXZ'));g.scale.setScalar(1);D.m.pintar(D.usos?colorDisco():'#2a3350');return;
  }
  g.visible=true;
  if(D.est==='mano'){
    const m=D.mano,q=m.rayo.getWorldQuaternion(new THREE.Quaternion());g.quaternion.copy(q);g.rotateY(D.giro);g.position.copy(posMano(m)).add(new V((m.lado==='left'?1:-1)*.02,0,-.17).applyQuaternion(q));D.pos.copy(g.position);
    const lo=posMano(m).sub(rig.position);if(m.loD&&m.velH)m.velH.push(lo.clone().sub(m.loD).divideScalar(dt).clampLength(0,14));m.loD=lo;if(m.velH.length>6)m.velH.shift();return; // velocidad del brazo, sin contar la caída del cuerpo
  }
  D.t+=dt;const c=colorDisco();
  if(D.est==='vuela'){
    let queda=D.v.length()*dt;const dir=D.v.clone().normalize();
    for(let k=0;k<4&&queda>0;k++){
      const w=rayar(D.pos,dir,queda+.14),al=w?Math.max(0,w.distance-.14):queda,seg=new THREE.Line3(D.pos.clone(),D.pos.clone().addScaledVector(dir,al));
      const pr=presas().find(q=>{const r=q.k.esR?.62:q.k.r?q.k.r+.12:.68;return relojJuego-(D.golpes.get(q.k+'t'+presaId(q.k))||-9)>.35&&seg.closestPointToPoint(q.p,true,new V()).distanceTo(q.p)<r;});
      if(pr){impactoDisco(pr,seg.closestPointToPoint(pr.p,true,new V()),dir);queda=0;break;}
      D.pos.copy(seg.end);queda-=al;
      if(!w)break;
      const b=w.caja,pt=w.point;let mj=1e9;const n=new V();for(const e of ['x','y','z'])for(const [l,s] of [[b.min[e],-1],[b.max[e],1]]){const d=Math.abs(pt[e]-l);if(d<mj&&dir[e]*s<0){mj=d;n.set(0,0,0)[e]=s;}}
      dir.reflect(n);D.pos.addScaledVector(n,.03);D.reb++;chispaDisco(pt,n);afinar(dir,.42,.75);
      if(D.reb>=6){D.est='vuelve';break;}
    }
    D.v.copy(dir).setLength(Math.max(18,D.v.length()-dt*2));
    const z=zonas.find(z=>Math.hypot(z.p.x-D.pos.x,z.p.z-D.pos.z)<z.r&&Math.abs(D.pos.y-z.p.y)<3); // al cruzar una zona se carga con ese elemento
    if(z&&z.el!==D.el){D.el=z.el;D.h.el=z.el;avisar('Disco de '+ELNOM[z.el]);emitir(z.el,D.pos,16,6);son('toca_'+z.el,D.pos,.8);}
    if(D.t>2.6)D.est='vuelve';
    if(D.est==='vuelve'){0;D.t2=0;}
  }else{
    const m=D.mano,a=posMano(m).sub(D.pos),l=a.length();D.t2=(D.t2||0)+dt;D.v.lerp(a.clone().setLength(Math.min(40,24+D.t2*16)),Math.min(1,dt*(4+D.t2*9)));
    const seg=new THREE.Line3(D.pos.clone(),D.pos.clone().addScaledVector(D.v,dt));
    const pr=presas().find(q=>!q.k.esR&&!D.golpes.get(q.k)&&seg.closestPointToPoint(q.p,true,new V()).distanceTo(q.p)<.7);if(pr)impactoDisco(pr,pr.p,D.v.clone().normalize(),true);
    D.pos.copy(seg.end);
    const g2=boton(m,1);if(g2&&!m.gDisco&&l>.5&&l<14)D.prep=relojJuego;m.gDisco=g2; // cerrar la mano justo antes: atrapada perfecta
    if(l<.55||D.t2>4){
      const pf=relojJuego-(D.prep||-9)<.4,libre=!m.arma&&!m.poder&&!m.red;guardarDisco();esperar('disco',1);D.perf=pf;pulso(m,pf?1:.7,pf?130:70);son('disco_vuelve',null,1,pf?1.2:1);
      if(pf){avisar('¡Atrapada perfecta! El próximo lanzamiento pega más');flotar(posMano(m).add(new V(0,.25,0)),'¡Perfecta!',c,.3,1);chispas(posMano(m),c,16,3,.05,0);}
      if(boton(m,1)&&libre&&D.usos>0){tomarDisco(m);avisar(pf?'¡Atrapada perfecta! Lánzalo otra vez':'Disco en la mano');}
      else if(D.usos<=0)gastarDisco(m);
      marcador();return;
    }
  }
  g.position.copy(D.pos);const f=D.v.clone().normalize(),x=new V().crossVectors(ARRIBA,f);if(x.lengthSq()<.01)x.set(1,0,0);x.normalize();const u=new V().crossVectors(f,x).normalize().applyAxisAngle(f,.35);g.quaternion.setFromUnitVectors(ARRIBA,u);g.rotateY(D.giro);g.scale.setScalar(1.35);
  if(D.el)emitir(D.el,D.pos,1,1.2,.1);
}
const idPresa=new Map();let nPresa=0;const presaId=k=>{if(!idPresa.has(k))idPresa.set(k,++nPresa);return idPresa.get(k);};
function impactoDisco(q,p,dir,vuelta){
  const D=disco,d=D.perf?50:D.el?42:35;D.golpes.set(q.k,(D.golpes.get(q.k)||0)+1);D.golpes.set(q.k+'t'+presaId(q.k),relojJuego);
  if(q.k.esR)conR(q.k,()=>golpear(d,dir.clone().multiplyScalar(6)));else if(bots.includes(q.k))herirBot(q.k,d);else acertar(q.k,dir.clone().multiplyScalar(9));
  chispaDisco(p);onda(p,colorDisco(),1.8);if(D.mano)pulso(D.mano,.9,90);son('corte',p);
  if(D.el){const e=D.el;emitir(e,p,16,8);marcar(e,p,1.6);elemento(e,p,2.5,D.h,false);
    if(bots.includes(q.k)){if(e==='hielo'||e==='rayo'||e==='planta')q.k.congelado=1.5;if(e==='viento')q.k.vel.y=9;}
    if(e==='fuego')fuegos.push({p:suelo(p),t:3});if(e==='luz')curar(10);}
  if(vuelta)return;
  D.reb++;const n=dir.clone().negate().add(new V((Math.random()-.5)*.6,.25,(Math.random()-.5)*.6)).normalize();D.pos.copy(p).addScaledVector(n,.75);D.v.copy(n).setLength(26); // salta al siguiente blanco o regresa
  if(!afinar(D.v,2.6,1)||D.reb>=6)D.est='vuelve';D.v.setLength(26);D.t2=0;
}
// Controles del disco en la mano
function usarDisco(m,gatillo,agarre){
  if(gatillo&&!m.antes&&falta('disco')>0){son('seco');pulso(m,.2,20);return;}
  if(gatillo&&!m.antes){const o=posMano(m);lanzarDisco(m,m.apunte?m.apunte.clone().sub(o).normalize():apunta(m),30);return;}
  if(m.discoFijo){if(agarre)m.discoFijo=false;return;}
  if(agarre)return;
  const v=m.velH.reduce((a,b)=>b.length()>a.length()?b:a,new V()),r=v.length();
  if(r<1.7){guardarDisco();son('guarda');pulso(m,.3,30);return;} // soltarlo sin impulso lo devuelve a la espalda
  const d=v.normalize(),ap=m.apunte?m.apunte.clone().sub(posMano(m)).normalize():apunta(m);if(d.angleTo(ap)<.9)d.lerp(ap,.45).normalize(); // respeta tu gesto, con una ayuda leve
  if(falta('disco')>0){guardarDisco();son('seco');return;}
  disco.pos.copy(posMano(m));afinar(d,conf.asist?.2:.05,.6);lanzarDisco(m,d,17+r*2.6);
}
function discoRival(dt){
  const g=R.disco.g,d=R.meta?.dk;g.visible=!!R.meta;if(!R.meta)return;if(!d||d[0]==='e'&&d[5]<0){g.visible=false;if(R.esD){R.esD.vivo=false;R.esD=null;}return;}
  R.disco.pintar(d&&d[1]===0&&d[0]==='e'&&!d[5]?'#2a3350':NEON[d?d[1]:0]);
  if(d&&d[0]==='v'){const p=new V(d[2],d[3],d[4]);g.position.distanceTo(p)>9?g.position.copy(p):g.position.lerp(p,1-Math.exp(-24*dt));g.rotation.set(.3,R.giroD=(R.giroD||0)+dt*26,0);g.scale.setScalar(1.35);if(!R.esD)R.esD=crearEstela(NEON[d[1]],.13,()=>g.position,34,.55);}
  else{if(R.esD){R.esD.vivo=false;R.esD=null;}g.scale.setScalar(1);
    if(d&&d[0]==='m'){const h=R.manos[d[2]];g.quaternion.copy(h.g.quaternion);g.position.copy(h.g.position).add(new V(0,0,-.17).applyQuaternion(h.g.quaternion));}
    else{const y=R.g.rotation.y;g.position.copy(R.g.position).add(new V(0,-.38,.21).applyAxisAngle(ARRIBA,y));g.quaternion.setFromEuler(new THREE.Euler(Math.PI/2,y,0,'YXZ'));}}
}
const estadoDisco=()=>disco.est==='vuela'||disco.est==='vuelve'?['v',disco.color,+disco.pos.x.toFixed(2),+disco.pos.y.toFixed(2),+disco.pos.z.toFixed(2)]:disco.est==='mano'?['m',disco.color,manos.indexOf(disco.mano)]:['e',disco.color,0,0,0,disco.tiene?1:-1];

const CUELLO=new V(0,-.20,.08);
function crearR(id){
  const mat=fis('#2fb36a',.35,.38),g=new THREE.Group(),r={esR:true,id,eq:id,g,mat,meta:null,visto:0,manos:[0,1].map(()=>{
    const h=crearMano(0x2fb36a),hilo=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(),new V()]),new THREE.LineBasicMaterial({color:0xaaffcc})),br=crearBrazo(traje,traje);
    hilo.frustumCulled=false;scene.add(h.g,hilo);return {...h,hilo,br,brazo:br.m,modelos:TIPOS.map(()=>null),arma:null,tipo:0};})};
  // el torso cuelga del cuello y el casco gira aparte. Donde se acierta sigue siendo la columna recta de siempre (tocaRival)
  const pecho=new THREE.Group();r.tr=new THREE.Group();r.tr.add(pecho);r.tr.position.copy(CUELLO);pecho.position.copy(CUELLO).negate();r.cab=casco(mat);cuerpoNuevo(pecho,mat,traje);g.add(r.tr,r.cab);scene.add(g);r.alas=[alita(-1),alita(1)];r.alas.forEach((a,i)=>{a.position.set(i?.09:-.09,-.36,.2);pecho.add(a);});
  r.disco=mallaDisco();r.tela=crearTela(250);r.bar=crearBarrera('#7dffb0');r.eg=egida.malla2.clone();const e=new THREE.Mesh(egida.malla2.children[0].geometry,matEscudo('#5ad0ff'));r.eg.remove(r.eg.children[0]);r.eg.add(e);r.eg.userData={e:e.material};scene.add(r.eg);
  r.bu=new THREE.Mesh(burbuja.m.geometry,matEscudo('#8fa8ff'));scene.add(r.bu);r.marca=crearMarca();verRival(false,r);return r;
}
// El modelo de cada arma se crea la primera vez que ese rival la usa
function armaDeR(h,a){for(const o of h.modelos)if(o)o.visible=false;if(!a)return null;let o=h.modelos[a-1];if(!o){o=h.modelos[a-1]=modelo(TIPOS[a-1]);o.userData.peso=ponerPeso(o,TIPOS[a-1]);scene.add(o);}o.visible=true;return o;}
function crearMarca(){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texturaTexto('▼','#ffffff'),depthWrite:false,fog:false}));s.scale.set(.9,.17,1);s.renderOrder=11;s.visible=false;scene.add(s);return s;}
function ponerMarca(s,p,eq,ve,al=.75){const t=partida.on&&partida.modo!=='todos'&&ve&&eq===yo.eq;s.visible=t;if(!t)return;s.material.color.set(COLEQ[eq]||'#ffffff');s.material.depthTest=false;const k=Math.max(1,p.distanceTo(cabeza())*.09);s.scale.set(2.6*k,.49*k,1);s.position.copy(p).setY(p.y+al);}
function verRival(v,r=R){
  const t=v&&!(r.meta&&r.meta.iv&&!esAliado(r));r.g.visible=r.tela.s.visible=t;if(!t){r.tela.apagar();r.bar.visible=r.eg.visible=r.bu.visible=r.disco.g.visible=r.marca.visible=false;}
  r.manos.forEach(h=>{for(const o of [h.g,h.brazo])o.visible=t;if(!t)h.hilo.visible=false;if(!t)armaDeR(h,0);});r.ve=t;
}
function entraR(id){let r=porId(id);if(r)return r;r=Rlibres.pop()||crearR(id);r.id=id;r.eq=partida.on?partida.j.get(id)?.eq??id:id;r.meta=null;Rs.push(r);return r;}
function saleR(id){const i=Rs.findIndex(r=>r.id===id);if(i<0)return;const r=Rs[i];sueltaAjeno(r);reponerDe(id);r.meta=null;verRival(false,r);if(r.haz){r.haz.quitar();r.haz=null;}if(r.esD){r.esD.vivo=false;r.esD=null;}Rs.splice(i,1);Rlibres.push(r);if(partida.on)partida.j.delete(id);avisar(nombreDe(id)+' salió');son('cierra');}
function tocaRival(linea,limite){
  for(const r of rivales())if([0,.26,.46,.66].some(baja=>{const c=r.g.position.clone();c.y-=baja;const q=linea.closestPointToPoint(c,true,new V());return q.distanceTo(c)<(baja?.23:.18)&&q.distanceTo(linea.start)<=limite;})){R=r;return true;}
  return false;
}
const F3=a=>a.map(v=>Math.round(v*1000)/1000);
const rotos=[],anotaRoto=d=>{rotos.push([...F3(d.p),+d.r.toFixed(2)]);if(rotos.length>260)rotos.shift();}; // lo derribado en esta ronda, para quien entre tarde
function enviar(d){if(d.t==='x')anotaRoto(d);if(!con?.open)return;if(!invitado&&d.de===undefined)d.de=0;if(d.para!==undefined&&!invitado){clientes.get(d.para)?.send(d);return;}con.send(d);}
let ultimoMistico=0;
function golpear(d,k,tipo){
  if(tipo==='mistico'){const t=performance.now();if(t-ultimoMistico<1500)return;ultimoMistico=t;}if(!puedeDanar())return;d=sorpresa(d);
  (R.golpeK??=new V()).copy(k);R.golpeT=performance.now();enviar({t:'g',para:R.id,d,k:F3(k.toArray())});cargarUlti(d*.35);tension(.12);if(R.meta){historieta(R.g.position.clone());flotar(R.g.position.clone().add(new V((Math.random()-.5)*.5,.35,0)),String(d),'#ffd23d',.45,.9);}son('golpe',R.g.position);
}
function red(dt){
  if(con&&(envio-=dt)<0){
    envio=1/(Rs.length<2?30:Rs.length<4?20:15);nEnv++;
    enviar({t:'e',v:vida,mu:muerto>0?1:undefined,iv:capa.t>0?1:undefined,tb:tabla.t>0?1:undefined,dk:estadoDisco(),hb:estadoHab(),bw:barrera.on?F3([...barrera.obj.position.toArray(),...barrera.dir.toArray()]):undefined,c:F3([...cabeza().toArray(),giroCuerpo(),...gestoCabeza()]),m:manos.map(m=>({l:m.lado==='left'?-1:1,g:m.guante?1:0,al:alas?1:0,f:m.f&&F3(m.f),z:m.fin&&F3(m.fin.toArray()),p:F3((m.apoyo?m.bola.position:posMano(m)).toArray()),q:F3(m.bola.quaternion.toArray()),
      a:m.arma?TIPOS.indexOf(m.arma.tipo)+1:0,ap:m.guiando&&m.apunte?F3(m.apunte.toArray()):undefined,w:(w=>w&&F3(w.toArray()))(m.red||m.jala?.obj.position)})),bo:!invitado&&(partida.on||sandbox)&&nEnv%2===0?estadoBots():undefined});
  }
  for(const r of [...Rs])conR(r,()=>verMover(dt));
}
// Cabeceo y ladeo de la cabeza: el giro ya va en la postura
const _gQ=new THREE.Quaternion(),_gE=new THREE.Euler(0,0,0,'YXZ'),_rH=new V(),_rM=new V(),_rV=new V(),_rD=new V();
function gestoCabeza(){_gE.setFromQuaternion(_gQ.setFromAxisAngle(ARRIBA,-giroCuerpo()).multiply(rig.quaternion).multiply(camera.quaternion));return Math.abs(_gE.y)<1?[_gE.x,_gE.z]:[THREE.MathUtils.clamp(_gE.x>0?Math.PI-_gE.x:-Math.PI-_gE.x,-2.2,2.2),0];}
// Cómo se ve moverse a otra persona: torso con peso, cabeza real y golpe al recibir daño. Todo se calcula aquí
function moverTorso(r,c,dt){
  let A=r.an;const p=r.g.position,co=Math.cos(c[3]),se=Math.sin(c[3]);if(!A||A.p.distanceToSquared(p)>9)A=r.an={p:p.clone(),v:new V(),vl:new V(),g:new Muelle(c[3],1.8,.85),in:new Muelle(0,2.3,.55),la:new Muelle(0,2.3,.55),cx:new Muelle(0,4,.6),cz:new Muelle(0,4,.6),hx:c[4]||0,hz:c[5]||0,vida:r.meta.v};
  if(dt<=0)return;_rV.copy(p).sub(A.p).divideScalar(dt).clampLength(0,22);A.p.copy(p);A.v.lerp(_rV,1-Math.exp(-12*dt));A.vl.lerp(A.v,1-Math.exp(-4*dt));
  const loc=(x,z)=>[x*co-z*se,-x*se-z*co],[vl,vf]=loc(A.v.x,A.v.z),[al,af]=loc(A.v.x-A.vl.x,A.v.z-A.vl.z); // a la derecha y hacia delante
  // daño: el cuerpo se dobla hacia donde empuja el golpe y se apaga solo
  const v=r.meta.v??250;if(v<A.vida-.5){const k=Math.min(1,(A.vida-v)/30),e=r.golpeK&&r.golpeT>performance.now()-400?r.golpeK:null,[gl,gf]=e?loc(e.x,e.z):[0,-1],l=Math.hypot(gl,gf)||1;A.in.v+=4.6*k*gf/l;A.la.v+=4.6*k*gl/l;A.cx.v+=(gf/l<0?1:-1)*5*k;A.cz.v-=gl/l*4*k;}A.vida=v;
  let x=-vf*.016-af*.040,z=-vl*.016-al*.040; // las piernas se quedan atrás al arrancar y se adelantan al frenar
  const i=r.meta.m.findIndex(d=>d.w);if(i>=0){_rD.copy(p).sub(r.manos[i].g.position);const [dl,df]=loc(_rD.x,_rD.z),n=Math.hypot(dl,df,_rD.y)||1,k=THREE.MathUtils.clamp(.35-_rD.y/n,0,1)*.75;x+=(df/n-x)*k;z+=(dl/n-z)*k;} // colgado: el cuerpo sigue la línea que baja de la mano
  const T=.34;r.tr.rotation.set(THREE.MathUtils.clamp(A.in.paso(THREE.MathUtils.clamp(x,-T,T),dt),-.5,.5),giroCorto(A.g.paso(A.g.x+giroCorto(c[3]-A.g.x),dt)-c[3]),THREE.MathUtils.clamp(A.la.paso(THREE.MathUtils.clamp(z,-T,T),dt),-.5,.5),'YXZ');
  const k=1-Math.exp(-18*dt);A.hx+=((c[4]||0)-A.hx)*k;A.hz+=((c[5]||0)-A.hz)*k;r.cab.rotation.set(A.hx+A.cx.paso(0,dt),0,A.hz+A.cz.paso(0,dt),'YXZ');
}
function verMover(dt){
  if(R.meta&&performance.now()-R.visto>6000){sueltaAjeno(R);R.meta=null;verRival(false);avisar('Se perdió la señal de '+nombreDe(R.id));}
  if(!R.meta)return;
  const ve=!R.meta.mu&&!(R.meta.iv&&!esAliado(R));if(ve!==R.ve)verRival(ve);
  const k=1-Math.exp(-18*dt),c=R.meta.c,cc=new V(c[0],c[1],c[2]);R.g.position.distanceTo(cc)>8?R.g.position.copy(cc):R.g.position.lerp(cc,k);R.g.rotation.y=c[3];
  if(R.meta.iv&&Math.random()<.10)fx({tp:0,p:R.g.position.clone().add(alAzar(.5)),c:'#8f7bff',s:.05,vida:.5});
  if(!ve)return;
  const col=partida.on&&partida.modo!=='todos'?COLEQ[R.eq]:COLJ[R.id%6];if(R.col!==col){R.col=col;R.mat.color.set(col);}
  ponerMarca(R.marca,R.g.position,R.eq,true,.95);R.tela.poner(R.meta.v??250);R.tela.s.position.copy(R.g.position).setY(R.g.position.y+.52);R.tela.paso(dt,col);
  R.bar.visible=!!R.meta.bw;if(R.meta.bw)colocarBarrera(R.bar,new V().fromArray(R.meta.bw),new V().fromArray(R.meta.bw,3),1);
  if(R.meta.tb){if(Math.random()<.6)fx({tp:0,p:R.g.position.clone().add(new V((Math.random()-.5)*.5,-1.5,(Math.random()-.5)*.5)),c:'#7fe9ff',s:.14,vida:.5});}
  moverTorso(R,c,dt);
  R.meta.m.forEach((d,i)=>{
    const h=R.manos[i],lado=d.l||1,q=new V().fromArray(d.p);
    h.g.position.distanceTo(q)>8?h.g.position.copy(q):h.g.position.lerp(q,k);h.g.quaternion.slerp(new THREE.Quaternion().fromArray(d.q),k);
    cerrar(h.dedos,lado,d.f||[0,0,0]);h.mat.color.set(d.g?0xe8333f:col);R.alas[i].visible=!!d.al;
    if(h.tipo!==d.a||(d.a&&!h.arma)){h.tipo=d.a;h.arma=armaDeR(h,d.a);}else if(h.arma)h.arma.visible=true;
    if(h.arma)enMano(h.arma,h.g.position,h.g.quaternion,lado,d.a===2||d.a===5);if(h.arma?.userData.peso)pasoPeso(h.arma.userData.peso,dt,lado<0?-1:1);
    ponerBrazo(h.br,_rH.set(.2*lado,-.13,0).applyQuaternion(R.tr.quaternion).add(R.tr.position).applyAxisAngle(ARRIBA,c[3]).add(R.g.position),_rM.set(0,0,.085).applyQuaternion(h.g.quaternion).add(h.g.position),lado,c[3]+R.tr.rotation.y,dt);
    h.hilo.visible=!!d.w;if(d.w)h.hilo.geometry.setFromPoints([h.g.position,new V().fromArray(d.w)]);
  });
  discoRival(dt);habRival(dt);
}
function recibir(d){
  if(d.t==='sale')return saleR(d.de);if(d.de===undefined||d.de===miId)return;
  const r=entraR(d.de),a=R;R=r;r.visto=performance.now();try{procesar(d,esAliado(r));}finally{R=a;}
}
function procesar(d,ali){
  if(d.t==='e'){if(!R.meta){R.meta=d;verRival(true);avisar(nombreDe(R.id)+' entró');son('abre');R.g.position.fromArray(d.c);}R.meta=d;if(d.bo&&invitado&&R.id===0)botsNet(d.bo);}
  else if(d.t==='b'){
    const obj=new THREE.Mesh(balaGeo,balaMat);obj.position.fromArray(d.p);scene.add(obj);if(d.s)son(d.s,obj.position);
    balas.push({obj,vel:new V().fromArray(d.v),vida:2,ajena:true});
  }else if(d.t==='z')crearZona(d.el,new V().fromArray(d.p),d.r,{id:d.id,ali});
  else if(d.t==='zq'){const z=zonas.find(z=>z.id===d.id);if(z)quitarZona(z,false);}
  else if(d.t==='c'){const z=zonas.find(z=>z.id===d.id);if(z)quitarZona(z,false);if(d.i>=0&&entorno[d.i]&&entorno[d.i].el!=='agua')entorno[d.i].usado=true;efectoCombo(d.k,new V().fromArray(d.p),true,d.o&&new V().fromArray(d.o));}
  else if(d.t==='su')pintarSup(new V().fromArray(d.p),d.el,d.r,d.f,ali?3:2,false);
  else if(d.t==='mp'){if(MUNDOS[d.i])elegirProximo(d.i);}
  else if(d.t==='mu')abrirFractura(d.i,new V().fromArray(d.p),false,!!d.r,d.k||'fractura',d.a||0);
  else if(d.t==='pm'){const p=new V().fromArray(d.p);if(!invitado)abrirFractura(d.i,p.setY(p.y+3),true,true);}
  else if(d.t==='a')recibirHab(d,ali);
  else if(d.t==='au'){const g=levantarAuto(entorno[d.i],false);if(g)R.auto=g;}
  else if(d.t==='x'){anotaRoto(d);romper(new V().fromArray(d.p),d.r);}
  else if(d.t==='dc'){nuevoDisco(d.c);marcador();}
  else if(d.t==='db'){const p=new V().fromArray(d.p);son('disco_rebota',p);chispas(p,NEON[d.c],9,8,.09,5);onda(p,NEON[d.c],.9);}
  else if(d.t==='rs')ronda();
  else if(d.t==='h')lanzarHechizo(d.k,new V().fromArray(d.o),new V().fromArray(d.d),true,d.i,d.x);
  else if(d.t==='p')lanzar(d.k,new V().fromArray(d.p),new V().fromArray(d.v),true);
  else if(d.t==='k')cayoAlguien(R.id,d.por);
  else if(d.t==='g')recibirDano(d.d,new V().fromArray(d.k),null,d.por??R.id);
  else if(d.t==='bh')golpeInvitado(d);
  else if(d.t==='pi')iniciarPartida(d);else if(d.t==='pt')leerPartida(d);else if(d.t==='pf')terminarPartida(d);
  else if(d.t==='cu'){if(ali&&cabeza().distanceTo(new V().fromArray(d.p))<d.r){curar(d.n);son('cura');}const p=new V().fromArray(d.p);onda(p,'#7dffaa',d.r*.6);son('tambor',p);}
  else if(d.t==='en')eventoEntorno(d);
  else if(d.t==='it')itemRed(d);
  else if(d.t==='sb')sandboxRed(d);
}
// ===================================================================
//  OBJETOS COMPARTIDOS · cada objeto tiene un nombre igual para todos y un solo dueño a la vez.
//  Cada fotograma se compara quién lo tiene con quién lo tenía: así se avisa SIEMPRE, lo suelten como lo suelten.
//  Si dos lo agarran a la vez se queda el de número menor, y todos llegan a la misma conclusión.
// ===================================================================
function usoDe(a){return a.ajeno!=null?'j':a.dueno?'m'+manos.indexOf(a.dueno):a.funda?'c'+a.funda:alas===a||manos.some(m=>m.guante===a)?'x':a.puesto?'g':'';}
const enItem=(k,a,x={})=>enviar({t:'it',k,ep:epoca,id:a.nid,...x});
const estadoItem=a=>({ti:Math.max(0,TIPOT.indexOf(a.tipo)),p:F3(a.obj.position.toArray()),q:F3(a.obj.quaternion.toArray()),v:F3(a.vel.toArray()),w:a.gv&&a.gv.lengthSq()>.01?F3(a.gv.toArray()):undefined,n:a.n,mg:a.mag?1:0,ca:a.cargas,qt:a.quieto?1:0,fl:a.flota?1:0});
function nuevaEpoca(){vaciarObra();puestas.length=rotos.length=0;if(!mando0())return;epoca=(epoca+1)%1e6;enviar({t:'it',k:'ep',ep:epoca});}
// Se gastó una fruta, un poder o un premio del mapa: desaparece para todos
function gastado(o){if(con&&o.nid)enItem('o',o);}
function pasoItems(dt){
  const on=!!con?.open;
  for(const a of armas){
    if(a.ajeno!=null){a.obj.visible=false;continue;}if(!a.nid){a.nid=TOK+(++nItem);a.uso=undefined;}
    const u=usoDe(a);if(u!==a.uso){const antes=a.uso;a.uso=u;if(on)cambioItem(a,u,antes);}
    if(a.sim&&!u){a.sim+=dt;if(a.quieto||a.flota||a.du||a.sim>7){a.sim=0;if(on)enItem('r',a,{p:F3(a.obj.position.toArray()),q:F3(a.obj.quaternion.toArray())});}}
  }
  for(const f of frutasX)if(!f.nid){f.nid=TOK+(++nItem);if(on)enItem('n',f,{l:'f',p:F3(f.obj.position.toArray()),v:f.vuela&&F3(f.vuela.toArray())});}
  for(const d of dones)if(!d.nid){d.nid=TOK+(++nItem);if(on)enItem('n',d,{l:'d',c:d.k,p:F3(d.p.toArray()),co:d.color});}
}
function cambioItem(a,u,antes){
  if(u==='g')return enItem('g',a);
  if(u){a.sim=0;return enItem('t',a,{ti:TIPOT.indexOf(a.tipo),h:u});}
  const q=a.pide;a.pide=null;if(q&&antes&&antes[0]==='m'&&relojJuego-q.t<3&&porId(q.id)){darItem(a,q);return;}
  a.sim=.001;enItem('s',a,estadoItem(a));
}
function pierdoItem(a){for(const m of manos){if(m.arma===a){soltarApoyo(a);a.re=null;m.arma=null;}if(m.guante===a){m.guante=null;soltarRed(m);}if(m.jala===a)m.jala=null;}if(alas===a)alas=false;a.dueno=null;a.funda=0;}
function quedaAjeno(a,id,h){pierdoItem(a);a.ajeno=id;a.hm=h||'m0';a.uso='j';a.puesto=true;a.quieto=false;a.trae=0;a.sim=0;a.flota=false;a.obj.visible=false;a.obj.userData.tapa=false;}
function quedaLibre(a){a.ajeno=null;a.puesto=false;a.funda=0;a.dueno=null;a.uso='';a.sim=0;a.obj.visible=true;a.quieto=false;a.du=0;a.cer=true;for(const h of a.obj.children)h.visible=true;}
function itemDe(d){let a=armas.find(o=>o.nid===d.id);if(!a&&d.ti!==undefined){a=crearArma(TIPOT[d.ti],0,-60,0);a.nid=d.id;a.extra=true;a.trae=0;a.quieto=false;a.uso='';armas.push(a);}return a;}
// Mano de otro jugador, con algo, al alcance de la mía
function manoAjena(p){let r=null;for(const q of Rs){if(!q.meta||q.ve===false)continue;q.manos.forEach((h,i)=>{if(!h.tipo||!h.arma)return;const d=Math.min(h.g.position.distanceTo(p),h.arma.position.distanceTo(p));if(d>.36||r&&d>r.d)return;const l=armas.filter(a=>a.ajeno===q.id&&a.tipo===TIPOS[h.tipo-1]),a=l.find(a=>a.hm==='m'+i)||l[0];if(a)r={a,d,r:q};});}return r;}
function pedirItem(m,h){m.pidio=relojJuego;enItem('pi',h.a,{para:h.r.id,h:manos.indexOf(m)});pulso(m,.4,40);son('toque');}
// Se lo paso a quien lo pidió, de mano a mano
function darItem(a,q){const e=estadoItem(a);quedaAjeno(a,q.id,'m'+q.h);enItem('da',a,{a:q.id,h:q.h,...e});son('toma',null,.7);avisar('Le diste '+(NOMARMA(a.tipo))+' a '+nombreDe(q.id));}
function itemRed(d,de=R.id){
  if(d.k==='ep'){epoca=d.ep;return;}if(d.k==='sn')return leerItems(d);if(d.ep!==undefined&&d.ep!==epoca)return;
  const k=d.k;
  if(k==='o'){let i=dones.findIndex(o=>o.nid===d.id);if(i>=0){vuelveDisco(dones[i]);quitarDon(dones[i]);return;}const o=poderes.find(o=>o.nid===d.id)||frutas.find(o=>o.nid===d.id);if(o){o.obj.visible=false;o.obj.userData.tapa=false;o.vuelve=5;if(o.extra)o.vida=0;}return;}
  if(k==='n'){const p=new V().fromArray(d.p);if(d.l==='f'){const f=frutaExtra(p);f.nid=d.id;if(d.v)f.vuela=new V().fromArray(d.v);}else if(!dones.some(o=>o.nid===d.id)){const o=crearDon(d.c,p,!!d.x||d.x===undefined);o.nid=d.id;if(o.di&&d.co!==undefined){o.color=d.co;o.di.pintar(NEON[d.co]);}}return;}
  const a=itemDe(d);if(!a)return;
  if(k==='t'){const u=usoDe(a);if(u&&u!=='j'&&u!=='g'){if(miId<de){enItem('t',a,{ti:TIPOT.indexOf(a.tipo),h:u});return;}avisar(nombreDe(de)+' lo agarró primero');son('error');}quedaAjeno(a,de,d.h);}
  else if(k==='s'||k==='r'){const u=usoDe(a);if(u&&u!=='j'&&u!=='g'){if(k==='s')enItem('t',a,{ti:TIPOT.indexOf(a.tipo),h:u});return;}if(k==='r'){if(u)return;a.obj.position.fromArray(d.p);a.obj.quaternion.fromArray(d.q);a.vel.set(0,0,0);a.gv?.set(0,0,0);a.du=1;a.duT=.5;return;}
    quedaLibre(a);a.obj.position.fromArray(d.p);a.obj.quaternion.fromArray(d.q);a.vel.fromArray(d.v);a.gv=new V().fromArray(d.w||[0,0,0]);a.trae=0;if(d.n!==undefined){a.n=d.n;a.mag=!!d.mg;a.vista=null;}if(d.ca!=null)a.cargas=d.ca;a.flota=!!d.fl;if(d.qt){a.quieto=true;a.casa.copy(a.obj.position);}}
  else if(k==='g'){const u=usoDe(a);if(u&&u!=='j')return;a.ajeno=null;a.puesto=true;a.uso='g';a.obj.visible=false;}
  else if(k==='pi'){if(!a.dueno){return;}const q={id:de,h:d.h,t:relojJuego};if(!partida.on||esAliado(R)){const m=a.dueno;pulso(m,.6,60);darItem(a,q);}else{if(!a.pide||relojJuego-a.pide.t>2)avisar(nombreDe(de)+' quiere tu arma: suéltala y se la das');a.pide=q;pulso(a.dueno,.35,40);}}
  else if(k==='da'){if(d.a!==miId){quedaAjeno(a,d.a,'m'+d.h);return;}quedaLibre(a);a.trae=0;if(d.n!==undefined){a.n=d.n;a.mag=!!d.mg;a.vista=null;}if(d.ca!=null)a.cargas=d.ca;const m=manos[d.h]||manos[0];a.obj.position.copy(posMano(m));a.vel.set(0,0,0);if(!m.arma&&!m.poder&&!m.disco){tomar(m,a);avisar(nombreDe(de)+' te dio '+NOMARMA(a.tipo));}else a.uso=undefined;}
}
const NOMARMA=t=>({pistola:'la pistola',espada:'la espada',escopeta:'la escopeta',metralleta:'la metralleta',martillo:'el martillo',cohete:'el lanzacohetes',baston:'el bastón'})[t]||NUEVO[t]?.n||'el objeto';
// Lo que ya pasó antes de que alguien entrara: quién tiene qué, qué se movió y qué ya no está
function fotoItems(){
  const l=[];for(const a of armas){if(!a.nid)a.nid=TOK+(++nItem);const u=usoDe(a),b={id:a.nid,ti:TIPOT.indexOf(a.tipo)};if(u==='g')l.push({k:'g',...b});else if(u)l.push({k:'t',...b,h:u==='j'?a.hm:u,de:u==='j'?a.ajeno:miId});else if(!a.quieto||a.casa.y>-10&&a.extra)l.push({k:'s',...b,...estadoItem(a)});a.uso=u;}
  return {t:'it',k:'sn',de:miId,ep:epoca,l,o:[...poderes,...frutas].filter(o=>!o.obj.visible&&!o.obj.userData.tapa&&o.nid).map(o=>o.nid),d:dones.filter(o=>o.nid).map(o=>({id:o.nid,c:o.k,p:F3(o.p.toArray()),co:o.color,x:o.extra?1:0})),pon:sandbox?puestas.filter(q=>!q.h||quedaH(q.h)).map(q=>{const H=q.h&&hechas.get(q.h);return H&&q.c==='bola'?{...q,p:F3(H.co[0].obj.position.clone().setY(H.co[0].obj.position.y-1.35).toArray())}:q;}):[],mb:modoBots,x:rotos,fr:frutasX.filter(f=>f.nid&&f.obj.visible).map(f=>({id:f.nid,p:F3(f.obj.position.toArray()),v:f.vuela?F3(f.vuela.toArray()):undefined})),ri:ingenios.filter(q=>q.t==='nodo'&&q.to>1&&q.Ca).map(q=>({i:q.id,to:+q.to.toFixed(1),c:q.Ca.map(A2)})),mn:municiones.filter(q=>q.extra&&q.on).map(q=>({t:q.t,p:F3(q.p.toArray()),v:q.vy,n:q.n,id:q.nid})),cp:vivasC.filter(v=>v.ok()&&!(v.o&&v.o.t<1.5)).map(v=>({D:v.dat.D,p:F3((v.p?v.p():v.dat.p).toArray()),an:v.dat.an,q:F3(v.dat.q.toArray()),eq:v.dat.eq,de:v.dat.de,t:v.o?Math.round(v.o.t):undefined}))};
}
function leerItems(d){
  epoca=d.ep;for(const q of d.l)itemRed(q,q.de??0);for(const id of d.o)itemRed({k:'o',id});for(const f of frutas)if(f.extra);
  const v=new Set(d.d.map(q=>q.id));for(const o of [...dones])if(!v.has(o.nid))quitarDon(o);for(const q of d.d)itemRed({k:'n',l:'d',...q});
  if(sandbox){Object.assign(modoBots,d.mb||{});d.pon.forEach(q=>ponerCosa(q,false));}
  for(const q of d.fr||[])if(!frutas.some(f=>f.nid===q.id)){const f=frutaExtra(new V().fromArray(q.p));f.nid=q.id;if(q.v)f.vuela=new V().fromArray(q.v);}
  for(const w of d.ri||[]){const q=ingenios.find(q=>q.id===w.i);if(q&&!(q.to>0)){q.D.abre(q,false,w.c.map(v=>new V().fromArray(v)));q.to=w.to;}}
  for(const q of d.mn||[]){const c=crearMunicion(q.t,new V().fromArray(q.p),true,q.n);c.vy=q.v;c.nid=q.id;}
  for(const c of d.cp||[]){grupoRed(c.D);const n=vivasC.length;crearCopia(c.D,new V().fromArray(c.p),c.an,false,c.eq,new THREE.Quaternion().fromArray(c.q).normalize(),c.de);const v=vivasC[vivasC.length-1];if(c.t&&v?.o&&v.dat.D===c.D)v.o.t=c.t;}
  const ep=epoca;(d.x||[]).forEach(([x,y,z,r],i)=>luego(.4+i*.07,()=>{if(ep===epoca){rotos.push([x,y,z,r]);romper(new V(x,y,z),r);}}));
}
function sueltaAjeno(r){for(const a of armas)if(a.ajeno===r.id){quedaLibre(a);a.obj.position.copy(r.g.position);a.vel.set(0,.5,0);a.trae=0;if(!invitado)a.uso=undefined;}}
// La misma persona vuelve a entrar: su lugar viejo se cierra al momento
function unaSolaVez(id,tok){const c=clientes.get(id);if(!c)return;for(const [k,o] of [...clientes])if(k!==id&&o.tok===tok){clientes.delete(k);o.jid=null;saleR(k);for(const q of clientes.values())if(q.open)q.send({t:'sale',de:k});try{o.close();}catch(e){}}c.tok=tok;estado('Código '+codigoSala+' · '+(clientes.size+1)+' de '+MAXJ+' jugadores. Entra en VR y elige el modo.');}
// ---- Sandbox con amigos ----
function mandarBots(tr){enviar({t:'sb',bots:{n:modoBots.n,on:botsOn,q:modoBots.quietos,m:modoBots.manso,tr}});}
function sandboxRed(d){
  if(d.on===1){if(panel.g.visible){panel.g.visible=false;pausado=false;}entrarSandbox();avisar('Sandbox con tus amigos: clic en el stick izquierdo para el panel');}
  else if(d.on===0){if(sandbox){if(panel.g.visible){panel.g.visible=false;pausado=false;}salirSandbox();cartel.visible=true;avisar('El anfitrión elige el siguiente modo');}}
  if(!sandbox)return;if(d.toma||d.quita)obraRed(d);if(d.pon){if(obra.m&&obra.d?.h&&obra.d.h===d.pon.h)finObra();ponerCosa(d.pon,false);}if(d.lim)limpiarCreado(),puestas.length=0;
  if(d.bots){const b=d.bots,cambia=b.n!==modoBots.n||b.on!==botsOn;modoBots.n=b.n;botsOn=b.on;modoBots.quietos=b.q;modoBots.manso=b.m;if(mando0()){if(cambia||b.tr)bots.forEach(revivir);for(const [i,...p] of b.tr||[]){bots[i].obj.position.fromArray(p);bots[i].golpe=bots[i].tiro=1.5;}}if(panel.g.visible&&panel.modo==='objetos')montar('objetos');}
}
const estado=t=>document.getElementById('estado').textContent=t;
let codigoSala='';
function limpiarRed(){for(const c of clientes.values()){c.jid=null;c.close();}clientes.clear();con=null;for(const r of [...Rs])saleR(r.id);miId=0;yo.eq=0;cancelarPartida();}
// Enlace y botón para actualizar. Si la sala tiene otra versión, el botón lleva a ella y conserva el código
const enlaceVersion=v=>location.origin+location.pathname+'?v='+v;
function avisoVersion(v){if(!(v>VERSION))return;const b=document.getElementById('actualizar'),k=document.getElementById('codigo').value.trim();b.hidden=false;b.textContent='Actualizar a la versión '+v;b.onclick=()=>location.replace(location.pathname+'?v='+v+(invitado&&/^\d{4}$/.test(k)?'&sala='+k:''));}
{const k=new URLSearchParams(location.search).get('sala');if(/^\d{4}$/.test(k||''))document.getElementById('codigo').value=k;}
// Anfitrión: cada invitado recibe un número y todo lo que manda se reparte a los demás
function aceptar(c){
  if(c.jid!==undefined)return;let id=1;while(clientes.has(id))id++;
  if(id>=MAXJ){c.on('open',()=>{c.send({t:'lleno'});setTimeout(()=>c.close(),400);});return;}
  c.jid=id;clientes.set(id,c);let listo=false;
  // Primero se comparan las versiones; hasta entonces no entra al juego ni recibe nada de él
  const fuera=v=>{if(c.jid==null)return;c.jid=null;clientes.delete(id);if(c.open)c.send({t:'vieja',de:0,v:VERSION});setTimeout(()=>c.close(),500);
    if(v>VERSION){avisoVersion(v);avisar('Hay una versión nueva del juego: actualiza');estado('Alguien quiso entrar con la versión '+v+' y tú tienes la '+VERSION+'. Toca «Actualizar» y crea la sala otra vez.');}
    else{avisar('Alguien intentó entrar con otra versión');estado('Código '+codigoSala+'. Alguien intentó entrar con '+(v?'la versión '+v:'una versión anterior')+' y no pudo. Pídele que abra: '+enlaceVersion(VERSION));}};
  c.on('open',()=>{c.send({t:'ver',de:0,v:VERSION});setTimeout(()=>{if(!listo)fuera(0);},6000);});
  const admitir=tok=>{listo=c.listo=true;
    con=con||{get open(){return clientes.size>0;},send:d=>{for(const k of clientes.values())if(k.open&&k.listo)k.send(d);}};
    c.send({t:'hola',id,otros:[...clientes].filter(([k,o])=>k!==id&&o.listo).map(([k])=>k)});c.send({t:'mu',de:0,i:mundo.fase==='calma'?mundo.i:mundo.sig,p:[0,8,0],r:1});
    entraR(id);if(partida.on)sumarTarde(id);else if(sandbox)c.send({t:'sb',de:0,on:1});c.send(fotoItems());estado('Código '+codigoSala+' · '+(clientes.size+1)+' de '+MAXJ+' jugadores. Entra en VR y elige el modo.');avisar('Se conectó '+nombreDe(id));if(panel.modo==='modos'&&panel.g.visible)montar('modos');if(tok)unaSolaVez(id,tok);
  };
  c.on('data',d=>{if(c.jid==null)return;if(d.t==='ver'){if(listo)return;d.v===VERSION?admitir(d.tok):fuera(+d.v||0);return;}if(!listo)return;d.de=c.jid;if(d.para!==undefined&&d.para!==0){clientes.get(d.para)?.send(d);return;}if(d.para===undefined&&!['bh','ver','pm'].includes(d.t))for(const [k,o] of clientes)if(k!==c.jid&&o.open&&o.listo)o.send(d);recibir(d);});
  c.on('close',()=>{if(c.jid==null||clientes.get(c.jid)!==c)return;clientes.delete(c.jid);saleR(c.jid);for(const o of clientes.values())if(o.open)o.send({t:'sale',de:c.jid});if(!clientes.size)con=null;estado('Código '+codigoSala+' · '+(clientes.size+1)+' de '+MAXJ+' jugadores.');});
}
function enlazar(c){ // invitado
  con=c;let listo=false;const cola=[]; // lo que llegue antes de saber la versión espera su turno
  const fuera=v=>{if(con!==c)return;listo=null;con=null;limpiarRed();setTimeout(()=>c.close(),100);avisoVersion(v);avisar(v>VERSION?'Actualiza el juego para entrar a esa sala':'Esa sala usa una versión anterior');
    estado(v>VERSION?'Esa sala usa la versión '+v+' y tú tienes la '+VERSION+'. Toca «Actualizar» y vuelve a unirte.':'Esa sala usa '+(v?'la versión '+v:'una versión anterior')+' y tú tienes la '+VERSION+'. Pide al anfitrión que abra '+enlaceVersion(VERSION)+' y cree la sala otra vez.');};
  c.on('open',()=>{c.send({t:'ver',v:VERSION,tok:TOK});estado('Comprobando la versión…');setTimeout(()=>{if(listo===false)fuera(0);},6000);});
  c.on('data',d=>{if(listo===null)return;if(d.t==='ver'||d.t==='vieja'){if(d.v!==VERSION)return fuera(+d.v||0);if(!listo){listo=true;estado('Conectado. ¡Entra en VR!');avisar('Conectado');cola.splice(0).forEach(recibe);}return;}if(d.t==='lleno')listo=true;listo?recibe(d):cola.push(d);});
  const recibe=(d=>{if(d.t==='hola'){miId=d.id;yo.eq=miId;d.otros.forEach(entraR);entraR(0);ronda();avisar('Eres '+COLNOM[miId]+'. El anfitrión elige el modo');}else if(d.t==='lleno')estado('La sala ya tiene '+MAXJ+' jugadores.');else recibir(d);});
  c.on('close',()=>{if(con!==c)return;limpiarRed();estado('Se cerró la sala. Puedes volver a unirte con el mismo código.');avisar('Se cerró la sala');if(renderer.xr.isPresenting){invitado=false;abrirPanel('modos');}});
}
const MENSAJE={'peer-unavailable':'No existe una sala con ese código. Revisen el número.','unavailable-id':'Ese código ya está en uso. Crea la sala otra vez.','network':'Sin conexión con el servidor de salas. Revisa el internet.','browser-incompatible':'Este navegador no permite multijugador.'};
function sala(esInvitado){
  let codigo=document.getElementById('codigo').value.trim();
  if(esInvitado&&!codigo){estado('Escribe el código de la sala');return;}
  if(!esInvitado)codigo=String(1000+Math.floor(Math.random()*9000));
  par?.destroy();limpiarRed();sandbox=false;invitado=esInvitado;bajas=muertes=0;codigoSala=codigo;ronda();
  par=new Peer(esInvitado?undefined:'telaranas-vr-'+codigo);
  par.on('open',()=>{
    if(esInvitado){estado('Conectando…');enlazar(par.connect('telaranas-vr-'+codigo,{serialization:'json',reliable:true}));}
    else estado('Tu código: '+codigo+'. Pásaselo a tus amigos (hasta 5).');
  });
  par.on('connection',aceptar);
  par.on('disconnected',()=>{if(par&&!par.destroyed)setTimeout(()=>par&&!par.destroyed&&par.reconnect(),1500);});
  par.on('error',e=>estado(MENSAJE[e.type]||'Error de conexión: '+e.type));
}
const ELNOM={fuego:'Fuego',agua:'Agua',hielo:'Hielo',rayo:'Rayo',tierra:'Tierra',viento:'Viento',planta:'Planta',veneno:'Veneno',luz:'Luz',vacio:'Vacío',mistico:'Místico',dragon:'Dragón'};
document.getElementById('listaCombos').innerHTML=Object.entries(COMBO).filter(([k])=>!k.includes('gasolina')).map(([k,c])=>{const [a,b]=k.split('+');return '<dt>'+ELNOM[a]+' + '+ELNOM[b]+'</dt><dd>'+c.n+'</dd>';}).join('');
document.getElementById('listaUni').innerHTML=MUNDOS.map(M=>'<dt>'+M.n+'</dt><dd>'+M.lema+'. '+M.uso+'.</dd>').join('');
document.getElementById('listaObj').innerHTML=[...Object.values(NUEVO).map(o=>[o.n,o.d]),['Barriles','Explotan con su elemento y se contagian entre ellos.'],['Bola gigante','Empújala con las manos o a golpes: arrolla lo que encuentre.'],['Hidrantes','Rómpelos: el chorro te levanta y moja la calle.'],['Cañón humano','Asómate a la boca y mira hacia dónde volar.'],['Cápsulas','Caen del cielo durante la partida. Tócalas para abrirlas.']].map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('');
document.getElementById('sandbox').onclick=()=>{
  if(con){if(invitado){estado('El anfitrión decide cuándo entrar al sandbox.');return;}sandbox?salirSandbox():entrarSandbox();estado(sandbox?'Sandbox compartido con tus amigos. Entra en VR.':'Código '+codigoSala+'. Entra en VR y elige el modo.');document.getElementById('sandbox').textContent=sandbox?'Volver a las partidas':'Sandbox';return;}
  par?.destroy();par=null;limpiarRed();invitado=false;sandbox=!sandbox;ronda();
  pausado=false;panel.g.visible=false;cartel.visible=true;estado(sandbox?'Sandbox: todo disponible para probar, sin partida.':'Toca Entrar en VR y elige un modo.');document.getElementById('sandbox').textContent=sandbox?'Volver a las partidas':'Sandbox';if(!entrar.disabled)entrar.textContent=sandbox?'Entrar al sandbox':'Entrar en VR';
};
document.getElementById('crear').onclick=()=>sala(false);
document.getElementById('unir').onclick=()=>sala(true);

