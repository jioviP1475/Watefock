// ¿Cuánto tarda cada pareja del grupo 1 en quitar 250, acertando todo? Gestos reales; el rival está contra una pared
const {abrir}=require(process.cwd()+'/emu');(async()=>{const {nav,pags:[p],errores}=await abrir(1);await p.click('#sandbox');await p.click('#entrar');await p.waitForTimeout(1200);
if(process.env.VER)setInterval(()=>p.evaluate(()=>[relojJuego.toFixed(1),hechizos.map(h=>[h.t.toFixed(1),h.dur]),manos.map(m=>m.habOn&&[m.habOn.p,m.habOn.f]),JSON.stringify(recarga)]).then(r=>console.log(JSON.stringify(r)),()=>{}),2500);
console.log(JSON.stringify(await p.evaluate(async()=>{mundo.auto=false;if(panel.g.visible)cerrarPanel();ronda();await cuadros(12);await ir(0,34,0);entorno.forEach(e=>e.usado=true);cosas.length=0;const R={},hb0=herirBot;encenderLatidos(true);LAT.inf=true;
 for(const [n,i,d,L] of [['aire+fuego','aire','fuego',['viento','ascua','hilo']],['fuego+fuego','fuego','fuego',['ascua','picada']]]){
  ponerNucleo(MI(),{base:i,pulsos:6,bebe:0});ponerNucleo(MD(),{base:d,pulsos:6,bebe:0});for(const k in recarga)recarga[k]=0;const pared=n==='aire+fuego'?caja(0,1.5,28.6,4,3,.4,'#888888'):null;if(pared)pared.fijo=true;
  botsOn=true;modoBots.quietos=modoBots.manso=true;bots.forEach(b=>{b.obj.visible=false;b.t=1e9});const b=bots[0];b.obj.visible=true;b.vida=1e6;b.escudo=0;b.reEsc=1e9;let mal=250,fin=null;const reg=[];let t0=relojJuego;
  window.herirBot=(q,x,...r)=>{mal-=x;reg.push([+(relojJuego-t0).toFixed(1),x]);b.vida=1e6;hb0(q,x,...r);if(mal<=0&&fin===null)fin=relojJuego-t0;};
  const fija=()=>{b.obj.position.set(0,0,29.8);b.vel.set(0,0,0);b.congelado=9;},C=async n=>{for(let k=0;k<n;k++){fija();await cuadros(1);}},T=async s=>{const t=relojJuego;while(relojJuego-t<s)await C(1);};
  const G=async(c,a,b,s)=>{const t=relojJuego;for(;;){const k=Math.min(1,(relojJuego-t)/s);c.position.set(camera.position.x+a[0]+(b[0]-a[0])*k,camera.position.y+a[1]+(b[1]-a[1])*k,camera.position.z+a[2]+(b[2]-a[2])*k);await C(1);if(k>=1)break;}},hay=()=>hechizos.some(h=>h.dur===2.5);
  await C(6);t0=relojJuego;
  while(fin===null&&relojJuego-t0<30){const k=L.slice().reverse().find(k=>!(recarga['l_'+k]>0));if(!k){await C(1);continue;}const y=rig.position.y;
   if(k==='viento'){rig.position.z=31.8;vel.set(0,0,0);I.position.set(camera.position.x-.1,camera.position.y-.3,camera.position.z-.1);await C(3);await bt(I,'x-button',1,1);await G(I,[-.1,-.3,-.1],[-.05,-.3,-.55],.13);await C(2);await bt(I,'x-button',0,1);rig.position.set(0,y,34);vel.set(0,0,0);}
   else if(k==='ascua'){await G(D,[.2,-.1,-.1],[.2,.02,.1],.15);await bt(D,'a-button',1,1);await G(D,[.2,.02,.1],[.15,-.1,-.5],.17);await C(2);await bt(D,'a-button',0,1);}
   else if(k==='hilo'){await bt(D,'a-button',1,1);await T(.47);await G(D,[.2,-.2,-.3],[.14,-.2,-.62],.15);for(let j=0;j<60&&!hay();j++)await C(1);for(let j=0;j<300&&hay();j++){fija();await mira(D,centroBot(b));}await bt(D,'a-button',0,1);}
   else{await bt(D,'a-button',1,1);await T(.47);await G(D,[.2,-.2,-.3],[.2,.25,-.2],.25);await C(4);const pm=puntoMirada;window.puntoMirada=()=>new V(0,0,29.8);await G(D,[.2,.25,-.2],[.15,-.25,-.4],.15);await C(2);await bt(D,'a-button',0,1);window.puntoMirada=pm;}}
  R[n]={segundos:fin&&+fin.toFixed(1),reg};window.herirBot=hb0;hechizos.forEach(h=>h.dur=0);await C(4);if(pared){pared.fijo=false;quitarCaja(pared);}}
 return R;}).catch(e=>e.message.slice(0,500))));console.log('ERR',errores.length,errores[0]||'');await nav.close();process.exit(0);})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
