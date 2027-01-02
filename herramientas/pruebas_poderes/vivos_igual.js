// Golpes de Dragón, Siete Espadas y Tormenta: a quién, cuánto y cuándo. Reloj fijo y azar fijo, para comparar dos versiones.
// HTML=a.html node vivos_igual.js > a.txt ; HTML=b.html node vivos_igual.js > b.txt ; diff a.txt b.txt
const {abrir}=require(process.cwd()+'/emu');
(async()=>{const {nav,pags:[p],errores}=await abrir(1);await p.click('#sandbox');await p.click('#entrar');await p.waitForTimeout(1500);
await p.evaluate(async()=>{mundo.auto=false;if(panel.g.visible)cerrarPanel();await cuadros(5);await ir(0,34,0);window.reg=[];window.quieto=true;
 const hb=herirBot;window.herirBot=(b,d,...r)=>{reg.push(['bot'+bots.indexOf(b),d,+hT.toFixed(2)]);b.vida=1e6;};window.romper=(q,r)=>reg.push(['rompe',+r.toFixed(2),+hT.toFixed(2)]);
 window.pintarSup=()=>{};window.elemento=()=>{};window.hT=0;});
const C=[['dragon',0,[0,1.4,14]],['dragon',1,[0,1.4,14]],['dragon',2,[0,1.4,14]],['mistico',0,[0,1,16]],['mistico',1,[4,1,20]],['rayo',0,[0,0,14]],['rayo',1,[0,0,14]]];
for(const [k,modo,d] of C){const r=await p.evaluate(async([k,modo,d])=>{
  hechizos.forEach(h=>h.dur=0);hechizar(.02);botsOn=true;reg.length=0;hT=0;cosas.length=0;const P=[[0,22],[1.6,16],[-2,13],[4,21],[7,14]];
  bots.forEach((b,i)=>{b.obj.visible=!!P[i];if(P[i])b.obj.position.set(P[i][0],0,P[i][1]);b.vida=1e6;b.eq=9;});
  const c0=cabeza().clone();let s=7;const mr=Math.random;
  // el azar de las decisiones sale de una lista propia; el del dibujo usa otra: así un efecto nuevo no cambia el resultado
  const ce=window.cercano0||(window.cercano0=cercano);window.cercano=(p,m,a)=>ce(p,m,a);
  Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  const m=MD(),o=c0.clone().add(new V(.3,-.2,-.5)),D=new V(...d);m.guiando=null;const pos=bots.map(b=>b.obj.position.clone());
  // modo 0: suelta; 1: mantiene; 2: mantiene 1,5 s y suelta
  lanzarHechizo(k,o,D,false,manos.indexOf(m));const h=hechizos[hechizos.length-1];let n=0;
  while(hechizos.includes(h)&&n<900){const t=n/60;if(modo===1||modo===2&&t<1.5){m.guiando=h;m.apunte=new V(3*Math.sin(t*1.3),1.2,15+3*Math.cos(t));}else m.guiando=null;hT=t;bots.forEach((b,i)=>b.obj.position.copy(pos[i]));h.t+=1/60;R=nadie;h.paso(h.t,1/60);if(h.t>h.dur){h.fin?.();h.objs.forEach(soltar);hechizos.splice(hechizos.indexOf(h),1);}n++;}
  Math.random=mr;m.guiando=null;return {dur:n,reg:reg.map(x=>x.join(':'))};},[k,modo,d]).catch(e=>({EXC:e.message.slice(0,300)}));
 if(r.EXC)console.log(k,modo,r.EXC);else{const q=k==='rayo'?r.reg.filter(x=>x.startsWith('bot')):r.reg;console.log(k,modo,'dura',r.dur,q.join(' '));}}
console.log('ERR',errores.length,errores[0]||'');await nav.close();process.exit(0);})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
