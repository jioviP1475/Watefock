// ===================================================================
//  ANIMACIÓN PROCEDURAL · base común, del chat principal
//  Cada movimiento se calcula en vivo: nada de vaivenes fijos.
//  Reglas: 1) tus manos, tu mira y tu cabeza nunca llevan retraso; 2) es solo aspecto: no mueve choques, daño ni tiempos;
//          3) no manda nada por la red; 4) no añade llamadas de dibujo.
// ===================================================================
// Resorte estable con cualquier número de cuadros. f: rapidez en ciclos por segundo; z: 1 llega sin pasarse, .4 rebota
class Muelle{constructor(x=0,f=4,z=1){this.x=x;this.v=0;this.f=f;this.z=z;}
  paso(meta,dt){const w=6.2832*this.f;this.v=(this.v+dt*w*w*(meta-this.x))/(1+2*this.z*w*dt+w*w*dt*dt);return this.x+=this.v*dt;}}
class MuelleV{constructor(p=new V(),f=4,z=1){this.p=p.clone();this.v=new V();this.f=f;this.z=z;}
  paso(meta,dt){const w=6.2832*this.f,k=1/(1+2*this.z*w*dt+w*w*dt*dt),b=dt*w*w,p=this.p,v=this.v;v.set((v.x+b*(meta.x-p.x))*k,(v.y+b*(meta.y-p.y))*k,(v.z+b*(meta.z-p.z))*k);return p.addScaledVector(v,dt);}}
// Dos huesos: dónde va la rodilla o el codo para que la punta llegue a t. polo: hacia dónde se dobla. Si no alcanza, t se acerca
const _aD=new V(),_aP=new V();
function dosHuesos(h,t,l1,l2,polo,sale){
  const d=_aD.copy(t).sub(h);let l=d.length();const m=(l1+l2)*.995;if(l<1e-4){d.set(0,-1,0);l=1e-4;}else d.divideScalar(l);if(l>m){l=m;t.copy(h).addScaledVector(d,l);}else if(l<Math.abs(l1-l2)+.02){l=Math.abs(l1-l2)+.02;t.copy(h).addScaledVector(d,l);}
  const a=(l1*l1-l2*l2+l*l)/(2*l),k=Math.sqrt(Math.max(0,l1*l1-a*a));_aP.copy(polo).addScaledVector(d,-polo.dot(d));if(_aP.lengthSq()<1e-6)_aP.set(1,0,0).addScaledVector(d,-d.x);
  return sale.copy(h).addScaledVector(d,a).addScaledVector(_aP.normalize(),k);
}
// Hueso que cuelga: nace en p, apunta hacia dir y conserva su costado mirando a x
const _hX=new V(),_hY=new V(),_hZ=new V();
function hueso(M,p,dir,lx=1,lz=0){_hY.copy(dir).normalize().negate();_hX.set(lx,0,lz).addScaledVector(_hY,-(lx*_hY.x+lz*_hY.z));if(_hX.lengthSq()<1e-4)_hX.set(0,0,1);_hX.normalize();_hZ.crossVectors(_hX,_hY);return M.makeBasis(_hX,_hY,_hZ).setPosition(p);}

// ---------- Cuerpo articulado en una sola malla ----------
// 0 torso · 1 cabeza · 2-3 brazo y antebrazo izq. · 4-5 der. · 6-7-8 muslo, pierna y pie izq. · 9-10-11 der.
const HUESOS=12,CADERA=.70,MUSLO=.35,PANT=.27,TOBILLO=.07,BRAZO=.243,ANTEB=.25;
function matHuesos(golpe,H){const m=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1,golpe});m.uniforms.uHue={value:H};
  m.vertexShader=m.vertexShader.replace('void main(){vec4 p=vec4(position,1.);vec3 n=normal;',`attribute float aHue;uniform mat4 uHue[${HUESOS}];\nvoid main(){mat4 hu=uHue[int(aHue+.5)];vec4 p=hu*vec4(position,1.);vec3 n=mat3(hu)*normal;`);return m;}
