let planeo=2.5,pared=0,alas=false,vida=250,bajas=0,invul=0,invitado=false;
rig.position.copy(INICIO);
const boton=(m,n)=>!!(m.pad&&(m.btA?m.btA[n]:m.pad.buttons[n]&&m.pad.buttons[n].pressed)); // btA: botones del cuadro anterior, mientras se reparte un cuadro lento
const aMundo=p=>p.clone().applyQuaternion(rig.quaternion).add(rig.position);
const cabeza=()=>aMundo(camera.position);
function posMano(m){ // brazos 35 % más largos, al estilo gorila
  return aMundo(m.grip.position.clone().sub(camera.position).multiplyScalar(1.35).add(camera.position));
}
// Aterrizar: al tocar suelo tras una caída, durante un instante el impulso hacia arriba se limita a lo que TÚ empujas con los brazos,
// las rodillas ceden un poco y la planta agarra. Saltar a propósito sigue funcionando igual.
const ABAJO=new V(0,-1,0),amort={t:0,v:0,aire:0,cae:0,flex:0};
function amortiguar(dt,ap){
  const toca=ap||enSuelo>0;
  if(toca){if(amort.aire>.14&&amort.cae>1.6){amort.t=aqui()===4?.75:.45;amort.v=amort.cae;}amort.aire=0;}else{amort.aire+=dt;amort.cae=Math.max(0,-vel.y);}
  if(!(amort.t>0))return;amort.t-=dt;if(tabla.t>0||reboteT>0)return;if(manos.some(m=>m.red||m.ing)){amort.t=0;return;} // la red manda: nada la frena
  let e=0;for(const m of manos)if(m.pad)e=Math.max(e,-(m.vyL||0));if(e>1.6&&ap){amort.t=0;return;}if(vel.y>.15)vel.y=.15; // si empujas a propósito, saltas; si solo estiras los brazos, te quedas
  if(toca&&!(resbala>0)&&!manos.some(m=>m.red)){const h=Math.hypot(vel.x,vel.z),k=Math.exp(-dt*(h>8?2.6:4.2));vel.x*=k;vel.z*=k;}
}
// Empuja una esfera fuera de las cajas. Devuelve la normal del contacto o null
function cuerpo(){
  amort.flex*=Math.exp(-dtCuerpo*4.5);
  const suelta=!manos.some(m=>m.ancla);rCab+=((suelta&&(tabla.t>0||manos.some(m=>m.red)||enSuelo<=0&&vel.length()>7)?.42:.2)-rCab)*.015;
  for(const [baja,r] of [[0,rCab],[.5-amort.flex,.3]]){
    const p=cabeza();p.y-=baja;const antes=p.clone();
    const n=chocar(p,r);
    if(!n)continue;
    rig.position.add(p.sub(antes));
    const v=vel.dot(n);if(v<0){const r=vel.length();vel.addScaledVector(n,-v);if(enSuelo<=0&&n.y<.7&&r>5&&suelta&&tabla.t<=0&&!(vel.y<2&&rayar(p,ABAJO,1.35))){const q=vel.length();if(q>r*.6)vel.multiplyScalar(Math.max(1,Math.min(1.5,r*.95/q)));else if(n.y>-.4&&(saltoB||manos.some(m=>m.red)))vel.y=Math.max(vel.y,Math.min(9.5,r*.6));}}if(n.y<-.5&&suelta&&v<-.8&&!vuelta&&(saltoB||manos.some(m=>m.red&&m.red.y>p.y+.8)))librar();if(reboteT>0&&n.y>.7&&v<-1.5){vel.y=Math.min(17,-v*.9+4.5);manos.forEach(m=>m.ancla=null);son('goma_rebota',null,.8);enSuelo=0;continue;}
    if(n.y>.7&&v<-3&&enSuelo<=0&&suelta&&baja&&!conf.vineta&&tabla.t<=0){amort.flex=Math.min(.2,.03-v*.016);vel.y=Math.max(v*.3,-2.2);}
    if(n.y>.7&&v<-3.5&&enSuelo<=0)manos.forEach(m=>{m.roceT=0;roce(m,Math.min(.34,.06-v*.018),32);}),son('aterriza',null,Math.min(1,-v*.07)); // caída
    if(n.y>.7&&tabla.t<=0){const rh=Math.hypot(vel.x,vel.z),ro=Math.exp(-dtCuerpo*(resbala>0?.45:manos.some(m=>m.red)&&rh>4?.8:rh>7?2.4:5.2));vel.x*=ro;vel.z*=ro;planeo=2.5;enSuelo=.12;}
  }
}
const lanzador=new THREE.Raycaster();lanzador.far=65;
function apuntar(m){
  const origen=m.ancla?m.ancla.clone():posMano(m);
  const dir=apunta(m);
  lanzador.set(origen,dir);
  return rayar(lanzador.ray.origin,lanzador.ray.direction);
}

