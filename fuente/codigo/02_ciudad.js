// ---------- Ciudad en cuadrícula: calles cada 30 m, sin edificios encimados ----------
let sem=4242;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;
const elige=l=>l[Math.floor(az()*l.length)];
const PARED=['#b5533c','#3f6f8f','#7a5c99','#3d7a63','#c08a3e','#8a4f68','#4d5f9e','#a8674a','#5d7a8c'];
// Cosas con nombre propio: la Cámara Copiona las reconoce enteras, con todas sus piezas
const OBJ=[],comoCosa=(n,f)=>(...a)=>{const i=cajas.length,j=decos.length,r=f(...a),g={n,i:0,partes:[]};for(const [l,k] of [[cajas,i],[decos,j]])for(let q=k;q<l.length;q++)if(!l[q].grupo){l[q].grupo=g;g.partes.push(l[q]);}if(g.partes.length)g.i=OBJ.push(g)-1;return r;},cosa=(n,f)=>comoCosa(n,f)();
function edificio(x,z,w,d,h,color,base=0,puerta=true,libres=[0,1,2,3],techo=true){ // libres: caras con espacio delante; ahí van balcones, toldos y letreros
  caja(x,base+h/2,z,w,h,d,color,true);caja(x,base+h+.15,z,w+.5,.3,d+.5,'#a4adc6');
  const k=Math.floor(az()*1000),b=base,neon=['#ff4fd8','#39d5ff','#ffe14f','#7dff6a'][k%4];
  const cara=(f,u,alto,sal,an,al,pr,c)=>{const q=f%2?-1:1;if(f<2)deco(x+u,alto,z+q*(d/2+sal),an,al,pr,c);else deco(x+q*(w/2+sal),alto,z+u,pr,al,an,c);};
  for(let f=0;f<4;f++){
    const L=f<2?w:d;
    for(let a=b+4;a<b+h-1;a+=4){
      for(const e of [-1,1])cara(f,e*L/4,a,.07,L/2,.18,.2,'#e6ebf5');
      if(!libres.includes(f))continue;
      const u=((k+Math.round(a)+f*5)%3-1)*L/3.6;
      if((k+f+Math.round(a/4))%3===0){
        cara(f,u,a+.1,.5,1.9,.12,1,'#c3cad9');cara(f,u,a+1,.97,1.9,.07,.06,'#2b3040');
        for(const q of [-.9,-.3,.3,.9])cara(f,u+q,a+.55,.97,.05,.9,.05,'#2b3040');
        cara(f,u-.6,a+.4,.7,.4,.4,.35,'#4f9a5a');
      }else if((k+f+Math.round(a/4))%3===1){cara(f,u,a+.6,.22,.8,.55,.42,'#b8c0cf');cara(f,u-.12,a+.6,.44,.4,.4,.03,'#2b3040');}
    }
    for(let a=b;a<b+h;a+=4){const al=Math.min(4,b+h-a);for(const e of [-1,1])cara(f,e*(L/2-.14),a+al/2,.06,.3,al,.16,'#f2f4fa');}
  }
  if(puerta){
    const f=libres[k%libres.length],n=libres[(k+1)%libres.length],alto=Math.min(5,h*.35);
    for(let q=0;q<4;q++)cara(q,0,b+.35,.08,q<2?w+.3:d+.3,.7,.2,'#2b3040');
    cara(f,0,b+1.35,.24,1.9,2.7,.1,'#e6ebf5');cara(f,0,b+1.25,.3,1.5,2.4,.08,'#3a2418');cara(f,.5,b+1.2,.36,.08,.08,.06,'#ffd23d');
    for(let i=0;i<5;i++)cara(f,-1.2+i*.6,b+2.95,.75,.6,.12,1.3,i%2?'#ffffff':'#c62a35');
    const Ln=n<2?w:d,un=n===f?Ln/2-1:Ln/2-1.4; // letrero vertical: caja oscura con letras luminosas
    cara(n,un,b+h*.6,.5,.2,alto+.3,.9,'#1b2238');
    for(let i=0;i<4;i++)for(const q of [-1,1])cara(n,un+q*.115,b+h*.6+(i-1.5)*alto/4,.5,.03,alto/4-.4,.4,neon);
    for(const e of [-1,1])cara(n,un,b+h*.6+e*alto*.4,.08,.08,.08,.3,'#5a6272');
    for(const v of libres){ // vitrinas en la planta baja
      const Lv=v<2?w:d;for(const e of [-1,1]){const uv=e*Lv*.32;if(v===f&&Math.abs(uv)<1.6)continue;
        cara(v,uv,b+1.55,.1,Lv*.24,1.9,.12,'#e6ebf5');cara(v,uv,b+1.55,.14,Lv*.24-.2,1.7,.12,'#163049');cara(v,uv,b+1.95,.205,Lv*.24-.3,.5,.01,'#3f79a8');
        cara(v,uv,b+2.75,.3,Lv*.26,.3,.6,neon==='#ffe14f'?'#c62a35':'#2f6fd0');cara(v,uv,b+.55,.26,Lv*.2,.3,.3,'#8b5a2b');cara(v,uv,b+.78,.26,Lv*.18,.2,.22,'#4f9a5a');}
    }
  }
  if(puerta){const f=libres[(k+2)%libres.length],Lf=f<2?w:d;for(const e of [-1,1]){cara(f,e*(Lf/2-.55),b+h/2,.12,.12,h-.6,.14,'#5a6272');for(let a=b+2;a<b+h;a+=5)cara(f,e*(Lf/2-.55),a,.14,.22,.14,.2,'#2b3040');}
    if(k%3===0)for(let q=0;q<4;q++)cara(q,0,b+h-.35,.09,(q<2?w:d)-.5,.09,.07,neon);cara(f,0,b+3.55,.12,Lf*.8,.1,.12,neon);}
  const t=b+h+.3;
  for(const e of [-1,1]){deco(x,t+.22,z+e*(d/2+.1),w+.5,.45,.22,'#b9c1d2');deco(x+e*(w/2+.1),t+.22,z,.22,.45,d+.5,'#b9c1d2');} // pretil
  if(!techo)return;
  for(let i=0;i<3;i++)deco(x-w/4+i*1.1,t+.35,z+d/4,.95,.06,1.5,'#22407a');
  deco(x+w/5,t+1.3,z-d/5,1.4,1.5,1.4,'#8b5a2b');deco(x+w/5,t+2.15,z-d/5,1.6,.2,1.6,'#5c3a1c');
  for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])deco(x+w/5+i*.5,t+.3,z-d/5+j*.5,.12,.7,.12,'#3a3f4f');
  deco(x-w/3,t+1.6,z-d/3,.08,3.2,.08,'#8891a8');deco(x-w/3,t+3.25,z-d/3,.2,.2,.2,'#ff3344');
  azoteas.push(new V(x-w/4,t,z-d/6));
}
const arbol=comoCosa('Árbol',(x,z)=>{entorno.push({el:'planta',p:new V(x,0,z),r:1.8});const c=elige(['#3f8a4f','#4f9a5a','#2f6f45']);cajaR(x,1.4,z,.42,2.8,.42,'#6b4a2b',{r:.21});decoR(x,.24,z,.72,.36,.72,'#6b4a2b',{r:.34,mini:1});caja(x,3.6,z,2.4,1.8,2.4,c).oculto=true;
  [[0,3.7,0,2.5,1.9],[.75,3.3,.4,1.5,1.2],[-.7,3.35,-.45,1.6,1.3],[.35,4.5,-.4,1.6,1.3],[-.4,4.4,.45,1.5,1.2],[.1,5,0,1.1,.9]].forEach(([a,y,b,t,h],i)=>{deco(x+a,y,z+b,t,h,t,i>2?'#6fc27a':i%2?'#3f8a4f':c).esf=true;});decoR(x,.12,z,1.7,.12,1.7,'#5a4632',{r:.85,mini:1});decoR(x,.10,z,1.95,.10,1.95,'#9aa0b5',{r:.97,mini:1});});