// Reparte las piezas de un cuerpo entre los huesos según su altura y las une
function geoHuesos(C){
  const G=[],caja=new THREE.Box3(),va=(g,cual)=>{g.updateMatrixWorld(true);const m=[];g.traverse(o=>{if(o.isMesh)m.push(o);});for(const o of m){caja.setFromObject(o);const [h,y]=cual((caja.min.y+caja.max.y)/2),t=new THREE.Group();o.updateWorldMatrix(true,false);const q=new THREE.Mesh(o.geometry,o.material);q.applyMatrix4(o.matrixWorld);q.position.y-=y;t.add(q);(G[h]??=new THREE.Group()).add(t);}};
  va(C.torso,()=>[0,0]);va(C.cab,()=>[1,0]);
  [0,1].forEach(i=>{va(C.brazo(i?1:-1),y=>y>-.2?[2+i*2,0]:[3+i*2,-BRAZO]);va(C.pierna(),y=>y>-.3?[6+i*3,0]:y>-.6?[7+i*3,-MUSLO]:[8+i*3,-MUSLO-PANT]);});
  const N=['position','normal','color','aFis'],S=N.map(()=>[]),H=[];G.forEach((g,h)=>{const q=fundir(g).children.find(o=>o.isMesh).geometry;N.forEach((k,j)=>{const a=q.attributes[k].array;for(let i=0;i<a.length;i++)S[j].push(a[i]);});for(let i=0;i<q.attributes.position.count;i++)H.push(h);});
  const r=new THREE.BufferGeometry();N.forEach((k,j)=>r.setAttribute(k,new THREE.Float32BufferAttribute(S[j],3)));r.setAttribute('aHue',new THREE.Float32BufferAttribute(H,1));r.boundingSphere=new THREE.Sphere(new V(0,1,0),1.7);return r;
}
const REPOSO=[[0,0],[0,1.64],[-.3,1.33],[-.3,1.33-BRAZO],[.3,1.33],[.3,1.33-BRAZO],[-.12,CADERA],[-.12,CADERA-MUSLO],[-.12,TOBILLO+.01],[.12,CADERA],[.12,CADERA-MUSLO],[.12,TOBILLO+.01]];
const nuevosHuesos=()=>REPOSO.map(([x,y])=>new THREE.Matrix4().makeTranslation(x,y,0));

