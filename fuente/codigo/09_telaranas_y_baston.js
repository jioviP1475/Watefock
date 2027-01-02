// ===== Textos flotantes, vida en telaraña y detalles =====
const flotantes=[];
function texturaTexto(t,c){
  const k=t+c;if(texTexto[k])return texTexto[k];
  const v=document.createElement('canvas');v.width=512;v.height=96;const g=v.getContext('2d');
  let n=58;do{g.font='900 '+n+'px sans-serif';n-=3;}while(g.measureText(t).width>490&&n>18);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=11;g.strokeStyle='#070a1c';g.strokeText(t,256,50);g.fillStyle=c;g.fillText(t,256,50);
  return texTexto[k]=new THREE.CanvasTexture(v);
}
var letreros;
function rotulo(t,c,ancho){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texturaTexto(t,c),depthWrite:false}));s.scale.set(ancho,ancho*.1875,1);(letreros=letreros||[]).push(s);return s;}
// ---------- Los letreros no se escriben encima del marcador ----------
const MARC={x0:-.545,x1:-.185,y0:.06,y1:.295},_eM=new V(),_qM=new THREE.Quaternion(),_wM=new V();
function sobreMarcador(p,sx,sy){if(!cartel.visible)return null;_qM.copy(rig.quaternion).multiply(camera.quaternion).invert();_eM.copy(p).sub(cabeza()).applyQuaternion(_qM);const z=-_eM.z;if(z<.1)return null;const x=_eM.x/z,y=_eM.y/z,w=sx*.5/z,h=sy*.42/z;return x+w>MARC.x0&&x-w<MARC.x1&&y+h>MARC.y0&&y-h<MARC.y1?{z,x,y,w,h}:null;}
function esquivaMarcador(s){const o=sobreMarcador(s.position,s.scale.x,s.scale.y);if(!o)return;_eM.set(o.x*o.z,(MARC.y0-o.h-.012)*o.z,-o.z).applyQuaternion(_qM.invert());s.position.copy(_eM).add(cabeza());} // los de la cámara y el Sandbox bajan un poco
let letT=0;function pasoLetreros(dt){letT-=dt;const lim=letT<0;if(lim)letT=5;for(let i=(letreros||[]).length-1;i>=0;i--){const s=letreros[i];if(lim){let a=s;while(a.parent)a=a.parent;if(a!==scene){letreros.splice(i,1);continue;}}if(!s.visible||s.parent&&!s.parent.visible)continue;s.getWorldPosition(_wM);s.material.visible=!sobreMarcador(_wM,s.scale.x,s.scale.y);}} // los de los objetos se ocultan mientras quedan detrás
function flotar(p,t,c,tam=.8,dur=1){
  if(flotantes.length>=14)scene.remove(flotantes.shift().s);
  const claro='#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.55).getHexString(),s=rotulo(t,claro,tam*3);
  s.material.depthTest=false;s.renderOrder=11;s.position.copy(p);scene.add(s);flotantes.push({s,t:dur,dur});
}
// Barra de vida de los demás: fina, sin números, y solo aparece si de verdad los estás viendo de cerca
const geoBarraV=new THREE.PlaneGeometry(1,1),VBARRA='uniform float w;varying vec2 q;void main(){q=position.xy*vec2(9.6,2.2);vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,z=normalize(cameraPosition-c),r=normalize(cross(vec3(0.,1.,0.),z)),u=cross(z,r);gl_Position=projectionMatrix*viewMatrix*vec4(c+r*position.x*w+u*position.y*w*.2292,1.);}';
const FBARRA=`precision highp float;varying vec2 q;uniform float f,p,a,e,t;uniform vec3 c;
float sd(vec2 v,vec2 b,float r){vec2 d=abs(v)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){float px=max(fwidth(q.y),.0001),fu=smoothstep(px,-px,sd(q,vec2(4.5,.56),.56)),de=smoothstep(px,-px,sd(q,vec2(4.28,.34),.34)),x=(q.x+4.28)/8.56,s=fwidth(x)+.0001;
  vec3 v=mix(c*.74,min(vec3(1.),c*1.12+.05),smoothstep(-.34,.34,q.y));v=mix(v,vec3(1.),t);
  vec3 o=vec3(.085,.10,.15);o=mix(o,vec3(.96,.93,.86),smoothstep(s,-s,x-p));o=mix(o,v,smoothstep(s,-s,x-f));
  float m=min(min(abs(x-.25),abs(x-.5)),abs(x-.75));o*=1.-.42*smoothstep(s*1.4,s*.4,m);
  float es=e>0.?smoothstep(px,-px,sd(q-vec2(-4.28+4.28*e,.80),vec2(4.28*e,.11),.11)):0.;
  vec3 k=mix(vec3(.02,.03,.06),o,de);float al=max(fu*mix(.66,.97,de),es);k=mix(k,vec3(.45,.84,1.),es);if(al<.01)discard;gl_FragColor=vec4(k,al*a);}`;
