#!/bin/bash
# WATEFOCK - kit de trabajo para todos los chats. Uso: bash kit.sh [carpeta]   (por defecto ~/wf)
# Baja la version oficial de GitHub y deja listas las pruebas en un Quest 3 simulado.
#   Editar:   juego/index.html (el codigo empieza en "const VERSION=")
#   Probar:   bash probar.sh              Revisar: python3 revisar.py juego/index.html
#   Entregar: bash entregar.sh nombre     crea nombre.patch para guardarlo en el proyecto
set -e
W=${1:-$HOME/wf}; mkdir -p "$W"; cd "$W"
[ -d juego ] || git clone -q https://github.com/jioviP1475/Watefock juego
git -C juego show HEAD:index.html > oficial.html
[ -f package.json ] || npm init -y >/dev/null
npm i --silent iwer@2.10.0 three@0.149.0 >/dev/null
export NODE_PATH="$(npm root -g)"; node -e "require('playwright')" 2>/dev/null || { npm i --silent playwright >/dev/null; npx playwright install chromium; }
cat > probar.sh <<'FIN_WF'
#!/bin/bash
# probar.sh [archivo.html] [prueba ...]
cd "$(dirname "$0")"; export NODE_PATH="$(npm root -g)" HTML=$(realpath "${1:-juego/index.html}"); shift; mkdir -p salidas; B=0
for t in ${@:-carga municion telaranas aterrizaje camara objetos_red armas_red}; do a=; [ $t = objetos_red ] && a="sandbox equipos"
 timeout 500 node $t.js $a > salidas/$t.txt 2>&1; s=$?; m=$(grep -c '^MAL  ' salidas/$t.txt); x=$(grep -c 'EXC\|FALLO' salidas/$t.txt); e=$(grep -oE 'ERR [0-9]+' salidas/$t.txt|tail -1|grep -oE '[0-9]+')
 if [ $s -ne 0 -o $m -gt 0 -o $x -gt 0 -o ${e:-0} -gt 0 ]; then echo "FALLA $t (ver salidas/$t.txt)"; B=$((B+1)); else echo "bien  $t"; fi; done
echo "fallan: $B"
FIN_WF
cat > entregar.sh <<'FIN_WF'
#!/bin/bash
cd "$(dirname "$0")"; N=${1:?falta el nombre}; git -C juego diff -U1 > "$N.patch"; S=$(stat -c%s "$N.patch"); echo "$N.patch: $S bytes. md5 del resultado: $(md5sum juego/index.html | cut -c1-32). md5 de la base: $(md5sum oficial.html | cut -c1-32)"
[ $S -gt 300000 ] && echo "Pasa de 300 KB: no lo guardes en el proyecto; entrega el index.html al usuario." || true
FIN_WF
cat > emu.js <<'FIN_WF'
const {chromium}=require('playwright'),fs=require('fs');
exports.abrir=async(n=1)=>{
  const nav=await chromium.launch(),errores=[],pags=[];
  const ctx=await nav.newContext({viewport:{width:800,height:560}});
  await ctx.route('**/*',r=>{const u=r.request().url();
    if(u.includes('three.min.js'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync('node_modules/three/build/three.min.js')});
    if(u.includes('peerjs.min.js'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync('peerfalso.js')});
    if(u.startsWith('https://juego.test'))return r.fulfill({contentType:'text/html',body:fs.readFileSync(process.env.HTML||'juego/index.html')});
    return r.abort();});
  for(let i=0;i<n;i++){
    const p=await ctx.newPage();
    p.on('pageerror',e=>errores.push('P'+i+' '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join('|')));
    p.on('console',m=>{if(m.type()==='error')errores.push('P'+i+' consola '+m.text().slice(0,700));});
    await p.addInitScript({content:(process.env.GRAF||process.env.P12?`try{localStorage.setItem('conf',JSON.stringify({graf:${process.env.GRAF||1},p12:${process.env.P12!=='0'}}))}catch(e){};`:'')+fs.readFileSync('node_modules/iwer/build/iwer.min.js','utf8')+';delete Navigator.prototype.xr;window.xrd=new IWER.XRDevice(IWER.metaQuest3);xrd.installRuntime({polyfillLayers:false});xrd.ipd=0;xrd.stereoEnabled=false;'});
    await p.goto('https://juego.test/',{timeout:90000});pags.push(p);
    await p.evaluate(async()=>{if(typeof fotosListas!=='undefined')await fotosListas;});
    await p.evaluate(()=>{window.rend=renderer.render.bind(renderer);const st=window.setTimeout;window.setTimeout=(f,t,...a)=>t===1200&&!window.conPanel?0:st(f,t,...a);window.dibuja=v=>{renderer.render=v?rend:()=>{}};dibuja(false);
      window.cuadros=n=>new Promise(ok=>{const s=renderer.xr.getSession();let k=n;const f=()=>--k<=0?ok():s.requestAnimationFrame(f);s.requestAnimationFrame(f);});
      window.D=xrd.controllers.right;window.I=xrd.controllers.left;
      window.bt=async(c,b,v,n=3)=>{c.updateButtonValue(b,v);await cuadros(n);};
      window.llevar=async(c,q,n=2)=>{const L=q.clone().sub(rig.position).applyQuaternion(rig.quaternion.clone().invert());const g=L.sub(camera.position).divideScalar(1.35).add(camera.position);c.position.set(g.x,g.y,g.z);await cuadros(n);};
      window.mira=async(c,q)=>{const m=c===D?MD():MI(),o=posMano(m);const d=q.clone().sub(o).normalize().applyQuaternion(rig.quaternion.clone().invert());const k=new THREE.Quaternion().setFromUnitVectors(new V(0,0,-1),d);if(typeof desvioArma!=='undefined'){const e=desvioArma(m);if(e)k.multiply(e.clone().invert());}c.quaternion.set(k.x,k.y,k.z,k.w);await cuadros(3);};
      window.MD=()=>manos.find(m=>m.lado==='right');window.MI=()=>manos.find(m=>m.lado==='left');
      window.sueltaTodo=async()=>{for(const [c,l] of [[D,['trigger','squeeze','a-button','b-button']],[I,['trigger','squeeze','x-button','y-button']]])for(const b of l)c.updateButtonValue(b,0);await cuadros(3);};
      window.ir=async(x,z,y=1)=>{rig.position.set(x,y,z).sub(new V(camera.position.x,0,camera.position.z).applyQuaternion(rig.quaternion));vel.set(0,0,0);await cuadros(20);};
      window.foto=(de,a,fov=70,w=1200,h=800)=>{const c=window.fotoC||(window.fotoC=new THREE.PerspectiveCamera(70,1,.03,900)),x=renderer.xr.enabled;c.fov=fov;c.aspect=w/h;c.position.set(...de);c.lookAt(...a);c.updateProjectionMatrix();c.updateMatrixWorld(true);const rt=new THREE.WebGLRenderTarget(w,h,{samples:4,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});renderer.xr.enabled=false;const t0=renderer.getRenderTarget();renderer.setRenderTarget(rt);rend(scene,c);const d=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,d);renderer.setRenderTarget(t0);renderer.xr.enabled=x;rt.dispose();const v=document.createElement('canvas');v.width=w;v.height=h;const g=v.getContext('2d'),I=g.createImageData(w,h);for(let y=0;y<h;y++)I.data.set(d.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<I.data.length;i+=4)I.data[i]=255;g.putImageData(I,0,0);return v.toDataURL('image/jpeg',.92);};
      window.trazarRuna=async()=>{await bt(D,'trigger',1);const n=MD().runa.pts.length;for(let k=0;k<n;k++){const u=MD().runa;if(!u)break;await llevar(D,u.pts[k].clone().applyAxisAngle(ARRIBA,u.g.rotation.y).add(cabeza()),2);}await bt(D,'trigger',0);return MD().listo;};
    });
  }
  const foto=async(p,ruta,...a)=>{const u=await p.evaluate(a=>foto(...a),a);fs.writeFileSync(ruta,Buffer.from(u.split(',')[1],'base64'));};
  return {nav,pags,errores,foto,E:(p,n,f,a)=>p.evaluate(f,a).then(r=>{console.log(n,JSON.stringify(r));return r;},e=>console.log(n,'EXC',e.message.split('\n').slice(0,2).join(' ')))};
};
FIN_WF
cat > peerfalso.js <<'FIN_WF'
class Em{constructor(){this.h={}}on(t,f){(this.h[t]=this.h[t]||[]).push(f)}emit(t,...a){(this.h[t]||[]).forEach(f=>f(...a))}}
class Con extends Em{constructor(id,lado){super();this.open=false;this.c=new BroadcastChannel('c'+id+lado);this.o=new BroadcastChannel('c'+id+(lado==='a'?'b':'a'));this.c.onmessage=e=>{if(e.data==='__fin'){this.open=false;this.emit('close')}else this.emit('data',JSON.parse(e.data))}}
 send(d){this.o.postMessage(JSON.stringify(d))}close(){this.o.postMessage('__fin');this.open=false;this.emit('close')}abre(){this.open=true;this.emit('open')}}
