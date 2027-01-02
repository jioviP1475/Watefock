// ===================================================================
//  AUTOS · carrocería continua con pasos de rueda, cristales, faros y ruedas. Las cajas de siempre siguen debajo:
//  sirven para chocar y aparecen cuando el auto se rompe, así la destrucción no cambia.
// ===================================================================
const autoGeo=[null,null,null];
function mallaSec(S,cierra=true){ // secciones: anillos de [x,y,z] con el mismo número de puntos
  const Pt=[],I=[],n=S.length,N=S[0].length;for(const s of S)for(const q of s)Pt.push(...q);
  for(let i=0;i<n-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N;I.push(a,b,a+N,b,b+N,a+N);}
  if(cierra)for(const e of [0,n-1]){const k=Pt.length/3,c=S[e].reduce((a,q)=>[a[0]+q[0]/N,a[1]+q[1]/N,a[2]+q[2]/N],[0,0,0]);Pt.push(...c);for(let j=0;j<N;j++){const a=e*N+j,b=e*N+(j+1)%N;e?I.push(k,a,b):I.push(k,b,a);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pt,3));g.setIndex(I);return suaviza(g,.72);
}
// Normales suaves salvo en los cantos marcados
function suaviza(g,cosLim){const q=g.toNonIndexed(),p=q.attributes.position,n=p.count,C=[],M=new Map(),a=new V(),b=new V(),c=new V();for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const m=b.clone().sub(a).cross(c.clone().sub(a)),l=m.length();for(let k=0;k<3;k++){C.push({u:l>1e-9?m.clone().divideScalar(l):new V(0,1,0),l});const w=[p.getX(i+k),p.getY(i+k),p.getZ(i+k)].map(v=>Math.round(v*2000)).join();(M.get(w)||M.set(w,[]).get(w)).push(i+k);}}
  const N=new Float32Array(n*3);for(const L of M.values())for(const i of L){const s=new V();for(const j of L)if(C[i].u.dot(C[j].u)>cosLim)s.addScaledVector(C[j].u,C[j].l);s.normalize();N.set([s.x,s.y,s.z],i*3);}q.setAttribute('normal',new THREE.BufferAttribute(N,3));return q;}