// La palma suena según lo que toca
function palma(q,n,im){const i=q.y<.35?celda(q.x,q.z):-1,w=aqui(),k=w>5?'suave':i>=0&&HI[i]>.25||w===2?'hielo':w===0&&n.y<.5||w===4?'metal':w===1&&n.y>.7||i>=0&&(AG[i]>.3||MU[i]>.3)?'suave':'piedra';son('palma_'+k,null,Math.min(1,.3+im*.14));}
// ---------- Soltar y lanzar ----------
const _qG=new THREE.Quaternion(),_qH=new THREE.Quaternion();
function gestoSuelta(m,dt){ // guarda la velocidad y el giro de la mano durante la última décima de segundo
  const h=m.hsu||(m.hsu=[]);h.push(m.vel.clone());while(h.length>Math.max(4,Math.round(.1/dt)))h.shift();
  m.rayo.getWorldQuaternion(_qG);if(!m.gsu)m.gsu=new V();
  if(m.hqs){_qH.copy(m.hqs).invert().premultiply(_qG);if(_qH.w<0)_qH.set(-_qH.x,-_qH.y,-_qH.z,-_qH.w);const s=Math.hypot(_qH.x,_qH.y,_qH.z);m.gsu.lerp(s<1e-5?_cero:new V(_qH.x,_qH.y,_qH.z).multiplyScalar(2*Math.atan2(s,_qH.w)/s/dt).clampLength(0,25),.4);}
  else m.gsu.set(0,0,0);(m.hqs=m.hqs||new THREE.Quaternion()).copy(_qG);
}
const _cero=new V();
function impulsoMano(m){ // el mejor tramo de tres cuadros: sin temblor y sin perder fuerza si sueltas un poco tarde
  const h=m.hsu||[];let mj=new V();for(let i=0;i+2<h.length;i++){const v=h[i].clone().add(h[i+1]).add(h[i+2]).divideScalar(3);if(v.lengthSq()>mj.lengthSq())mj=v;}return h.length<3?m.vel.clone():mj;
}
function soltarArma(m,a){
  if(a.seg)soltarApoyo(a);a.dueno=null;a.quieto=false;a.du=0;m.arma=null;a.vel.copy(impulsoMano(m));a.gv=(a.gv||new V()).copy(m.gsu||_cero).clampLength(0,14);
  const F=forma(a),o=posMano(m),d=F.c.clone().applyQuaternion(a.obj.quaternion).add(a.obj.position).sub(o),l=d.length();if(l<.02)return; // si asomaba por una pared, cae de tu lado
  const w=rayar(o,d.divideScalar(l),l+.05);if(w){const n=caraDe(w,d);a.obj.position.add(w.point.clone().addScaledVector(n,.1).sub(o.addScaledVector(d,l)));}
}
// ---------- Forma de cada arma: para tomarla por cualquier parte y para que se acueste al caer ----------
const formas={};
function forma(a){
  const k=a.tipo+(usaP12()?1:0);if(formas[k])return formas[k];
  const o=modelo(a.tipo);o.position.set(0,0,0);o.quaternion.set(0,0,0,1);o.updateMatrixWorld(true);const b=new THREE.Box3(),t=new THREE.Box3();
  o.traverse(q=>{if(!q.isMesh||!q.geometry)return;if(!q.geometry.boundingBox)q.geometry.computeBoundingBox();b.union(t.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld));});if(b.isEmpty())b.set(new V(-.08,-.08,-.08),new V(.08,.08,.08));
  const h=b.getSize(new V()).multiplyScalar(.5),c=b.getCenter(new V()),e=h.x<=h.y&&h.x<=h.z?'x':h.y<=h.z?'y':'z';return formas[k]={b,h,c,e};
}
const _lA=new V(),_qF=new THREE.Quaternion();
function distArma(a,p){const F=forma(a);_lA.copy(p).sub(a.obj.position).applyQuaternion(_qF.copy(a.obj.quaternion).invert());return F.b.distanceToPoint(_lA);}
// El arma más cercana a la mano, medida a su superficie, y sin tomar nada a través de una pared
function armaCerca(p,toca=.2,origen=.5){
  let mejor=null,mj=1e9;for(const a of armas){if(a.dueno||a.funda||a.puesto)continue;const o=a.obj.position.distanceTo(p);if(o>2)continue;const d=distArma(a,p);if(d>toca&&o>origen||d>=mj)continue;if(!sinPared(p,a))continue;mj=d;mejor=a;}
  return mejor&&{a:mejor,d:mj};
}
function sinPared(p,a){const F=forma(a);_lA.copy(p).sub(a.obj.position).applyQuaternion(_qF.copy(a.obj.quaternion).invert());const q=F.b.clampPoint(_lA,new V()).lerp(F.c,.15).applyQuaternion(a.obj.quaternion).add(a.obj.position).sub(p),l=q.length();if(l<.07)return true;const w=rayar(p,q.divideScalar(l),l-.05);return !w;}
// ---------- Caída: gira en el aire, no atraviesa paredes, rebota poco, resbala lo justo y queda acostada ----------
const _cA=new V(),_uA=new V(),_qR=new THREE.Quaternion();
function caerArma(a,dt){
  const F=forma(a),o=a.obj,q=o.quaternion;if(!a.gv)a.gv=new V();
  if(a.du){ // dormida: no gasta ni tiembla. Despierta si la empujan o si pierde el apoyo
    if(a.vel.lengthSq()<.02){a.duT=(a.duT||0)-dt;if(a.duT>0)return;a.duT=.25+Math.random()*.1;_cA.copy(F.c).applyQuaternion(q).add(o.position);if(rayar(_cA,ABAJO,F.h[F.e]+.12))return;}a.du=0;}
  a.vel.y-=9.8*dt;const c=_cA.copy(F.c).applyQuaternion(q).add(o.position),l=a.vel.length()*dt,fino=Math.min(.25,F.h[F.e]+.004),ra=rayar(c,ABAJO,fino+.14)?fino:.08,n=Math.min(30,Math.max(1,Math.ceil(l/Math.max(.03,ra*.9))));let pared=false; // cerca del piso se mide por su grosor real, para que no quede flotando
  for(let k=0;k<n;k++){c.addScaledVector(a.vel,dt/n);const w=chocar(c,ra);if(!w)continue;const v=a.vel.dot(w);if(v<0){if(v<-1.8&&!(a.sonT>relojJuego)){a.sonT=relojJuego+.12;son('metal',c,Math.min(.5,-v*.05),1.25);}a.vel.addScaledVector(w,-(1+(v<-1.2?.32:0))*v);a.gv.multiplyScalar(.6);}if(w.y<.6)pared=true;}
  const g=a.gv.length();if(g>.05&&!a.rueda)q.premultiply(_qR.setFromAxisAngle(_uA.copy(a.gv).divideScalar(g),g*dt)).normalize();
  // apoyo en el suelo según lo que ocupa el arma en la postura que lleva
  const m=_uA.set(0,1,0).applyQuaternion(_qF.copy(q).invert()),s=Math.abs(m.x)*F.h.x+Math.abs(m.y)*F.h.y+Math.abs(m.z)*F.h.z,w=rayar(c,ABAJO,Math.max(fino,Math.min(s,.09))+.05);
  if(w&&a.vel.y<=.6){
    const f=Math.hypot(a.vel.x,a.vel.z),nf=Math.max(0,f-6.5*dt);if(f>1e-4){a.vel.x*=nf/f;a.vel.z*=nf/f;}a.gv.multiplyScalar(Math.exp(-dt*9));
    if(!a.rueda){const sg=m[F.e]<0?-1:1,e=_uA.set(0,0,0);e[F.e]=sg;const lado=e.applyQuaternion(q),an=lado.angleTo(ARRIBA);_qR.setFromUnitVectors(lado,ARRIBA);q.premultiply(_qF.set(0,0,0,1).slerp(_qR,1-Math.exp(-dt*11))).normalize();
      const y=w.point.y+F.h[F.e]+.004;c.y+=(y-c.y)*(1-Math.exp(-dt*14));if(a.vel.y<0&&a.vel.y>-1.2)a.vel.y=0;
      if(an<.02&&nf<.05&&Math.abs(c.y-y)<.004&&!pared){a.du=1;a.duT=.3;a.vel.set(0,0,0);a.gv.set(0,0,0);q.premultiply(_qR).normalize();c.y=y;}}
  }
  o.position.copy(c).sub(_uA.copy(F.c).applyQuaternion(q));
}
// ---------- Fachadas y cornisas: el cuerpo se desliza, trepa y salta el borde en vez de estrellarse ----------
let dtCuerpo=1/72,vuelta=null,rCab=.2,topeT=0,topeH=null;