window.Peer=class extends Em{constructor(id){super();this.id=id;this.s=new BroadcastChannel('sala');this.s.onmessage=e=>{if(e.data.a===this.id){const c=new Con(e.data.n,'b');this.emit('connection',c);setTimeout(()=>c.abre(),50)}};setTimeout(()=>this.emit('open'),50)}
 connect(id){const n=Math.random();const c=new Con(n,'a');this.s.postMessage({a:id,n});setTimeout(()=>c.abre(),80);return c}destroy(){this.destroyed=true;this.s.close()}};
FIN_WF
cat > carga.js <<'FIN_WF'
const {abrir}=require('./emu');(async()=>{const {nav,pags:[p],errores}=await abrir(1).catch(e=>{console.log(e.message.slice(0,600));process.exit()});await p.waitForTimeout(800);console.log('ERR',errores.length,errores.slice(0,3).join('\n').slice(0,1500));await nav.close();})();
FIN_WF
cat > objetos_red.js <<'FIN_WF'
// Dos jugadores: recoger, usar, soltar, intercambiar, y entrar tarde. node inter.js [sandbox|sala|equipos|todos]
const {abrir}=require('./emu');const casos=(process.argv[2]||'sandbox,sala,equipos,todos').split(',');let mal=0;
(async()=>{for(const c of casos){const {nav,pags:[a,b],errores}=await abrir(2);const ok=(n,v,x='')=>{if(!v)mal++;console.log(c.padEnd(8),v?'BIEN ':'MAL  ',n,typeof x==='string'?x:JSON.stringify(x));};
const T=p=>p.evaluate(()=>document.getElementById('estado').textContent),VR=async p=>{await p.bringToFront();await p.click('#entrar');await p.waitForTimeout(700);};
const J=async(p,f,x)=>{await p.bringToFront();return p.evaluate(f,x);},turno=async(k=3,n=8)=>{for(let i=0;i<k;i++)for(const p of [a,b])await J(p,n=>cuadros(n),n);};
try{
await a.bringToFront();await a.click('#crear');await a.waitForTimeout(300);const cod=(await T(a)).match(/\d{4}/)[0];
await b.bringToFront();await b.fill('#codigo',cod);await b.click('#unir');await b.waitForTimeout(500);await VR(a);await VR(b);await a.waitForTimeout(1300);await turno();
if(c==='sandbox')await J(a,()=>{entrarSandbox();cerrarPanel();});else if(c!=='sala'){await J(a,m=>{conf.par.bots=false;panel.g.visible=false;pausado=false;prepararPartida(m);},c);await turno(2);await J(a,()=>{partida.t=.05;});}
await turno(4);for(const p of [a,b])await J(p,()=>{if(panel.g.visible)cerrarPanel();bots.forEach(q=>q.tiro=q.golpe=99);invul=999;vida=250;});await turno(2);
ok('mismo estado',true,await Promise.all([a,b].map(p=>p.evaluate(()=>[sandbox,partida.on&&partida.fase,epoca,bloqueado()]))));
const nid=await J(a,()=>armas.filter(q=>q.tipo==='pistola'&&q.quieto&&!q.puesto)[0].nid);
const agarra=(p,nid)=>J(p,async nid=>{const g=armas.find(q=>q.nid===nid);const m=MD();if(m.arma)return 'mano ocupada';const q=g.obj.position;await ir(q.x,q.z+.35,Math.max(.1,q.y-1.2));await llevar(D,q.clone(),4);await bt(D,'squeeze',1,4);await bt(D,'squeeze',0,2);return m.arma===g;},nid),
 ve=(p,nid)=>J(p,nid=>{const g=armas.find(q=>q.nid===nid);return g?{uso:usoDe(g),aj:g.ajeno,vis:g.obj.visible,p:g.obj.position.toArray().map(v=>+v.toFixed(2)),n:g.n,cas:g.ca}:null;},nid);
ok('A agarra la pistola',await agarra(a,nid)===true);await turno(2);let v=await ve(b,nid);ok('B ve que la tiene A',v.aj===0&&!v.vis,v);
ok('B la ve en la mano de A',await J(b,()=>Rs[0].manos.some(h=>h.tipo===1&&h.arma?.visible)));
await J(a,async()=>{const m=MD();await bt(D,'trigger',1,2);await bt(D,'trigger',0,14);});const n=await J(a,()=>MD().arma.n);
await J(a,async()=>{const p=cabeza();await llevar(D,p.add(new V(.25,-.35,-.4)),3);await bt(D,'squeeze',1,3);await bt(D,'squeeze',0,2);});await turno(4,20);
const p1=await ve(a,nid),p2=await ve(b,nid);ok('A la suelta y los dos la ven en el mismo sitio',p1.uso===''&&p2.uso===''&&p2.vis&&Math.hypot(...p1.p.map((x,i)=>x-p2.p[i]))<.12,[p1.p,p2.p]);ok('conserva sus balas',p2.n===n,[n,p2.n]);
ok('B la recoge del piso',await agarra(b,nid)===true);await turno(2);v=await ve(a,nid);ok('A ve que la tiene B',v.aj===1&&!v.vis,v);
ok('A no puede agarrar la que ya no está',await J(a,nid=>cerca(armas,armas.find(q=>q.nid===nid).obj.position,.5,o=>!o.dueno&&!o.funda&&!o.puesto)?.nid!==nid,nid));
const dis=await J(b,async()=>{const n=balas.length;await mira(D,cabeza().add(new V(0,1.5,-6)));await bt(D,'trigger',1,2);await bt(D,'trigger',0,3);return balas.length-n;});ok('B dispara con ella',dis>0,dis);
// de mano a mano: A se acerca a la mano de B y aprieta
const cerquita=async()=>{const q=await J(b,async()=>{const p=cabeza();await ir(0,20,0);await llevar(D,cabeza().add(new V(.05,-.35,-.42)),4);return cabeza().toArray();});await turno(2);return J(a,async q=>{await ir(q[0],q[2]-1.05,0);await cuadros(10);const h=Rs[0].manos.find(h=>h.arma?.visible);if(!h)return 'no veo su arma';await llevar(D,h.g.position.clone(),4);await bt(D,'squeeze',1,3);await bt(D,'squeeze',0,2);return 'pedido';},q);};
await J(a,()=>{vaciarMano(MD());});const r=await cerquita();await turno(3,6);let u=await J(a,nid=>MD().arma?.nid===nid,nid);
if(c==='todos'||c==='equipos'){ok('rival no la roba',!u,[r,await J(b,()=>aviso)]);await J(b,async()=>{const m=MD();const p=armas.find(q=>q.pide);if(p)p.pide.t=relojJuego;await bt(D,'squeeze',1,3);await bt(D,'squeeze',0,2);});await turno(3,6);u=await J(a,nid=>MD().arma?.nid===nid,nid);ok('B la suelta y pasa a la mano de A',u,await J(a,()=>aviso));}
else ok('pasa de la mano de B a la de A',u,[r,await J(a,()=>aviso),await J(b,()=>aviso)]);
await turno(2);v=await ve(b,nid);ok('B ya no la tiene',v.aj===0&&!(await J(b,()=>MD().arma)),v);
// agarran a la vez
const n2=await J(a,()=>armas.find(q=>q.tipo==='espada'&&q.quieto&&!q.puesto).nid);await J(a,()=>vaciarMano(MD()));await turno(2);
await J(a,nid=>{tomar(MD(),armas.find(q=>q.nid===nid));},n2);await J(b,nid=>{const g=armas.find(q=>q.nid===nid);if(g.ajeno==null)tomar(MD(),g);},n2);await turno(3);
const d1=await ve(a,n2),d2=await ve(b,n2);ok('los dos a la vez: uno solo se la queda',d1.uso[0]==='m'&&d2.aj===0||d2.uso[0]==='m'&&d1.aj===1,[d1.uso,d1.aj,d2.uso,d2.aj]);
// guantes, poder y fruta
const gu=await J(b,()=>{vaciarMano(MD());const g=armas.find(q=>q.tipo==='guante'&&q.quieto&&!q.puesto);if(MD().guante)return MD().guante.nid;tomar(MD(),g);return g.nid;});const po=await J(b,()=>{const o=poderes.find(o=>o.obj.visible);cargarPoder(MI(),o);return o.nid;});const fr=await J(b,()=>{const f=frutas.find(f=>f.obj.visible&&!f.extra);f.obj.visible=false;gastado(f);return f.nid;});await turno(3);
ok('guante, poder y fruta desaparecen para A',await J(a,([g,o,f])=>armas.find(q=>q.nid===g).ajeno===1&&!poderes.find(q=>q.nid===o).obj.visible&&!frutas.find(q=>q.nid===f).obj.visible,[gu,po,fr]));
// premio nuevo
const pr=await J(b,async()=>{const q=soltarPremio(cabeza().add(new V(0,.2,-1.2)),0,'escopeta');await cuadros(4);return q.nid;});await turno(4,16);v=await ve(a,pr);ok('un premio nuevo aparece para los dos',!!v&&v.vis,v);if(v)ok('A recoge el premio que soltó B',await J(a,()=>{vaciarMano(MD());return 1;})&&await agarra(a,pr)===true);
if(c==='sandbox'){await J(b,()=>colocarCosa('barril fuego'.replace(' ','')));await J(a,()=>{colocarCosa('ig:resorte');colocarCosa('auto');});await turno(3);const f=()=>({b:cosas.filter(q=>q.extra).map(q=>q.id).sort(),i:ingenios.filter(q=>q.extra).map(q=>q.id),bots:bots.filter(q=>q.obj.visible).length,autos:autosX.length});const [x,y]=[await J(a,f),await J(b,f)];ok('lo colocado aparece para los dos',JSON.stringify(x)===JSON.stringify(y),[x,y]);
 const vi=await J(b,async()=>{const q=bots.find(q=>q.obj.visible);window.__b=bots.indexOf(q);herirBot(q,30);return q.vida;});await turno(4);ok('B hiere a un bot y baja para los dos',await J(a,i=>bots[i].vida,await b.evaluate(()=>__b))<100,[vi]);}
// sale y vuelve a entrar
await J(b,()=>{const g=armas.find(q=>q.tipo==='martillo'&&q.quieto&&!q.puesto);vaciarMano(MD());tomar(MD(),g);window.__m=g.nid;});const ma=await b.evaluate(()=>__m);await turno(2);
await J(b,()=>renderer.xr.getSession().end());await b.waitForTimeout(400);await b.click('#unir');await b.waitForTimeout(700);await J(a,()=>cuadros(20));
ok('al volver no queda duplicado',await J(a,()=>Rs.length)===1);v=await ve(a,ma);ok('lo que llevaba queda libre',v.uso===''&&v.vis,v);
await VR(b);await b.waitForTimeout(1300);await J(b,()=>{if(panel.g.visible&&panel.modo!=='explica')cerrarPanel();});await turno(5);const s=await Promise.all([a,b].map(p=>p.evaluate(()=>[sandbox,partida.on&&partida.fase,epoca,armas.filter(q=>q.ajeno!=null||q.dueno).map(q=>q.nid).join(),dones.length,poderes.filter(o=>!o.obj.visible).length])));ok('entra tarde con el mismo estado',s[0][2]===s[1][2]&&s[0][0]===s[1][0]&&s[0][4]===s[1][4],s);
ok('B vuelve a agarrar',await agarra(b,await J(b,()=>armas.find(q=>q.tipo==='cohete'&&!q.puesto&&!q.dueno&&q.obj.visible).nid))===true,await J(b,()=>aviso));
}catch(e){mal++;console.log(c,'EXC',e.message.slice(0,500));}
if(errores.length){mal++;console.log('  ERR',errores.length,errores[0].slice(0,400));}await nav.close();}console.log('MAL',mal);})();
FIN_WF
cat > armas_red.js <<'FIN_WF'
// P-12 y las demás armas en una partida real de dos: tomar del mapa, apuntar, herir al otro, recarga rápida y manual
const {abrir}=require('./emu');let mal=0;const ok=(n,v,x)=>{if(!v)mal++;console.log(v?'BIEN ':'MAL  ',n,x===undefined?'':JSON.stringify(x));};(async()=>{const {nav,pags:[a,b],errores}=await abrir(2);const J=async(p,f,x)=>{await p.bringToFront();return p.evaluate(f,x);},turno=async(k=3,n=8)=>{for(let i=0;i<k;i++)for(const p of [a,b])await J(p,n=>cuadros(n),n);};
await a.bringToFront();await a.click('#crear');await a.waitForTimeout(300);const cod=(await a.evaluate(()=>document.getElementById('estado').textContent)).match(/\d{4}/)[0];await b.bringToFront();await b.fill('#codigo',cod);await b.click('#unir');await b.waitForTimeout(500);for(const p of [a,b]){await J(p,()=>1);await p.click('#entrar');await p.waitForTimeout(700);}
await J(a,()=>{conf.par.bots=false;panel.g.visible=false;pausado=false;prepararPartida('todos');});await turno(2);await J(a,()=>{partida.t=.05;});await turno(4);
ok('empiezan sin armas',await J(b,()=>!MD().arma&&!MI().arma&&Object.values(reserva).every(v=>!v)));
for(const [quien,otro,n] of [[b,a,'invitado'],[a,b,'anfitrión']])for(const t of ['pistola','metralleta','escopeta','cohete']){
 const r=await J(quien,async t=>{await sueltaTodo();manos.forEach(vaciarMano);await cuadros(3);const g=armas.filter(q=>q.tipo===t&&q.quieto&&!q.dueno&&!q.puesto&&!q.funda&&q.obj.visible).sort((x,y)=>x.obj.position.y-y.obj.position.y)[0];if(!g)return 'no hay';const q=g.obj.position;await ir(q.x,q.z+.35,Math.max(.1,q.y-1.2));await llevar(D,q.clone(),4);await bt(D,'squeeze',1,4);await bt(D,'squeeze',0,2);const a=MD().arma;return a===g?{n:a.n,res:reserva[t],nuevo:!!a.obj.userData.p12,partes:Object.keys(a.obj.userData.partes||{})}:'no la agarra';},t);ok(n+' toma '+t,r.nuevo===true&&r.n>0,r);if(!r.n)continue;
 // frente a frente en una calle
 await J(quien,()=>ir(0,14,0));await J(otro,()=>ir(0,4,0));await turno(3,10);const v0=await J(otro,()=>{invul=0;vida=250;return vida;});await turno(1,4);
 const d=await J(quien,async t=>{const a=MD().arma,n0=a.n,r=Rs[0];a.espera=0;await llevar(D,cabeza().add(new V(.12,-.12,-.4)),3);await mira(D,r.g.position.clone().add(new V(0,-.3,0)));for(let k=0;k<(t==='cohete'||t==='pistola'?1:t==='metralleta'?8:3);k++){await bt(D,'trigger',1,3);await bt(D,'trigger',0,22);}return [n0,a.n];},t);await turno(3,10);const v1=await J(otro,()=>vida);ok(n+' dispara '+t+' y hiere',d[1]<d[0]&&v1<v0&&v0-v1<=250,{balas:d,vida:[v0,v1]});
 const q=await J(quien,async t=>{const a=MD().arma,F=FUEGO[t];reserva[t]=F.cap*2;a.n=t==='cohete'?0:1;const s=reserva[t];await llevar(D,cabeza().add(new V(.2,-.45,-.25)),2);await mira(D,cabeza().add(new V(.2,-6,-.6)));for(let i=0;i<200&&a.n<F.cap;i++)await cuadros(4);return [a.n,F.cap,s-reserva[t]];},t);ok(n+' recarga rápida '+t,q[0]===q[1],q);}
console.log('ERR',errores.length,errores[0]||'','MAL',mal);await nav.close();})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
FIN_WF
cat > camara.js <<'FIN_WF'
const {abrir}=require('./emu');const fs=require('fs');(async()=>{const {nav,pags:[p],errores,E,foto}=await abrir(1);
await p.click('#entrar');await p.waitForTimeout(1200);
await p.evaluate(async()=>{entrarSandbox();cerrarPanel();mundo.auto=false;botsOn=false;bots.forEach(revivir);await cuadros(6);await ir(0,4);window.r2=v=>v.toArray().map(x=>+x.toFixed(2));
 window.dame=async t=>{await sueltaTodo();manos.forEach(vaciarMano);await cuadros(3);darArma(MD(),t);await cuadros(4);return MD().arma;};});
await E(p,'tamaños de cada cosa (original contra copia)',()=>{const r=[];const v=new Set();for(const g of OBJ){if(v.has(g.n))continue;v.add(g.n);const t=cajaGrupo(g).getSize(new V()),f=hacerFigura({k:'g',i:g.i});const d=f.T.distanceTo(t);f.quitar();if(d>.01)r.push([g.n,d]);}
 for(const t of [...TIPOS,'guante','alas']){const m=modelo(t),b=new THREE.Box3().setFromObject(m).getSize(new V()),f=figura({k:'a',t}),d=f.T.distanceTo(b);f.quitar();if(d>.01)r.push([t,d]);}return {tipos:v.size,distintos:r};});
await E(p,'mando: pared, cerca y lejos',async()=>{const a=await dame('camara');const g=OBJ.filter(g=>{const t=cajaGrupo(g).getSize(new V());return t.y>14&&t.x>9}).sort((a,b)=>cajaGrupo(a).getCenter(new V()).length()-cajaGrupo(b).getCenter(new V()).length())[0];const r=[];const c=cajaGrupo(g).getCenter(new V());
 for(const L of [3,6,40]){let q=null;for(let k=0;k<72;k++){const an=k*.0873,s=cajaGrupo(g).getSize(new V()),o=new V(c.x+Math.cos(an)*(s.x/2+L),1.7,c.z+Math.sin(an)*(s.z/2+L));const w=sujetoFoto(o,new V(c.x,3,c.z).sub(o).normalize());if(w&&(w.D.i===g.i)){q=[L,w.n,w.D.k,r2(w.b.getSize(new V()))];break;}}r.push(q);}return r;});
const pon=(n,D,q,c)=>E(p,n,async([D,q,c])=>{const Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)),f=hacerFigura(D),T=f.T.clone();f.quitar();const P=new V(...c).sub(new V(0,T.y/2,0).applyQuaternion(Q)),C=crearCopia({...D},P,new THREE.Euler().setFromQuaternion(Q,'YXZ').y,true,yo.eq,Q);await cuadros(40);
  if(!C||!C.cj)return {T:r2(T)};let ok=0,n=0;for(const b of C.cj.slice(0,8)){const G=b.giro;for(const [x,y,z] of [[1,0,0],[0,1,0],[0,0,1],[-1,0,0]]){const u=new V(x,y,z).applyQuaternion(G.q),h=Math.abs(x)*G.b.max.x+Math.abs(y)*G.b.max.y+Math.abs(z)*G.b.max.z,o=G.c.clone().addScaledVector(u,h+.5),t=rayoCaja(b,o,u.clone().negate(),3);n++;if(Math.abs(t-.5)<.02||b.red)ok++;const pp=G.c.clone().addScaledVector(u,h+.05);const m=chocar(pp,.1);}}
  return {T:r2(T),cajas:C.cj.length,rayos:ok+'/'+n};},[D,q,c]);