function hacerAuto(lod){
  const pin=new THREE.Group(),re=new THREE.Group(),fin=!lod,min=lod>1,pt=fis('#ffffff',.38,.30,0,{capa:27}),ne=fis('#16181d',0,.78,0,{capa:18}),vi=fis('#2b3846',.85,.17,0,{capa:27}),go=fis('#101114',0,.88,0,{capa:18}),al=fis('#a9afb8',.95,.28,0,{capa:13}),cr=fis('#c4c9d0',1,.2),lb=fis('#fff2d2',0,.25,1.5),lr=fis('#ff2f3a',0,.3,1.25),na=fis('#ff9a3c',0,.3,.7);
  const P=(g,geo,m,x=0,y=0,z=0,r=[0,0,0],s=[1,1,1])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(...r);o.scale.set(...s);g.add(o);return o;};
  const L=[[-1.965,.50,.66,.70],[-1.93,.34,.84,.80],[-1.80,.27,.93,.835],[-1.60,.25,.955,.845],[-.80,.25,.965,.85],[0,.25,.955,.85],[.70,.25,.93,.85],[1.05,.25,.885,.848],[1.60,.25,.80,.835],[1.84,.27,.74,.815],[1.95,.33,.66,.77],[1.985,.44,.56,.69]]; // x, abajo, arriba, medio ancho
  const en=x=>{let i=0;while(i<L.length-2&&L[i+1][0]<x)i++;const a=L[i],b=L[i+1],k=THREE.MathUtils.clamp((x-a[0])/(b[0]-a[0]),0,1),s=k*k*(3-2*k)*.35+k*.65;return a.map((v,j)=>v+(b[j]-v)*s);};
  const X=new Set(L.map(q=>q[0]));const R=.415;if(!min)for(const w of [-1.22,1.22])for(const d of fin?[-.44,-.415,-.36,-.27,-.14,0,.14,.27,.36,.415,.44]:[-.44,-.41,-.25,0,.25,.41,.44])X.add(+(w+d).toFixed(3));
  const S=[...X].sort((a,b)=>a-b).map(x=>{let [,b,t,w]=en(x);let ab=b;if(!min)for(const q of [-1.22,1.22]){const d=Math.abs(x-q);if(d<R)ab=Math.max(ab,.33+Math.sqrt(R*R-d*d));}
    const c=(y,m=.015)=>Math.max(ab+m,y),H=[[0,t+.028],[w*.55,t+.022],[w*.86,t-.004],[w*.965,Math.max(ab+.03,t-.055)],[w*1.0,c(.70,.024)],[w*1.012,c(.56,.018)],[w*.985,c(.40,.010)],[w*.955,ab],[w*.70,ab-.0],[0,ab]].filter((q,i)=>fin||![1,6,8].includes(i)&&!(min&&i===3));
    return [...H.map(([z,y])=>[x,y,z]),...H.slice(1,-1).reverse().map(([z,y])=>[x,y,-z])];});
  P(pin,mallaSec(S),pt);
  // cabina: cristal corrido y techo pintado
  const G=[[-1.52,.90,.70,.90],[-1.30,.93,.735,1.12],[-.98,.94,.74,1.375],[-.62,.94,.745,1.452],[-.10,.93,.745,1.468],[.18,.92,.74,1.425],[.50,.90,.735,1.18],[.86,.86,.72,.90]].map(([x,b,w,t])=>{const k=Math.max(0,(t-b)/.55),w2=w-.13*k,H=[[0,t],[w2*.80,t-.006],[w2,t-.045*k],[w,b],[0,b-.05]];return [...H.map(([z,y])=>[x,y,z]),...H.slice(1,-1).reverse().map(([z,y])=>[x,y,-z])];});
  P(re,mallaSec(G),vi);
  const Te=[[-1.02,.555,1.362],[-.92,.61,1.425],[-.62,.622,1.474],[-.10,.622,1.489],[.12,.612,1.462],[.20,.555,1.420]].map(([x,w,t])=>{const H=[[0,t+.012],[w*.8,t+.006],[w,t-.030],[w*.98,t-.052],[0,t-.045]];return [...H.map(([z,y])=>[x,y,z]),...H.slice(1,-1).reverse().map(([z,y])=>[x,y,-z])];});
  P(pin,mallaSec(Te),pt);
  const tubo=(a,b,r,m,g=pin)=>{const d=new V(...b).sub(new V(...a)),l=d.length(),o=P(g,new THREE.CylinderGeometry(r,r,l,fin?6:4,1,true),m);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(ARRIBA,d.divideScalar(l));o.scale.z=.55;};
  for(const s of [-1,1]){tubo([.86,.875,s*.692],[.17,1.405,s*.590],.026,pt);tubo([-1.46,.915,s*.690],[-1.0,1.345,s*.588],.040,pt);if(!min)tubo([-.30,.93,s*.750],[-.30,1.43,s*.622],.026,ne,re);
    if(fin){tubo([.84,.93,s*.755],[-1.30,.96,s*.755],.010,cr,re);for(const [x,l] of [[.62,.60],[-.30,.60],[-1.02,.42]])P(re,new THREE.BoxGeometry(.010,l,.006),ne,x,.90-l/2,s*.866,[0,0,x<-1?.25:0]);for(const x of [.02,-.72])P(re,new THREE.CapsuleGeometry(.013,.10,2,6),cr,x,.80,s*.872,[0,0,Math.PI/2],[1,1,.7]);
      P(pin,new THREE.SphereGeometry(.075,10,7),pt,.70,.99,s*.885,[0,0,0],[.75,.72,1.1]);P(re,new THREE.BoxGeometry(.03,.02,.10),ne,.72,.945,s*.81);P(re,new THREE.CircleGeometry(.052,10),cr,.645,.99,s*.885,[0,-Math.PI/2,0],[1.1,.8,1]);}
    P(re,new THREE.BoxGeometry(1.52,.10,.05),ne,0,.285,s*.835);
    P(re,new THREE.SphereGeometry(.13,fin?12:6,fin?8:4),lb,1.955,.600,s*.500,[0,s*-.14,-.10],[.45,.42,1.25]);if(fin)P(re,new THREE.SphereGeometry(.07,8,6),na,1.905,.605,s*.735,[0,s*-.5,0],[.45,.55,.8]);
    P(re,new THREE.BoxGeometry(.05,.085,.42),lr,-1.950,.735,s*.530,[0,s*.10,.16]);}
  P(re,new THREE.BoxGeometry(.05,.15,.80),ne,1.955,.50,0,[0,0,-.12]);P(re,new THREE.BoxGeometry(.16,.13,1.50),ne,1.90,.335,0);P(re,new THREE.BoxGeometry(.14,.15,1.50),ne,-1.90,.36,0);
  if(fin){for(let i=0;i<4;i++)P(re,new THREE.BoxGeometry(.02,.012,.76),cr,1.985-i*.004,.455+i*.034,0);P(re,new THREE.BoxGeometry(.012,.09,.30),fis('#e9e6da',0,.6),-1.975,.56,0);P(re,new THREE.CylinderGeometry(.035,.035,.10,9).rotateZ(Math.PI/2),cr,-1.97,.29,.45);
    P(re,new THREE.BoxGeometry(.72,.008,.006),ne,1.32,.868,.30,[0,.10,-.12]);P(re,new THREE.BoxGeometry(.72,.008,.006),ne,1.32,.868,-.30,[0,-.10,-.12]);for(const s of [-1,1])P(re,new THREE.BoxGeometry(.46,.010,.014),ne,.74,.905,s*.30,[0,s*.5,-.10]);}
  // pasos de rueda y ruedas
  for(const x of [-1.22,1.22])for(const s of [-1,1]){if(!min)P(re,new THREE.CylinderGeometry(.42,.42,.34,fin?14:8,1,true,Math.PI/2,Math.PI).rotateX(Math.PI/2),fis('#0b0c0f',0,.95,0,{capa:18,doble:1}),x,.33,s*.665);if(!min)P(re,new THREE.CircleGeometry(.42,fin?12:8),fis('#0b0c0f',0,.95,0,{capa:18,doble:1}),x,.36,s*.50);
    const q=new THREE.Group();q.position.set(x,.33,s*.735);q.rotation.y=s>0?0:Math.PI;re.add(q);
    if(fin){const f=[[.205,-.105],[.285,-.115],[.322,-.085],[.332,-.03],[.332,.03],[.322,.085],[.285,.112],[.215,.100]].map(([r,y])=>new THREE.Vector2(r,y));P(q,new THREE.LatheGeometry(f,18).rotateX(Math.PI/2),go);P(q,new THREE.LatheGeometry([[.218,.100],[.205,.085],[.195,.02],[.10,.015],[.0,.02]].map(([r,y])=>new THREE.Vector2(r,y)),16).rotateX(Math.PI/2),al);for(let i=0;i<5;i++){const a=i*1.2566;P(q,new THREE.BoxGeometry(.175,.050,.035),al,Math.cos(a)*.115,Math.sin(a)*.115,.062,[0,-.18,a]);}P(q,new THREE.CylinderGeometry(.045,.05,.03,10).rotateX(Math.PI/2),cr,0,0,.082);}
    else{P(q,new THREE.CylinderGeometry(.33,.33,.21,min?7:10,1,true).rotateX(Math.PI/2),go);P(q,new THREE.CircleGeometry(.33,min?7:10),go,0,0,.100);P(q,new THREE.CircleGeometry(.21,min?6:8),al,0,0,min?.13:.108);}}
  fundir(pin);fundir(re);return [pin,re].map(g=>g.children.find(o=>o.isMesh).geometry);
}
const geoAuto=l=>autoGeo[l]||(autoGeo[l]=hacerAuto(l).map(g=>{g.comun=true;return g;}));
// Auto suelto: para copiarlo, lanzarlo o enseñarlo en el panel
const matsAuto={},matPintura=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1});matPintura.defines.AUTO=1;function autoCopia(c0){const [a,b]=geoAuto(0),c=c0||'#2f6fd0',g=new THREE.Group(),m=matsAuto[c]||(matsAuto[c]=(()=>{const f=fis(c,0,.6,0,{vc:1,lote:1,doble:1});return f;})());g.add(new THREE.Mesh(a,m),new THREE.Mesh(b,matFisV));g.children.forEach(o=>o.position.y=-.62);return g;}
// Todos los de la calle en seis dibujos: tres niveles de detalle, carrocería y resto
const calles={m:[],n:0,lista:[],t:0,sucio:true,o:new V(1e9,0,0)};
const autoEntero=g=>!g.roto&&!g.partes.some(p=>p.ido||p.v===false);
function abrirAuto(g){if(g.roto)return;g.roto=true;calles.sucio=true;for(const p of g.partes){p.oculto=false;p.sector.sucio=true;}}
function cerrarAutos(){for(const g of calles.lista)if(g.roto&&!g.partes.some(p=>p.ido||p.v===false)){g.roto=false;for(const p of g.partes){p.oculto=true;p.sector.sucio=true;}}calles.sucio=true;}
function sumarAutos(){for(;calles.n<OBJ.length;calles.n++){const g=OBJ[calles.n];if(g.n!=='Auto')continue;const b=g.partes[0],c=b.getCenter(new V()),t=b.getSize(new V());g.au={x:c.x,y:c.y-.60,z:c.z,v:t.z>t.x,c:b.color,M:new THREE.Matrix4()};g.au.M.makeRotationY(g.au.v?-Math.PI/2:0).setPosition(g.au.x,g.au.y,g.au.z);for(const p of g.partes){p.oculto=true;p.sector.sucio=true;}calles.lista.push(g);calles.sucio=true;}}
function pasoAutos(dt){
  if(calles.n<OBJ.length)sumarAutos();calles.t-=dt;if(calles.t>0&&!calles.sucio)return;const o=cabeza();if(!calles.sucio&&calles.o.distanceToSquared(o)<9){calles.t=.3;return;}calles.t=.3;calles.o.copy(o);
  for(let i=calles.lista.length-1;i>=0;i--)if(calles.lista[i].partes.every(p=>p.ido)&&calles.lista[i].partes[0].trozo)calles.lista.splice(i,1);
  if(!calles.m.length||calles.m[0].userData.cupo<calles.lista.length){calles.m.forEach(m=>{scene.remove(m);m.dispose();});const cupo=calles.lista.length+12;calles.m=[0,1,2].flatMap(l=>geoAuto(l).map((g,k)=>{const m=new THREE.InstancedMesh(g,k?matFisV:matPintura,cupo);if(!k)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cupo*3),3);m.userData.cupo=cupo;m.frustumCulled=false;if(!k)m.layers.enable(2);scene.add(m);return m;}));calles.sucio=true;}
  const n=[0,0,0],lim=conf.graf===0?9:conf.graf===2?20:14;for(const g of calles.lista){if(!autoEntero(g))continue;const a=g.au,d=Math.hypot(a.x-o.x,a.y-o.y,a.z-o.z),l=d<lim?0:d<lim*3?1:2;if(d>cal.lejos*1.35)continue;const i=n[l]++;calles.m[l*2].setMatrixAt(i,a.M);calles.m[l*2].setColorAt(i,colorTmp.set(a.c));calles.m[l*2+1].setMatrixAt(i,a.M);}
  calles.m.forEach((m,i)=>{m.count=n[i>>1];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;});if(calles.sucio)sombraSucia=true;calles.sucio=false;
}
// La cámara copia el auto con su carrocería, no con las cajas
function figuraAuto(D){const f=maqueta(D),g=OBJ[D.i],a=g.au;f.obj.children.forEach(q=>{q.geometry.dispose();q.dispose();});f.obj.clear();const m=autoCopia(a.c),w=new THREE.Group();m.children.forEach(o=>o.position.y=0);w.add(...m.children);f.obj.add(w);const qv=new THREE.Quaternion().setFromAxisAngle(ARRIBA,a.v?-Math.PI/2:0),de=new V(a.x,a.y,a.z).sub(f.c0);f.mover=(p,k=1,q=_ident)=>{w.position.copy(de).multiplyScalar(k).applyQuaternion(q).add(p);w.quaternion.copy(q).multiply(qv);w.scale.setScalar(k);};f.quitar=()=>{f.obj.removeFromParent();f.rt?.dispose();};return f;}
reparto.caida=mallaCaida; // lo que se desploma usa el mismo material que la ciudad
