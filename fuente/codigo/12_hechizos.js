// ===== Hechizos =====
const hechizos=[];
function golpeBase(p,radio,dano,vistos,ajena,hueco){
  if(ajena)return;dano=Math.min(60,Math.round(dano*REGLA.dano(hueco)));
  if(hueco){romper(p,hueco);enviar({t:'x',p:p.toArray(),r:hueco});}
  botsE().forEach(b=>{if(!vistos.has(b)&&centroBot(b).distanceTo(p)<radio){vistos.add(b);herirBot(b,dano);if(hueco||mundo.i===5){b.empuje=(b.empuje||new V()).copy(b.obj.position).sub(p).setY(0).normalize().multiplyScalar(7*REGLA.empuje());b.vel.y=Math.max(b.vel.y,mundo.i===5?6:3);}}});
  cosas.forEach(d=>{if(!vistos.has(d)&&d.obj.position.distanceTo(p)<radio){vistos.add(d);acertar(d,d.obj.position.clone().sub(p).setLength(10));}});
  if(dano>0)for(const r of rivales())if(!vistos.has(r)&&Math.min(r.g.position.distanceTo(p),pechoR(r).distanceTo(p))<radio){vistos.add(r);conR(r,()=>golpear(dano,r.g.position.clone().sub(p).setLength(10)));}
}
function cercano(p,max,ajena){
  const lista=objetivos(ajena);
  return lista.filter(q=>q.distanceTo(p)<max).sort((a,b)=>a.distanceTo(p)-b.distanceTo(p))[0];
}
const dentro=p=>cajas.some(b=>!b.fijo&&(b.giro?contiene(b,p):b.containsPoint(p)));
function volar3(pos,v,rap,giro,dt,meta){
  const q=meta.sub(pos);if(q.length()>1)v.lerp(q.setLength(rap),Math.min(1,giro*dt));
  if(v.lengthSq()<.01)v.set(0,0,-1);
  v.setLength(rap);pos.addScaledVector(v,dt);if(pos.y<1)pos.y=1;
}
// Mientras dura el hechizo, el puntero de la mano que lo lanzó lo dirige
// Una vez por sesión: qué se puede hacer con el gatillo
const PISTA={dragon:'Mantén: caza · Suelta: vuelve y te protege',agua:'Mantén el gatillo: la resaca los trae hacia ti'};
function lanzarHechizo(tipo,origen,destino,ajena,mano=1,extra){
  if(tipo==='dragon_fin'){hechizos.forEach(h=>{if(!h.mia&&h.de===R)h.agota?.();});return;} // aviso por red: la guardia de su Dragón se agotó
  const de=R,ali=ajena&&esAliado(R),rumbo=destino.clone(); // solo se dirige mientras mantienes el gatillo; si lo sueltas sigue su último rumbo
  const guia=()=>{const g=ajena?de.meta?.m[mano]?.ap:manos[mano]?.guiando===h?manos[mano].apunte:null;if(g)ajena?rumbo.fromArray(g):rumbo.copy(g);return rumbo.clone();};
  const sigue=()=>ajena?!!de.meta?.m[mano]?.ap:manos[mano]?.guiando===h;
  const golpeArea=(p,r,d,v,aj,hueco)=>{if(r>0&&d>0&&h.t>(h.tocaT||0)){h.tocaT=h.t+.22;son('toca_'+h.el,p,Math.min(1,.35+d/70));}if(!aj&&r>0)elemento(h.el,p,r,h,tipo!=='cohete'&&tipo!=='dragon'&&!(extra&&extra.n<.5));golpeBase(p,r,d,v,aj,hueco);};
  son('lanza_'+(tipo==='bolt'?extra.e:tipo),origen,tipo==='bolt'?.5+extra.n*.4:1);
  if(!ajena&&capa.t>0)golpeSombra=1;
  if(!ajena&&PISTA[tipo]){avisar(PISTA[tipo]);PISTA[tipo]=null;}
  if(!ajena)enviar({t:'h',i:mano,k:tipo,o:origen.toArray(),d:destino.toArray(),x:extra});
  const vistos=new Set(),objs=[],color=COLOR[tipo];
  const crear=(geo,c,pos)=>{const o=new THREE.Mesh(geo,basico(c));o.position.copy(pos);scene.add(o);objs.push(o);return o;};
  const h={t:0,objs,dur:1,paso(){},el:tipo==='cohete'?'fuego':extra?extra.e:tipo,mia:!ajena,de};
  // vuelo común: avanza hacia la guía y avisa cuando choca
  const chocaEn=(pos,v,dt,cerca)=>{const l=v.length()*dt,c=rayar(pos,v.clone().normalize(),l+cerca);return c?c.point:cercano(pos,cerca+.9,ajena)?pos.clone():!ajena&&cosas.some(d=>d.obj.position.distanceTo(pos)<d.r+cerca)?pos.clone():null;};
  if(tipo==='fuego'){ // Gran bola de fuego: hierve, deja una cola de llamas y estalla por capas
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(21),g=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,5),matFuego('#ff5a14'));scene.add(g);objs.push(g);h.dur=5;h.pos=pos;if(ajena)sello('fuego',origen,v,.5,.5);
    h.paso=(t,dt)=>{
      volar3(pos,v,21,3.4,dt,guia());g.position.copy(pos);g.scale.setScalar(Math.min(1,.25+t*2.4)*(1+Math.sin(t*25)*.05));g.lookAt(pos.clone().add(v));luz(pos,'#ff7a2a',6,17);
      if(pos.distanceTo(cabeza())>2.6)fx({tp:7,p:pos.clone().addScaledVector(v,-.03),c:'#ff7a1f',s:.55,s1:1.25,vida:.42,add:.2});if(Math.random()<.4)fx({tp:8,p:pos.clone().addScaledVector(v,-.07),c:'#5a4a44',s:.5,s1:1.7,vida:1,a:.45,add:0,vel:new V(0,.8,0)});if(Math.random()<.7)fx({tp:11,p:pos,c:'#ffb04a',s:.16,vida:.5,vel:alAzar(4),g:7});
      const c=chocaEn(pos,v,dt,.6);
      if(c||t>4.7){h.dur=0;const q=c||pos.clone();explosion(q,'#ff6a1a',6);golpeArea(q,5,50,vistos,ajena,4.2);if(!ajena)pintarSup(suelo(q),'fuego',3.6);
        [.12,.24].forEach((s,i)=>luego(s,()=>{const w=q.clone().add(alAzar(2.2+i));w.y=Math.max(w.y,.6);estallido('fuego',w,2.4);son('explosion_chica',w,.8);}));}
    };
  }else if(tipo==='rayo'){ // Tormenta: nubes negras que se iluminan por dentro y descargan
    const centro=destino.clone();centro.y+=13;let prox=.55,ji=0;h.dur=6;const TV=crearTormentaV(centro);h.fin=()=>TV.fin();
    sello('rayo',suelo(destino),ARRIBA,1.7,6,undefined,o=>{o.position.x=destino.x;o.position.z=destino.z;});son('tormenta_fondo',centro);
    h.paso=(t,dt)=>{
      const mov=guia().sub(destino).multiplyScalar(Math.min(1,dt*2));destino.add(mov);centro.add(mov);TV.paso(t,dt,h.dur);
      if((ji-=dt)<0&&t<5.2){ji=.16;fx({tp:8,p:centro.clone().add(new V((Math.random()-.5)*10,-.8,(Math.random()-.5)*9)),c:'#2b2f55',s:1.2,s1:2.8,vida:1.5,a:.8,add:0,vel:new V((Math.random()-.5)*2,-.5,(Math.random()-.5)*2)});} // jirones
      if(t<prox)return;
      prox+=.45;
      const fin=cercano(destino,16,ajena)||destino.clone().add(new V((Math.random()-.5)*10,0,(Math.random()-.5)*10));TV.cae(fin);h.cayo=true;
      fogonazo(fin,'#8fc8ff',9,16,.28);son('rayo_cae',fin);for(let k=0;k<12;k++)fx({tp:11,p:fin,c:k%3?'#8fc8ff':'#ffffff',s:.1+Math.random()*.12,vida:.3+Math.random()*.35,vel:alAzar(6+Math.random()*6),g:9});fx({tp:8,p:fin,c:'#9fb4d8',s:.5,s1:1.6,vida:.9,a:.4,add:0,vel:new V(0,1,0)});
      golpeArea(fin,3,35,vistos,ajena,1.6);if(!ajena)pintarSup(suelo(fin),'rayo',2.2);
    };
  }else if(tipo==='tierra'){ // Colmillos de roca astillada que levantan polvo y losas
    const dir=destino.clone().sub(origen).setY(0).normalize(),base=origen.clone();
    lanzador.set(base,new V(0,-1,0));const piso=rayar(lanzador.ray.origin,lanzador.ray.direction);base.y=piso?piso.point.y:0;sello('tierra',base.clone().setY(base.y+.1),ARRIBA,1.6,1);
    let n=1;h.dur=2.4;const mr=matRocaViva();mr.uniforms.uOn.value.set(base.x,0,base.z,uT.value-.04);
    h.paso=t=>{while(n<=24&&t>n*.09){
      const hacia=guia().sub(base).setY(0);if(hacia.length()>1)dir.lerp(hacia.normalize(),.35).normalize();
      base.addScaledVector(dir,1.8);
      const q=base.clone(),alto=1.6+n*.15;
      {const e=.50+n*.026,o=new THREE.Mesh(geoRacimo,mr);o.scale.set(e,alto,e);o.position.set(q.x,q.y-alto,q.z);o.quaternion.setFromEuler(new THREE.Euler(dir.z*.35+(Math.random()-.5)*.25,0,-dir.x*.35+(Math.random()-.5)*.25)).multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA,Math.atan2(-dir.x,-dir.z)+(Math.random()-.5)*.5+(n%2?Math.PI:0)));scene.add(o);picos.push({obj:o,t:0,y:q.y-alto-.3,sube:alto*2});
        if(n%2===0)luz(q.clone().setY(q.y+.8),'#ff7a1e',2.4,6);for(let k=0;k<3;k++)fx({tp:11,p:q.clone().add(new V((Math.random()-.5)*1.6,.3,(Math.random()-.5)*1.6)),c:k?'#ff9a3c':'#ffd28a',s:.10,vida:.7+Math.random()*.6,vel:new V((Math.random()-.5)*2.5,3.5+Math.random()*3.5,(Math.random()-.5)*2.5),g:4});}
      emitir('tierra',q.clone().setY(q.y+.3),5,5);if(n%2)escombro(q.clone().setY(q.y+.6),'#6a6460',new V((Math.random()-.5)*4,5+Math.random()*3,(Math.random()-.5)*4));golpeArea(q,2.6,55,vistos,ajena,2.2);if(n%3===0){son('roca',q);marcar('tierra',q,1.8);}n++;
    }};
  }else if(tipo==='mistico'){ // Siete espadas espectrales
    const frente=destino.clone().sub(origen).setY(0).normalize(),lado=new V(-frente.z,0,frente.x);
    const espadas=Array.from({length:7},(_,i)=>{
      const g=(i-3)*.56,ra=lado.clone().multiplyScalar(Math.sin(g)).addScaledVector(ARRIBA,Math.cos(g)),ini=(ajena?origen.clone().addScaledVector(ARRIBA,.35):cabeza()).addScaledVector(frente,.95).addScaledVector(ra,1.12),o=new THREE.Object3D();o.position.copy(ini);o.scale.setScalar(.01);o.quaternion.setFromUnitVectors(ARRIBA,ra);
      return {o,ini,ra,fin:null,listo:false,sale:.6+((i*3)%7)*.14,es:null,i,ve:new MuelleV(ini.clone().addScaledVector(ra,1.1).addScaledVector(frente,-.35),3.4,.5),gi:new Muelle(i%2?8.4:-8.4,2.1,.55),rot:o.quaternion.clone(),roto:0,gira:0};
    });
    const EV=crearEspadasV(),_q=new THREE.Quaternion(),_r=new THREE.Quaternion();objs.push(EV.o);h.dur=3.2;h.fin=()=>espadas.forEach(q=>q.es&&(q.es.vivo=false));son('mistico_forma',origen);
    // lo que se ve cuelga de lo que se calcula: en formación llegan girando y con peso; en vuelo, la punta va donde va el golpe
    const veEspadas=(t,dt)=>{for(const q of espadas){const vu=t>=q.sale,c=vu?1:Math.min(1,Math.max(0,(t-q.sale+.34)/.3));
      if(q.listo){q.roto+=dt/.5;EV.pon(q.i,q.ve.p,q.rot,.62,1,q.roto);continue;}
      if(!vu){q.ve.paso(q.o.position,dt);q.rot.slerp(q.o.quaternion,1-Math.exp(-13*dt));const g=q.gi.paso(0,dt);EV.pon(q.i,q.ve.p,_q.copy(q.rot).multiply(_r.setFromAxisAngle(ARRIBA,g)),q.o.scale.x,.25+.75*c*c,0);}
      else{q.ve.p.lerp(q.o.position,1-Math.exp(-26*dt));q.ve.v.set(0,0,0);q.gira+=dt*17;q.rot.slerp(q.o.quaternion,1-Math.exp(-22*dt));EV.pon(q.i,q.ve.p,_q.copy(q.rot).multiply(_r.setFromAxisAngle(ARRIBA,q.gira)),.62,1,0);}}};
    h.paso=(t,dt)=>{for(const q of espadas){
      if(q.listo)continue;
      if(t<q.sale){const k=Math.min(1,t*3.4),u=Math.min(1,Math.max(0,(t-q.sale+.32)/.26));q.o.scale.setScalar(.62*(1-(1-k)*(1-k)));q.o.position.copy(q.ini).addScaledVector(q.ra,Math.sin(t*5+q.sale*7)*.03).addScaledVector(frente,-.22*u*(2-u));q.o.quaternion.setFromUnitVectors(ARRIBA,_dm.copy(q.ra).lerp(frente,u*u*(3-2*u)).normalize());continue;}
      if(!q.es){q.es=crearEstela(q.i%2?'#ff7ad0':'#a98bff',.085,()=>q.ve.p,16,.26);son('mistico_sale',q.o.position);}
      const g=guia();q.fin=cercano(g,14,ajena)||g;
      const d=q.fin.clone().sub(q.o.position),paso=38*dt;
      q.o.quaternion.setFromUnitVectors(ARRIBA,d.clone().normalize());
      if(d.length()<=paso||t>q.sale+1.3){q.listo=true;q.ve.p.copy(q.fin).addScaledVector(d.normalize(),-.55);q.es.vivo=false;son('mistico_rompe',q.fin);fogonazo(q.fin,'#c79aff',5,8,.25);for(let k=0;k<11;k++)fx({tp:k%3?1:11,p:q.fin,c:k%2?'#ff8ad8':'#a9b4ff',s:.09+Math.random()*.1,vida:.4+Math.random()*.4,vel:alAzar(3+Math.random()*5),g:5});golpeArea(q.fin,2.5,30,vistos,ajena,1.4);0;}
      else q.o.position.addScaledVector(d.normalize(),paso);
    }veEspadas(t,dt);};
  }else if(tipo==='hielo'){ // Lanza glacial: congela el suelo a su paso y estalla en un bosque de cristal
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(30),g=new THREE.Group();
    const lanza=new THREE.Mesh(new THREE.OctahedronGeometry(.26,0),matCristal('#dffaff'));lanza.scale.set(1,1,6.2);g.add(lanza);
    for(let i=0;i<6;i++){const e=new THREE.Mesh(new THREE.OctahedronGeometry(.12),matCristal('#8fe8ff'));e.scale.z=4;g.add(e);}
    scene.add(g);objs.push(g);h.dur=4;h.pos=pos;let rastro=0;0;if(ajena)sello('hielo',origen,v,.5,.5);
    h.paso=(t,dt)=>{
      volar3(pos,v,30,3,dt,guia());g.position.copy(pos);g.scale.setScalar(Math.min(1,.12+t*3.2));g.lookAt(pos.clone().add(v));g.children.slice(1).forEach((e,i)=>e.position.set(Math.cos(i*1.047+t*9)*.42,Math.sin(i*1.047+t*9)*.42,-.5));luz(pos,'#9fe8ff',4,13);
      fx({tp:8,p:pos.clone().addScaledVector(v,-.03),c:'#dff6ff',s:.3,s1:1.1,vida:.7,a:.4,add:.2});fx({tp:2,p:pos,c:'#ffffff',s:.12,vida:.9,vel:alAzar(1.6),g:1});
      rastro-=dt;if(rastro<0&&pos.y<6){rastro=.11;const b=suelo(pos),o=new THREE.Mesh(geoPua,matCristal('#bff3ff'));o.scale.set(.32,.96,.32);o.rotation.set((Math.random()-.5)*.6,Math.random()*3,(Math.random()-.5)*.6);o.position.set(b.x,b.y-1.2,b.z);scene.add(o);picos.push({obj:o,t:0,y:b.y-2.5});if(!ajena)pintarSup(b,'hielo',1.4);}
      const c=chocaEn(pos,v,dt,.5);
      if(c||t>3.7){h.dur=0;const q=c||pos.clone(),b=suelo(q);explosion(q,'#8fe8ff',5.5);golpeArea(q,5,40,vistos,ajena,2.2);if(!ajena)pintarSup(b,'hielo',4.6);
        for(let i=0;i<18;i++){const a=i*2.4,d=.6+i*.25,k=.60-i*.015,o=new THREE.Mesh(geoPua,matCristal(i%3?'#bff3ff':'#8fd8ff'));o.scale.set(k,k*(3.6-i*.09),k);o.position.set(b.x+Math.cos(a)*d,b.y-2,b.z+Math.sin(a)*d);o.rotation.set(Math.sin(a)*.5,i,-Math.cos(a)*.5);scene.add(o);picos.push({obj:o,t:-i*.015,y:b.y-1.9});}
        if(!ajena)botsE().forEach(z=>{if(centroBot(z).distanceTo(q)<5.5)z.congelado=2.6;});else if(!ali&&cabeza().distanceTo(q)<5.5)lentoT=2.2;}
    };
  }else if(tipo==='viento'){ // Ciclón guiado: se tiñe del elemento que pisa y lo arrastra consigo
    const pos=destino.clone().lerp(origen,.6).setY(0),v=new V(),to=crearTornado(pos,'#dff8ff','#8fe0c0',9.5,3.6);let tic=0,hueco=0,pin=0;h.dur=6;h.pos=pos;h.sinEstela=true;h.fin=()=>to.quitar();sello('viento',pos.clone().setY(.15),ARRIBA,3,1);
    h.paso=(t,dt)=>{
      volar3(pos,v,11,3,dt,guia().setY(0));pos.y=0;to.g.position.copy(pos);to.paso(t,dt,Math.min(1,t*2,(6-t)*2));
      if(!ajena)for(const b of botsE())if(Math.hypot(b.obj.position.x-pos.x,b.obj.position.z-pos.z)<4.5)b.vel.y=6;
      if(ajena&&!ali&&Math.hypot(cabeza().x-pos.x,cabeza().z-pos.z)<3.2&&cabeza().y<10)vel.y=Math.max(vel.y,7);
      pin-=dt;if(pin<0){pin=.3;if(!ajena){if(to.el)pintarSup(pos,to.el,2.2,.9);else pintarSup(pos,'viento',2.5);}if(to.el)emitir(to.el,pos.clone().setY(1.5),6,7,1.5);}
      tic-=dt;hueco-=dt;
      if(tic<0){tic=.25;golpeArea(pos.clone().setY(1),4.5,to.el?48:40,vistos,ajena,0);0;}
      const alto=pos.clone().setY(3);
      if(!ajena&&hueco<0&&dentro(alto)){hueco=.4;golpeArea(alto,0,0,vistos,false,3);}
    };
  }else if(tipo==='luz'){ // Disco solar que vuelve
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(20),g=new THREE.Group();
    {const d=new THREE.Mesh(geoSello,matSol);d.scale.setScalar(1.62);d.rotation.x=-Math.PI/2;g.add(d);for(const [r,a] of [[1.12,.034],[.62,.022]]){const o=new THREE.Mesh(new THREE.TorusGeometry(r,a,6,44),matEnergia('#ffb02a'));o.rotation.x=Math.PI/2;g.add(o);}}scene.add(g);objs.push(g);
    let tic=0,vuelve=false;h.dur=5;h.pos=pos;if(ajena)sello(tipo,origen,v,.5,.6);
    h.paso=(t,dt)=>{
      if(!vuelve&&t>3.6){vuelve=true;vistos.clear();}
      const casa=ajena?de.g.position.clone():posMano(manos[mano]);
      volar3(pos,v,24,5,dt,vuelve?casa:guia());luz(pos,'#ffe08a',5,15);
      g.position.copy(pos);g.scale.setScalar(Math.min(1,Math.max(.2,pos.distanceTo(cabeza())/6.5)));g.rotation.set(.35*Math.sin(t*3),t*22,0);fx({tp:14,p:pos.clone().add(alAzar(.9)),c:'#ffe27a',s:.3,vida:.3});
      tic-=dt;
      if(tic<0){tic=.16;golpeArea(pos,2.2,45,vistos,ajena,!ajena&&dentro(pos)?2.4:0);}
      if(vuelve&&pos.distanceTo(casa)<1.2){h.dur=0;if(!ajena){pulso(manos[mano],1,120);son('disco_toma');}}
    };
  }else if(tipo==='dragon'){ // Dragón Astral. Gatillo apretado: caza y muerde. Al soltarlo: vuelve, se enrosca y te guarda
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(20),cola=[pos.clone()],cab=new THREE.Object3D(),DV=crearDragonV();h.fin=()=>DV.fin(); // cab y partes solo llevan la cuenta del camino; lo que se ve es DV
    const partes=Array.from({length:22},(_,i)=>{const o=new THREE.Object3D();o.scale.setScalar(.78*(1-i/26)*(i<3?.8+i*.07:1));return o;});let alien=.5;
    const prev=new V(),_te=new V();let an=0;const mem=new Map(),casa=()=>ajena?de.g.position.clone():cabeza();let tic=0,guarda=false,recto=false,suel=0,guiado=0,tG=0,boca=0;h.dur=6;h.pos=pos;if(ajena)sello(tipo,origen,v,.8,.6);
    // la primera mordida pega fuerte; cada enemigo puede recibir dos más, con una pausa entre ellas
    const bocado=(p,r,d1,d2,hueco,suelo)=>{
      const antes=new Set(vistos);suelo?golpeArea(p,r,d1,vistos,ajena,hueco):golpeBase(p,r,d1,vistos,ajena,hueco);let n=0;for(const x of vistos)if(!antes.has(x)){mem.set(x,{n:1,t:h.t});n++;}
      const no=new Set(vistos);for(const [x,m] of mem)if(m.n<3&&h.t-m.t>.9)no.delete(x);
      if(no.size<vistos.size){const ya=new Set(no);golpeBase(p,r,d2,no,ajena,0);for(const x of no)if(!ya.has(x)){const m=mem.get(x);if(m){m.n++;m.t=h.t;}n++;}}
      if(n){boca=1;DV.muerde();son('dragon_muerde',p);emitir('dragon',p,8,5);}
    };
    // enroscado absorbe hasta 90 de daño (lo descuenta defensa(), en el visor de quien lo recibe)
    h.traga=(d,n)=>{const a=Math.min(h.guardia,d),p=cabeza().addScaledVector(n,1.5);p.y-=.6;h.guardia-=a;boca=1;DV.muerde();son('dragon_traga',p);fx({tp:12,p,c:'#3df0c0',s:.2,s1:.9,vida:.35});if(h.guardia<=0){tG=Math.max(tG,4.4);avisar('El Dragón se agotó');enviar({t:'h',i:mano,k:'dragon_fin',o:p.toArray(),d:p.toArray()});}return a;};
    const presa=m=>{const o=casa(),l=new THREE.Line3(o,m.clone().sub(o).setLength(Math.max(30,m.distanceTo(o))).add(o)),q=new V();let r=null,md=16;for(const e of objetivos(ajena)){const d=e.distanceTo(pos);if(d<md&&l.closestPointToPoint(e,true,q).distanceTo(e)<2.4){md=d;r=e;}}return r;};
    h.agota=()=>{if(guarda)tG=Math.max(tG,4.4);};
    h.paso=(t,dt)=>{
      if(!guarda){
        if(sigue()){guiado=t;suel=0;}else suel+=dt;
        if(guiado>.5&&suel>.12&&t<5.5){guarda=true;h.dur=99;son('dragon_guarda',pos);}
      }
      if(!guarda){const m=guia();if(guiado<.5&&suel>.12&&(recto||pos.distanceTo(m)<4.5)){recto=true;pos.addScaledVector(v.setY(v.y*Math.max(0,1-dt*3)).setLength(19),dt);if(pos.y<1)pos.y=1;}else{const e=sigue()&&presa(m);volar3(pos,v,19,e?5.5:3.2,dt,e?e.clone():m);}}
      else{const c=casa(),r=Math.hypot(pos.x-c.x,pos.z-c.z),a=Math.atan2(pos.z-c.z,pos.x-c.x)+.7,m=new V(c.x+Math.cos(a)*2.7,c.y-.72+Math.sin(a*2)*.22,c.z+Math.sin(a)*2.7);if(tG<=0&&r>5){volar3(pos,v,24,6,dt,m);an=a-.7;}else{const e=_te.copy(c).sub(prev);if(tG>0&&e.lengthSq()<9){pos.add(e);for(const q of cola)q.add(e);}an+=3*dt;m.set(c.x+Math.cos(an)*2.7,Math.max(suelo(pos).y+.3,c.y-.72+Math.sin(an*2)*.22),c.z+Math.sin(an)*2.7);pos.lerp(m,1-Math.exp(-9*dt));v.set(-Math.sin(an),0,Math.cos(an)).multiplyScalar(8);}prev.copy(c);if(r<5||tG>0)tG+=dt;else if((h.vu=(h.vu||0)+dt)>3)tG=.01;if(tG>0&&!ajena&&h.guardia===undefined)h.guardia=90;}
      luz(pos,'#3df0c0',2.4,15);cola.unshift(pos.clone());if(cola.length>260)cola.pop();boca=Math.max(0,boca-dt*4);
      const on=i=>cola[Math.min(cola.length-1,Math.round(i))],d=v.clone().normalize();cab.position.copy(pos).addScaledVector(d,boca*.45);cab.lookAt(pos.clone().add(v));cab.scale.setScalar(Math.min(guarda?.8:1.15,t*4)*(1+boca*.22));
      serpentea(cola,partes,.15,1.34,i=>Math.sin(t*8-i*.5)*(guarda?.04:.10)*Math.min(1,i*.3));DV.paso(t,dt,cab,partes,boca,guarda);if((alien-=dt)<0){alien=guarda?1.7:.95;son('dragon_alienta',pos,guarda?.5:1);}
      if(Math.random()<dt*34){const p=on(8+Math.random()*60).add(alAzar(.45));if(p.distanceToSquared(cabeza())>4)fx({tp:1,p,c:Math.random()<.55?'#7ff5da':'#c98bff',s:.07+Math.random()*.09,vida:.6,vel:alAzar(.6)});} // polvo de estrellas, nunca junto a la cara
      tic-=dt;
      if(tic<0){tic=.12;if(!guarda)bocado(pos,3,40,20,!ajena&&dentro(pos)?3.6:0,true);else if(tG>0){const c=casa();c.y-=.7;bocado(c,3.6,40,20,0,false);}}
      if(!guarda&&t>h.dur-.05){h.dur=0;explosion(pos,color,7);golpeArea(pos,6,20,new Set(),ajena,5);}
      if(guarda&&tG>4.5){h.dur=0;const c=casa();c.y-=.7;son('toca_dragon',c);golpeBase(c,4.2,20,new Set(),ajena,0);if(!ajena)empujarBots(c,4,9);for(let i=0;i<partes.length;i+=3)if(partes[i].visible)emitir('dragon',partes[i].position,3,4,.4);} // se despide con un rugido que aparta
    };
  }else if(tipo==='agua'){ // Marea Viva: crece con el agua del piso, rompe contra las fachadas y, si sigues apretando, la resaca trae a los enemigos hacia ti
    const pos=suelo(origen.clone()),dir=destino.clone().sub(origen).setY(0).normalize(),g=new THREE.Mesh(geoOla,matOla);g.renderOrder=3;scene.add(g);objs.push(g);h.dur=99;h.pos=pos;h.sinEstela=true;sello('agua',pos.clone().setY(pos.y+.15),ARRIBA,2.4,.9);
    let tic=0,cau=0,fase=0,tF=0,alto=0,yoT=0;const lleT=new Map(),casa=()=>ajena?de.g.position.clone():cabeza();
    const pared=d=>{const r=(k,m)=>rayar(new V(pos.x-dir.z*k,pos.y+2.3,pos.z+dir.x*k),dir,m),w=r(0,d);return w&&(r(1.6,d+4.5)||r(-1.6,d+4.5))?w:null;}; // un poste no detiene la ola; una fachada, aunque sea de lado, sí
    const mojado=p=>{const i=celda(p.x,p.z);return i>=0&&AG[i]>.3&&HI[i]<.4;};
    const lleva=(d,fz,yo,rad,dt)=>{
      if(!ajena)for(const b of botsE())if(b.obj.position.distanceTo(pos)<rad){if(!fase){const u=(lleT.get(b)||0)+dt;lleT.set(b,u);if(u>1.15)continue;}b.congelado=Math.max(b.congelado,.15);if(!rayar(centroBot(b),d,.8))b.obj.position.addScaledVector(d,fz*dt);}
      if(ajena&&!ali&&cabeza().distanceTo(pos)<rad&&invul<=0&&(yoT+=dt)<1.15){const at=-cabeza().sub(pos).dot(d),s=vel.dot(d);vel.addScaledVector(d,s>15.5?15.5-s:Math.max(0,Math.min(14+Math.max(0,Math.min(1.5,(at+1)*2))-s,yo*dt)));} // si se queda atrás, lo recoge; nunca más de 15,5 m/s
    };
    const cercaH=()=>{const c=cabeza();return ajena&&!ali&&invul<=0&&c.y<pos.y+14?Math.hypot(c.x-pos.x,c.z-pos.z):99;};
    const romperse=(q,muro)=>{fase=1;tF=0;if(cercaH()<11){vel.x*=.3;vel.z*=.3;}const c=q.clone().setY(pos.y+1);son('marea_rompe',c,muro?1:.55);emitir('agua',c,muro?26:12,muro?12:7);
      golpeArea(c,muro?5:4.4,muro?45:25,new Set(),ajena,muro?1.8:0);if(!ajena)pintarSup(pos,'agua',5.5,1);
      if(muro){onda(c,'#8fd0ff',4.5);const l=new V(-dir.z,0,dir.x);for(let i=0;i<16;i++)fx({tp:i%3?10:8,p:c.clone().addScaledVector(l,(Math.random()-.5)*8),c:'#dff2ff',s:.5,s1:1.7,vida:.9,vel:new V((Math.random()-.5)*3,7+Math.random()*6,(Math.random()-.5)*3).addScaledVector(dir,-2),g:12,a:.6,add:.1});}};
    h.paso=(t,dt)=>{
      tF+=dt;const lado=new V(-dir.z,0,dir.x);
      if(fase===0){
        const q=guia().sub(pos).setY(0);if(q.length()>3)dir.lerp(q.normalize(),Math.min(1,3*dt)).normalize();
        if(mojado(pos.clone().addScaledVector(dir,6.4)))cau=Math.min(1,cau+dt*1.2);
        const w=pared(14*dt+1.4);if(!w)pos.addScaledVector(dir,14*dt);
        lleva(dir,12,85,4.6+cau*.6,dt);const fin=3+1.2*cau;alto=Math.min(1,tF*4,(fin-tF)*5+.35)*(1+.45*cau);
        tic-=dt;if(tic<0){tic=.2;golpeArea(pos.clone().setY(pos.y+1),4.2+cau*.6,Math.round(40+15*cau),vistos,ajena,0);if(!ajena)pintarSup(pos,'agua',4,.95);}
        if(w)romperse(w.point,true);else if(tF>fin)romperse(pos.clone(),false);
      }else if(fase===1){ // se deshace; con el gatillo apretado el agua se recoge
        alto=Math.max(.01,alto-dt*3.2);
        if(tF>.28){if(sigue()&&casa().setY(pos.y).distanceTo(pos)>5.5){fase=2;tF=0;son('marea_resaca',pos);}else if(alto<.03)h.dur=0;}
      }else{ // resaca: sin daño, pero te los trae
        const q=casa().sub(pos).setY(0),l=q.length();if(l>.1)dir.copy(q.divideScalar(l));alto=Math.min(.62,tF*3);
        if(l>4.2&&tF<4.4&&!pared(1)){if(tF>.35)pos.addScaledVector(dir,11*dt);
          const rad=tF<.9?13:7;if(!ajena)lleva(dir,12,0,rad,dt);
          else{const e=casa().sub(cabeza()).setY(0),d=e.length();if(cercaH()<rad){e.divideScalar(d||1);const va=vel.dot(e);if(d>4.5)vel.addScaledVector(e,Math.max(0,Math.min(12+Math.max(0,Math.min(6,(d-l)*2))-va,85*dt)));else if(va>0)vel.addScaledVector(e,-va*Math.min(1,dt*8));}}
        }else{fase=1;tF=-9;}
        tic-=dt;if(tic<0&&!ajena){tic=.25;pintarSup(pos,'agua',3.4,.9);}
      }
      if(fase===1&&tF<-1&&alto<.03)h.dur=0;
      g.position.copy(pos);g.rotation.y=Math.atan2(-dir.x,-dir.z);g.scale.set(1+cau*.2,Math.max(.01,alto),1);
      if(alto>.2)for(let i=0;i<2;i++){const p=pos.clone().addScaledVector(lado,(Math.random()-.5)*10).addScaledVector(dir,1.3);fx({tp:10,p:p.clone().setY(pos.y+2.3*alto),c:'#dff2ff',s:.5,s1:1.1,vida:.55,vel:dir.clone().multiplyScalar(8).setY(1.5),g:5});if(Math.random()<.6)fx({tp:8,p:p.setY(pos.y+.4),c:'#e8f4ff',s:.6,s1:1.7,vida:.7,a:.4,add:.1});}
    };
  }else if(tipo==='veneno'){ // Bruma viva: un rostro de gas que persigue
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(9);
    const ojos2=[-1,1].map(()=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),basico('#eaff8a'));o.scale.set(1.5,.6,.5);scene.add(o);objs.push(o);return o;});let tic=0,vuelta=0;h.dur=5.5;h.pos=pos;h.sinEstela=true;if(ajena)sello('veneno',origen,v,.5,.5);
    h.paso=(t,dt)=>{
      volar3(pos,v,9,3,dt,guia());const lado=new V(-v.z,0,v.x).normalize(),f=v.clone().normalize();luz(pos,'#a6e22e',2.5,10);
      if(t<5)for(let i=0;i<2;i++)fx({tp:8,p:pos.clone().add(alAzar(.85*Math.random())),c:i?'#7fa81f':'#a6d82e',s:.8,s1:1.9,vida:1.05,a:.62,add:.12,vel:alAzar(.8),vr:1});
      if(Math.random()<.3)fx({tp:4,p:pos.clone().add(alAzar(1.2)),c:'#d8ff7a',s:.09,vida:1,vel:new V(0,.8,0)});
      ojos2.forEach((o,i)=>{o.position.copy(pos).addScaledVector(f,1.2).addScaledVector(lado,i?.42:-.42).add(new V(0,.3,0));o.lookAt(o.position.clone().add(f));o.visible=o.position.distanceTo(cabeza())>1.2;o.scale.y=t%2.1<.1?.08:.6;});
      tic-=dt;if(tic<0){tic=.25;if(t>2.7&&!vuelta){vuelta=1;vistos.clear();}golpeArea(pos,3,27,vistos,ajena,0);if(!ajena)pintarSup(pos,'veneno',2.4,.8);}
    };
  }else if(tipo==='planta'){ // Raíces con espinas y hojas que brotan y encierran
    let base=null,brote=false;const lianas=Array.from({length:8},(_,i)=>{const g=molde('raiz'+i%2,()=>{const a=0,mt=[fis('#4a3a22',0,.85),fis('#3f6a2a',0,.7)],c=new THREE.CatmullRomCurve3([new V(Math.cos(a)*3.2,-.3,Math.sin(a)*3.2),new V(Math.cos(a+.5)*3.3,1.6,Math.sin(a+.5)*3.3),new V(Math.cos(a+1)*2,3.4,Math.sin(a+1)*2),new V(Math.cos(a+1.6)*.4,4.3,Math.sin(a+1.6)*.4)]);
      const g=new THREE.Group(),o=new THREE.Mesh(new THREE.TubeGeometry(c,18,.17-(i%2)*.05,7),mt[i%2]);g.add(o);for(let k=1;k<9;k++){const p=c.getPoint(k/9.5),e=new THREE.Mesh(k%2?new THREE.ConeGeometry(.055,.36,5):new THREE.OctahedronGeometry(.16),k%2?mt[0]:fis('#58b03a',0,.6,.1));if(!(k%2))e.scale.set(.9,.12,1.7);e.position.copy(p).add(new V(Math.cos(a+k),.12,Math.sin(a+k)).multiplyScalar(.2));e.rotation.set(k*1.3,k*2,k);g.add(e);}
      return zarzaViva(fundir(g));});g.rotation.y=-i*.7854;g.visible=false;scene.add(g);objs.push(g);return g;});
    const marca=sello('planta',suelo(destino).add(new V(0,.15,0)),ARRIBA,3.3,.8);
    const flor=new THREE.Mesh(geoLoto,matLoto);flor.visible=false;scene.add(flor);objs.push(flor);h.dur=4.2;
    h.paso=t=>{
      if(t<.7){base=suelo(guia());marca.o.position.copy(base).setY(base.y+.15);return;}
      if(!brote){brote=true;lianas.forEach(o=>{o.position.copy(base);o.visible=true;});flor.position.copy(base).setY(base.y+4.3);flor.visible=true;
        emitir('tierra',base.clone().setY(base.y+.3),10,7);emitir('planta',base.clone().setY(base.y+1),16,7);onda(base,'#37b24d',4);0;golpeArea(base.clone().setY(base.y+1),4,45,vistos,ajena,2);if(!ajena)pintarSup(base,'planta',4.4);
        if(!ajena)botsE().forEach(b=>{if(b.obj.position.distanceTo(base)<4.5)b.congelado=2.5;});else if(!ali&&cabeza().distanceTo(base)<4.5)lentoT=2;}
      const k=Math.max(.01,Math.min(1,(t-.7)*4,(4.2-t)*3));lianas.forEach((o,i)=>{o.scale.set(1,k,1);o.rotation.y=(1-k)*2-i*.7854;});{const a=Math.min(1,Math.max(0,(t-.95)*2.2)),b=1-Math.pow(1-a,3);flor.scale.setScalar(Math.max(.01,k*b*1.25*(1+Math.sin(t*5)*.03)));flor.rotation.y=t*.5+(1-b)*3;if(a>0&&Math.random()<.5)fx({tp:11,p:flor.position.clone().add(new V((Math.random()-.5)*1.4,.3,(Math.random()-.5)*1.4)),c:Math.random()<.5?'#ffe08a':'#8affc0',s:.07,vida:1.6,vel:new V((Math.random()-.5)*.8,-.35+Math.random()*.5,(Math.random()-.5)*.8),g:0});if(a>0)luz(flor.position,'#ff8ad0',2.2*b,8);}
    };
  }else if(tipo==='cohete'){ // Cohete: vuela recto, no se redirige
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(26),o=misil();o.position.copy(pos);scene.add(o);objs.push(o);
    h.dur=5;
    h.paso=(t,dt)=>{
      const antes=pos.clone();v.setLength(30);pos.addScaledVector(v,dt);
      o.position.copy(pos);o.quaternion.setFromUnitVectors(ARRIBA,v.clone().normalize());
      o.rotateY(t*9);const q=pos.clone().addScaledVector(v,-.0135);luz(q,'#ff9a3c',2.2,8);if(t>.05){h.hu=(h.hu||0)+dt;while(h.hu>.022){h.hu-=.022;fx({tp:8,p:q.clone().addScaledVector(v,-Math.random()*.012),c:'#8f8c8a',s:.11,s1:.62+Math.random()*.25,vida:.9+Math.random()*.5,vel:alAzar(.5).addScaledVector(v,.04),a:.36,add:0,vr:1.2});}}fx({tp:7,p:q,c:'#ff9a2a',s:.15,s1:.30,vida:.13,add:.6,vel:v.clone().multiplyScalar(.45)});fx({tp:11,p:q,c:'#ffd27a',s:.12,vida:.16,vel:v.clone().multiplyScalar(-.25).add(alAzar(2.5))});fx({tp:0,p:q,c:'#fff0c8',s:.16,vida:.05});
      lanzador.set(antes,v.clone().normalize());
      const c=rayar(lanzador.ray.origin,lanzador.ray.direction),toca=c&&c.distance<antes.distanceTo(pos)+.3;
      if(toca||cercano(pos,1.6,ajena)||t>4.8){h.dur=0;explosion(pos,'#ff6a1a',5);chispas(pos,'#ff6a1a',40,13,.3);golpeArea(pos,5,55,vistos,ajena,4);}
    };
  }else if(tipo==='bolt'){ // Hechizo del bastón: crece con la carga
    const n=extra.n,el=extra.e,pos=origen.clone(),rap=el==='rayo'?60:extra.r||26,v=destino.clone().sub(origen).setLength(rap),o=esfera(el,.13+n*.32);scene.add(o);objs.push(o);
    h.dur=3.5;h.pos=n>=.5?pos:null;const c0=COLOR[el];
    h.paso=(t,dt)=>{
      const c=chocaEn(pos,v,dt,.25+n*.4);
      if(c||t>3.3){h.dur=0;const q=c||pos.clone(),r=1.8+n*2.6;n>.6?explosion(q,c0,r+1):(onda(q,c0,r),estallido(el,q,r));emitir(el,q,5,6);if(!ajena)pintarSup(suelo(q),el,r*.9,.8);golpeArea(q,r,Math.round(15+n*30),vistos,ajena,n>.7?2.4:0);
        if(el==='hielo'){if(!ajena)botsE().forEach(z=>{if(centroBot(z).distanceTo(q)<r)z.congelado=.6+n*1.6;});else if(!ali&&cabeza().distanceTo(q)<r)lentoT=.6+n;}return;}
      pos.addScaledVector(v,dt);v.y-=2.5*dt*(el==='rayo'?0:1);o.position.copy(pos);o.rotation.x+=dt*8;o.rotation.y+=dt*6;luz(pos,c0,2+n*3,9);emitir(el,pos,n>.5?2:1,1.4,.12);
    };
  }else{ // Agujero negro: vuela, se abre donde sueltes el gatillo, atrae todo y absorbe otros elementos
    const pos=origen.clone(),v=destino.clone().sub(origen).setLength(16),nuc=crear(new THREE.SphereGeometry(.45,22,16),'#000000',pos),g=new THREE.Group();
    {const o=discoNegro('#ff9a3c','#a43cff',1.62);o.rotation.x=1.32;g.add(o);nuc.add(haloNegro('#ffb45a','#a43cff',.45));}
    scene.add(g);objs.push(g);h.dur=99;h.pos=pos;let ab=-1,tic=0;
    h.paso=(t,dt)=>{
      g.position.copy(pos);nuc.position.copy(pos);g.rotation.y+=dt*(ab<0?5:9);
      if(ab<0){
        volar3(pos,v,16,3.5,dt,guia());emitir('vacio',pos,1,2,.3);
        if(chocaEn(pos,v,dt,.5)||t>2.2||(t>.35&&!sigue())){ab=0;const b=suelo(pos);pos.y=Math.max(pos.y,b.y+1.8);son('vacio_abre',pos);0;onda(pos,'#a43cff',5);}
        return;
      }
      ab+=dt;const k=Math.min(1,ab*3)*(ab>2.9?Math.max(.05,1-(ab-2.9)*3.2):1);nuc.scale.setScalar(1+k*1.5);g.scale.setScalar(.6+k*1.7);
      luz(pos,'#ff9a3c',5,14);for(let i=0;i<3;i++){const q=alAzar(4+Math.random()*4);fx({tp:11,p:pos.clone().add(q),c:Math.random()<.5?'#ff9a3c':'#a43cff',s:.2,vel:new V(-q.z,0,q.x).multiplyScalar(.5).addScaledVector(q,-1.6),vida:.55});}
      if(!ajena)for(const b of botsE())if(true){const d=pos.clone().sub(centroBot(b)),l=d.length();if(l<13&&l>1)b.obj.position.addScaledVector(d.setY(d.y>1?d.y*.4:0).normalize(),dt*8);}
      if(ajena&&!ali&&!ali){const d=pos.clone().sub(cabeza()),l=d.length();if(l<12&&l>1.2)vel.addScaledVector(d.normalize(),22*dt);}
      for(const e of escombros){const d=pos.clone().sub(e.obj.position);if(d.length()<13){e.quieto=false;e.vel.addScaledVector(d.normalize(),34*dt).multiplyScalar(.985);}}
      tic-=dt;if(tic<0){tic=.35;if(!ajena){elemento('vacio',pos.clone(),9,h,true);if(dentro(pos)||ab<.4)golpeBase(pos,0,0,vistos,false,3.4);}}
      if(ab>3.2){h.dur=0;explosion(pos,'#a43cff',7);onda(pos,'#ff9a3c',5);golpeArea(pos,6,50,vistos,ajena,5);}
    };
  }
  if(h.pos&&!h.sinEstela){const an={fuego:.3,hielo:.2,vacio:.3,dragon:.15,luz:.35,viento:.4,veneno:.3}[tipo]||.12+(extra?extra.n*.3:.1);const e=crearEstela(tipo==='vacio'?'#a43cff':COLOR[h.el],an,()=>h.pos,28,.5),f0=h.fin;h.fin=()=>{e.vivo=false;f0?.();};}
  hechizos.push(h);return h;
}
function hechizar(dt){
  for(const h of [...hechizos]){
    if(!hechizos.includes(h))continue;R=h.de||nadie; // una ronda nueva pudo vaciar la lista
    h.t+=dt;h.paso(h.t,dt);
    if(h.el==='dragon'||h.el==='vacio'){const ojo=cabeza(),va=h.el==='vacio';h.objs.forEach((o,i)=>{const l=o.isGroup?(va?3.3:1.9):va?1.7:1.35;o.visible=o.position.distanceToSquared(ojo)>l*l;});} // nada enorme pegado a la cara
    if(h.pos&&h.el){if(h.el!=='dragon'&&Math.random()<.3)emitir(h.el,h.pos,1,1.6,.25);luz(h.pos,COLOR[h.el]||'#ffffff',2.6,11);}
    if(h.t>h.dur){h.fin?.();h.objs.forEach(soltar);const i=hechizos.indexOf(h);if(i>=0)hechizos.splice(i,1);}
  }
}