const banco=comoCosa('Banco',(x,z)=>{caja(x,.45,z,1.8,.12,.6,'#8b5a2b');deco(x,.8,z-.27,1.8,.5,.08,'#8b5a2b');deco(x-.7,.2,z,.1,.4,.5,'#2b3040');deco(x+.7,.2,z,.1,.4,.5,'#2b3040');});
const entorno=[];
const LOTE={
  bloque(x,z){for(const a of [-1,1])for(const c of [-1,1]){const w=8.2+az()*1.2,d=8.2+az()*1.2;edificio(x+a*5.4,z+c*5.4,w,d,6+Math.floor(az()*9)*2,elige(PARED),0,true,[c>0?0:1,a>0?2:3]);}
    deco(x,.55,z,1.35,1.15,1.25,'#3f8a4f').esf=true;},
  torre(x,z){const c=elige(PARED),h=12+Math.floor(az()*5)*2;edificio(x,z,15,15,h,c,0,true,[0,1,2,3],false);edificio(x,z,10.5,10.5,10,c,h+.3,false,[0,1,2,3],false);edificio(x,z,6,6,8,c,h+10.6,false);
    for(const a of [-9.4,9.4])for(const b of [-9.4,9.4])arbol(x+a,z+b);},
  parque(x,z){deco(x,.09,z,21,.06,21,'#2f6b3c');for(let i=0;i<26;i++){const a=az()*6.28,d=5+az()*5,c=elige(['#ff7ab8','#ffe27a','#b58cff','#ffffff']);cosa('Flor',()=>{deco(x+Math.cos(a)*d,.28,z+Math.sin(a)*d,.05,.35,.05,'#3f8a4f');deco(x+Math.cos(a)*d,.5,z+Math.sin(a)*d,.2,.16,.2,c).esf=true;});}deco(x,.13,z,3,.04,21,'#c9b98f');deco(x,.135,z,21,.04,3,'#c9b98f');
    entorno.push({el:'agua',p:new V(x,.6,z),r:3.6});cosa('Fuente',()=>{cajaR(x,.3,z,6,.6,6,'#9aa0b5',{r:3});decoR(x,.10,z,6.7,.2,6.7,'#9aa0b5',{r:3.35});decoR(x,.63,z,5.3,.08,5.3,'#4fb8e8',{r:2.65});cajaR(x,1.9,z,.8,2.6,.8,'#a4adc6',{r:.4});decoR(x,.85,z,1.5,.4,1.5,'#a4adc6',{r:.75});decoR(x,2.95,z,1.3,.45,1.3,'#a4adc6',{r:.65});cajaR(x,3.3,z,2.6,.25,2.6,'#a4adc6',{r:1.3});decoR(x,3.44,z,2.2,.08,2.2,'#4fb8e8',{r:1.1});decoR(x,3.75,z,.4,.7,.4,'#a4adc6',{r:.2});decoR(x,4.1,z,1.0,.14,1.0,'#a4adc6',{r:.5});});
    for(const a of [-8,-5,5,8])for(const c of [-8,5,8])arbol(x+a,z+c);banco(x-4.5,z+2.2);banco(x+4.5,z+2.2);banco(x+4.5,z-2.6);banco(x-4.5,z-2.6);
    for(let i=0;i<60;i++){const a=(az()*2-1)*10,b=(az()*2-1)*10,q=Math.hypot(a,b);if(i%3||Math.min(Math.abs(a),Math.abs(b))<2.2||q<4.4)continue;cosa('Arbusto',()=>{const t=.62+(i%5)*.11;deco(x+a,.10+t*.36,z+b,t,t*.78,t,i%2?'#4f9a4a':'#3f8a4f').esf=true;});}},
  templo(x,z){caja(x,.4,z,20,.8,15,'#bfb8a4');caja(x,1.2,z,17,.8,12,'#d5cfbf');
    for(const a of [-7,-3.5,0,3.5,7])for(const c of [-4.8,4.8]){caja(x+a,4.6,z+c,.9,6,.9,'#efe9da');deco(x+a,1.8,z+c,1.3,.4,1.3,'#d5cfbf');deco(x+a,7.4,z+c,1.3,.4,1.3,'#d5cfbf');}
    caja(x,8.1,z,17,1,12,'#d5cfbf');caja(x,9.1,z,13,1,9,'#c9b98f');caja(x,10.1,z,8.5,1,6,'#c9b98f');caja(x,11.1,z,4,1,3,'#e8b81f');caja(x,2.6,z,2,2,2,'#e8b81f');},
  castillo(x,z){const p='#8d93a8';
    for(const a of [-8.5,8.5])for(const c of [-8.5,8.5]){caja(x+a,5,z+c,4,10,4,p);caja(x+a,10.4,z+c,5,.8,5,'#6f768d');for(const e of [-2,0,2])for(const g of [-2,2]){deco(x+a+e,11.2,z+c+g,.8,.9,.5,p);deco(x+a+g,11.2,z+c+e,.5,.9,.8,p);}}
    for(const a of [-8.5,8.5])caja(x+a,3,z,1.4,6,13,'#9aa0b5');caja(x,3,z-8.5,13,6,1.4,'#9aa0b5');caja(x-4.4,3,z+8.5,4.2,6,1.4,'#9aa0b5');caja(x+4.4,3,z+8.5,4.2,6,1.4,'#9aa0b5');caja(x,5.4,z+8.5,4.6,1.2,1.4,'#6f768d');
    edificio(x,z-1,7,7,14,'#8d93a8');for(const e of [-5,-3,3,5])deco(x+e,6.4,z+8.5,.8,.8,1.4,p);},
  mercado(x,z){for(const a of [-7,0,7])for(const c of [-6,2])cosa('Puesto de mercado',()=>{caja(x+a,.55,z+c,3.6,1.1,1.3,'#8b5a2b');for(const e of [-1.7,1.7])caja(x+a+e,1.4,z+c-.9,.14,2.8,.14,'#a4adc6');
      const t=elige(['#e8333f','#2f6fd0','#e8b81f','#3f8a4f']);for(let i=0;i<5;i++)deco(x+a-1.6+i*.8,2.86,z+c-.1,.8,.12,2.6,i%2?'#ffffff':t);caja(x+a,2.75,z+c-.1,4,.1,2.6,t);
      for(let i=0;i<6;i++)deco(x+a-1.4+i*.55,1.22,z+c,.35,.25,.6,elige(['#ff9a1f','#e8334f','#7dbf4a','#ffe14f']));});
    for(const a of [-9,9])arbol(x+a,z+9);banco(x,z+8.5);},
  piramide(x,z){for(let n=0;n<6;n++){caja(x,.75+n*1.5,z,20-n*3.3,1.5,20-n*3.3,n%2?'#c9a86a':'#b8965c');}caja(x,10,z,2,2,2,'#e8b81f');for(let n=0;n<6;n++)deco(x,.75+n*1.5,z+10.05-n*1.65,3,1.5,.12,'#8a6f42');},
  obra(x,z){for(let n=0;n<4;n++){caja(x-2,3.8+n*3.8,z-2,14,.4,14,'#8f949c');for(const a of [-6,6])for(const c of [-6,6])caja(x-2+a,1.8+n*3.8,z-2+c,.7,3.6,.7,'#a4a9b1');}
    cosa('Grúa',()=>{caja(x+8.5,13,z+8.5,1.2,26,1.2,'#e8b81f');caja(x+1,26.4,z+8.5,19,.9,.9,'#e8b81f');caja(x+9.5,25.2,z+8.5,2,1.6,2,'#5d6670');deco(x-5,22.5,z+8.5,.08,7,.08,'#2b3040');deco(x-5,18.8,z+8.5,1.6,.6,1.6,'#c62a35');
    for(let y=2;y<26;y+=2)deco(x+8.5,y,z+8.5,1.5,.12,1.5,'#b78f10');});caja(x+4,.8,z+8,4,1.6,2,'#b5533c');},
  contenedores(x,z){pinturaAuto=true;const c=['#c62a35','#2f6fd0','#e8b81f','#3f8a4f','#7a5c99'];let k=0;for(const [a,b,e] of [[-6,0,-7],[1,0,-7],[-6,2.6,-7],[-6,0,-2],[7,0,2],[7,2.6,2],[-3,0,7],[4,0,8],[-2,2.6,7],[-6,5.2,-6.5]]){const q=c[k++%5];cosa('Contenedor',()=>{caja(x+a,1.3+b,z+e,6,2.58,2.5,q);for(let i=-2;i<3;i++)for(const s of [-1,1])deco(x+a+i*1.2,1.3+b,z+e+s*1.27,.5,2.3,.06,q);});}pinturaAuto=false;},
  reloj(x,z){edificio(x,z,8,8,20,'#a8674a',0,true,[0,1,2,3],false);caja(x,23.3,z,9,6,9,'#e6ebf5');caja(x,27,z,7,1.4,7,'#3d5a7a');caja(x,28.7,z,4.4,2,4.4,'#3d5a7a');caja(x,31,z,1.6,2.6,1.6,'#e8b81f');
    for(const s of [-1,1]){deco(x,23.3,z+s*4.55,4.4,4.4,.1,'#fff6d8');deco(x,24.1,z+s*4.64,.25,1.8,.08,'#1b2238');deco(x+.6,23.3,z+s*4.64,1.4,.25,.08,'#1b2238');deco(x+s*4.55,23.3,z,.1,4.4,4.4,'#fff6d8');deco(x+s*4.64,24.1,z,.08,1.8,.25,'#1b2238');}
    for(const a of [-8.5,8.5])for(const c of [-8.5,0,8.5])arbol(x+a,z+c);}
};
// ===== Arquitectura: rascacielos, manzanas curvas y casas, cada una con su lenguaje =====
const LADR=['#9c4f3a','#7a3f35','#b06a4a','#8a5a44','#a88462','#5f3d38'],PIEDR=['#cfc3ad','#d9d0bd','#bfb3a0','#a99f92'],CONCR=['#a7a59f','#8e8d8a','#bdb8ae','#77777a','#d3cfc6'],VIDRI=['#24404f','#1f3a4a','#2f4f58','#3a3f55','#274a45'],METAL2=['#565d68','#7b8390','#3d434d','#7a5a3a'],BLAN='#e2dfd6';
// Losas voladas que marcan las plantas, siguiendo la curva del volumen
function losas(x,z,w,d,y0,y1,paso,sale,al,c,o={}){for(let y=y0;y<y1-.2;y+=paso)decoR(x,y,z,w+sale*2,al,d+sale*2,c,{t:13,...o,r:(o.r||0)?o.r+(o.ch?sale*.6:sale):0});}
// Remate de azotea: cornisa y pretil
function cornisa(x,z,w,d,y,c,o={},sale=.35,al=.5){return cajaR(x,y+al/2,z,w+sale*2,al,d+sale*2,c,{t:12,...o,v:0,r:(o.r||0)?o.r+(o.ch?sale*.6:sale):.12});}
const barandal=(x,z,w,d,y,o={},c='#3d434d',h=1.05)=>decoR(x,y+h/2,z,w,h,d,c,{t:5,...o,v:0,baranda:1});
// Pilastras: franjas verticales por tramos cortos, así caen con lo que se rompe
function aletas(x,z,w,d,y,h,n,an,sale,c,t=13,caras=[0,1,2,3]){for(const f of caras){const L=f<2?w:d,q=f%2?-1:1;for(let i=0;i<n;i++){const u=n===1?0:(i/(n-1)-.5)*(L-an);for(let a=0;a<h-.5;a+=12){const al=Math.min(12,h-a),b=f<2?deco(x+u,y+a+al/2,z+q*(d/2+sale/2),an,al,sale,c):deco(x+q*(w/2+sale/2),y+a+al/2,z+u,sale,al,an,c);b.tipo=t;}}}}
// Lo que hay en una azotea: máquinas, tanque, claraboya, antena; deja un punto libre para objetos
function azotea(x,z,w,d,y,k=az()){
  const s=Math.min(w,d);if(s>5){const a=w*.26,b=d*.26;cosa('Aire acondicionado',()=>{caja(x+a,y+.6,z-b,1.7,1.2,1.5,'#8891a8');deco(x+a,y+1.25,z-b,1.3,.12,1.1,'#2b3040');deco(x+a-1.4,y+.35,z-b,1.1,.5,.4,'#a4a9b1');});
    if(k<.35)cosa('Tanque de agua',()=>{for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])deco(x-a+i*.6,y+.7,z-b+j*.6,.12,1.4,.12,'#3a3f4f');cajaR(x-a,y+2.3,z-b,1.9,1.9,1.9,'#7a5236',{t:4,r:.95});decoR(x-a,y+3.4,z-b,2.1,.35,2.1,'#5c3a1c',{t:4,r:1.05});});
    else if(k<.65)cosa('Paneles solares',()=>{for(let i=0;i<3;i++)deco(x-a+(i-1)*1.15,y+.45,z-b,1,.06,1.6,'#22407a');});
    else cosa('Jardinera',()=>{deco(x-a,y+.25,z-b,2.4,.5,1.6,'#6b4a2b');deco(x-a,y+.75,z-b,2.2,.6,1.4,'#4f9a5a').esf=true;});
    if(k>.5&&k<.9)cosa('Antena',()=>{deco(x+a,y+2.8,z+b,.09,4.4,.09,'#8891a8');deco(x+a,y+5.1,z+b,.2,.2,.2,'#ff3344');});}
  azoteas.push(new V(x-w*.2,y,z+d*.18));
}
const seto=comoCosa('Jardinera',(x,y,z,w,d)=>{deco(x,y+.22,z,w,.45,d,'#8f949c');const n=Math.max(1,Math.round(Math.max(w,d)/1.3));for(let i=0;i<n;i++){const u=(i+.5)/n-.5;deco(x+(w>d?u*w:0),y+.8,z+(w>d?0:u*d),Math.min(w,1.5),.9,Math.min(d,1.5),elige(['#3f8a4f','#4f9a5a','#2f6f45'])).esf=true;}});
const arbolito=comoCosa('Arbolito',(x,y,z,e=1)=>{decoR(x,y+.8*e,z,.18*e,1.6*e,.18*e,'#6b4a2b',{r:.09*e,mini:1});for(const [a,b,c,t] of [[0,1.9,0,1.5],[.45,1.6,.2,1],[-.4,1.7,-.25,1.05]])deco(x+a*e,y+b*e,z+c*e,t*e,t*.8*e,t*e,elige(['#3f8a4f','#4f9a5a','#6fc27a'])).esf=true;});
// Balcón macizo con baranda: se puede pisar, trepar y romper. f: cara 0 +z, 1 −z, 2 +x, 3 −x
function balcon(x,z,w,d,f,u,y,an,pr,c=BLAN){const q=f%2?-1:1,m=f===0?12:f===1?3:f===2?10:5,X=f<2?x+u:x+q*(w/2+pr/2-.05),Z=f<2?z+q*(d/2+pr/2-.05):z+u,W=f<2?an:pr,D=f<2?pr:an,o={r:Math.min(.55,pr*.4),m};cajaR(X,y,Z,W,.2,D,c,{t:12,...o});barandal(X,Z,W-.08,D-.08,y+.1,o);}
// Casa o edificio pequeño de esquina. m: esquinas curvas
function casa(x,z,w,d,h,libres,o={}){
  const v=o.v||elige([6,1,7,4,3]),r=o.r||0,R={r,m:o.m??15},t=v===6||v===1?0:v===3?12:v===4?12:10,c=o.c||elige(t===0?LADR:t===12?CONCR:PIEDR),bl=v===6||v===1?elige(PIEDR):elige(CONCR);
  cajaR(x,h/2,z,w,h,d,c,{...R,v,t});decoR(x,4.05,z,w+.24,.3,d+.24,bl,{t:12,...R,r:r?r+.12:0});cornisa(x,z,w,d,h,bl,R,.3,.42);
  if(v===6||v===1)for(let y=8.2;y<h-1.5;y+=v===6?4:6.4)decoR(x,y,z,w+.16,.2,d+.16,bl,{t:12,...R,r:r?r+.08:0});
  if(v===7||v===6&&az()<.5)for(const f of libres)for(let y=7.4+az()*.01,i=0;y<h-2;y+=v===7?3.2:4,i++){const L=f<2?w:d;if(v===7)balcon(x,z,w,d,f,((i+f)%2-.5)*L*.22,y,Math.min(L*.5,4.2),1.35);else if((i+f)%2)balcon(x,z,w,d,f,0,y-.2,2.4,.95,bl);}
  if(v===1&&libres.length>1&&h>11){const f=libres[1],q=f%2?-1:1,L=f<2?w:d;for(let y=5.4,i=0;y<h-1.2;y+=3.2,i++){const e=(a,yy,al,s,an,pr,c)=>f<2?deco(x+a,yy,z+q*(d/2+s),an,al,pr,c):deco(x+q*(w/2+s),yy,z+a,pr,al,an,c);e(0,y,.08,.55,3.4,1,'#3a3f4f');e(0,y+.95,.05,1.03,3.4,.05,'#3a3f4f');for(const a of [-1.65,0,1.65])e(a,y+.5,.95,1.03,.05,.05,'#3a3f4f');for(let k=0;k<5;k++)e((i%2?-1:1)*(1.2-k*.5),y-.35-k*.55,.06,.55,.5,.7,'#5a6272');}} // escalera de incendios
  if(o.toldo!==0){const f=libres[0],q=f%2?-1:1,c2=elige(['#b13a35','#2f5f9d','#3b7a4f','#c9973a','#e8e4da']);for(const e of [-1,1]){const u=e*(f<2?w:d)*.25,an=(f<2?w:d)*.3;cosa('Toldo',()=>f<2?deco(x+u,3.12,z+q*(d/2+.55),an,.1,1.1,c2):deco(x+q*(w/2+.55),3.12,z+u,1.1,.1,an,c2));}}
  const y=h+.42;if(o.atico&&Math.min(w,d)>7){const w2=w-3,d2=d-3;cajaR(x,y+1.7,z,w2,3.4,d2,elige(CONCR),{v:3,t:13,r:Math.max(0,r-1.5),m:R.m});cornisa(x,z,w2,d2,y+3.4,BLAN,{r:Math.max(0,r-1.5),m:R.m},.7,.24);barandal(x,z,w+.3,d+.3,y,{r:r?r+.15:0,m:R.m});azoteas.push(new V(x,y+3.7,z));for(const e of [-1,1])seto(x+e*(w/2-.7),y,z,.8,d*.5);}
  else{for(const e of [-1,1]){if(r<1){const a=deco(x,y+.3,z+e*(d/2+.12),w+.5,.6,.24,bl),b=deco(x+e*(w/2+.12),y+.3,z,.24,.6,d+.02,bl);a.tipo=b.tipo=12;}}if(r>=1)barandal(x,z,w+.4,d+.4,y,{r:r+.2,m:R.m});azotea(x,z,w,d,y);}
}
// Zócalo con terraza ajardinada
function zocalo(x,z,w,d,h,c,o={}){cajaR(x,h/2,z,w,h,d,c,{v:3,t:10,...o});cornisa(x,z,w,d,h,BLAN,o,.45,.4);barandal(x,z,w+.7,d+.7,h+.4,{r:(o.r||0)+.35,m:o.m,ch:o.ch});for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])if(!o.sin)arbolito(x+a*(w/2-1.5-(o.r||0)*.25),h+.4,z+b*(d/2-1.5-(o.r||0)*.25),1.15);azoteas.push(new V(x+w/2-1.6,h+.4,z));return h+.4;}
const aguja=comoCosa('Antena',(x,z,y,h,c='#7b8390')=>{for(let i=0;i<3;i++){const a=.5-i*.16;deco(x,y+h*(i+.5)/3,z,a,h/3,a,c).tipo=13;}deco(x,y+h+.15,z,.32,.32,.32,'#ff3344');});
const TORRE={
  cilindro(x,z,H=1){const g=elige(VIDRI),y0=zocalo(x,z,20,20,6,elige(PIEDR),{r:5});let y=y0;const n=H>1?5:4;for(let i=0;i<n;i++){const w=15.4-(i===n-1?1.6:0),h=16,r=w/2;cajaR(x,y+h/2,z,w,h,w,g,{v:2,t:9,r});losas(x,z,w,w,y+4,y+h-1,4,.16,.26,METAL2[1],{r});cornisa(x,z,w,w,y+h,BLAN,{r},.4,.36);barandal(x,z,w+.6,w+.6,y+h+.36,{r:r+.3});y+=h+.36;if(i<n-1){cajaR(x,y+1.4,z,w-4,2.8,w-4,'#2f4f58',{v:3,t:9,r:r-2});y+=2.8;cornisa(x,z,w,w,y,METAL2[0],{r},.0,.3);y+=.3;}}
    for(const [w,h] of [[9.6,3],[6.4,2.4],[3.6,2]]){cajaR(x,y+h/2,z,w,h,w,METAL2[1],{t:13,r:w/2});decoR(x,y+h-.12,z,w+.3,.16,w+.3,'#fff0b8',{t:6,r:w/2+.15});y+=h;}aguja(x,z,y,11);azoteas.push(new V(x+6.3,y-7.4,z));},
  deco(x,z,H=1){const c=elige(PIEDR),m=elige(['#7a5a3a','#565d68']);let y=0;for(const [i,[w,h,r]] of [[19,10,2.4],[15.8,24*H,2],[12.2,18*H,1.7],[8.8,12*H,1.3]].entries()){cajaR(x,y+h/2,z,w,h,w,c,{v:5,t:10,r,ch:true});for(const f of [0,1,2,3]){const q=f%2?-1:1;for(let k=0;k<(i?4:5);k++){const L=w-r*2.2,u=(k/((i?4:5)-1)-.5)*(L-.42);for(let a=0;a<h-.5;a+=12){const al=Math.min(12,h-a)+(a+12>=h?.9:0),b=f<2?deco(x+u,y+a+al/2,z+q*(w/2+.16),.42,al,.36,c):deco(x+q*(w/2+.16),y+a+al/2,z+u,.36,al,.42,c);b.tipo=10;}}}cornisa(x,z,w,w,y+h,PIEDR[1],{r,ch:true,t:10},.28,.55);if(i<3)azoteas.push(new V(x+w/2-.9,y+h+.55,z));y+=h+.55;}
    for(const [w,h] of [[6,3.4],[4.2,3],[2.6,2.6]]){cajaR(x,y+h/2,z,w,h,w,m,{t:13,r:w*.22,ch:true});for(const s of [-1,1]){deco(x+s*(w/2+.04),y+h/2,z,.08,h*.7,w*.3,'#fff0b8');deco(x,y+h/2,z+s*(w/2+.04),w*.3,h*.7,.08,'#fff0b8');}y+=h;}aguja(x,z,y,13,m);},
  ondas(x,z,H=1){const y0=zocalo(x,z,19,19,5,elige(CONCR),{r:6}),n=Math.round(17*H),c=elige(['#e2dfd6','#d3cfc6']);cajaR(x,y0+n*1.65,z,11.4,n*3.3,11.4,elige(VIDRI),{v:7,t:13,r:4});for(let i=1;i<=n;i++){const a=i*.42,w=14.6+2.3*Math.sin(a)+.6*Math.sin(a*2.3),d=14.6+2.3*Math.cos(a*.9+.6),r=Math.min(w,d)*.42,ox=.55*Math.sin(a*1.3),oz=.55*Math.cos(a*1.1),y=y0+i*3.3;cajaR(x+ox,y-.15,z+oz,w,.32,d,c,{t:12,r});if(i<n)barandal(x+ox,z+oz,w-.15,d-.15,y+.01,{r:r-.07});}const y=y0+n*3.3;cajaR(x,y+1.4,z,7,2.8,7,METAL2[1],{v:3,t:13,r:3});cornisa(x,z,7,7,y+2.8,c,{r:3},.5,.25);azoteas.push(new V(x+5,y+.05,z));aguja(x-2,z,y+3,6);},
  prisma(x,z,H=1){const g=elige(VIDRI),y0=zocalo(x,z,20,20,5.4,elige(CONCR),{r:4,ch:true});let y=y0;for(const [i,[w,h,r,ch]] of [[16.4,26*H,4.8,true],[16.4,22*H,4.8,true],[12.4,15*H,3.6,true]].entries()){cajaR(x,y+h/2,z,w,h,w,g,{v:2,t:9,r,ch});losas(x,z,w,w,y+8,y+h-2,8,.10,.42,METAL2[2],{r,ch});cornisa(x,z,w,w,y+h,METAL2[1],{r,ch,t:13},.25,.5);y+=h+.5;if(i===0){cajaR(x,y+1.6,z,13,3.2,13,'#3a3f55',{v:3,t:9,r:3.6,ch});barandal(x,z,16.4,16.4,y,{r,ch});y+=3.2;cornisa(x,z,16.4,16.4,y,METAL2[1],{r,ch,t:13},0,.3);y+=.3;}else azoteas.push(new V(x+w/2-1.2,y,z));}
    cajaR(x,y+2.4,z,8.6,4.8,8.6,METAL2[0],{t:13,r:2.5,ch:true});decoR(x,y+4.5,z,8.9,.2,8.9,'#fff0b8',{t:6,r:2.6,ch:true});aguja(x,z,y+4.8,9);},
  gemelas(x,z,H=1){const g=elige(VIDRI),y0=zocalo(x,z,20,20,5,elige(PIEDR),{r:3}),h1=52*H,h2=40*H;for(const [s,h,v] of [[-1,h1,2],[1,h2,2]]){const X=x+s*5.7;cajaR(X,y0+h/2,z,7.2,h,17.6,g,{v,t:9,r:3.6});losas(X,z,7.2,17.6,y0+4,y0+h-1,4,.14,.24,METAL2[1],{r:3.6});cornisa(X,z,7.2,17.6,y0+h,BLAN,{r:3.6},.35,.45);cajaR(X,y0+h+2,z,4,3.1,10,METAL2[0],{t:13,r:2});decoR(X,y0+h+3.5,z,4.2,.16,10.2,'#fff0b8',{t:6,r:2.1});azoteas.push(new V(X,y0+h+.45,z+7));}
    for(const y of [y0+14,y0+30*H]){cajaR(x,y+1.7,z,4.6,3.4,4.4,'#2f4f58',{v:3,t:9,flota:true});for(const e of [-.1,3.5])decoR(x,y+e,z,4.8,.24,4.8,METAL2[1],{t:13});}},
  hogar(x,z,H=1){const c=elige([...LADR.slice(0,3),...PIEDR.slice(0,2)]),t=LADR.includes(c)?0:10,h=Math.round(13*H)*3.2+4.2,w=14.4;cajaR(x,h/2,z,w,h,w,c,{v:7,t,r:3.2});decoR(x,4.05,z,w+.3,.34,w+.3,BLAN,{t:12,r:3.35});for(let y=7.4,i=0;y<h-1;y+=3.2,i++)for(const f of [0,1,2,3])if((i+f)%2||i%5===0)balcon(x,z,w,w,f,((i>>1)%2-.5)*(i%5===0?0:2.6),y,i%5===0?8:4.4,1.5);cornisa(x,z,w,w,h,BLAN,{r:3.2},.5,.45);cajaR(x,h+2.2,z,8.6,3.5,8.6,METAL2[2],{v:3,t:13,r:2.6});cornisa(x,z,8.6,8.6,h+3.95,BLAN,{r:2.6},.8,.25);barandal(x,z,w+.8,w+.8,h+.45,{r:3.6});for(const e of [-1,1])seto(x+e*5.6,h+.45,z,.9,6);azoteas.push(new V(x+5.4,h+.45,z+5));for(const a of [-9.3,9.3])for(const b of [-9.3,9.3])arbol(x+a,z+b);},
  jardin(x,z,H=1){let y=0,w=19;const c=elige(['#d3cfc6','#bdb8ae']);for(let i=0;i<6;i++){const h=(i?7.6:8.2)*(i?H:1),ox=i?(i%2?1:-1)*1.1:0,oz=i?(i%3-1)*1.1:0;cajaR(x+ox,y+h/2,z+oz,w,h,w,c,{v:i%2?7:3,t:12,r:3.4});cornisa(x+ox,z+oz,w,w,y+h,BLAN,{r:3.4},.5,.4);barandal(x+ox,z+oz,w+.8,w+.8,y+h+.4,{r:3.8});y+=h+.4;const e=w/2-1.1;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+ox+a*e,Z=z+oz+b*e;seto(X,y,Z,a?.8:w*.45,b?.8:w*.45);if((i+a+b)%2)arbolito(X+b*w*.3,y,Z+a*w*.3,1.3);}azoteas.push(new V(x+ox+e-.6,y,z+oz+e-2));w-=2.3;}azotea(x,z,w+2,w+2,y);},
  bloques(x,z,H=1){let y=0;const g=elige(VIDRI);const n=Math.round(8*H);for(let i=0;i<n;i++){const w=i?11.4+az()*3.4:18,d=i?11.4+az()*3.4:18,h=i?7.2:5.4,ox=i?(az()-.5)*3.6:0,oz=i?(az()-.5)*3.6:0,k=i%3;cajaR(x+ox,y+h/2,z+oz,w,h,d,k===1?elige(CONCR):g,{v:k===1?4:2,t:k===1?12:9,r:k===2?1.4:0});cornisa(x+ox,z+oz,w,d,y+h,METAL2[k],{r:k===2?1.4:0,t:13},.14,.34);if(i<n-1)barandal(x+ox,z+oz,w+.1,d+.1,y+h+.34,{r:k===2?1.4:.05},'#565d68');y+=h+.34;if(i%2)azoteas.push(new V(x+ox+w/2-.9,y,z+oz+d/2-.9));}azotea(x,z,10,10,y);aguja(x-3,z-3,y,8);}
};
Object.assign(LOTE,{
  // cuatro casas distintas; la que da a la esquina de la calle se curva
  bloque(x,z){const k=Math.floor(az()*4);let i=0;for(const a of [-1,1])for(const c of [-1,1]){const w=8.4+az()*1.1,d=8.4+az()*1.1,cu=(i+k)%4<2,libres=[c>0?0:1,a>0?2:3],m=1<<((a>0?1:0)+(c>0?2:0)),h=[9.4,13.2,17.4,22.2,26.4][Math.floor(az()*5)];
      casa(x+a*5.35,z+c*5.35,w,d,h,libres,{v:[6,7,1,4,3,6,7,3][(i*3+k*2+Math.floor(az()*2))%8],r:cu?2.6+az()*1.6:0,m,atico:az()<.4});i++;}
    deco(x,.55,z,1.35,1.15,1.25,'#3f8a4f').esf=true;},
  // manzana en L con una gran esquina curva y patio arbolado
  manzana(x,z){const a=az()<.5?-1:1,c=az()<.5?-1:1,h=[16.4,20.4,24.4][Math.floor(az()*3)],v=elige([6,3,7,6]),t=v===6?0:v===3?12:10,co=elige(t===0?LADR:t===12?CONCR:PIEDR),bl=elige(PIEDR),m=1<<((a>0?1:0)+(c>0?2:0));
    const V1=[[x+a*4.4,z+c*4.4,11.4,11.4,h+4,6.4,m],[x-a*5.6,z+c*6.6,9,7,h,1.6,1<<((a>0?0:1)+(c>0?2:0))],[x+a*6.6,z-c*5.6,7,9,h,1.6,1<<((a>0?1:0)+(c>0?0:2))]];
    V1.forEach(([X,Z,w,d,hh,r,mm],i)=>{const R={r,m:mm};cajaR(X,hh/2,Z,w,hh,d,co,{...R,v,t});decoR(X,4.05,Z,w+.26,.32,d+.26,bl,{t:12,...R,r:r+.13});for(let y=8.2;y<hh-2;y+=v===7?3.2:4)decoR(X,y,Z,w+.2,.22,d+.2,bl,{t:12,...R,r:r+.1});cornisa(X,Z,w,d,hh,bl,R,.42,.55);if(i){azotea(X,Z,w,d,hh+.55);}else{cajaR(X,hh+2.2,Z,w-3,3.3,d-3,METAL2[2],{v:3,t:13,r:5,m});cornisa(X,Z,w-3,d-3,hh+3.85,BLAN,{r:5,m},.6,.25);barandal(X,Z,w+.7,d+.7,hh+.55,{r:r+.35,m});azoteas.push(new V(X-a*3,hh+4.1,Z-c*3));}});
    for(const [u,w] of [[-5.4,-5.4],[-2,-6],[-6,-2]])arbol(x+a*u,z+c*w);banco(x-a*2.4,z-c*2.6);deco(x-a*4.2,.10,z-c*4.2,10,.06,10,'#2f6b3c');},
  // barra redondeada de oficinas y pabellón con terraza, unidos por una pasarela
  medio(x,z){const g=az()<.5,R=(X,Z,w,d,y,h,o,c)=>g?cajaR(x+X,y+h/2,z+Z,w,h,d,c,o):cajaR(x+Z,y+h/2,z+X,d,h,w,c,o),h=[21,25,33][Math.floor(az()*3)],w1=20,d1=8.2,P=(X,Z)=>g?[x+X,z+Z]:[x+Z,z+X],S=(w,d)=>g?[w,d]:[d,w];
    const c1=elige(CONCR),[X1,Z1]=P(0,-5.7),[W1,D1]=S(w1,d1);cajaR(X1,h/2,Z1,W1,h,D1,c1,{v:elige([3,2,4]),t:12,r:4.1});losas(X1,Z1,W1,D1,4.05,h-1,4,.18,.26,BLAN,{r:4.1,t:12});cornisa(X1,Z1,W1,D1,h,BLAN,{r:4.1},.4,.5);azotea(X1,Z1,W1*.8,D1*.8,h+.5);
    const [X2,Z2]=P(-1.5,5.6),[W2,D2]=S(17,8.4);cajaR(X2,3.9,Z2,W2,7.8,D2,elige(PIEDR),{v:2,t:9,r:2.4});cornisa(X2,Z2,W2,D2,7.8,BLAN,{r:2.4},1,.4);barandal(X2,Z2,W2+1.8,D2+1.8,8.2,{r:3.3});const [X3,Z3]=P(3.5,6.2),[W3,D3]=S(6.5,5);cajaR(X3,10,Z3,W3,3.6,D3,METAL2[1],{v:3,t:13,r:1.6});cornisa(X3,Z3,W3,D3,11.8,BLAN,{r:1.6},.7,.28);seto(X2-(g?5:0),8.2,Z2-(g?0:5),2,1);arbolito(X2-(g?2.6:1),8.2,Z2-(g?1:2.6),1.2);azoteas.push(new V(X2-(g?5.5:0),8.2,Z2+(g?1.6:-5.5)));
    const [X4,Z4]=P(-4,0),[W4,D4]=S(2.6,4.6);cajaR(X4,8.05,Z4,W4,.3,D4,METAL2[1],{t:13,flota:true});barandal(X4,Z4,W4,D4,8.2);const [X5,Z5]=P(9,5);arbol(X5,Z5);},
  torre(x,z){const k=Object.keys(TORRE);TORRE[k[nTorre++%k.length]](x,z,.86+az()*.34);}
});
let nTorre=0;
// Silueta del borde: torres altas de volumen limpio
function torreBorde(x,z,k){const H=44+az()*62,c=elige([...VIDRI,...CONCR.slice(0,3)]),vi=VIDRI.includes(c),v=vi?2:elige([3,5,4]),t=vi?9:12;const f=k%6;
  if(f===0){const r=8.6;cajaR(x,H/2,z,17.2,H,17.2,c,{v,t,r});losas(x,z,17.2,17.2,12,H-4,12,.2,.5,METAL2[1],{r});cajaR(x,H+3,z,11,6,11,METAL2[0],{t:13,r:5.5});decoR(x,H+5.7,z,11.4,.3,11.4,'#fff0b8',{t:6,r:5.7});aguja(x,z,H+6,14);}
  else if(f===1){let y=0;for(const [w,q,r] of [[19,.5,3],[15,.3,2.4],[11,.2,1.8]]){const h=H*q;cajaR(x,y+h/2,z,w,h,w,c,{v:vi?2:5,t,r,ch:true});cornisa(x,z,w,w,y+h,METAL2[1],{r,ch:true,t:13},.3,.7);y+=h+.7;}cajaR(x,y+2.5,z,5,5,5,METAL2[2],{t:13,r:1.2,ch:true});aguja(x,z,y+5,16);}
  else if(f===2){for(const s of [-1,1]){const h=s<0?H:H*.8;cajaR(x+s*4.8,h/2,z,8.6,h,19,c,{v,t,r:4.3});losas(x+s*4.8,z,8.6,19,10,h-3,10,.2,.45,METAL2[1],{r:4.3});cornisa(x+s*4.8,z,8.6,19,h,METAL2[1],{r:4.3,t:13},.3,.8);}}
  else if(f===3){const h=H*.62;cajaR(x,h/2,z,18,h,18,c,{v,t,r:2});cornisa(x,z,18,18,h,METAL2[0],{r:2,t:13},.3,.6);cajaR(x+2,h+.6+H*.19,z-2,12.5,H*.38,12.5,c,{v,t,r:6.2});cornisa(x+2,z-2,12.5,12.5,h+.6+H*.38,METAL2[1],{r:6.2,t:13},.3,.6);decoR(x+2,h+H*.38+1.4,z-2,12,.3,12,'#fff0b8',{t:6,r:6});}
  else if(f===4){let y=0;for(let i=0;i<7;i++){const w=18-i*1.5,h=H/7;cajaR(x+(i%2?1:-1)*.7,y+h/2,z+(i%3-1)*.7,w,h,w,c,{v,t,r:w*.3});cornisa(x+(i%2?1:-1)*.7,z+(i%3-1)*.7,w,w,y+h,BLAN,{r:w*.3},.35,.5);y+=h+.5;}aguja(x,z,y,10);}
  else{cajaR(x,H/2,z,14.5,H,14.5,c,{v,t,r:.0});aletas(x,z,14.5,14.5,0,H,3,.8,.7,METAL2[1]);cornisa(x,z,14.5,14.5,H,METAL2[0],{t:13},.8,1);cajaR(x,H+3.6,z,9,5.2,9,c,{v:3,t:13,r:3});aguja(x+3,z+3,H+6,12);}
  azoteas.push(new V(x,H+1,z+7));}
