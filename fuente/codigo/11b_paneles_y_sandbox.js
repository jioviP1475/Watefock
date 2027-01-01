const E=800,panel={g:new THREE.Group(),modo:null,sobre:-1,celdas:[],w:1400,h:896,pag:0};
const tuto={on:false,i:0,t:0,hecho:false,ini:new V(),marca:0};
panel.g.visible=false;scene.add(panel.g);
function crearPanel(){
  const v=panel.v=document.createElement('canvas');v.width=1400;v.height=896;panel.tex=new THREE.CanvasTexture(v);
  panel.plano=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:panel.tex,transparent:true,fog:false}));panel.iconos=new THREE.Group();panel.g.add(panel.plano,panel.iconos);
}
// ===== Sandbox por pestañas =====
const DESCB={municion:'Munición para el arma que llevas; si no, de pistola.',barrilfuego:'Barril de fuego: explota y deja llamas.',barrilhielo:'Barril de hielo: congela alrededor.',barrilrayo:'Barril eléctrico: descarga y electrifica el agua.',barrilveneno:'Barril tóxico: deja una nube venenosa.',bola:'Bola gigante: empújala y arrolla lo que haya.',canon:'Cañón humano: asómate a la boca y mira a dónde volar.',capsula:'Cae del cielo con 3 objetos y una fruta.',auto:'Un auto: levántalo, márcalo con el imán o hazlo explotar.',arbol:'Árbol con fruta. Reacciona como planta.',muro:'Pared de edificio para cubrirte.',cajas:'Torre de cajas: quítale la base y se derrumba.',edificio:'Edificio pequeño para demoler.',charco:'Agua: prueba rayo, hielo o fuego encima.',expchica:'Explosión de prueba a 9 metros.',expgrande:'Explosión grande a 14 metros.',derribar:'Derrumba el edificio que miras.',goma:'Charco elástico: salta encima.'};
const probar={a:'fuego',b:'agua',inv:false,balas:false};
const TABS=[
  ['Poderes',()=>[...ELEM.map(e=>({k:'poder',t:e,n:NOMBRE[e],c:COLOR[e],d:DESC[e]})),{k:'runas',n:'Trazar runas: '+(conRunas?'sí':'no'),c:'#9aa4b8',d:'Con runas practicas el dibujo; sin runas salen listos.'}]],
  ['Armas',()=>[...Object.entries(NARMA).map(([t,n])=>({k:'arma',t,n,c:'#ff8a1f',d:DESC[t]})),{k:'disco',t:'disco',n:'Disco de luz',c:colorDisco(),d:DESC.disco},{k:'guante',t:'guante',n:'Guantes',c:'#e8333f',d:DESC.guante},{k:'alas',t:'alas',n:'Alas',c:'#ffffff',d:DESC.alas},{k:'vaciar',n:'Vaciar las manos',c:'#9aa4b8',d:'Suelta todo lo que llevas.'}]],
  ['Objetos',()=>[...Object.entries(NUEVO).map(([t,o])=>({k:'arma',t,n:o.n,c:o.c,d:o.d})),{k:'fruta',t:'fruta',n:'Fruta',c:'#e8334f',d:DESC.fruta},{k:'pon',t:'capsula',n:'Pedir cápsula',c:'#39d5ff',d:DESCB.capsula}]],
  ['Habilidades',()=>Object.entries(HAB).map(([t,o])=>({k:'hab',t,n:o.n,c:o.c,d:'La pone en la mano que apunta. '+o.d}))],
  ['Combos',()=>[...ELEM.map(e=>({k:'cA',t:e,n:ELNOM[e],c:COLOR[e],on:probar.a===e,fila:0})),...ELEM.map(e=>({k:'cB',t:e,n:ELNOM[e],c:COLOR[e],on:probar.b===e,fila:1,off:e===probar.a}))]],
  ['Colocar',()=>[['auto','Auto','#7dffe0'],['arbol','Árbol','#7fd05a'],['muro','Muro','#d8a860'],['cajas','Torre de cajas','#c08a3e'],['edificio','Edificio','#8f9ad0'],['charco','Charco de agua','#4fb8e8'],['goma','Charco de goma','#ff9ae8'],['barrilfuego','Barril de fuego','#ff6a1a'],['barrilhielo','Barril de hielo','#8fe8ff'],['barrilrayo','Barril eléctrico','#ffe14f'],['barrilveneno','Barril tóxico','#a6e22e'],['bola','Bola gigante','#e8433f'],['canon','Cañón humano','#f0b43a'],['capsula','Cápsula','#39d5ff'],['municion','Caja de munición','#ffd27a'],['expchica','Explosión chica','#ff8a1f'],['expgrande','Explosión grande','#ff5a1a'],['derribar','Derribar edificio','#b0a89c']].map(([t,n,c])=>({k:'pon',t,n,c,d:DESCB[t]}))],
  ['Del universo',()=>Object.entries(INGENIOS).map(([t,D])=>({k:'pon',t:'ig:'+t,n:D.n,c:D.c,d:MUNDOS[D.w].n+': '+D.ayuda+'.'}))],
  ['Pruebas',()=>[{k:'nbots',n:'Enemigos: '+(botsOn?modoBots.n:0),c:'#ff5264',d:'Cuántos enemigos hay en la ciudad.'},{k:'quietos',n:'Se mueven: '+(modoBots.quietos?'no':'sí'),c:'#ff5264',d:'Quietos sirven de blanco para medir el daño.'},{k:'manso',n:'Atacan: '+(modoBots.manso?'no':'sí'),c:'#ff5264',d:'Se mueven sin hacerte daño.'},{k:'traer',n:'Traer enemigos',c:'#ff5264',d:'Los pone delante de ti.'},{k:'tiros',n:'Dispárame',c:'#5ad0ff',d:'6 disparos seguidos para probar escudos y barreras.'},{k:'hechizome',n:'Hechizo contra mí',c:'#5ad0ff',d:'Tres bolas de fuego para reflejar, absorber o atrapar.'},{k:'herirme',n:'Recibir 80 de daño',c:'#ff7a9a',d:'Para probar curación, frutas, tambor y santuario.'},{k:'inmortal',n:'Invencible: '+(probar.inv?'sí':'no'),c:'#8dffb0',d:'La vida no baja.'},{k:'balas',n:'Reserva infinita: '+(probar.balas?'sí':'no'),c:'#ffd27a',d:'Recargas sin gastar munición. Los cargadores se siguen vaciando.'},{k:'vida',n:'Todo al máximo',c:'#8dffb0',d:'Vida, maná, frascos y recargas.'}]],
  ['Mundo',()=>[...MUNDOS.map((M,i)=>({k:'aMundo',i,n:M.n,c:M.c,on:mundo.i===i,d:M.lema+'.'})),{k:'autoM',n:'Cambio automático: '+(mundo.auto?'sí':'no'),c:'#ff4fd8',d:'Un evento distinto cada minuto.'},...Object.entries(EVENTO).map(([t,e])=>({k:'evento',t,n:e.n,c:'#c9a0ff',d:{fractura:'Se rasga el aire y el otro universo sale en todas direcciones.',marea:'Una cortina de energía cruza la ciudad de lado a lado.',estrella:'Cae del cielo y su impacto cambia todo.',implosion:'El universo actual se encoge hasta desaparecer.',choque:'Dos universos comparten la ciudad durante 10 segundos.',burbuja:'Un pedazo de otro universo con botín, durante 20 segundos.'}[t]})),{k:'luna',n:'Gravedad lunar',c:'#9fd0ff',d:'10 segundos de saltos enormes.'},{k:'saltarin',n:'Suelo saltarín',c:'#ff9ae8',d:'10 segundos rebotando.'},{k:'pianos',n:'Lluvia de pianos',c:'#ffe14f',d:'Cuidado con la cabeza.'},{k:'limpiar',n:'Limpiar lo creado',c:'#9aa4b8',d:'Quita objetos, zonas y efectos. No arregla la ciudad.'},{k:'ronda',n:'Reiniciar todo',c:'#ff8a1f',d:'Ciudad, objetos y vida como al empezar.'}]]
];
panel.tab=0;
const VENTANA=['modos','pausa','inventario','guia','objetos','sonido'];
function montar(modo){
  panel.modo=modo;let L=[];const col=(l,x0,y0,w,h,n,dx=12,dy=12)=>l.map((c,i)=>({...c,x:x0+(i%n)*(w+dx),y:y0+Math.floor(i/n)*(h+dy),w,h})),libre=!con||!invitado,C=conf.par;
  if(modo==='objetos'){
    panel.w=1400;panel.h=896;L=TABS.map(([n],i)=>({k:'tab',i,n,c:i===panel.tab?'#ffe27a':'#46506f',on:i===panel.tab,x:16+i*(1370/TABS.length),y:78,w:1370/TABS.length-6,h:58,tab:1}));const T=TABS[panel.tab],l=T[1]();
    if(T[0]==='Combos'){L.push(...l.map((c,i)=>{const j=i%12;return {...c,x:16+(j%6)*229,y:(c.fila?452:188)+Math.floor(j/6)*108,w:217,h:96};}));const k=claveCombo(probar.a,probar.b);L.push({k:'combo',n:k?'Crear: '+COMBO[k].n:'Elige dos distintos',c:'#ffe27a',x:16,y:700,w:675,h:86,off:!k,g:1},{k:'zonaA',n:'Dejar solo '+ELNOM[probar.a],c:COLOR[probar.a],x:703,y:700,w:332,h:86},{k:'manosAB',n:'Un poder en cada mano',c:'#7fe9ff',x:1047,y:700,w:332,h:86});}
    else {const n=l.length>12?7:6;L.push(...col(l,16,154,n===7?186:217,l.length>14?172:198,n,12,12));}
    L.push({k:'salirSandbox',n:'Salir del sandbox',c:'#ff8a1f',x:16,y:810,w:300,h:70,off:!mando0()},{k:'cerrar',n:'Cerrar',c:'#7fe9ff',x:1084,y:810,w:300,h:70});
  }else if(modo==='modos'){
    panel.w=1400;panel.h=896;L=Object.entries(MODOS).map(([t,o],i)=>({k:'jugar',t,n:o.n,c:o.c,x:24+i*454,y:118,w:444,h:440,carta:1}));
    const m=MODOS.equipos.metas,q=[{k:'pDur',n:'Duración: '+DURS[C.dur]+' min',c:'#7fe9ff'},{k:'pMeta',n:'Meta: '+['corta','normal','larga'][C.meta],c:'#7fe9ff'},{k:'pBots',n:'Completar con bots: '+(C.bots?'sí':'no'),c:'#7fe9ff'},{k:'pDif',n:'Bots: '+DIF[C.dif].n,c:'#7fe9ff'}];L.push(...col(q,24,608,329,82,4,12,12));
    L.push({k:'aSandbox',n:con?'Sandbox con amigos':'Sandbox',c:'#37b24d',x:24,y:760,w:444,h:92,off:!libre},{k:'vertuto',n:'Tutorial',c:'#ffe27a',x:478,y:760,w:444,h:92,off:!!con},{k:'cerrar',n:'Esperar en la sala',c:'#9aa4b8',x:932,y:760,w:444,h:92});
  }else if(modo==='explica'){panel.w=1200;panel.h=640;L=[];}
  else if(modo==='fin'){panel.w=1000;panel.h=820;L=libre?[{k:'jugar',t:partida.modo,n:'Revancha',c:'#8dffb0',x:28,y:716,w:300,h:80},{k:'modos',n:'Cambiar de modo',c:'#3a9bff',x:350,y:716,w:300,h:80},{k:'finCerrar',n:'Terminar',c:'#9aa4b8',x:672,y:716,w:300,h:80}]:[];}
  else if(modo==='sonido'){panel.w=900;panel.h=896;const f=[['vol','General'],...Object.entries(CATS).map(([k,[n]])=>[k,n])];L=[];f.forEach(([k,n],i)=>{const y=92+i*66;L.push({k:'sMenos',t:k,n:'–',c:'#9aa4b8',x:470,y,w:90,h:56},{k:'sMas',t:k,n:'+',c:'#7fe9ff',x:780,y,w:90,h:56});});L.push({k:'sNormal',n:'Valores normales',c:'#ffe27a',x:30,y:800,w:410,h:72},{k:'volver',n:'Volver',c:'#9aa4b8',x:460,y:800,w:410,h:72});}
  else if(modo==='pausa'){panel.w=900;panel.h=896;L=col([{k:'cerrar',n:'Continuar',c:'#7fe9ff'},partida.on&&partida.fase!=='fin'?{k:'acabar',n:'Terminar partida',c:'#ff8a1f',off:!libre}:{k:'ronda',n:'Reiniciar ciudad',c:'#ff8a1f',off:!libre},sandbox?{k:'salirSandbox',n:'Salir del sandbox',c:'#ff8a1f',off:!mando0()}:{k:'modos',n:'Elegir modo',c:'#3a9bff',off:!libre},sandbox?{k:'verobj',n:'Herramientas',c:'#37b24d'}:{k:'versonido',n:'Sonido',c:'#ff9ae8'},{k:'verinv',n:'Inventario',c:'#a43cff',off:bloqueado()},{k:'verguia',n:'Guía de objetos',c:'#ffe27a'},{k:'vertuto',n:'Ver tutorial',c:'#ffe27a',off:!!con||partida.on},sandbox?{k:'versonido',n:'Sonido',c:'#ff9ae8'}:null,
      {k:'giro',n:'Giro: '+(conf.giro?conf.giro+' grados':'suave'),c:'#9aa4b8'},{k:'graf',n:'Gráficos: '+CAL[conf.graf].n,c:'#ff9ae8'},{k:'asist',n:'Ayuda de telaraña: '+['no','suave','alta'][conf.asist],c:'#39d5ff'},{k:'angA',n:'Ángulo del arma: '+(conf.angA??12)+'°',c:'#ffb04a'},{k:'hap',n:'Vibración: '+(conf.hap?conf.hap>.6?'fuerte':'sutil':'no'),c:'#39d5ff'},{k:'vineta',n:'Reducir mareo: '+(conf.vineta?'sí':'no'),c:'#9aa4b8'},hayP12?{k:'p12',n:'Armas de fuego: '+(usaP12()?'nuevas':'anteriores'),c:'#ffb04a'}:null,{k:'salir',n:'Salir de VR',c:'#ff6a7a'}].filter(Boolean),30,114,414,96,2);}
  else if(modo==='inventario'){panel.w=1080;panel.h=600;L=[...inv.map((o,i)=>({k:'casilla',i,n:fichaInv(o).n,sub:o?DESC[o.tipo]||fichaInv(o).t:'Abre el anillo con B o Y y toca una casilla',c:o?fichaInv(o).c:'#46506f',x:30+i*345,y:110,w:330,h:270})),
      ...inv.map((o,i)=>({k:'tirar',i,n:o?'Tirar':'',c:'#ff6a7a',x:30+i*345,y:392,w:330,h:70,off:!o})),{k:'volver',n:'Volver',c:'#9aa4b8',x:30,y:490,w:500,h:80},{k:'cerrar',n:'Continuar jugando',c:'#7fe9ff',x:550,y:490,w:500,h:80}];}
  else if(modo==='guia'){panel.w=1300;panel.h=880;L=[{k:'pag',d:-1,n:'Anterior',c:'#9aa4b8',x:30,y:790,w:300,h:70,off:panel.pag===0},{k:'pag',d:1,n:'Siguiente',c:'#7fe9ff',x:350,y:790,w:300,h:70,off:panel.pag===GUIA.length-1},{k:'volver',n:'Volver',c:'#9aa4b8',x:970,y:790,w:300,h:70}];}
  else if(modo==='tutorial'){panel.w=940;panel.h=600;const u=tuto.i===PASOS.length-1;L=[{k:'tant',n:'Anterior',c:'#9aa4b8',x:24,y:508,w:176,h:70,off:tuto.i===0},{k:'tsig',n:u?'Terminar':'Siguiente',c:'#7fe9ff',x:212,y:508,w:220,h:70},{k:'taqui',n:'Traer aquí',c:'#ffe27a',x:444,y:508,w:220,h:70},{k:'tsaltar',n:'Saltar tutorial',c:'#ff8a1f',x:676,y:508,w:240,h:70}];}
  panel.celdas=L;panel.sobre=-1;
  if(!panel.plano)crearPanel();
  panel.plano.scale.set(panel.w/E,panel.h/E,1);panel.tex.repeat.set(panel.w/1400,panel.h/896);panel.tex.offset.set(0,1-panel.h/896);
  panel.iconos.children.forEach(g=>g.visible=false);panel.iconos.visible=modo==='objetos';if(modo==='objetos')crearIconos();
  pintarPanel();
}
const centroCelda=i=>{const c=panel.celdas[i];return [(c.x+c.w/2-panel.w/2)/E,(panel.h/2-c.y-c.h/2)/E];};
const iconosHechos={};
function crearIconos(){
  const T=panel.tab;let G=iconosHechos[T];if(G){G.visible=true;return;}G=iconosHechos[T]=new THREE.Group();panel.iconos.add(G);
  panel.celdas.forEach((c,i)=>{
    const [x,y]=centroCelda(i);let o=null,r=[0,0,0];
    if(c.k==='poder')o=esfera(c.t,.04);
    else if(c.k==='arma'){o=modelo(c.t);r=c.t==='tabla'?[1.05,.0,.5]:[.25,NUEVO[c.t]?.6:Math.PI/2,0];}
    else if(c.k==='guante'||c.k==='alas')o=modelo(c.t);
    else if(c.k==='fruta')o=frutas[0].obj.clone();
    else if(c.k==='disco'){const d=mallaDisco();d.pintar(NEON[0]);d.g.visible=true;scene.remove(d.g);o=d.g;r=[1.1,0,0];}
    else if(c.k==='pon'&&c.t.startsWith('barril')){o=ligero(.62,()=>modeloBarril(c.t.slice(6)));r=[.22,.45,0];}
    else if(c.k==='pon'&&c.t==='auto'){o=autoCopia();r=[.3,.6,0];}else if(c.k==='pon'&&c.t.startsWith('ig:')){o=INGENIOS[c.t.slice(3)].modelo();r=[.2,.5,0];}
    if(!o)return;
    // encaja en su recuadro, aplanado para que no salga del panel y con luz propia para que se vea de noche
    const s=[];o.traverse(q=>{q.visible=true;if(q.isSprite||q.isPoints)s.push(q);const f=q.geometry?.attributes.aFis;if(f){const n=q.geometry=q.geometry.clone(),A=n.attributes.aFis;for(let j=0;j<A.count;j++)A.setZ(j,Math.max(A.getZ(j),.17));}});s.forEach(q=>q.removeFromParent());o.position.set(0,0,0);
    const g=new THREE.Group(),v=new THREE.Group();v.add(o);v.rotation.set(...r);g.add(v);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(v),t=b.getSize(new V()),k=Math.min(c.w/E*.82/t.x,c.h/E*.56/t.y);v.position.copy(b.getCenter(new V()).multiplyScalar(-k));v.scale.setScalar(k);g.scale.z=.26;g.position.set(x,y+c.h/E*(c.k==='poder'?.06:.115),.016);G.add(g);
  });
}
// ---- Dibujos de cada modo ----
function persona(g,x,y,k,c){g.fillStyle=c;g.beginPath();g.arc(x,y-26*k,13*k,0,7);g.fill();redondo(g,x-15*k,y-10*k,30*k,34*k,12*k);g.fill();g.fillStyle='#ffffffcc';redondo(g,x-8*k,y-30*k,16*k,7*k,3*k);g.fill();g.strokeStyle=c;g.lineWidth=7*k;g.lineCap='round';for(const s of [-1,1]){g.beginPath();g.moveTo(x+s*13*k,y-2*k);g.lineTo(x+s*25*k,y+14*k);g.stroke();}}
function estrella(g,x,y,r,c,n=8){g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r*.45:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();}
function dibModo(g,t,x,y,w,h){
  g.save();redondo(g,x,y,w,h,18);g.clip();const f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#141a45');f.addColorStop(1,'#2a2f6e');g.fillStyle=f;g.fillRect(x,y,w,h);g.fillStyle='#0c1030';for(let i=0;i<9;i++){const a=w/9,q=h*(.30+.28*((i*37)%10)/10);g.fillRect(x+i*a+3,y+h*.78-q,a-6,q);}g.fillStyle='#1b2154';g.fillRect(x,y+h*.78,w,h);const k=h/230,cx=x+w/2,b=y+h*.80;
  if(t==='equipos'){[[-.40,.02],[-.29,.09],[-.18,.0]].forEach(([a,c])=>persona(g,cx+a*w,b+c*h,1.15*k,COLEQ[0]));[[.40,.02],[.29,.09],[.18,.0]].forEach(([a,c])=>persona(g,cx+a*w,b+c*h,1.15*k,COLEQ[1]));estrella(g,cx,y+h*.55,42*k,'#ffe27a');estrella(g,cx,y+h*.55,22*k,'#ffffff');g.strokeStyle='#ffe27a';g.lineWidth=5*k;for(const s of [-1,1]){g.beginPath();g.moveTo(cx+s*46*k,y+h*.6);g.lineTo(cx+s*w*.14,y+h*.68);g.stroke();}}
  else if(t==='zonas'){[[-.32,'A',COLEQ[0]],[0,'B','#ffffff'],[.32,'C',COLEQ[1]]].forEach(([a,l,c],i)=>{const u=cx+a*w,v=b+h*.04;g.fillStyle=c+'33';g.beginPath();g.ellipse(u,v,58*k,20*k,0,0,7);g.fill();g.lineWidth=6*k;g.strokeStyle=c;g.stroke();const q=g.createLinearGradient(0,v-100*k,0,v);q.addColorStop(0,c+'00');q.addColorStop(1,c+'66');g.fillStyle=q;g.fillRect(u-56*k,v-100*k,112*k,100*k);g.fillStyle=c;g.font='900 '+46*k+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(l,u,v-122*k);if(i===0){persona(g,u-14*k,v-8*k,.95*k,c);persona(g,u+22*k,v-2*k,.95*k,c);}if(i===2)persona(g,u,v-6*k,.95*k,c);if(i===1){persona(g,u-26*k,v-6*k,.95*k,COLEQ[0]);persona(g,u+26*k,v-6*k,.95*k,COLEQ[1]);}});}
  else{[[-.38,0,0],[-.2,.09,1],[.02,-.02,2],[.21,.08,3],[.38,.0,4]].forEach(([a,c,i])=>persona(g,cx+a*w,b+c*h,1.15*k,COLJ[i]));[[-.29,.52],[-.09,.46],[.12,.47],[.3,.52]].forEach(([a,c],i)=>estrella(g,cx+a*w,y+h*c,(20+i%2*8)*k,'#ffe27a'));}
  g.restore();
}
const ICR=[(g,x,y,c)=>{estrella(g,x,y,30,c);estrella(g,x,y,14,'#ffffff');},(g,x,y,c)=>{g.strokeStyle=c;g.lineWidth=7;g.beginPath();g.arc(x,y,25,0,7);g.stroke();g.beginPath();g.moveTo(x-12,y+2);g.lineTo(x-2,y+12);g.lineTo(x+15,y-11);g.stroke();},(g,x,y,c)=>{g.strokeStyle=c;g.lineWidth=7;g.beginPath();g.arc(x,y,24,-1.2,4.4);g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(x+2,y-36);g.lineTo(x+22,y-22);g.lineTo(x+1,y-10);g.fill();}];
function parrafo(g,t,x,y,w,tam,alto,max=9){g.font=tam+'px sans-serif';let l='',n=0;for(const p of t.split(' ')){const q=l?l+' '+p:p;if(g.measureText(q).width>w&&l){g.fillText(l,x,y+n*alto);n++;l=p;if(n>=max)return n;}else l=q;}g.fillText(l,x,y+n*alto);return n+1;}
function redondo(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
// Mando dibujado con el botón que toca en amarillo
function mando(g,x,y,b){
  const on=k=>b.includes(k)?'#ffe14f':'#56628f',t=(s,a,c,l='left')=>{g.fillStyle=c;g.font='bold 21px sans-serif';g.textAlign=l;g.fillText(s,a[0],a[1]);};
  g.lineWidth=4;g.fillStyle='#2a3358';g.strokeStyle='#8a97c8';
  redondo(g,x-38,y-10,76,170,34);g.fill();g.stroke();g.beginPath();g.ellipse(x,y-30,72,56,0,0,7);g.fill();g.stroke();
  g.fillStyle=on('gatillo');redondo(g,x-34,y-112,68,34,14);g.fill();
  g.fillStyle=on('agarre');redondo(g,x+36,y+30,20,66,9);g.fill();
  g.fillStyle=on('stick');g.beginPath();g.arc(x-26,y-34,21,0,7);g.fill();
  g.fillStyle=on('ax');g.beginPath();g.arc(x+22,y-16,13,0,7);g.fill();g.fillStyle=on('by');g.beginPath();g.arc(x+34,y-48,13,0,7);g.fill();
  if(b.includes('gatillo'))t('GATILLO',[x,y-130],'#ffe14f','center');if(b.includes('agarre'))t('AGARRE',[x+64,y+66],'#ffe14f');
  if(b.includes('by'))t('B / Y',[x+80,y-56],'#ffe14f');if(b.includes('ax'))t('A / X',[x+80,y-16],'#ffe14f');if(b.includes('stick'))t('STICK',[x-82,y-36],'#ffe14f','right');
}
const GUIA=[['Poderes (1 de 2)',()=>ELEM.slice(0,6)],['Poderes (2 de 2)',()=>ELEM.slice(6)],['Armas',()=>Object.keys(NARMA)],['Otros objetos',()=>['disco','guante','alas','fruta']],['Objetos especiales',()=>Object.keys(NUEVO).map(k=>'o:'+k)],['Habilidades (1 de 2)',()=>Object.keys(HAB).slice(0,7).map(k=>'h:'+k)],['Habilidades (2 de 2)',()=>Object.keys(HAB).slice(7).map(k=>'h:'+k)],['Universos',()=>MUNDOS.map((_,i)=>'m:'+i)]];
const fichaG=k=>k[1]===':'?k[0]==='o'?NUEVO[k.slice(2)]:k[0]==='h'?{n:HAB[k.slice(2)].n,d:HAB[k.slice(2)].d,c:HAB[k.slice(2)].c}:{n:MUNDOS[k[2]].n,d:MUNDOS[k[2]].lema+'.',c:MUNDOS[k[2]].c}:{n:NARMA[k]||NOMBRE[k]||{guante:'Guantes',alas:'Alas',disco:'Disco de luz'}[k],d:DESC[k],c:COLOR[k]&&k!=='cohete'?COLOR[k]:'#ff8a1f'};
// Pinta los paneles nuevos; devuelve true si ya lo dibujó
function pintarPanel18(g,W,H,tit){
  const m=panel.modo;
  if(m==='objetos'){tit('Sandbox');if(TABS[panel.tab][0]==='Combos'){g.fillStyle='#b9c6ee';g.font='24px sans-serif';g.fillText('Primer elemento',20,166);g.fillText('Segundo elemento',20,430);}const c=panel.celdas[panel.sobre];g.fillStyle='#c9d4f6';g.textAlign='left';if(c&&c.d)parrafo(g,c.d,334,828,730,24,29,2);else{g.font='24px sans-serif';g.fillText(TABS[panel.tab][0]==='Colocar'||TABS[panel.tab][0]==='Del universo'?'Elige algo y colócalo con la mano. Para moverlo: apunta y mantén el agarre.':'Apunta y toca el gatillo. Clic al stick izquierdo: abrir y cerrar.',334,845);}return;}
  if(m==='modos'){tit('Elige un modo');g.fillStyle='#b9c6ee';g.font='25px sans-serif';g.textAlign='right';g.fillText(con?(Rs.length+1)+' personas en la sala':codigoSala&&par&&!par.destroyed?'Código de sala: '+codigoSala:'Jugarás con bots. Para invitar amigos, crea una sala antes de entrar',W-32,50);g.textAlign='left';g.font='25px sans-serif';g.fillText('Ajustes de la partida',30,588);return;}
  if(m==='explica'){const M=MODOS[partida.modo],eq=partida.modo!=='todos';g.textAlign='left';g.fillStyle=M.c;escribir(g,M.n,40,62,760,58);dibModo(g,partida.modo,40,112,520,330);
    M.reg.forEach((t,i)=>{const y=150+i*108;ICR[i](g,636,y+18,M.c);g.fillStyle='#ffffff';g.textAlign='left';parrafo(g,t,692,y+4,470,31,38,2);});
    g.fillStyle=eq?COLEQ[yo.eq]:COLJ[miId%6];redondo(g,40,470,520,130,18);g.fill();g.fillStyle='#0a0f28';g.textAlign='center';escribir(g,eq?'Eres del equipo '+NOMEQ[yo.eq].toUpperCase():'Eres '+COLNOM[miId%6].toUpperCase(),300,536,480,44);
    g.fillStyle='#1f274f';redondo(g,590,470,390,130,18);g.fill();g.fillStyle='#ffe27a';escribir(g,'Meta: '+partida.meta+' '+M.u,785,510,360,32);g.fillStyle='#ffffff';escribir(g,'o el mejor en '+Math.round(partida.dur/60)+' minutos',785,560,360,28);
    g.fillStyle='#ffffff';g.beginPath();g.arc(1084,535,64,0,7);g.fill();g.fillStyle='#0a0f28';g.font='900 78px sans-serif';g.fillText(String(Math.max(1,Math.ceil(partida.t))),1084,540);return;}
  if(m==='fin'){const P=partida,eq=P.modo!=='todos',c=P.eqG==null?'#ffe27a':eq?COLEQ[P.eqG]:'#ffe27a';g.fillStyle=c;redondo(g,0,0,W,112,26);g.fill();g.fillStyle='#0a0f28';g.textAlign='center';escribir(g,P.gana||'',W/2,58,W-60,58);
    if(eq){g.font='900 60px sans-serif';g.fillStyle=COLEQ[0];g.textAlign='right';g.fillText(String(Math.floor(P.pts[0])),W/2-40,166);g.fillStyle='#ffffff';g.textAlign='center';g.fillText('–',W/2,164);g.fillStyle=COLEQ[1];g.textAlign='left';g.fillText(String(Math.floor(P.pts[1])),W/2+40,166);}
    const y0=eq?222:160;g.font='24px sans-serif';g.fillStyle='#b9c6ee';g.textAlign='center';g.fillText('Eliminaciones',670,y0);g.fillText('Caídas',870,y0);
    tabla0().slice(0,7).forEach((q,i)=>{const y=y0+24+i*66,yoS=q.id===miId;g.fillStyle=yoS?'#3b4c9c':i%2?'#ffffff0c':'#ffffff18';redondo(g,28,y,W-56,58,12);g.fill();g.fillStyle=eq?COLEQ[q.eq]:q.id>=100?'#9aa4b8':COLJ[q.id%6];redondo(g,40,y+9,40,40,10);g.fill();g.fillStyle='#ffffff';g.textAlign='left';escribir(g,(i+1)+'.  '+(yoS?'Tú':nombreDe(q.id)),100,y+31,440,32);g.textAlign='center';g.font='bold 34px sans-serif';g.fillText(String(q.b),670,y+31);g.fillText(String(q.m),870,y+31);});
    if(con&&invitado){g.fillStyle='#ffe27a';g.textAlign='center';g.font='30px sans-serif';g.fillText('El anfitrión elige qué sigue',W/2,756);}return;}
  if(m==='sonido'){tit('Sonido');['vol',...Object.keys(CATS)].forEach((k,i)=>{const y=92+i*66,v=k==='vol'?conf.vol:conf.mez[k];g.fillStyle='#ffffff';g.textAlign='left';escribir(g,k==='vol'?'General':CATS[k][0],40,y+30,400,k==='vol'?34:29);for(let j=0;j<6;j++){g.fillStyle=j<Math.round(v*4)?'#7fe9ff':'#2a3566';redondo(g,574+j*33,y+12,27,32,6);g.fill();}});}
}
function pintarCarta(g,c,on){const o=MODOS[c.t];g.fillStyle=on?'#34448e':'#1b2250';redondo(g,c.x,c.y,c.w,c.h,20);g.fill();g.lineWidth=on?7:4;g.strokeStyle=on?'#ffffff':c.c;g.stroke();dibModo(g,c.t,c.x+14,c.y+14,c.w-28,236);g.textAlign='center';g.fillStyle=c.c;escribir(g,o.n,c.x+c.w/2,c.y+292,c.w-30,38);g.fillStyle='#ffffff';parrafo(g,o.l+'.',c.x+c.w/2,c.y+338,c.w-40,27,33,2);g.fillStyle='#b9c6ee';g.font='24px sans-serif';g.fillText('Meta: '+o.metas[conf.par.meta]+' '+o.u,c.x+c.w/2,c.y+396);}
function pintarCelda18(g,c,on){const px=c.x+c.w/2,py=c.y+c.h/2;if(c.tab){escribir(g,c.n,px,py+5,c.w-12,27);return true;}
  if(panel.modo==='objetos'&&c.d!==undefined){const ic=['poder','arma','guante','alas','disco','fruta'].includes(c.k)||c.k==='pon'&&(c.t==='auto'||c.t.startsWith('barril')||c.t.startsWith('ig:'));if(c.k==='hab')iconoHab(g,c.t,px,c.y+c.h*.42,40,c.c);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffff';if(ic||c.k==='hab')escribir(g,c.n,px,c.y+c.h*.86,c.w-14,26);else{const p=c.n.split(' '),l=[];let q='';g.font='bold 27px sans-serif';for(const w of p){const z=q?q+' '+w:w;if(g.measureText(z).width>c.w-22&&q){l.push(q);q=w;}else q=z;}l.push(q);l.slice(0,3).forEach((t,i,a)=>escribir(g,t,px,py+8+(i-(a.length-1)/2)*33,c.w-16,27));}return true;}
  return false;}
// ---- Acciones ----
const delante=(d,sub=0)=>{const c=cabeza(),v=new V(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo()),w=rayar(c,v,d),l=w?Math.max(2.4,w.distance-1.6):d;return suelo(c.addScaledVector(v,l)).add(new V(0,sub,0));};
const autosX=[];
const ponerAuto=comoCosa('Auto',function(p,c=PARED[Math.floor(Math.random()*PARED.length)],an=Math.abs(Math.cos(giroCuerpo()))>.7){pinturaAuto=true;for(const [a,y,b,w,h,d,k,o] of COCHE(c)){const q=caja(p.x+(an?a:b),p.y+y,p.z+(an?b:a),an?w:d,h,an?d:w,k,false,true,true);if(o.r)q.red=planta(p.x+(an?a:b),p.z+(an?b:a),an?w:d,an?d:w,{r:o.r});if(o.g)q.rueda=1;}pinturaAuto=false;const e={el:'gasolina',p:p.clone().setY(0),r:2,extra:true};entorno.push(e);autosX.push(e);});
function colocarCosa(t){
  const an=giroCuerpo(),az9=n=>Math.floor(Math.random()*n),d={c:t,an:+an.toFixed(3),n:az9(9)};let p;
  if(t==='capsula')return soltarCapsula(delante(7));if(t==='municion')return soltarBalas(delante(3),manos.map(m=>m.arma?.tipo).find(k=>FUEGO[k])||'pistola');if(t==='charco')return crearZona('agua',delante(8),3.6);
  if(t.startsWith('ig:')){const k=t.slice(3),D=INGENIOS[k];p=delante({burbuja:8,aro:6,nodo:4,liana:6}[k]||4.2);p.y+=D.copiaY||0;d.an=k==='nodo'?Math.round((Math.atan2(-Math.cos(an),-Math.sin(an))/1.5708))*1.5708:Math.round((an+Math.PI)/1.5708)*1.5708;d.id='x'+TOK+'_'+(++nIng);}
  else p=delante(t==='bola'?5:t==='canon'?4:t==='expgrande'?14:t==='edificio'?13:8);
  if(t.startsWith('barril')||t==='bola')d.id=(t==='bola'?'g':'b')+TOK+'x'+(++nCap);
  if(t==='auto')d.e=Math.abs(Math.cos(an))>.7?1:0;
  if(t==='derribar'){const o=cabeza(),q=new V(0,0,-1).applyAxisAngle(ARRIBA,an),w=rayar(o.setY(1.6),q,60)||null,e=w&&w.caja.edif||[...new Set(cajas.map(b=>b.edif).filter(Boolean))].sort((a,b)=>Math.hypot((a.min.x+a.max.x)/2-o.x,(a.min.z+a.max.z)/2-o.z)-Math.hypot((b.min.x+b.max.x)/2-o.x,(b.min.z+b.max.z)/2-o.z))[0];if(!e){avisar('No hay edificios cerca');return;}const y=e.min.y+1.6,r=Math.max(4,(e.max.x-e.min.x)*.52);let i=0;for(const x of [.22,.78])for(const z of [.22,.78]){const q=new V(e.min.x+(e.max.x-e.min.x)*x,y,e.min.z+(e.max.z-e.min.z)*z);luego(.15+i++*.22,()=>{explosion(q,'#ffb04a',4);romper(q,r);enviar({t:'x',p:A2(q),r});});}return;}
  d.p=F3(p.toArray());enviar({t:'sb',pon:d});ponerCosa(d,true);
}
const puestas=[];
function ponerCosa(d,mia){
  if(d.h){quitarHecha(d.h);ocupadas.delete(d.h);const i=puestas.findIndex(q=>q.h===d.h);if(i>=0)puestas.splice(i,1);}
  const L=[cajas,cosas,canones,ingenios,entorno,objHab,OBJ],n=L.map(l=>l.length);crearCosa(d,mia);if(!d.h)return;
  const [cj,co,ca,ig,en,ob,gr]=L.map((l,i)=>l.slice(n[i]));gr.forEach(g=>g.h=d.h);hechas.set(d.h,{d,cj,co,ca,ig,en,ob,caja:null});
}
function crearCosa(d,mia){
  const t=d.c,p=new V().fromArray(d.p),an=d.an;if(!/^exp/.test(t)){puestas.push(d);if(puestas.length>80)puestas.shift();}
  if(t.startsWith('ig:')){const k=t.slice(3);if(ingenios.some(q=>q.id===d.id))return;crearIngenio(k,p,an,1,true,{id:d.id,...(k==='puerta'?{par:0,col:new THREE.Color(COLP[0])}:k==='globo'?{col:new THREE.Color(COLG[d.n%5])}:{})});}
  else if(t.startsWith('barril'))crearBarril(t.slice(6),p,true,d.id);else if(t==='bola')crearBola(p,true,undefined,d.id);else if(t==='canon')crearCanon(p.x,p.z,an,true).g.position.y=p.y;
  else if(t==='auto')ponerAuto(p,PARED[d.n%PARED.length],!!d.e);else if(t==='arbol'){son('revela',p);arbolTemporal(p,7200);if(mia&&!d.mv)for(const l of [-1,1])frutaExtra(p.clone().add(new V(l*.9,1.3,.5)));} // en el Sandbox el árbol y el muro se quedan hasta que los quites
  else if(t==='muro'){const c=Math.abs(Math.cos(an))>.7;Object.assign(caja(p.x,p.y+1.7,p.z,c?4.4:.7,3.4,c?.7:4.4,'#b5533c',true,true,true),{temporal:true});emitir('tierra',p.clone().setY(p.y+.4),8,5);son('muralla',p,.6);}
  else if(t==='cajas'){const C=['#8b5a2b','#c08a3e','#6b4a2b'];for(let y=0;y<5;y++)for(let i=0;i<(y<3?3:2);i++)for(let j=0;j<2;j++)caja(p.x+(i-1)*1.02+(y>=3?.5:0),p.y+.5+y,p.z+(j-.5)*1.02,1,1,1,C[(y+i+j)%3],false,true);}
  else if(t==='edificio')for(let y=0;y<3;y++)caja(p.x,p.y+1.5+y*3+(y?.0:0),p.z,6-y*.6,3,6-y*.6,PARED[d.n%PARED.length],true,true);
  else if(t==='goma')crearGoma(p,ARRIBA.clone());
  else if(t==='expchica'||t==='expgrande'){const g=t==='expgrande',q=p.clone().setY(p.y+1);luego(.35,()=>{explosion(q,'#ff6a1a',g?8:4.5);if(mia)golpeBase(q,g?7:3.5,g?55:35,new Set(),false,g?5:2.4);});}
}
// ===================================================================
//  SANDBOX · apuntar, colocar, tomar, mover y quitar
//  Del panel: gatillo coloca. Con la mano vacía: apunta a algo que pusiste, mantén el agarre y suéltalo donde quieras.
//  Palanca de esa mano: adelante y atrás aleja o acerca, a los lados gira. A o X: quitar.
// ===================================================================
const hechas=new Map(),ocupadas=new Map(),obra={m:null,t:'',d:null,modo:'',f:null,y:0,dis:8,p:new V(),vp:null,sel:null,selM:null,rev:0,x:false,paso:false};
const MEDIDA={auto:[2,1.55,4.1],arbol:[2.6,5.4,2.6],muro:[4.4,3.4,.7],cajas:[3.04,5,2.04],edificio:[6,9,6],charco:[7.2,.06,7.2],goma:[4.6,.2,4.6]};
const seColoca=t=>!!MEDIDA[t]||t.startsWith('barril')||t.startsWith('ig:')||t==='bola'||t==='canon';
const NOMC={auto:'Auto',arbol:'Árbol',muro:'Muro',cajas:'Torre de cajas',edificio:'Edificio',barrilfuego:'Barril de fuego',barrilhielo:'Barril de hielo',barrilrayo:'Barril eléctrico',barrilveneno:'Barril tóxico',bola:'Bola gigante',canon:'Cañón humano',charco:'Charco de agua',goma:'Charco de goma'};
const nomCosa=t=>t.startsWith('ig:')?INGENIOS[t.slice(3)].n:NOMC[t]||'Objeto';
const enCuadricula=t=>['auto','muro','cajas','edificio'].includes(t)||t==='ig:nodo'||t.startsWith('ig:')&&!!INGENIOS[t.slice(3)].solidos;
const alPiso=t=>t.startsWith('barril')||['arbol','canon','charco','goma','bola'].includes(t);
const r90=a=>Math.round(a/(Math.PI/2))*Math.PI/2;
// Giro que usa cada cosa a partir de hacia dónde mira quien la pone
const giroDe=(t,y)=>t==='ig:nodo'?r90(Math.atan2(-Math.cos(y),-Math.sin(y))):t.startsWith('ig:')?(enCuadricula(t)?r90(y+Math.PI):y+Math.PI):enCuadricula(t)?r90(y):y;
function fantasma(t,n){
  if(t.startsWith('barril'))return figura({k:'b',t:t.slice(6)});if(t==='bola')return figura({k:'o'});if(t==='canon')return figura({k:'cn'});if(t.startsWith('ig:'))return figura({k:'u',t:t.slice(3),par:0});
  const T=new V(...MEDIDA[t]),g=new THREE.Group(),mt=(c,o=.42)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false}),mi=[],P=(geo,c,x,y,z,o)=>{const q=new THREE.Mesh(geo,mt(c,o));q.position.set(x,y,z);g.add(q);mi.push(q);};
  if(t==='auto'){const a=autoCopia(PARED[n%PARED.length]);a.position.y=.62;const w=new THREE.Group();w.add(a);g.add(w);w.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(w),z=b.getSize(new V());if(z.x>z.z)w.rotation.y=Math.PI/2;w.position.y=-b.min.y;}
  else if(t==='arbol'){P(new THREE.CylinderGeometry(.2,.2,2.8,8),'#6b4a2b',0,1.4,0,.7);P(new THREE.IcosahedronGeometry(1.35,1),'#4f9a5a',0,3.8,0);}
  else if(t==='cajas')for(let y=0;y<5;y++)P(new THREE.BoxGeometry(y<3?3.04:2.04,.96,2.02),'#c08a3e',0,y+.5,0);
  else if(t==='edificio')for(let y=0;y<3;y++)P(new THREE.BoxGeometry(6-y*.6,3,6-y*.6),'#8f9ad0',0,1.5+y*3,0);
  else if(t==='charco'||t==='goma')P(new THREE.CylinderGeometry(T.x/2,T.x/2,.05,36),t==='goma'?'#ff9ae8':'#4fb8e8',0,.05,0,.55);
  else P(new THREE.BoxGeometry(T.x,T.y,T.z),'#c9694f',0,T.y/2,0);
  return {obj:g,T,mover(p,e=1,q){g.position.copy(p);g.quaternion.copy(q);},quitar(){g.removeFromParent();for(const q of mi){q.geometry.dispose();q.material.dispose();}}};
}
const obraV=(()=>{const g=new THREE.Group(),m=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:0x7dffe0,transparent:true,opacity:.95,fog:false})),t=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false,transparent:true,fog:false})),h=new THREE.Mesh(tubo,new THREE.MeshBasicMaterial({color:0x7dffe0,transparent:true,opacity:.6,fog:false}));m.renderOrder=11;t.renderOrder=12;h.frustumCulled=m.frustumCulled=false;g.add(m,t,h);g.visible=false;scene.add(g);return {g,m,t,h,n:''};})();
function rotuloObra(n,p,c='#7dffe0'){const t=obraV.t;if(obraV.n!==n+c){obraV.n=n+c;t.material.map=texturaTexto(n,c);t.material.needsUpdate=true;}const l=p.distanceTo(cabeza());t.visible=true;t.position.copy(p);t.scale.set(Math.max(.34,l*.30),Math.max(.0635,l*.056),1);esquivaMarcador(t);}
const _yO=new THREE.Quaternion();
function cajaObra(t,T,p,y,b=new THREE.Box3()){const a=giroDe(t,y),c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),k=t==='auto'&&Math.abs(Math.cos(y))>.7?[T.z,T.x]:t==='auto'?[T.x,T.z]:[c*T.x+s*T.z,s*T.x+c*T.z];b.min.set(p.x-k[0]/2,p.y,p.z-k[1]/2);b.max.set(p.x+k[0]/2,p.y+T.y,p.z+k[1]/2);return b;}
function empezarObra(m,t,d){
  if(obra.m)cancelarObra();const mv=!!d;if(!mv&&t!=='charco'&&t!=='goma'&&misObras()>=20){avisar('Ya pusiste 20 objetos: quita uno para poner otro');son('error');pulso(m,.3,60);return;}d=d||{c:t,y:giroCuerpo(),n:Math.floor(Math.random()*9)};
  Object.assign(obra,{m,t,d,modo:mv?'mano':'gatillo',y:d.y,f:fantasma(t,d.n),vp:null,x:true,paso:false});const T=obra.f.T;
  obra.dis=mv?Math.max(.8,new V().fromArray(d.p).setY(d.p[1]+T.y/2).distanceTo(posMano(m))):Math.max(4,Math.min(22,Math.max(T.x,T.z)*1.1+4));obra.lim=mv?obra.dis:22;holo(obra.f);scene.add(obra.f.obj);
  avisar(mv?'Suelta el agarre para dejarlo · A o X: quitar':'Gatillo: colocar · palanca: girar y alejar · A o X: cancelar');
}
const misObras=()=>[...hechas.keys(),...ocupadas.keys()].filter(h=>h.startsWith('s'+TOK+'_')&&(ocupadas.has(h)||quedaH(h))).length; // lo destruido no cuenta; lo que otro lleva en la mano, sí
function finObra(){if(obra.f)obra.f.quitar();obra.f=obra.m=obra.d=null;obra.t=obra.modo='';obraV.g.visible=false;}
// Dónde queda: sobre lo que apuntas, pegado a la pared o en el aire, siempre por fuera de los muros y nunca encima de ti
function apuntarObra(){
  const O=obra,T=O.f.T,o=posMano(O.m),d=apunta(O.m),b=cajaObra(O.t,T,_cero,O.y),hx=b.max.x,hz=b.max.z,k=Math.abs(d.x)*hx+Math.abs(d.z)*hz,w=rayar(o,d,O.lim+k),p=new V();
  if(w){const n=caraDe(w,d);p.copy(w.point);if(n.y>.6);else if(n.y<-.6)p.y-=T.y+.01;else{p.addScaledVector(n,Math.abs(n.x)*hx+Math.abs(n.z)*hz+.01);p.y-=T.y/2;}}else{p.copy(o).addScaledVector(d,O.dis);p.y-=T.y/2;}
  const c=cabeza();for(let i=0;i<60;i++){if(p.x-hx-.4>c.x||p.x+hx+.4<c.x||p.z-hz-.4>c.z||p.z+hz+.4<c.z||p.y>c.y+.35||p.y+T.y<c.y-1)break;const s=d.clone().setY(0);if(s.lengthSq()<.01)s.set(0,0,-1).applyAxisAngle(ARRIBA,giroCuerpo());p.addScaledVector(s.normalize(),.15);}
  const u=rayar(new V(p.x,Math.max(p.y,0)+Math.min(1.2,T.y*.5)+.3,p.z),ABAJO,60),y=u?u.point.y:0;if(alPiso(O.t)||p.y-y<1.1)p.y=y;p.x=THREE.MathUtils.clamp(p.x,-BORDE+hx+4,BORDE-hx-4);p.z=THREE.MathUtils.clamp(p.z,-BORDE+hz+4,BORDE-hz-4);
  return O.p.copy(p);
}
function dejarObra(){ // coloca lo que llevas y lo cuenta a los demás
  const O=obra,m=O.m,t=O.t,p=apuntarObra().clone(),y=O.y,d={...O.d,c:t,y:+y.toFixed(3),an:+giroDe(t,y).toFixed(4),p:F3(p.toArray())},mv=!!O.d.h;delete d.p0;finObra();pulso(m,.7,60);son('suelta',p);
  if(t==='charco'){crearZona('agua',p,3.6);return;}
  if(t==='auto')d.e=Math.abs(Math.cos(y))>.7?1:0;if(mv)d.mv=1;else if(t==='goma');else{d.h='s'+TOK+'_'+(++nCap);if(t.startsWith('barril')||t==='bola')d.id=(t==='bola'?'g':'b')+TOK+'x'+(++nCap);else if(t.startsWith('ig:')){d.p[1]=+(d.p[1]+(INGENIOS[t.slice(3)].copiaY||0)).toFixed(3);d.id='x'+TOK+'_'+(++nIng);}}
  if(mv&&t.startsWith('ig:'))d.p[1]=+(d.p[1]+(INGENIOS[t.slice(3)].copiaY||0)).toFixed(3);
  enviar({t:'sb',pon:d});ponerCosa(d,true);
}
function sacarPuesta(h){const i=puestas.findIndex(q=>q.h===h);if(i>=0)puestas.splice(i,1);}
function borrarObra(){const O=obra,h=O.d.h,m=O.m;finObra();pulso(m,.5,50);son('burbuja_pop');if(h){enviar({t:'sb',quita:h});sacarPuesta(h);avisar('Objeto quitado');}else avisar('Cancelado');}
function cancelarObra(){const d=obra.d;finObra();if(d?.h){const q={...d,p:d.p0||d.p,mv:1};delete q.p0;enviar({t:'sb',pon:q});ponerCosa(q,true);}} // si algo lo interrumpe, vuelve a donde estaba
const enteraH=H=>!H.cj.some(b=>b.ido)&&H.co.every(c=>cosas.includes(c)&&!c.fin)&&H.ca.every(c=>canones.includes(c))&&H.ig.every(q=>ingenios.includes(q)&&!(q.roto>0))&&(H.d.c!=='arbol'||H.ob.some(o=>objHab.includes(o)));
const quedaH=h=>{const H=hechas.get(h);return !H||!(H.cj.length&&H.cj.every(b=>b.ido))&&H.co.every(c=>cosas.includes(c)&&!c.fin);}; // para quien entra tarde: lo destruido no vuelve
function quitarHecha(h){
  const H=hechas.get(h);if(!H)return;hechas.delete(h);const l=(L,q)=>{const i=L.indexOf(q);if(i>=0)L.splice(i,1);return i>=0;};
  for(const o of H.ob)if(l(objHab,o))o.fin?.();for(const b of H.cj)if(!b.ido)quitarCaja(b);for(const c of H.co){c.fin=true;l(cosas,c);scene.remove(c.obj);}for(const c of H.ca){l(canones,c);scene.remove(c.g);}for(const q of H.ig)if(ingenios.includes(q))quitarIngenio(q);
  if(H.d.c==='auto')for(const e of H.en)e.usado=true;if(H.cj.length)derrumbar(new V().fromArray(H.d.p));
}
function cajaHecha(H){
  const t=H.d.c;if(H.ig[0]&&H.ig[0].ve)return cajaIngenio(H.ig[0]);if(t==='bola'){const c=H.co[0].obj.position,r=1.35;return new THREE.Box3(c.clone().subScalar(r),c.clone().addScalar(r));}
  if(H.caja)return H.caja;const T=t.startsWith('ig:')?new V(1.4,1.6,1.4):t.startsWith('barril')?new V(.7,1.02,.7):t==='canon'?new V(1.7,2.2,2.6):new V(...MEDIDA[t]);return H.caja=cajaObra(t,T,new V().fromArray(H.d.p),H.d.y);
}
const libreObra=m=>m.pad&&!m.arma&&!m.poder&&!m.disco&&!m.red&&!m.ing&&!m.habOn&&!m.apoyo&&!m.lleva&&!m.jala&&!m.jalaC&&!m.liana&&!m.guiando&&!manos.some(o=>o.arma?.foto);
function buscarObra(sola){ // qué objeto puesto señala cada mano vacía
  let mj=null;const R0=new THREE.Ray(),q=new V();for(const m of manos){if(sola&&m!==sola||!libreObra(m))continue;const o=posMano(m),d=apunta(m);R0.set(o,d);let w;for(const [h,H] of hechas){if(!enteraH(H)||H.d.c==='goma')continue;const b=cajaHecha(H),e=b.clone().expandByScalar(.06),l=e.containsPoint(o)?0:R0.intersectBox(e,q)?q.distanceTo(o):99;if(l>24||mj&&l>=mj.l)continue;if(w===undefined)w=rayar(o,d,26);if(w&&w.distance<l-.35&&!H.cj.includes(w.caja))continue;mj={h,H,m,l,b};}}
  obra.sel=mj;
}
function tomarObra(m){
  if(!sandbox||obra.m)return false;buscarObra(m);const s=obra.sel;if(!s)return false;const d={...s.H.d};if(s.H.d.c==='bola')d.p=F3(s.H.co[0].obj.position.clone().setY(s.H.co[0].obj.position.y-1.35).toArray());else if(d.c.startsWith('ig:'))d.p=[d.p[0],+(d.p[1]-(INGENIOS[d.c.slice(3)].copiaY||0)).toFixed(3),d.p[2]];
  enviar({t:'sb',toma:s.h});quitarHecha(s.h);empezarObra(m,d.c,d);obra.d.p0=s.H.d.p;pulso(m,.6,50);son('toma');return true;
}
function pasoObra(dt){
  const O=obra;if(!sandbox||muerto>0){if(O.m)sandbox?cancelarObra():finObra();obraV.g.visible=false;return;}
  if(!O.m){
    if(hechas.size&&(O.rev-=dt)<0){O.rev=.07;const a=O.sel?.h;buscarObra();if(O.sel&&O.sel.h!==a)roce(O.sel.m,.12,14);}
    const s=hechas.size&&O.sel&&hechas.has(O.sel.h)?O.sel:null;obraV.g.visible=!!s;if(!s)return;obraV.h.visible=false;const c=s.b.getCenter(new V()),t=s.b.getSize(new V());obraV.m.visible=true;obraV.m.position.copy(c);obraV.m.scale.copy(t).addScalar(.08);obraV.m.material.color.set('#7dffe0');rotuloObra(nomCosa(s.H.d.c)+' · mantén agarre',c.setY(Math.min(s.b.max.y+.28,cabeza().y+2.2)));return;
  }
  const m=O.m;if(!m.pad){cancelarObra();return;}
  const x=m.pad.axes[2]||0,z=m.pad.axes[3]||0;if(Math.abs(z)>.25&&Math.abs(z)>Math.abs(x))O.dis=THREE.MathUtils.clamp((O.lim>O.dis?Math.min(O.lim,posMano(m).distanceTo(O.p)):O.dis)*Math.exp(-z*1.6*dt),.8+Math.max(O.f.T.x,O.f.T.z)*.3,40),O.lim=O.dis;
  if(enCuadricula(O.t)){if(Math.abs(x)>.7&&!O.paso){O.paso=true;O.y-=Math.sign(x)*Math.PI/2;pulso(m,.3,25);}if(Math.abs(x)<.3)O.paso=false;}else if(Math.abs(x)>.3&&Math.abs(x)>=Math.abs(z))O.y-=x*2.2*dt;
  const p=apuntarObra(),T=O.f.T,y=O.y;O.vp=O.vp&&O.vp.distanceTo(p)<12?O.vp.lerp(p,1-Math.exp(-dt*20)):p.clone();
  const a=O.t==='auto'?(Math.abs(Math.cos(y))>.7?Math.PI/2:0):giroDe(O.t,y);O.f.mover(O.vp,1,_yO.setFromAxisAngle(ARRIBA,a));O.f.obj.visible=true;
  const b=cajaObra(O.t,T,O.vp,y),c=b.getCenter(new V());obraV.g.visible=obraV.m.visible=obraV.h.visible=true;obraV.m.position.copy(c);obraV.m.scale.copy(b.getSize(new V())).addScalar(.03);obraV.m.material.color.set(O.modo==='mano'?'#ffe27a':'#7dffe0');
  const h=posMano(m);estirar(obraV.h,h,c);obraV.h.scale.x=obraV.h.scale.z=.09;rotuloObra(O.modo==='mano'?'Suelta para dejar · A/X quita':'Gatillo coloca · A/X cancela',new V(c.x,Math.min(b.max.y+.28,cabeza().y+2.4),c.z),O.modo==='mano'?'#ffe27a':'#7dffe0');
  const q=boton(m,4);if(q&&!O.x){O.x=true;m.xHab=m.xAntes=true;borrarObra();return;}O.x=q;
  if(O.modo==='mano'&&!boton(m,1))dejarObra();
}
// Mensajes de los demás: si dos toman lo mismo a la vez se queda quien tiene el número menor
function obraRed(d){
  if(d.toma){if(obra.m&&obra.d?.h===d.toma){if(R.id>miId)return;const q=obra.d;finObra();avisar(nombreDe(R.id)+' lo tomó primero');son('error');ocupadas.set(d.toma,{d:{...q,p:q.p0||q.p},de:R.id});return;}const H=hechas.get(d.toma);if(H){ocupadas.set(d.toma,{d:H.d,de:R.id});quitarHecha(d.toma);}}
  if(d.quita){ocupadas.delete(d.quita);quitarHecha(d.quita);sacarPuesta(d.quita);}
}
function reponerDe(id){for(const [h,o] of [...ocupadas])if(o.de===id){ocupadas.delete(h);if(sandbox)ponerCosa(o.d,false);}}
function vaciarObra(){finObra();hechas.clear();ocupadas.clear();obra.sel=null;}
// retira un objeto de efecto y libera su geometría, salvo la que comparten todos
let GEOCOMUN=null;
function soltar(o){scene.remove(o);GEOCOMUN=GEOCOMUN||new Set([tubo,geoCaja,geoSello,geoRoca,geoEscama,geoPua,...geoGira,geoColmillo]);o.traverse(q=>{const g=q.geometry;if(g&&!g.comun&&!GEOCOMUN.has(g))g.dispose();});}
function limpiarCreado(){vaciarObra();[...zonas].forEach(z=>quitarZona(z));hechizos.forEach(h=>{h.fin?.();h.objs.forEach(soltar);});hechizos.length=0;proyectiles.forEach(q=>scene.remove(q.obj));proyectiles.length=0;manos.forEach(m=>{if(m.arma?.extra)vaciarMano(m);});limpiando=true;for(const o of [...objHab])o.fin?.();limpiando=false;objHab.length=0;cronos.length=volando.length=0;espera.length=0;
  temporales.forEach(t=>{scene.remove(t.o);if(cajas.includes(t.b))quitarCaja(t.b);});temporales.length=0;for(const b of cajas.filter(b=>b.trozo&&!b.edif&&!originales.some(o=>o.containsPoint(b.getCenter(new V())))))quitarCaja(b);autosX.forEach(e=>{const i=entorno.indexOf(e);if(i>=0)entorno.splice(i,1);});autosX.length=0;limpiarCosas();limpiarNuevos();limpiarSup();escombros.length=parts.length=0;avisar('Todo limpio');}