// Cuánto hay que subir para que hacia adentro quede libre (la azotea); null si está muy arriba
function topeMuro(c,n,max=8){const d=n.clone().negate(),o=c.clone();for(let h=0;h<=max;h+=.5){o.y=c.y+h;if(!rayar(o,d,2.6))return h;}return null;}
function muroCerca(c,L=2.4){let mj=null;for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])for(const y of [0,-.8]){const d=new V(x,0,z),w=rayar(c.clone().setY(c.y+y),d,L);if(w&&!w.caja.fijo&&(!mj||w.distance<mj.d))mj={d:w.distance,n:caraDe(w,d)};}return mj&&mj.n;}
// Rodea un saliente: sale lo justo, sube por fuera y vuelve a entrar por arriba
function librar(n){
  if(vuelta)return true;n=n||muroCerca(cabeza());if(!n)return false;const c=cabeza();
  for(let q=0;q<=2;q+=.15){const o=c.clone().addScaledVector(n,q),u=rayar(o,ARRIBA,1.8);if(u)continue;const s=q+.52;if(rayar(c,n,s+.3))return false;vuelta={n:n.clone(),o:c,s,t:0,f:0,y:c.y};return true;}
  return false;
}
function pasoVuelta(dt){
  const u=vuelta;if(!u)return false;const c=cabeza();u.t+=dt;if(u.t>1.7){vuelta=null;return false;}
  const falta=u.s-c.clone().sub(u.o).dot(u.n);
  if(u.f===0){vel.copy(u.n).multiplyScalar(THREE.MathUtils.clamp(falta*9,-2,6)).setY(falta>.2?.6:5);if(falta<.1)u.f=1;}
  if(u.f===1){vel.copy(u.n).multiplyScalar(falta*5).setY(8.5);const d=u.n.clone().negate(),p=c.clone();if(!rayar(p,d,u.s+1.6)&&!rayar(p.setY(c.y-1.25),d,u.s+1.6)){u.f=2;u.t2=.26;}else if(c.y-u.y>4.5)return vuelta=null,false;}
  else if(u.f===2){u.t2-=dt;vel.copy(u.n).multiplyScalar(-7).setY(1.4);if(u.t2<0){vel.y=.5;vuelta=null;}}
  return true;
}
// Con una telaraña puesta, justo antes de tocar la pared la carrera sigue por ella con la misma rapidez
function evitarPared(dt){
  if(enSuelo>0||!manos.some(m=>m.red)||manos.some(m=>m.ancla))return;const r=vel.length();if(r<2)return;
  const c=cabeza(),dir=vel.clone().divideScalar(r),L=THREE.MathUtils.clamp(r*.26,1.5,4.2);let w=null;for(const y of [0,-.9]){const q=rayar(c.clone().setY(c.y+y),dir,L);if(q&&!q.caja.fijo&&(!w||q.distance<w.distance))w=q;}
  if(!w)return;const n=caraDe(w,dir),q=-dir.dot(n);if(Math.abs(n.y)>.5||q<.06)return;
  const d=w.distance*q,vn=r*q,lim=Math.max(0,d-.62)*6.5;if(vn<=lim)return;
  const nueva=Math.max(lim,vn-(vn-lim)*Math.min(1,dt*30)),t=vel.clone().addScaledVector(n,vn),lt=t.length(),guia=new V();
  for(const m of manos)if(m.red){const a=m.red.clone().sub(c);a.addScaledVector(n,-a.dot(n));if(a.lengthSq()>.2)guia.add(a.normalize());} // hacia el ancla, pegado a la pared
  if(guia.y<.15)guia.y+=.35;guia.normalize();const u=lt>.4?t.clone().divideScalar(lt).multiplyScalar(lt>r*.5?1:.6).addScaledVector(guia,.5).normalize():guia;
  const meta=Math.sqrt(Math.max(0,r*r-nueva*nueva))*.98,s=Math.max(lt,Math.min(meta,lt+60*dt+(vn-nueva)*1.05));
  vel.copy(t.lerp(u.multiplyScalar(s),Math.min(1,dt*26))).setLength(Math.max(t.length(),s)).addScaledVector(n,-nueva);
  topeT-=dt;if(topeT<0){topeT=.09;topeH=topeMuro(c.clone().addScaledVector(dir,Math.max(0,w.distance-1.2)).setY(c.y),n,6);}
  if(topeH!==null&&q>.45&&d<2.6&&guia.y>.3){const nec=Math.sqrt(2*9.8*(topeH+1.7));if(vel.y<nec)vel.y+=(nec-vel.y)*Math.min(1,dt*9);}
}
// Colgado de una telaraña las manos resbalan por la fachada en vez de quedarse pegadas
let saltoB=null;const colgado=()=>enSuelo<=0&&(saltoB||vuelta||manos.some(m=>m.red)||relojJuego-sueltaT<1.1&&vel.lengthSq()>49); // recién soltada la red y volando rápido, rozar un muro no te clava
// Al llegar al punto donde pegó la red sales despedido por encima del borde
function llegar(dt){
  if(vuelta||enSuelo>0)return;for(const m of manos){if(!m.red||!boton(m,1)||relojJuego-m.redT<.2)continue;const c=cabeza(),l=posMano(m).distanceTo(m.red);if(l>2.1||m.red.y<c.y-1)continue;
    const n=muroCerca(c,2.6)||muroCerca(c.clone().setY(c.y+1),2.6),h=n?topeMuro(c.clone().addScaledVector(n,.3),n,8):null;const vh=Math.hypot(vel.x,vel.z),f=vh>2.5?new V(vel.x/vh,0,vel.z/vh):new V(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo());m.bloq=true;soltarRed(m);m.jala=null;son('impulso',null,.6);pulso(m,.6,90);
    if(n){if(rayar(c,ARRIBA,1.4))librar(n);else vel.addScaledVector(n,1.6);vel.y=h===null?11:Math.max(9,Math.sqrt(2*9.8*(h+1.9)));saltoB={n,t:1.6,y:h===null?null:c.y+h+1.1};}else{vel.y=Math.max(vel.y,8);if(vh<9)vel.addScaledVector(f,Math.min(4,9-vh));}
    for(let k=0;k<10;k++)fx({tp:11,p:c.clone().add(alAzar(.7)).setY(c.y-1),c:'#e8f0ff',s:.14,vida:.4,vel:new V(0,-5,0).add(alAzar(2))});return;}
  // en cuanto superas el borde, empujón hacia la azotea
  if(saltoB){saltoB.t-=dt;const c=cabeza();if(saltoB.t<0||manos.some(m=>m.ancla||m.red))saltoB=null;else if(saltoB.y!==null&&c.y>saltoB.y){const v=-vel.dot(saltoB.n);if(v<6)vel.addScaledVector(saltoB.n,v-6);saltoB=null;}else if(saltoB.y!==null&&vel.y<1.5&&c.y<saltoB.y)vel.y+=6;}
}

