// ===================================================================
//  SONIDO · cada efecto se sintetiza una vez por capas, con variantes, y pasa por una mezcla
//  con categorías, posición 3D, eco de ciudad, compresor y limitador
// ===================================================================
const CATS={armas:['Armas',.92],poderes:['Poderes',.88],impactos:['Impactos',.90],explosiones:['Explosiones',1],destruccion:['Destrucción',.80],movimiento:['Pasos y movimiento',.62],interfaz:['Menús y avisos',.54],ambiente:['Ambiente',.46],musica:['Música',.58]};
conf.mez=Object.assign(Object.fromEntries(Object.keys(CATS).map(k=>[k,1])),conf.mez||{});
let audio=null,mezcla=null;const bufs={},HZ=24000;
function construirMezcla(ctx,dest){
  const G=(v,a)=>{const g=ctx.createGain();g.gain.value=v;if(a)g.connect(a);return g;},F=(t,f,g,q,a)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.gain.value=g||0;if(q)b.Q.value=q;b.connect(a);return b;};
  const salida=G(1,dest),tope=ctx.createWaveShaper(),c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1,a=Math.abs(x);c[i]=Math.sign(x)*(a<.6?a:.6+.32*Math.tanh((a-.6)/.32));}tope.curve=c;tope.connect(salida); // nunca pasa de 0,86
  const lim=ctx.createDynamicsCompressor();Object.entries({threshold:-8,knee:4,ratio:14,attack:.002,release:.09}).forEach(([k,v])=>lim[k].value=v);const baja=G(.76,tope);lim.connect(baja);
  const suave=F('highshelf',5600,-1.5,0,lim),cuerpo=F('lowshelf',95,2.5,0,suave),medio=F('peaking',3100,-1.8,.8,cuerpo); // quita filo en la zona que cansa el oído
  const com=ctx.createDynamicsCompressor();Object.entries({threshold:-19,knee:12,ratio:2.4,attack:.016,release:.16}).forEach(([k,v])=>com[k].value=v);com.connect(medio);
  const ent=G(.72,com),eco=ctx.createConvolver(),n=Math.floor(ctx.sampleRate*1.5),ir=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let k=0;k<2;k++){const d=ir.getChannelData(k);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=((Math.random()*2-1)-y)*(.5-.42*t);d[i]=y*Math.pow(1-t,3.2)*(i<ctx.sampleRate*.012?i/(ctx.sampleRate*.012):1);}for(const [s,g] of [[.031,.5],[.057,.35],[.093,.24]])d[Math.floor(ctx.sampleRate*(s+k*.004))]+=g;}
  eco.buffer=ir;eco.connect(G(.34,ent));
  const bus={},baja2={};for(const [k,[,v]] of Object.entries(CATS)){const d=G(1,ent),dr={armas:1.7,explosiones:1.6,impactos:1.5,poderes:1.25,destruccion:1.3}[k];let en=d;if(dr){en=ctx.createWaveShaper();const q=new Float32Array(1025);for(let i=0;i<1025;i++)q[i]=Math.tanh((i/512-1)*dr)/Math.tanh(dr);en.curve=q;en.connect(d);}const g=G(v*conf.mez[k],en);bus[k]=g;baja2[k]=d;const s={armas:.22,poderes:.28,impactos:.14,explosiones:.42,destruccion:.3}[k];if(s)g.connect(G(s,eco));}
  return {ctx,bus,duck:baja2,salida,lim,com};
}
// ---- Piezas para construir sonidos ----
function taller(ctx,out,r){
  const N=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=r()*2-1;
  const env=(t0,a,v,du,p)=>{const g=ctx.createGain();g.gain.setValueAtTime(0,0);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+a);if(p)g.gain.setValueAtTime(v,t0+a+p);g.gain.exponentialRampToValueAtTime(Math.max(1e-4,v*.001),t0+a+(p||0)+du);g.gain.linearRampToValueAtTime(0,t0+a+(p||0)+du+.01);return g;};
  const T={r,ctx,
    // soplo: ruido filtrado que barre de f0 a f1
    s(t0,du,v,f0,f1=f0,{q=.7,a=.003,tipo='lowpass',p=0}={}){const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=env(t0,a,v,du,p);o.buffer=N;o.loop=true;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+a+p+du);o.connect(f).connect(g).connect(out);o.start(t0,r()*1.5);o.stop(t0+a+p+du+.02);},
    // tono con barrido y modulación de frecuencia opcional
    n(t0,du,v,f0,f1=f0,{onda='sine',a=.004,mf=0,mi=0,p=0,vib=0,vf=6,lp=0}={}){const o=ctx.createOscillator(),g=env(t0,a,v,du,p),fin=t0+a+p+du+.02;o.type=onda;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(16,f1),t0+a+p+du);
      if(mf){const m=ctx.createOscillator(),k=ctx.createGain();m.frequency.value=f0*mf;k.gain.setValueAtTime(f0*mi,t0);k.gain.exponentialRampToValueAtTime(f0*mi*.02+.01,t0+du);m.connect(k).connect(o.frequency);m.start(t0);m.stop(fin);}
      if(vib){const m=ctx.createOscillator(),k=ctx.createGain();m.frequency.value=vf;k.gain.value=f0*vib;m.connect(k).connect(o.frequency);m.start(t0);m.stop(fin);}
      if(lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f).connect(g);}else o.connect(g);g.connect(out);o.start(t0);o.stop(fin);},
    // bombo: caída muy rápida de tono y cola grave
    k(t0,v,f=52,du=.32,al=5){const o=ctx.createOscillator(),g=env(t0,.0015,v,du);o.frequency.setValueAtTime(f*al,t0);o.frequency.exponentialRampToValueAtTime(f*1.25,t0+.035);o.frequency.exponentialRampToValueAtTime(f*.62,t0+du);o.connect(g).connect(out);o.start(t0);o.stop(t0+du+.03);},
    // sierras desafinadas: el color electrónico
    z(t0,du,v,f0,f1=f0,{n=3,de=.012,lp=2400,lp1=lp,a=.004,p=0}={}){for(let i=0;i<n;i++){const o=ctx.createOscillator(),q=ctx.createBiquadFilter(),g=env(t0,a,v/Math.sqrt(n),du,p),k=1+(i-(n-1)/2)*de,fin=t0+a+p+du;o.type='sawtooth';o.frequency.setValueAtTime(f0*k,t0);o.frequency.exponentialRampToValueAtTime(Math.max(16,f1*k),fin);q.type='lowpass';q.Q.value=2;q.frequency.setValueAtTime(lp,t0);q.frequency.exponentialRampToValueAtTime(lp1,fin);o.connect(q).connect(g).connect(out);o.start(t0);o.stop(fin+.02);}},
    // cuerpo resonante: madera, metal, cristal, piedra
    m(t0,v,f,ra,du,ba=1){ra.forEach((k,i)=>T.n(t0,du*(1/(1+i*.45)),v/(1+i*.7),f*k*(1+(r()-.5)*.02),f*k*ba,{a:.0015}));},
    // granos: crujidos, cascotes, chispas
    g(n,t0,du,fn){for(let i=0;i<n;i++)fn(t0+Math.pow(r(),1.6)*du,i,r());}
  };return T;
}
const METAL=[1,2.76,5.4,8.9],CRISTAL=[1,2.32,4.25,6.63],MADERA=[1,2.57,4.9],PIEDRA=[1,1.71,2.63];
// nombre:[categoría, duración, volumen, alcance en metros, receta, variantes]
const SON={
  // --- armas: golpe seco, cuerpo y cola en la calle ---
  pistola:['armas',.62,.70,10,T=>{T.s(0,.022,1,7500,2600);T.k(0,1,72,.13,4.5);T.s(.002,.07,.75,3200,700);T.s(.02,.26,.34,1300,240);T.s(.06,.48,.13,700,170);T.m(.014,.05,1700,METAL,.045);},5],
  escopeta:['armas',1.05,.86,13,T=>{T.s(0,.035,1,6500,1800);T.k(0,1,50,.26,5);T.s(.003,.14,.9,2400,360);T.s(.03,.45,.42,900,140);T.s(.12,.8,.16,420,100);T.s(.36,.03,.25,2600,1200);T.m(.36,.12,640,METAL,.06);T.s(.48,.03,.25,2200,900);T.m(.48,.14,480,METAL,.07);},4],
  metralleta:['armas',.28,.52,9,T=>{T.s(0,.018,.95,6500,2400);T.k(0,.9,80,.075,4);T.s(.002,.05,.6,2800,700);T.s(.012,.17,.26,1100,240);T.m(.008,.04,1900+T.r()*300,METAL,.03);},6],
  cohete:['armas',1.15,.78,13,T=>{T.k(0,1,58,.24,4);T.s(0,.06,.8,4200,900);T.s(.03,.98,.6,480,2300,{tipo:'bandpass',q:.8,a:.05});T.s(.05,.9,.32,260,110);T.z(.02,.5,.12,110,220,{lp:900,lp1:2600,a:.06});},3],
  espada_aire:['armas',.3,.34,4,T=>{T.s(0,.2,.7,700,2100,{tipo:'bandpass',q:1.6,a:.07});T.s(.05,.16,.25,2600,1100,{tipo:'bandpass',q:2,a:.05});},4],
  seco:['armas',.14,.5,3,T=>{T.s(0,.012,.7,4200,1800);T.m(0,.06,900,METAL,.02);},2],
  carga_saca:['armas',.32,.5,5,T=>{T.s(0,.03,.5,2600,900);T.m(0,.2,520,METAL,.05);T.s(.07,.12,.28,1500,500);},2],
  carga_mete:['armas',.34,.62,6,T=>{T.s(0,.05,.35,1200,600);T.s(.06,.02,.9,4200,1400);T.k(.06,.55,110,.05,2.5);T.m(.06,.22,610,METAL,.06);},3],
  corredera:['armas',.36,.6,6,T=>{T.s(0,.05,.5,1800,3200,{tipo:'bandpass',q:1.2});T.m(.03,.16,820,METAL,.04);T.s(.10,.02,.9,5200,1700);T.m(.10,.2,560,METAL,.07);T.k(.10,.4,120,.05,2.5);},3],
  corredera_a:['armas',.22,.5,5,T=>{T.s(0,.06,.5,1500,3000,{tipo:'bandpass',q:1.2});T.m(.03,.16,760,METAL,.04);},2],
  cartucho:['armas',.24,.5,5,T=>{T.s(0,.035,.4,1500,700);T.n(.02,.05,.4,210,120);T.m(.03,.14,430,MADERA,.05);T.s(.05,.015,.4,3800,1500);},4],
  bomba:['armas',.42,.62,6,T=>{T.s(0,.05,.5,1500,900);T.m(.02,.14,420,METAL,.06);T.s(.15,.04,.7,2600,1000);T.m(.16,.18,520,METAL,.06);T.k(.15,.5,100,.06,2.5);},3],
  municion:['armas',.5,.6,6,T=>{T.s(0,.03,.5,2600,900);T.g(6,.02,.22,(t,i,k)=>T.m(t,.10,1400+900*k,METAL,.05));T.n(.05,.2,.22,420,630,{a:.02});},2],
  martillo:['impactos',1.1,.92,13,T=>{T.k(0,1,42,.5,6);T.s(0,.03,.8,4500,900);T.s(.002,.16,.7,1300,220);T.m(0,.2,150,PIEDRA,.2);T.g(12,.05,.6,(t,i,k)=>T.s(t,.03+.05*k,.17,600+1000*k,250));},4],
  baston:['poderes',.6,.6,8,T=>{T.k(0,.8,66,.15,4);T.z(0,.32,.26,294,880,{lp:1400,lp1:5200,a:.008});T.s(0,.3,.3,900,4200,{tipo:'bandpass',q:1.2,a:.02});},4],
  disco_lanza:['armas',.6,.5,7,T=>{T.s(0,.3,.5,500,2200,{tipo:'bandpass',q:1.8,a:.04});T.n(0,.5,.3,330,520,{mf:1.01,mi:.5,a:.03,vib:.02,vf:22});T.n(0,.12,.4,140,70);},2],
  disco_rebota:['impactos',.5,.46,9,T=>{T.m(0,.5,620,[1,1.5,2.01,3.02],.4);T.s(0,.03,.35,2600,900);T.n(0,.07,.4,190,90);},3],
  disco_gira:['armas',.7,.24,6,T=>{T.n(0,.6,.4,300,440,{vib:.05,vf:26,a:.1});},1],
  disco_vuelve:['armas',.3,.46,5,T=>{T.n(0,.09,.6,160,80);T.m(0,.3,440,[1,2,3.01],.22);T.s(0,.05,.3,1600,500);},2],
  disco_toma:['armas',.4,.4,5,T=>{T.m(0,.25,390,[1,1.5,2],.2);T.m(.08,.25,585,[1,1.5,2],.28);},1],
  // --- impactos ---
  bala_muro:['impactos',.3,.42,6,T=>{T.s(0,.016,.9,5200,1500);T.k(0,.5,95,.06,3);T.m(0,.22,380+T.r()*190,PIEDRA,.05);T.g(6,.015,.2,(t,i,k)=>T.s(t,.014,.18,1500+k*1900,800));},6],
  golpe:['impactos',.34,.62,9,T=>{T.k(0,1,62,.16,4.5);T.s(0,.02,.75,4200,1100);T.s(.003,.07,.5,1300,300);T.m(.003,.12,520,MADERA,.045);},6],
  corte:['impactos',.42,.6,8,T=>{T.s(0,.10,.7,4200,900,{tipo:'bandpass',q:.9});T.k(.004,.8,66,.13,4);T.s(.03,.2,.26,1000,260);T.m(0,.13,980,METAL,.12);},4],
  metal:['impactos',.8,.5,10,T=>{T.k(0,.5,95,.08,3.5);T.m(0,.5,540+T.r()*90,METAL,.55);T.s(0,.02,.6,5000,1500);},4],
  escudo:['impactos',.5,.46,7,T=>{T.n(0,.3,.5,230,150,{mf:1.41,mi:1.1});T.s(0,.06,.35,1500,400);T.m(.01,.18,470,[1,1.5,2.24],.28);},4],
  escudo_roto:['impactos',.9,.6,10,T=>{T.n(0,.4,.7,260,55);T.g(16,0,.45,(t,i,k)=>T.m(t,.13,700+k*900,CRISTAL,.12));T.s(0,.3,.35,1600,300);},2],
  reflejo:['impactos',.7,.54,8,T=>{T.m(0,.5,520,[1,1.5,2,3],.5);T.m(.05,.35,780,[1,1.5,2],.45);T.n(0,.1,.5,170,80);},2],
  dano:['impactos',.4,.66,0,T=>{T.n(0,.24,1,115,46);T.s(0,.12,.42,620,180);T.n(0,.16,.25,210,95,{onda:'triangle'});},3],
  eliminado:['impactos',1.1,.72,12,T=>{T.k(0,1,48,.42,6);T.s(0,.05,.7,5200,900);T.z(0,.6,.30,392,62,{lp:3200,lp1:300});T.g(10,.04,.45,(t,i,k)=>T.m(t,.12,523+k*620,CRISTAL,.14));},3],
  // --- explosiones: transitorio, golpe grave y cola que rueda ---
  explosion:['explosiones',2.4,1,20,T=>{T.s(0,.028,1,7000,1800);T.k(0,1,34,.95,8);T.k(.018,.55,58,.4,4);T.s(.002,.18,.95,2600,380);T.s(.02,.7,.72,900,110);T.s(.14,1.9,.38,340,55,{a:.08});T.g(20,.10,1.3,(t,i,k)=>T.s(t,.03+.08*k,.18*(1-t*.5),400+1300*k,150));},5],
  explosion_chica:['explosiones',1.2,.76,13,T=>{T.s(0,.022,1,6500,1800);T.k(0,1,48,.42,6);T.s(.002,.12,.8,2400,420);T.s(.015,.4,.5,900,140);T.s(.08,.85,.22,400,80,{a:.04});T.g(9,.05,.5,(t,i,k)=>T.s(t,.03,.15,700+1300*k,260));},5],
  onda:['explosiones',1.1,.72,14,T=>{T.k(0,1,44,.6,5);T.s(0,.65,.6,260,2400,{tipo:'bandpass',q:.8,a:.03});T.z(0,.5,.18,90,270,{lp:500,lp1:2600,a:.02});},3],
  // --- destrucción ---
  derrumbe:['destruccion',1.3,.7,13,T=>{T.n(0,.28,.7,85,36);T.s(0,.16,.6,900,220);T.g(20,.02,.95,(t,i,k)=>{T.m(t,.24*(1-t*.55),130+k*330,PIEDRA,.05+.06*k);T.s(t,.03+.05*k,.17,600+k*900,250);});T.s(.05,1,.2,420,120,{a:.1});},4],
  bloque:['destruccion',1.5,.86,16,T=>{T.n(0,.5,1,68,26);T.s(0,.2,.65,620,130);T.g(24,.03,1.1,(t,i,k)=>{T.m(t,.24*(1-t*.5),100+k*260,PIEDRA,.07);T.s(t,.05,.14,480+k*600,200);});T.s(.05,1.3,.28,300,80,{a:.1});},3],
  derrumbe_grande:['destruccion',3.4,1,26,T=>{T.n(0,1.8,.7,48,28,{a:.3});T.s(0,2.6,.6,260,90,{a:.35});T.g(54,.1,2.8,(t,i,k)=>{T.m(t,.24,80+k*260,PIEDRA,.1);T.s(t,.06,.15,450+k*700,180);});T.n(1.1,.7,.8,62,25);},2],
  roca:['destruccion',.55,.56,8,T=>{T.n(0,.16,.8,110,48);T.m(0,.35,170+T.r()*60,PIEDRA,.12);T.s(0,.07,.4,800,250);T.g(6,.05,.35,(t,i,k)=>T.s(t,.03,.16,700+k*700,300));},4],
  // --- movimiento ---
  palma_piedra:['movimiento',.16,.42,3,T=>{T.n(0,.06,.6,150,75);T.s(0,.045,.6,950,320);T.s(.01,.09,.14,1700,700,{tipo:'bandpass'});},6],
  palma_suave:['movimiento',.18,.4,3,T=>{T.n(0,.07,.5,110,60);T.s(0,.11,.6,700,240,{a:.008});T.g(5,.01,.1,(t,i,k)=>T.s(t,.02,.14,1300+k*900,800,{tipo:'bandpass'}));},5],
  palma_hielo:['movimiento',.18,.36,3,T=>{T.s(0,.08,.5,1700,700,{tipo:'bandpass',q:1});T.g(7,0,.1,(t,i,k)=>T.m(t,.09,1100+k*700,CRISTAL,.03));T.n(0,.05,.4,140,80);},5],
  palma_metal:['movimiento',.24,.34,3,T=>{T.m(0,.3,230+T.r()*50,METAL,.12);T.n(0,.05,.5,140,80);T.s(0,.03,.3,1200,500);},4],
  aterriza:['movimiento',.45,.6,5,T=>{T.n(0,.2,.9,92,40);T.s(0,.14,.5,560,160);T.s(.04,.25,.14,1200,500,{tipo:'bandpass'});},3],
  red_lanza:['movimiento',.34,.56,6,T=>{T.s(0,.028,.9,6200,2600);T.k(0,.45,105,.06,3);T.s(.01,.22,.42,1900,5200,{tipo:'bandpass',q:1.2});T.n(0,.09,.3,420,160);},6],
  red_pega:['movimiento',.26,.42,6,T=>{T.k(0,.6,100,.07,3);T.s(0,.03,.6,3200,900);T.n(.01,.14,.4,240,380,{vib:.06,vf:32});},5],
  red_suelta:['movimiento',.3,.32,4,T=>{T.s(0,.2,.5,1500,500,{tipo:'bandpass',q:1.2,a:.02});T.n(0,.1,.3,330,190);},4],
  tiron:['movimiento',.4,.5,5,T=>{T.n(0,.16,.6,130,250,{vib:.04,vf:24});T.s(0,.3,.5,420,1500,{tipo:'bandpass',q:1,a:.06});},3],
  impulso:['movimiento',.9,.7,9,T=>{T.k(0,1,50,.32,5);T.s(0,.65,.6,400,3400,{tipo:'bandpass',q:.8,a:.05});T.z(0,.45,.2,131,392,{lp:900,lp1:4200,a:.01});},3],
  cometa:['movimiento',.8,.72,9,T=>{T.k(0,.9,54,.26,5);T.s(0,.6,.8,360,3000,{tipo:'bandpass',q:.7,a:.03});T.z(0,.45,.2,110,330,{lp:700,lp1:3600,a:.01});},3],
  destello:['movimiento',.7,.62,10,T=>{T.s(0,.12,.4,600,5200,{tipo:'bandpass',q:1,a:.10});T.k(.12,.9,60,.2,5);T.z(.12,.35,.24,880,220,{lp:5200,lp1:700});T.m(.12,.18,660,[1,1.5,2],.35);},3],
  // --- interfaz: maderas y campanas suaves ---
  toque:['interfaz',.1,.32,0,T=>{T.m(0,.5,560,MADERA,.045);},3],
  elige:['interfaz',.26,.42,0,T=>{T.m(0,.4,523,[1,2,3],.12);T.m(.06,.4,784,[1,2],.18);},2],
  abre:['interfaz',.36,.38,0,T=>{T.s(0,.2,.18,500,1500,{tipo:'bandpass',a:.05});T.m(.02,.3,392,[1,2],.2);T.m(.08,.3,587,[1,2],.24);},1],
  cierra:['interfaz',.28,.34,0,T=>{T.m(0,.3,587,[1,2],.12);T.m(.06,.3,392,[1,2],.18);},1],
  error:['interfaz',.28,.38,0,T=>{T.n(0,.1,.5,196,185,{onda:'triangle'});T.n(.11,.14,.5,165,155,{onda:'triangle'});},1],
  logro:['interfaz',.9,.5,0,T=>{[523,659,784,1047].forEach((f,i)=>T.m(i*.07,.34,f,[1,2,3],.4));},1],
  aviso:['interfaz',.5,.42,0,T=>{T.m(0,.4,659,[1,2],.3);T.m(.12,.4,880,[1,2],.35);},1],
  cuenta:['interfaz',.22,.5,0,T=>{T.m(0,.6,440,[1,2,3],.16);T.n(0,.05,.4,150,90);},1],
  inicio:['interfaz',1.3,.62,0,T=>{T.n(0,.3,.6,110,65);[440,554,659,880].forEach(f=>T.m(0,.3,f,[1,2,3],.95));T.s(0,.8,.18,500,1800,{tipo:'bandpass',a:.08});},1],
  punto:['interfaz',.5,.46,0,T=>{T.m(0,.4,698,[1,2],.2);T.m(.08,.45,1047,[1,2],.35);},1],
  captura:['interfaz',1,.54,0,T=>{[392,523,659].forEach((f,i)=>T.m(i*.1,.4,f,[1,2,3],.6));T.n(0,.4,.4,98,130);},1],
  pierde:['interfaz',1,.46,0,T=>{[392,330,262].forEach((f,i)=>T.m(i*.13,.4,f,[1,2],.55));},1],
  victoria:['interfaz',3,.62,0,T=>{[[0,392],[.16,523],[.32,659],[.48,784]].forEach(([t,f])=>T.m(t,.34,f,[1,2,3],.55));[523,659,784,1047].forEach(f=>{T.m(.72,.32,f,[1,2,3],1.9);T.n(.72,1.6,.10,f/2,f/2,{onda:'sawtooth',a:.05,lp:1300,p:.2});});T.n(.72,.5,.6,130,65);},1],
  derrota:['interfaz',2.4,.52,0,T=>{[[0,440],[.24,392],[.48,349]].forEach(([t,f])=>T.m(t,.34,f,[1,2],.7));[262,311,392].forEach(f=>T.n(.8,1.2,.14,f,f*.985,{onda:'triangle',a:.05}));},1],
  runa:['interfaz',.3,.4,0,T=>{T.m(0,.45,440,[1,2.01,3],.25);T.s(0,.12,.1,1500,2600,{tipo:'bandpass',a:.02});},1],
  poder_listo:['interfaz',.8,.56,0,T=>{[440,660,880,1320].forEach((f,i)=>{T.m(i*.045,.30,f,[1,2],.42);T.z(i*.045,.18,.10,f,f,{lp:3600,lp1:900});});T.s(0,.3,.14,900,4200,{tipo:'bandpass',a:.12});},1],
  poder_toma:['interfaz',.4,.42,0,T=>{T.n(0,.26,.4,260,430,{a:.02,mf:2,mi:.5});T.m(.05,.25,520,[1,2],.24);},1],
  toma:['interfaz',.2,.4,0,T=>{T.s(0,.03,.4,1200,500);T.m(0,.35,330,MADERA,.07);T.n(0,.05,.4,160,100);},3],
  suelta:['interfaz',.2,.32,0,T=>{T.s(0,.08,.3,900,400,{a:.01});T.m(.01,.25,240,MADERA,.07);},3],
  guarda:['interfaz',.3,.38,0,T=>{T.s(0,.14,.3,1300,500,{tipo:'bandpass',a:.03});T.m(.06,.35,392,[1,2],.15);},2],
  carga:['interfaz',.4,.42,0,T=>{T.n(0,.3,.45,220,430,{a:.03,mf:1,mi:.6});T.m(.08,.24,660,[1,2],.25);},1],
  ulti:['interfaz',1.2,.54,0,T=>{T.n(0,.7,.4,98,196,{a:.1});[392,494,587,784].forEach((f,i)=>T.m(.1+i*.09,.32,f,[1,2,3],.65));},1],
  // --- habilidades ---
  cura:['poderes',.9,.42,5,T=>{[523,659,784].forEach((f,i)=>T.m(i*.09,.32,f,[1,2],.5));T.s(0,.6,.08,1500,2600,{tipo:'bandpass',a:.2});},2],
  bebe:['poderes',.8,.5,3,T=>{for(let i=0;i<3;i++)T.n(i*.16,.09,.55,170+i*18,310+i*24);T.s(0,.5,.12,700,1200,{tipo:'bandpass'});T.m(.5,.3,784,[1,2],.28);},2],
  santuario:['poderes',1.7,.5,8,T=>{[262,392,523,659].forEach((f,i)=>{T.m(i*.08,.3,f,[1,2,3],1);T.n(.1,1.2,.09,f,f,{a:.3});});},1],
  burbuja:['poderes',.6,.46,6,T=>{T.n(0,.35,.55,150,360,{a:.05,vib:.03,vf:9});T.m(.12,.2,523,[1,1.5],.35);},2],
  burbuja_pop:['poderes',.6,.52,9,T=>{T.n(0,.08,.8,420,130);T.s(0,.3,.4,1600,400);T.g(7,.02,.3,(t,i,k)=>T.n(t,.05,.2,500+k*600,900+k*500));},2],
  crono:['poderes',1.3,.52,10,T=>{T.n(0,1,.6,420,70,{a:.02,mf:.5,mi:.7});T.m(0,.3,660,[1,2],.4);T.m(.28,.24,495,[1,2],.4);T.m(.62,.2,330,[1,2],.5);},1],
  tic:['poderes',.12,.3,6,T=>{T.m(0,.5,880,MADERA,.04);},2],
  mina:['poderes',1.3,.6,10,T=>{T.n(0,1,.8,52,120,{a:.1,vib:.06,vf:11});T.s(0,1,.35,250,1100,{tipo:'bandpass',a:.4});},1],
  mano_toma:['poderes',.7,.48,7,T=>{T.n(0,.5,.6,85,190,{a:.05,vib:.04,vf:13});T.s(0,.4,.25,500,1300,{tipo:'bandpass',a:.1});},2],
  mano_lanza:['poderes',.5,.52,7,T=>{T.s(0,.3,.6,400,1700,{tipo:'bandpass',q:.9,a:.05});T.n(0,.2,.6,165,70);},3],
  haz_carga:['poderes',.6,.42,6,T=>{T.n(0,.5,.5,110,440,{a:.1,mf:2,mi:.6});T.s(0,.45,.18,900,2600,{tipo:'bandpass',a:.3});},1],
  haz:['poderes',2.6,.5,12,T=>{T.n(0,.45,.5,92,88,{onda:'sawtooth',a:.03,lp:620,p:1.8});T.n(0,.45,.3,184,180,{a:.03,p:1.8,vib:.02,vf:17});T.s(0,.4,.26,1100,800,{tipo:'bandpass',q:.8,a:.05,p:1.9});},1],
  guardian:['poderes',1.6,.54,10,T=>{T.n(0,1,.5,73,110,{a:.15});[220,330,440].forEach((f,i)=>T.m(.2+i*.12,.3,f,METAL.slice(0,3),.9));},1],
  orbe:['poderes',.45,.44,6,T=>{T.s(0,.25,.45,500,1500,{tipo:'bandpass',a:.04});T.n(0,.3,.4,250,420,{mf:1.5,mi:.5});},3],
  muralla:['destruccion',1.1,.6,10,T=>{T.n(0,.7,.7,56,92,{a:.06});T.g(16,0,.7,(t,i,k)=>T.m(t,.24,130+k*240,PIEDRA,.1));T.s(0,.7,.32,400,160,{a:.05});},2],
  habilidad:['poderes',.36,.44,5,T=>{T.k(0,.6,82,.09,4);T.z(0,.2,.2,330,660,{lp:1500,lp1:4600,a:.008});T.s(0,.16,.22,1500,4200,{tipo:'bandpass',a:.02});},3],
  fractura_abre:['ambiente',3.6,.8,40,T=>{T.n(0,2.6,.5,44,66,{a:.8,vib:.03,vf:4});T.s(0,2.8,.35,220,900,{tipo:'bandpass',a:1.2,q:.8});T.g(14,.4,2.4,(t,i,k)=>T.m(t,.10,500+k*600,CRISTAL,.2));},1],
  fractura_onda:['explosiones',3,1,70,T=>{T.s(0,.04,1,7000,1500);T.k(0,1,30,1.6,9);T.s(0,2.3,.55,260,3600,{tipo:'bandpass',q:.6,a:.3});T.z(0,1.9,.34,73,147,{n:5,lp:500,lp1:3600,a:.03});T.s(.1,2,.28,150,55,{a:.1});},1],
  mundo_nuevo:['interfaz',2.2,.64,0,T=>{T.k(0,1,41,.7,6);T.s(0,.05,.45,7000,2500);[330,494,659,988].forEach((f,i)=>{T.z(0,1.5,.13,f/2*(i<2?1:1),f/2,{n:3,lp:3800,lp1:500});T.m(i*.07,.30,f,[1,2,3],1.1);});},1],
  portal:['poderes',.9,.5,9,T=>{T.n(0,.7,.55,300,85,{vib:.08,vf:8});T.s(0,.6,.3,1300,350,{tipo:'bandpass',a:.08});},2],
  juicio:['poderes',2.2,.92,18,T=>{T.s(0,.04,1,7000,1500);T.k(0,1,36,1,8);T.s(.01,1.6,.5,1700,180);T.z(0,1.2,.35,196,98,{n:5,lp:4200,lp1:500});[392,587,784].forEach(f=>T.m(0,.14,f,[1,2],1.5));},1],
  combo:['poderes',1.2,.68,13,T=>{T.s(0,.15,.35,500,3600,{tipo:'bandpass',a:.13});T.k(.16,1,44,.55,6);T.s(.16,.05,.8,5200,1200);T.z(.16,.55,.32,330,165,{n:4,lp:4200,lp1:500});T.m(.16,.2,660,[1,1.5,2.02],.5);},4],
  nota:['poderes',.4,.34,8,T=>{T.m(0,.5,523,[1,2,3],.3);},1],
  vapor:['poderes',.7,.3,7,T=>{T.s(0,.6,.6,1900,900,{tipo:'bandpass',q:.5,a:.05});T.g(8,0,.4,(t,i,k)=>T.n(t,.03,.12,280+k*260,420+k*260));},3],
  lava:['poderes',.6,.46,9,T=>{T.n(0,.24,.8,75,130);T.g(5,.03,.35,(t,i,k)=>T.n(t,.08,.35,90+k*80,170+k*90));T.s(0,.3,.24,600,200);},4],
  mordida:['impactos',.5,.56,8,T=>{T.s(0,.05,.6,1300,400);T.n(0,.16,.9,170,55);T.g(6,.03,.2,(t,i,k)=>T.m(t,.2,300+k*200,MADERA,.05));},2],
  dragon_muerde:['poderes',.6,.7,14,T=>{T.s(0,.05,.7,1800,500);T.n(0,.22,.8,190,60,{onda:'sawtooth',lp:900});T.k(.01,.6,58,.14,4);T.g(5,.02,.16,(t,i,k)=>T.m(t,.16,260+k*180,MADERA,.06));},3],
  dragon_guarda:['poderes',1.9,.6,14,T=>{T.n(0,1.2,.5,82,126,{onda:'sawtooth',lp:520,a:.2,vib:.05,vf:14});T.z(.1,1.3,.22,294,440,{n:3,lp:700,lp1:2400,a:.3});[294,440,588].forEach((f,i)=>T.m(.15+i*.12,.8,f,[1,1.5],.35));},1],
  dragon_traga:['poderes',.35,.5,9,T=>{T.s(0,.04,.6,3200,900);T.n(0,.16,.6,420,150);T.m(.01,.2,588,[1,1.5],.3);},3],
  marea_rompe:['poderes',1.8,.85,20,T=>{T.k(0,1,40,.45,5);T.s(0,.06,.9,5200,900);T.s(.02,1.1,.9,2400,300);T.s(.15,1.5,.4,3200,900,{tipo:'bandpass',a:.2});T.g(22,.1,1.3,(t,i,k)=>T.n(t,.05,.16,400+k*600,900+k*700));},2],
  marea_resaca:['poderes',1.9,.55,12,T=>{T.s(0,1.6,.7,900,180,{q:.7,a:.5});T.s(.1,1.5,.35,2600,500,{tipo:'bandpass',a:.5});},2],
  chapoteo:['poderes',.7,.4,8,T=>{T.s(0,.5,.5,900,350,{a:.03});T.g(9,.02,.45,(t,i,k)=>T.n(t,.06,.18,300+k*350,650+k*450));},4],
  viento:['poderes',.9,.32,10,T=>{T.s(0,.7,.7,350,800,{tipo:'bandpass',q:1.2,a:.25});T.s(.1,.6,.3,800,400,{tipo:'bandpass',q:2,a:.2});},4],
  viento_largo:['poderes',5.5,.5,14,T=>{T.s(0,2,.6,400,560,{tipo:'bandpass',q:1.1,a:.8,p:2.4});T.s(.3,1.8,.3,900,650,{tipo:'bandpass',q:2,a:1,p:2});},1],
  vacio_abre:['poderes',1.8,.66,13,T=>{T.n(0,1.5,.9,110,28,{a:.05,vib:.03,vf:5});T.s(0,1.4,.35,1300,120,{tipo:'bandpass',a:.3});},1],
  // --- cada elemento tiene su voz al lanzarse y al tocar ---
  // --- Latidos: núcleos y poderes nuevos ---
  lat_1:['poderes',.26,.4,4,T=>{T.k(0,.55,62,.16,2.2);T.n(.01,.12,.16,300,240);},2],
  lat_2:['poderes',.5,.52,5,T=>{T.k(0,.8,58,.2,2.6);T.k(.11,.6,74,.2,2.4);T.n(.1,.34,.24,420,640,{a:.01,mf:2,mi:.25});},2],
  lat_seco:['poderes',.16,.4,4,T=>{T.s(0,.05,.6,900,300);T.m(0,.2,210,MADERA,.05);},2],
  lat_no:['poderes',.2,.24,3,T=>{T.s(0,.16,.4,900,260,{a:.02});},2],
  nuc_toma:['poderes',.5,.5,5,T=>{T.s(0,.03,.5,2400,800);T.m(.01,.24,560,METAL,.09);T.n(.06,.3,.2,392,588,{a:.02});},2],
  nuc_bebe:['poderes',.75,.5,6,T=>{T.s(0,.5,.3,400,1800,{tipo:'bandpass',a:.12});[330,440,660].forEach((f,i)=>T.n(.08+i*.11,.3,.2,f,f*1.01,{a:.01}));},2],
  nuc_fin:['poderes',.6,.4,5,T=>{T.n(0,.45,.26,330,140);T.s(0,.3,.25,1400,300);},1],
  viento_sopla:['poderes',.8,.66,11,T=>{T.s(0,.09,.22,900,2600,{tipo:'bandpass',q:1.1,a:.07});T.k(.08,.8,54,.2,2.8);T.s(.08,.6,.85,900,130,{a:.008});T.s(.1,.42,.25,2400,500,{tipo:'bandpass',a:.02});},4],
  viento_choque:['impactos',.5,.66,9,T=>{T.k(0,.9,64,.2,3);T.s(0,.14,.6,1600,260);T.m(0,.14,180,PIEDRA,.09);},3],
  ascua_lanza:['poderes',.6,.52,9,T=>{T.s(0,.42,.5,500,1900,{tipo:'bandpass',q:.9,a:.05});T.g(12,.03,.45,(t,i,k)=>T.s(t,.01+.012*k,.22,2200+k*2400,1500,{tipo:'bandpass',q:1.6}));},4],
  ascua_pega:['impactos',.3,.5,8,T=>{T.s(0,.04,.7,1500,400);T.k(0,.5,92,.08,2.2);T.g(5,.03,.2,(t,i,k)=>T.s(t,.012,.2,2600+k*1800,1600,{tipo:'bandpass',q:1.6}));},3],
  ascua_tic:['poderes',.16,.46,9,T=>{T.k(0,.5,88,.07,2);T.n(0,.09,.3,520,430,{a:.002});T.s(0,.02,.25,3200,1400);},2],
  ascua_estalla:['explosiones',.95,.74,17,T=>{T.k(0,1,50,.32,5);T.s(0,.03,.9,5600,1200);T.s(.002,.2,.8,1900,260);T.s(.04,.6,.34,620,120);T.g(10,.06,.5,(t,i,k)=>T.s(t,.014,.16,1800+k*2200,1000,{tipo:'bandpass',q:1.4}));},5],
  ascua_apaga:['poderes',.7,.5,8,T=>{T.s(0,.55,.6,4200,900,{tipo:'bandpass',q:.6,a:.01});T.s(.02,.3,.3,900,300);},3],
  hilo_carga:['poderes',.62,.42,10,T=>{T.n(0,.5,.4,330,990,{a:.06,mf:2,mi:.2});T.s(0,.45,.14,900,3200,{tipo:'bandpass',a:.2});},1],
  hilo_haz:['poderes',2.15,.46,15,T=>{T.z(0,.3,.34,196,196,{lp:900,lp1:700,a:.02,p:1.7});T.n(0,.3,.2,784,784,{a:.03,p:1.7,vib:.006,vf:11});T.s(0,.3,.14,2600,2200,{tipo:'bandpass',q:1.4,a:.03,p:1.7});},2],
  picada_silba:['poderes',.78,.5,16,T=>{T.n(0,.66,.38,420,2100,{a:.1});T.g(9,.05,.6,(t,i,k)=>T.s(t,.012,.16,3200+k*2000,2200,{tipo:'bandpass',q:2}));},1],
  picada_cae:['explosiones',1.7,.86,26,T=>{T.s(0,.018,1,8200,3600);T.s(.006,.09,.9,5200,900);T.k(.01,1,44,.5,5);T.s(.05,1.4,.5,520,80,{a:.03});T.g(12,.12,1.1,(t,i,k)=>T.s(t,.08+.1*k,.2,260+300*k,90));},4],
  lanza_fuego:['poderes',1.1,.68,10,T=>{T.k(0,.9,56,.26,4);T.s(0,.05,.6,4200,900);T.s(.01,.85,.75,380,1700,{q:.7,a:.03});T.g(20,.04,.8,(t,i,k)=>T.s(t,.012+.02*k,.24,1500+k*2000,1000,{tipo:'bandpass',q:1.4}));},4],
  toca_fuego:['poderes',1.1,.72,12,T=>{T.s(0,.03,.9,5000,1300);T.k(0,1,46,.45,5);T.s(.004,.7,.7,1400,200);T.g(18,.04,.8,(t,i,k)=>T.s(t,.014,.24,1500+k*2200,900,{tipo:'bandpass'}));},4],
  lanza_agua:['poderes',2.4,.6,11,T=>{T.s(0,1.3,.75,260,900,{q:.6,a:.35,p:.3});T.s(.2,1.4,.3,1400,600,{tipo:'bandpass',a:.4});T.g(16,.1,1.8,(t,i,k)=>T.n(t,.07,.16,240+k*300,520+k*400));},2],
  toca_agua:['poderes',.9,.58,10,T=>{T.k(0,.8,60,.16,4);T.s(0,.5,.8,2600,320);T.g(14,.02,.55,(t,i,k)=>T.n(t,.06,.24,340+k*520,800+k*700));},4],
  lanza_hielo:['poderes',.9,.5,9,T=>{T.s(0,.5,.4,1100,2600,{tipo:'bandpass',q:1.2,a:.05});T.g(9,0,.4,(t,i,k)=>T.m(t,.2,800+k*500,CRISTAL,.25));T.n(0,.2,.45,210,120);},3],
  toca_hielo:['poderes',1.2,.64,12,T=>{T.s(0,.025,.9,7500,2600);T.k(0,.9,62,.2,5);T.g(26,0,.65,(t,i,k)=>T.m(t,.24*(1-t),720+k*1500,CRISTAL,.13));T.s(.01,.25,.4,3000,700);},4],
  lanza_rayo:['poderes',1.1,.64,12,T=>{T.g(22,0,.5,(t,i,k)=>T.s(t,.012,.5,2200+k*2800,1300,{tipo:'bandpass',q:1.1}));T.z(0,.6,.34,55,110,{lp:500,lp1:3200,a:.03});T.k(0,.7,60,.2,4);},3],
  toca_rayo:['poderes',1.2,.76,16,T=>{T.s(0,.02,1,8500,2600);T.g(12,0,.18,(t,i,k)=>T.s(t,.011,.6,2400+k*3200,1500,{tipo:'bandpass'}));T.k(.004,1,40,.5,8);T.z(0,.16,.30,880,90,{lp:5200,lp1:500});T.s(.05,1,.32,520,80,{a:.03});},5],
  lanza_tierra:['poderes',1.3,.66,10,T=>{T.n(0,.9,.9,46,78,{a:.05});T.g(16,0,.9,(t,i,k)=>T.m(t,.26,95+k*220,PIEDRA,.08));T.s(0,.9,.3,320,140,{a:.08});},2],
  toca_tierra:['poderes',1,.76,13,T=>{T.k(0,1,40,.5,6);T.s(0,.03,.8,3800,800);T.m(0,.32,130,PIEDRA,.2);T.g(14,.02,.6,(t,i,k)=>T.s(t,.04,.24,600+k*1100,220));},5],
  lanza_viento:['poderes',1.6,.5,10,T=>{T.s(0,1.2,.8,260,1000,{tipo:'bandpass',q:1.3,a:.3});T.s(.15,1.1,.35,900,500,{tipo:'bandpass',q:2.4,a:.3});},2],
  toca_viento:['poderes',.8,.44,10,T=>{T.s(0,.5,.8,1000,300,{tipo:'bandpass',q:1,a:.03});T.n(0,.16,.4,120,70);},3],
  lanza_planta:['poderes',1.1,.5,8,T=>{T.g(16,0,.8,(t,i,k)=>T.m(t,.24,190+k*260,MADERA,.05));T.s(0,.8,.35,500,1000,{tipo:'bandpass',a:.2});T.n(0,.5,.4,80,130,{a:.05});},2],
  toca_planta:['poderes',.9,.52,9,T=>{T.n(0,.2,.7,105,52);T.g(14,0,.5,(t,i,k)=>T.m(t,.28,210+k*330,MADERA,.06));T.s(0,.5,.28,1300,600,{tipo:'bandpass',a:.03});},3],
  lanza_veneno:['poderes',1.2,.46,8,T=>{T.s(0,1,.45,900,500,{tipo:'bandpass',q:.7,a:.15});T.g(10,0,.9,(t,i,k)=>T.n(t,.09,.3,130+k*130,260+k*190));},2],
  toca_veneno:['poderes',.9,.46,9,T=>{T.g(11,0,.6,(t,i,k)=>T.n(t,.08,.34,120+k*150,270+k*210));T.s(0,.7,.32,1300,600,{tipo:'bandpass',q:.7,a:.04});T.n(0,.12,.4,115,70);},3],
  lanza_luz:['poderes',1.1,.46,9,T=>{[440,660,880].forEach((f,i)=>T.m(i*.03,.32,f,[1,1.5,2],.7));T.s(0,.5,.16,800,2300,{tipo:'bandpass',a:.12});},2],
  toca_luz:['poderes',1,.6,11,T=>{T.s(0,.03,.7,7500,2500);T.k(0,.7,74,.18,4);T.z(0,.4,.22,784,523,{lp:5200,lp1:1200});T.m(0,.4,523,[1,1.5,2,3],.6);},3],
  lanza_vacio:['poderes',1.5,.6,10,T=>{T.n(0,1.2,.85,130,34,{a:.05,vib:.05,vf:6});T.s(0,1,.3,1500,150,{tipo:'bandpass',a:.3});},2],
  toca_vacio:['poderes',1.2,.72,13,T=>{T.s(0,.16,.4,300,3000,{tipo:'bandpass',a:.12});T.k(.15,1,34,.8,7);T.z(.15,.7,.30,220,40,{lp:2200,lp1:160});},3],
  lanza_mistico:['poderes',1.1,.46,9,T=>{[330,415,554].forEach((f,i)=>T.n(i*.06,.7,.22,f,f*1.06,{a:.05,mf:2.01,mi:.8}));T.s(0,.5,.16,900,2100,{tipo:'bandpass',a:.15});},2],
  toca_mistico:['poderes',.9,.6,11,T=>{T.k(0,.85,62,.2,5);T.s(0,.03,.6,5200,1500);T.z(0,.42,.26,622,207,{lp:4200,lp1:500});T.m(.01,.22,830,[1,1.41,2.1],.4);},4],
  lanza_dragon:['poderes',2.2,.72,16,T=>{T.n(0,1.5,.6,72,52,{onda:'sawtooth',lp:420,a:.12,vib:.05,vf:19});T.n(.05,1.3,.35,108,82,{onda:'sawtooth',lp:600,a:.15,vib:.06,vf:23});T.s(0,1.6,.4,360,700,{q:.8,a:.2});},2],
  toca_dragon:['poderes',1.3,.76,14,T=>{T.k(0,1,40,.6,6);T.s(0,.04,.8,5200,1100);T.z(0,.8,.32,147,60,{n:4,lp:2600,lp1:260});T.s(.01,.8,.6,1300,200);T.m(.02,.18,294,[1,1.5,2.4],.5);},3],
  lanza_cohete:['armas',1.15,.76,13,T=>{T.k(0,1,58,.24,4);T.s(0,.06,.8,4200,900);T.s(.03,.98,.6,480,2100,{tipo:'bandpass',q:.8,a:.05});T.s(.05,.9,.32,260,110);},2],
  // --- objetos nuevos ---
  aro:['movimiento',.7,.62,9,T=>{T.s(0,.34,.30,900,5200,{tipo:'bandpass',a:.03});T.n(0,.5,.30,330,990,{a:.01});T.m(.04,.45,1320,[1,2],.12);T.n(0,.3,.35,90,150);},3],
  dron:['ambiente',.6,.5,7,T=>{T.z(0,.5,.22,170,330,{n:3,lp:1200,lp1:2600,a:.05});T.s(0,.4,.14,1800,3200,{tipo:'bandpass',a:.08});},2],
  ballesta:['armas',.6,.8,12,T=>{T.s(0,.03,.9,4200,900);T.k(0,.75,95,.09,3);T.n(0,.3,.35,210,70,{mf:2.7,mi:1});T.s(.02,.32,.3,1800,480,{tipo:'bandpass'});},3],
  virote:['impactos',.4,.78,12,T=>{T.k(0,.9,120,.08,3);T.s(0,.08,.6,2600,500);T.m(.008,.24,410,MADERA,.1);T.n(.01,.25,.12,140,150,{vib:.2,vf:32});},3],
  campana:['ambiente',3.4,.95,26,T=>{T.m(0,.75,196,[1,2,2.41,3,4.2,5.43],2.8);T.m(0,.25,392,[1,2.01],1.5);T.k(0,.3,90,.1,3);T.s(0,.03,.3,5200,1800);},2],
  cruje:['impactos',.5,.7,12,T=>{T.g(7,0,.3,(t,i,r)=>{T.s(t,.03,.5,5200+r*1500,1600);T.m(t,.10,2100+r*1600,CRISTAL,.05);});T.s(0,.35,.16,300,120);},4],
  geiser:['poderes',2.9,.85,22,T=>{T.s(0,1.9,.5,700,2600,{tipo:'bandpass',a:.2,p:.6});T.s(0,1.8,.4,160,420,{a:.15,p:.6});T.k(0,.7,60,.3,3);},2],
  fragua:['ambiente',1.1,.6,8,T=>{T.s(0,.9,.35,3200,6800,{tipo:'highpass',a:.1});T.n(0,.8,.22,120,260,{a:.1});T.g(8,0,.8,(t,i,r)=>T.s(t,.02,.3,6000,2600));},2],
  boing:['movimiento',.75,.85,13,T=>{T.n(0,.6,.55,170,540,{vib:.24,vf:18,a:.004});T.n(0,.5,.22,340,1080,{vib:.2,vf:18});T.k(0,.55,110,.06,3);},4],
  globo_pop:['explosiones',.3,.75,12,T=>{T.s(0,.05,1,7000,1200);T.k(0,.8,160,.05,3);T.s(.02,.2,.2,2400,500);},4],
  liana:['movimiento',.6,.5,7,T=>{T.s(0,.36,.4,700,1800,{tipo:'bandpass',a:.07});T.m(.02,.2,180,MADERA,.1);T.g(4,.05,.3,(t,i,r)=>T.s(t,.03,.2,2600,900));},3],
  vaina:['explosiones',.7,.85,16,T=>{T.s(0,.12,.8,1800,300);T.k(0,.95,85,.16,3);T.n(.02,.42,.3,300,90,{mf:1.4,mi:2});T.s(.06,.45,.3,900,250);},3],
  camara:['armas',.45,.5,6,T=>{T.s(0,.02,.6,2000,900);T.m(0,.3,700,METAL,.05);T.m(.07,.25,520,METAL,.05);T.n(.1,.3,.16,700,900,{a:.05});},2],
  revela:['poderes',.9,.5,9,T=>{T.s(0,.4,.24,800,2200,{tipo:'bandpass',a:.2});[330,440,587].forEach((f,i)=>T.m(.1+i*.07,.34,f,[1,2],.4));T.n(.3,.3,.6,110,60);},2],
  tabla:['movimiento',.9,.5,7,T=>{T.n(0,.7,.55,85,240,{a:.05,mf:1,mi:.5});T.s(0,.6,.28,500,1500,{tipo:'bandpass',a:.15});},1],
  tambor:['armas',.7,.74,12,T=>{T.n(0,.5,1,122,68);T.n(0,.2,.45,240,150);T.s(0,.035,.4,1300,400);T.m(0,.1,330,MADERA,.05);},4],
  tambor_bien:['poderes',1,.5,12,T=>{[392,494,587].forEach((f,i)=>T.m(i*.04,.34,f,[1,2],.7));},3],
  iman:['armas',.6,.5,8,T=>{T.n(0,.35,.6,145,300,{mf:.5,mi:1.4,a:.02});T.m(0,.2,310,METAL,.16);},2],
  iman_une:['poderes',1,.62,12,T=>{T.n(0,.6,.7,62,240,{a:.2,vib:.05,vf:15});T.s(0,.6,.3,400,1500,{tipo:'bandpass',a:.4});T.m(.62,.5,190,METAL,.35);T.n(.62,.25,.9,105,45);},2],
  dado:['impactos',.2,.46,6,T=>{T.m(0,.5,400+T.r()*150,MADERA,.05);T.s(0,.02,.3,1400,600);},5],
  dado_sale:['poderes',1.4,.58,14,T=>{[262,330,392,523,659].forEach((f,i)=>T.m(i*.055,.32,f,[1,2,3],.8));T.n(.3,.5,.6,98,60);T.s(0,.5,.2,500,2100,{tipo:'bandpass',a:.3});},1],
  capa:['movimiento',.7,.44,5,T=>{T.s(0,.35,.6,500,1100,{tipo:'bandpass',q:.7,a:.12});T.n(.1,.45,.28,520,180,{a:.05});},2],
  capa_fin:['movimiento',.5,.4,6,T=>{T.s(0,.3,.5,1000,450,{tipo:'bandpass',a:.03});T.n(0,.3,.28,190,470);},2],
  goma_estira:['movimiento',.24,.32,4,T=>{T.n(0,.16,.5,150,215,{vib:.05,vf:34,a:.02});},3],
  goma_lanza:['armas',.42,.52,7,T=>{T.n(0,.26,.7,330,120,{vib:.07,vf:27});T.s(0,.14,.32,900,400);},3],
  goma_rebota:['movimiento',.5,.5,8,T=>{T.n(0,.34,.85,98,330,{vib:.06,vf:15});T.s(0,.05,.24,700,300);},4],
  // --- cambios de universo ---
  marea_avisa:['ambiente',4,.8,0,T=>{T.s(0,3.6,.7,180,2600,{tipo:'bandpass',q:.7,a:2.8});T.z(0,3.4,.26,55,110,{n:4,lp:240,lp1:2400,a:2.6});T.g(16,1,2.7,(t,i,k)=>T.m(t,.1,700+k*900,CRISTAL,.15));},1],
  marea:['explosiones',5,.9,0,T=>{T.k(0,.8,32,1.2,6);T.s(0,2,.8,300,1500,{q:.6,a:1.6,p:1});T.s(.4,2.2,.4,1400,3600,{tipo:'bandpass',q:.7,a:1.6});T.z(.2,2.8,.2,82,123,{n:4,lp:400,lp1:2200,a:1.2});},1],
  implosion_avisa:['ambiente',4,.8,0,T=>{T.s(0,3.5,.6,3600,220,{tipo:'bandpass',q:.9,a:.8,p:1.4});for(let i=0;i<14;i++)T.k(3.6*(1-Math.pow(.78,i+1)),.5+.03*i,62,.10,3);T.z(0,3.4,.24,220,55,{n:4,lp:2200,lp1:300,a:.6});},1],
  implosion:['explosiones',5,1,0,T=>{T.k(0,1,32,1,8);T.s(0,.05,.9,6500,1500);T.s(.05,4.2,.6,240,4600,{tipo:'bandpass',q:.8,a:3.4});T.z(.05,4.2,.26,55,440,{n:5,lp:300,lp1:4200,a:3.2});},1],
  estrella_cae:['ambiente',2.7,.9,50,T=>{T.s(0,2.5,.8,2600,380,{tipo:'bandpass',q:.8,a:1.9});T.z(0,2.4,.3,880,110,{n:4,lp:4600,lp1:700,a:1.7});T.s(0,2.5,.4,300,120,{a:2});},1],
  estrella_choca:['explosiones',3.4,1,80,T=>{T.s(0,.05,1,8500,1500);T.k(0,1,28,1.9,11);T.k(.03,.6,52,.7,5);T.s(.003,.35,1,3200,300);T.s(.03,1.6,.65,1000,90);T.z(0,1.6,.3,330,55,{n:5,lp:5200,lp1:260});T.g(30,.1,2,(t,i,k)=>T.m(t,.14*(1-t*.4),500+k*1300,CRISTAL,.16));},1],
  burbuja_mundo:['poderes',1.8,.76,25,T=>{T.k(0,.9,46,.5,5);T.n(0,.7,.5,110,440,{a:.05,vib:.03,vf:8});T.z(0,.9,.2,165,330,{lp:500,lp1:3200,a:.05});[523,659,784].forEach((f,i)=>T.m(.2+i*.08,.3,f,[1,2],.7));},1],
  burbuja_mundo_fin:['poderes',.9,.64,25,T=>{T.s(0,.3,.5,600,4200,{tipo:'bandpass',a:.22});T.k(.24,1,58,.3,6);T.s(.24,.04,.8,6500,1800);},1],
  choque:['explosiones',2.8,.95,60,T=>{T.k(0,1,34,1.2,8);T.s(0,.05,.9,6000,1500);T.z(0,1.9,.3,110,104,{n:5,de:.03,lp:3200,lp1:400});T.g(26,0,1.8,(t,i,k)=>T.s(t,.014,.3,1800+k*3000,1200,{tipo:'bandpass'}));},1],
  hongo:['movimiento',.7,.7,10,T=>{T.k(0,.8,56,.24,3);T.n(0,.42,.8,110,470,{a:.008,vib:.05,vf:13});T.m(.06,.16,523,[1,1.5,2],.35);},3],
  habilidad_toma:['interfaz',.9,.62,0,T=>{T.k(0,.7,60,.2,4);[523,659,784,1047].forEach((f,i)=>{T.m(i*.05,.3,f,[1,2],.45);T.z(i*.05,.14,.13,f,f,{lp:4200,lp1:900});});},1],
  // --- entorno ---
  canon:['explosiones',1.7,.96,18,T=>{T.s(0,.03,1,6000,1500);T.k(0,1,38,.7,7);T.s(.002,.16,.9,2300,380);T.s(.02,.55,.65,800,120);T.s(.1,1.3,.34,420,1200,{tipo:'bandpass',a:.1});},3],
  mecha:['ambiente',1.1,.4,7,T=>{T.s(0,.3,.5,2100,1600,{tipo:'bandpass',q:.8,a:.05,p:.6});T.g(14,0,.9,(t,i,k)=>T.s(t,.012,.2,1500+k*900,1000,{tipo:'bandpass'}));},1],
  capsula:['ambiente',2.4,.7,40,T=>{T.s(0,1.8,.6,1200,260,{tipo:'bandpass',q:.8,a:.6});T.n(0,1.9,.35,330,82,{a:.4});},1],
  capsula_abre:['interfaz',1.1,.55,0,T=>{T.s(0,.3,.32,1700,500,{tipo:'bandpass'});T.m(0,.3,210,METAL,.2);[392,523,659,784].forEach((f,i)=>T.m(.12+i*.06,.32,f,[1,2],.5));},1],
  hidrante:['ambiente',4,.55,11,T=>{T.s(0,1,.65,1100,800,{q:.4,a:.08,p:2.6});T.s(0,1,.35,2100,1700,{tipo:'bandpass',q:.5,a:.1,p:2.5});},1],
  bola:['impactos',.6,.66,13,T=>{T.n(0,.35,1,75,42);T.m(0,.35,105,[1,1.6,2.3],.3);T.s(0,.1,.3,500,200);},3]
};
let azS=7;const rndS=()=>(azS=(azS*16807)%2147483647)/2147483647;
async function hornearSonido(k,v){const [,du,,,fn]=SON[k],c=new OfflineAudioContext(1,Math.ceil(HZ*(du+.04)),HZ);fn(taller(c,c.destination,rndS));return c.startRendering();}
// Todas las recetas quedan con el mismo pico; el volumen real lo decide la tabla
const PEGA={armas:2.1,explosiones:2.3,impactos:1.8,destruccion:1.9,poderes:1.5};
function nivelar(b,meta=.8,dr=0){const d=b.getChannelData(0);let m=0;if(dr){for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));const q=dr/(m||1);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*q);m=0;}for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));const k=m>0?meta/m:1,n=Math.min(d.length,200);for(let i=0;i<d.length;i++)d[i]*=k;for(let i=0;i<n;i++)d[d.length-1-i]*=i/n;return b;}
const cargaSon=(async()=>{const pri=['toque','elige','abre','palma_piedra','red_lanza','pistola','golpe'];for(const k of [...pri,...Object.keys(SON).filter(k=>!pri.includes(k))]){const n=SON[k][5]||2;bufs[k]={b:[],u:-9,cal:0,ult:-1};for(let i=0;i<n;i++)try{bufs[k].b.push(nivelar(await hornearSonido(k,i),.8,PEGA[SON[k][0]]));}catch(e){}await new Promise(r=>setTimeout(r));}return true;})();
// ---- Reproducción ----
const voces=[];let nHrtf=0;
function despertarAudio(){if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});mezcla=construirMezcla(audio,audio.destination);mezcla.salida.gain.value=conf.vol;iniciarFondo();}if(audio.state==='suspended')audio.resume?.();}
// son(nombre, posición o null, volumen, tono)
function son(k,p=null,v=1,tono=1){
  const q=bufs[k],S=SON[k];if(!S||!q||!q.b.length||!audio||audio.state!=='running'||conf.vol<=0||v<=.01)return;
  const t=audio.currentTime,[cat,du,vol,alc]=S;if(t-q.u<Math.min(.09,.028+du*.03))return; // dos iguales casi a la vez suenan como uno
  let d=0;if(p){d=p.distanceTo(cabeza());if(d>alc*7+12)return;}
  for(let i=voces.length-1;i>=0;i--)if(voces[i].fin<t){if(voces[i].h)nHrtf--;voces.splice(i,1);}
  const iguales=voces.reduce((n,o)=>n+(o.k===k),0);if(iguales>=(du>1.5?2:4))return;
  if(voces.length>=26){const w=voces.reduce((a,b)=>b.pr<a.pr?b:a);const pr=v*vol/(1+d*.1);if(pr<=w.pr)return;w.g.gain.setTargetAtTime(0,t,.02);w.pr=9;w.fin=t+.1;}
  q.cal=Math.max(0,q.cal-(t-q.u)*1.6)+1;q.u=t; // lo repetido se va haciendo a un lado
  let i=Math.floor(Math.random()*q.b.length);if(i===q.ult&&q.b.length>1)i=(i+1)%q.b.length;q.ult=i;
  const s=audio.createBufferSource(),g=audio.createGain();s.buffer=q.b[i];s.playbackRate.value=tono*(.95+Math.random()*.1);g.gain.value=vol*Math.min(1.2,v)*(.9+Math.random()*.2)/(1+Math.max(0,q.cal-2)*.13);
  let h=false;s.connect(g);
  if(p&&d>.7){const f=audio.createBiquadFilter(),n=audio.createPanner();f.type='lowpass';f.frequency.value=Math.max(700,15000/(1+d*.055));h=nHrtf<7&&d<30;if(h)nHrtf++;n.panningModel=h?'HRTF':'equalpower';n.distanceModel='inverse';n.refDistance=Math.max(1.5,alc*.5);n.rolloffFactor=1.15;if(n.positionX){n.positionX.value=p.x;n.positionY.value=p.y;n.positionZ.value=p.z;}else n.setPosition(p.x,p.y,p.z);g.connect(f).connect(n).connect(mezcla.bus[cat]);}
  else g.connect(mezcla.bus[cat]);
  s.start();voces.push({k,g,h,fin:t+du/tono+.1,pr:vol*v/(1+d*.1)});
  if(cat==='explosiones'&&d<alc*2){agachar(.42,.5);} // lo grande hace espacio
}
function agachar(a,s){const t=audio.currentTime;for(const k of ['musica','ambiente','movimiento']){const g=mezcla.duck[k].gain;g.cancelScheduledValues(t);g.setTargetAtTime(a,t,.03);g.setTargetAtTime(1,t+s*.5,s*.6);}}
function ponerMezcla(){if(!mezcla)return;const t=audio.currentTime;mezcla.salida.gain.setTargetAtTime(conf.vol,t,.05);for(const k in CATS)mezcla.bus[k].gain.setTargetAtTime(CATS[k][1]*conf.mez[k],t,.05);}
// ---- Fondo: ambiente y música de cada universo ----
// Electrónica de juego de ritmo: arpegios rápidos, bajo que late con el bombo y una melodía que se pega
const MUS=[ // acordes [bajo, tres notas], melodía en semicorcheas (nota del acorde, -1 silencio)
  {bpm:130,ac:[[45,57,60,64],[41,53,57,60],[48,55,60,64],[43,55,59,62]],on:'sawtooth',lp:2600,me:[2,-1,-1,1,-1,-1,2,-1,3,-1,2,-1,1,-1,0,-1]},
  {bpm:134,ac:[[50,57,62,66],[47,54,59,62],[43,55,59,62],[45,57,61,64]],on:'square',lp:2200,me:[3,-1,2,-1,3,-1,-1,1,2,-1,-1,0,1,-1,2,-1]},
  {bpm:126,ac:[[52,59,64,67],[48,55,60,64],[43,55,59,62],[50,57,62,66]],on:'triangle',lp:4200,me:[3,-1,-1,-1,2,-1,-1,1,-1,-1,2,-1,3,-1,-1,-1]},
  {bpm:142,ac:[[40,52,55,59],[41,53,57,60],[38,50,53,57],[40,52,55,59]],on:'sawtooth',lp:2100,me:[0,-1,0,1,-1,0,-1,2,1,-1,0,-1,3,-1,2,1]},
  {bpm:138,ac:[[45,57,60,64],[43,55,59,62],[41,53,57,60],[40,52,56,59]],on:'square',lp:2400,me:[0,1,2,3,-1,2,-1,1,0,1,2,3,-1,3,2,-1]},
  {bpm:140,ac:[[48,55,60,64],[45,57,60,64],[41,53,57,60],[43,55,59,62]],on:'square',lp:3000,me:[3,-1,3,-1,2,-1,1,2,-1,2,-1,0,1,-1,-1,-1]},
  {bpm:128,ac:[[45,57,60,64],[43,55,59,62],[50,57,62,65],[52,59,64,67]],on:'triangle',lp:5200,me:[2,-1,3,-1,-1,1,-1,2,-1,-1,0,-1,1,-1,2,-1]},
  {bpm:132,ac:[[40,52,56,59],[41,53,57,60],[40,52,56,59],[38,50,53,57]],on:'sawtooth',lp:2400,me:[3,-1,2,3,-1,-1,1,-1,0,-1,1,-1,2,1,-1,-1]}];