function tirosContraMi(n,hechizo){for(let i=0;i<n;i++)luego(.6+i*(hechizo?1.1:.55),()=>{const c=cabeza(),a=giroCuerpo()+(Math.random()-.5)*.7,o=c.clone().add(new V(-Math.sin(a)*13,.4,-Math.cos(a)*13)),d=c.clone().sub(o).normalize();if(rayar(o,d,12.4))o.copy(c).addScaledVector(d,-5);fogonazo(o,'#ff4d5e',4,8);if(hechizo){lanzar('fuego',o,d.multiplyScalar(14),true,false,true);const q=proyectiles[proyectiles.length-1];q.eqB=99;q.dano=25;son('lanza_fuego',o);}else{const b=new THREE.Mesh(balaGeo,matBalaE);b.position.copy(o);scene.add(b);balas.push({obj:b,vel:d.multiplyScalar(30),vida:2.5,ajena:true,hostil:true,eqB:99,dano:15});son('pistola',o);}});}
function salirSandbox(){if(mando0())enviar({t:'sb',on:0});tuto.on=false;sandbox=false;lunaT=reboteT=0;probar.inv=false;modoBots.quietos=modoBots.manso=false;mundo.auto=true;ronda();bots.forEach(revivir);}
function entrarSandbox(){if(mando0())enviar({t:'sb',on:1});cancelarPartida();sandbox=true;conRunas=false;botsOn=true;modoBots.manso=true;ronda();cartel.visible=true;} // los centinelas empiezan tranquilos: se activan en Pruebas › Atacan
// devuelve: true = sigue abierto (ya redibujó), 'cierra' = cerrar, false = no es mío
function elegir18(m,c){
  const k=c.k;
  if(k==='tab'){panel.tab=c.i;montar('objetos');return true;}
  if(k==='jugar'){if(sandbox)salirSandbox();if(partida.on)cancelarPartida();panel.g.visible=false;pausado=false;prepararPartida(c.t);return true;}
  if(k==='modos'){if(partida.on&&partida.fase!=='fin'){finDePartida();}cambiarPanel('modos');return true;}
  if(k==='salirSandbox'){salirSandbox();cambiarPanel('modos');return true;}
  if(k==='acabar'){finDePartida();cambiarPanel('modos');return true;}
  if(k==='finCerrar'){finDePartida();return 'cierra';}
  if(k==='aSandbox'){entrarSandbox();cambiarPanel('objetos');return true;}
  if(k==='pDur'){conf.par.dur=(conf.par.dur+1)%3;}else if(k==='pMeta'){conf.par.meta=(conf.par.meta+1)%3;}else if(k==='pBots'){conf.par.bots=!conf.par.bots;}else if(k==='pDif'){conf.par.dif=(conf.par.dif+1)%3;}
  if(k[0]==='p'&&['pDur','pMeta','pBots','pDif'].includes(k)){guardarConf();montar('modos');return true;}
  if(k==='versonido'){cambiarPanel('sonido');return true;}
  if(k==='sMenos'||k==='sMas'){const d=k==='sMas'?.25:-.25,q=c.t==='vol'?conf:conf.mez;q[c.t]=Math.max(0,Math.min(1.5,q[c.t]+d));guardarConf();ponerMezcla();montar('sonido');luego(0,()=>0);const MU={armas:'pistola',poderes:'lanza_fuego',impactos:'golpe',explosiones:'explosion',destruccion:'derrumbe',movimiento:'palma_piedra',interfaz:'elige',vol:'elige'};if(MU[c.t])son(MU[c.t]);return true;}
  if(k==='sNormal'){conf.vol=1;for(const q in conf.mez)conf.mez[q]=1;guardarConf();ponerMezcla();montar('sonido');return true;}
  if(k==='hab'){hab[m.lado==='left'?'left':'right']=c.t;recarga[c.t]=0;if(c.t==='fractura')hab.ulti=100;if(c.t==='elixir')hab.frascos=3;if(c.t==='cometa')hab.cometas=2;manos.forEach(o=>o.relojK='');avisar((m.lado==='left'?'X':'A')+': '+HAB[c.t].n);return 'cierra';}
  if(k==='cA'||k==='cB'){probar[k==='cA'?'a':'b']=c.t;if(probar.a===probar.b)probar.b=ELEM.find(e=>e!==probar.a);montar('objetos');return true;}
  if(k==='combo'){const q=claveCombo(probar.a,probar.b);if(q){const p=delante(9);luego(.3,()=>{enviar({t:'c',k:q,p:p.toArray(),i:-1,o:cabeza().toArray()});descubrir(q);efectoCombo(q,p,false);if(COMBO[q].z)crearZona(COMBO[q].z,p,3.4);});}return 'cierra';}
  if(k==='zonaA'){crearZona(probar.a,delante(8),3.6);return 'cierra';}
  if(k==='manosAB'){[probar.a,probar.b].forEach((t,i)=>{const o=manos.find(q=>q.lado===(i?'right':'left'))||manos[i];vaciarMano(o);cargarPoder(o,{tipo:t,obj:{},listo:true});});return 'cierra';}
  if(k==='pon'){if(seColoca(c.t))empezarObra(m,c.t);else colocarCosa(c.t);return 'cierra';}
  if(k==='nbots'){const l=[0,1,2,4,6],i=l.indexOf(botsOn?modoBots.n:0);modoBots.n=l[(i+1)%5];botsOn=modoBots.n>0;bots.forEach(revivir);mandarBots();montar('objetos');return true;}
  if(k==='quietos'){modoBots.quietos=!modoBots.quietos;mandarBots();montar('objetos');return true;}if(k==='manso'){modoBots.manso=!modoBots.manso;mandarBots();montar('objetos');return true;}
  if(k==='traer'){if(!botsOn||!modoBots.n){botsOn=true;modoBots.n=modoBots.n||4;}bots.forEach(revivir);const l=bots.filter(b=>b.obj.visible),a=giroCuerpo();l.forEach((b,i)=>{const p=delante(9).add(new V((i-(l.length-1)/2)*1.9,.1,0).applyAxisAngle(ARRIBA,a));chocar(p.setY(p.y+.6),.5);b.obj.position.copy(p.setY(p.y-.55));b.golpe=b.tiro=1.5;});mandarBots(l.map(b=>[b.id-100,...F3(b.obj.position.toArray())]));return 'cierra';}
  if(k==='tiros'){tirosContraMi(6);return 'cierra';}if(k==='hechizome'){tirosContraMi(3,true);return 'cierra';}
  if(k==='herirme'){luego(.2,()=>{const n=Math.min(80,vida-1);if(n>0){vida-=n;dolor=.8;son('dano');marcador();}});return 'cierra';}
  if(k==='balas'){probar.balas=!probar.balas;manos.forEach(m=>{if(m.arma)m.arma.vista=null;});montar('objetos');return true;}
  if(k==='inmortal'){probar.inv=!probar.inv;montar('objetos');return true;}
  if(k==='aMundo'){if(mundo.i!==c.i){mundo.auto=false;abrirFractura(c.i,sitioGrieta(),true,true);}return 'cierra';}
  if(k==='evento'){mundo.t=.01;let p=c.t==='burbuja'?delante(16).setY(1.5):sitioGrieta();abrirFractura(siguienteMundo(),p,true,false,c.t,Math.floor(Math.random()*4)*Math.PI/2);return 'cierra';}
  if(k==='autoM'){mundo.auto=!mundo.auto;if(mundo.auto)mundo.t=Math.min(mundo.t,8);montar('objetos');return true;}
  if(k==='luna'){todoListo();return 'cierra';}if(k==='saltarin'){reboteT=10;return 'cierra';}if(k==='pianos'){fortuna(0,delante(9),true,yo.eq);return 'cierra';}
  if(k==='limpiar'){limpiarCreado();enviar({t:'sb',lim:1});puestas.length=0;return 'cierra';}if(k==='vaciar'){manos.forEach(vaciarMano);return 'cierra';}
  return false;
}
function finDePartida(){enviar({t:'pt',f:'cierra',q:0,p:[0,0],j:[]});cancelarPartida();ronda();cartel.visible=true;}
function pintarPanel(){
  const g=panel.v.getContext('2d'),W=panel.w,H=panel.h;g.clearRect(0,0,1400,896);
  const f=g.createLinearGradient(0,0,0,H);f.addColorStop(0,'#1a1f4af2');f.addColorStop(1,'#0a0e26f5');g.fillStyle=f;redondo(g,3,3,W-6,H-6,26);g.fill();g.lineWidth=4;g.strokeStyle='#6a7be0';g.stroke();
  g.textBaseline='middle';const tit=(t,c='#ffe27a')=>{g.textAlign='left';g.fillStyle=c;escribir(g,t,32,48,W-64,44);};
  if(['objetos','modos','explica','fin','sonido'].includes(panel.modo))pintarPanel18(g,W,H,tit);
  else if(panel.modo==='pausa'){tit(con?'Menú (la partida sigue)':'Juego en pausa');g.fillStyle='#b9c6ee';g.font='24px sans-serif';g.fillText('Versión '+VERSION+'   Combos '+combosVistos.size+' de '+TOTAL_COMBOS,32,94);}
  else if(panel.modo==='inventario')tit('Inventario: elige con la mano que lo va a tomar');
  else if(panel.modo==='guia'){
    const [t,l]=GUIA[panel.pag];tit(t);
    l().forEach((k,i,a)=>{const h=Math.min(112,690/a.length),y=88+i*h;g.fillStyle=i%2?'#ffffff0a':'#ffffff16';redondo(g,24,y,W-48,h-8,12);g.fill();
      const fi=fichaG(k),c=fi.c,r=g.createRadialGradient(74,y+h/2-4,3,74,y+h/2-4,28);r.addColorStop(0,'#ffffff');r.addColorStop(.35,c);r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(40,y,68,h-8);
      g.textAlign='left';g.fillStyle='#ffffff';escribir(g,fi.n,122,y+h/2-4,330,31);g.fillStyle='#c9d4f6';g.font='25px sans-serif';const nl=Math.ceil(g.measureText(fi.d).width/740);parrafo(g,fi.d,470,y+h/2-4-(nl-1)*14,770,25,28,3);});
  }else if(panel.modo==='tutorial'){
    const p=PASOS[tuto.i];tit((tuto.i+1)+' de '+PASOS.length+'   '+p.t);let y=108;
    for(const t of p.d){g.textAlign='left';g.fillStyle='#ffe14f';g.beginPath();g.arc(42,y,6,0,7);g.fill();g.fillStyle='#ffffff';y+=parrafo(g,t,64,y,560,28,35)*35+14;}
    if(p.b)mando(g,755,250,p.b);
    if(p.meta){g.fillStyle=tuto.hecho?'#1d6b45':'#27306a';redondo(g,24,430,W-48,62,14);g.fill();g.textAlign='left';g.fillStyle=tuto.hecho?'#8dffc0':'#ffe27a';escribir(g,(tuto.hecho?'¡Bien hecho!  ':'Prueba: ')+p.meta,46,462,W-92,29);}
  }
  panel.celdas.forEach((c,i)=>{
    if(c.off)return;const on=i===panel.sobre;
    if(c.carta){pintarCarta(g,c,on);return;}
    g.fillStyle=on?'#3b4c9c':c.on?'#33407e':'#1f274f';redondo(g,c.x,c.y,c.w,c.h,14);g.fill();if(c.on&&!on){g.lineWidth=4;g.strokeStyle=c.c;g.stroke();}if(on){g.lineWidth=5;g.strokeStyle='#ffffff';g.stroke();}
    g.fillStyle=c.c;redondo(g,c.x+12,c.y+8,c.w-24,on?9:6,3);g.fill();g.textAlign='center';g.fillStyle='#ffffff';const px=c.x+c.w/2,py=c.y+c.h/2;
    if(pintarCelda18(g,c,on));
    else if(c.sub){escribir(g,c.n,px,c.y+54,c.w-24,34);g.fillStyle='#c9d4f6';parrafo(g,c.sub,px,c.y+108,c.w-36,24,31,5);}
    else escribir(g,c.n,px,py+5,c.w-24,panel.modo==='pausa'?34:30);
  });
  panel.tex.needsUpdate=true;
}
const pintarMenu=pintarPanel;
function colocarPanel(d=1.35,lado=0,baja=0){const y=giroCuerpo(),c=cabeza();panel.g.position.copy(c).add(new V(lado,0,-d).applyAxisAngle(ARRIBA,y));panel.g.position.y=c.y+baja;panel.g.rotation.y=Math.atan2(c.x-panel.g.position.x,c.z-panel.g.position.z);}
// La ficha del tutorial se queda quieta en el mundo, de frente a donde la leíste
function traerTutorial(){const y=giroCuerpo(),w=rayar(cabeza(),new V(0,0,-1).applyAxisAngle(ARRIBA,y),1.9);colocarPanel(w?Math.max(.75,w.distance-.2):1.6,0,bajaTuto());tuto.lejos=tuto.fuera=0;tuto.hud=!!PASOS[tuto.i].hud;}
function abrirPanel(modo){const sigue=modo==='tutorial'&&panel.g?.visible&&panel.modo==='tutorial'&&tuto.hud===!!PASOS[tuto.i].hud;montar(modo);panel.g.visible=true;cartel.visible=modo==='tutorial'&&!!PASOS[tuto.i].hud;pausado=!['tutorial','explica','fin'].includes(modo);if(modo!=='tutorial')colocarPanel();else if(!sigue)traerTutorial();son('abre');}
function cambiarPanel(modo){montar(modo);panel.g.visible=true;cartel.visible=false;pausado=true;}
function cerrarPanel(){pausado=false;if(tuto.on){abrirPanel('tutorial');return;}panel.g.visible=false;cartel.visible=true;marcador();}
function abrirMenu(v){if(v&&sandbox)abrirPanel('objetos');else if(panel.g.visible)cerrarPanel();}
function alternarPausa(){if(panel.g.visible&&panel.modo!=='tutorial')cerrarPanel();else abrirPanel('pausa');}
// Stick izquierdo: clic corto = objetos (sandbox); mantener = pausa. El botón Menú también pausa, si el visor lo entrega
function botonesMenu(m){
  if(m.lado!=='left')return;const p=boton(m,3);
  if(p){const c0=m.clic||0;m.clic=c0+Math.min(3,dtReal*72);if(c0<26&&m.clic>=26){pulso(m,.8,80);alternarPausa();}}
  else{if(m.clic>0&&m.clic<26&&panel.modo==='fin'&&panel.g.visible&&!mando0())cerrarPanel();else if(m.clic>0&&m.clic<26&&sandbox){if(panel.modo==='objetos'&&panel.g.visible)cerrarPanel();else abrirPanel('objetos');}m.clic=0;}
  const n=boton(m,12);if(n&&!m.menuAntes)alternarPausa();m.menuAntes=n;
}
function apuntarMenu(m,pulsa){ // true si esta mano está usando el panel
  if(!panel.g.visible)return false;
  panel.g.updateMatrixWorld();const o=panel.g.worldToLocal(posMano(m)),d=apunta(m).applyAxisAngle(ARRIBA,-panel.g.rotation.y);
  if(d.z>-.05||o.z<0)return false;
  const p=o.clone().addScaledVector(d,-o.z/d.z),x=p.x*E+panel.w/2,y=panel.h/2-p.y*E;if(x<0||y<0||x>panel.w||y>panel.h)return false;
  const s=panel.celdas.findIndex(c=>!c.off&&x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h);
  if(s!==panel.sobre&&(s>=0||panel.mano===m)){panel.sobre=s;panel.mano=m;if(s>=0)pulso(m,.2,15);pintarPanel();}
  if(panel.modo==='tutorial'&&s<0)return false;
  const w=panel.g.localToWorld(p.clone());m.mira.visible=true;m.mira.position.copy(w);m.mira.scale.setScalar(.007);m.laser.visible=true;const l=w.distanceTo(posMano(m));m.laser.scale.z=l;m.laser.position.z=-l/2;
  if(pulsa&&s>=0){m.bloq=true;elegir(m,panel.celdas[s]);}
  return true;
}
// En pausa solo funcionan el panel y las manos
function controlPausa(){
  for(const m of manos){
    const g=boton(m,0);if(!g)m.bloq=false;m.mira.visible=false;m.laser.visible=true;m.laser.scale.z=1.5;m.laser.position.z=-.75;
    apuntarMenu(m,g&&!m.bloq&&!m.antes);m.antes=g;m.agarreAntes=boton(m,1);m.xAntes=boton(m,4);m.guardarAntes=boton(m,5);m.ancla=null;m.gB=g;
    botonesMenu(m);
  }
}
function vaciarMano(m){soltarCarga(m);m.jalaC=null;if(m.apoyo)soltarApoyo(m.apoyo);if(m.arma)soltarApoyo(m.arma);if(m.disco)guardarDisco();if(m.arma){m.arma.dueno=null;m.arma.quieto=false;m.arma.vel.set(0,0,0);m.arma=null;}if(m.poder)soltarPoder(m);soltarRed(m);}
function darArma(m,t){
  const l=armas.filter(a=>a.tipo===t&&!a.dueno&&!a.funda&&!a.puesto);let a=l.find(a=>a.quieto); // primero las del mapa; las que dejaste puestas o en el piso se quedan donde están
  if(!a&&l.length>7)a=l.sort((x,y)=>y.obj.position.distanceTo(cabeza())-x.obj.position.distanceTo(cabeza()))[0];
  if(!a){a=crearArma(t,0,-20,0);a.extra=true;armas.push(a);}
  a.obj.position.copy(posMano(m));tomar(m,a);
}
function elegir(m,c){
  son('elige');pulso(m,.7,50);const k=c.k;{const e=elegir18(m,c);if(e===true)return;if(e==='cierra')return cerrarPanel();}
  if(k==='poder'){vaciarMano(m);cargarPoder(m,{tipo:c.t,obj:{},listo:!conRunas});}
  else if(k==='arma'){vaciarMano(m);darArma(m,c.t);avisar(c.n);}
  else if(k==='guante'){manos.forEach(o=>{vaciarMano(o);if(!o.guante)darArma(o,'guante');});avisar('Guantes puestos');}
  else if(k==='alas'){if(!alas)darArma(m,'alas');avisar('Alas puestas');}
  else if(k==='fruta'){const i=inv.indexOf(null);if(i>=0)inv[i]={tipo:'fruta'};avisar(i>=0?'Fruta en el inventario':'Inventario lleno');}
  else if(k==='vida'){vida=250;mana=100;hab.ulti=100;hab.frascos=3;for(const q in recarga)recarga[q]=0;hab.cometas=2;}
  else if(k==='ronda'){enviar({t:'rs'});ronda();}
  else if(k==='salir'){pausado=false;panel.g.visible=false;tuto.on=false;renderer.xr.getSession()?.end();return;}
  else if(k==='runas'){conRunas=!conRunas;return montar('objetos');}
  else if(k==='giro'){conf.giro={30:45,45:0,0:30}[conf.giro];guardarConf();return montar('pausa');}
  else if(k==='asist'){conf.asist=(conf.asist+1)%3;guardarConf();return montar('pausa');}
  else if(k==='angA'){conf.angA=ANG[(ANG.indexOf(conf.angA??12)+1)%ANG.length];guardarConf();avisar(conf.angA?'El cañón baja '+conf.angA+'° respecto al mando':'El cañón sigue el puntero del mando');return montar('pausa');}
  else if(k==='hap'){conf.hap=conf.hap===0?.5:conf.hap<.6?1:0;guardarConf();pulso(m,.7,90);return montar('pausa');}
  else if(k==='disco'){vaciarMano(m);if(disco.est!=='espalda')guardarDisco();disco.tiene=true;disco.usos=3;tomarDisco(m,true);marcador();}
  else if(k==='graf'){conf.graf=(conf.graf+1)%3;guardarConf();avisar('Gráficos: se aplica al recargar la página');return montar('pausa');}
  else if(k==='p12'){conf.p12=!usaP12();guardarConf();cambiarPistola();son('corredera');avisar(conf.p12?'Armas nuevas: P-12, E-6, S-30 y L-1':'Armas anteriores');return montar('pausa');}
  else if(k==='vineta'){conf.vineta=!conf.vineta;guardarConf();return montar('pausa');}
  else if(k==='verinv')return cambiarPanel('inventario');
  else if(k==='verobj')return cambiarPanel('objetos');
  else if(k==='verguia'){panel.pag=0;return cambiarPanel('guia');}
  else if(k==='volver')return cambiarPanel('pausa');
  else if(k==='pag'){panel.pag+=c.d;return montar('guia');}
  else if(k==='vertuto')return empezarTutorial();
  else if(k==='casilla'){if(inv[c.i]){sel=c.i;usarCasilla(m,c.i);}return montar('inventario');}
  else if(k==='tirar'){tirarCasilla(c.i);return montar('inventario');}
  else if(k==='tant'){pasoTutorial(tuto.i-1);return;}
  else if(k==='tsig'){tuto.i===PASOS.length-1?terminarTutorial():pasoTutorial(tuto.i+1);return;}
  else if(k==='taqui'){traerTutorial();return;}
  else if(k==='tsaltar'){terminarTutorial();return;}
  cerrarPanel();
}
// ---------- Tutorial práctico ----------
const der=()=>manos.find(m=>m.lado==='right')||manos[1];
const PASOS=[
  {t:'Moverte',b:['stick'],d:['Usa las manos como piernas: apoya las palmas en el suelo y empuja hacia atrás.','Empuja fuerte hacia abajo para saltar. En las paredes, da manotazos alternos para subir.','Stick derecho: girar la vista.'],meta:'avanza 5 metros',ok:()=>Math.hypot(cabeza().x-tuto.ini.x,cabeza().z-tuto.ini.z)>5},
  {t:'Agarrar cosas',b:['agarre'],d:['Acerca la mano a un objeto que flota y aprieta el agarre una vez.','Apriétalo de nuevo para soltarlo. Puedes lanzarlo.'],meta:'recoge cualquier objeto',ok:()=>manos.some(m=>m.arma||m.poder||m.guante)||!!alas},
  {t:'Telarañas',b:['gatillo'],prep:()=>manos.forEach(m=>{vaciarMano(m);if(!m.guante)darArma(m,'guante');}),d:['Ya tienes los guantes. Apunta alto, a un edificio, y mantén el gatillo.','Jala el brazo: sales hacia el lado contrario de tu mano, más rápido cuanto más fuerte jales.','Suelta cuando vayas subiendo. Con el agarre la red te recoge hasta el ancla.'],meta:'engancha 3 telarañas',ok:()=>tuto.redes>=3},
  {t:'Recargar',b:['agarre','gatillo'],prep:()=>{const m=der();manos.forEach(vaciarMano);darArma(m,'pistola');const a=m.arma;a.n=0;a.abierta=true;a.pc=1;a.vista=null;reserva.pistola=48;},d:['Rápida: apunta el arma al piso un instante o haz clic en la palanca derecha.','A mano: con la otra mano toma un cargador del cinturón con el agarre, llévalo a la empuñadura y jala la corredera hacia atrás. Ese cargador pega más.','La segunda mano también sujeta el arma por delante: apunta mejor y tiembla menos.'],meta:'recarga la pistola',ok:()=>der().arma?.n>0&&!der().arma.re&&!der().arma.abierta},
  {t:'Cargar un poder',b:['gatillo'],prep:()=>{const m=der();vaciarMano(m);cargarPoder(m,{tipo:'fuego',obj:{}});},d:['Tienes una bola de fuego en la mano derecha. Mantén el gatillo: salen puntos de luz.','Pasa la mano por los puntos en orden, sin prisa. El que late es el siguiente.'],meta:'completa la figura',ok:()=>manos.some(m=>m.listo)||hechizos.length>0},
  {t:'Lanzar el poder',b:['gatillo'],prep:()=>{const m=der();if(!m.poder){vaciarMano(m);cargarPoder(m,{tipo:'fuego',obj:{},listo:true});}},d:['Cuando está listo, apunta y toca el gatillo.','Si lo dejas apretado, el poder sigue a tu mano en el aire.'],meta:'lánzalo a donde quieras',ok:()=>hechizos.length>0},
  {t:'Combinar poderes',b:['gatillo'],prep:()=>{const f=new V(0,0,-9).applyAxisAngle(ARRIBA,giroCuerpo()).add(cabeza());crearZona('agua',suelo(f),3.5);const m=der();vaciarMano(m);cargarPoder(m,{tipo:'rayo',obj:{},listo:true});},d:['Los poderes cambian el suelo: moja, congela, quema. Si otro elemento lo toca, reacciona y se propaga.','Hay agua delante de ti y tienes un rayo listo.'],meta:'lanza el rayo sobre el agua',ok:()=>tuto.combo},
  {t:'Disco de luz',b:['agarre'],prep:()=>{manos.forEach(vaciarMano);disco.tiene=true;disco.usos=3;guardarDisco();marcador();},d:['El disco se recoge en la ciudad y queda en tu espalda. Lleva la mano detrás del hombro y mantén el agarre.','Lánzalo con un gesto y suelta el agarre. También sale recto con el gatillo.','Cierra la mano justo cuando vuelve: atrapada perfecta.'],meta:'lanza el disco',ok:()=>disco.est==='vuela'||disco.est==='vuelve'},
  {t:'Habilidades',b:['ax','by'],prep:()=>{manos.forEach(vaciarMano);limpiarHab();tuto.rueda=false;},d:['Cada mano tiene una habilidad: la ves en el reloj de la muñeca. Úsala con A o con X. Mantén el botón para apuntar y suelta.','Mantén B o Y: se abre la rueda. Mueve la mano hacia la que quieras y suelta.'],meta:'abre la rueda y elige una',ok:()=>tuto.rueda},
  {t:'Inventario',hud:true,b:['by'],prep:()=>{const m=der();if(!m.poder){vaciarMano(m);cargarPoder(m,{tipo:'hielo',obj:{},listo:true});}},d:['Un toque de B o Y abre el inventario a la altura de tu pecho. Toca una casilla libre y guardas lo que llevas.','Con la mano vacía, toca una casilla y lo sacas. Otro toque de B o Y lo cierra.'],meta:'guarda el poder',ok:()=>inv.some(Boolean)},
  {t:'Menús',b:['stick'],d:['Mantén apretado el stick izquierdo: PAUSA, con inventario, reinicio y guía de cada objeto.','Clic corto en el stick izquierdo: panel del sandbox, con pestañas para probarlo todo.','¡Listo! Al terminar se abre el sandbox: un panel con todo para probar.']}
];
const bajaTuto=()=>PASOS[tuto.i].hud?-.42:-.05; // en el paso del inventario deja ver el marcador
function empezarTutorial(){tuto.vuelve=!sandbox;if(!sandbox){sandbox=true;ronda();}tuto.on=true;botsOn=false;bots.forEach(revivir);pausado=false;pasoTutorial(0);}
function pasoTutorial(i){tuto.i=i;tuto.hecho=false;tuto.t=0;tuto.redes=0;tuto.combo=false;tuto.ini.copy(cabeza());PASOS[i].prep?.();abrirPanel('tutorial');}
function terminarTutorial(){tuto.on=false;conf.tuto=false;guardarConf();botsOn=true;bots.forEach(revivir);abrirPanel(tuto.vuelve?(salirSandbox(),'modos'):'objetos');}
function pasoPanel(dt){
  if(!panel.g.visible)return;
  if(panel.modo!=='tutorial'){if(panel.g.position.distanceTo(cabeza())>3.5)colocarPanel();return;}
  tuto.t+=dt;const p=PASOS[tuto.i];
  if(!tuto.hecho&&p.ok&&tuto.t>.8&&p.ok()){tuto.hecho=true;tuto.fin=2.2;son('logro');manos.forEach(m=>pulso(m,.8,120));pintarPanel();}
  if(tuto.hecho&&(tuto.fin-=dt)<0&&tuto.i<PASOS.length-1){pasoTutorial(tuto.i+1);return;}
  // no sigue la mirada: solo reaparece delante si te alejas más de 3 m o si pasa 4 s fuera de tu vista. Nunca en pleno vuelo, para no taparte
  const v=panel.g.position.clone().sub(cabeza()),l=v.length(),a=new V(0,0,-1).applyQuaternion(rig.quaternion.clone().multiply(camera.quaternion)).angleTo(v);
  tuto.lejos=l>3?(tuto.lejos||0)+dt:0;tuto.fuera=a>.85?(tuto.fuera||0)+dt:0;
  if((tuto.lejos>.3||tuto.fuera>4)&&vel.lengthSq()<9)traerTutorial();
}