// Orilla del mapa: un campo de energía te devuelve con suavidad
const BORDE=146,campo=(()=>{const m=new THREE.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:'uniform float uT;varying vec3 w;float hx(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}void main(){float d=distance(w,cameraPosition);if(d>24.)discard;vec2 p=vec2(abs(w.x)>abs(w.z)?w.z:w.x,w.y)*.9,r=vec2(1.,1.7320508),h=r*.5,a=mod(p,r)-h,b=mod(p-h,r)-h,g=dot(a,a)<dot(b,b)?a:b;float l=smoothstep(.07,.0,.5-hx(g)),k=pow(max(0.,1.-d/24.),1.6),o=.5+.5*sin(d*1.4-uT*5.);float s=(l*(.35+.6*o)+.06)*k*smoothstep(.3,1.6,d);gl_FragColor=vec4(vec3(.25,.75,1.)*s,s*.3);}'});
  const o=new THREE.Mesh(new THREE.BoxGeometry(BORDE*2+2,170,BORDE*2+2),m);o.position.y=80;o.renderOrder=5;o.visible=false;scene.add(o);return o;})();
function orilla(dt){const c=cabeza();let cerca=false;for(const e of ['x','z']){const a=Math.abs(c[e]),s=Math.sign(c[e]);if(a>BORDE-22)cerca=true;if(a>BORDE-5){vel[e]-=s*(a-BORDE+5)*dt*46;if(a>BORDE-1&&vel[e]*s>0){vel[e]=-s*Math.max(5,Math.abs(vel[e])*.6);son('burbuja',c);manos.forEach(m=>pulso(m,.3,60));}if(a>BORDE)rig.position[e]-=s*(a-BORDE);}}campo.visible=cerca;}
// ---------- Control en el aire: géiser, resorte, hongo y plataforma ----------
// Estira una mano o las dos hacia donde quieres ir. Con los brazos abiertos planeas; inclínalos y giras. Dura mientras te empujan y 2,5 s más
const VUELO={v:12,baja:4,t:2.5};let dirigeT=0,dirigeA=0;
function dirigir(t=VUELO.t){if(dirigeT<=0&&!usados.has('vuelo')){usados.add('vuelo');avisar('Estira las manos hacia donde quieres ir\nBrazos abiertos: planear');}dirigeT=Math.max(dirigeT,t);dirigeA=.25;amort.t=0;} // un impulso del mapa no se frena como si fuera un aterrizaje
const _wV=new V(),_hV=new V();
function gestoVuelo(){ // hacia dónde piden ir las manos (0 a 1) y si los brazos están abiertos
  _wV.set(0,0,0);const L=[];for(const m of manos)if(m.pad){const v=m.grip.position.clone().sub(camera.position);L.push(v);const h=_hV.copy(v).setY(0).applyQuaternion(rig.quaternion),l=h.length();if(l>.3)_wV.addScaledVector(h,THREE.MathUtils.smoothstep(l,.32,.58)/l);}
  let abre=false;if(L.length===2){const [a,b]=L,d=b.clone().sub(a),an=Math.hypot(d.x,d.z);abre=an>.95&&a.y>-.75&&b.y>-.75;if(abre){const s=d.setY(0).normalize().applyQuaternion(rig.quaternion),t=THREE.MathUtils.clamp((a.y-b.y)/.4,-1,1);if(Math.abs(t)>.2)_wV.addScaledVector(s,t);}}
  if(_wV.lengthSq()>1)_wV.normalize();return {q:_wV,abre};
}
function vueloManos(dt){
  dirigeA-=dt;for(const h of rebotes)if(h.t>uT.value+.3&&vel.y>12){dirigir();break;} // hongo saltarín
  if(dirigeT<=0)return;dirigeT-=dt;if(dirigeA<=0&&(enSuelo>0||manos.some(m=>m.ancla))||tabla.t>0||alas||manos.some(m=>m.red||m.ing)){dirigeT=0;return;}
  const {q,abre}=gestoVuelo(),k=q.length();
  if(k>.05){const h=Math.hypot(vel.x,vel.z),r=Math.max(VUELO.v*k,(vel.x*q.x+vel.z*q.z)/k),e=1-Math.exp(-dt*3.2);vel.x+=(q.x/k*r-vel.x)*e;vel.z+=(q.z/k*r-vel.z)*e;if(Math.random()<.25)fx({tp:11,p:cabeza().add(alAzar(.9)).setY(cabeza().y-.6),c:'#e8f6ff',s:.1,vida:.35,vel:vel.clone().multiplyScalar(.35)});}
  if(abre&&vel.y<-VUELO.baja){vel.y+=(-VUELO.baja-vel.y)*(1-Math.exp(-dt*7));if(vel.y<-VUELO.baja-3)vel.y=-VUELO.baja-3;}
}
// Gravedad al bajar en caída libre. Al subir, con telaraña, alas, tabla, pared, objeto en la mano o en La Rejilla sigue siendo 9.8
const G_BAJA=12,caeLibre=()=>vel.y<0&&enSuelo<=0&&pared<=0&&!alas&&!(gravT>0)&&!(lentoT>0)&&REGLA.grav()===1&&!manos.some(m=>m.red||m.ancla||m.ing||m.liana);
function fisica(dt){
  const monta=tabla.t>0,rodea=!monta&&pasoVuelta(dt);if(!monta&&!rodea)fuerzasRed(dt);enSuelo-=dt;
  pared-=dt;if(!monta&&!rodea){vel.y-=(caeLibre()?G_BAJA:9.8)*dt*(pared>0?.35:1)*REGLA.grav();evitarPared(dt);llegar(dt);if(!manos.some(m=>m.ancla))cuerdas(dt);}{const k=manos.find(m=>m.ing?.D.lleva);if(k){const q=k.ing;vel.copy(q.asaP).sub(posMano(k)).multiplyScalar(15).add(q.v).clampLength(0,22);enSuelo=0;}}orilla(dt);
  if(pared>0&&vel.y<-2)vel.y=-2;
  vel.multiplyScalar(1-.05*dt);
  vueloManos(dt);gravT-=dt;if(gravT>0){vel.y+=9.8*dt*.88;if(vel.y<-2.5)vel.y=-2.5;}
  for(const m of manos)if(m.pad){const y=m.grip.position.y*1.35;m.vyL=(m.vyL||0)*.6+(m.yL===undefined?0:THREE.MathUtils.clamp((y-m.yL)/dt,-12,12))*.4;m.yL=y;}
  const previa=rig.position.clone();
  rig.position.addScaledVector(vel,dt);

  // Manos apoyadas: la mano queda fija y el cuerpo se mueve
  const empuje=new V();let n=0;
  for(const m of manos){
    if(!m.pad){m.ancla=null;continue;}
    const p=posMano(m);
    if(colgado()){m.ancla=null;const q=p.clone(),nn=chocar(q,.07);if(nn&&nn.y>.6&&enSuelo>0)m.ancla=q,m.normal.copy(nn);else{if(nn&&vel.length()>3&&Math.random()<.25){roce(m,.12,14);fx({tp:11,p:q,c:'#dfe6f4',s:.08,vida:.25,vel:alAzar(1.5)});}continue;}}
    if(m.ancla){
      const d=p.clone().sub(m.ancla);
      if(d.dot(m.normal)>.001||d.length()>.8){m.ancla=null;const e=vel.length();if(e>2.5)roce(m,Math.min(.22,.05+e*.012),14);} // despegue: según el impulso que llevas
      else{m.tramo=(m.tramo||0)+(m.dAnt?d.distanceTo(m.dAnt):0);m.dAnt=d.clone();if(m.tramo>.13){m.tramo=0;roce(m,.07,8);} // la superficie se siente al empujar
        empuje.sub(d);n++;if(Math.abs(m.normal.y)<.5)pared=.35;}
    }else{
      const q=p.clone(),normal=chocar(q,.09);
      if(normal){{const im=Math.max(0,-vel.dot(normal))+Math.min(4,Math.max(0,-(m.vel?.dot(normal)||0)));roce(m,Math.min(.38,.07+im*.03),Math.abs(normal.y)<.5?18:12);palma(q,normal,im);m.dAnt=null;m.tramo=0;}if(Math.abs(normal.y)<.5)pared=.35;m.ancla=q;m.normal.copy(normal);empuje.add(q.clone().sub(p));n++;}
    }
  }
  if(n){
    empuje.divideScalar(n);if((amort.t>0||amort.aire>.14&&amort.cae>1.6)){let e=2.6;for(const m of manos)if(m.pad)e=Math.max(e,-(m.vyL||0)*1.6);e*=dt;if(empuje.y>e)empuje.y=e+(empuje.y-e)*.18;} // al caer sobre las manos, el cuerpo sube poco a poco
    rig.position.add(empuje);
  }

  if(!monta&&!rodea)tensarRedes(dt);

  const nueva=rig.position.clone().sub(previa).divideScalar(dt);
  if(pared>0&&n&&nueva.y>0)nueva.y*=1.2;
  if(n)vel.lerp(nueva.multiplyScalar(1.15),1-Math.pow(.65,dt*72));amortiguar(dt,n>0&&manos.some(m=>m.ancla&&m.normal.y>.55));
  vel.clampLength(0,lentoT>0?4.5:25);
  const total=rig.position.clone().sub(previa),pasos=Math.min(16,Math.max(1,Math.ceil(total.length()/.15)));
  if(pasos>1)rig.position.copy(previa);
  dtCuerpo=dt/pasos;for(let k=0;k<pasos;k++){if(pasos>1)rig.position.addScaledVector(total,1/pasos);cuerpo();}
}