const hz=n=>440*Math.pow(2,(n-69)/12);
function envolver(b,L){for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i+L<d.length;i++)d[i]+=d[i+L];}return b;}
// Se hornea por compases y se pega: así cada universo suena enseguida sin frenar el visor
async function hornearMusica(i,capa){const be=60/MUS[i].bpm,L=64*be,N=Math.floor(L*HZ),O=new AudioBuffer({numberOfChannels:2,length:N,sampleRate:HZ});for(let k=0;k<8;k++){const p=await hornearCompas(i,capa,k),o=Math.floor(k*8*be*HZ);for(let c=0;c<2;c++){const d=O.getChannelData(c),q=p.getChannelData(c);for(let j=0;j<q.length;j++)d[(o+j)%N]+=q[j];}await new Promise(r=>setTimeout(r,30));}return {b:O,L};}
async function hornearCompas(i,capa,k){
  const M=MUS[i],be=60/M.bpm,c=new OfflineAudioContext(2,Math.ceil(HZ*(8*be+1.6)),HZ),G=v=>{const g=c.createGain();g.gain.value=v;return g;},bomba=G(1),seco=G(1),izq=c.createStereoPanner(),der=c.createStereoPanner(),cen=G(1);
  bomba.connect(c.destination);seco.connect(c.destination);izq.pan.value=-.5;der.pan.value=.5;[izq,der,cen].forEach(n=>n.connect(bomba));
  const eco=c.createDelay(1),re=G(.34),fi=c.createBiquadFilter(),en=G(.30);eco.delayTime.value=be*.75;fi.type='lowpass';fi.frequency.value=2600;en.connect(eco);eco.connect(fi).connect(re).connect(eco);fi.connect(bomba);izq.connect(en);der.connect(en);
  const g=bomba.gain;for(let q=0;q<11;q++){const t=q*be;g.setValueAtTime(capa?.30:.86,t);g.linearRampToValueAtTime(1,t+be*.62);} // todo respira con el bombo
  const A=taller(c,izq,rndS),B=taller(c,der,rndS),C=taller(c,cen,rndS),S=taller(c,seco,rndS),bajo=n=>n>47?n-12:n;
  {const ac=M.ac[k%4],t=0,b=hz(bajo(ac[0])),alta=k>3;
    if(!capa){
      ac.slice(1).forEach((n,j)=>(j%2?A:B).z(t,1.2*be,.075,hz(n),hz(n),{n:3,de:.009,lp:500,lp1:1500,a:.5*be,p:6*be}));
      for(let e=0;e<32;e++){const n=ac[1+[0,1,2,1,2,0,1,2][(e+k)%8]]+(e%8>4||alta&&e%4===3?12:0),T=e%2?A:B;if((e*5+k)%7===3)continue;const v=e%4===0?.13:.085;T.n(t+e*be/4,.15,v,hz(n),hz(n),{onda:M.on==='sawtooth'?'square':M.on,lp:M.lp*(.55+.35*Math.sin((k*32+e)/256*6.28-1.57)+.2)});}
      for(let q=0;q<8;q++){C.z(t+(q+.5)*be,.26*be,.085,b,b,{n:2,de:.006,lp:420,lp1:200,a:.012,p:.12*be});S.s(t+(q+.5)*be,.03,.035,7000,5200,{tipo:'bandpass',q:.8});}
      C.n(t,1.2*be,.085,b,b,{a:.6*be,p:7.2*be});C.n(t,1.2*be,.03,b*2,b*2,{a:.6*be,p:7.2*be,onda:'triangle'});
    }else{
      for(let q=0;q<8;q++){const T=t+q*be;S.k(T,.62,47,.20,5);S.s(T,.008,.16,5200,2000);if(q%2){S.s(T,.11,.26,2600,1300,{tipo:'bandpass',q:.7});S.s(T+.012,.07,.16,4200,2300,{tipo:'bandpass',q:.8});}
        for(const [e,v] of [[.25,.035],[.5,.085],[.75,.04]])S.s(T+e*be,e===.5?.055:.022,v,8200,6200,{tipo:'bandpass',q:.8});
        for(const e of [.25,.5,.75])C.z(T+e*be,.14*be,.20,b*(e===.75&&q%4===3?1.5:1),b*(e===.75&&q%4===3?1.5:1),{n:3,de:.010,lp:1500,lp1:320,p:.06*be});}
      for(let q=0;q<2;q++)M.me.forEach((m,e)=>{if(m<0||!alta&&q&&e>11)return;const n=ac[Math.min(3,m||1)]+12+(alta&&e<4?12:0)*(m===3?0:1),T=t+q*4*be+e*be/4,f=hz(n);(e%4<2?A:B).z(T,.20,.105,f,f,{n:3,de:.011,lp:M.lp*1.7,lp1:M.lp*.5,p:.05});});
      if(k===3||k===7)for(let e=0;e<16;e++)S.s(t+4*be+e*be/4,.04,.05+.012*e,2600+e*160,1500,{tipo:'bandpass',q:.7}); // redoble antes de cada vuelta
      if(k===0||k===4)S.s(t,1.4,.13,9000,2500,{tipo:'highpass',q:.4});
    }}
  return c.startRendering();
}
// Cama continua: el aire de cada universo no tiene principio ni fin. Se hornea de más y el sobrante se funde con el comienzo
const CAMAS=[ // [filtro, Hz, Q, volumen] de ruido · ['tono', Hz, volumen]
  [['bandpass',1500,.4,.075],['lowpass',150,.7,.13]],[['bandpass',470,.7,.12]],[['bandpass',340,1.1,.21]],[['lowpass',105,.6,.30]],
  [['tono',55,.028],['tono',82.5,.012],['bandpass',900,.5,.035]],[['bandpass',650,.6,.10]],[['bandpass',550,.6,.10]],[['bandpass',620,.8,.085],['tono',65,.022]]];
