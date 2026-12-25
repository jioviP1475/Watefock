// ===== Explosión y choque de hechizos en el aire =====
function explosion(p,c,r){
  const el=elDe(c)||'fuego';estallido(el,p,r,true);emitir(el,p,14,12,.8);if(el==='fuego')emitir('tierra',p,5,6,.8);marcar(el,p,r*.55);onda(p,c,r);capasExplosion(p,c,r);son(r>4.5||el==='fuego'?'explosion':'explosion_chica',p);luego(.09,()=>0);empujon(p,r);
  const lejos=p.distanceTo(cabeza());if(lejos<22)manos.forEach(m=>pulso(m,(1-lejos/22)*.8,140));
}
// Las explosiones empujan: a ti, a los objetos sueltos y a los escombros
function empujon(p,r){
  const c=cabeza(),d=c.clone().sub(p),l=d.length();if(l<r*1.15&&!alas){vel.addScaledVector(d.normalize(),(1-l/(r*1.15))*6*REGLA.empuje());vel.y+=(1-l/(r*1.15))*3;manos.forEach(m=>m.ancla=null);}
  for(const e of escombros){const q=e.obj.position.clone().sub(p),k=q.length();if(k<r*1.6){e.quieto=false;e.vel.addScaledVector(q.normalize(),(1-k/(r*1.6))*13).add(new V(0,4,0));}}
  for(const a of armas)if(!a.dueno&&!a.funda&&!a.puesto){const q=a.obj.position.clone().sub(p),k=q.length();if(k<r&&!a.quieto)a.vel.addScaledVector(q.normalize(),(1-k/r)*9);}
}
// ---------- Más pegada visual: trazadoras, agujeros de bala, polvo, brasas y líneas de velocidad ----------
const huecos=(()=>{const N=70,g=new THREE.PlaneGeometry(1,1);g.setAttribute('iV',new THREE.InstancedBufferAttribute(new Float32Array(N*2),2));const m=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute vec2 iV;varying vec2 u,v;void main(){u=uv*2.-1.;v=iV;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:RUIDO+'uniform float uT;varying vec2 u,v;void main(){float t=uT-v.x,r=length(u),a=atan(u.y,u.x),n=n3(vec3(cos(a)*2.,sin(a)*2.,v.y)),k=.22+.12*n,h=smoothstep(k,k-.08,r),gr=smoothstep(.09,.0,abs(fract(a*.955+v.y+r*.3)-.5)*r*2.)*smoothstep(.95,.3,r)*step(.45,n3(vec3(floor(a*.955+v.y),v.y,3.))),pol=smoothstep(.75,.2,r)*.35;float o=max(max(h,gr*.7),pol)*smoothstep(14.,10.,t);vec3 c=mix(vec3(.10,.09,.085),vec3(.012),h);c+=vec3(1.,.45,.12)*h*smoothstep(.5,.0,t)*2.;gl_FragColor=vec4(c,o);}'}),N);m.count=0;m.frustumCulled=false;m.renderOrder=2;scene.add(m);return {m,N,i:0,b:[]};})();
function huecoEn(p,n,r=.17,caja0=null){const h=huecos,o=new THREE.Object3D();o.position.copy(p).addScaledVector(n,.012);o.quaternion.setFromUnitVectors(new V(0,0,1),n);o.rotateZ(Math.random()*6);o.scale.setScalar(r*(.8+Math.random()*.5));o.updateMatrix();h.m.setMatrixAt(h.i,o.matrix);h.m.instanceMatrix.needsUpdate=true;const a=h.m.geometry.attributes.iV;a.setXY(h.i,uT.value,Math.random()*9);a.needsUpdate=true;h.b[h.i]=caja0;h.i=(h.i+1)%h.N;h.m.count=Math.min(h.N,h.m.count+1);}
function limpiarHuecos(){huecos.m.count=0;huecos.i=0;huecos.b.length=0;}
let hueT=0;function pasoHuecos(dt){if((hueT-=dt)>0)return;hueT=.3;const h=huecos;for(let i=0;i<h.m.count;i++)if(h.b[i]&&!cajas.includes(h.b[i])){h.b[i]=null;h.m.setMatrixAt(i,matTmp.makeScale(0,0,0));h.m.instanceMatrix.needsUpdate=true;}}
function impactoBala(m,v){ // piedra, metal o vidrio responden distinto
  const p=m.point,d=v.clone().normalize(),n=caraDe(m,d);if(n.lengthSq()<.5)n.copy(d).negate();const t=m.caja.tipo,met=t===5||t===11,c=met?'#ffe2a0':'#c9bfae';huecoEn(p,n,met?.11:.19,m.caja.fijo?null:m.caja);
  for(let i=0;i<(met?8:5);i++)fx({tp:11,p,c:met?(i%2?'#ffd27a':'#ffffff'):'#ffd9a0',s:.10,vida:.22+Math.random()*.2,vel:n.clone().multiplyScalar(4+Math.random()*4).add(alAzar(4)),g:12});
  fx({tp:14,p:p.clone().addScaledVector(n,.05),c:'#fff0c8',s:.22,vida:.07});for(let i=0;i<2;i++)fx({tp:8,p,c,s:.10,s1:.75+i*.3,vida:.6+i*.3,a:.5,add:0,vel:n.clone().multiplyScalar(1.6+i).add(alAzar(.4))});
}
// Explosión con cuerpo: destello, corona de polvo a ras del suelo, brasas que rebotan y columna de humo
function capasExplosion(p,c,r){
  const s=suelo(p.clone().setY(p.y+.3)),bajo=p.y-s.y<r*.8,l=p.distanceTo(cabeza()),q=l>45?.5:1;
  bajo?fx({tp:16,p:s.clone().setY(s.y+.09),c:'#ffcf9a',s:r*.2,s1:r*1.8,vida:.42,a:.75,add:.5}):fx({tp:12,p,c:'#ffc890',s:r*.15,s1:r*1.2,vida:.2,rot:0,a:.45});if(bajo){const n=Math.round(12*q);for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.3,d=new V(Math.cos(a),0,Math.sin(a));fx({tp:8,p:s.clone().addScaledVector(d,r*.25).setY(s.y+.25),c:'#a89a88',s:r*.13,s1:r*.42,vida:.9+Math.random()*.4,vel:d.multiplyScalar(r*2.6).setY(.5),dr:2.6,a:.55,add:0});}}
  for(let i=0;i<14*q;i++)fx({tp:11,p,c:i%3?c:'#fff2c0',s:.18+Math.random()*.12,vida:.7+Math.random()*.7,vel:alAzar(r*3.4).setY(3+Math.random()*r*2.2),g:13});
  for(let i=0;i<3*q;i++)luego(.12+i*.13,()=>fx({tp:8,p:p.clone().add(new V((Math.random()-.5)*r*.4,i*r*.22,(Math.random()-.5)*r*.4)),c:'#5d5650',s:r*.25,s1:r*.75,vida:1.5,vel:new V(0,2.2,0),a:.5,add:0}));
  if(l<26)sacudir(p,r);
}
// La sacudida se siente en las manos y en la luz, nunca en la cámara
function sacudir(p,r){const l=p.distanceTo(cabeza());manos.forEach(m=>pulso(m,Math.max(.1,(1-l/26))*Math.min(1,r*.14),90+r*14));}
function golpeFx(p,c,k=1){fx({tp:14,p,c:'#ffffff',s:.35*k,s1:.8*k,vida:.10});fx({tp:12,p,c,s:.15*k,s1:.95*k,vida:.2,rot:0});for(let i=0;i<7*k;i++)fx({tp:11,p,c:i%3?c:'#ffffff',s:.13,vida:.3,vel:alAzar(7*k),g:5});}
// Rapidez: hilos de aire por los lados y polvo al caer
let rapT=0,caeV=0;
function pasoRapidez(dt){
  const v=vel.length(),c=cabeza();pasoHuecos(dt);if(enSuelo<=0)caeV=Math.min(caeV,vel.y);
  if(enSuelo>.05&&caeV<-7){const k=Math.min(1.6,-caeV/12),s=suelo(c);for(let i=0;i<9;i++){const a=i*.7,d=new V(Math.cos(a),0,Math.sin(a));fx({tp:8,p:s.clone().addScaledVector(d,.4).setY(s.y+.12),c:'#b8aea0',s:.22*k,s1:.95*k,vida:.6,vel:d.multiplyScalar(4.5*k).setY(.3),dr:3,a:.5,add:0});}fx({tp:12,p:s.clone().setY(s.y+.1),c:'#dfe6f4',s:.3,s1:2.2*k,vida:.25,rot:0});}
  if(enSuelo>0)caeV=0;if(v<11||muerto>0||conf.vineta)return;rapT-=dt;if(rapT>0)return;rapT=.055-.03*Math.min(1,(v-11)/11);
  const d=vel.clone().divideScalar(v),l=new V().crossVectors(d,Math.abs(d.y)>.9?new V(1,0,0):ARRIBA).normalize(),u=new V().crossVectors(l,d),a=Math.random()*6.283,r=1.5+Math.random()*1.6;
  fx({tp:11,p:c.clone().addScaledVector(d,5+Math.random()*3).addScaledVector(l,Math.cos(a)*r).addScaledVector(u,Math.sin(a)*r),c:'#cfe2ff',s:.055,vida:.42,vel:d.multiplyScalar(-v*.55),a:Math.min(.5,(v-11)*.05)});
}
function chocarHechizos(){
  for(let i=0;i<hechizos.length;i++)for(let j=i+1;j<hechizos.length;j++){
    const a=hechizos[i],b=hechizos[j];
    if(!a.pos||!b.pos||a.choc||b.choc||a.t<.3||b.t<.3||a.el===b.el||!(a.mia||b.mia)||(a.mia!==b.mia&&miId>(a.mia?b.de.id:a.de.id))||a.pos.distanceTo(b.pos)>3.2)continue;
    const k=claveCombo(a.el,b.el);if(!k)continue;
    a.choc=b.choc=true;const p=a.pos.clone().lerp(b.pos,.5);
    enviar({t:'c',k,p:p.toArray(),i:-1,o:cabeza().toArray()});descubrir(k);efectoCombo(k,p,false);
    if(COMBO[k].z){const q=suelo(p);if(p.y-q.y<8)crearZona(COMBO[k].z,q,3.4);}
    return;
  }
}