let giroListo=true,quitando=false;
// Girar con la palanca: las manos giran contigo. Lo que estaba apoyado sigue apoyado y el giro no cuenta como un gesto del brazo
function girarCuerpo(an){
  const c=cabeza(),p0=manos.map(m=>m.ancla&&posMano(m));rig.rotation.y-=an;rig.position.add(c.sub(cabeza()));
  manos.forEach((m,i)=>{if(!m.pad)return;const p=posMano(m);if(m.ancla){m.ancla=m.ancla.clone().sub(p0[i]).applyAxisAngle(ARRIBA,-an).add(p);m.dAnt=null;}m.previa.copy(p);m.rel=m.loD=null;m.hsu=[];m.hqs=null;});
}
function controles(){
  for(const m of manos){
    if(!boton(m,0))m.bloq=false;if(m.giraF&&!boton(m,1))m.giraF=false;
    let gatillo=boton(m,0)&&!m.bloq;const agarre=boton(m,1),x=boton(m,4),p=posMano(m);
    const golpe=apuntar(m);
    const punta=golpe?golpe.point:lanzador.ray.at(30,new V()),lejos=punta.distanceTo(lanzador.ray.origin);
    const fija=m.red||(m.jala&&m.jala.obj.position),dist=fija?fija.distanceTo(lanzador.ray.origin):lejos;
    m.mira.visible=true;m.mira.position.copy(fija||punta);m.mira.scale.setScalar(.0036+dist*.0013);
    m.apunte=punta.clone();
    if(m.poder||m.guiando){const o=blancoCerca(lanzador.ray,lejos);if(o){m.apunte=o;if(!fija)m.mira.position.copy(o);}} // ayuda de puntería solo para poderes
    const haz=m.laser;
    if(haz){haz.visible=!fija;haz.scale.z=lejos;haz.position.z=-lejos/2;}
    if(m.guante&&!m.poder&&!m.arma&&!m.red&&!m.disco){ // el puntero muestra dónde pegará la red
      if((m.turno=(m.turno||0)+1)%7===0||!m.auto)m.auto=anclaRed(p,apunta(m));
      if(m.auto&&m.auto.distanceTo(p)<80){if(!m.miraV||m.miraV.distanceTo(m.auto)>25)m.miraV=m.auto.clone();m.miraV.lerp(m.auto,.3);m.mira.position.copy(m.miraV);}
    }else m.auto=null;
    if(apuntarMenu(m,gatillo&&!m.antes))gatillo=false;
    if(obra.m===m){if(gatillo&&!m.antes&&obra.modo==='gatillo'){m.bloq=true;dejarObra();}gatillo=false;}
    const enUso=!!(m.apoyo||m.lleva||m.jalaC||obra.m===m);
    if(agarre&&!m.agarreAntes&&!m.disco&&!enUso&&!armas.some(a=>a.estira===m)&&!(m.arma==null&&manos.some(o=>o!==m&&o.arma?.tipo==='resortera'&&new V(0,.2,.05).applyQuaternion(o.arma.obj.quaternion).add(o.arma.obj.position).distanceTo(p)<.24))){
      if(agarreArma(m,p));
      else if(!m.arma&&!m.poder&&!m.disco&&agarreIngenio(m,p));
      else if(disco.tiene&&!m.arma&&!m.poder&&!m.red&&disco.est==='espalda'&&enEspalda(p))tomarDisco(m);
      else if(tabla.t>0&&tabla.m===m)bajarTabla();
      else if(m.arma?.seg){const a=m.arma,o=a.seg;soltarApoyo(a);m.arma=null;a.dueno=null;tomar(o,a);} // pasa a la otra mano
      else if(m.arma){const a=m.arma;soltarArma(m,a);if(a.tipo==='dado'&&a.vel.length()>2.2&&!(a.espera>0))lanzarDado(m,a,a.vel.clone().multiplyScalar(1.5));}
      else{
        const f=cerca(frutas,p,.45,o=>o.obj.visible),ac=armaCerca(p),a=ac&&ac.a,o=m.poder?null:cerca(poderes,p,.5,o=>o.obj.visible);
        const g=[f,a,o].filter(Boolean).sort((q,w)=>(q===a?ac.d:q.obj.position.distanceTo(p)-.06)-(w===a?ac.d:w.obj.position.distanceTo(p)-.06))[0],h=m.poder?null:manoAjena(p);
        if(!g&&!h&&!m.poder&&manos.some(q=>q!==m&&q.arma?.foto))m.giraF=true;
        else if(h&&(!g||h.d<g.obj.position.distanceTo(p)))bloqueado()?avisaBloqueo():pedirItem(m,h);
        else if(!g){if(!tomarObra(m))m.quiere=relojJuego+.2;}else if(bloqueado())avisaBloqueo();else if(g===f){const libre=inv.indexOf(null);f.obj.visible=false;gastado(f);if(libre>=0)inv[libre]={tipo:'fruta'};else vida=Math.min(250,vida+60);marcador();son('bebe');pulso(m,.5,60);}
        else if(g===a)tomar(m,a);else cargarPoder(m,o);
      }
    }
    else if(agarre&&m.quiere>relojJuego&&!m.arma&&!m.poder&&!m.disco&&!m.red&&!m.ing&&!m.jala&&!m.giraF&&!enUso&&!bloqueado()){const c=armaCerca(p);if(c){m.quiere=0;tomar(m,c.a);}}
    if(x&&!m.xAntes&&!agarre&&!enUso){
      const l=[-1,1].find(l=>p.distanceTo(cadera(l))<.3);
      if(l){
        const g=armas.find(a=>a.funda===l);
        if(m.arma&&!m.arma.espada&&!g){m.arma.funda=l;m.arma.dueno=null;m.arma=null;pulso(m,.4,40);}
        else if(!m.arma&&g)tomar(m,g);
      }
    }
    const camX=m.arma?.tipo==='camara'&&!enUso&&![-1,1].some(l=>p.distanceTo(cadera(l))<.3);if(camX&&x&&!m.xAntes&&!agarre)modoCamara(m,m.arma);entradaHab(m,x&&!enUso&&!camX,agarre,p);m.agarreAntes=agarre;m.xAntes=x;
    if(!gatillo)m.guiando=null;
    if(rueda.m===m||m.habOn)gatillo=false;const gi=gatillo;if(m.ing){m.ing.D.gatillo?.(m.ing,m,gatillo&&!m.antes);gatillo=false;}
    if(m.disco)usarDisco(m,gatillo,agarre);
    else if(m.poder)usar(m,gatillo);
    else if(m.arma&&USO[m.arma.tipo])(gatillo&&!m.antes&&enEspera(m,m.arma))||USO[m.arma.tipo](m,m.arma,gatillo,gatillo&&!m.antes);
    else if(m.arma){
      if(gatillo&&!m.arma.espada&&m.arma.tipo!=='baston'&&(!m.antes||m.arma.tipo==='metralleta'))disparar(m);
    }else if(m.guante&&gatillo&&!m.antes&&!enUso){
      const a=armas.find(a=>!a.dueno&&!a.funda&&!a.puesto&&lanzador.ray.distanceToPoint(a.obj.position)<.35&&a.obj.position.distanceTo(p)<30);
      if(a){m.jala=a;a.quieto=false;pulso(m,.6,40);}
      else{const q=anclaRed(p,apunta(m));
        if(q){tuto.redes++;m.red=q.clone();m.redT=relojJuego;if(Math.hypot(vel.x,vel.z)<3)rumboRed.set(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo());m.largo0=0;m.jal=0;m.recoge=0;m.tiron=false;m.gir=1;igualarRedes();if(enSuelo>0&&q.y>cabeza().y+2&&Math.hypot(vel.x,vel.z)>4){vel.y=Math.max(vel.y,4);manos.forEach(o=>o.ancla=null);}pulso(m,.7,50);(son('red_lanza'),son('red_pega',q,.8));}}
    }
    if((!gatillo||!m.guante)&&!m.liana){soltarRed(m);m.jala=null;}
    if(m.jala){
      const d=p.clone().sub(m.jala.obj.position);
      if(d.length()<.45){tomar(m,m.jala);m.jala=null;}else m.jala.vel.copy(d.setLength(16));
    }
    m.antes=gi;
    // Menú (índice 12, si el navegador lo entrega) o Y como respaldo
    const guardar=boton(m,5);
    if(guardar&&!m.guardarAntes)m.guardaT=0;if(guardar){m.guardaT+=dtReal;if(m.guardaT>.26&&!rueda.m&&!m.habOn)abrirRueda(m);}else if(m.guardarAntes){if(rueda.m===m)cerrarRueda();else if(m.guardaT<=.26)tocarB(m);}
    m.guardarAntes=guardar;
    if(m.lado==='left'){
      const eje=m.pad?.axes[2]||0;
      if(Math.abs(eje)>.6&&selListo&&tabla.t<=0&&obra.m!==m){sel=(sel+Math.sign(eje)+3)%3;selListo=false;marcador();}
      if(Math.abs(eje)<.3)selListo=true;
    }
    botonesMenu(m);
  }
  const todo=manos.every(m=>boton(m,4)&&boton(m,1));
  if(todo&&!quitando)quitar();
  quitando=todo;
  const der=manos.find(m=>m.pad&&m.lado==='right');
  const x=der&&obra.m!==der?der.pad.axes[2]||0:0;
  if(!conf.giro){if(Math.abs(x)>.25)girarCuerpo(x*.026*Math.min(3,dtReal*72));}
  else if(Math.abs(x)>.7&&giroListo){
    girarCuerpo(Math.sign(x)*conf.giro*Math.PI/180);giroListo=false;
  }
  if(Math.abs(x)<.3)giroListo=true;
}
let porCentrar=true;
function centrar(){const c=new V(camera.position.x,0,camera.position.z).applyQuaternion(rig.quaternion);rig.position.copy(INICIO).sub(c);vel.set(0,0,0);manos.forEach(m=>{m.red=m.ancla=m.rel=null;m.previa.copy(posMano(m));});}
function reiniciar(solo){
  solo=solo&&!!con;const mios=solo?armas.filter(a=>{const u=usoDe(a);return u&&u!=='g'&&u!=='j';}):[];rig.position.copy(INICIO);vel.set(0,0,0);
  manos.forEach(m=>{m.red=m.ancla=m.arma=m.jala=m.guante=null;soltarPoder(m);});
  alas=false;if(!solo){limpiarNuevos();limpiarCosas();frutas.forEach(f=>{f.t=0;f.obj.visible=true;});}
  rig.rotation.y=0;INICIO.set(miId*1.6*(miId%2?1:-1),0,4);porCentrar=true;centrar();vida=250;invul=2;inv=[null,null,null];if(solo)mios.forEach(a=>{colocar(a);a.uso=undefined;});else{bots.forEach(revivir);armas.forEach(colocar);}
  balas.forEach(b=>scene.remove(b.obj));balas.length=0;
  marcador();
}