async function hornearCama(i,L){
  const X=3,c=new OfflineAudioContext(2,Math.ceil(HZ*(L+X)),HZ);
  for(const lado of [-.7,.7]){const pa=c.createStereoPanner();pa.pan.value=lado;pa.connect(c.destination);const nb=c.createBuffer(1,HZ*7,HZ),d=nb.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=rndS()*2-1;
    for(const [t,f,a,b] of CAMAS[i]){const g=c.createGain();if(t==='tono'){const o=c.createOscillator();o.frequency.value=Math.round(f*L)/L;g.gain.value=a;o.connect(g).connect(pa);o.start();}
      else{const o=c.createBufferSource(),q=c.createBiquadFilter();o.buffer=nb;o.loop=true;q.type=t;q.frequency.value=f;q.Q.value=a;g.gain.value=b;o.connect(q).connect(g).connect(pa);o.start(0,rndS()*5);}}}
  const O=await c.startRendering(),N=Math.floor(L*HZ),n=Math.floor((X-.2)*HZ),B=new AudioBuffer({numberOfChannels:2,length:N,sampleRate:HZ}),pura=CAMAS[i].every(q=>q[0]==='tono');
  for(let k=0;k<2;k++){const s=O.getChannelData(k),d=B.getChannelData(k),w=Math.floor(.15*HZ);for(let j=0;j<N;j++)d[j]=s[j+w];for(let j=0;j<n&&j+N+w<s.length;j++){const u=j/n,a=pura?u:Math.sin(u*1.5708),b=pura?1-u:Math.cos(u*1.5708);d[j]=s[j+w]*a+s[j+N+w]*b;}}
  return B;
}
async function hornearAmbiente(i){
  const L=11,cama=await hornearCama(i,L),c=new OfflineAudioContext(2,Math.ceil(HZ*(L+4)),HZ),a=c.createStereoPanner(),b=c.createStereoPanner();a.pan.value=-.6;b.pan.value=.6;a.connect(c.destination);b.connect(c.destination);const A=taller(c,a,rndS),B=taller(c,b,rndS),las=f=>[A,B].forEach(f);
  // sucesos sueltos y suaves encima de la cama: gotas, brasas, aves, burbujas
  if(i===0)las(T=>T.g(70,0,L,(t,j,k)=>T.s(t,.012,.028,1900+k*1700,1500,{tipo:'bandpass'})));
  else if(i===1)for(let k=0;k<7;k++){const t=rndS()*L,T=k%2?A:B,f=1500+rndS()*900;for(let j=0;j<3;j++)T.n(t+j*.13,.08,.016,f,f*(1.12+.1*rndS()),{a:.02});}
  else if(i===2)las((T,n)=>{T.s(n*4+1,2.2,.09,620,480,{tipo:'bandpass',q:1.4,a:2.2});T.g(5,0,L,(t,j,k)=>T.m(t,.010,1300+k*700,CRISTAL,.5));});
  else if(i===3)las(T=>{T.g(26,0,L,(t,j,k)=>T.s(t,.014,.035,1100+k*900,800,{tipo:'bandpass'}));T.g(5,0,L,(t,j,k)=>T.n(t,.25,.05,70+k*40,95+k*50,{a:.04}));});
  else if(i===4)las(T=>T.g(4,0,L,(t,j,k)=>T.n(t,.12,.010,660+Math.floor(k*4)*110,660+Math.floor(k*4)*110,{a:.03})));
  else if(i===6){las(T=>T.g(18,0,L,(t,j,k)=>T.n(t,.018,.012,2900+k*500,3100+k*500)));for(let k=0;k<5;k++){const t=rndS()*L,T=k%2?A:B,f=[392,523,587,784][Math.floor(rndS()*4)];T.n(t,.7,.022,f,f*.99,{a:.14,p:.25});}{const t=rndS()*6;A.n(t,.22,.035,330,290,{a:.05});A.n(t+.34,.42,.035,330,262,{a:.05,p:.1});}}
  else if(i===7)las(T=>T.g(6,0,L,(t,j,k)=>T.n(t,.14,.022,260+k*240,380+k*380,{a:.03}))); // burbujas
  else las(T=>{for(let k=0;k<3;k++)T.n(rndS()*L,.2,.016,392+Math.floor(rndS()*4)*98,523,{a:.03});});
  const s=envolver(await c.startRendering(),L*HZ);for(let k=0;k<2;k++){const d=cama.getChannelData(k),q=s.getChannelData(k);for(let j=0;j<d.length;j++)d[j]+=q[j];}
  return {b:cama,L};
}
const fondo={i:-1,pide:-1,n:{},ten:0,viento:null};
const lazo=(o,bus,v,t0=0)=>{const s=audio.createBufferSource(),g=audio.createGain();s.buffer=o.b;s.loop=true;s.loopEnd=o.L;g.gain.value=0;s.connect(g).connect(mezcla.bus[bus]);s.start(t0);return {s,g,v};};
function iniciarFondo(){const n=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),d=n.getChannelData(0);let y=0;for(let i=0;i<d.length;i++){y+=((Math.random()*2-1)-y)*.18;d[i]=y*2;}for(let i=0;i<2000;i++){const k=i/2000;d[i]=d[i]*k+d[d.length-2000+i]*(1-k);}
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=n;s.loop=true;s.loopEnd=(d.length-2000)/audio.sampleRate;f.type='bandpass';f.Q.value=.7;f.frequency.value=300;g.gain.value=0;s.connect(f).connect(g).connect(mezcla.bus.movimiento);s.start();fondo.viento={f,g};}
async function ponerFondo(i){ // funde del universo anterior al nuevo
  fondo.pide=i;const [a,m,c]=[await hornearAmbiente(i),await hornearMusica(i,0),await hornearMusica(i,1)];if(fondo.pide!==i||!audio)return;const t=audio.currentTime;
  for(const o of Object.values(fondo.n)){o.g.gain.setTargetAtTime(0,t,.7);o.s.stop(t+4);}
  const t9=audio.currentTime+.08;fondo.n={amb:lazo(a,'ambiente',.8),mus:lazo(m,'musica',.75,t9),com:lazo(c,'musica',.62,t9)};fondo.n.amb.g.gain.setTargetAtTime(.8,t,1.4);fondo.n.mus.g.gain.setTargetAtTime(.75,t+.4,1.6);fondo.i=i;
}
const _f=new V(),_u=new V(),_q=new THREE.Quaternion();
function pasoAudio(dt){
  if(!audio||audio.state!=='running')return;const l=audio.listener,p=cabeza(),t=audio.currentTime;_q.copy(rig.quaternion).multiply(camera.quaternion);_f.set(0,0,-1).applyQuaternion(_q);_u.set(0,1,0).applyQuaternion(_q);
  if(l.positionX){l.positionX.value=p.x;l.positionY.value=p.y;l.positionZ.value=p.z;l.forwardX.value=_f.x;l.forwardY.value=_f.y;l.forwardZ.value=_f.z;l.upX.value=_u.x;l.upY.value=_u.y;l.upZ.value=_u.z;}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(_f.x,_f.y,_f.z,_u.x,_u.y,_u.z);}
  const r=vel.length(),k=Math.max(0,Math.min(1,(r-5)/16));fondo.viento.g.gain.setTargetAtTime(k*k*.5,t,.22);fondo.viento.f.frequency.setTargetAtTime(260+k*620,t,.12);
  fondo.ten=Math.max(0,fondo.ten-dt*.075);if(fondo.n.com)fondo.n.com.g.gain.setTargetAtTime((typeof partida!=='undefined'&&partida.on&&partida.fase==='juego'?.16:0)+.60*Math.min(1,fondo.ten),t,.6);
  if(fondo.pide!==mundo.i&&mundo.fase==='calma')ponerFondo(mundo.i);
}
const tension=n=>{fondo.ten=Math.min(1.5,fondo.ten+n);};
// Destrucción: se recorta un hueco y quedan los trozos de alrededor
const originales=[];
const cayendo=[];
const quitadas=[]; // cajas que se quitaron desde la última revisión de los filos
function quitarCaja(b){quitadas.push(b);b.ido=true;if(b.grupo?.au)abrirAuto(b.grupo);
  cajas.splice(cajas.indexOf(b),1);enCeldas(b,false);const l=b.sector.cajas;l.splice(l.indexOf(b),1);b.sector.sucio=true;
  if(!b.trozo)originales.push(b);
}
function ocultarDecos(zona){
  for(const s of sectores.values()){
    if(Math.abs(s.x-(zona.min.x+zona.max.x)/2)>45||Math.abs(s.z-(zona.min.z+zona.max.z)/2)>45)continue;
    for(const o of s.decos)if(o.v&&o.p.y>.15&&zona.containsPoint(o.p)){o.v=false;s.sucio=true;if(o.grupo?.au)abrirAuto(o.grupo);}
  }
}
function escombro(p,color,vel){
  if(escombros.length>=80)escombros.shift();
  const obj=new THREE.Object3D();obj.scale.set(.3+Math.random()*.7,.25+Math.random()*.5,.3+Math.random()*.6);
  obj.position.copy(p);obj.position.y=Math.max(p.y,.4);obj.rotation.set(Math.random()*3,Math.random()*3,0);
  escombros.push({obj,c:new THREE.Color(color),vel,vida:9+Math.random()*4,quieto:false});
}
// Bordes rotos: cascotes y varillas en el filo de cada hueco, para que no parezca cortado con regla
const filos=[],varillas=[];
const mallaFilo=(g,c,n,me,ru)=>{const m=new THREE.InstancedMesh(g,fis(c,me,ru,0,{plano:1}),n);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);m.count=0;m.frustumCulled=false;scene.add(m);return m;};
function filoRoto(b,hu,color,tipo){
  const z=b.clone().intersect(hu);if(z.isEmpty())return;const c1=new THREE.Color(colorVivo(color,tipo)),dt=new V();
  const E3=['x','y','z'];let n=0;
  for(const e of E3){const [f,g]=E3.filter(q=>q!==e);for(const a of ['min','max'])for(const d of ['min','max']){
    if(Math.abs(hu[a][f]-z[a][f])>.01||Math.abs(hu[d][g]-z[d][g])>.01)continue; // solo donde de verdad queda pared a ambos lados
    const l=z.max[e]-z.min[e];for(let t=.15+Math.random()*.3;t<l&&n<34;t+=.42+Math.random()*.5){n++;const o=new THREE.Object3D(),s=.13+Math.random()*.24;o.position[e]=z.min[e]+t;o.position[f]=z[a][f]+(a==='min'?1:-1)*s*.25;o.position[g]=z[d][g]+(d==='min'?1:-1)*s*.25;{const w=o.position,O=b.orig||(b.orig=cuna(b));let h=9;E3.forEach((q,i)=>h=Math.min(h,O.s[i]/2-Math.abs(w[q]-O.c[i])));if(h>.3&&Math.random()<.85)continue;}o.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);o.scale.set(s*(.7+Math.random()*.8),s,s*(.7+Math.random()*.6));o.updateMatrix();
      if(filos.length>=900)filos.shift();filos.push({m:o.matrix.clone(),p:o.position.clone(),c:c1.clone().multiplyScalar(.55+Math.random()*.4)});
      if(Math.random()<.16&&mundo.i!==5){const q=new THREE.Object3D(),L=.35+Math.random()*.5;q.position.copy(o.position);q.scale.set(.018,L,.018);dt.set(f==='x'||g==='x'?(hu.min.x+hu.max.x)/2-q.position.x:0,(Math.random()-.5)*1.2,f==='z'||g==='z'?(hu.min.z+hu.max.z)/2-q.position.z:0).normalize();q.quaternion.setFromUnitVectors(ARRIBA,dt);q.position.addScaledVector(dt,L*.4);q.updateMatrix();if(varillas.length>=200)varillas.shift();varillas.push({m:q.matrix.clone(),p:o.position.clone()});}}
  }}
  filoSucio=true;
}
let filoSucio=false,mFilo=null,mVari=null;
function pintarFilos(){
  if(quitadas.length){
    const t=new THREE.Box3(),U=new THREE.Box3();for(const b of quitadas)U.union(b);U.expandByScalar(.2);
    for(const l of [filos,varillas])for(let i=l.length-1;i>=0;i--){const p=l[i].p;if(!U.containsPoint(p)||!quitadas.some(b=>p.x>b.min.x-.2&&p.x<b.max.x+.2&&p.y>b.min.y-.2&&p.y<b.max.y+.2&&p.z>b.min.z-.2&&p.z<b.max.z+.2))continue;
      t.min.copy(p).addScalar(-.17);t.max.copy(p).addScalar(.17);if(!algunaCerca(t,b=>!b.fijo&&!b.oculto&&b.intersectsBox(t))){l.splice(i,1);filoSucio=true;}}
    quitadas.length=0;
  }
  if(!filoSucio)return;filoSucio=false;
  if(!mFilo){mFilo=mallaFilo(geoPiedra(1,4),'#ffffff',900,0,.95);mVari=mallaFilo(new THREE.CylinderGeometry(1,1,1,5),'#6a4a38',200,.7,.6);}
  filos.forEach((q,i)=>{mFilo.setMatrixAt(i,q.m);mFilo.setColorAt(i,q.c);});varillas.forEach((q,i)=>{mVari.setMatrixAt(i,q.m);mVari.setColorAt(i,cM.set('#ffffff'));});
  mFilo.count=filos.length;mVari.count=varillas.length;for(const m of [mFilo,mVari]){m.visible=m.count>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;}
}
function romper(p,radio,sub){
  const irr=()=>radio*(.8+Math.random()*.3)*(sub||1),hueco=new THREE.Box3().setFromCenterAndSize(p,new V(irr(),irr(),irr()));
  let color=null,tipoR=0;const tocados=new Set(),golpeadas=new Set();
  for(const b of cajas.filter(b=>!b.fijo&&!b.duro&&b.intersectsBox(hueco))){
    if(cajas.length>BASEC+2100)break;
    if(b.copia){const C=b.copia;if(!golpeadas.has(C)){golpeadas.add(C);if(--C.vida<=0)C.o.t=0;else{son('roca',p,.6);chispas(p,'#7dffe0',8,5,.08);}}continue;} // la copia aguanta varios golpes y luego desaparece entera
    if(!b.auto)filoRoto(b,hueco,b.color,b.tipo);quitarCaja(b);color=b.color;tipoR=b.tipo;if(b.alRomper){b.alRomper.t=0;continue;}if(!b.orig)b.orig=cuna(b);
    const resto=b.clone();
    for(const e of ['y','x','z'])for(const [lado,corte] of [['min',hueco.min[e]],['max',hueco.max[e]]]){
      if(lado==='min'?corte-resto.min[e]<.13:resto.max[e]-corte<.13)continue; // sin láminas finas: cortarían la torre entera
      if(corte<=resto.min[e]||corte>=resto.max[e])continue;
      const t=resto.clone();t[lado==='min'?'max':'min'][e]=corte;resto[lado][e]=corte;
      const z=t.getSize(new V()),c=t.getCenter(new V());
      if(Math.min(z.x,z.y,z.z)>.05&&!(b.red&&vacioR(b.red,t.min,t.max)))Object.assign(caja(c.x,c.y,c.z,z.x,z.y,z.z,b.color,b.ventanas,true,b.flota),{edif:b.edif,tipo:b.tipo,orig:b.orig,auto:b.auto,red:b.red,grupo:b.grupo,oculto:!!b.oculto});
    }
    if(b.edif)tocados.add(b.edif);
  }
  tocados.forEach(colapsar);
  ocultarDecos(hueco.clone().expandByScalar(.55));
  if(sub)return;if(color&&radio>1.4&&cajas.length<BASEC+1150){const a=Math.random()*6.28;for(const k of [0,2.2])romper(p.clone().add(new V(Math.cos(a+k)*radio*.42,(k?-.34:.4)*radio,Math.sin(a+k)*radio*.42)),radio,.55);}
  for(const l of [filos,varillas])for(let i=l.length-1;i>=0;i--){const q=l[i].p;if(Math.abs(q.x-p.x)<radio*.36&&Math.abs(q.y-p.y)<radio*.36&&Math.abs(q.z-p.z)<radio*.36){l.splice(i,1);filoSucio=true;}}
  if(color){
    const cv=colorVivo(color,tipoR);for(let k=0;k<5;k++)fx({tp:8,p:p.clone().add(alAzar(radio*.4)),c:'#b0a89c',s:radio*.2,s1:radio*.6,vida:1.3,vel:alAzar(1.8),a:.6,add:0});
    for(let i=0;i<7;i++){const q=p.clone().add(new V().randomDirection().multiplyScalar(radio*.45));escombro(q,cv,q.clone().sub(p).multiplyScalar(2.5).add(new V(0,2,0)));}
    derrumbar(p);
  }
  if(color){son(radio>3?'bloque':'derrumbe',p);entorno.forEach(e=>{if(e.el!=='agua'&&Math.hypot(e.p.x-p.x,e.p.z-p.z)<radio*.6&&p.y<5)e.usado=true;});}
  manos.forEach(m=>{if(m.red&&m.red.distanceTo(p)<radio)m.red=null;if(m.ancla&&m.ancla.distanceTo(p)<radio)m.ancla=null;});
}
// Si a un edificio le queda menos de la mitad de una planta, todo lo de arriba se viene abajo
function colapsar(e){
  const partes=cajas.filter(b=>b.edif===e),R=partes.find(b=>b.red)?.red,hue=R?.8584*R.r*R.r*[0,1,2,3].filter(i=>R.m>>i&1).length/4:0,total=(e.max.x-e.min.x)*(e.max.z-e.min.z)-hue;
  for(let y=e.min.y+.3;y<e.max.y-1;y+=.8){
    let area=0;for(const b of partes)if(b.min.y<=y&&b.max.y>y)area+=(b.max.x-b.min.x)*(b.max.z-b.min.z);
    if(area>total*.46)continue;
    const alta=y+1.2;
    for(const b of partes){
      if(b.max.y<=alta)continue;
      quitarCaja(b);if(!b.orig)b.orig=cuna(b);
      if(b.min.y<alta-.2){const w=b.max.x-b.min.x,d=b.max.z-b.min.z;Object.assign(caja((b.min.x+b.max.x)/2,(b.min.y+alta)/2,(b.min.z+b.max.z)/2,w,alta-b.min.y,d,b.color,b.ventanas,true),{edif:e,tipo:b.tipo,orig:b.orig,red:b.red,grupo:b.grupo});}
      soltarBloque(new THREE.Box3(b.min.clone().setY(Math.max(b.min.y,alta)),b.max),b.color,b);
    }
    son('derrumbe_grande',new V((e.min.x+e.max.x)/2,e.min.y+2,(e.min.z+e.max.z)/2));return;
  }
}
// Color que esa superficie tiene en el universo actual, para que los escombros combinen
const cM=new THREE.Color();
function colorVivo(color,tipo){const t=MUNDOS[mundo.i].t[tipo]||MUNDOS[mundo.i].t[0];cM.set(color).lerp(cE.set(t[0]),Math.min(1,t[1]*.95));return '#'+cM.getHexString();}
const cE=new THREE.Color(),mallaCaida=(()=>{const g=geoCaja.clone();for(const [k,n] of [['aTipo',4],['aCen',3],['aTam',3]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(26*n),n));const m=new THREE.InstancedMesh(g,matCaida,26);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(26*3),3);m.count=0;m.frustumCulled=false;scene.add(m);return m;})();
function pintarCaida(){const g=mallaCaida.geometry.attributes;let n=0;for(const q of cayendo){if(n>=26)break;q.obj.updateMatrix();mallaCaida.setMatrixAt(n,q.obj.matrix);mallaCaida.setColorAt(n,colorTmp.set(q.color));g.aTipo.setXYZW(n,q.tipo,q.ven?1:0,0,q.sem);g.aCen.setXYZ(n,...q.cen);n++;}
  mallaCaida.count=n;mallaCaida.visible=n>0;if(n){mallaCaida.instanceMatrix.needsUpdate=mallaCaida.instanceColor.needsUpdate=true;for(const k of ['aTipo','aCen'])g[k].needsUpdate=true;}}