edificio=comoCosa('Edificio',edificio);casa=comoCosa('Edificio',casa);balcon=comoCosa('Balcón',balcon);torreBorde=comoCosa('Rascacielos',torreBorde);
for(const [k,n] of Object.entries({cilindro:'Torre cilíndrica',deco:'Torre art déco',ondas:'Torre ondulada',prisma:'Torre facetada',gemelas:'Torre doble',hogar:'Torre de balcones',jardin:'Torre jardín',bloques:'Torre de bloques'}))TORRE[k]=comoCosa(n,TORRE[k]);
for(const [k,n] of Object.entries({bloque:'Arbusto',manzana:'Manzana',medio:'Oficinas',parque:'Jardín',templo:'Templo',castillo:'Castillo',piramide:'Pirámide',obra:'Edificio en obra',reloj:'Reloj'}))LOTE[k]=comoCosa(n,LOTE[k]);
caja(0,-.5,0,300,1,300,'#343944');
{
  const especiales=['parque','templo','obra','castillo','mercado','piramide','contenedores','reloj','parque','mercado','templo','obra','contenedores','castillo','parque','piramide'];
  const orden=[];for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)orden.push([i,j]);
  orden.sort((a,b)=>Math.hypot(a[0]+.5,a[1]+.5)-Math.hypot(b[0]+.5,b[1]+.5));
  orden.forEach(([i,j],n)=>{
    const x=i*30+15,z=j*30+15;
    deco(x,.04,z,22,.08,22,'#8c93a3');for(const s of [-1,1]){deco(x,.07,z+s*11,22.3,.14,.3,'#c9cedb');deco(x+s*11,.07,z,.3,.14,22.3,'#c9cedb');}
    const t=n%4===1?especiales[(n>>2)%especiales.length]:n%4===3?'torre':['manzana','bloque','medio','bloque','manzana','medio','bloque','manzana'][(n>>1)%8];LOTE[t](x,z);
  });
  for(let i=-5,k=0;i<5;i++)for(let j=-5;j<5;j++)if(i<-4||i>3||j<-4||j>3)torreBorde(i*30+15,j*30+15,k++);
  for(let k=-4;k<5;k++)for(let q=-120;q<120;q+=5){if(Math.abs(((q+2.5)%30+30)%30-15)<10.5){deco(k*30,.02,q+2.5,.18,.03,2.2,'#ffd23d');deco(q+2.5,.02,k*30,2.2,.03,.18,'#ffd23d');}}
  for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){
    const x=i*30,z=j*30;
    for(let s=-3;s<4;s++){deco(x+s,.02,z+4.6,.5,.03,1.6,'#e6ebf5');deco(x+4.6,.02,z+s,1.6,.03,.5,'#e6ebf5');}
    for(const s of [-1,1]){entorno.push({el:'rayo',p:new V(x+s*4.4,0,z+s*4.4),r:1.4});cosa('Farola',()=>{const fx=x+s*4.4,fz=z+s*4.4;cajaR(fx,2.6,fz,.16,5.2,.16,'#2b3040',{r:.08});decoR(fx,.28,fz,.36,.5,.36,'#2b3040',{r:.18,mini:1});decoR(fx,.72,fz,.24,.40,.24,'#2b3040',{r:.12,mini:1});deco(x+s*3.8,5.2,fz,1.4,.09,.09,'#2b3040');decoR(x+s*3.3,5.17,fz,.66,.10,.40,'#2b3040',{r:.19,mini:1});decoR(x+s*3.3,5.06,fz,.52,.13,.30,'#fff0b8',{r:.14,mini:1});});}
    deco(x+1.4,.025,z-1.2,1,.03,1,'#2b3040');for(const [a,b] of [[-4.75,2.6],[4.75,-2.6]]){cosa('Hidrante',()=>{decoR(x+a,.52,z+b,.32,.9,.32,'#c62a35',{r:.16,mini:1});decoR(x+a,.12,z+b,.46,.14,.46,'#c62a35',{r:.23,mini:1});decoR(x+a,1.01,z+b,.40,.12,.40,'#e8b81f',{r:.20,mini:1});decoR(x+a,1.12,z+b,.22,.14,.22,'#c62a35',{r:.11,mini:1});deco(x+a,.70,z+b,.56,.15,.15,'#e8b81f');deco(x+a,.70,z+b,.16,.16,.50,'#e8b81f');});cosa('Basurero',()=>{const bx=x+a*1.13,bz=z+b*2.1;decoR(bx,.5,bz,.56,.9,.56,'#3a3f4f',{r:.28,mini:1});decoR(bx,.98,bz,.64,.10,.64,'#5a6272',{r:.32,mini:1});decoR(bx,.30,bz,.60,.06,.60,'#5a6272',{r:.30,mini:1});decoR(bx,1.06,bz,.34,.08,.34,'#3a3f4f',{r:.17,mini:1});});}
    if(i||j)for(const v of [0,1])if(az()<.75){
      const u=(9+az()*11)*(az()<.5?-1:1),s=az()<.5?-2.9:2.9,cx=v?x+s:x+u,cz=v?z+u:z+s,c=elige(['#d9d9e0','#c62a35','#2f6fd0','#e8b81f','#3f8a4f']);
      entorno.push({el:'gasolina',p:new V(cx,0,cz),r:2});
      cosa('Auto',()=>{pinturaAuto=true;for(const [a,y,b,w,h,d,q,o] of COCHE(c)){const D=[cx+(v?b:a),y,cz+(v?a:b),v?d:w,h,v?w:d,q];if(o.s)cajaR(...D,{r:o.r});else if(o.r)decoR(...D,{r:o.r,mini:1});else{const k=deco(...D);if(o.g)k.rueda=1;}}pinturaAuto=false;});
    }
  }
  // Pasarelas: solo donde hay fachada recta a los dos lados de la calle, y llegan hasta ella
  for(let i=0;i<56;i++)az();
  {let s=4177;const r=()=>(s=(s*16807)%2147483647)/2147483647,L=[];for(const e of [0,1])for(let k=-3;k<4;k++)for(let j=-4;j<4;j++)for(const u of [0,-4.5,4.5])for(const y of [8.6,11.8,15,18.2])L.push({e,k,l:j*30+15+u,y,b:e+'/'+k+'/'+j,o:r()+(Math.hypot(k*30,j*30+15)>62?.6:0)});L.sort((a,b)=>a.o-b.o);
  const hechas=new Set();let n=0;
  for(const q of L){if(n>=14)break;if(hechas.has(q.b))continue;const V=[],eje=q.k*30,E=q.e?['z','x']:['x','z'];
    for(const b of cajas)if(!b.fijo&&b.min[E[1]]<q.l+1.3&&b.max[E[1]]>q.l-1.3&&b.min.y<q.y+2.6&&b.max.y>q.y-.3&&b.min[E[0]]<eje+11&&b.max[E[0]]>eje-11)V.push(b);
    let ok=true;const D=[0,0];
    for(const [i,g] of [[0,-1],[1,1]]){const d=[];for(const a of [-1.2,0,1.2])for(const h of [.1,2.3]){let m=99;for(const b of V){const p=q.l+a;if(b.min[E[1]]>p||b.max[E[1]]<p||b.min.y>q.y+h||b.max.y<q.y+h)continue;const w=b.red;let c=g>0?b.min[E[0]]-eje:eje-b.max[E[0]];if((g>0?b.max[E[0]]-eje:eje-b.min[E[0]])<=0)continue;if(w&&w.r>.05){const o=p-(q.e?w.cx:w.cz),t=Math.abs(o)-((q.e?w.hx:w.hz)-w.r),n=q.e?(o>0?1:0)+(g>0?0:2):(g>0?0:1)+(o>0?2:0);if(t>0&&(w.m>>n&1))c+=t>=w.r?9:w.ch?t:w.r-Math.sqrt(w.r*w.r-t*t);}if(c<m)m=c<2||!b.ventanas?-1:c;}d.push(m);}
      const lo=Math.min(...d),hi=Math.max(...d);if(lo<3||hi>9.6||hi-lo>1.1){ok=false;break;}D[i]=hi;}
    if(!ok)continue;hechas.add(q.b);n++;
    const W=D[0]+D[1]+.3,c=eje+(D[1]-D[0])/2,X=q.e?q.l:c,Z=q.e?c:q.l,f=(w,h,d)=>q.e?[d,h,w]:[w,h,d],en=(u,v)=>q.e?[X+v,Z+u]:[X+u,Z+v],y=q.y,techo=n%2===0;
    cosa('Puente',()=>{caja(X,y,Z,...f(W,.36,2.5),'#8b90a0').tipo=12;for(const v of [-1,1]){const [px,pz]=en(0,v*1.32);deco(px,y-.02,pz,...f(W,.52,.16),'#3d434d').tipo=5;}
      barandal(X,Z,...(q.e?[2.5,W]:[W,2.5]),y+.18,{r:0});for(let u=-W/2+.9;u<W/2-.5;u+=1.55){const [px,pz]=en(u,0);deco(px,y-.27,pz,...f(.14,.2,2.4),'#3d434d').tipo=5;if(techo)for(const v of [-1.2,1.2]){const [ax,az2]=en(u,v);deco(ax,y+1.4,az2,...f(.09,2.5,.09),'#3d434d').tipo=5;}}
      if(techo){caja(X,y+2.72,Z,...f(W,.14,2.8),'#9fb6c4').tipo=5;const [px,pz]=en(0,0);deco(px,y+2.61,pz,...f(W-.8,.05,.22),'#fff0c8');}});}}
  for(let i=-8;i<8;i++)cosa('Vía elevada',()=>{caja(i*15+7.5,8,60,15,.6,4,'#7f8cb0');for(const s of [-.8,.8])deco(i*15+7.5,8.38,60+s,15,.12,.12,'#c3cad9');});
  for(let i=-7;i<8;i++)cosa('Pilar',()=>{cajaR(i*15,3.85,60,1,7.7,1,'#5d6680',{r:.5});decoR(i*15,7.3,60,1.8,.8,1.8,'#5d6680',{r:.9});decoR(i*15,.35,60,1.5,.7,1.5,'#5d6680',{r:.75});});
  for(let i=0;i<4;i++){const x=-14+i*9.3;cosa('Vagón',()=>{cajaR(x,10.1,60,9,2.8,2.8,'#d9d9e0',{t:13,r:.55});decoR(x,11.55,60,8.4,.16,2.1,'#a4a9b1',{t:13,r:.7});decoR(x,11.72,60,2.2,.3,1.2,'#7b8390',{t:5,r:.3});decoR(x,8.62,60,8.2,.3,2.2,'#2b3040',{t:5,r:.4});for(const s of [-1,1]){for(const a of [-2.9,-.0,2.9]){deco(x+a,10.55,60+s*1.42,1.7,.95,.06,'#2b3040');deco(x+a,10.55,60+s*1.45,1.55,.8,.05,'#1b2238');}for(const a of [-1.45,1.45])deco(x+a,10.15,60+s*1.42,.95,2.1,.06,'#7b8390');deco(x,9.25,60+s*1.42,7.9,.26,.06,'#e8333f');}for(const a of [-1,1])deco(x+a*4.5,10.6,60,.06,1,1.5,'#1b2238');});}
}
// Lo que ya flota de origen (puentes) no se derrumba
const tocan=(a,b)=>a.min.x<=b.max.x+.08&&a.max.x>=b.min.x-.08&&a.min.y<=b.max.y+.08&&a.max.y>=b.min.y-.08&&a.min.z<=b.max.z+.08&&a.max.z>=b.min.z-.08;
let marcaA=0;
function sinApoyo(lista,raiz){
  const s=++marcaA,cola=[];let n=0;for(const b of lista)if(raiz(b)){b.sa=0;cola.push(b);}else{b.sa=s;n++;}
  const ve=(b,l)=>{for(let k=0;k<l.length;k++){const o=l[k];if(o.sa===s&&tocan(b,o)){o.sa=0;n--;cola.push(o);}}};
  while(cola.length&&n){const b=cola.pop();if(grandes.length)ve(b,grandes);
    for(let i=Math.floor((b.min.x-.09)/TC),I=Math.floor((b.max.x+.09)/TC);i<=I;i++)for(let j=Math.floor((b.min.z-.09)/TC),J=Math.floor((b.max.z+.09)/TC);j<=J;j++){const l=celdas.get(claveC(i,j));if(l)ve(b,l);}}
  return n?lista.filter(b=>b.sa===s):[];
}
sinApoyo(cajas.filter(b=>!b.fijo),b=>b.min.y<.42).forEach(b=>b.flota=true);
{
  const mal=new Set(),t1=new V(),t2=new V();
  for(const o of decos){
    if(o.esf||o.red)continue;
    const s=o.getSize(t1),v=s.x*s.y*s.z;
    for(const b of cajas){if(b.fijo||!b.intersectsBox(o))continue;const i=b.clone().intersect(o).getSize(t2);
      const dentro=i.x*i.y*i.z/v;if(dentro>.97||(b.ventanas&&dentro>.3)){mal.add(o);break;}}
  }
  for(const l of [decos,...[...sectores.values()].map(s=>s.decos)])for(let i=l.length-1;i>=0;i--)if(mal.has(l[i])){l[i].fuera=true;l.splice(i,1);}
}
sectores.forEach(pintarSector);grupos.forEach(pintarGrupo);
// Horizonte: torres lejanas que solo se ven. Dan profundidad y cambian de universo con todo lo demás
const lejania=(()=>{
  const L=[];let s=991;const r=()=>(s=(s*16807)%2147483647)/2147483647,C=[...VIDRI.map(c=>[c,9,2]),...CONCR.slice(0,3).map(c=>[c,12,3]),...PIEDR.slice(0,2).map(c=>[c,10,5]),['#8a5a44',0,1]];
  for(let i=0;i<170;i++){const a=r()*6.2832,R=182+Math.pow(r(),.75)*210,q=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),x=Math.cos(a)*R/Math.pow(q,.45),z=Math.sin(a)*R/Math.pow(q,.45);if(Math.abs(x)<166&&Math.abs(z)<166)continue;const w=13+r()*16,d=13+r()*16,h=24+Math.pow(r(),1.6)*135,c=C[Math.floor(r()*C.length)],k=r(),rr=k<.3?Math.min(w,d)/2:k<.55?3+r()*3:0,ch=k>.42&&k<.55;L.push([x,0,z,w,h,d,rr,ch,c]);
    if(r()<.55){const e=.5+r()*.25,h2=h*(.15+r()*.3);L.push([x,h,z,w*e,h2,d*e,rr*e,ch,c]);if(r()<.5)L.push([x,h+h2,z,1,12+r()*16,1,0,false,['#7b8390',13,0]]);}}
  const n=L.length+1,geo=geoPrisma.clone(),bajo=geo.setIndex(geoPrisma.medio),at=k=>new THREE.InstancedBufferAttribute(new Float32Array(n*k),k);for(const [k,q] of [['aTipo',4],['aCen',3],['aTam',3],['aRad',2]])geo.setAttribute(k,at(q));
  const m=new THREE.InstancedMesh(geo,matCurvo,n),A=geo.attributes;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
  const pon=(i,x,y,z,w,h,d,rr,ch,[c,t,v])=>{m.setMatrixAt(i,matTmp.compose(posTmp.set(x,y+h/2,z),quatNulo,tamTmp.set(w,h,d)));m.setColorAt(i,colorTmp.set(c));A.aCen.setXYZ(i,x,y+h/2,z);A.aTam.setXYZ(i,w,h,d);A.aTipo.setXYZW(i,t,v,1,r());A.aRad.setXY(i,rr,15+(ch?16:0));};
  L.forEach((q,i)=>pon(i,...q));pon(n-1,0,-1.03,0,1100,1,1100,0,false,['#343944',2,0]);m.frustumCulled=false;scene.add(m);return m;})();