const pulso=(m,f,ms)=>{const q=Math.min(1,f*(.45+conf.hap*.55));if(conf.hap>0&&f>0)m.pad?.hapticActuators?.[0]?.pulse(q,ms);};
// Roce: toques cortísimos de contacto. Nunca suena seguido: cada mano espera un mínimo entre uno y otro
function roce(m,f,ms){const t=performance.now();if(!conf.hap||t<(m.roceT||0))return;m.roceT=t+55;const q=Math.min(.45,f*(.55+conf.hap*.75));if(q>.015)m.pad?.hapticActuators?.[0]?.pulse(q,ms);}
const traje=fis(0x26304f,.05,.8,0,{capa:18}),rojo=fis(0xc62a35,.35,.38);
const torso=new THREE.Group();
cuerpoNuevo(torso,rojo,traje);scene.add(torso);
const tubo=new THREE.LatheGeometry([[.030,-.5],[.0375,-.47],[.040,-.40],[.0365,-.30],[.0330,-.285],[.0330,-.255],[.0395,-.240],[.0400,-.10],[.0360,.06],[.0325,.075],[.0325,.105],[.0355,.12],[.0320,.28],[.0275,.42],[.0265,.5]].map(q=>new THREE.Vector2(...q)),16),ARRIBA=new V(0,1,0);
function estirar(t,a,b){
  const d=b.clone().sub(a),l=d.length();
  t.position.copy(a).addScaledVector(d,.5);t.scale.y=l;t.quaternion.setFromUnitVectors(ARRIBA,d.normalize());
}