function soltarBloque(b,color,de){
  const zona=b.clone().expandByScalar(1.3);zona.max.y+=3.2;ocultarDecos(zona);
  const t=b.getSize(new V()),c=b.getCenter(new V());
  if(cayendo.length>=24){escombro(c,colorVivo(color,de?.tipo),new V());return;}
  const obj=new THREE.Object3D();obj.scale.copy(t);obj.position.copy(c);const or=(de?.orig||cuna(b)).c,qs=Math.sin(or[0]*12.9+or[2]*78.2)*43758.5;
  cayendo.push({obj,color,tipo:de?.tipo??0,ven:!!de?.ventanas,cen:c.toArray(),sem:qs-Math.floor(qs),alto:t.y,ancho:Math.max(t.x,t.z),v:0,giro:new V((Math.random()-.5)*.25,0,(Math.random()-.5)*.25)});
}
// Lo que se queda sin apoyo se cae de verdad
const _eF=new THREE.Box3();
function sostenido(b){ // piezas que flotan de origen: deben seguir tocando un extremo con apoyo
  if(!b.flota)return false;if(b.temporal||b.oculto||!b.orig)return true;const o=b.orig,L=o.s[0]>=o.s[2]?'x':'z',k=L==='x'?0:2,a=o.c[k]-o.s[k]/2,z=o.c[k]+o.s[k]/2,ta=b.min[L]-a<.12,tz=z-b.max[L]<.12;if(!o.ap){o.ap=[a,z].map(v=>vecinoEn(b,L,v));}
  const vive=i=>o.ap[i]&&vecinoEn(b,L,i?z:a);if(ta&&tz)return !o.ap[0]&&!o.ap[1]||vive(0)||vive(1);return ta&&vive(0)||tz&&vive(1);
}
function vecinoEn(b,L,v){_eF.copy(b);_eF.min[L]=v-.7;_eF.max[L]=v+.7;_eF.min.y-=.9;_eF.max.y+=.5;return algunaCerca(_eF,q=>q!==b&&!q.fijo&&(!q.orig||q.orig!==b.orig)&&!q.flota&&q.intersectsBox(_eF));}
cajas.forEach(b=>{if(b.flota)sostenido(b);});
const porCaer=[];function derrumbar(p){porCaer.push(p.clone());} // se revisa una vez por cuadro, juntando las roturas cercanas
function pasoDerrumbe(){
  if(!porCaer.length)return;const a=porCaer.pop();let x0=a.x,x1=a.x,z0=a.z,z1=a.z;
  for(let i=porCaer.length-1;i>=0;i--){const q=porCaer[i];if(Math.abs(q.x-a.x)<12&&Math.abs(q.z-a.z)<12){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);porCaer.splice(i,1);}}
  const R0=24,zona=[],visto=new Set();cercanas(x0-R0,x1+R0,z0-R0,z1+R0,b=>{if(!b.fijo&&!visto.has(b)&&b.max.x>x0-R0&&b.min.x<x1+R0&&b.max.z>z0-R0&&b.min.z<z1+R0){visto.add(b);zona.push(b);}});
  const lejos=b=>{const x=(b.min.x+b.max.x)/2,z=(b.min.z+b.max.z)/2;return x<x0-R0+5||x>x1+R0-5||z<z0-R0+5||z>z1+R0-5;};
  for(const b of sinApoyo(zona,b=>b.min.y<.42||lejos(b)&&!b.flota||sostenido(b))){
    quitarCaja(b);soltarBloque(b,b.color,b);
  }
}
const _pB=new THREE.Box3();
function caerBloques(dt){
  pasoDerrumbe();
  for(let i=cayendo.length-1;i>=0;i--){
    const q=cayendo[i];q.v+=9.8*dt;q.obj.position.y-=q.v*dt;q.obj.rotation.x+=q.giro.x*dt;q.obj.rotation.z+=q.giro.z*dt;
    const base=q.obj.position.clone();base.y-=q.alto/2;
    if(base.y<.1||(q.v>1.5&&algunaCerca(_pB.set(base,base),b=>!b.fijo&&b.containsPoint(base)))){
      scene.remove(q.obj);cayendo.splice(i,1);base.y=Math.max(base.y,.3);
      const n=Math.min(6,2+Math.floor(q.ancho));for(let k=0;k<n;k++){const d=new V((Math.random()-.5)*q.ancho,Math.random()*q.alto*.5,(Math.random()-.5)*q.ancho);escombro(base.clone().add(d),colorVivo(q.color,q.tipo),d.clone().setY(2).multiplyScalar(.8));}
      for(let k=0;k<6;k++)fx({tp:8,p:base.clone().add(new V((Math.random()-.5)*q.ancho,Math.random()*.6,(Math.random()-.5)*q.ancho)),c:'#a8a196',s:.8,s1:2.6,vida:1.8,vel:alAzar(1.6),a:.65,add:0,imp:k<3});son('bloque',base,Math.min(1,.4+q.ancho*.06));0;
      const lejos=base.distanceTo(cabeza());if(lejos<20)manos.forEach(m=>pulso(m,1-lejos/20,90));
    }
  }
}
function restaurar(){filos.length=varillas.length=quitadas.length=porCaer.length=0;filoSucio=true;
  for(const b of cajas.filter(b=>b.trozo)){b.ido=true;cajas.splice(cajas.indexOf(b),1);enCeldas(b,false);const l=b.sector.cajas;l.splice(l.indexOf(b),1);b.sector.sucio=true;}
  originales.forEach(meter);originales.length=0;entorno.forEach(e=>e.usado=false);
  for(const o of decos)if(!o.v){o.v=true;o.sector.sucio=true;}cerrarAutos();
}