const BASEC=cajas.length; // cajas de la ciudad entera
// Puntos libres sobre las calles para repartir objetos
const puntosCalle=[];
for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const [a,b] of [[0,0],[15,0],[0,15]]){const x=i*30+a,z=j*30+b;if(Math.hypot(x,z)>12&&Math.hypot(x,z+20)>8&&Math.abs(z-60)>3&&Math.abs(x)<94&&Math.abs(z)<94)puntosCalle.push(new V(x,1,z));}
for(let i=puntosCalle.length-1;i>0;i--){const j=Math.floor(az()*(i+1));[puntosCalle[i],puntosCalle[j]]=[puntosCalle[j],puntosCalle[i]];}
function sitioCalle(max=999){const i=puntosCalle.findIndex(p=>Math.hypot(p.x,p.z)<max);return puntosCalle.splice(i<0?0:i,1)[0]||new V(0,1,30);}
const techosCerca=azoteas.filter(p=>!cajas.some(b=>b.containsPoint(p.clone().setY(p.y+1)))&&Math.hypot(p.x,p.z)<60&&p.y<26);
const sitioTecho=()=>techosCerca.splice(Math.floor(az()*techosCerca.length),1)[0].clone().add(new V(0,.9,0));

// Manos y telarañas
function capsula(rad,largo,mat,x,y,z){
  const m=new THREE.Mesh(new THREE.CapsuleGeometry(rad,largo,4,10),mat);m.position.set(x,y,z);return m;
}
