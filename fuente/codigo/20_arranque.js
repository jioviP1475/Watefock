// ---------- Precalentado ----------
// Compila de antemano, uno por cuadro, los sombreadores de poderes, copias y universos: así nada se traba la primera vez que aparece.
// Guarda una muestra viva de cada uno; si no, el visor los descarta al terminar el efecto y hay que compilarlos otra vez
const calor={vivos:[],cola:[],hechos:0,fallos:[]};
{
  const esc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,50),rt=new THREE.WebGLRenderTarget(16,16),bola=new THREE.SphereGeometry(.5,8,6),Q=calor.cola,b='#ffffff',id=new THREE.Matrix4();esc.fog=scene.fog;cam.position.z=3;cam.updateMatrixWorld();
  for(const k of ['color','aFis'])bola.setAttribute(k,new THREE.BufferAttribute(new Float32Array(bola.attributes.position.count*3).fill(.8),3));
  const I=(g,m,c)=>{const o=new THREE.InstancedMesh(g,m,1);o.setMatrixAt(0,id);if(c)o.setColorAt(0,new THREE.Color(b));return o;},Mt={value:new THREE.Matrix4()},Fn={value:0},
    llave=(m,i,c,t)=>[t,m.type,m.vertexShader?.length,m.fragmentShader?.length,JSON.stringify(m.defines||0),m.side,!!m.vertexColors,!!m.map,i,c].join();
  for(const f of [()=>matFuego(b),()=>matTornado(b,b),()=>matOla,()=>matRocaViva(),()=>matLoto,()=>zarzaViva(new THREE.Mesh(geoCaja)).material,()=>matEscudo(b),()=>matHaz(b),()=>matEnergia(b),()=>auraDe(b,1),()=>matSuelo(b),()=>matEspectro(b),()=>matAcrecion(b,b),()=>matFoton(b,b),()=>matSol,()=>matZona(b),()=>matColumna(b),()=>matCristal(b),()=>matArco(b),()=>matNeon(b),()=>matHilo(),()=>matZonaC(),()=>matGoma(),()=>matMarca('fuego'),()=>matEstela,
    ()=>fis(b),()=>fis(b,0,.5,0,{plano:1}),()=>fis(b,0,.5,0,{doble:1}),()=>fis(b,0,.5,0,{doble:1,plano:1}),()=>fis(b,0,.5,0,{vc:1})])Q.push(()=>new THREE.Mesh(bola,f()));
  for(const el in LADOS)Q.push(()=>new THREE.Mesh(bola,matSello(el,b)));
  for(const k of [0,2,3,4])Q.push(()=>I(baseDe(k),matMini(k,Mt,Fn,1),true));
  for(const c of ['#1fa58a','#5f8f1c','#8fc8e8','#b5402a','#2f6fb8','#4a6fd0','#2f8a4a'])Q.push(()=>cabezaDragon(c));
  for(const t in CARGA)Q.push(()=>molde('carga_'+t,()=>fundir(CARGA[t]())));for(const t in FUEGO)Q.push(()=>modeloCaja(t));
  Q.push(()=>molde('capsula',armarCapsula),eco);if(hayP12)Q.push(()=>{const o=modeloP12();nivelP12(o,true);return o;},()=>modeloP12(),...Object.keys(NUEVAS).flatMap(t=>[()=>{const o=modeloNuevo(t);nivelP12(o,true);return o;}]));
  Q.push(()=>{ // lo que ya está en la escena pero no se ha visto: flora, criaturas e ingenios de los demás universos
    const v=new Set();scene.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!(o.isMesh||o.isPoints||o.isLine))return;const i=!!o.isInstancedMesh,c=!!o.instanceColor,k=llave(m,i,c,o.type);if(v.has(k))return;v.add(k);Q.push(()=>i?I(o.geometry,m,c):o.isPoints?new THREE.Points(o.geometry,m):o.isLine?new THREE.Line(o.geometry,m):new THREE.Mesh(o.geometry,m));});});
  const paso=()=>{const f=Q.shift();if(!f){rt.dispose();return;}
    try{const o=f();if(o){o.frustumCulled=false;esc.add(o);fuera(()=>{renderer.setRenderTarget(rt);renderer.render(esc,cam);});esc.remove(o);calor.vivos.push(o);calor.hechos++;}}catch(e){calor.fallos.push(e.message);}
    setTimeout(paso,renderer.xr.isPresenting?70:10);};
  setTimeout(paso,700);
}
const entrar=document.getElementById('entrar'),ui=document.getElementById('ui');
(navigator.xr?navigator.xr.isSessionSupported('immersive-vr'):Promise.resolve(false)).then(ok=>{
  entrar.disabled=!ok;
  entrar.textContent=ok?sandbox?'Entrar al sandbox':'Entrar en VR':'Ábrelo en el navegador del Quest';
});
entrar.onclick=async()=>{
  despertarAudio();
  try{
    const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
    camera.position.set(0,1.6,0);camera.rotation.set(0,0,0);
    reiniciar(true);ui.hidden=true;setTimeout(()=>{if(!renderer.xr.isPresenting||partida.on)return;if(sandbox)conf.tuto&&!con?empezarTutorial():mando0()?abrirPanel('objetos'):avisar('Sandbox con tus amigos: clic en el stick izquierdo');else if(mando0())abrirPanel('modos');else avisar('Puedes practicar mientras el anfitrión elige el modo');},1200);
    s.addEventListener('end',()=>{ui.hidden=false;pausado=false;tuto.on=false;botsOn=true;panel.g.visible=false;cartel.visible=true;});
    s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible'&&!con&&!(panel.g.visible&&panel.modo!=='tutorial'))abrirPanel('pausa');}); // abriste el menú del visor
    renderer.xr.setFramebufferScaleFactor(cal.esc);await renderer.xr.setSession(s);renderer.xr.setFoveation?.(cal.fov);
    if(/Quest|OculusBrowser/.test(navigator.userAgent)&&s.frameRate>72&&[...(s.supportedFrameRates||[])].includes(72))s.updateTargetFrameRate(72).catch(()=>{}); // el visor pide 90: con 72 hay más tiempo para dibujar cada cuadro
  }catch(e){entrar.textContent='No se pudo iniciar VR: '+e.message;}
};
addEventListener('resize',()=>{
  if(renderer.xr.isPresenting)return;
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