const metal=fis(0x3a4048,.95,.34),naranja=fis(0xff8a1f,.3,.36);
const acero=fis(0xdfe8f0,.98,.14);
const ejeHoja=new V(0,0,-1).applyAxisAngle(new V(1,0,0),1.05);
function alita(lado){
  const g=new THREE.Group(),mat=fis(0xf4f8ff,.15,.4,.18);
  for(let i=0;i<5;i++){
    const p=new THREE.Group(),f=capsula(.022,.22-i*.025,mat,lado*(.14-i*.012),0,0);
    f.rotation.z=Math.PI/2;f.scale.z=.3;p.rotation.z=lado*(.45-i*.22);p.add(f);g.add(p);
  }
  return g;
}
// ---------- Brazo con codo: dos huesos en una sola malla ----------
// El codo sale de dosHuesos (03b). Si la mano se va más lejos de lo que mide el brazo, los dos tramos se estiran por igual
const LBR=.34,_bP=new V(),_bT=new V(),_bC=new V(),_bD=new V(),HBR=`attribute float aHue;uniform mat4 uHue[2];\n`;
function crearBrazo(arriba,abajo){
  const S=[arriba,abajo].map((mat,i)=>{const g=new THREE.Group(),t=new THREE.Mesh(tubo,mat);t.scale.y=LBR;t.rotation.z=Math.PI;t.position.y=-LBR/2;g.add(t);if(i)g.add(new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),abajo));return fundir(g).children[0].geometry;}),G=new THREE.BufferGeometry();
  for(const k of ['position','normal','color','aFis'])G.setAttribute(k,new THREE.Float32BufferAttribute([...S[0].attributes[k].array,...S[1].attributes[k].array],3));
  G.setAttribute('aHue',new THREE.Float32BufferAttribute(S.flatMap((q,i)=>Array(q.attributes.position.count).fill(i)),1));
  const H=[new THREE.Matrix4(),new THREE.Matrix4()],m=fis('#ffffff',0,.6,0,{vc:1,lote:1}),o=new THREE.Mesh(G,m);m.uniforms.uHue={value:H};
  m.vertexShader=m.vertexShader.replace('void main(){vec4 p=vec4(position,1.);vec3 n=normal;',HBR+'void main(){mat4 hu=uHue[int(aHue+.5)];vec4 p=hu*vec4(position,1.);vec3 n=normalize(mat3(hu)*normal);');
  o.frustumCulled=false;scene.add(o);const codo=new V();return {m:o,H,codo,po:null,2:{position:codo}}; // brazos[i][2].position sigue siendo el codo: lo usa Picada, en 18
}
// h: hombro. t: muñeca, que nunca lleva retraso; el codo sí pesa un poco. lado: −1 izquierda. giro: hacia dónde mira el torso
function ponerBrazo(B,h,t,lado,giro,dt){
  const s=Math.max(1,h.distanceTo(t)/(LBR*1.985)),c=Math.cos(giro),q=Math.sin(giro),al=THREE.MathUtils.clamp((t.y-h.y)/.3,0,1),x=(.42+.5*al)*lado,z=.68-.4*al;_bP.set(x*c+z*q,-1,z*c-x*q);
  if(!B.po||B.ult.distanceToSquared(h)>4)B.po=new MuelleV(_bP,3.6,.75);(B.ult??=new V()).copy(h);if(dt>0)B.po.paso(_bP,dt);
  dosHuesos(h,_bT.copy(t),LBR*s,LBR*s,B.po.p,B.codo);
  for(let i=0;i<2;i++){const a=i?B.codo:h,M=B.H[i];hueso(M,a,_bD.copy(i?t:B.codo).sub(a),c,-q);if(s>1){const e=M.elements;e[4]*=s;e[5]*=s;e[6]*=s;}}
}
const brazos=manos.map(()=>crearBrazo(rojo,traje));
const auraBrazo=B=>{const m=matAura('#8f7bff').clone();m.uniforms.uHue={value:B.H};m.vertexShader=HBR+m.vertexShader.replace('vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);','mat4 hu=uHue[int(aHue+.5)];vP=position;vN=normalize(mat3(hu)*normal);vec4 w=hu*vec4(position,1.);');return m;};
const texTexto={};
const VERT3='varying vec3 vN,vP,vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const PREM={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
// Núcleo de energía: remolinos de luz que giran por dentro
const matEnergia=c=>mats['e'+c]||(mats['e'+c]=Object.assign(new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)}},vertexShader:VERT3,fragmentShader:RUIDO+`uniform float uT;uniform vec3 c;varying vec3 vN,vP,vW;
  void main(){vec3 q=normalize(vP);float f=n3(q*3.+vec3(0.,uT*1.4,uT*.6)),g=n3(q*6.-vec3(uT*1.9,0.,uT)+f*2.),b=pow(1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))),2.);
    vec3 k=c*(.35+.95*f)+mix(c,vec3(1.),.6)*pow(g,3.)*1.5+mix(c,vec3(1.),.5)*b*.9;gl_FragColor=vec4(k,1.);}`}),{color:new THREE.Color(c)}));