// Poderes (un solo uso cada uno)

const NOMBRE={fuego:'Gran Bola Ígnea',rayo:'Tormenta Voraz',tierra:'Colmillos Titán',mistico:'Siete Espadas',hielo:'Lanza Glacial',vacio:'Agujero Negro',viento:'Ojo del Ciclón',luz:'Disco Solar',dragon:'Dragón Astral',agua:'Marea Viva',veneno:'Bruma Tóxica',planta:'Zarzas Vivas',fruta:'Fruta'};
const COLOR={agua:'#1c6dd0',veneno:'#a6e22e',planta:'#37b24d',fuego:'#ff6a1a',rayo:'#2fa8ff',tierra:'#8a5a32',mistico:'#a43cff',hielo:'#8fe8ff',vacio:'#6a2fb0',viento:'#9fffd0',luz:'#ffe27a',dragon:'#3df0c0',cohete:'#ffb04a'};
const cubo=new THREE.BoxGeometry(1,1,1),parts=[],proyectiles=[],fuegos=[];
function lote(n,mat){const m=new THREE.InstancedMesh(geoPiedra(2).scale(.62,.62,.62),mat,n);m.frustumCulled=false;m.count=0;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);scene.add(m);return m;}
const halos=nubePuntos(220),imEsc=lote(80,fis('#ffffff',0,.95,0,{capa:1}));
function chispas(p,c,n,fuerza,tam,g=9){
  const ra=fuerza>4;for(let i=0;i<n&&parts.length<cal.fx*presup;i++)
    parts.push({p:p.clone(),c:cf(c),s:tam*(ra?1.1:.8)*(.5+Math.random()),vel:new V().randomDirection().multiplyScalar(fuerza*(.3+Math.random()*.7)),vida:.35+Math.random()*.6,g,f:ra?11:0,rot:Math.random()*6});
}
const cH={},colorH=c=>cH[c]||(cH[c]=new THREE.Color(c)),pH=new V();
const COLARMA={...Object.fromEntries(Object.entries(NUEVO).map(([k,o])=>[k,o.c])),guante:'#ff5a68',alas:'#dfe8ff',baston:'#ffd36b'};
{ // halo de cada farola
  const f=nubePuntos(110),c=new THREE.Color('#ffb765');for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const s of [-1,1])f.poner(new V(i*30+s*3.3,4.95,j*30+s*4.4),c,2.4,.55);f.listo();window.halosFarola=f.p;
}
function dibujarHalos(){
  const o=cabeza(),lat=.85+.15*Math.sin(uT.value*3);halos.vaciar();
  const pon=(p,c,t,a)=>{if(p.distanceToSquared(o)<4900)halos.poner(p,colorH(c),t,a);};
  for(const a of armas)if(a.quieto&&a.obj.visible&&!a.dueno)pon(a.obj.position,COLARMA[a.tipo]||'#ff9a3c',1.5*lat,.38);
  for(const q of poderes)if(q.obj.visible){pon(q.obj.position,COLOR[q.tipo],1.35*lat,.6);for(let i=0;i<3;i++){const g=uT.value*(1.2+i*.3)+i*2.1;pon(pH.set(q.obj.position.x+Math.cos(g)*.34,q.obj.position.y+Math.sin(g*1.7)*.2,q.obj.position.z+Math.sin(g)*.34),'#ffffff',.09,.9);}}
  for(const f of frutas)if(f.obj.visible)pon(f.obj.position,'#ff7a6a',.9*lat,.4);
  for(const i of impulsos)pon(pH.set(i.x,(i.y||0)+.5,i.z),'#39d5ff',2.6*lat,.32);
  for(const h of hechizos)if(h.pos)pon(h.pos,COLOR[h.el]||'#ffffff',h.el==='vacio'?0.01:5,.5);
  for(const b of balas)pon(b.obj.position,b.hostil?'#ff4d5e':'#ffe27a',.35,.9);
  if(disco.est==='vuela'||disco.est==='vuelve')pon(disco.pos,colorDisco(),1.7,.55);else if(disco.est==='mano')pon(disco.pos,colorDisco(),.55,.4);for(const r of Rs)if(r.meta?.dk?.[0]==='v')pon(r.disco.g.position,NEON[r.meta.dk[1]],1.7,.55);
  for(const m of manos){if(m.poder&&m.pad)pon(m.preview.getWorldPosition(pH),COLOR[m.poder],m.listo?.5*lat:.3,.55);if(m.orbe)pon(m.orbe.position,COLOR[ELEM[elBaston]],.6+m.cB*1.6,.5);
    if(m.runa)m.runa.nodos.forEach((n,i)=>{if(i>=m.runa.n)pon(n.getWorldPosition(pH),COLOR[m.poder],i===m.runa.n?.3*lat:.16,.8);});}
  halos.listo();
}
function dibujarLotes(){
  dibujarFx();dibujarHalos();
  escombros.forEach((e,i)=>{e.obj.updateMatrix();imEsc.setMatrixAt(i,e.obj.matrix);imEsc.setColorAt(i,e.c);});
  for(const [m,l] of [[imEsc,escombros]]){m.count=l.length;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;}
}
function esfera(tipo,r){
  let geo=tipo==='tierra'?new THREE.DodecahedronGeometry(r,0):new THREE.SphereGeometry(r,20,14),mat;
  if(tipo==='mistico'){
    const a=new THREE.Color('#3a0a8f'),b=new THREE.Color('#ff4fd8'),pos=geo.attributes.position,col=[];
    for(let i=0;i<pos.count;i++)col.push(...a.clone().lerp(b,pos.getY(i)/r/2+.5).toArray());
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    mat=new THREE.MeshBasicMaterial({vertexColors:true});
  }else mat=tipo==='tierra'?fis(COLOR.tierra,0,.85,.12,{plano:1}):matEnergia(tipo==='vacio'?'#3a1470':COLOR[tipo]);
  if(tipo==='mistico')mat=matEnergia('#c04bff');
  const o=new THREE.Mesh(geo,mat);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(r*1.55,18,12),matAura(COLOR[tipo]));
  o.add(halo);
  if(tipo==='mistico')for(let i=0;i<6;i++){
    const c=new THREE.Mesh(cubo,basico('#ff2a3d'));c.position.randomDirection().multiplyScalar(r*1.4);c.scale.setScalar(r*.2);o.add(c);
  }
  if(tipo!=='tierra'&&tipo!=='mistico'){const anillo=new THREE.Mesh(new THREE.TorusGeometry(r*1.8,r*.06,6,36),basico(tipo==='vacio'?'#ffd23d':COLOR[tipo]));anillo.rotation.x=Math.PI/2.4;o.add(anillo);}
  return o;
}
const poderes=[
  ...Object.keys(COLOR).filter(t=>t!=='cohete').map(t=>P3(t,sitioCalle(50))),
  ...Object.keys(COLOR).filter(t=>t!=='cohete').map(t=>P3(t,sitioCalle())),
  ...['fuego','dragon','rayo','luz','viento'].map(t=>P3(t,sitioTecho()))
].map(([tipo,x,y,z],i)=>{
  const obj=new THREE.Group().add(esfera(tipo,.13));obj.position.set(x,y,z);scene.add(obj);
  const rot=rotulo(NOMBRE[tipo],'#ffffff',1);rot.position.y=.42;obj.add(rot);return {tipo,obj,t:0,y,rot,nid:'p'+i};
});
function cargarPoder(m,o){
  m.poder=o.tipo;o.obj.visible=false;if(o.nid)gastado(o);o.t=10;m.red=m.jala=null;m.listo=!!o.listo;m.prog=null;
  m.preview=esfera(o.tipo,.045);m.preview.position.set(0,.02,-.14);m.bola.add(m.preview);
  m.aro=new THREE.Mesh(new THREE.TorusGeometry(.075,.0035,6,36),basico(COLOR[o.tipo]));m.preview.add(m.aro);
  avisar(NOMBRE[o.tipo]+(m.listo?': listo':': mantén gatillo y traza'));pulso(m,.6,80);son('poder_toma');
}
function soltarPoder(m){
  if(m.preview)m.bola.remove(m.preview);
  soltarRuna(m);m.preview=m.poder=m.fin=m.prog=null;m.listo=m.cargando=false;m.carga=0;
}
const ANG=[0,6,12,18,24],_eA=new THREE.Euler(),_qA=new THREE.Quaternion();
function desvioArma(m){const g=conf.angA??12;return m.arma&&FUEGO[m.arma.tipo]&&g?_qA.setFromEuler(_eA.set(-g/57.3,(m.lado==='left'?-1:1)*Math.min(4,g*.3)/57.3,0,'YXZ')):null;}
function rayoM(m,q=new THREE.Quaternion()){m.rayo.getWorldQuaternion(q);const d=desvioArma(m);return d?q.multiply(d):q;}
const apunta=m=>new V(0,0,-1).applyQuaternion(m.arma?.seg&&m.arma.q2&&!m.arma.espada?m.arma.q2:rayoM(m));
const escombros=[],ondas=[],picos=[],lisos={};
const liso3=c=>c==='#bff3ff'?matCristal(c):lisos[c]||(lisos[c]=fis(c,.05,.6,.08,{plano:1}));
const destello={position:new V(),color:new THREE.Color(),intensity:0};
function onda(p,c,radio){
  if(p.distanceTo(cabeza())<1.3){fogonazo(p,c,2.5+radio*.7,radio*2.5+4,.32);return;}
  const obj=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),auraDe(c,.8));
  obj.position.copy(p);scene.add(obj);ondas.push({obj,radio,t:0});
  fx({tp:12,p,c,s:radio*.2,s1:radio*1.05,vida:.38,rot:0,a:.6});fogonazo(p,c,2.5+radio*.7,radio*2.5+4,.32);
}
function lanzar(tipo,pos,v,ajena,sube,hostil){
  const obj=tipo==='fuego'?new THREE.Mesh(new THREE.IcosahedronGeometry(.36,4),matFuego('#c04aff','#ffb0ff')):esfera(tipo,tipo==='tierra'?1.3:.15);obj.position.copy(pos);scene.add(obj);
  proyectiles.push({tipo,obj,vel:v,ajena,sube,vida:4,edad:0,hostil});
  if(!ajena&&!sube)enviar({t:'p',k:tipo,p:pos.toArray(),v:v.toArray()});
}
function blancoCerca(rayo,max){
  const l=objetivos(false);
  let mejor=null,mj=1;for(const p of l){const d=p.distanceTo(rayo.origin);if(d>max+1.5||p.clone().sub(rayo.origin).dot(rayo.direction)<0)continue;const k=rayo.distanceToPoint(p)/(.6+d*.05);if(k<mj){mj=k;mejor=p;}}
  return mejor;
}
// Runas de trazo corto. Se pueden hacer por partes, y el poder queda cargado hasta que lo dispares
const RUNA={
  fuego:[[-.22,-.18],[0,.26],[.22,-.18]],
  rayo:[[-.2,.26],[.18,.03],[-.16,-.24]],
  tierra:[[-.25,.2],[0,-.26],[.25,.2]],
  mistico:[[-.26,.14],[.26,.14],[0,-.26]],
  hielo:[[-.27,0],[.27,0],[0,.28]],
  vacio:[[.24,.18],[-.24,.18],[-.24,-.2],[.24,-.2]],
  viento:[[-.24,-.24],[.24,-.06],[-.16,.12],[.08,.28]],
  luz:[[0,.28],[0,-.26],[.27,.02]],
  dragon:[[-.28,.2],[0,.06],[.06,-.2],[.28,-.06]],
  agua:[[-.28,-.06],[-.06,.16],[.12,-.14],[.3,.08]],
  veneno:[[0,.24],[-.24,-.12],[.24,-.12]],
  planta:[[0,-.28],[0,.1],[-.24,.26]]
};
function soltarRuna(m){if(m.runa){scene.remove(m.runa.g);m.runa=null;}}
function usar(m,gatillo){
  const tipo=m.poder,cab=cabeza(),pulsa=gatillo&&!m.antes,ahora=performance.now();
  if(m.listo){ // cargado: apunta y toca el gatillo; mantenlo para dirigirlo
    m.aro.scale.setScalar(1.25+Math.sin(ahora/120)*.12);if(Math.random()<.2)chispas(posMano(m),COLOR[tipo],1,.8,.03,0);
    if(!pulsa)return;
    const p=posMano(m),h=lanzarHechizo(tipo,p,m.apunte?m.apunte.clone():p.clone().addScaledVector(apunta(m),20),false,manos.indexOf(m));
    sello(tipo,p.clone().addScaledVector(apunta(m),.42),apunta(m),.34,.42);soltarPoder(m);m.guiando=h;pulso(m,1,90);0;0;return;
  }
  if(pulsa){
    soltarRuna(m);
    const g=new THREE.Group(),pts=RUNA[tipo].map(([x,y])=>new V(x,y-.1,-.52));
    const nodos=pts.map(q=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.02,10,8),basico(COLOR[tipo]));o.position.copy(q);g.add(o);return o;});
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.7})));
    g.rotation.y=giroCuerpo();scene.add(g);
    m.runa={g,pts,nodos,n:m.prog&&ahora-m.prog.t<12000?m.prog.n:0,antes:[null,null]};
    for(let i=0;i<m.runa.n;i++)nodos[i].material=basico('#ffffff');
  }
  const u=m.runa;if(!u)return;
  u.g.position.copy(cab);
  manos.forEach((o,i)=>{
    if(!o.pad||(o!==m&&o.red))return; // la otra mano puede colgarse sin estorbar
    const rel=posMano(o).sub(cab),prev=u.antes[i]||rel;u.antes[i]=rel;
    while(u.n<u.pts.length){
      const meta=u.pts[u.n].clone().applyAxisAngle(ARRIBA,u.g.rotation.y);
      if(!(rel.distanceTo(meta)<.19||(prev.distanceTo(rel)>.001&&new THREE.Line3(prev,rel).closestPointToPoint(meta,true,new V()).distanceTo(meta)<.19)))break;
      const q=u.nodos[u.n];q.material=basico('#ffffff');q.scale.setScalar(.7);
      chispas(meta.add(cab),COLOR[tipo],7,2,.035,0);pulso(o,.6,40);son('runa',null,1,1+u.n*.07);u.n++;
    }
  });
  m.aro.scale.setScalar(.6+u.n/u.pts.length);
  if(u.n>=u.pts.length){
    m.listo=true;soltarRuna(m);m.selloL?.fin();{const e=tipo;m.selloL=sello(e,posMano(m),apunta(m),.2,1e6,COLOR[e],o=>{if(!m.poder||!m.listo){m.selloL?.fin();m.selloL=null;return;}const d=apunta(m);o.position.copy(posMano(m)).addScaledVector(d,.2);o.quaternion.setFromUnitVectors(new V(0,0,1),d);});}manos.forEach(k=>pulso(k,1,160));son('poder_listo');chispas(posMano(m),COLOR[tipo],30,4,.05,0);avisar(NOMBRE[tipo]+': ¡listo!');return;
  }
  u.nodos[u.n].scale.setScalar(2+Math.sin(ahora/90)*.4);
  if(!gatillo){m.prog={n:u.n,t:ahora};soltarRuna(m);}
}