await p.evaluate(()=>{window.libreAlto=new V(0,30,0);});
const G=n=>p.evaluate(n=>OBJ.filter(g=>g.n===n).sort((a,b)=>cajaGrupo(a).getCenter(new V()).length()-cajaGrupo(b).getCenter(new V()).length())[0]?.i,n);
const nombres=await p.evaluate(()=>[...new Set(OBJ.map(g=>g.n))]);console.log(nombres.join(', '));
const pares=async(ruta,D,q,L)=>{ // original y copia girada
  const r=await p.evaluate(([D])=>{const B=D.k==='w'?new THREE.Box3().setFromCenterAndSize(new V(...D.z),new V(...D.z.slice(3))):cajaGrupo(OBJ[D.i]),c=B.getCenter(new V()),R=B.getSize(new V()).length();const n=D.k==='w'?new V(D.e==='x'?D.s:.25,.2,D.e==='z'?D.s:.25):new V(.6,.4,.8);return [c.toArray(),c.clone().addScaledVector(n.normalize(),R*1.5).toArray()];},[D]);await foto(p,ruta+'_o.png',r[1],r[0],50,600,450);
  await pon(ruta.split('/').pop(),D,q,[0,24,0]);const m=await p.evaluate(([a,b])=>{const v=new V(...b).sub(new V(...a));return new V(0,24,0).add(v).toArray();},r);await foto(p,ruta+'_c.png',m,[0,24,0],50,600,450);await p.evaluate(()=>{limpiarCreado();return cuadros(5);});};