function impacto(q,p){
  const c=COLOR[q.tipo],radio={fuego:5,tierra:6,mistico:2.4,hielo:3.5,vacio:6}[q.tipo];
  if(q.tipo==='vacio'&&!q.ajena){pozo(p);return;}
  if(q.tipo==='hielo'){
    for(let i=0;i<6;i++){const obj=new THREE.Mesh(new THREE.ConeGeometry(.35,2,6),liso3('#bff3ff'));obj.position.set(p.x+Math.cos(i)*2,p.y-1.5,p.z+Math.sin(i)*2);scene.add(obj);picos.push({obj,t:0,y:p.y-1.5});}
    botsE().forEach(b=>{if(b.obj.position.distanceTo(p)<4)b.lento=3;});
  }
  q.tipo==='fuego'?explosion(p,c,radio*.8):estallido(q.tipo,p,radio*.8);
  if(q.tipo==='mistico')chispas(p,'#ff2a3d',18,13,.12);
  if(q.tipo==='fuego')for(let i=0;i<5;i++)fuegos.push({p:p.clone().add(new V((Math.random()-.5)*5,0,(Math.random()-.5)*5)),t:6});
  if(q.tipo==='tierra')for(let i=0;i<10;i++){
    const obj=new THREE.Mesh(new THREE.ConeGeometry(.6,3,6),liso3(c));
    obj.position.set(p.x+Math.cos(i*.63)*3.5,p.y-2,p.z+Math.sin(i*.63)*3.5);scene.add(obj);picos.push({obj,t:0,y:p.y-2});
  }
  son('toca_'+q.tipo,p);
  manos.forEach(m=>pulso(m,Math.max(0,1-p.distanceTo(cabeza())/30),200));
  if(q.ajena)return;
  const ahora=performance.now();
  for(const b of botsE()){
    if(centroBot(b).distanceTo(p)<radio&&(q.tipo!=='mistico'||ahora-b.mist>1500)){b.mist=ahora;herirBot(b,{fuego:50,tierra:55,mistico:30,hielo:30,vacio:45}[q.tipo]);}
  }
  romper(p,radio);enviar({t:'x',p:p.toArray(),r:radio});
  cosas.forEach(d=>{if(d.obj.position.distanceTo(p)<radio)acertar(d,d.obj.position.clone().sub(p).setLength(10));});
  for(const r of rivales())if(r.g.position.distanceTo(p)<radio)conR(r,()=>golpear({fuego:50,tierra:55,mistico:30,hielo:30,vacio:45}[q.tipo],R.g.position.clone().sub(p).setLength(11),q.tipo));
}
function efectos(dt){
  destello.intensity*=Math.exp(-6*dt);
  for(let i=ondas.length-1;i>=0;i--){
    const o=ondas[i];o.t+=dt*2.2;o.obj.scale.setScalar(.2+o.radio*Math.min(1,o.t));o.obj.material.uniforms.o.value=Math.max(0,.9*(1-o.t));
    if(o.t>=1){scene.remove(o.obj);o.obj.geometry.dispose();o.obj.material.dispose();ondas.splice(i,1);}
  }
  const ojo=cabeza();
  for(let i=picos.length-1;i>=0;i--){
    const q=picos[i];q.t+=dt;q.obj.visible=Math.hypot(q.obj.position.x-ojo.x,q.obj.position.z-ojo.z)>1.3;q.obj.position.y=q.y+Math.max(0,Math.min(1,q.t*5,(2.5-q.t)*2))*(q.sube||3);
    if(q.t>2.5){scene.remove(q.obj);picos.splice(i,1);const g=q.obj.geometry;if(g!==geoPua&&g!==geoColmillo&&g!==geoRoca&&!g.comun)g.dispose();}
  }
  for(let i=pozos.length-1;i>=0;i--){
    const z=pozos[i];z.t-=dt;z.obj.rotation.y+=dt*5;z.obj.scale.setScalar(1+Math.sin(performance.now()/120)*.08);
    if(Math.random()<.5)chispas(z.p.clone().add(new V().randomDirection().multiplyScalar(1.5)),'#a43cff',1,1,.1,0);
    for(const b of botsE())if(true){const d=z.p.clone().sub(b.obj.position);d.y=0;if(d.length()<14)b.obj.position.addScaledVector(d.normalize(),dt*6);}
    for(const e of escombros)if(!e.quieto&&e.obj.position.distanceTo(z.p)<14)e.vel.addScaledVector(z.p.clone().sub(e.obj.position).normalize(),dt*25);
    if(z.t<=0){scene.remove(z.obj);pozos.splice(i,1);explotar(z.p,6,45);}
  }
  for(let i=escombros.length-1;i>=0;i--){
    const e=escombros[i];e.vida-=dt;
    if(!e.quieto){
      e.vel.y-=9.8*dt;e.obj.position.addScaledVector(e.vel,dt);e.obj.rotation.x+=e.vel.z*dt;e.obj.rotation.z-=e.vel.x*dt;
      const n=chocar(e.obj.position,e.obj.scale.y/2);
      if(n){const v=e.vel.dot(n);if(v<0)e.vel.addScaledVector(n,-1.3*v);e.vel.multiplyScalar(.7);if(n.y>.7&&e.vel.length()<.8)e.quieto=true;}
    }
    if(e.obj.position.y<.15&&!e.quieto){e.obj.position.y=.15;if(e.vel.y<0)e.vel.y=0;e.vel.x*=.8;e.vel.z*=.8;if(e.vel.length()<.4)e.quieto=true;}
    if(e.vida<0||e.obj.position.y<-5){escombros.splice(i,1);}
  }
}
function sacar(m,i){ // desde el panel: la mano toma la casilla; si llevaba un poder, se intercambian
  const c=inv[i];if(!c)return;
  if(c.tipo==='fruta'){if(vida>=250){avisar('Ya tienes la vida completa');return;}inv[i]=null;curar(60);return;}
  const q=m.poder?{tipo:m.poder,listo:m.listo}:null;vaciarMano(m);inv[i]=q;cargarPoder(m,{tipo:c.tipo,listo:c.listo,obj:{}});marcador();
}
function inventario(m,p){if(bloqueado())return avisaBloqueo();
  if(m.poder){
    const i=inv[sel]?inv.indexOf(null):sel;
    if(i<0){ // lleno: cambia el de la mano por el elegido
      const cur=inv[sel];inv[sel]={tipo:m.poder,listo:m.listo};soltarPoder(m);
      if(cur.tipo==='fruta')curar(60);else cargarPoder(m,{tipo:cur.tipo,listo:cur.listo,obj:{}});
    }else{inv[i]={tipo:m.poder,listo:m.listo};avisar('Guardado: '+NOMBRE[m.poder]);soltarPoder(m);}
  }else{
    const f=cerca(frutas,p,.45,o=>o.obj.visible),i=inv[sel]?inv.indexOf(null):sel;
    if(f&&i>=0){f.obj.visible=false;gastado(f);inv[i]={tipo:'fruta'};avisar('Guardado: Fruta');}
    else{
      let k=sel;if(!inv[k])k=inv.findIndex(Boolean); // si la casilla está libre, saca lo primero que haya
      if(k<0){avisar('Inventario vacío');return;}
      const cur=inv[k];
      if(cur.tipo==='fruta'){if(vida>=250){avisar('Ya tienes la vida completa');son('error');return;}inv[k]=null;curar(60);}
      else if(m.arma){son('error');avisar('Suelta el arma primero');return;}
      else{inv[k]=null;cargarPoder(m,{tipo:cur.tipo,listo:cur.listo,obj:{}});}
    }
  }
  son('guarda');pulso(m,.5,50);marcador();
}