// ---------- Centinelas ----------
const _vA=Array.from({length:14},()=>new V()),_mC=new THREE.Matrix4(),_mT=new THREE.Matrix4(),_eC=new THREE.Euler(0,0,0,'YXZ'),_rC=new THREE.Quaternion(),UNO=new V(1,1,1),FRENTE=new V(0,0,1);
const giroCorto=a=>((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;
function nuevaPose(b){const p=b.obj.position,r=b.obj.rotation.y;return {p:p.clone(),v:new V(),vl:new V(),r,vr:0,aire:0,vy:0,f:(b.casa.x*.37+b.casa.z*.11)%6,cy:new Muelle(0,3.2,.62),in:new Muelle(0,2.6,.5),la:new Muelle(0,2.6,.5),tw:new Muelle(0,3,.7),cy2:new Muelle(0,3.4,.85),cx:new Muelle(0,3.4,.85),ret:new Muelle(0,5,.55),gv:0,tiro:b.tiro,lanza:0,
  pies:[-1,1].map(l=>({l,p:new V(p.x+Math.cos(r)*.13*l,p.y,p.z-Math.sin(r)*.13*l),a:new V(),t:1,dur:.3,r,ra:r,y:p.y,ca:0,ult:l})),br:[-1,1].map(l=>({u:new MuelleV(new V(.2*l,-1,0),4,.6),d:new MuelleV(new V(.1*l,-.9,.4),4,.6)}))};}
// dt: tiempo del rival (0 si está congelado). mira: a quién mira. apunta: si amenaza
function animarCuerpo(b,dt,mira,apunta){
  const H=b.huesos,p=b.obj.position,r=b.obj.rotation.y;let A=b.pose;if(!A||A.p.distanceToSquared(p)>9)A=b.pose=nuevaPose(b);
  if(dt<=0){A.p.copy(p);A.pies.forEach(f=>f.t=1);A.quieto=true;return;} // congelado: estatua
  if(A.quieto){A.quieto=false;const o=nuevaPose(b);A.pies=o.pies;}
  const c=Math.cos(r),s=Math.sin(r),lejos=p.distanceToSquared(cabeza())>625,t=A.f+=dt;
  // velocidad real del cuerpo, venga de donde venga
  const v=_vA[0].copy(p).sub(A.p).divideScalar(dt).clampLength(0,14);A.p.copy(p);A.v.lerp(v,1-Math.exp(-16*dt));A.vl.lerp(A.v,1-Math.exp(-5*dt));A.vr+=(giroCorto(r-A.r)/dt-A.vr)*(1-Math.exp(-12*dt));A.r=r;
  const vx=A.v.x,vz=A.v.z,vel=Math.hypot(vx,vz),fr=vx*s+vz*c,la=vx*c-vz*s,ax=A.v.x-A.vl.x,az=A.v.z-A.vl.z,af=ax*s+az*c,al=ax*c-az*s;
  // en el aire: recoge las piernas; al caer, las rodillas amortiguan
  const piso=b.suelo===undefined||b.red?Math.abs(A.v.y)<1.2:b.suelo;A.aire=piso?0:A.aire+dt;const vuela=A.aire>.09;
  if(vuela)A.vy=Math.min(A.vy,A.v.y);else if(A.vy<0){A.cy.v+=Math.max(-3.4,A.vy*.42);A.in.v+=Math.min(2.4,-A.vy*.25);A.vy=0;}
  // golpe recibido: el cuerpo se dobla hacia atrás y la cabeza acusa
  const gv=b.golpeV.value;if(gv>A.gv+.3){const e=b.empuje&&b.empuje.lengthSq()>.3?b.empuje:null,k=e?Math.sign(e.x*s+e.z*c)||-1:-1;A.in.v+=5.2*k;A.la.v+=(e?Math.sign(e.x*c-e.z*s):Math.sin(t*37)>0?1:-1)*3.2;A.cx.v-=5;A.ret.v+=2;}A.gv=gv;
  if(b.tiro>A.tiro+.5){A.ret.v+=b.arma==='pistola'?22:9;A.lanza=.3;}A.tiro=b.tiro;A.lanza-=dt;
  // ---------- pies: cada uno se queda donde pisó hasta que toca dar el siguiente paso ----------
  const dur=Math.max(.17,Math.min(.34,.36-.05*vel)),[P0,P1]=A.pies,anda=vel>.35;
  for(const f of A.pies){const o=f===P0?P1:P0,cx=p.x+c*.13*f.l,cz=p.z-s*.13*f.l;
    if(vuela){f.t=1;f.p.lerp(_vA[1].set(cx-vx*.035-s*(f.l>0?.16:-.05),p.y+(A.v.y>0?.10:.05)+(f.l>0?.14:0),cz-vz*.035-c*(f.l>0?.16:-.05)),1-Math.exp(-15*dt));f.ca+=((f.l>0?.75:.35)-f.ca)*Math.min(1,dt*12);f.r=r;f.y=p.y;f.ult=t;continue;}
    if(f.t>=1){const d=Math.hypot(f.p.x-cx,f.p.z-cz),toca=anda?f.ult<=o.ult:d>.12||Math.abs(giroCorto(f.r-r))>.55;
      if(o.t>=1&&toca||d>.62&&o.t>.5){f.t=0;f.dur=dur;f.a.copy(f.p);f.ra=f.r;f.y=p.y;if(!lejos){const h=suelo(_vA[1].set(cx+vx*dur*1.4,p.y+.1,cz+vz*dur*1.4)).y;if(Math.abs(h-p.y)<.42)f.y=h;}}
      else{f.p.y+=(Math.max(f.y,p.y-.42)-f.p.y)*Math.min(1,dt*18);const at=(cx-f.p.x)*s+(cz-f.p.z)*c;f.ca+=(Math.max(0,Math.min(.85,(at-.10)*2.6))-f.ca)*Math.min(1,dt*20);}}
    if(f.t<1){f.t=Math.min(1,f.t+dt/f.dur);const k=f.t,e=k*k*(3-2*k),q=(1-k)*f.dur+f.dur*.5;f.p.set(f.a.x+(cx+vx*q-f.a.x)*e,f.a.y+(f.y-f.a.y)*e+Math.sin(k*Math.PI)*Math.min(.22,.055+.05*vel),f.a.z+(cz+vz*q-f.a.z)*e);f.r=f.ra+giroCorto(r-f.ra)*e;f.ca=Math.sin(k*6.2832)*Math.min(.75,.12+.2*vel)+(1-k)*f.ca*.4;if(k>=1){f.ult=t;f.p.y=f.y;f.ca=0;}}
  }
  // ---------- cadera: baja lo justo para que las dos piernas alcancen ----------
  let baja=-.012-.006*Math.sin(t*1.7);const loc=(f,q)=>{const x=f.p.x-p.x,z=f.p.z-p.z;return q.set(x*c-z*s,f.p.y-p.y+TOBILLO,x*s+z*c);},L=(MUSLO+PANT)*.985;
  for(const f of A.pies)if(f.t>=1&&!vuela){const q=loc(f,_vA[1]),k=Math.hypot(q.x-.12*f.l,q.z)-Math.max(0,Math.sin(f.ca))*.10;baja=Math.min(baja,Math.sqrt(Math.max(.04,L*L-k*k))+q.y+Math.max(0,f.ca)*.07-CADERA);}
  const cy=Math.max(-.27,Math.min(.03,A.cy.paso(Math.max(-.24,baja),dt)));
  const dz=((P0.p.x-P1.p.x)*s+(P0.p.z-P1.p.z)*c)*(vuela?0:1); // qué pie va delante: de ahí salen el giro del pecho y los brazos
  const inc=A.in.paso(Math.max(-.30,Math.min(.38,fr*.045+af*.10+(vuela?-A.v.y*.022:0))),dt),lad=A.la.paso(Math.max(-.26,Math.min(.26,-la*.045-al*.09+A.vr*fr*.014)),dt),tw=A.tw.paso(Math.max(-.35,Math.min(.35,dz*.42)),dt);
  _mC.compose(_vA[2].set((P0.t<1?.018:P1.t<1?-.018:.008*Math.sin(t*.6)),CADERA+cy,0),_rC.setFromEuler(_eC.set(inc,tw,lad)),UNO).multiply(_mT.makeTranslation(0,-CADERA,0));H[0].copy(_mC);
  // ---------- cabeza: mira al objetivo aunque el pecho vaya a otro lado ----------
  const cu=_vA[3].set(0,1.52,0).applyMatrix4(_mC);let gy=.35*Math.sin(t*.43)*Math.sin(t*.17+2),gx=.06*Math.sin(t*.31);
  if(mira){const x=mira.x-p.x,z=mira.z-p.z,a=giroCorto(Math.atan2(x,z)-r);if(Math.abs(a)<2){gy=Math.max(-1.15,Math.min(1.15,a));gx=Math.max(-.6,Math.min(.6,-Math.atan2(mira.y-p.y-1.6,Math.hypot(x,z))));}}
  const cY=A.cy2.paso(gy,dt),cX=A.cx.paso(gx,dt);H[1].compose(cu,_rC.setFromEuler(_eC.set(cX,cY,lad*.4)),UNO).multiply(_mT.makeTranslation(0,.12,0));
  // ---------- brazos: dirección del brazo (u) y del antebrazo (d) ----------
  const ret=A.ret.paso(0,dt),hombro=i=>_vA[4+i].set(i?.3:-.3,1.33,0).applyMatrix4(_mC),pasoB=Math.max(-1,Math.min(1,dz*2.2)),co=Math.min(1,vel/3);
  for(let i=0;i<2;i++){const l=i?1:-1,B=A.br[i],o=hombro(i),u=_vA[6],d=_vA[7];let f=4,z=.6;const bal=i?pasoB:-pasoB;
    u.set(.20*l,-1,.05+bal*.75*co-af*.05);d.set(.06*l,-.80+.02*Math.sin(t*1.7+i),.35+co*.55+bal*.7*co); // caminar: cada brazo va con el pie contrario
    if(vuela){u.set(.62*l,-.55,.1);d.set(.45*l,-.1,.55);}
    const di=_vA[8].set(0,0,1);if(mira){di.set(mira.x-p.x,mira.y-p.y,mira.z-p.z).applyAxisAngle(ARRIBA,-r).sub(o).normalize();if(di.z<.15){di.z=.15;di.normalize();}}
    if(i&&b.prep>0){const k=1-b.prep/.55;u.set(.42,.10+.75*k,.15-.35*k);d.set(.05,1,-.15-.55*k);f=5.5;z=.8;} // levanta la espada: aviso claro
    else if(i&&b.swing>0){const k=Math.min(1,(1-b.swing/.4)*1.9),e=1-(1-k)*(1-k),a=1.35-2.35*e;u.set(.18-.4*e,Math.sin(a)*.8,Math.cos(a));d.set(-.25*e,Math.sin(a-.15),Math.cos(a-.15));f=13;z=.9;if(b.swing>.36)A.in.v+=dt*46;}
    else if(b.recT>0){const g=Math.sin(t*8)*.10;if(i){u.set(.05,-.86,.35);d.set(-.45,.45,.75);}else{u.set(.05,-.86,.40+g);d.set(.62,.30+g,.72);}f=5;}
    else if(i&&b.arma==='pistola'&&apunta){u.copy(di).multiplyScalar(.82).add(_vA[9].set(-.05,-.50,0));d.copy(di);f=6;z=.75;}
    else if(b.arma==='fuego'&&(apunta||A.lanza>0)){const k=A.lanza>0?1:.35+.1*Math.sin(t*2.1+i*2);u.copy(di).multiplyScalar(k).add(_vA[9].set(.35*l*(1-k*.6),-.62,0));d.copy(di).add(_vA[9].set(-.12*l,.32*(1-k),0));f=A.lanza>0?9:3.5;}
    else if(i&&b.arma==='espada'&&apunta){u.set(.28,-.80,.30+bal*.2);d.set(-.18,.62,.78);} // en guardia
    else if(!i&&apunta){u.set(-.38,-.80,.30-bal*.2);d.set(.30,.15,.90);}
    B.u.f=B.d.f=f;B.u.z=B.d.z=z;B.u.paso(u.normalize(),dt);B.d.paso(d.normalize(),dt);
    u.copy(B.u.p);d.copy(B.d.p);if(i&&b.arma==='pistola'&&ret){u.y+=ret*.10;u.z-=ret*.12;d.y+=ret*.42;}
    if(u.lengthSq()<.01)u.set(0,-1,0);if(d.lengthSq()<.01)d.set(0,0,1);
    const codo=_vA[10].copy(o).addScaledVector(u.normalize(),BRAZO);hueso(H[2+i*2],o,u);hueso(H[3+i*2],codo,d);}
  b.brazoD.matrix.copy(H[5]);b.brazoD.matrixWorldNeedsUpdate=true;
  // ---------- piernas ----------
  A.pies.forEach((f,i)=>{const h=_vA[11].set(.12*f.l,CADERA,0).applyMatrix4(_mC),q=loc(f,_vA[12]),g=giroCorto(f.r-r),k=6+i*3;q.y+=Math.max(0,f.ca)*.07;q.z-=Math.max(0,f.ca)*.03;
    const po=_vA[1].set(Math.sin(g)*.6+.10*f.l,0,1),ro=dosHuesos(h,q,MUSLO,PANT,po,_vA[13]),gx=Math.cos(g*.6),gz=-Math.sin(g*.6);
    hueso(H[k],h,_vA[2].copy(ro).sub(h),gx,gz);hueso(H[k+1],ro,_vA[2].copy(q).sub(ro),gx,gz);H[k+2].compose(q,_rC.setFromEuler(_eC.set(f.ca,g,0)),UNO);});
}