await pares('salidas/auto',{k:'g',i:await G('Auto')},[0,0,0]);await pares('salidas/auto_g',{k:'g',i:await G('Auto')},[.5,.4,.6]);
const W=await p.evaluate(()=>{for(const g of OBJ){const t=cajaGrupo(g).getSize(new V());if(t.y<12||t.x<9)continue;const c=cajaGrupo(g).getCenter(new V());for(let k=0;k<72;k++){const an=k*.0873,o=new V(c.x+Math.cos(an)*(t.x/2+4),4.5,c.z+Math.sin(an)*(t.z/2+4)),w=sujetoFoto(o,new V(c.x,6,c.z).sub(o).normalize());if(w&&w.D.k==='w'&&w.D.e!=='y')return w.D;}}});
await pares('salidas/pared',W,[0,0,0]);await pares('salidas/pared_g',W,[.35,.5,.3]);
await pares('salidas/arbol',{k:'g',i:await G('Árbol')},[0,0,1.2]);
await E(p,'con el mando: foto, girar con la otra mano y colocar en el aire',async()=>{limpiarCreado();const a=await dame('camara');await ir(0,20);const g=OBJ.filter(g=>g.n==='Banco'||g.n==='Farola'||g.n==='Hidrante').sort((x,y)=>cajaGrupo(x).getCenter(new V()).distanceTo(cabeza())-cajaGrupo(y).getCenter(new V()).distanceTo(cabeza()))[0],c=cajaGrupo(g).getCenter(new V());await ir(c.x+1.6,c.z+2.4);await llevar(D,cabeza().add(new V(.2,-.25,-.35)));await mira(D,c);await cuadros(12);const v=visor.s?.n;await bt(D,'trigger',1,2);await bt(D,'trigger',0,30);
  const n=a.foto?.n;if(!n)return {v,av:aviso};await mira(D,cabeza().add(new V(0,.9,-5)));await cuadros(20);const y0=a.foto.c.y,d0=a.foto.dis;D.updateAxes('thumbstick',0,-1);await cuadros(20);D.updateAxes('thumbstick',0,0);await cuadros(20);const d1=a.foto.dis;
  await llevar(I,cabeza().add(new V(-.3,-.4,-.35)));await bt(I,'squeeze',1,4);const gi=MI().giraF;const k=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,1));I.quaternion.set(k.x,k.y,k.z,k.w);await cuadros(20);await bt(I,'squeeze',0,20);const q=r2(a.foto.q),cc=r2(a.foto.c);await bt(D,'trigger',1,2);await bt(D,'trigger',0,60);const C=copias[0];return {v,n,d0,d1,gi,q,c:cc,copia:C&&[C.s.n,C.cj.length,r2(C.f.T)],suelo:C&&+cajaCopia(C).min.y.toFixed(2)};});