const despejado=(o,p,dy)=>{const v=p.clone();v.y+=dy;v.sub(o);const l=v.length();return l<.3||!rayar(o,v.divideScalar(l),l-.12);};
const CERCAV=26,HERIDOV=55; // metros: a la vista normal y durante unos segundos después de herirlo
function crearTela(max){
  const s=new THREE.Group(),u={f:{value:1},p:{value:1},a:{value:0},e:{value:0},t:{value:0},w:{value:.5},c:{value:new THREE.Color('#ff5264')}},m=new THREE.Mesh(geoBarraV,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:VBARRA,fragmentShader:FBARRA}));
  m.renderOrder=10;m.frustumCulled=false;m.visible=false;s.add(m);scene.add(s);
  const o={s,m,v:max,antes:1,espera:0,herido:0,al:0,ve:false,tv:Math.random()*.2,col:'',
    pintar(){},
    poner(n){if(n===o.v)return;if(n>o.v)o.antes=Math.max(o.antes,n/max);else{o.herido=4;u.t.value=.75;}o.v=n;o.espera=.4;},
    apagar(){o.al=0;o.herido=0;m.visible=false;},
    paso(dt,col='#ff5264',esc=0){
      const f=Math.max(0,Math.min(1,o.v/max)),c=cabeza(),d=s.position.distanceTo(c),lim=o.herido>0?HERIDOV:CERCAV;
      o.espera-=dt;o.herido-=dt;if(o.espera<0&&o.antes>f)o.antes=Math.max(f,o.antes-dt*.8);if(o.antes<f)o.antes=f;
      if((o.tv-=dt)<0){o.tv=.13+Math.random()*.06;o.ve=d<lim&&(despejado(c,s.position,-.5)||despejado(c,s.position,-1.1));}
      const k=o.ve?Math.max(0,Math.min(1,(lim-d)/7)):0;o.al+=(k-o.al)*Math.min(1,dt*10);if(k===0&&o.al<.03)o.al=0;
      m.visible=o.al>0;if(!m.visible)return;if(o.col!==col){o.col=col;u.c.value.set(col);}
      u.f.value=f;u.p.value=o.antes;u.e.value=Math.max(0,Math.min(1,esc));u.a.value=o.al*(f<=.25?.82+.18*Math.sin(uT.value*9):1);u.t.value=Math.max(0,u.t.value-dt*4);u.w.value=Math.max(.3,Math.min(.95,d*.064));}};
  return o;
}
let dolor=0;
const tunel=(()=>{const v=document.createElement('canvas');v.width=v.height=128;const g=v.getContext('2d'),d=g.createRadialGradient(64,64,22,64,64,64);d.addColorStop(0,'#00000000');d.addColorStop(.6,'#05030fcc');d.addColorStop(1,'#05030fff');g.fillStyle=d;g.fillRect(0,0,128,128);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(v),transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));s.position.z=-.45;s.scale.setScalar(2.6);s.renderOrder=7;s.visible=false;camera.add(s);return s;})();
const vineta=(()=>{const v=document.createElement('canvas');v.width=v.height=128;const g=v.getContext('2d'),d=g.createRadialGradient(64,64,26,64,64,64);d.addColorStop(0,'#ff2a5000');d.addColorStop(1,'#ff2a50ff');g.fillStyle=d;g.fillRect(0,0,128,128);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(v),transparent:true,opacity:0,depthTest:false,depthWrite:false}));s.position.z=-.5;s.scale.setScalar(1.7);s.renderOrder=12;s.visible=false;camera.add(s);return s;})();
// El borde rojo se carga hacia el lado de donde vino el golpe. En el Sandbox dice además quién fue
let pegaT=-99;const ladoG=new V();
function quienPega(d,dir,por){
  ladoG.set(0,0,0);if(dir&&dir.lengthSq()>.01)ladoG.copy(dir).normalize().negate().applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion).invert());
  if(!sandbox||relojJuego-pegaT<8)return;const b=bots.find(b=>b.id===por);if(!b)return;pegaT=relojJuego;avisar('Te ataca un enemigo con '+({pistola:'pistola',espada:'espada',fuego:'fuego'}[b.arma]||b.arma)+': −'+d+'\nMenú › Pruebas › Atacan: no');
}
function recibirDano(d,k,desde,por){ // desde: dirección en la que viaja el golpe
  if(invul>0||muerto>0||!puedeDanar())return;if(por!=null&&por!==miId){golpePor=por;golpeT=relojJuego;}tension(.25);
  if((k||desde)&&parar(d,desde||k))return;
  d=Math.round(defensa(d,desde||k));if(d<=0){marcador();return;}
  if(d>10)manos.forEach(quitarOrbe); // un golpe fuerte interrumpe la carga
  if(!probar.inv||!sandbox)vida-=d;finCapa();dolor=Math.min(1,.35+d/60);quienPega(d,desde||k,por);
  if(k){vel.addScaledVector(k,REGLA.empuje());vel.y+=1.5;manos.forEach(m=>m.ancla=null);}
  manos.forEach(m=>pulso(m,d>10?1:.4,d>10?120:50));son('dano',null,Math.min(1.1,.45+d/70));
  if(vida<=0){
    if(con||partida.on)morir();
    else{vida=250;invul=4;bots.forEach(revivir);avisar('Caíste. Vida recuperada');}
  }
  marcador();
}
// Plataformas de impulso repartidas por las calles
const impulsos=[[6,-8],[36,0],[-36,0],[0,38],[0,-38],[52,30],[-52,-30],[66,-30],[-66,30],[30,-66],[-30,52],[22,-30],[-22,30]].filter(([x,z])=>!cajas.some(b=>!b.fijo&&b.distanceToPoint(new V(x,.6,z))<1.2)).map(([x,z])=>{
  const g=new THREE.Group();
  const M=(geo,m,x,y,z,r=[0,0,0],e=[1,1,1])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(...r);o.scale.set(...e);g.add(o);},ac=fis('#5a6272',.85,.38,0,{capa:13}),os=fis('#232936',.5,.5,0,{capa:20}),lu=fis('#39d5ff',0,.3,.95),bl=fis('#dff8ff',0,.3,.8);
  M(new THREE.CylinderGeometry(1.22,1.36,.13,28),ac,0,.065,0);M(new THREE.CylinderGeometry(1.08,1.12,.05,28),os,0,.15,0);M(new THREE.TorusGeometry(1.10,.028,6,40),lu,0,.175,0,[Math.PI/2,0,0]);M(new THREE.TorusGeometry(.62,.018,6,32),bl,0,.18,0,[Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const a=i*.785;M(new THREE.BoxGeometry(.20,.06,.10),ac,Math.cos(a)*1.24,.13,Math.sin(a)*1.24,[0,-a,0]);M(new THREE.BoxGeometry(.30,.012,.05),lu,Math.cos(a)*.86,.18,Math.sin(a)*.86,[0,-a,0]);}
  for(const [y,e] of [[.42,1],[.68,.78],[.92,.56]])for(const s of [0,1,2]){const a=s*2.094;M(new THREE.BoxGeometry(.05,.05,.40*e),lu,Math.cos(a)*.13*e,y,Math.sin(a)*.13*e,[.62*Math.sin(a+1.57)*0+.0,-a+1.5708,.0]);}M(new THREE.ConeGeometry(.16,.24,3),bl,0,1.18,0);
  fundir(g);g.position.set(x,0,z);scene.add(g);return {g,x,z,t:0};
});
function dinamica(dt){
  const c=cabeza();
  for(const i of impulsos){i.t-=dt;i.g.rotation.y+=dt;
    if(i.t<0&&c.y-(i.y||0)<2&&c.y>(i.y||0)&&Math.hypot(c.x-i.x,c.z-i.z)<(i.r||1.3)){i.t=1;vel.y=15;dirigir();manos.forEach(m=>{m.ancla=null;pulso(m,.9,120);});onda(new V(i.x,(i.y||0)+.2,i.z),'#39d5ff',2.5);son('impulso',new V(i.x,(i.y||0)+1,i.z));}}
  for(let i=flotantes.length-1;i>=0;i--){const f=flotantes[i];f.t-=dt;f.s.visible=true;f.s.position.y+=dt*.7;f.s.material.opacity=Math.min(1,f.t/f.dur*2.5);if(f.t<0){scene.remove(f.s);f.s.material.dispose();flotantes.splice(i,1);}}
  const tq=cegar>0?1:conf.vineta?Math.min(1,Math.max(0,(vel.length()-5)/9)):0;tunel.material.opacity+=(tq-tunel.material.opacity)*Math.min(1,dt*(cegar>0?30:7));tunel.visible=tunel.material.opacity>.02;
  dolor=Math.max(0,dolor-dt*1.8);vineta.position.x=-ladoG.x*.20;vineta.position.y=Math.max(0,ladoG.z)*.14;vineta.visible=dolor>.01;vineta.material.opacity=dolor*.75;
  bots.forEach(b=>{if(b.obj.visible)b.tela.paso(dt,partida.on&&partida.modo!=='todos'?COLEQ[b.eq]:'#ff5264',b.escudo/45);else if(b.tela.al)b.tela.apagar();});
}