// ===================================================================
//  INVENTARIO · medio anillo a la altura del pecho, con tres casillas. Un toque de B o Y lo abre; mantener sigue abriendo la rueda.
//  Se elige tocando con la mano: con algo en la mano, lo guarda o lo cambia; con la mano vacía, lo saca. Aspecto: TEMA
//  Qué guarda cada casilla: {tipo:'arma',a} · {tipo: un poder,listo} · {tipo:'fruta'} · {tipo:'nucleo',base,pulsos,bebe}
// ===================================================================
const MOCHILA=9; // a.funda de un arma guardada aquí: los demás la ven como enfundada y nadie más puede tomarla
const NARMA2={pistola:'Pistola',escopeta:'Escopeta',metralleta:'Metralleta',cohete:'Lanzacohetes',espada:'Espada',martillo:'Martillo',baston:'Bastón'},NNUC={aire:'Aire',fuego:'Fuego',agua:'Agua',tierra:'Tierra'},CNUC={aire:'#9fe8ff',fuego:'#ff7a2a',agua:'#3f9dff',tierra:'#c9a063'};
// Qué dice una casilla: nombre, lo que queda, barra de 0 a 1, icono y color
function fichaInv(o){
  if(!o)return {n:'Libre',t:'',v:null,i:'mano',c:'#8b94a2',e:'normal'};
  if(o.tipo==='fruta')return {n:'Fruta',t:'+60 de vida',v:null,i:'objeto',c:'#e8334f',e:'normal'};
  if(o.tipo==='nucleo')return {n:'Núcleo de '+(NNUC[o.base]||o.base),t:o.pulsos+' / 6 pulsos',v:o.pulsos/6,i:'poder',c:CNUC[o.base]||'#ffffff',e:o.pulsos<1&&o.bebe>1?'agotado':'normal'};
  if(o.tipo==='arma'){const a=o.a,t=a.tipo,F=FUEGO[t],N=NUEVO[t];
    if(F){const r=quedan(t);return {n:NARMA2[t],t:a.n+' / '+(r>900?'∞':r),v:a.n/F.cap,i:'arma',c:F.c,e:a.n<1&&r<1?'agotado':'normal'};}
    if(t==='baston')return {n:NARMA2[t],t:Math.round(mana)+' / 100',v:mana/100,i:'herramienta',c:'#5fb4ff',e:'normal'};
    if(N){const c=a.cargas??N.usos;return {n:N.n,t:c>900?'Sin límite':c+(c===1?' uso':' usos'),v:c>900?null:c/N.usos,i:'herramienta',c:N.c,e:c<1?'agotado':'normal'};}
    return {n:NARMA2[t]||t,t:'Lista',v:null,i:'herramienta',c:'#dfe8f0',e:'normal'};}
  return {n:NOMBRE[o.tipo]||o.tipo,t:o.listo?'Listo para lanzar':'Un lanzamiento',v:null,i:'poder',c:COLOR[o.tipo]||'#ffffff',e:'normal'};
}
const AN={on:false,ab:new Muelle(0,3.4,1),yaw:0,t:0,cual:-1,mano:null,elige:-1,eT:0,clave:'',dentro:new Map(),mini:[null,null,null],va:[0,1,2].map(()=>({x:new Muelle(0,2.6,.4),z:new Muelle(0,2.6,.4)})),v:new V(),vl:new V(),r:.5,quieto:0},CARTA={w:.168,h:.196,an:.44,r:.50,y:-.33,px:340,py:400};
{ // las tres casillas van en una sola malla y una sola textura
  const C=CARTA,g=new THREE.BufferGeometry(),P=[],U=[],I=[];for(let i=0;i<3;i++){const b=P.length/3;for(const [x,y] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){P.push(x*C.w,y*C.h,0);U.push((i+x+.5)/3,y+.5);}I.push(b,b+1,b+2,b,b+2,b+3);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);AN.base=Float32Array.from(P);
  AN.v2=document.createElement('canvas');AN.v2.width=C.px*3;AN.v2.height=C.py;AN.tex=new THREE.CanvasTexture(AN.v2);AN.tex.anisotropy=4;AN.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:AN.tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));AN.m.renderOrder=8;AN.m.frustumCulled=false;AN.m.visible=false;scene.add(AN.m);AN.cen=[0,1,2].map(()=>({p:new V(),q:new THREE.Quaternion(),n:new V()}));
}
function pintarAnillo(){
  const clave=inv.map((o,i)=>{const f=fichaInv(o);return [f.n,f.t,f.v===null?'':Math.round(f.v*40),f.e,AN.cual===i?1:0,AN.elige===i?1:0].join('|');}).join('~');if(clave===AN.clave)return;AN.clave=clave;
  const g=AN.v2.getContext('2d'),C=CARTA,k=1.06;g.clearRect(0,0,C.px*3,C.py);
  inv.forEach((o,i)=>{const f=fichaInv(o),x=i*C.px+14,y=14,w=C.px-28,h=C.py-28,cx=x+w/2,e=AN.elige===i?'elegido':AN.cual===i?'senalado':f.e;g.globalAlpha=o||e!=='normal'?.96:.80;const E=TEMA.placa(g,x,y,w,h,k,e);g.globalAlpha=1;
    if(!o||f.e==='agotado')TEMA.dibujarIcono(g,f.e==='agotado'?'agotado':f.i,cx,y+h*(o?.20:.40),o?50:84,k,E.icono);
    g.textAlign='center';TEMA.fuente(g,'boton',k);const esc=(t,yy,mx)=>{let z=parseInt(g.font.match(/(\d+)px/)[1]);while(g.measureText(t).width>mx&&z>19){z--;g.font=g.font.replace(/\d+px/,z+'px');}g.fillText(t,cx,yy);};
    g.fillStyle=E.texto;esc(f.n,y+h*.665,w-30);if(f.t){TEMA.fuente(g,'cuerpo',k);g.fillStyle=e==='normal'?TEMA.color.suave:E.texto;esc(f.t,y+h*.775,w-30);}if(!o){TEMA.fuente(g,'nota',k);g.fillStyle=E.texto;esc('Toca para guardar',y+h*.775,w-30);}
    if(f.v!==null)TEMA.barra(g,x+34,y+h*.87,w-68,k,Math.max(0,Math.min(1,f.v)),e);});
  AN.tex.needsUpdate=true;
}
// Miniatura: el arma guardada se encoge y flota en su casilla; lo demás usa una figura pequeña
const cajaMini=new Map();
function miniDe(o){
  if(o.tipo==='arma'){const a=o.a;let c=cajaMini.get(a.tipo);if(!c){const q=modelo(a.tipo),b=new THREE.Box3().setFromObject(q),t=b.getSize(new V());c={k:.118/Math.max(t.x,t.y,t.z),c:b.getCenter(new V()),lado:Math.max(t.z,t.y)>t.x};cajaMini.set(a.tipo,c);}return {a,obj:a.obj,...c};}
  if(o.tipo==='fruta'){const q=frutas[0].obj.clone();q.visible=true;q.rotation.set(0,0,0);return {obj:q,k:.30,c:new V(0,.02,0),propia:true};}
  if(o.tipo==='nucleo'&&typeof geoNucleo==='function'){const q=new THREE.Mesh(geoNucleo(o.base),matNucleo(CNUC[o.base]||'#ffffff'));return {obj:q,k:.042,c:new V(),propia:true,suya:true};}
  const q=new THREE.Mesh(geoOrbeMini,matEnergia(o.tipo==='nucleo'?CNUC[o.base]||'#ffffff':COLOR[o.tipo]||'#ffffff'));return {obj:q,k:.036,c:new V(),propia:true};
}
const geoOrbeMini=new THREE.IcosahedronGeometry(1,3),_aE=new THREE.Euler(),_aQ=new THREE.Quaternion();
function quitarMini(i){const M=AN.mini[i];if(!M)return;AN.mini[i]=null;if(M.propia){scene.remove(M.obj);if(M.suya)M.obj.material.dispose();}else{if(M.a.peso)M.a.peso.quieta=false;M.obj.scale.setScalar(1);if(M.a.funda===MOCHILA)M.obj.visible=false;}}
function ponerMinis(k){
  inv.forEach((o,i)=>{let M=AN.mini[i];if(M&&M.de!==o){quitarMini(i);M=null;}if(!o||k<.05){if(M)quitarMini(i);return;}if(!M){M=AN.mini[i]={...miniDe(o),de:o};if(M.propia)scene.add(M.obj);}
    const C=AN.cen[i],S=AN.va[i],e=M.k*k*(AN.cual===i?1.14:1);M.obj.visible=true;M.obj.scale.setScalar(e);
    M.obj.quaternion.copy(C.q).multiply(_aQ.setFromEuler(_aE.set(S.x.x+.12,(M.lado?Math.PI/2:0)+.25,S.z.x,'YXZ')));M.obj.position.copy(M.c).multiplyScalar(-e).applyQuaternion(M.obj.quaternion).add(C.p).addScaledVector(C.n,.030).add(_aA.set(0,CARTA.h*.20*k,0).applyQuaternion(C.q));
    if(M.a){const P=M.a.peso;if(P){P.quieta=true;P.C[1].copy(P.C[0]);P.C[2].copy(P.C[0]);} /* sin correa: taparía el texto */M.a.vel.set(0,0,0);if(M.obj.userData.p12)nivelP12(M.obj,true);}});
}
const _aA=new V(),_aB=new V();
function abrirAnillo(m){if(bloqueado())return avisaBloqueo();AN.on=true;AN.t=0;AN.quieto=0;AN.cual=AN.elige=-1;AN.mano=m;AN.yaw=giroCuerpo();AN.dentro.clear();AN.nuevo=true;son('abre',null,.8);pulso(m,.35,40);}
function cerrarAnillo(mudo){if(!AN.on)return;AN.on=false;AN.cual=-1;if(!mudo)son('cierra',null,.7);}
const tocarB=m=>AN.on?cerrarAnillo():abrirAnillo(m);
// ---- Guardar, sacar y cambiar ----
const conNucleos=()=>typeof ponerNucleo==='function';
function loDeMano(m){return m.arma?{tipo:'arma',a:m.arma}:m.poder?{tipo:m.poder,listo:m.listo}:conNucleos()&&m.nuc?{tipo:'nucleo',base:m.nuc.base,pulsos:m.nuc.pulsos,bebe:m.nuc.bebe}:null;}
function guardarArma(a){a.dueno=null;a.funda=MOCHILA;a.re=null;a.quieto=a.flota=false;a.vel.set(0,0,0);a.patada=0;a.obj.visible=false;}
function dejaMano(m,o){if(o.tipo==='arma'){const a=m.arma;vaciarMano(m);guardarArma(a);}else if(o.tipo==='nucleo')ponerNucleo(m,null);else soltarPoder(m);}
function aMano(m,o){if(o.tipo==='arma'){const a=o.a;a.obj.scale.setScalar(1);a.obj.visible=true;a.obj.position.copy(posMano(m));tomar(m,a);}else if(o.tipo==='nucleo')ponerNucleo(m,{base:o.base,pulsos:o.pulsos,bebe:o.bebe});else cargarPoder(m,{tipo:o.tipo,listo:o.listo,obj:{}});}
function usarCasilla(m,i){ // devuelve si pasó algo
  let o=inv[i];const no=t=>{avisar(t);son('error');pulso(m,.3,40);return false;};if(m.disco||m.habOn||m.lleva||m.jalaC||m.apoyo||m.ing)return no('Esa mano está ocupada');
  if(m.arma?.tipo==='tabla'&&tabla.t>0)return no('Bájate de la tabla primero');
  if(o?.tipo==='fruta'){if(vida>=250)return no('Ya tienes la vida completa');inv[i]=null;curar(60);son('bebe');pulso(m,.5,60);marcador();return true;}
  // el núcleo vive en la muñeca: se cambia con su casilla sin soltar lo que llevas en la mano
  if(o?.tipo==='nucleo'){if(!conNucleos())return no('Este núcleo todavía no se puede usar');const q=m.nuc?{tipo:'nucleo',base:m.nuc.base,pulsos:m.nuc.pulsos,bebe:m.nuc.bebe}:null;quitarMini(i);inv[i]=q;aMano(m,o);son('toma');pulso(m,.6,60);marcador();return true;}
  const h=loDeMano(m);if(!h&&!o)return no('Esa casilla está libre');if(h?.tipo==='nucleo'&&o){aMano(m,(quitarMini(i),inv[i]=null,o));son('toma');pulso(m,.6,60);marcador();return true;}
  quitarMini(i);inv[i]=null;if(h)dejaMano(m,h);if(o)aMano(m,o);inv[i]=h;sel=i;son(o?'toma':'guarda');pulso(m,.6,60);if(h&&!o)avisar('Guardado: '+fichaInv(h).n);marcador();return true;
}
function tirarCasilla(i){const o=inv[i];if(!o)return;quitarMini(i);inv[i]=null;if(o.tipo==='arma'){const a=o.a;a.funda=0;a.obj.visible=true;a.obj.scale.setScalar(1);a.obj.position.copy(delante(.6)).setY(cabeza().y-.3);a.vel.set(0,1,0);}marcador();}
// Si un arma guardada se fue por otro lado (ronda nueva, caída, otro jugador), su casilla queda libre
function revisarInv(){let c=false;inv.forEach((o,i)=>{if(o?.tipo==='arma'&&(o.a.funda!==MOCHILA||o.a.ajeno!=null||!armas.includes(o.a))){quitarMini(i);inv[i]=null;c=true;}});for(const a of armas)if(a.funda===MOCHILA&&!inv.some(o=>o?.a===a)){a.funda=0;a.obj.visible=true;a.obj.scale.setScalar(1);}if(c)marcador();}
function pasoAnillo(dt){
  if(dt<=0)return;revisarInv();const C=CARTA;if(AN.on&&(muerto>0||panel.g.visible||rueda.m||bloqueado()))cerrarAnillo(true);
  const k=AN.ab.paso(AN.on?1:0,dt);AN.m.visible=k>.03;if(!AN.m.visible){if(AN.mini.some(Boolean))AN.mini.forEach((_,i)=>quitarMini(i));return;}
  AN.t+=dt;AN.quieto+=dt;const c=cabeza(),g=giroCuerpo();if(AN.nuevo){AN.nuevo=false;AN.ant=c.clone();AN.v.set(0,0,0);AN.vl.set(0,0,0);AN.r=C.r;const d=new V(0,-.35,-1).applyAxisAngle(ARRIBA,AN.yaw).normalize(),w=rayar(c,d,.62);if(w)AN.r=Math.max(.34,w.distance-.06);}
  // va con el cuerpo: te sigue al instante y solo gira si te das la vuelta más de 50 grados
  const le=giroCorto(g-AN.yaw);if(Math.abs(le)>.87)AN.yaw+=(le-.87*Math.sign(le))*(1-Math.exp(-dt*9));
  _aA.copy(c).sub(AN.ant).divideScalar(dt).clampLength(0,20);AN.ant.copy(c);AN.v.lerp(_aA,1-Math.exp(-dt*14));AN.vl.lerp(AN.v,1-Math.exp(-dt*5));_aB.copy(AN.v).sub(AN.vl).applyAxisAngle(ARRIBA,-AN.yaw);
  const pos=AN.m.geometry.attributes.position,B=AN.base;let cual=-1,mano=null,mj=.118;
  for(let i=0;i<3;i++){const a=AN.yaw-(i-1)*C.an,q=AN.cen[i],S=AN.va[i];S.x.paso(THREE.MathUtils.clamp(-_aB.z*.10,-.30,.30),dt);S.z.paso(THREE.MathUtils.clamp(_aB.x*.10,-.30,.30),dt);
    q.p.set(-Math.sin(a)*AN.r,C.y-.05*(1-k)+(i===1?.012:0),-Math.cos(a)*AN.r).add(c);q.q.setFromEuler(_aE.set(-.52,a,0,'YXZ'));q.n.set(0,0,1).applyQuaternion(q.q);
    const s=Math.max(.001,k)*(AN.cual===i?1.05:1);for(let j=0;j<4;j++){const n=i*4+j;_aA.fromArray(B,n*3).multiplyScalar(s).applyQuaternion(q.q).add(q.p);pos.setXYZ(n,_aA.x,_aA.y,_aA.z);}
    if(AN.on)for(const m of manos)if(m.pad){const d=posMano(m).addScaledVector(apunta(m),.05).distanceTo(q.p);if(d<mj){mj=d;cual=i;mano=m;}}}
  pos.needsUpdate=true;if(cual!==AN.cual){AN.cual=cual;if(cual>=0){son('toque',null,.6);pulso(mano,.22,18);AN.quieto=0;}}
  // tocar: la mano entra en la casilla. Si ya estaba dentro al abrir, primero tiene que salir
  if(AN.on)for(const m of manos){let d=null;if(m.pad){const p=posMano(m).addScaledVector(apunta(m),.05);for(let i=0;i<3;i++){const q=AN.cen[i];_aA.copy(p).sub(q.p);const z=_aA.dot(q.n);_aA.applyQuaternion(_aQ.copy(q.q).invert());if(Math.abs(_aA.x)<C.w*.5&&Math.abs(_aA.y)<C.h*.5&&z<.030&&z>-.14)d=i;}}
    const an=AN.dentro.has(m)?AN.dentro.get(m):d;AN.dentro.set(m,d);if(d!==null&&an===null&&AN.elige<0&&AN.t>.12&&usarCasilla(m,d)){AN.elige=d;AN.eT=TEMA.tiempo.elegir;}}
  if(AN.elige>=0&&(AN.eT-=dt)<0){AN.elige=-1;if(AN.on)cerrarAnillo(true);}if(AN.on&&AN.quieto>8)cerrarAnillo();
  pintarAnillo();ponerMinis(k);
}