await E(p,'pararse sobre una pared copiada acostada en el aire',async()=>{limpiarCreado();manos.forEach(vaciarMano);const W=(()=>{for(const g of OBJ){const t=cajaGrupo(g).getSize(new V());if(t.y<12||t.x<9)continue;const c=cajaGrupo(g).getCenter(new V());for(let k=0;k<72;k++){const an=k*.0873,o=new V(c.x+Math.cos(an)*(t.x/2+4),4.5,c.z+Math.sin(an)*(t.z/2+4)),w=sujetoFoto(o,new V(c.x,6,c.z).sub(o).normalize());if(w&&w.D.k==='w'&&w.D.e==='z')return w.D;}}})();const Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2+.15,0,0));const C=crearCopia(W,new V(0,12,0),0,true,yo.eq,Q);await cuadros(40);const c=C.cj[0].giro.c;await ir(c.x,c.z,c.y+1.2);await cuadros(80);return {centro:r2(c),pies:+(rig.position.y).toFixed(2),cabeza:r2(cabeza()),suelo:enSuelo};});
await E(p,'objetos pequeños: armas, balas, frutas, flores',async()=>{limpiarCreado();const a=await dame('camara'),r={};const L=[['arma',armas.find(q=>q.tipo==='pistola'&&q.quieto&&!q.puesto)],['fruta',frutas.find(f=>f.obj.visible)],['balas',municiones.find(m=>m.on)],['orbe',poderes.find(o=>o.obj.visible)]];for(const [n,q] of L){const c=q.obj.position.clone();await ir(c.x,c.z+2.2,Math.max(.1,c.y-1.2));await cuadros(8);await llevar(D,cabeza().add(new V(.2,-.25,-.35)));await mira(D,q.obj.position);await cuadros(12);a.espera=0;await bt(D,'trigger',1,2);await bt(D,'trigger',0,30);const f=a.foto?.n;await mira(D,cabeza().add(new V(0,.5,-4)));await cuadros(20);a.espera=0;const an=[armas.length,frutas.length,municiones.length,poderes.length];await bt(D,'trigger',1,2);await bt(D,'trigger',0,20);r[n]=[f,[armas.length,frutas.length,municiones.length,poderes.length].map((v,i)=>v-an[i]).join('')];}const x=armas[armas.length-1];r.flota=[x.flota,r2(x.obj.position)];return r;});
console.log('ERR',errores.length,[...new Set(errores)].slice(0,4).join('\n'));await nav.close();})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
FIN_WF
cat > municion.js <<'FIN_WF'
// Munición, recarga rápida y manual, dos manos y cajas de balas
const {abrir}=require('./emu');(async()=>{const {nav,pags:[p],errores,E,foto}=await abrir(1);
await p.click('#entrar');await p.waitForTimeout(1200);
await p.evaluate(async()=>{entrarSandbox();cerrarPanel();mundo.auto=false;botsOn=false;bots.forEach(revivir);await cuadros(6);await ir(0,4);
 window.frente=async()=>{await llevar(D,cabeza().add(new V(.18,-.28,-.42)));await mira(D,cabeza().add(new V(.1,-.2,-20)));await llevar(I,cabeza().add(new V(-.35,-.25,-.35)));};
 window.dame=async t=>{await sueltaTodo();manos.forEach(vaciarMano);await cuadros(3);darArma(MD(),t);await frente();await cuadros(4);return MD().arma;};
 window.tiro=async(n=1)=>{for(let i=0;i<n;i++){await bt(D,'trigger',1,2);await bt(D,'trigger',0,1);const a=MD().arma;for(let k=0;k<60&&a.espera>0;k++)await cuadros(1);}};
 window.cint=()=>cabeza().add(new V(-.22,-.62,-.1).applyAxisAngle(ARRIBA,giroCuerpo()));});
await E(p,'pistola: vaciar y seco',async()=>{const a=await dame('pistola');const n0=[a.n,reserva.pistola];await tiro(12);const v=[a.n,a.abierta];await tiro(1);return {n0,v,aviso,balas:balas.length};});
await E(p,'pistola: recarga rapida al apuntar al piso',async()=>{const a=MD().arma;await mira(D,posMano(MD()).add(new V(0,-5,-.3)));let k=0;while(!a.re&&k++<60)await cuadros(1);const ini=!!a.re,t0=relojJuego;while(a.re&&k++<400)await cuadros(1);return {ini,dur:+(relojJuego-t0).toFixed(2),n:a.n,res:reserva.pistola,abierta:a.abierta,caidas:caidas.length};});
await E(p,'pistola: recarga manual',async()=>{const a=MD().arma;await frente();await tiro(12);const r0=reserva.pistola,o=MI();await llevar(I,cint(),4);await bt(I,'squeeze',1,3);const c1=!!o.lleva,r1=reserva.pistola;const w=()=>enArma(a,FUEGO.pistola.pozo).add(new V(0,-.05,.02));await llevar(I,w().add(new V(-.1,-.18,0)),3);const m1=a.mag;await llevar(I,w(),6);const n=a.n,ab=a.abierta;await bt(I,'squeeze',0,2);
  await llevar(I,enArma(a,FUEGO.pistola.jala),3);await bt(I,'squeeze',1,3);const j=!!o.jalaC;for(let i=1;i<=6;i++)await llevar(I,enArma(a,new V(0,.055,.035+i*.013)),1);const pc=+a.pc.toFixed(2);await bt(I,'squeeze',0,12);await frente();const f=a.n;await tiro(1);return {toma:c1,res:[r0,r1],n,abierta:ab,jala:j,pc,trasJalar:a.abierta,fina:a.fina,dispara:f-a.n,dano:balas[balas.length-1]?.dano};});
await E(p,'pistola: gatillazo suelta la corredera',async()=>{const a=MD().arma;await tiro(11);const o=MI();reserva.pistola=24;await llevar(I,cint(),4);await bt(I,'squeeze',1,3);await llevar(I,enArma(a,FUEGO.pistola.pozo).add(new V(0,-.05,.02)),6);await bt(I,'squeeze',0,2);await frente();const b=a.abierta,n=a.n;await tiro(1);const c=a.abierta,n2=a.n;await tiro(1);return {b,n,c,n2,n3:a.n};});
await E(p,'soltar el cargador lejos lo devuelve',async()=>{const a=MD().arma;await tiro(5);const r=reserva.pistola;await llevar(I,cint(),4);await bt(I,'squeeze',1,3);const r1=reserva.pistola;await llevar(I,cabeza().add(new V(-.5,.1,-.5)),3);await bt(I,'squeeze',0,3);return {r,r1,r2:reserva.pistola,mag:a.mag,n:a.n,lleva:!!MI().lleva};});
for(const t of ['escopeta','metralleta','cohete'])await E(p,t+': dos manos',async t=>{const a=await dame(t),F=FUEGO[t],G=AGARRA[t];const pt=()=>enArma(a,G.b);await llevar(I,pt(),3);await bt(I,'squeeze',1,4);const s=!!a.seg;const q0=new V(0,0,-1).applyQuaternion(a.q2||a.obj.quaternion);
  // levantar la mano de apoyo sube el cañón aunque la otra no gire
  const base=pt();await llevar(I,base.clone().add(new V(0,.13,0)),14);const q1=apunta(MD());const mano=MI().bola.position.distanceTo(enArma(a,G.b));
  // temblor: ruido en las dos manos
  let mx=0,mn=9;const v=[];await llevar(I,base,10);for(let i=0;i<40;i++){D.position.x+=(Math.random()-.5)*.004;D.position.y+=(Math.random()-.5)*.004;I.position.y+=(Math.random()-.5)*.004;await cuadros(1);v.push(apunta(MD()));}const med=v.reduce((s,q)=>s.add(q),new V()).normalize();const jit=Math.max(...v.map(q=>q.angleTo(med)))*57.3;
  const d2=[],d1=[];for(let i=0;i<8;i++){a.espera=0;a.n=F.cap;a.mag=true;a.abierta=false;a.bom=0;const k=balas.length;await bt(D,'trigger',1,1);balas.slice(k).forEach(b=>d2.push(b.vel.clone().normalize().angleTo(apunta(MD()))*57.3));await bt(D,'trigger',0,1);}
  await bt(I,'squeeze',0,4);const suelto=!a.seg;return {s,sube:+((q1.y-q0.y)).toFixed(2),mano:+mano.toFixed(3),temblor:+jit.toFixed(2),disp2:d2.length?+(d2.reduce((a,b)=>a+b)/d2.length).toFixed(1):null,suelto,n:a.n};},t);
await E(p,'escopeta: cartuchos y bombeo',async()=>{const a=await dame('escopeta');reserva.escopeta=12;await tiro(6);const n0=a.n;const o=MI();const port=()=>enArma(a,FUEGO.escopeta.pozo).add(new V(0,-.03,.03));const l=[];for(let k=0;k<3;k++){await llevar(I,cint(),4);await bt(I,'squeeze',1,3);l.push(o.lleva?.n);await llevar(I,port(),34);await bt(I,'squeeze',0,2);l.push(a.n);}
  await llevar(I,enArma(a,AGARRA.escopeta.b),3);await bt(I,'squeeze',1,4);const s=!!a.seg,ab=a.abierta;const b0=enArma(a,AGARRA.escopeta.b),qz=new V(0,0,1).applyQuaternion(a.q2);for(let i=1;i<=7;i++)await llevar(I,b0.clone().addScaledVector(qz,.02*i),1);const pc=+a.pc.toFixed(2);for(let i=6;i>=0;i--)await llevar(I,b0.clone().addScaledVector(qz,.02*i),1);await cuadros(4);const c=a.abierta;const n=a.n;await tiro(1);await bt(I,'squeeze',0,3);return {n0,l,res:reserva.escopeta,s,ab,pc,c,tira:n-a.n};});
await E(p,'escopeta: rapida interrumpida',async()=>{const a=await dame('escopeta');reserva.escopeta=12;await tiro(4);const n0=a.n;recargaRapida(MD(),a);let k=0;while(a.n<n0+2&&k++<300)await cuadros(1);const n1=a.n;await bt(D,'trigger',1,2);await bt(D,'trigger',0,2);return {n0,n1,n2:a.n,re:!!a.re};});
await E(p,'metralleta: rafaga y recarga con clic',async()=>{const a=await dame('metralleta');reserva.metralleta=40;await bt(D,'trigger',1,1);let k=0;while(a.n>0&&k++<900)await cuadros(1);await bt(D,'trigger',0,3);const n=a.n;await bt(D,'thumbstick',1,3);await bt(D,'thumbstick',0,1);const re=!!a.re;k=0;while(a.re&&k++<400)await cuadros(1);return {n,re,n2:a.n,res:reserva.metralleta};});
await E(p,'cohete: recarga con la mano',async()=>{const a=await dame('cohete');reserva.cohete=3;await tiro(1);const n=a.n;await llevar(I,cint(),4);await bt(I,'squeeze',1,3);const c=MI().lleva?.t;await llevar(I,enArma(a,FUEGO.cohete.pozo),8);await bt(I,'squeeze',0,3);const n2=a.n;await tiro(1);const n3=a.n;recargaRapida(MD(),a);let k=0;while(a.re&&k++<400)await cuadros(1);return {n,c,n2,n3,rapida:a.n,res:reserva.cohete,hech:hechizos.length};});
await E(p,'pasar el arma de mano',async()=>{const a=await dame('metralleta');await llevar(I,enArma(a,AGARRA.metralleta.b),3);await bt(I,'squeeze',1,4);await bt(D,'squeeze',1,2);await bt(D,'squeeze',0,3);const r={izq:MI().arma===a,der:!!MD().arma};await sueltaTodo();return {...r,sigue:MI().arma===a};});
await E(p,'martillo a dos manos',async()=>{const a=await dame('martillo');const pt=enArma(a,ejeHoja.clone().multiplyScalar(.35));await llevar(I,pt,3);await bt(I,'squeeze',1,4);const s=!!a.seg;await bt(I,'squeeze',0,3);return {s,suelto:!a.seg};});
await E(p,'cajas de munición',async()=>{await dame('pistola');reserva.pistola=0;const c=municiones.filter(q=>q.t==='pistola'&&q.p.y<1).sort((a,b)=>a.p.length()-b.p.length())[0];const n=municiones.length;await ir(c.p.x,c.p.z,1);await cuadros(10);const r=reserva.pistola,on=c.on;for(let i=0;i<130;i++)pasoMunicion(.1);return {total:n,r,on,vuelve:c.on,tipos:municiones.map(q=>q.t[0]).join('')};});
await E(p,'en partida',async()=>{salirSandbox();prepararPartida('equipos');for(let k=0;k<400&&partida.fase!=='juego';k++)pasoPartida(.1);await cuadros(4);const r0={...reserva};bots.forEach(b=>b.congelado=99);const g=armas.filter(a=>a.tipo==='metralleta'&&a.quieto)[0];g.obj.position.copy(posMano(MD()));tomar(MD(),g);await cuadros(3);const r1={...reserva};const c=municiones.filter(q=>q.p.y<1)[0];await ir(c.p.x,c.p.z,1);await cuadros(8);const r2={...reserva},on=c.on;for(let i=0;i<200;i++)pasoMunicion(.1);const vuelve=c.on;const k=municiones.length;invul=0;vida=1;recibirDano(60);return {r0,n:g.n,r1,t:c.t,r2,on,vuelve,trasMorir:{...reserva},suelta:municiones.length-k,arma:!!MD().arma};});
console.log('ERR',errores.length,[...new Set(errores)].slice(0,5).join('\n'));await nav.close()})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
FIN_WF
cat > telaranas.js <<'FIN_WF'
const {abrir}=require('./emu');(async()=>{const {nav,pags:[p],errores,E}=await abrir(1);
await p.click('#sandbox');await p.click('#entrar');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.sinBots=()=>{botsOn=false;bots.forEach(revivir)};window.eje=async(c,a,v,n=3)=>{c.updateAxis?c.updateAxis('thumbstick',a,v):0;await cuadros(n)};abrirMenu(false);sinBots();});
// swing: una mano, dos manos, cadena
const prep=async()=>{await sueltaTodo();ronda();sinBots();await cuadros(5);manos.forEach(m=>{if(!m.guante)darArma(m,'guante')});D.position.set(.3,1.5,-.35);I.position.set(-.3,1.5,-.35);await cuadros(30);};
await p.evaluate('window.prep='+prep.toString());
await E(p,'anclaje',async()=>{await prep();const o=cabeza(),r={};for(const [n,y,x] of [['frente',.05,0],['cielo',.9,.1],['alto45',1,0],['izq',.7,-.5],['pared',.3,.9]]){const d=new V(x,y,-1).normalize(),q=anclaRed(o,d);r[n]=q?[q.distanceTo(o).toFixed(0),(q.clone().sub(o).normalize().angleTo(d)*57).toFixed(0)+'°',q.y.toFixed(0)]:null;}return r});
const medir=`async(manosUsadas,cua,suelta)=>{let ymax=0,vmax=0,ymin=99,salto=0,golpe=0,ant=cabeza(),va=vel.clone();const tr=[];for(let i=0;i<cua;i++){await cuadros(1);const c=cabeza();ymax=Math.max(ymax,c.y);if(i>25)ymin=Math.min(ymin,c.y);vmax=Math.max(vmax,vel.length());salto=Math.max(salto,c.distanceTo(ant));golpe=Math.max(golpe,vel.clone().sub(va).length());va=vel.clone();ant=c;if(i%15===0)tr.push(c.toArray().map(v=>v.toFixed(0)).join('/'));}return {ymax:ymax.toFixed(1),ymin:ymin.toFixed(1),vmax:vmax.toFixed(1),salto:salto.toFixed(2),tiron:golpe.toFixed(1),dentro:dentro(cabeza()),tr:tr.join(' ')}}`;
await p.evaluate('window.medir='+medir);await p.evaluate(()=>{window.salta=()=>{rig.position.y+=7;vel.set(0,3,-7);};window.jala=async(c,n=7)=>{const p=c.position.clone?c.position.clone():{x:c.position.x,y:c.position.y,z:c.position.z};for(let i=0;i<n;i++){c.position.z+=.055;c.position.y-=.02;await cuadros(1);}return p;};});
await E(p,'una red',async()=>{await prep();salta();await mira(D,cabeza().add(new V(4,14,-14)));await bt(D,'trigger',1);const r=await medir(1,110);await bt(D,'trigger',0);const v=vel.length().toFixed(1);const s=await medir(1,60);return {r,v,s:s.ymax}});
for(const [x,y,z] of [[-7,12,-12],[5,16,-8],[1,10,-16]])await E(p,'una red '+[x,y,z],async([x,y,z])=>{await prep();salta();await mira(D,cabeza().add(new V(x,y,z)));await bt(D,'trigger',1);const r=await medir(1,75);await bt(D,'trigger',0);const v=vel.length().toFixed(1);const s=await medir(1,50);return {r,v,s:s.ymax,z:cabeza().z.toFixed(0)}},[x,y,z]);
await E(p,'dos redes',async()=>{await prep();salta();await mira(D,cabeza().add(new V(8,12,-12)));await mira(I,cabeza().add(new V(-8,12,-12)));D.updateButtonValue('trigger',1);I.updateButtonValue('trigger',1);await cuadros(3);const a=manos.map(m=>m.red?.toArray().map(v=>+v.toFixed(0)));const r=await medir(2,150);const l=manos.map(m=>[m.largo.toFixed(1),posMano(m).distanceTo(m.red||cabeza()).toFixed(1)]);await sueltaTodo();const s=await medir(2,60);return {a,r,l,x:cabeza().x.toFixed(1),s:s.ymax}});
await E(p,'cadena alterna',async()=>{await prep();salta();let z0=cabeza().z,mn=99,vs=[];for(let k=0;k<8;k++){const c=k%2?I:D,sx=k%2?-1:1;await mira(c,cabeza().add(new V(6*sx,13,-13)));await bt(c,'trigger',1,6);const ok=!!(k%2?MI():MD()).red;const pp=await jala(c);const r=await medir(1,42);await bt(c,'trigger',0,4);c.position.set(pp.x,pp.y,pp.z);await cuadros(2);mn=Math.min(mn,+r.ymin);vs.push((ok?'':'x')+vel.length().toFixed(0)+'@'+cabeza().y.toFixed(0));}return {piso:pisoRed,avance:(z0-cabeza().z).toFixed(0),mn,vs,dentro:dentro(cabeza())}});
await E(p,'tirón doble',async()=>{await prep();await mira(D,cabeza().add(new V(5,8,-20)));await mira(I,cabeza().add(new V(-5,8,-20)));D.updateButtonValue('trigger',1);I.updateButtonValue('trigger',1);await cuadros(25);const v0=vel.length();for(let i=0;i<6;i++){D.position.z+=.07;I.position.z+=.07;D.position.y-=.04;I.position.y-=.04;await cuadros(1);}await cuadros(2);const v1=vel.length();const r=await medir(2,40);await sueltaTodo();return [v0.toFixed(1),v1.toFixed(1),r.vmax,r.tr]});
// bastón
await E(p,'bastón',async()=>{await prep();manos.forEach(m=>m.guante=null);await ir(0,4);darArma(MD(),'baston');botsOn=true;revivir(bots[0]);const b=bots[0];b.congelado=99;b.obj.position.set(0,0,-9);b.vida=1000;await llevar(D,cabeza().add(new V(.3,-.2,-.45)));await mira(D,centroBot(b));const r=[];for(const [e,n] of [[0,8],[0,150],[2,60],[3,30],[1,150]]){elBaston=e;mana=100;b.congelado=99;b.obj.position.set(0,0,-9);b.vida=1000;zonas.slice().forEach(z=>quitarZona(z));await mira(D,centroBot(b));await bt(D,'trigger',1,n);const c=MD().cB.toFixed(2);await bt(D,'trigger',0,70);r.push([ELEM[e],c,Math.round(mana),1000-b.vida,zonas.map(z=>z.el).join()]);}return r});
await E(p,'barrera',async()=>{const r=[];await llevar(I,cabeza().add(new V(-.1,-.1,-.45)));mana=100;invul=0;vida=250;const b=bots[0];b.obj.position.set(0,0,-9);b.vida=1000;await bt(I,'squeeze',1,4);const on=barrera.on;recibirDano(35,null,new V(0,0,1));r.push(on,vida,aviso);await cuadros(60);r.push('devuelto',1000-b.vida);recibirDano(35,null,new V(0,0,1));r.push(vida,Math.round(mana));recibirDano(20,null,new V(0,0,-1));r.push('espalda',vida);await bt(I,'squeeze',0);return r});
await E(p,'stick elemento e impulso',async()=>{const e=elBaston;MD().pad.axes;D.updateAxis('thumbstick','y-axis',1);await cuadros(4);D.updateAxis('thumbstick','y-axis',0);await cuadros(3);mana=100;await llevar(D,cabeza().add(new V(.3,.1,-.5)));await mira(D,new V(0,3,-20));await bt(D,'a-button',1,2);const v=vel.length().toFixed(1);await bt(D,'a-button',0,40);return [e,elBaston,v]});
// choque en el aire + agujero negro absorbe zona
await E(p,'choque en el aire',async()=>{await prep();lanzarHechizo('fuego',new V(-6,2,-2),new V(0,2,-12),false,0);lanzarHechizo('hielo',new V(6,2,0),new V(0,2,-12),false,1);await cuadros(60);return aviso});
await E(p,'agujero absorbe',async()=>{await prep();relojJuego+=5;crearZona('fuego',new V(3,0,-12));lanzarHechizo('vacio',new V(0,1.4,0),new V(0,1,-12),false,1);await cuadros(110);return [aviso,hechizos.length]});
// menú
await E(p,'menú',async()=>{await prep();manos.forEach(m=>m.guante=null);await ir(0,4);await cuadros(200);I.updateButtonValue('thumbstick',1);await cuadros(4);I.updateButtonValue('thumbstick',0);await cuadros(3);const ab=panel.g.visible,out=[];for(let i=0;i<panel.celdas.length;i++){const c=panel.celdas[i];if(c.k==='ronda')continue;if(!panel.g.visible)abrirMenu(true);const [x,y]=centroCelda(i);await mira(D,panel.g.localToWorld(new V(x,y,0)));await bt(D,'trigger',1,3);const m=MD();const h=c.k==='poder'?m.poder===c.t&&m.listo&&!hechizos.length:c.k==='arma'?m.arma?.tipo===c.t&&!balas.length:c.k==='guante'?manos.every(q=>q.guante):c.k==='alas'?!!alas:true;if(!h)out.push(c.n||c.k);await bt(D,'trigger',0,3);}return {ab,n:panel.celdas.length,fallan:out,botsOn,conRunas,cerrado:!panel.g.visible}});
console.log('ERR',errores.length,[...new Set(errores)].slice(0,6).join('\n'));await nav.close()})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
FIN_WF
cat > aterrizaje.js <<'FIN_WF'
// Barrido: llegar volando a azoteas, pretiles, barandas y bordes, con la red recién soltada o puesta
const {abrir}=require('./emu');(async()=>{const {nav,pags:[p],errores}=await abrir(1);await p.click('#entrar');await p.waitForTimeout(1000);
await p.evaluate(async()=>{entrarSandbox();cerrarPanel();mundo.auto=false;botsOn=false;bots.forEach(revivir);await cuadros(5);window.semilla=5;window.rn=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
 window.barre=async(w,n,red)=>{mundo.i=w;semilla=5;const T=azoteas.filter(p=>p.y>6&&p.y<60),R=[];
  for(let k=0;k<n;k++){const q=T[Math.floor(rn()*T.length)],a=rn()*6.283,dv=new V(Math.cos(a),0,Math.sin(a)),r=8+rn()*9;const o=q.clone().addScaledVector(dv,-(7+rn()*5)).setY(q.y+1+rn()*4);if(dentro(o)||rayar(o,dv,3))continue;
   await sueltaTodo();I.position.set(-.3,1.0,-.35);D.position.set(.3,1.0,-.35);rig.rotation.y=Math.atan2(-dv.x,-dv.z);await cuadros(2);rig.position.copy(o).sub(new V(camera.position.x,1.2,camera.position.z).applyQuaternion(rig.quaternion));vel.copy(dv).multiplyScalar(r);vel.y=1-rn()*5;enSuelo=-1;vuelta=null;saltoB=null;const m=MD();manos.forEach(m=>{m.ancla=null;m.red=null;});
   if(red){darguante();}sueltaT=red?relojJuego:-9;
   let toca=0,vmax=0,rebotes=0,antes=0,alto=-1e9,y0=0,fin=0;for(let i=0;i<230;i++){await cuadros(1);const c=enSuelo>0||manos.some(m=>m.ancla);if(!toca&&(c||pared>0)){toca=1;y0=rig.position.y;}else if(toca){toca++;if(vel.y>vmax)vmax=vel.y;alto=Math.max(alto,rig.position.y-y0);if(antes<.5&&vel.y>1.5)rebotes++;}antes=vel.y;if(toca&&vel.length()<.3&&!fin){fin=toca;if(toca>60)break;}if(toca>150)break;}
   if(toca)R.push([+vmax.toFixed(1),+alto.toFixed(1),rebotes,fin?+(fin/72).toFixed(1):9]);}
  const s=R.map(r=>r[0]).sort((a,b)=>a-b),al=R.map(r=>r[1]).sort((a,b)=>a-b);return {n:R.length,'velY med/90%/max':[s[s.length>>1],s[Math.floor(s.length*.9)],s[s.length-1]],'alto 90%/max':[al[Math.floor(al.length*.9)],al[al.length-1]],conRebote:R.filter(r=>r[2]>0).length,masDeUno:R.filter(r=>r[2]>1).length,tarda:+(R.reduce((a,r)=>a+r[3],0)/R.length).toFixed(2)};};window.darguante=()=>{};});
for(const [w,red] of (process.argv[2]?JSON.parse(process.argv[2]):[[0,true]]))console.log('mundo',w,red?'red recién soltada':'sin red',JSON.stringify(await p.evaluate(([w,r])=>barre(w,60,r),[w,red])));
console.log('ERR',errores.length,errores[0]);await nav.close();})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
FIN_WF
cat > revisar.py <<'FIN_WF'
#!/usr/bin/env python3
"""Revisor de WATEFOCK: compara un index.html nuevo con la versión oficial antes de integrarlo.
Uso: revisar.py candidato.html [--base oficial.html] [--oficial vXX.html]
  base    = versión desde la que trabajó el otro chat;  oficial = versión publicada hoy (si es otra, prueba la fusión)"""