// Sandbox: enemigos con cuerpo, salto, armas y poderes
const MODB={};function piezasBot(t){if(MODB[t])return MODB[t];const hacer=()=>geoHuesos(cuerpoBot(t));return MODB[t]={ce:hacer(),le:ligero(.45,hacer)};} // un cuerpo articulado, una sola malla
const pozos=[];
const bots=[[30,30,'pistola'],[-30,30,'espada'],[0,60.1,'fuego'],[30,-30,'espada'],[-30,-30,'pistola'],[0,-60,'fuego']].map(([x,z,a])=>[x,z>60?z-6:z,a]).map(([x,z,tipo])=>{
  const obj=new THREE.Group();
  const MB=piezasBot(tipo),golpeV={value:0},huesos=nuevosHuesos(),mallas=[new THREE.Mesh(MB.ce,matHuesos(golpeV,huesos))];mallas[0].userData.g=[MB.ce,MB.le];obj.add(mallas[0]);
  const burbujaB=new THREE.Mesh(new THREE.SphereGeometry(1.15,28,20),matEscudo('#c08bff'));burbujaB.position.y=1;burbujaB.scale.set(.85,1.05,.85);burbujaB.visible=false;obj.add(burbujaB);
  const brazoD=new THREE.Group();brazoD.matrixAutoUpdate=false;obj.add(brazoD); // el antebrazo derecho lleva el arma
  const arma2=tipo==='fuego'?esfera('fuego',.12):modelo(tipo==='espada'?'espada':'pistola');
  if(tipo!=='fuego')arma2.rotation.x=tipo==='espada'?2.45:-Math.PI/2; // la hoja sigue la línea del antebrazo, un poco levantada
  arma2.position.set(0,-.5+BRAZO,0);brazoD.add(arma2);
  const tela=crearTela(100),barra=tela.s;scene.add(obj);
  return {obj,mallas,huesos,barra,tela,armaV:arma2,golpeV,burbuja:burbujaB,escudo:0,congelado:0,brazoD,arma:tipo,casa:new V(x,0,z),vel:new V(),vida:100,espera:1,mist:0,t:0,lento:0,tiro:1,golpe:0,swing:0,salto:0,suelo:false};
});
const centroBot=b=>b.obj.position.clone().setY(b.obj.position.y+.9);
function tocaEnemigo(linea,limite){
  return botsE().find(b=>[.5,1.2].some(y=>{
    const c=b.obj.position.clone();c.y+=y;
    const q=linea.closestPointToPoint(c,true,new V());
    return q.distanceTo(c)<.45&&q.distanceTo(linea.start)<=limite;
  }));
}
function pozo(p){
  const obj=new THREE.Group();obj.position.copy(p);obj.position.y+=1.2;
  obj.add(new THREE.Mesh(new THREE.SphereGeometry(.7,20,14),new THREE.MeshBasicMaterial({color:0x000000})));
  {const o=discoNegro('#ffb04a','#a43cff',2.3);o.rotation.x=1.3;obj.add(o,haloNegro('#ffd23d','#a43cff',.7));}
  scene.add(obj);pozos.push({p:p.clone(),t:3.5,obj});son('vacio_abre',p);
}
function explotar(p,radio,dano){
  onda(p,'#a43cff',radio);chispas(p,'#a43cff',50,16,.35);chispas(p,'#ffd23d',20,12,.2);son('explosion',p);
  romper(p,radio);enviar({t:'x',p:p.toArray(),r:radio});
  cosas.forEach(d=>{if(d.obj.position.distanceTo(p)<radio)acertar(d,d.obj.position.clone().sub(p).setLength(12));});
  botsE().forEach(b=>{if(centroBot(b).distanceTo(p)<radio)herirBot(b,dano);});
  for(const r of rivales())if(r.g.position.distanceTo(p)<radio)conR(r,()=>golpear(dano,R.g.position.clone().sub(p).setLength(12),'vacio'));
  manos.forEach(m=>pulso(m,.8,200));
}