// ===== Telarañas: asistencia opcional y balanceo con inercia =====
// conf.asist → 0: apuntas tú · 1: suave (solo si ibas a fallar por poco) · 2: alta
function anclaRed(o,dir){
  const h=rayar(o,dir,80);if(!conf.asist)return h?h.point:null;
  const alta=conf.asist===2,sirve=q=>q&&q.distance>(alta?4:3)&&q.point.y>o.y+(alta?1.5:.6);
  if(h&&(sirve(h)||dir.y<(alta?.1:.25)||!alta))return h.point; // en suave, si apuntas a algo se respeta siempre
  const lado=new V().crossVectors(dir,ARRIBA);if(lado.lengthSq()<.01)lado.set(1,0,0);lado.normalize();
  const alza=new V().crossVectors(lado,dir);
  for(const grupo of alta?[[.1,.2,.32],[.46,.62]]:[[.06,.12,.18],[.27],[.4]]){
    let mejor=null,mp=-1e9;
    for(const a of grupo)for(let k=0;k<8;k++){
      const g=k*Math.PI/4+a*4,v=dir.clone().addScaledVector(lado,Math.cos(g)*Math.tan(a)).addScaledVector(alza,Math.sin(g)*Math.tan(a)).normalize(),q=rayar(o,v,65);
      if(!sirve(q))continue;
      const nota=-a*(alta?30:70)-Math.abs(q.distance-24)*(alta?.18:.06)+Math.min(16,q.point.y-o.y)*(alta?.3:.12);if(nota>mp){mp=nota;mejor=q.point;}
    }
    if(mejor)return mejor;
  }
  return h?h.point:null;
}
let pisoRed=0,pisoT=0,enSuelo=0,sueltaT=-9;
const rumboRed=new V(0,0,-1);
// Gira la velocidad hacia donde miras, sin cambiar su magnitud (solo en vuelo libre, nunca colgado)
function virar(rad){
  const r=Math.hypot(vel.x,vel.z);if(r<3)return;
  let a=giroCuerpo()-Math.atan2(-vel.x,-vel.z);a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>2.2)return; // mirar atrás no te frena
  vel.applyAxisAngle(ARRIBA,THREE.MathUtils.clamp(a*1.6,-1,1)*rad);
}
// Movimiento de la mano respecto a tu cabeza, en el marco del mundo: no cuenta los giros de palanca ni el vuelo del cuerpo
function gestoMano(m,dt){
  const rel=m.grip.position.clone().sub(camera.position).multiplyScalar(1.35);if(!m.hv)m.hv=new V();
  if(!m.relG||!m.pad){m.relG=rel;m.hv.set(0,0,0);return;}
  const v=rel.clone().sub(m.relG).divideScalar(dt);m.relG=rel;if(v.lengthSq()>484)v.set(0,0,0); // salto del seguimiento
  m.hv.lerp(v.applyQuaternion(rig.quaternion),1-Math.exp(-dt/.02));
}
// Jalar: el cuerpo sale en sentido contrario al de tu mano, con la fuerza de tu gesto. La red es el asidero
function jalarRed(m,dt){
  const a=m.red.clone().sub(posMano(m)),l=a.length();if(l<.6)return;a.divideScalar(l);
  const v=m.hv.length();if(v<1.1){if(v<.75){m.jal=Math.max(0,(m.jal||0)-dt*45);if(m.jal<1)m.tiron=false;}return;}if(relojJuego-m.redT<.1)return;
  const g=m.hv.clone().multiplyScalar(-1/v),q=g.dot(a),k=THREE.MathUtils.smoothstep(q,.12,.5);
  if(q<-.15){m.jal=Math.max(0,(m.jal||0)-v*dt*18);if(m.jal<1)m.tiron=false;return;} // estirar el brazo prepara el siguiente jalón y no te mueve
  if(k>0){
    const f=2.7*v*v*k*Math.max(0,1-(m.jal||0)/10.5)*dt,d=g.clone().multiplyScalar(.76).addScaledVector(a,.24).normalize();
    const antes=vel.length(),u=antes>1?vel.dot(d)/antes:1;vel.addScaledVector(d,f);m.jal=(m.jal||0)+f;
    if(u>-.75){const r=vel.length(),meta=antes+f*.45;if(r>.5&&r<meta)vel.multiplyScalar(meta/r);} // un jalón cambia el rumbo o acelera, nunca te quita rapidez
    if(!m.tiron&&m.jal>2){m.tiron=true;pulso(m,Math.min(.8,.3+v*.07),70);son('tiron',null,Math.min(1,.4+v*.09));}
    if(enSuelo>0&&m.jal>1.6){enSuelo=0;manos.forEach(o=>o.ancla=null);if(d.y>-.2)vel.y=Math.max(vel.y,3.2);} // del suelo sales con el jalón
  }
  if(k<1&&q>-.4&&enSuelo<=0){const t=g.addScaledVector(a,-q);vel.addScaledVector(t,1.05*v*v*(1-k)*THREE.MathUtils.smoothstep(q,-.4,-.05)*dt*(m.gir=Math.max(0,(m.gir??1)-v*dt*.5)));} // mover el brazo de lado inclina la trayectoria
}
// ---------- Dos telarañas hacia lados distintos: quedas colgado entre las dos ----------
// Cada una es un resorte con amortiguación. Con una sola, o con las dos hacia el mismo lado, no cambia nada.
// w: 0 = como siempre, 1 = resortes. Entra poco a poco tras 0,25 s con las dos puestas, así encadenar balanceos sigue igual.
const parRed={t:0,w:0,act:0,aire:0},K_PAR=42,PRE_PAR=1.1;
function pasoPar(redes,dt){
  if(redes.length!==2){parRed.t=parRed.w=parRed.act=parRed.aire=0;return;}
  const [a,b]=redes,da=a.red.clone().sub(posMano(a)).normalize(),db=b.red.clone().sub(posMano(b)).normalize(),s=THREE.MathUtils.smoothstep;
  parRed.t+=dt;parRed.aire=enSuelo>0?0:parRed.aire+dt;const w=s(parRed.t,.25,.65)*s(-da.dot(db),-.45,0);if(w>=.5&&parRed.w<.5)for(const m of redes){if(m.cedida||m.largo>posMano(m).distanceTo(m.red))m.largo=Math.max(1.4,posMano(m).distanceTo(m.red));m.cedida=false;}parRed.w=w;
  if(!w)return;let act=0;
  for(const [m,o,d] of [[a,b,da],[b,a,db]]){ // jalar una la acorta y afloja la otra: te mueves hacia su ancla y te quedas ahí
    const v=-m.hv.dot(d),r=Math.max(v>.8?v*4.5:0,m.recoge||0)*w*dt;act=Math.max(act,THREE.MathUtils.clamp((m.hv.length()-.7)/1.5,0,1),(m.recoge||0)/8);
    if(r>0&&m.largo>1.8){m.largo-=Math.min(r,m.largo-1.8);if(!o.recoge)o.largo=Math.min(90,o.largo+r);}}
  parRed.act=Math.max(act,parRed.act-dt*2);
}
function resortes(dt){ // tiran de verdad y frenan lo que sobra: quieto con las manos quietas, vivo si las mueves
  const w=parRed.w,pre=PRE_PAR*THREE.MathUtils.smoothstep(parRed.aire,.1,.6);let tira=false;
  for(const m of manos)if(m.red){const d=m.red.clone().sub(posMano(m)),l=d.length();d.divideScalar(Math.max(.01,l));const e=l-m.largo+pre;if(e<=0)continue;tira=true;vel.addScaledVector(d,(Math.min(70,K_PAR*e)-Math.max(-60,Math.min(60,7*vel.dot(d))))*w*dt);}
  if(!tira||enSuelo>0)return;const [a,b]=manos,n=b.red.clone().sub(a.red).cross(ARRIBA),q=n.length(); // hacia los lados las cuerdas largas casi no sujetan: vuelves al plano de las dos anclas
  if(q>2)vel.addScaledVector(n.divideScalar(q),-Math.max(-14,Math.min(14,2.6*cabeza().sub(a.red).dot(n)))*w*dt);
  vel.multiplyScalar(Math.exp(-dt*w*(3.7-3*parRed.act)));
}
function fuerzasRed(dt){
  const redes=manos.filter(m=>m.red);for(const m of manos){gestoMano(m,dt);m.gir=Math.min(1,(m.gir??1)+dt*1.2);}pasoPar(redes,dt);
  if(!redes.length){if(enSuelo<=0&&!manos.some(m=>m.ancla)&&!alas&&relojJuego-sueltaT>.5)virar([.28,.4,.6][conf.asist]*dt);return;}
  for(const m of redes)jalarRed(m,dt);
  const c=cabeza();pisoT-=dt;if(pisoT<0){pisoT=.1;const h=rayar(c,new V(0,-1,0));pisoRed=h?h.point.y:0;}
  // al bajar, un poco de impulso hacia donde ya ibas, como quien estira las piernas
  const plano=vel.clone().setY(0),r=plano.length();if(r>2)rumboRed.lerp(plano.divideScalar(r),Math.min(1,(r>4?6:9)*dt)).normalize();
  if(enSuelo<=0&&vel.y<2&&redes.some(m=>m.red.y>c.y+1.2)){
    const radial=new V();redes.forEach(m=>radial.add(m.red.clone().sub(c).normalize()));radial.normalize();
    const d=r>2?plano:new V(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo()),t=d.clone().addScaledVector(radial,-d.dot(radial)),rap=vel.length();
    if(t.lengthSq()>.05&&rap<[17,18,20][conf.asist])vel.addScaledVector(t.normalize(),(rap<8?6.5:3.4)*(1-parRed.w)*(redes.every(m=>m.liana)?.1:1)*dt);
  }
}
// La cuerda solo impide alejarte del ancla: nunca frena ni empuja. Lo que ibas a perder hacia afuera sigue por el arco
function cuerdas(dt){
  const redes=manos.filter(m=>m.red);for(const m of manos)if(!m.red){m.recoge=0;m.lAnt=0;}if(!redes.length)return;
  const r0=vel.length(),aire=enSuelo<=0,L=redes.map(m=>{const d=m.red.clone().sub(posMano(m)),l=d.length();return {m,l,d:d.divideScalar(Math.max(.01,l)),w:0,tensa:false,cede:false};});
  if(parRed.w>=1){for(const {m} of L)m.recoge=boton(m,1)&&!m.arma&&!m.liana?Math.min(13,Math.max(4,m.recoge||0)+38*dt):Math.max(0,(m.recoge||0)-60*dt);resortes(dt);return;}if(parRed.w)resortes(dt);
  if(L.length===2&&r0>2.5&&parRed.w<.5){const u=vel.clone().divideScalar(r0);for(const q of L){const o=L.find(w=>w!==q);if(!o.m.cedida&&q.d.dot(u)<-.12&&(o.d.dot(u)>-.12||o.m.redT>q.m.redT))q.m.cedida=true;}} // con dos redes, la que quedó atrás suelta cuerda
  for(const q of L){const m=q.m;m.recoge=boton(m,1)&&!m.arma&&!m.liana?Math.min(13,Math.max(4,m.recoge||0)+38*dt):Math.max(0,(m.recoge||0)-60*dt);
    if(m.recoge)m.cedida=false;q.cede=!!m.cedida;if(q.cede){m.largo=q.l;m.lAnt=0;if(q.l>95)soltarRed(m);continue;}
    if(aire&&q.l<m.largo-.25)m.largo=Math.max(q.l+.25,m.largo-11*dt); // la red recoge lo que sobra: no hay tirones al volver a tensarse
    if(aire&&!m.recoge&&m.red.y>cabeza().y+2&&m.red.y-m.largo<pisoRed+1.7&&vel.y<4&&parRed.w<.5)q.w=Math.min(11,2+(pisoRed+1.7-m.red.y+m.largo)*3); // te levanta antes de rozar el piso
    q.w=Math.max(q.w,m.recoge);q.tensa=q.l>=m.largo-.04||q.w>0;
    if(aire&&q.w>0&&m.lAnt>q.l&&r0<22){const vr=vel.dot(q.d),t=vel.clone().addScaledVector(q.d,-vr);vel.copy(t.multiplyScalar(Math.min(1.02,m.lAnt/q.l))).addScaledVector(q.d,vr);}m.lAnt=q.l; // al acortarse, giras más rápido
  }
  const una=L.filter(q=>!q.cede).length===1,h=Math.hypot(vel.x,vel.z),lado=h>3?new V(-vel.z/h,0,vel.x/h):null,kl=[.86,.88,.92][conf.asist];
  for(const q of L){q.n=q.d.clone();if(una&&lado&&!q.m.recoge)q.n.addScaledVector(lado,-q.n.dot(lado)*kl).normalize();} // el ancla de una esquina sostiene sin arrastrarte contra su fachada
  for(let k=0;k<(L.length>1?4:1);k++)for(const q of L){if(!q.tensa||q.cede)continue;const v=vel.dot(q.n);if(v<q.w)vel.addScaledVector(q.n,q.w-v);}
  const r1=vel.length();if(aire&&r1>.3&&r1<r0)vel.multiplyScalar(THREE.MathUtils.lerp(1,r0/r1,THREE.MathUtils.clamp((r1/r0-.18)/.4,0,1)*(1-parRed.w)));
  if(L.length===1){const q=L[0],t=q.tensa?r1*r1/Math.max(2,q.l)+9.8*q.d.y:0,m=q.m;if(t<(m.ten||0)&&m.sube&&m.ten>16)roce(m,Math.min(.3,.06+m.ten*.004),45);m.sube=t>=(m.ten||0);m.ten=t;} // un toque suave en el punto más fuerte del arco
}
// Corrige la posición sin tocar la velocidad
function tensarRedes(dt){
  const redes=manos.filter(m=>m.red);if(!redes.length||parRed.w>=1)return;const mov=new V();
  for(const m of redes){const d=m.red.clone().sub(posMano(m)),l=d.length(),s=l-m.largo;
    if(m.recoge>0||s<-.05)m.largo=Math.max(1.4,Math.min(m.largo,l));if(s<=0)continue;if(s>.7){m.largo+=(s-.7);}
    mov.addScaledVector(d,Math.min(s,.7)*.3/l/redes.length);}
  rig.position.add(mov.clampLength(0,5*dt));
}
// Al pasar de una red a dos (o al revés) cada cuerda toma su largo real, sin latigazos
function igualarRedes(){for(const m of manos)if(m.red){m.cedida=false;m.largo=Math.max(1.6,posMano(m).distanceTo(m.red));m.largo0=Math.max(m.largo0||0,m.largo);}}
function soltarRed(m){
  if(!m.red)return;m.red=null;m.ten=0;m.jal=0;m.recoge=0;igualarRedes();
  if(enSuelo<=0&&!manos.some(o=>o.red)){sueltaT=relojJuego;const r=vel.length();if(r>5){vel.multiplyScalar(1+Math.min(1.1,r*.07)/r);roce(m,.16,30);son('red_suelta');}} // sales exactamente hacia donde ibas
}
const texRed=(()=>{const v=document.createElement('canvas');v.width=v.height=128;const g=v.getContext('2d');g.strokeStyle='#fff';g.lineWidth=5;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*60,64+Math.sin(a)*60);g.stroke();
    for(const k of [22,40,56]){g.beginPath();g.moveTo(64+Math.cos(a)*k,64+Math.sin(a)*k);g.quadraticCurveTo(64+Math.cos(a+.39)*k*.8,64+Math.sin(a+.39)*k*.8,64+Math.cos(b)*k,64+Math.sin(b)*k);g.stroke();}}
  return new THREE.CanvasTexture(v);})();