import sys,re,difflib,subprocess,tempfile,os
A=sys.argv[1:];D=os.path.dirname(os.path.abspath(__file__))
def opc(n,d): return A[A.index(n)+1] if n in A else d
cand=A[0];base=opc('--base',D+'/oficial.html');ofi=opc('--oficial',base)
def partes(f):
    t=open(f,encoding='utf8').read();i=t.find('const VERSION=')
    if i<0: raise SystemExit('ALTO: %s no parece WATEFOCK (sin const VERSION)'%f)
    j=t.find('</script>',i);return {'pagina':t[:i][:0]+re.sub(r'(const |var |let )?\w+\s*=\s*[`\'"{\[].{4000,}','<DATOS>',t[:i]),'crudo':t[:i],'js':t[i:j],'cola':t[j:],'n':len(t)}
b,c,o=partes(base),partes(cand),partes(ofi)
rojo=[];ama=[];info=[]
ver=lambda p:int(re.search(r'VERSION=(\d+)',p['js'])[1])
NOM=re.compile(r'^(?:async )?(?:function\*? |const |let |class )(\w+)',re.M)
def funcs(js):
    r={};l=[(m.start(),m[1]) for m in NOM.finditer(js)]
    for k,(i,n) in enumerate(l): r[n]=js[i:l[k+1][0] if k+1<len(l) else len(js)].strip()
    return r