// Aura: solo brilla el borde, así nunca tapa lo que hay detrás
const auraDe=(c,o)=>new THREE.ShaderMaterial({uniforms:{o:{value:o},c:{value:new THREE.Color(c)}},...PREM,side:THREE.DoubleSide,vertexShader:VERT3,fragmentShader:`uniform float o;uniform vec3 c;varying vec3 vN,vP,vW;
  void main(){vec3 v=cameraPosition-vW;float d=length(v),b=pow(1.-abs(dot(normalize(vN),v/d)),2.4),a=o*(b+.05)*smoothstep(.3,2.2,d);gl_FragColor=vec4(mix(c,vec3(1.),b*.35)*a,a*.25);}`});
const matAura=c=>mats['a'+c]||(mats['a'+c]=auraDe(c,.8));
// Zona del suelo: círculo mágico con remolino y anillos
const matSuelo=c=>mats['s'+c]||(mats['s'+c]=new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)}},...PREM,side:THREE.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:RUIDO+`uniform float uT;uniform vec3 c;varying vec2 u;
  void main(){float r=length(u),a=atan(u.y,u.x),n=fb(vec3(cos(a+uT*.3+r*3.)*r*3.,sin(a+uT*.3+r*3.)*r*3.,uT*.4));
    float an=smoothstep(.035,.0,abs(r-.93))+smoothstep(.02,.0,abs(r-.62))*.7,ra=smoothstep(.05,.0,abs(fract(a*1.9099+uT*.15)-.5)*r)*step(.62,r)*step(r,.93)*.6;
    float k=pow(n,1.6)*1.1*smoothstep(1.,.5,r)+an+ra;gl_FragColor=vec4(mix(c,vec3(1.),an*.35)*k,min(.55,k*.5));}`}));
function fundir(g,mat=matFisV){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),P=[],N=[],C=[],F=[],lista=[];
  g.traverse(o=>{if(o.isMesh&&!o.material.transparent)lista.push(o);});
  for(const o of lista){
    const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    const n=q.attributes.position.count,c=o.material.color;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);
    const v=q.attributes.color,t=v&&o.material.vertexColors&&o.material.fis&&!q.attributes.aFis;for(let i=0;i<n;i++){v?t?C.push(v.getX(i)*c.r,v.getY(i)*c.g,v.getZ(i)*c.b):C.push(v.getX(i),v.getY(i),v.getZ(i)):C.push(c.r,c.g,c.b);const w=q.attributes.aFis;w?F.push(w.getX(i),w.getY(i),w.getZ(i)):F.push(...(o.material.fis||[0,.5,.8]));}
  }
  lista.forEach(o=>o.removeFromParent());
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('aFis',new THREE.Float32BufferAttribute(F,3));
  g.add(new THREE.Mesh(geo,mat));return g;
}
// Molde: el modelo se arma una sola vez y después solo se copia, compartiendo la geometría
const MOLDES={};function molde(k,f){let m=MOLDES[k];if(!m){m=MOLDES[k]=f();m.traverse(o=>{if(o.geometry)o.geometry.comun=true;});}return m.clone();}
// Arma un modelo con menos lados: para lo que se repite mucho por el mapa
const ligero=(k,f)=>{const R={SphereGeometry:[1,2],CapsuleGeometry:[2,3],TorusGeometry:[2,3],CylinderGeometry:[3],ConeGeometry:[2],LatheGeometry:[1],TubeGeometry:[1,3]},o={};for(const n in R){const B=o[n]=THREE[n];THREE[n]=function(...a){for(const i of R[n])if(a[i]>5)a[i]=Math.max((n==='TorusGeometry'&&i===2)||(n==='TubeGeometry'&&i===3)?4:n==='CapsuleGeometry'&&i===2?2:6,Math.round(a[i]*k));return new B(...a);};}ligero.on=true;try{return f();}finally{ligero.on=false;Object.assign(THREE,o);}},LIGERO={guante:.5,dado:.42,alas:.7,iman:.7};
// Cada arma se modela una sola vez; las demás de su tipo comparten la geometría
const PROTO={};
function modelo(tipo){if(tipo==='pistola'&&usaP12())return modeloP12();if(NUEVAS[tipo]&&usaP12())return modeloNuevo(tipo);let M=PROTO[tipo];if(!M){M=PROTO[tipo]={o:LIGERO[tipo]?ligero(LIGERO[tipo],()=>fundir(armar(tipo))):fundir(armar(tipo)),p:{}};for(const k in PARTES[tipo]||{})M.p[k]=fundir(PARTES[tipo][k]());}
  const o=M.o.clone();if(PARTES[tipo]){o.userData.partes={};for(const k in M.p){const g=M.p[k].clone();o.userData.partes[k]=g;o.add(g);}}return o;}