const geoHilo=new THREE.CylinderGeometry(1,1,1,6,40,true).translate(0,.5,0);
const matHilo=()=>new THREE.ShaderMaterial({uniforms:{uT,k:{value:1},o:{value:0},a:{value:1},l:{value:10}},transparent:true,depthWrite:false,vertexShader:'uniform float uT,k,o,l;varying vec2 u;varying float z,n;void main(){u=uv;float t=position.y,g=.0048+.0028*pow(abs(t*2.-1.),4.);vec3 p=vec3(position.x*g,t*k*l,position.z*g);float s=sin(3.1416*min(1.,t))*o;p.x+=sin(t*l*1.3-uT*46.)*.16*s;p.z+=cos(t*l*1.1-uT*39.)*.16*s;vec4 m=modelViewMatrix*vec4(p,1.);z=-m.z;n=normalize(normalMatrix*vec3(position.x,0.,position.z)).z;p.xz*=1.+max(0.,z-3.)*.16;m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform float a,l;varying vec2 u;varying float z,n;void main(){float tr=.5+.5*sin(u.x*12.566+u.y*l*34.);vec3 c=mix(vec3(.55,.60,.70),vec3(.97,.98,1.),tr*.6+.4*max(n,0.));gl_FragColor=vec4(c,a*smoothstep(.05,.35,z)*.96);}'});
function hiloVisible(m,fin){
  if(!m.cuerda){m.cuerda=new THREE.Mesh(geoHilo,matHilo());m.cuerda.frustumCulled=false;m.pegote=new THREE.Sprite(new THREE.SpriteMaterial({map:texRed,depthWrite:false,transparent:true,color:'#e4e9f2'}));m.pegote.visible=false;scene.add(m.cuerda,m.pegote);m.hF=new V();m.hT=9;m.hS=9;}
  const dt=1/72,u=m.cuerda.material.uniforms;
  if(fin){if(m.hS<9||m.hT>8)m.hT=0;m.hS=9;m.hT+=dt;m.hF.copy(fin);}else if(m.hS===9&&m.hT<9){m.hS=0;}else m.hS=Math.min(8.9,m.hS+dt);
  const cae=!fin&&m.hS<.3&&!m.liana;m.cuerda.visible=!!fin||cae;if(cae)m.hF.y-=dt*(2+m.hS*30);else if(!fin)m.hT=9;if(m.cuerda.visible){const o=m.bola.position,l=Math.max(.05,o.distanceTo(m.hF));m.cuerda.position.copy(o);m.cuerda.quaternion.setFromUnitVectors(ARRIBA,_oH.copy(m.hF).sub(o).divideScalar(l));u.l.value=l;u.k.value=cae?1-m.hS*2.4:Math.min(1,m.hT*9);u.o.value=cae?.5:Math.max(0,1-m.hT*2.6)*Math.min(1,l*.12);u.a.value=cae?1-m.hS/.3:1;}
  const pg=m.pegote;pg.visible=!!m.red&&!m.liana;if(m.red&&!m.liana){const e=Math.min(1,m.hT*7);pg.position.copy(m.red).lerp(m.bola.position,.012);pg.material.rotation=m.red.x+m.red.z;pg.scale.setScalar((.42+m.red.distanceTo(cabeza())*.014)*(e<1?e*1.35:1));
    if(m.hT-dt<.11&&m.hT>=.11)for(let k=0;k<9;k++)fx({tp:k<2?12:11,p:pg.position,c:'#f2f6ff',s:k<2?.12:.1,s1:k<2?.7:0,vida:.28,vel:alAzar(3.5),g:6});}
}
const _oH=new V();