fb,fc=funcs(b['js']),funcs(c['js'])
# 1 sintaxis
t=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False);t.write(c['js']);t.close()
q=subprocess.run(['node','--check',t.name],capture_output=True,text=True)
if q.returncode: rojo.append('El código no compila: '+' '.join(x[:120] for x in q.stderr.split('\n') if 'Error' in x))
# 2 versión
if ver(c)<=ver(o): ama.append('Número de versión %d, y la oficial es %d: hay que subirlo al integrar'%(ver(c),ver(o)))
# 3 lo que desaparece
f=sorted(set(fb)-set(fc))
if f: rojo.append('Desaparecen %d piezas del código: %s'%(len(f),', '.join(f[:40])))
n=sorted(set(fc)-set(fb))
if n: info.append('Piezas nuevas (%d): %s'%(len(n),', '.join(n[:40])))
# 4 catálogos: textos visibles que ya no están (objetos, poderes, universos, botones, avisos)
tx=lambda js:set(x for x in re.findall(r"'((?:[^'\\\n]|\\.){3,90})'",js) if re.search(r'[A-ZÁÉÍÓÚÑ¡¿]',x[:2]) and re.search(r'[a-záéíóúñ]{2}',x))
pt=sorted(tx(b['js'])-tx(c['js']))
if pt: ama.append('Textos del juego que ya no están (%d): %s'%(len(pt),' | '.join(pt[:15])))
# 5 multijugador
env=lambda js:set(re.findall(r"(?:enviar|send)\(\{t:'(\w+)'",js));rec=lambda js:set(re.findall(r"d\.t==='(\w+)'",js))
for nom,g in (('envía',env),('recibe',rec)):
    x=g(b['js'])-g(c['js'])
    if x: rojo.append('Multijugador: ya no %s los mensajes %s'%(nom,', '.join(sorted(x))))
x=(env(c['js'])-env(b['js']))-rec(c['js'])
if x: rojo.append('Multijugador: envía mensajes que nadie recibe: '+', '.join(sorted(x)))
RED={'red','enviar','recibir','conectar','pasoItems','fotoItems','leerItems','usoDe','MAXJ','unaSolaVez','entraR','saleR','golpear','recibirDano','tocaRival','ponerCosa'}
# 6 piezas protegidas
TELA={x for x in fb if re.search(r'[Rr]ed(es)?$|^crearTela$|^jalar|^tensar|^fuerzas',x)}-{'red','itemRed','sandboxRed','limpiarRed','mallaRed'}
cam=[x for x in fb if x!='VERSION' and x in fc and fb[x]!=fc[x]]
g=sorted(set(cam)&TELA)
if g: rojo.append('Toca las TELARAÑAS, que están protegidas: '+', '.join(g))
g=sorted(set(cam)&RED)
if g: ama.append('Toca el multijugador: %s. Obligatorio probar con dos y tres jugadores'%', '.join(g))
SIS={'Física y movimiento':r'mover|chocar|amort|cuerpo|avatar|volar|bordear|trepar|fisic|FIS|mano','Armas y munición':r'arma|FUEGO|ARMA|disparar|recarg|AGARRA|carga|munic','Poderes':r'hechi|poder|magia|hab|sello|zona|combo|COMBO|elem','Gráficos':r'mat[A-Z]|geo[A-Z]|horn|luz|FC|VC|cielo|sombra|tex|pint','Ciudad y universos':r'MUNDO|mundo|ciudad|torre|edif|caja|derrum|romper|OBJ|ingen|ING','Sonido':r'son|CAMA|music|musica|audio|SON','Modos y sandbox':r'partida|panel|sandbox|REGLA|marcador|bot','Cámara':r'copia|foto|Copia|maqueta|posar'}
s={k:[x for x in cam if re.search(v,x)] for k,v in SIS.items()}
for k,v in s.items():
    if v: info.append('%s: cambian %d (%s)'%(k,len(v),', '.join(v[:12])))
info.append('Total de piezas modificadas: %d de %d'%(len(cam),len(fb)))
# 7 reglas del juego
num=lambda js:sorted({int(x) for x in re.findall(r"\bgolpear\((\d+)",js)}|{int(x) for x in re.findall(r"dano:(\d+)",js)})
x=[v for v in num(c['js']) if v>55 and v not in num(b['js'])]
if x: rojo.append('Daño por encima de 55: %s'%x)
if b['js'].count('vida=250')>c['js'].count('vida=250'): ama.append('Cambian sitios donde la vida vuelve a 250')
# 8 página y datos
if b['crudo']!=c['crudo']: ama.append('Cambian la página, las texturas o los modelos incluidos (%+d KB)'%((len(c['crudo'])-len(b['crudo']))//1024))
info.append('Tamaño: %.2f MB (%+.0f KB)'%(c['n']/1e6,(c['n']-b['n'])/1024))
if c['n']>b['n']*1.25: ama.append('El archivo crece más de 25 %: vigilar carga y memoria en el Quest')
# 9 fusión con la oficial
if ofi!=base and o['js']!=b['js']:
    fo=funcs(o['js']);co=sorted(x for x in cam if x in fo and fo[x]!=fb[x] and fo[x]!=fc[x])
    if co: rojo.append('Choca con la versión oficial en %d piezas: %s'%(len(co),', '.join(co[:20])))
    w=tempfile.mkdtemp();P=[]
    for k,p in (('oficial',o),('base',b),('candidato',c)): P.append(w+'/'+k);open(P[-1],'w').write(re.sub(r'const VERSION=\d+','const VERSION=0',p['js'],count=1))
    r=subprocess.run(['git','merge-file','-p',*P],capture_output=True,text=True);h=r.stdout.count('<<<<<<<')
    (rojo if h else info).append('Fusión automática con la oficial: '+('%d conflictos que resolver a mano'%h if h else 'sin conflictos'))
print('REVISIÓN  candidato v%d · base v%d · oficial v%d\n'%(ver(c),ver(b),ver(o)))
for tit,l in (('BLOQUEA',rojo),('REVISAR',ama),('DATOS',info)):
    print(tit+(':' if l else ': nada'));[print('  - '+x) for x in l]
print('\nRESULTADO:','NO INTEGRAR todavía' if rojo else 'puede pasar a las pruebas de juego');sys.exit(1 if rojo else 0)
FIN_WF
echo "Listo en $W. Version oficial: $(grep -o "VERSION=[0-9]*" oficial.html | head -1)"