// ===== Bastón arcano: carga, lanza, barrera y reflejo =====
let mana=100,manaP=100,elBaston=0,manaT=0; // manaP: el maná del cuadro anterior, para saber cuánto se gastó
const barrera={on:false,t:0,obj:null};
function crearBarrera(c){
  const g=new THREE.Group(),d=new THREE.Mesh(new THREE.CircleGeometry(.31,6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));g.add(d);
  const b=new THREE.Group();for(const [r,n] of [[.31,6],[.23,6],[.1,24]]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.009,5,n),basico(c));b.add(a);}
  for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(.01,.09,.01),basico('#ffffff'));a.position.set(Math.cos(i*1.047)*.165,Math.sin(i*1.047)*.165,0);a.rotation.z=i*1.047;b.add(a);}
  g.add(fundir(b,matBrillo));g.visible=false;scene.add(g);return g;
}
barrera.obj=crearBarrera('#8fd8ff');
const PUNTA=new V(0,Math.sin(.55)*.98,-Math.cos(.55)*.98);
const puntaBaston=a=>PUNTA.clone().applyQuaternion(a.obj.quaternion).add(a.obj.position);
function quitarOrbe(m){if(m.orbe){scene.remove(m.orbe);m.orbe=null;}m.cB=0;}
function pasoBaston(dt){
  const antes=Math.floor(mana/5),conB=manos.find(m=>m.arma?.tipo==='baston'),B=conB?.arma;
  if(B&&manaP>mana)desgastar(B,manaP-mana); // 300 de maná en total por bastón; recupera 8 por segundo mientras le quede
  mana=Math.min(100,B?usosDe(B):100,mana+(barrera.on?0:8)*dt);manaP=mana;const alcanza=n=>mana>=n||!!B&&mana>.5&&B.cargas<n;
  for(const m of manos){
    const a=m.arma,g=boton(m,0)&&!m.bloq;
    if(a?.tipo!=='baston'){quitarOrbe(m);m.gB=g;continue;}
    const el=ELEM[elBaston],p=puntaBaston(a),dir=apunta(m),eje=m.pad?.axes[3]||0;
    a.gema.material=basico(COLOR[el]);a.gema.rotation.y+=dt*3;a.barra.scale.y=Math.max(.02,mana/100);
    if(Math.abs(eje)>.6&&!m.ejeB){m.ejeB=true;elBaston=(elBaston+Math.sign(eje)+ELEM.length)%ELEM.length;quitarOrbe(m);son('toque');pulso(m,.4,30);
      const n=ELEM[elBaston];avisar('Bastón: '+ELNOM[n]);flotar(p.clone().add(new V(0,.22,0)),ELNOM[n],COLOR[n],.16,.9);}
    if(Math.abs(eje)<.3)m.ejeB=false;
    const x=boton(m,4); // impulso
    if(x&&!m.dashB&&![-1,1].some(l=>posMano(m).distanceTo(cadera(l))<.3)){
      if(alcanza(18)){mana=Math.max(0,mana-18);vel.copy(dir).multiplyScalar(14);vel.y=Math.max(vel.y,3.5);manos.forEach(o=>o.ancla=null);chispas(cabeza().add(new V(0,-.5,0)),COLOR[el],20,5,.1,0);son('viento');pulso(m,.8,80);}else{son('error');avisar('Sin maná');}
    }
    m.dashB=x;
    if(g&&!m.gB){if(alcanza(12)){mana=Math.max(0,mana-12);m.cB=0;m.orbe=esfera(el,.1);scene.add(m.orbe);m.nivB=0;}else{son('error');avisar('Sin maná');}}
    if(m.orbe&&g){
      if(m.cB<1&&mana>0){const s=Math.min(1-m.cB,dt/1.6);m.cB+=s;mana=Math.max(0,mana-s*24);}
      const r=.45+m.cB*1.5;m.orbe.scale.setScalar(r*(1+Math.sin(relojJuego*18)*.04));m.orbe.position.copy(p).addScaledVector(dir,.1+r*.1);m.orbe.rotation.y+=dt*6;m.orbe.rotation.x+=dt*4;
      if(Math.random()<.5){const q=new V().randomDirection().multiplyScalar(.6+m.cB*.6);if(parts.length<400)parts.push({p:m.orbe.position.clone().add(q),c:new THREE.Color(COLOR[el]),s:.05+m.cB*.05,vel:q.multiplyScalar(-2.4),vida:.4,g:0});}
      const niv=m.cB>=1?2:m.cB>=.5?1:0;if(niv>m.nivB){m.nivB=niv;pulso(m,niv/2,120);son('carga',null,1,.9+niv*.25);}
    }else if(m.orbe){
      const o=m.orbe.position.clone(),n=m.cB;quitarOrbe(m);
      const rap=24+Math.min(14,m.vel.clone().sub(vel).length()*1.6);
      lanzarHechizo('bolt',o,m.apunte?m.apunte.clone():o.clone().addScaledVector(dir,30),false,manos.indexOf(m),{e:el,n:+n.toFixed(2),r:rap});
      pulso(m,.6+n*.4,100);son('baston',null,.8+n*.3);a.patada=.25;
    }
    m.gB=g;
  }
  // la mano libre levanta la barrera
  const o=conB&&manos.find(m=>m!==conB),p=o&&posMano(o),quiere=!!o&&!!o.pad&&!o.arma&&!o.poder&&!o.red&&!o.ancla&&!o.disco&&disco.est!=='vuelve'&&boton(o,1)&&p.y>cabeza().y-.6;
  if(!quiere)barrera.rota=false;
  const on=quiere&&!barrera.rota&&mana>0;
  if(on&&!barrera.on){barrera.t=0;son('burbuja');pulso(o,.5,50);}
  barrera.on=on;barrera.t+=dt;
  if(on){mana-=9*dt;if(mana<=0){mana=0;barrera.rota=true;}barrera.dir=p.clone().sub(cabeza()).setY(0).normalize();
    colocarBarrera(barrera.obj,p.clone().addScaledVector(barrera.dir,.14),barrera.dir,barrera.t<.4?1.18:1);}
  barrera.obj.visible=on;
  if(conB){manaT-=dt;if(Math.floor(mana/5)!==antes&&manaT<0){manaT=.12;marcador();}}
}
function colocarBarrera(g,p,d,k){g.position.copy(p);g.rotation.set(0,Math.atan2(d.x,d.z),relojJuego*.8,'YXZ');g.scale.setScalar(k);}
// Devuelve true si la barrera paró el golpe
function parar(d,desde){
  if(!barrera.on||(desde&&desde.clone().setY(0).normalize().dot(barrera.dir)>.25))return false; // no cubre la espalda
  const p=barrera.obj.position.clone();chispas(p,'#8fd8ff',18,5,.06,2);
  if(barrera.t<.4){
    mana=Math.min(100,mana+25);avisar('¡Reflejo!');flotar(p.clone().add(new V(0,.35,0)),'¡Reflejo!','#ffe27a',.3,1);son('reflejo');manos.forEach(m=>pulso(m,1,160));
    const q=cercano(p,45,false)||p.clone().addScaledVector(barrera.dir,25);
    lanzarHechizo('bolt',p.clone().addScaledVector(barrera.dir,.3),q,false,0,{e:'luz',n:Math.min(1,d/45),r:42});
  }else{mana=Math.max(0,mana-d*.55);if(mana<=0)barrera.rota=true;son('escudo');manos.forEach(m=>pulso(m,.6,80));}
  marcador();return true;
}

