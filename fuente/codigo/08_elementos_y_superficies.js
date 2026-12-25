// ===== Elementos, zonas del terreno y combinaciones =====
const ELEM=['fuego','agua','hielo','rayo','tierra','viento','planta','veneno','luz','vacio','mistico','dragon'];
const COMBO={};
`fuego+agua|Géiser de Vapor|geiser|agua
fuego+hielo|Choque Térmico|termico|agua
fuego+rayo|Plasma|plasma|fuego
fuego+tierra|Volcán|volcan|fuego
fuego+viento|Tornado de Fuego|remolino|fuego
fuego+planta|Incendio Forestal|propaga|fuego
fuego+veneno|Mecha Tóxica|mecha|
fuego+luz|Sol Naciente|sol|luz
fuego+vacio|Sol Negro|eclipse|
fuego+mistico|Fénix|fenix|fuego
fuego+dragon|Aliento de Dragón|aliento|fuego
agua+hielo|Cero Absoluto|congela|hielo
agua+rayo|Electrocución|cadena|rayo
agua+tierra|Arenas Movedizas|hundir|tierra
agua+viento|Huracán|remolino|agua
agua+planta|Árbol de la Vida|arbol|planta
agua+veneno|Pantano Tóxico|hundir|veneno
agua+luz|Puente Arcoíris|arcoiris|
agua+vacio|Abismo Marino|implosion|agua
agua+mistico|Marea Arcana|oleada|agua
agua+dragon|Leviatán|leviatan|agua
hielo+rayo|Superconductor|tesla|
hielo+tierra|Avalancha|avalancha|hielo
hielo+viento|Ventisca|ventisca|hielo
hielo+planta|Jardín de Escarcha|congela|hielo
hielo+veneno|Cristal Venenoso|esquirlas|veneno
hielo+luz|Prisma|prisma|luz
hielo+vacio|Frío Cósmico|gravedad|hielo
hielo+mistico|Lanzas de Escarcha|lluvia|hielo
hielo+dragon|Dragón Blanco|aliento|hielo
rayo+tierra|Fulgurita|esquirlas|rayo
rayo+viento|Tormenta Perfecta|remolino|rayo
rayo+planta|Bosque Eléctrico|tesla|fuego
rayo+veneno|Ácido Voltaico|plasma|veneno
rayo+luz|Juicio Divino|juicio|luz
rayo+vacio|Eclipse de Tormenta|eclipse|rayo
rayo+mistico|Relámpago Arcano|cadena|mistico
rayo+dragon|Dragón del Trueno|leviatan|rayo
tierra+viento|Tormenta de Arena|remolino|tierra
tierra+planta|Bosque de Espinas|pilares|planta
tierra+veneno|Tierra Corrupta|hundir|veneno
tierra+luz|Templo de Cristal|prisma|luz
tierra+vacio|Gravedad Cero|gravedad|
tierra+mistico|Puño del Gólem|golem|mistico
tierra+dragon|Espinazo del Dragón|pilares|tierra
viento+planta|Danza de Hojas|enjambre|planta
viento+veneno|Avispas de Jade|enjambre|veneno
viento+luz|Aurora|cura|viento
viento+vacio|Portales Gemelos|portal|
viento+mistico|Lluvia de Espadas|lluvia|viento
viento+dragon|Alas del Dragón|geiser|viento
planta+veneno|Flor Carnívora|flor|veneno
planta+luz|Árbol Solar|arbol|planta
planta+vacio|Raíces del Vacío|implosion|planta
planta+mistico|Bosque Encantado|arbol|mistico
planta+dragon|Serpiente Ancestral|leviatan|planta
veneno+luz|Purificación|cura|
veneno+vacio|Miasma Estelar|implosion|veneno
veneno+mistico|Maldición|maldicion|veneno
veneno+dragon|Hidra|aliento|veneno
luz+vacio|Eclipse Total|eclipse|
luz+mistico|Constelación|constelacion|luz
luz+dragon|Dragón Celestial|juicio|luz
vacio+mistico|Rasgadura Dimensional|portal|vacio
vacio+dragon|Devorador de Mundos|implosion|
mistico+dragon|Runa Dracónica|constelacion|mistico
fuego+gasolina|Explosión de Motor|explota|fuego
rayo+gasolina|Explosión de Motor|explota|fuego
luz+gasolina|Explosión de Motor|explota|fuego
dragon+gasolina|Explosión de Motor|explota|fuego`.split('\n').forEach(l=>{const [k,n,e,z]=l.split('|');COMBO[k]={n,e,z};});
const claveCombo=(a,b)=>COMBO[a+'+'+b]?a+'+'+b:COMBO[b+'+'+a]?b+'+'+a:null;
const ZONA={ // qué hace cada zona a quien la pisa
  fuego:{dano:2},agua:{lento:1},hielo:{lento:1},rayo:{dano:2},tierra:{lento:1},viento:{sube:1},planta:{dano:3,lento:1},
  veneno:{dano:2},luz:{cura:4},vacio:{tira:1,dano:4},mistico:{dano:4},dragon:{dano:4}
};
const zonas=[];let numZona=0,lentoT=0,ultimoCombo=-9,relojJuego=0;
const suelo=p=>{const h=rayar(p.clone().setY(p.y+.6),new V(0,-1,0));return h?h.point:p.clone().setY(0);};
const enZona=(z,p,alto=2.8)=>Math.hypot(p.x-z.p.x,p.z-z.p.z)<z.r&&p.y>z.p.y-.5&&p.y<z.p.y+alto;
const matEspectro=c=>mats['w'+c]||(mats['w'+c]=new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)}},...PREM,side:THREE.DoubleSide,vertexShader:VERT3,fragmentShader:RUIDO+`uniform float uT;uniform vec3 c;varying vec3 vN,vP,vW;
  void main(){float y=vP.y+.5,x=abs(vP.x),w=y<.75?mix(.05,.075,max(y,0.)/.75):y<1.25?mix(.075,.05,(y-.75)/.5):mix(.05,.0,(y-1.25)/.25),ho=smoothstep(-.02,.03,y),e=ho*smoothstep(w-.026,w+.012,x),li=ho*exp(-x*95.)*smoothstep(1.3,.9,y),n=n3(vec3(vP.x*8.,vP.y*4.5-uT*3.2,1.)),d=length(cameraPosition-vW);
    float fr=pow(1.-abs(dot(normalize(vN),(cameraPosition-vW)/d)),2.2);vec3 pl=mix(vec3(dot(c,vec3(.33))),c,.62);vec3 k=mix(pl*(.10+.16*n),pl*(.05+.40*n*n*n),ho)+mix(c,vec3(1.),.5)*(e*.80+li*.55+fr*(.30+.25*n));float a=mix(.72,.24+.45*e+.25*fr,ho)*smoothstep(.25,.9,d);gl_FragColor=vec4(k*smoothstep(.25,.9,d),a);}`}));
// ===== Identidad visual de cada elemento =====
// f: forma (0 luz, 1 destello, 2 copo, 3 hoja, 4 burbuja, 5 runa, 6 humo) · k: cómo se mueve
const EST={
  fuego:{c:['#ff6a1a','#ffd23d','#ff3a1a'],f:0,s:.24,g:-3.5,v:.75,k:'brasa'},agua:{c:['#3f9dff','#bfe4ff','#1c6dd0'],f:0,s:.15,g:11,v:.8},
  hielo:{c:['#dffaff','#8fe8ff','#ffffff'],f:2,s:.22,g:1.2,v:1.3,k:'ondula'},rayo:{c:['#7fd4ff','#ffffff','#2fa8ff'],f:1,s:.3,g:0,v:.35,k:'salta'},
  tierra:{c:['#c99a63','#8a5a32','#5d4630'],f:6,s:.42,g:3,v:.9},viento:{c:['#dffff0','#9fffd0','#ffffff'],f:0,s:.12,g:-1,v:1,k:'gira'},
  planta:{c:['#8be36b','#37b24d','#ffb3d9'],f:3,s:.26,g:1.6,v:1.6,k:'ondula'},veneno:{c:['#a6e22e','#5f8f1c','#d8ff7a'],f:4,s:.2,g:-1.8,v:1,k:'ondula'},
  luz:{c:['#ffe27a','#ffffff','#ffc53d'],f:1,s:.3,g:-1.2,v:1},vacio:{c:['#a43cff','#ff9a3c','#5a1fb0'],f:0,s:.17,g:0,v:.7,k:'dentro'},
  mistico:{c:['#c98bff','#ff5ad0','#ffffff'],f:5,s:.3,g:-.6,v:1.1,k:'gira'},dragon:{c:['#3df0c0','#ffd23d','#1fa58a'],f:5,s:.24,g:-1,v:.9}
};
// Cada elemento emite su propia materia: llamas, gotas, escarcha, arcos, polvo, hojas, gas…
function emitir(el,p,n,fuerza=5,radio=.2){
  const e=EST[el]||EST.fuego,c=()=>e.c[Math.floor(Math.random()*3)],q=()=>p.clone().add(alAzar(radio*Math.random())),v=(k=1)=>alAzar(fuerza*(.3+Math.random()*.7)*k);
  for(let i=0;i<n;i++){const a=i%3;
    if(el==='fuego')a===0?fx({tp:7,p:q(),c:'#ff7a1f',s:.3,s1:.8+fuerza*.05,vida:.5+Math.random()*.3,vel:v(.35).add(new V(0,1,0)),add:.2}):a===1?fx({tp:9,p:q(),c:c(),s:.4+Math.random()*.4,vida:.6,vel:v(.3)}):fx({tp:11,p:q(),c:'#ffc04a',s:.15,vida:.5+Math.random()*.6,vel:v(1.1),g:5});
    else if(el==='agua')a===0?fx({tp:10,p:q(),c:'#bcdcee',s:.3,s1:.9+fuerza*.05,vida:.55,vel:v(.4),g:4,a:.75}):fx({tp:11,p:q(),c:'#a8d8ff',s:.17,vida:.6,vel:v().setY(Math.abs(v().y)+2),g:12});
    else if(el==='hielo')a===0?fx({tp:8,p:q(),c:'#e4f7ff',s:.3,s1:1.1,vida:.9,vel:v(.3),a:.45,add:.2}):fx({tp:2,p:q(),c:'#ffffff',s:.1+Math.random()*.1,vida:1.1,vel:v(.8),g:1.5,k:'ondula'});
    else if(el==='rayo')a===0?fx({tp:13,p:q(),c:'#8fd0ff',s:.35+Math.random()*.5,vida:.16}):fx({tp:11,p:q(),c:a===1?'#d8f0ff':'#5ab8ff',s:.13,vida:.3,vel:v(1.6),k:'salta'});
    else if(el==='tierra')a<2?fx({tp:8,p:q(),c:a?'#a98560':'#8a6c50',s:.3,s1:1.2+fuerza*.05,vida:1,vel:v(.4),a:.55,add:0,g:.4}):fx({tp:6,p:q(),c:'#6a5038',s:.22,vida:.8,vel:v().setY(Math.abs(fuerza)*.7),g:10,a:2});
    else if(el==='viento')fx({tp:11,p:q(),c:c(),s:.14,vida:.7,vel:v(1),k:'gira',o:p.clone()});
    else if(el==='planta')fx({tp:3,p:q(),c:c(),s:.11+Math.random()*.09,vida:1.5,vel:v(.8),g:1.6,k:'ondula',vr:5});
    else if(el==='veneno')a===0?fx({tp:8,p:q(),c:'#8fc22a',s:.35,s1:1.2,vida:1.1,vel:v(.3),a:.5,add:.1}):fx({tp:4,p:q(),c:'#c8f04a',s:.06+Math.random()*.09,vida:1,vel:v(.4),g:-1.4});
    else if(el==='luz')a===0?fx({tp:14,p:q(),c:'#ffe9a0',s:.35,vida:.5,vel:v(.4)}):fx({tp:11,p:q(),c:'#ffe27a',s:.14,vida:.6,vel:v(),g:-1});
    else if(el==='vacio'){const d=alAzar(1+fuerza*.3);fx({tp:a?11:0,p:p.clone().add(d),c:c(),s:a?.14:.1,vida:.55,vel:new V(-d.z,.2,d.x).multiplyScalar(2),k:'dentro',o:p.clone()});}
    else if(el==='mistico')a===0?fx({tp:5,p:q(),c:c(),s:.16,vida:1,vel:v(.5),k:'gira',o:p.clone(),vr:2}):fx({tp:11,p:q(),c:c(),s:.13,vida:.6,vel:v()});
    else a===0?fx({tp:9,p:q(),c:'#3df0c0',s:.5,vida:.6,vel:v(.4)}):fx({tp:a===1?5:11,p:q(),c:c(),s:.14,vida:.8,vel:v(.8),g:-1});
  }
}
function comportar(q,dt){
  q.fa+=dt*7;
  if(q.k==='ondula'){q.vel.multiplyScalar(1-dt*1.6);q.p.x+=Math.sin(q.fa)*dt*.8;q.p.z+=Math.cos(q.fa*.8)*dt*.8;}
  else if(q.k==='salta'){if(Math.random()<dt*22)q.vel.randomDirection().multiplyScalar(9);}
  else if(q.k==='gira'){const x=q.p.x-q.o.x,z=q.p.z-q.o.z;q.vel.x+=(-z*9-x*5)*dt;q.vel.z+=(x*9-z*5)*dt;}
  else if(q.k==='dentro'){q.vel.addScaledVector(q.o.clone().sub(q.p),dt*26).multiplyScalar(1-dt*2);}
  else if(q.k==='brasa'){q.vel.x*=1-dt*2;q.vel.z*=1-dt*2;q.p.x+=Math.sin(q.fa*1.7)*dt*.5;}
}
const elDe=c=>Object.keys(EST).find(e=>COLOR[e]===c);
// Volumen suave: denso en el centro, se deshace en los bordes y se abre cuando estás dentro
const matZona=c=>mats['z'+c]||(mats['z'+c]=new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)}},...PREM,vertexShader:VERT3,fragmentShader:RUIDO+`uniform float uT;uniform vec3 c;varying vec3 vN,vP,vW;
  void main(){vec3 v=cameraPosition-vW;float d=length(v),k=abs(dot(normalize(vN),v/d)),n=n3(vP*2.2+vec3(uT*.5,-uT*.7,uT*.3));
    float a=pow(k,1.7)*(.18+.42*n)*smoothstep(1.2,5.5,d);gl_FragColor=vec4(c*a*.62,a*.6);}`}));
// Disco de acreción: gas que gira más rápido por dentro, blanco en el borde interior y más brillante del lado que se acerca
const matAcrecion=(c1,c2)=>mats['g'+c1+c2]||(mats['g'+c1+c2]=new THREE.ShaderMaterial({uniforms:{uT,a:{value:new THREE.Color(c1)},b:{value:new THREE.Color(c2)}},...PREM,side:THREE.DoubleSide,vertexShader:'varying vec2 u,o;void main(){u=position.xy;o=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:RUIDO+`uniform float uT;uniform vec3 a,b;varying vec2 u,o;
  float gas(float r,float g,float f){float q=g-f*2.6/(r+.12);return fb(vec3(cos(q)*2.3,sin(q)*2.3,r*8.5+f*.7));}
  void main(){float r=length(u);if(r>1.||r<.34)discard;float g=atan(u.y,u.x),f1=fract(uT*.42),f2=fract(uT*.42+.5),w=abs(f1*2.-1.),n=mix(gas(r,g,f1),gas(r,g,f2+3.),w),t=(r-.36)/.64;
    float al=smoothstep(.34,.40,r)*smoothstep(1.,.55,r),br=pow(clamp(n*1.62,0.,1.6),2.1)*al,dop=1.+.62*dot(vec2(-u.y,u.x)/r,normalize(o-u));
    vec3 c=mix(mix(vec3(1.,.95,.84),a,smoothstep(.0,.34,t)),b,smoothstep(.30,.95,t));gl_FragColor=vec4(min(c*br*(1.75-t*.7)*dop,vec3(1.)),min(.9,br*.8));}`}));
// Luz doblada alrededor de la sombra del agujero: siempre de frente a quien mira
const matFoton=(c1,c2)=>mats['h'+c1+c2]||(mats['h'+c1+c2]=new THREE.ShaderMaterial({uniforms:{uT,a:{value:new THREE.Color(c1)},b:{value:new THREE.Color(c2)}},...PREM,vertexShader:'varying vec2 u;void main(){u=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=u*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}',fragmentShader:RUIDO+`uniform float uT;uniform vec3 a,b;varying vec2 u;
  void main(){float r=length(u);if(r>1.)discard;float g=atan(u.y,u.x),n=fb(vec3(cos(g-uT*.5)*2.,sin(g-uT*.5)*2.,r*7.)),e=r-.5,an=exp(-pow((e-.022)*46.,2.)),ba=smoothstep(.0,.03,e)*smoothstep(.30,.05,e)*pow(n*1.5,2.),ha=step(.0,e)*exp(-e*7.5)*smoothstep(1.,.72,r)*.34;
    vec3 c=mix(vec3(1.,.95,.86),a,.25)*an+mix(a,vec3(1.,.9,.75),.25)*ba*.8+b*ha;gl_FragColor=vec4(min(c,vec3(1.)),min(.8,an*.7+ba*.4));}`}));
const discoNegro=(c1,c2,r)=>{const o=new THREE.Mesh(geoSello,matAcrecion(c1,c2));o.scale.setScalar(r);o.renderOrder=3;return o;},haloNegro=(c1,c2,r)=>{const o=new THREE.Mesh(geoSello,matFoton(c1,c2));o.scale.setScalar(r*2);o.frustumCulled=false;o.renderOrder=3;return o;};
// Disco Solar: filo dentado de luz que gira, con anillos y un centro que late
const matSol=mats.sol=new THREE.ShaderMaterial({uniforms:{uT},...PREM,side:THREE.DoubleSide,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:RUIDO+`uniform float uT;varying vec2 u;
  void main(){float r=length(u),g=atan(u.y,u.x),d=fract(g*2.5465+r*.9),fi=.70+.30*pow(1.-d,1.7);if(r>fi)discard;float n=fb(vec3(cos(g)*3.,sin(g)*3.,r*6.-uT*1.8)),bo=smoothstep(.10,.0,fi-r),an=smoothstep(.022,.0,abs(r-.62))+smoothstep(.016,.0,abs(r-.38))*.8,nu=exp(-r*7.)*(1.1+.2*sin(uT*9.));
    vec3 c=mix(vec3(1.,.46,.06),vec3(1.,.80,.30),n*1.1)*(.32+.75*n)+vec3(1.,.93,.70)*(bo*.8+an*.55+nu);gl_FragColor=vec4(min(c,vec3(1.)),.62+.3*bo);}`});
// Columna de energía con textura que sube
const matColumna=(c,arco=0)=>mats['k'+c+arco]||(mats['k'+c+arco]=new THREE.ShaderMaterial({defines:arco?{ARCO:1}:{},uniforms:{uT,c:{value:new THREE.Color(c)}},...PREM,side:THREE.DoubleSide,vertexShader:'varying vec2 u;varying vec3 vN,vW;void main(){u=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:RUIDO+`uniform float uT;uniform vec3 c;varying vec2 u;varying vec3 vN,vW;void main(){vec3 v=cameraPosition-vW;float d=length(v),k=abs(dot(normalize(vN),v/d)),a=u.x*6.283;
    float n=fb(vec3(cos(a)*1.6,sin(a)*1.6,u.y*5.-uT*2.6)),s=pow(k,1.3)*(.25+1.1*pow(n,1.5))*smoothstep(1.,.55,u.y)*smoothstep(.6,2.6,d);
    #ifdef ARCO
    s*=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*smoothstep(0.,.18,u.y)*.55;
    #endif
    gl_FragColor=vec4(mix(c,vec3(1.),pow(n,4.)*1.4)*s,s*.35);}`}));
// Cristal: borde brillante, interior con vetas; se vuelve transparente cerca de los ojos
const matCristal=c=>mats['c'+c]||(mats['c'+c]=new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)}},...PREM,depthWrite:true,vertexShader:VERT3,fragmentShader:RUIDO+`uniform vec3 c;varying vec3 vN,vP,vW;
  void main(){vec3 v=cameraPosition-vW;float d=length(v);vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));float k=abs(dot(n,v/d)),b=pow(1.-k,2.),f=n3(vW*3.5);
    float ce=smoothstep(.7,2.4,d);if(ce<.03)discard;vec3 q=c*(.22+.35*f+.25*k)+vec3(1.)*b*.75+c*pow(max(0.,dot(n,normalize(vec3(.4,.8,.3)))),6.)*.7;gl_FragColor=vec4(q*ce,(.72+b*.2)*ce);}`}));
// Marca que queda en el piso tras el impacto
const MARCA={fuego:['#1a0c06','#ff5a1a'],agua:['#0a1c38','#4fa8ff'],hielo:['#9fdcf0','#ffffff'],rayo:['#0c0c1c','#7fd4ff'],tierra:['#2a1c10','#8a5a32'],viento:['#22383a','#9fffd0'],planta:['#12301a','#6fdc5a'],veneno:['#1c2a08','#a6e22e'],luz:['#3a2c08','#ffe27a'],vacio:['#05000d','#a43cff'],mistico:['#1c0a30','#ff5ad0'],dragon:['#06302a','#3df0c0']};
const marcas=[];
const matMarca=el=>new THREE.ShaderMaterial({uniforms:{uT,t:{value:0},s:{value:Math.random()*50},a:{value:new THREE.Color(MARCA[el][0])},b:{value:new THREE.Color(MARCA[el][1])}},...PREM,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:RUIDO+`uniform float t,s,uT;uniform vec3 a,b;varying vec2 u;void main(){float r=length(u),g=atan(u.y,u.x),n=fb(vec3(u*3.,s)),br=r+(n-.5)*.75,m=smoothstep(.85,.35,br);
      float gr=smoothstep(.06,.0,abs(fract(n*4.+s)-.5)*.5)*m,al=m*(1.-t);float vivo=gr*(1.-smoothstep(0.,.6,t))*(.7+.3*sin(uT*5.+n*9.));gl_FragColor=vec4(a*al*.75+b*vivo,al*.75);}`});
function marcar(el,p,r=2.4){
  const q=suelo(p);if(Math.abs(p.y-q.y)>3.5||!MARCA[el])return;
  if(marcas.length>=12){const v=marcas.shift();scene.remove(v.o);v.o.material.dispose();}
  const m=matMarca(el);
  const o=new THREE.Mesh(geoMarca,m);o.position.set(q.x,q.y+.055+marcas.length*.003,q.z);o.rotation.x=-Math.PI/2;o.scale.setScalar(r*2);scene.add(o);marcas.push({o,t:0});
}
const geoMarca=new THREE.PlaneGeometry(1,1);
// Estelas: cinta de luz que sigue a lo que se mueve
const estelas=[];
const matEstela=new THREE.ShaderMaterial({...PREM,side:THREE.DoubleSide,vertexShader:'attribute vec4 aC;varying vec4 vC;varying float x;attribute float aX;void main(){vC=aC;x=aX;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 vC;varying float x;void main(){float k=1.-abs(x),n=pow(k,5.);vec3 c=(vC.rgb*pow(k,1.4)+vec3(1.)*n*.8)*vC.a;gl_FragColor=vec4(c,0.);}'});
function crearEstela(c,ancho,src,n=26,vida=.45){
  if(estelas.length>=10)estelas[0].vivo=false;
  const g=new THREE.BufferGeometry(),x=new Float32Array(n*2),ix=[];for(let i=0;i<n;i++){x[i*2]=-1;x[i*2+1]=1;if(i<n-1)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('aC',new THREE.BufferAttribute(new Float32Array(n*8),4));g.setAttribute('aX',new THREE.BufferAttribute(x,1));g.setIndex(ix);
  const m=new THREE.Mesh(g,matEstela);m.frustumCulled=false;scene.add(m);const e={m,n,c:colorH(c),ancho,src,vida,vivo:true,l:[]};estelas.push(e);return e;
}
function pasarEstelas(dt){
  const cam=cabeza(),t1=new V(),t2=new V();
  for(let i=estelas.length-1;i>=0;i--){
    const e=estelas[i];for(const q of e.l)q.t+=dt;
    if(e.vivo){const p=e.src();if(p&&(!e.l[0]||e.l[0].p.distanceToSquared(p)>.0004))e.l.unshift({p:p.clone(),t:0});else if(p&&e.l[0])e.l[0].t=0;}
    while(e.l.length&&(e.l[e.l.length-1].t>e.vida||e.l.length>e.n))e.l.pop();
    if(!e.vivo&&!e.l.length){scene.remove(e.m);e.m.geometry.dispose();estelas.splice(i,1);continue;}
    const P=e.m.geometry.attributes.position,C=e.m.geometry.attributes.aC,L=e.l.length;e.m.visible=L>1;
    for(let k=0;k<L;k++){
      const q=e.l[k],a=e.l[Math.max(0,k-1)].p,b=e.l[Math.min(L-1,k+1)].p,f=1-q.t/e.vida;
      t1.copy(a).sub(b);t2.copy(cam).sub(q.p);const lej=t2.length();t1.cross(t2).normalize().multiplyScalar(e.ancho*(.25+.75*f));
      P.setXYZ(k*2,q.p.x-t1.x,q.p.y-t1.y,q.p.z-t1.z);P.setXYZ(k*2+1,q.p.x+t1.x,q.p.y+t1.y,q.p.z+t1.z);
      const al=f*f*Math.min(1,Math.max(0,(lej-.25)/.8));C.setXYZW(k*2,e.c.r,e.c.g,e.c.b,al);C.setXYZW(k*2+1,e.c.r,e.c.g,e.c.b,al);
    }
    e.m.geometry.setDrawRange(0,Math.max(0,(L-1)*6));P.needsUpdate=C.needsUpdate=true;
  }
  for(let i=marcas.length-1;i>=0;i--){const m=marcas[i];m.t+=dt/11;m.o.material.uniforms.t.value=Math.min(1,m.t);if(m.t>=1){scene.remove(m.o);m.o.material.dispose();marcas.splice(i,1);}}
}
let oscuro=0,gravT=0; // eclipse y gravedad cero

// ===================================================================
//  SUPERFICIES VIVAS · cada metro de la ciudad recuerda si está mojado, helado, ardiendo, envenenado,
//  electrificado o cubierto de plantas, y esos estados reaccionan entre sí
// ===================================================================
const NS=256,CA=new Float32Array(NS*NS),AG=new Float32Array(NS*NS),HI=new Float32Array(NS*NS),VE=new Float32Array(NS*NS),EL=new Float32Array(NS*NS),MU=new Float32Array(NS*NS),DU=new Uint8Array(NS*NS),activas=new Set();
const dS1=new Uint8Array(NS*NS*4),dS2=new Uint8Array(NS*NS*4);
const texS=d=>{const t=new THREE.DataTexture(d,NS,NS,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;};
U.uSup.value=texS(dS1);U.uSu2.value=texS(dS2);
{ // sombra de contacto alrededor de edificios, árboles y autos
  const o=new Float32Array(NS*NS);for(const b of cajas){if(b.fijo||b.min.y>1.2)continue;for(let z=Math.max(0,Math.floor(b.min.z+128));z<=Math.min(NS-1,Math.floor(b.max.z+127.99));z++)for(let x=Math.max(0,Math.floor(b.min.x+128));x<=Math.min(NS-1,Math.floor(b.max.x+127.99));x++)o[z*NS+x]=1;}
  for(let k=0;k<2;k++){const q=o.slice();for(let z=1;z<NS-1;z++)for(let x=1;x<NS-1;x++){const i=z*NS+x;o[i]=(q[i]*2+q[i-1]+q[i+1]+q[i-NS]+q[i+NS])/6;}}
  for(let i=0;i<NS*NS;i++){dS2[i*4+2]=Math.min(255,o[i]*255);dS2[i*4+3]=255;}
}
const celda=(x,z)=>{const i=Math.floor(x+128),j=Math.floor(z+128);return i<1||j<1||i>NS-2||j>NS-2?-1:j*NS+i;};
const centroCel=(i,y=.1)=>new V(i%NS-127.5,y,Math.floor(i/NS)-127.5);
let supT=0,supSucio=false,vaporT=0;const temporales=[];
// Pinta un elemento sobre el terreno. dueno: 1 tú, 2 el rival
function pintarSup(p,el,r=2.5,f=1,dueno=1,manda=true){
  if(p.y>4.5&&suelo(p).y>1)return;
  if(manda&&dueno===1)enviar({t:'su',p:[+p.x.toFixed(1),+p.y.toFixed(1),+p.z.toFixed(1)],el,r,f});
  const R=Math.ceil(r);for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++){
    const d=Math.hypot(x,z)/r;if(d>1.05)continue;const i=celda(p.x+x,p.z+z);if(i<0)continue;const k=f*Math.min(1,(1.12-d)*2.2);
    if(el==='fuego'||el==='dragon')CA[i]=Math.max(CA[i],k*(el==='dragon'?.28:.62));else if(el==='lava')CA[i]=Math.max(CA[i],k*1.15);else if(el==='agua')AG[i]=Math.min(1.1,Math.max(AG[i],k));else if(el==='hielo')HI[i]=Math.max(HI[i],k);
    else if(el==='veneno')VE[i]=Math.max(VE[i],k);else if(el==='planta')MU[i]=Math.max(MU[i],k);else if(el==='rayo')EL[i]=Math.max(EL[i],k);
    else if(el==='luz'){VE[i]*=.1;}else if(el==='vacio'){CA[i]=AG[i]=HI[i]=VE[i]=MU[i]=0;}else if(el==='viento'){VE[i]*=.3;if(CA[i]>.2)CA[i]=Math.min(.9,CA[i]+.25);}else continue;
    DU[i]=dueno;activas.add(i);
  }
  supSucio=true;
}
const VEC=[1,-1,NS,-NS],bum=[];
function obsidiana(i){ // la lava apagada con agua se vuelve roca sólida
  if(temporales.filter(t=>t.ob).length>=12)return;const p=centroCel(i);if(temporales.some(t=>t.p.distanceTo(p)<1.5)||cabeza().distanceTo(p)<1.8)return;
  const h=.8+Math.random()*1.3,o=new THREE.Mesh(new THREE.DodecahedronGeometry(.85,0),fis('#1b1518',.35,.22,0,{plano:1}));o.scale.set(1,h,1);o.position.copy(p).setY(h*.4);o.rotation.y=Math.random()*6;estructura(o,p,1.3,h*1.1,24,{ob:1});emitir('tierra',p,5,4);son('roca',p);
}
// Obstáculo temporal: malla vistosa con una caja sólida invisible
function estructura(o,p,an,al,dur,extra={}){const b=caja(p.x,p.y+al/2,p.z,an,al,extra.fondo||an,'#6f768d',false,true,true);b.oculto=true;b.sector.sucio=true;scene.add(o);const t={o,b,p:p.clone(),t:dur,dur,esc:o.scale.clone(),nace:0,...extra};temporales.push(t);return t;}
function pasoTemporales(dt){for(let i=temporales.length-1;i>=0;i--){const t=temporales[i];t.t-=dt;t.nace+=dt;const k=Math.min(1,t.nace*5,t.t*2.5);t.o.scale.copy(t.esc).multiplyScalar(Math.max(.01,k));const vive=cajas.includes(t.b);
  if(t.t<=0||!vive){if(vive)quitarCaja(t.b);else{estallido(t.ob?'tierra':t.el||'hielo',t.p.clone().setY(t.p.y+.8),1.6);}scene.remove(t.o);temporales.splice(i,1);}}}
function pasoSup(dt){
  supT-=dt;vaporT-=dt;pasoTemporales(dt);if(supT>0)return;supT=.125;const h=.125,mu=mundo.i,o=cabeza();let vap=0;const nuevoE=[];bum.length=0;
  for(const i of activas){
    let c=CA[i],a=AG[i],f=HI[i],v=VE[i],e=EL[i],m=MU[i];
    if(c>0){
      c-=h*(c>.7?.05:.07)*(mu===3?.35:1);
      if(a>.12){const q=Math.min(a,c,h*2.6);if(c>.72&&a>.35&&Math.random()<.16)obsidiana(i);a-=q*1.5;c-=q*1.25;if(vap<3&&Math.random()<.3){vap++;const p=centroCel(i,.3);if(p.distanceToSquared(o)<1600)fx({tp:8,p,c:'#eef4ff',s:.5,s1:1.9,vida:1.5,vel:new V((Math.random()-.5),2.2,(Math.random()-.5)),g:-.4,a:.5,add:0});if(vaporT<0){vaporT=.35;son('vapor',p);}}}
      if(f>.08){const q=Math.min(f,h*2);f-=q;a=Math.min(1,a+q*.9);c-=q*.55;}
      if(v>.18){bum.push(i);v=0;c=Math.max(c,.5);}
      if(m>.15){m-=h*.55;c=Math.max(c,.58);}
      if(c>.32)for(const d of VEC){const n=i+d;if((MU[n]>.2||VE[n]>.2)&&CA[n]<.3){CA[n]=.5;DU[n]=DU[i];activas.add(n);}}
    }
    if(e>0){e-=h*.25;if(e>.16)for(const d of VEC){const n=i+d;if(AG[n]>.2&&EL[n]<e-.06&&HI[n]<.4)nuevoE.push(n,e-.012,DU[i]);}if(a<.15)e-=h*1.6;}
    if(f>.2){f-=h*.028*(mu===2?.2:1);for(const d of VEC){const n=i+d;if(AG[n]>.22){const q=h*1.7;AG[n]-=q;HI[n]=Math.min(1,HI[n]+q*1.2);DU[n]=DU[i];activas.add(n);}}}else if(f>0)f-=h*.1;
    a-=h*.022*(mu===0?.4:1);v-=h*.035;m-=h*.014;
    CA[i]=c=Math.max(0,c);AG[i]=a=Math.max(0,a);HI[i]=f=Math.max(0,f);VE[i]=v=Math.max(0,v);EL[i]=e=Math.max(0,e);MU[i]=m=Math.max(0,m);
    const k=i*4;dS1[k]=c*200;dS1[k+1]=Math.min(255,a*235);dS1[k+2]=f*255;dS1[k+3]=v*255;dS2[k]=Math.min(255,e*255);dS2[k+1]=m*255;supSucio=true;
    if(c+a+f+v+e+m<=0)activas.delete(i);
  }
  for(let k=0;k<nuevoE.length;k+=3){EL[nuevoE[k]]=Math.max(EL[nuevoE[k]],nuevoE[k+1]);DU[nuevoE[k]]=nuevoE[k+2];activas.add(nuevoE[k]);}
  bum.sort(()=>Math.random()-.5).slice(0,2).forEach(i=>{const p=centroCel(i,.6);estallido('fuego',p,2.1);emitir('veneno',p,3,4);son('explosion_chica',p);golpeBase(p,2.4,18,new Set(),DU[i]!==1,0);if(p.distanceTo(o)<4)vel.y=Math.max(vel.y,5);}); // gas tóxico + fuego: explosiones en cadena
  if(supSucio){supSucio=false;U.uSup.value.needsUpdate=U.uSu2.value.needsUpdate=true;}
  adornarSup(o);
}
function adornarSup(o){ // llamas, burbujas y arcos sobre las celdas cercanas
  const l=[...activas];if(!l.length)return;let n=0;
  for(let q=0;q<Math.min(46,l.length)&&n<9;q++){const i=l[Math.floor(Math.random()*l.length)],p=centroCel(i,.05);if(p.distanceToSquared(o)>1300)continue;p.x+=Math.random()-.5;p.z+=Math.random()-.5;
    if(CA[i]>.3){n++;fx({tp:9,p,c:mundo.i===4?'#ff3d9a':'#ff7a1f',s:.5+CA[i]*.75+Math.random()*.4,vida:.7+Math.random()*.5,add:.7});if(Math.random()<.35)fx({tp:11,p,c:'#ffb04a',s:.12,vida:1+Math.random(),vel:new V((Math.random()-.5)*1.5,2+Math.random()*2,(Math.random()-.5)*1.5),g:-.6});if(Math.random()<.18)fx({tp:8,p:p.setY(1.2),c:'#4a4240',s:.6,s1:1.8,vida:1.8,vel:new V(0,1.4,0),a:.35,add:0});if(q%3===0)luz(p.setY(.8),'#ff6a1a',2,8);}
    else if(EL[i]>.2){n++;fx({tp:13,p:p.setY(.35),c:'#8fd8ff',s:.45+Math.random()*.4,vida:.16});luz(p,'#7fc8ff',2.5,8);}
    else if(VE[i]>.3){n+=.5;fx({tp:4,p:p.setY(.12),c:'#b8f03a',s:.07+Math.random()*.1,vida:1,vel:new V(0,.7,0),g:-.3});}
    else if(HI[i]>.4&&Math.random()<.3){n+=.5;fx({tp:2,p:p.setY(.25),c:'#dff8ff',s:.09,vida:1.2,vel:new V(0,.25,0)});}
    else if(MU[i]>.4&&Math.random()<.2){n+=.5;fx({tp:0,p:p.setY(.3),c:'#c8ff7a',s:.06,vida:1.8,vel:new V((Math.random()-.5)*.5,.4,(Math.random()-.5)*.5)});}
  }
}
// Lo que el terreno le hace a quien lo pisa
let resbala=0,supDanoT=0;
function pisarSup(dt){
  supDanoT-=dt;resbala-=dt;const c=cabeza(),i=c.y<2.3?celda(c.x,c.z):-1;
  if(i>=0){if(HI[i]>.25||mundo.i===2)resbala=.15;const otro=DU[i]===2;
    if(supDanoT<0&&otro){const d=EL[i]>.22?9:CA[i]>.33?5:VE[i]>.28?4:0;if(d){supDanoT=d===9?1.1:.7;recibirDano(d);if(d===9)lentoT=Math.max(lentoT,.5);}}
    if(MU[i]>.35&&DU[i]===1&&supDanoT<0){supDanoT=.7;curar(3);}}
  for(const b of bots){if(!b.obj.visible)continue;const p=b.obj.position,j=p.y<1.2?celda(p.x,p.z):-1;b.supT=(b.supT||0)-dt;if(j<0)continue;
    if(HI[j]>.25)b.lento=Math.max(b.lento,.3);
    if(b.supT<0&&DU[j]===1){const d=EL[j]>.22?12:CA[j]>.33?5:VE[j]>.28?3:0;if(d){b.supT=d===12?1.2:.75;herirBot(b,d);if(d===12)b.congelado=Math.max(b.congelado,.5);}if(MU[j]>.35){b.lento=.4;}}}
}
function limpiarSup(){for(const a of [CA,AG,HI,VE,EL,MU])a.fill(0);activas.clear();for(let i=0;i<NS*NS;i++){dS1[i*4]=dS1[i*4+1]=dS1[i*4+2]=dS1[i*4+3]=dS2[i*4]=dS2[i*4+1]=0;}supSucio=true;temporales.forEach(t=>scene.remove(t.o));temporales.length=0;if(mundo.i===0)charcos();}
function charcos(){let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<18;k++){const a=(Math.floor(r()*7)-3)*30,b=(r()-.5)*150,v=r()<.5;pintarSup(new V(v?a:b,0,v?b:a),'agua',2+r()*1.8,.9,0,false);}}
function crearZona(el,p,r=3,datos){
  const igual=zonas.find(z=>z.el===el&&z.p.distanceTo(p)<2.5);
  if(igual&&!datos){igual.t=25;return igual;}
  if(zonas.length>=16)quitarZona(zonas[0]);
  const id=datos?datos.id:'z'+miId+'_'+(++numZona),c=COLOR[el],obj=new THREE.Group(),piezas=new THREE.Group();
  obj.position.copy(p);obj.position.y+=.13+zonas.length*.004;
  const aro=new THREE.Mesh(geoSello,matSello(el,c));aro.material.uniforms.k.value=1;aro.material.uniforms.f.value=.4;aro.rotation.x=-Math.PI/2;aro.scale.setScalar(r*1.02);aro.renderOrder=2;obj.add(aro);
  const G=(geo,mat,x,y,z,s=[1,1,1],q=[0,0,0])=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...q);piezas.add(o);};
  for(let i=0;i<9;i++){const a=i*2.4,d=r*(.3+.62*((i*.37)%1)),k=.5+((i*.61)%1)*.8,x=Math.cos(a)*d,y=Math.sin(a)*d;
    if(el==='hielo'){const o=new THREE.Mesh(new THREE.OctahedronGeometry(.2*k),matCristal(i%2?'#bff3ff':'#8fd8ff'));o.position.set(x,.3*k,y);o.scale.y=2.6;o.rotation.set(Math.cos(a)*.35,a,Math.sin(a)*.35);if(i<6)obj.add(o);}
    else if(el==='tierra')G(geoRoca,liso3('#6d5138'),x,.25*k,y,[.17*k,.6*k,.17*k],[Math.cos(a)*.4,a,Math.sin(a)*.4]);
    else if(el==='planta'){G(new THREE.ConeGeometry(.035,.7*k,5),liso3('#3f6a2a'),x,.3*k,y,[1,1,1],[Math.cos(a)*.5,0,Math.sin(a)*.5]);G(new THREE.OctahedronGeometry(.12*k),liso3(i%3?'#58b03a':'#ff7ab8'),x+Math.sin(a)*.1,.62*k,y,[1,.3,1.6],[.3,a,0]);}
    else if(el==='dragon')G(geoColmillo,fis(i%2?'#1fa58a':'#17766a',.3,.42,.04,{capa:16}),x,-.05,y,[.15*k,.62*k,.15*k],[Math.cos(a)*.35,a,Math.sin(a)*.35]);}
  if(piezas.children.length)obj.add(fundir(piezas));scene.add(obj);if(!datos)pintarSup(p,el,r,.95);
  const z={id,el,p:p.clone(),r,t:25,mia:!datos,ali:!!datos?.ali,obj,tic:0};zonas.push(z);
  if(!datos)enviar({t:'z',id,el,p:p.toArray(),r});
  return z;
}
function quitarZona(z,avisa=true){
  const i=zonas.indexOf(z);if(i<0)return;zonas.splice(i,1);scene.remove(z.obj);z.obj.traverse(o=>{if(o.geometry&&o.geometry!==geoSello&&o.geometry!==geoRoca&&o.geometry!==geoEscama)o.geometry.dispose();});
  if(avisa&&z.mia)enviar({t:'zq',id:z.id});
}
// Un elemento toca el terreno: reacciona con lo que haya o deja su propia zona
function elemento(el,p,r,h,zona=true){
  const alcance=Math.min(r,9)+1.5;h.reac=h.reac||0;h.zonas=h.zonas||0;
  if(h.reac<4&&relojJuego>=(h.prox||0)){
    const yo=cabeza(),z=[...zonas,...entorno].find(z=>!z.usado&&(z.id||Math.hypot(yo.x-z.p.x,yo.z-z.p.z)>5)&&z.el!==el&&!(h.creadas||[]).includes(z)&&claveCombo(el,z.el)&&Math.hypot(p.x-z.p.x,p.z-z.p.z)<z.r+(z.id?alcance:Math.min(r,2))&&Math.abs(p.y-z.p.y)<6);
    if(z){h.reac++;h.prox=relojJuego+.25;reaccionar(el,z,h);return;}
  }
  if(!zona||h.zonas>=3||h.reac)return;
  const q=suelo(p),yo=cabeza();if(p.y-q.y>5||(h.creadas||[]).some(z=>z.p.distanceTo(q)<5)||(h.mia&&Math.hypot(q.x-yo.x,q.z-yo.z)<5&&Math.abs(q.y-yo.y)<4))return;
  h.zonas++;(h.creadas=h.creadas||[]).push(crearZona(el,q));
}
function reaccionar(el,z,h){
  const k=claveCombo(el,z.el),i=entorno.indexOf(z),p=z.p.clone();
  if(i>=0){if(z.el!=='agua')z.usado=true;}else quitarZona(z,false);
  enviar({t:'c',k,p:p.toArray(),id:z.id,i,o:cabeza().toArray()});
  descubrir(k);efectoCombo(k,p,false);
  if(COMBO[k].z){const n=crearZona(COMBO[k].z,suelo(p.clone().setY(p.y+.3)),3.4);(h.creadas=h.creadas||[]).push(n);}
}
let combosVistos=new Set();try{combosVistos=new Set(JSON.parse(localStorage.getItem('combos')||'[]'));}catch(e){}
const TOTAL_COMBOS=ELEM.length*(ELEM.length-1)/2;
function descubrir(k){
  tuto.combo=true;
  const nuevo=!combosVistos.has(k)&&!k.includes('gasolina');
  if(nuevo){combosVistos.add(k);try{localStorage.setItem('combos',JSON.stringify([...combosVistos]));}catch(e){}}
  avisar((nuevo?'¡Combo nuevo! ':'Combo: ')+COMBO[k].n);manos.forEach(m=>pulso(m,1,160));
}
// Reparte los tramos de un cuerpo a lo largo del camino que hizo la cabeza: misma forma a cualquier velocidad
function serpentea(cola,partes,ini,k,onda){let j=0,ac=0,d=ini;for(let i=0;i<partes.length;i++){const o=partes[i];d+=k*o.scale.x;while(j<cola.length-2){const l=cola[j].distanceTo(cola[j+1]);if(ac+l>=d)break;ac+=l;j++;}
  const a=cola[j],b=cola[Math.min(cola.length-1,j+1)],l=a.distanceTo(b),f=l>1e-5?Math.min(1,(d-ac)/l):0;o.visible=d<=ac+l+.02;o.position.copy(a).lerp(b,f);if(onda)o.position.y+=onda(i);const q=i?partes[i-1].position:cola[0];if(q.distanceToSquared(o.position)>1e-5)o.lookAt(q);}}
// Cabeza de dragón reutilizable (combos de dragón)
const cabezaDragon=c=>molde('dragon'+c,()=>armarCabeza(c));
function armarCabeza(c){
  const g=new THREE.Group(),m=fis(c,.35,.42,.02,{capa:16}),n=fis(new THREE.Color(c).multiplyScalar(.5),.3,.5,0,{capa:16}),h=fis('#e9e2c8',.05,.5,0,{capa:6}),o=fis('#ffd84a',0,.3,2),P=(geo,k,x,y,z,s=[1,1,1],r=[0,0,0])=>{const q=new THREE.Mesh(geo,k);q.position.set(x,y,z);q.scale.set(...s);q.rotation.set(...r);g.add(q);},e=new THREE.SphereGeometry(1,16,12),co=new THREE.ConeGeometry(1,1,7);
  P(e,m,0,.05,0,[.46,.4,.6]);P(e,m,0,.0,.68,[.3,.2,.56]);P(e,m,0,.13,.42,[.24,.16,.5]);P(e,n,0,-.24,.55,[.27,.11,.56],[.26,0,0]);P(e,n,0,.09,1.12,[.2,.12,.14]);
  for(const l of [-1,1]){P(e,o,.32*l,.2,.36,[.09,.075,.12]);P(e,m,.3*l,.3,.34,[.13,.07,.24],[.1,0,-l*.4]);P(co,h,.27*l,.56,-.46,[.1,1.05,.1],[-1,0,-l*.25]);P(co,h,.42*l,.3,-.42,[.07,.62,.07],[-1.25,0,-l*.75]);P(co,n,.55*l,-.02,-.16,[.09,.55,.2],[-.6,0,-l*1.25]);P(e,o,.1*l,.17,1.2,[.03,.03,.03]);for(let i=0;i<5;i++){P(co,h,(.24-i*.022)*l,-.13,.5+i*.15,[.035,.15,.035],[Math.PI,0,0]);if(i<4)P(co,h,(.2-i*.02)*l,-.14+.03*i,.56+i*.14,[.03,.12,.03]);}}
  for(let i=0;i<4;i++)P(co,n,0,.46-i*.02,.12-i*.22,[.05,.34,.13],[-.7,0,0]);return fundir(g);
}
function tono(i,n){return '#'+new THREE.Color().setHSL(i/n,.9,.6).getHexString();}
function efectoCombo(k,p,ajena,desde){
  const [a,b]=k.split('+'),e1=a,e2=b==='gasolina'?'fuego':b,c1=COLOR[e1],c2=COLOR[e2],ef=COMBO[k].e,objs=[],vistos=new Set(),h={t:0,objs,dur:1.2,paso(){}},o0=desde||cabeza();
  const poner=(geo,mat,q)=>{const o=new THREE.Mesh(geo,mat);if(q)o.position.copy(q);scene.add(o);objs.push(o);return o;};
  const crear=(geo,c,q)=>poner(geo,basico(c),q);
  if(!ajena){if(relojJuego-ultimoCombo<1)vistos.add(R);ultimoCombo=relojJuego;} // el rival no recibe dos combos seguidos
  const golpe=(q,r,d,hueco)=>golpeBase(q,r,d,vistos,ajena,hueco),en=(x,y,z)=>new V(p.x+x,p.y+y,p.z+z),lat=(f,r,y=0)=>en(Math.cos(f)*r,y,Math.sin(f)*r);
  const tirar=(fuerza,dt,radio)=>{
    for(const o of botsE())if(true){const d=p.clone().sub(o.obj.position).setY(0);if(d.length()<radio)o.obj.position.addScaledVector(d.normalize(),fuerza*dt);}
    if(ajena&&!ali){const d=p.clone().sub(cabeza()).setY(0);if(d.length()<radio)vel.addScaledVector(d.normalize(),fuerza*dt*2);}
  };
  const de=R,ali=ajena&&esAliado(R);h.de=R;const blancos=(r,q=p)=>{const l=objetivos(ajena);return l.filter(z=>z.distanceTo(q)<r).sort((x,y)=>x.distanceTo(q)-y.distanceTo(q));};
  const parar=(s,r)=>{if(!ajena)botsE().forEach(q=>{if(q.obj.position.distanceTo(p)<r)q.congelado=Math.max(q.congelado,s);});else if(!ali&&cabeza().distanceTo(p)<r)lentoT=Math.max(lentoT,s*.7);};
  const cada=(s,f)=>{let t=0;return dt=>{t-=dt;if(t<0){t=s;f();}};};
  const arco=(n=10,c='#ffffff')=>Array.from({length:n},()=>{const t=poner(tubo,matArco(c==='#ffffff'?'#8fd8ff':c),p);t.visible=false;t.frustumCulled=false;return t;});
  {const n=COMBO[k].n;if(!flotantes.some(f=>f.n===n)){flotar(en(0,2.6,0),n,c1,1.0,1.7);flotantes[flotantes.length-1].n=n;}}son('combo',p);marcar(e1,p,3);estallido(e1,en(0,.8,0),2.6);emitir(e1,en(0,.6,0),9,8);emitir(e2,en(0,.6,0),9,8);
  sello(e1,en(0,.16,0),ARRIBA,2.6,1.1,c1);luego(.12,()=>sello(e2,en(0,.5,0),ARRIBA,1.8,1,c2));
  const pinta=(el,q,r,f=1)=>{if(!ajena)pintarSup(q,el,r,f);};
  const F={
    // agua que hierve: columna que te lanza por los aires
    geiser(){if(e1==='fuego')pinta('agua',p,3.6);const m=poner(new THREE.CylinderGeometry(1.7,1,13,18,1,true),matColumna(e1==='viento'?c2:'#dff2ff'),en(0,6.5,0));h.dur=5;const g=cada(.3,()=>golpe(en(0,1.4,0),2.6,32,0));
      h.paso=(t,dt)=>{const f=Math.min(1,t*3,(5-t)*2);m.scale.set(f,Math.max(.01,f),f);m.position.y=p.y+6.5*f;emitir(e2==='dragon'?'dragon':'agua',en(0,.3,0),2,9,.8);
        const c=cabeza();if(Math.hypot(c.x-p.x,c.z-p.z)<1.8&&c.y<p.y+11&&f>.5){vel.y=Math.max(vel.y,13);manos.forEach(m=>m.ancla=null);}
        if(!ajena)for(const q of botsE())if(Math.hypot(q.obj.position.x-p.x,q.obj.position.z-p.z)<2.2)q.vel.y=9;g(dt);};},
    // se congela y luego estalla por el cambio brusco
    termico(){const cr=Array.from({length:9},(_,i)=>{const o=poner(new THREE.OctahedronGeometry(.42).scale(1,3,1),matCristal('#bff3ff'),lat(i*.7,.5+i*.28,1));o.rotation.set(Math.sin(i)*.5,0,Math.cos(i)*.5);return o;});let x=false;parar(1,5);h.dur=1.5;son('crono',p);
      h.paso=t=>{const f=Math.min(1,t*6);cr.forEach(o=>{o.scale.setScalar(Math.max(.01,x?0:f*(t>.7?1+Math.sin(t*90)*.06:1)));});if(t>1&&!x){x=true;explosion(en(0,1,0),c1,6);emitir('hielo',en(0,1,0),26,16);emitir('fuego',en(0,1,0),20,12);golpe(en(0,.8,0),6,45,4);}};},
    // tres bolas de plasma que rebotan unidas por arcos
    plasma(){const bs=[0,1,2].map(i=>({o:poner(new THREE.IcosahedronGeometry(.42,2),matEnergia(i%2?c1:c2),en(0,1.4,0)),v:new V(Math.cos(i*2.09)*8,5,Math.sin(i*2.09)*8)})),ar=[arco(),arco(),arco()];h.dur=4;const g=cada(.15,()=>bs.forEach(q=>golpe(q.o.position,1.8,35,0)));
      h.paso=(t,dt)=>{for(const q of bs){q.v.y-=9*dt;q.o.position.addScaledVector(q.v,dt);const n=chocar(q.o.position,.42);if(n){const d=q.v.dot(n);if(d<0)q.v.addScaledVector(n,-1.95*d);emitir(e2,q.o.position,4,5);son('nota',q.o.position);}const z=blancos(14,q.o.position)[0];if(z)q.v.addScaledVector(z.sub(q.o.position).normalize(),14*dt);q.v.clampLength(0,12);}
        bs.forEach((q,i)=>trazar(ar[i],q.o.position,bs[(i+1)%3].o.position,.9,.25));g(dt);};},
    // un volcán crece y escupe bombas de lava
    volcan(){pinta('lava',p,3.2);const m=poner(new THREE.CylinderGeometry(.55,2.4,2.6,9,1,true),liso3('#4a2c1c'),en(0,1.3,0)),l=poner(new THREE.CircleGeometry(.6,14),matEnergia('#ff6a1a'),en(0,2.5,0));l.rotation.x=-Math.PI/2;const bo=[];h.dur=5;const g=cada(.33,()=>{if(h.t>4)return;const z=blancos(11)[0],f=Math.random()*6.28,d=z?z.clone().sub(p).setY(0):lat(f,3+Math.random()*4).sub(p);bo.push({o:poner(new THREE.IcosahedronGeometry(.32,1),matEnergia('#ff7a1a'),en(0,2.7,0)),v:d.multiplyScalar(.75).setY(9)});son('toca_dragon',p,.8);});
      golpe(en(0,.8,0),3,35,2.5);h.paso=(t,dt)=>{const f=Math.min(1,t*2,(5-t)*2);m.scale.set(1,Math.max(.01,f),1);m.position.y=p.y+1.3*f;l.position.y=p.y+2.55*f;g(dt);if(Math.random()<.5)emitir('fuego',l.position,1,4,.4);
        for(let i=bo.length-1;i>=0;i--){const q=bo[i];q.v.y-=13*dt;q.o.position.addScaledVector(q.v,dt);emitir('fuego',q.o.position,1,1);if(q.o.position.y<p.y+.25||chocar(q.o.position.clone(),.2)&&q.v.y<0){onda(q.o.position,c1,2.6);marcar('fuego',q.o.position,1.6);emitir('tierra',q.o.position,6,5);golpe(q.o.position,2.6,35,0);pinta('lava',q.o.position,1.6,.9);q.o.visible=false;bo.splice(i,1);}}};},
    // reguero que explota en cadena siguiendo tu dirección
    mecha(){for(let i=0;i<9;i++){const d0=p.clone().sub(o0).setY(0).normalize();pinta('veneno',p.clone().addScaledVector(d0,(i-1)*1.7),1.6);}pinta('fuego',p,1.2);const d=p.clone().sub(o0).setY(0);if(d.length()<.5)d.set(0,0,-1);d.normalize();let n=0;h.dur=1.5;h.paso=t=>{while(n<6&&t>n*.17){const q=en(d.x*(n-1)*2.5,.8,d.z*(n-1)*2.5);n===5?explosion(q,'#ff6a1a',5):onda(q,n%2?c1:c2,3.4);emitir('veneno',q,8,7);emitir('fuego',q,10,8);marcar('fuego',q,1.7);son('explosion_chica',q);golpe(q,3.4,42,n%2?0:2.6);n++;}};},
    // un pequeño sol se eleva y late tres veces
    sol(){const s=poner(new THREE.IcosahedronGeometry(1,3),matEnergia('#ffb02a'),en(0,.5,0)),au=poner(new THREE.SphereGeometry(1.7,20,14),matAura('#ffe27a'),s.position);let n=0;h.dur=2.9;h.paso=(t,dt)=>{s.position.y=p.y+.5+Math.min(4,t*4);au.position.copy(s.position);const f=Math.min(1,t*2,(2.9-t)*3)*(1+Math.sin(t*20)*.03);s.scale.setScalar(Math.max(.01,f));au.scale.setScalar(Math.max(.01,f*1.15));s.rotation.y+=dt;destello.position.copy(s.position);destello.color.set('#ffc060');destello.intensity=Math.max(destello.intensity,2.4*f);
        if(n<3&&t>.7+n*.65){n++;onda(s.position,'#ffd23d',7);emitir('luz',s.position,16,12);son('nota',s.position,1,.8+n*.2);golpe(en(0,1,0),6.5,42,n===3?3:0);if(!ajena&&cabeza().distanceTo(p)<9)curar(12);}};},
    // el cielo se oscurece y una corona negra dispara rayos
    eclipse(){const s=poner(new THREE.SphereGeometry(1.5,24,18),basico('#000000'),en(0,9,0)),co=poner(new THREE.SphereGeometry(2.3,28,20),matAura(e2==='luz'||e1==='luz'?'#fff1c0':c1),s.position),ra=Array.from({length:6},()=>{const o=poner(new THREE.CylinderGeometry(.16,.3,1,8,1,true),matColumna(c1),p);o.visible=false;return o;});let n=0;h.dur=3.4;
      h.paso=(t,dt)=>{oscuro=Math.max(oscuro,Math.min(1,t*2,(3.4-t)*2));const f=Math.max(.01,Math.min(1,t*2,(3.4-t)*3));s.scale.setScalar(f);co.scale.setScalar(f*(1+Math.sin(t*7)*.05));emitir('vacio',s.position,1,6);
        while(n<6&&t>.8+n*.32){const z=blancos(10)[0],q=z?z.setY(p.y+.3):lat(n*2.4,1.5+n*.6,.3),o=ra[n];estirar(o,s.position,q);o.visible=true;o.userData.t=t;onda(q,c1,2.6);emitir(e1,q,10,8);marcar(e1,q,1.4);son('toca_'+e1,q);golpe(q.setY(q.y+.6),2.8,42,n%3?0:2.4);n++;}
        ra.forEach(o=>{if(o.visible&&t-o.userData.t>.28)o.visible=false;});};},
    // ave de fuego: da una vuelta quemando y vuelve a ti para curarte
    fenix(){const g=new THREE.Group(),cu=new THREE.Mesh(new THREE.ConeGeometry(.3,1.5,7),matEnergia('#ffb02a'));cu.rotation.x=Math.PI/2;g.add(cu);const al=[-1,1].map(l=>{const w=new THREE.Group(),m=new THREE.Mesh(new THREE.CircleGeometry(1.5,12,0,Math.PI),matSuelo('#ff6a1a'));m.rotation.x=-Math.PI/2;m.scale.set(1,.55,1);m.position.x=l*.9;w.add(m);g.add(w);return w;});scene.add(g);objs.push(g);const ini=en(0,1,0);g.position.copy(ini);
      const es=crearEstela('#ff8a1f',.45,()=>g.position);h.fin=()=>es.vivo=false;h.dur=4.6;const v=new V();const q=cada(.2,()=>golpe(g.position,2.6,42,0));let ya=false;
      h.paso=(t,dt)=>{const an=g.position.clone(),f=t*3.2;if(t<2.4)g.position.lerp(lat(f,5.5,2.2+Math.sin(t*3)),Math.min(1,dt*6));else{const c=ajena?de.g.position:cabeza();g.position.addScaledVector(v.copy(c).sub(g.position).normalize(),dt*13);if(!ya&&g.position.distanceTo(c)<1.3){ya=true;h.dur=t;if(!ajena)curar(40);emitir('fuego',c.clone().setY(c.y-.6),16,5);onda(c,'#ffb02a',2.4);}}
        v.copy(g.position).sub(an);if(v.lengthSq()>1e-6)g.lookAt(g.position.clone().add(v));al.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*13)*.7);emitir('fuego',g.position,2,2,.5);if(Math.random()<.06)fuegos.push({p:suelo(g.position),t:2});q(dt);};},
    // cabezas de dragón brotan del suelo y barren con su aliento
    aliento(){pinta(e1,p,5,.9);const n=e1==='veneno'?3:1,cb=Array.from({length:n},(_,i)=>{const g=cabezaDragon(n>1?'#5f8f1c':e1==='hielo'?'#8fc8e8':'#b5402a');g.scale.setScalar(n>1?.75:1.15);scene.add(g);objs.push(g);const cu=Array.from({length:6},(_,j)=>(()=>{const o=poner(geoEscama,fis(n>1?(j%2?'#5f8f1c':'#507c1a'):e1==='hielo'?(j%2?'#8fc8e8':'#5f98c0'):(j%2?'#b5402a':'#96321f'),.3,.45,.02,{vc:1,capa:16}),p);o.scale.setScalar(.5-j*.03);return o;})());return {g,cu,f:(i-(n-1)/2)*1.1};});h.dur=3.6;parar(.8,3);
      const g=cada(.14,()=>{if(h.t<.6||h.t>3.1)return;cb.forEach(q=>{for(let i=1;i<4;i++)golpe(q.g.position.clone().addScaledVector(q.d,i*2.1),1.9,40,0);});});
      h.paso=(t,dt)=>{const f=Math.min(1,t*2.4,(3.6-t)*2.4);cb.forEach((q,i)=>{const z=blancos(13)[i%2]||blancos(13)[0],b=lat(q.f+1.57,q.f*1.3,0),tx=b.clone().add(new V(Math.sin(t*2+i)*.4,3*f,Math.cos(t*2+i)*.4));q.g.position.copy(tx);const an=(z?Math.atan2(z.x-tx.x,z.z-tx.z):Math.atan2(p.x-o0.x,p.z-o0.z))+Math.sin(t*3.4+i*2)*.35;q.d=new V(Math.sin(an),-.42,Math.cos(an)).normalize();q.g.lookAt(tx.clone().add(q.d));q.cu.forEach((c,j)=>c.position.copy(b).lerp(tx,j/6).add(new V(Math.sin(t*3+j)*.12,0,0)));q.cu.forEach((c,j)=>c.lookAt(q.cu[j+1]?.position||tx));
        if(t>.6&&t<3.1){const bo=tx.clone().addScaledVector(q.d,1.15),ve=(k,r)=>q.d.clone().multiplyScalar(k+Math.random()*3).add(alAzar(r));if(e1==='hielo'||e1==='veneno'){fx({tp:8,p:bo,c:e1==='hielo'?'#dff3ff':'#7fb420',s:.26,s1:1.35,vida:.62,vel:ve(10,1.1),a:.55,add:.06});if(Math.random()<.7)fx({tp:e1==='hielo'?2:11,p:bo,c:e1==='hielo'?'#ffffff':'#b4ea48',s:.13,vida:.55,vel:ve(12,2.4),g:e1==='hielo'?0:7});}else{fx({tp:7,p:bo,c:'#ff7a1f',s:.26,s1:1.25,vida:.5,vel:ve(11,1),add:.15});if(Math.random()<.5)fx({tp:11,p:bo,c:'#ffb04a',s:.15,vida:.5,vel:ve(12,2.6),g:3});}}});g(dt);};},
    // el suelo se vuelve blando y te traga
    hundir(){pinta(e2==='veneno'||e1==='veneno'?'veneno':'agua',p,4.8,.8);const m=poner(new THREE.CircleGeometry(4.6,36),matSuelo(e2==='veneno'||e1==='veneno'?'#a6e22e':'#d8a860'),en(0,.12,0));m.rotation.x=-Math.PI/2;const ma=Array.from({length:7},(_,i)=>{const o=poner(new THREE.ConeGeometry(.17,1.7,6),liso3(e2==='veneno'||e1==='veneno'?'#6f9a2a':'#9a7040'),lat(i*.9,1.2+i%3,0));return o;});h.dur=5;const g=cada(.4,()=>{golpe(en(0,.8,0),4.6,32,0);parar(.5,4.6);});
      h.paso=(t,dt)=>{m.rotation.z-=dt*.8;const f=Math.min(1,t*2,(5-t)*2);m.scale.setScalar(Math.max(.01,f));ma.forEach((o,i)=>{o.position.y=p.y-.6+f*(.9+Math.sin(t*4+i*2)*.5);o.rotation.z=Math.sin(t*3+i)*.5;});tirar(2.4,dt,5);emitir(e2,lat(Math.random()*6.28,Math.random()*4,.2),1,2);g(dt);};},
    // árbol de luz con frutos: quien los toca se cura
    arbol(){const lu=e2==='luz'?'#ffe27a':e2==='mistico'?'#c98bff':'#8be36b',tr=poner(new THREE.CylinderGeometry(.14,.34,3,7),liso3('#7a4e2b'),en(0,1.5,0)),co=[0,1,2,3,4].map(i=>poner(new THREE.IcosahedronGeometry(1-i*.08,1),matZona(lu),lat(i*1.4,i?.75:0,3.3+(i%2)*.6))),fr=[0,1,2,3].map(i=>poner(new THREE.IcosahedronGeometry(.2,2),matEnergia(lu),lat(i*1.57,2.1,1.1)));h.dur=11;golpe(en(0,.8,0),3,28,0);
      h.paso=(t,dt)=>{const f=Math.max(.01,Math.min(1,t*1.4,(11-t)*2));tr.scale.setScalar(f);tr.position.y=p.y+1.5*f;co.forEach(o=>o.scale.setScalar(f));fr.forEach((o,i)=>{if(!o.visible)return;o.position.y=p.y+1.1+Math.sin(t*2+i)*.15;o.scale.setScalar(f);if(t>.8&&[cabeza(),...manos.map(posMano)].some(c=>c.distanceTo(o.position)<.75)){o.visible=false;curar(25);emitir(e2,o.position,14,4);}});if(Math.random()<.35)emitir(e2==='agua'?'planta':e2,en((Math.random()-.5)*3,3.6,(Math.random()-.5)*3),1,1);};},
    // puente sólido de arcoíris desde tus pies hasta el agua
    arcoiris(){const ini=suelo(o0),l=[],n=16,le=ini.distanceTo(p);if(le>4)ini.lerp(p,1.6/le);h.dur=14;let i=0;if(!ajena)curar(20);
      h.paso=t=>{while(i<n&&t>i*.05){const f=(i+.5)/n,q=ini.clone().lerp(p,f);q.y+=Math.sin(f*Math.PI)*Math.min(4,1+ini.distanceTo(p)*.09)+.1;const c=tono(i,n),x=caja(q.x,q.y,q.z,1.7,.16,1.7,c,false,true,true);x.luz=true;l.push(x);emitir('luz',q,2,2);son('nota',q,1,1+i*.08);i++;}};
      h.fin=()=>l.forEach(x=>{if(cajas.includes(x))quitarCaja(x);});},
    // tres mareas circulares que barren hacia afuera
    oleada(){pinta('agua',p,7);const an=[0,1,2].map(i=>{const o=poner(new THREE.CylinderGeometry(1,1.12,1.3,40,1,true),matColumna(i%2?c2:c1),en(0,.6,0));o.visible=false;return o;});h.dur=2.6;const g=cada(.1,()=>{an.forEach((o,i)=>{if(!o.visible)return;for(const z of blancos(12))if(Math.abs(Math.hypot(z.x-p.x,z.z-p.z)-o.scale.x)<1.4)golpe(z,1,40,0);});});
      h.paso=(t,dt)=>{an.forEach((o,i)=>{const r=(t-i*.55)*6.5;o.visible=r>0&&r<10;if(o.visible){o.scale.set(r,1,r);for(let k=0;k<2;k++)emitir(k?e2:e1,lat(Math.random()*6.28,r,1),1,2);}});if(!ajena)for(const b of botsE())if(b.obj.position.distanceTo(p)<9)b.obj.position.addScaledVector(b.obj.position.clone().sub(p).setY(0).normalize(),dt*4);g(dt);};},
    // serpiente que salta de presa en presa
    leviatan(){const g=cabezaDragon(e1==='agua'?'#2f6fb8':e1==='rayo'?'#4a6fd0':'#2f8a4a');scene.add(g);objs.push(g);const cu=Array.from({length:14},(_,i)=>(()=>{const o=poner(geoEscama,fis(i%2?c1:c2,.35,.35,.08,{vc:1,capa:16}),en(0,-3,0));o.scale.setScalar(.72-i*.035);return o;})()),hi=[];let de=en(0,-1,0),a=null,n=0,t0=0;h.dur=4.4;const es=crearEstela(c1,.6,()=>g.position);h.fin=()=>es.vivo=false;
      const sig=()=>{const l=blancos(16);a=(l[n%Math.max(1,l.length)]||lat(n*2.2,5)).clone();a.y=p.y;};sig();
      h.paso=(t,dt)=>{const f=(t-t0)/1.05,an=g.position.clone();g.position.copy(de).lerp(a,Math.min(1,f));g.position.y=p.y-1+Math.sin(Math.min(1,f)*Math.PI)*6;const v=g.position.clone().sub(an);if(v.lengthSq()>1e-7)g.lookAt(g.position.clone().add(v));hi.unshift(g.position.clone());if(hi.length>200)hi.pop();serpentea(hi,cu,.1,1.36);emitir(e1,g.position,1,3);
        if(f>=1&&n<4){onda(a,c1,4);emitir(e1,a.clone().setY(a.y+.4),22,11);marcar(e1,a,2.2);son('toca_'+e1,a);golpe(a.clone().setY(a.y+.8),3.2,42,2);de=a.clone().setY(p.y-1);n++;t0=t;sig();}};},
    // torres que encierran con una cerca eléctrica
    tesla(){pinta('agua',p,5);const po=[0,1,2,3].map(i=>{const q=lat(i*1.571+.78,4.2,0),m=poner(new THREE.CylinderGeometry(.12,.34,3,6),liso3(e2==='planta'?'#4a3420':'#4a5468'),q.clone().setY(p.y+1.5)),b=poner(new THREE.IcosahedronGeometry(.36,2),matEnergia(c1==='#8fe8ff'?c2:'#7fd4ff'),q.clone().setY(p.y+3.2));return {m,b};}),ar=[arco(),arco(),arco(),arco(),arco()];h.dur=5;const g=cada(.28,()=>{const l=blancos(5.2);if(l[0]){golpe(l[0],1.6,40,0);trazar(ar[4],po[Math.floor(Math.random()*4)].b.position,l[0],1.4,.4);emitir('rayo',l[0],3,5);son('toca_rayo',l[0],.7);}pinta('rayo',p,4.5);parar(.35,5.2);});
      h.paso=(t,dt)=>{const f=Math.min(1,t*4,(5-t)*4);po.forEach(q=>{q.m.scale.y=Math.max(.01,f);q.m.position.y=p.y+1.5*f;q.b.position.y=p.y+3.2*f;});ar[4].forEach(o=>o.visible=false);po.forEach((q,i)=>trazar(ar[i],q.b.position,po[(i+1)%4].b.position,1,.28));g(dt);};},
    // bolas de nieve que crecen al rodar
    avalancha(){const bs=Array.from({length:7},(_,i)=>({o:poner(new THREE.IcosahedronGeometry(.5,1),liso3(i%3?'#e8f4ff':'#9a8a78'),lat(i*.9,.8,.6)),d:lat(i*.9,1).sub(p).setY(0)}));h.dur=3;golpe(en(0,.8,0),3,38,2.4);const g=cada(.12,()=>bs.forEach(q=>golpe(q.o.position,1.2+q.o.scale.x*.5,42,0)));
      h.paso=(t,dt)=>{bs.forEach(q=>{const z=blancos(12,q.o.position)[0];if(z)q.d.lerp(z.sub(q.o.position).setY(0).normalize(),dt*1.6).normalize();q.o.position.addScaledVector(q.d,dt*7);const s=.7+t*.75;q.o.scale.setScalar(t>2.7?Math.max(.01,s*(3-t)*3.3):s);q.o.position.y=p.y+.5*s;chocar(q.o.position,.4);q.o.rotation.x+=q.d.z*dt*9;q.o.rotation.z-=q.d.x*dt*9;if(Math.random()<.4)emitir('hielo',q.o.position,1,3);});g(dt);};},
    // un cristal crece y revienta en esquirlas
    esquirlas(){const m=poner(new THREE.OctahedronGeometry(.9),matCristal(c1),en(0,1.5,0)),es=[];let x=false;h.dur=2.1;parar(.7,4);h.paso=(t,dt)=>{if(!x){m.scale.set(Math.min(1,t)*1.1+.05,Math.min(1,t)*2+.05,Math.min(1,t)*1.1+.05);m.rotation.y+=dt*(2+t*14);emitir(e2,m.position,1,3,1);}
        if(t>1&&!x){x=true;m.visible=false;explosion(en(0,1.5,0),c1,4);emitir(e2,m.position,24,12);golpe(en(0,1,0),3.5,45,2.4);for(let i=0;i<14;i++){const d=new V(Math.cos(i*.449),.12+(i%3)*.12,Math.sin(i*.449)).normalize(),o=poner(new THREE.ConeGeometry(.13,1.1,5),matCristal(i%2?c1:c2),m.position);o.quaternion.setFromUnitVectors(ARRIBA,d);es.push({o,d});}}
        for(const q of es){q.o.position.addScaledVector(q.d,dt*17);golpe(q.o.position,1.2,42,0);}};},
    // cristal que descompone la luz en haces giratorios
    prisma(){const m=poner(new THREE.OctahedronGeometry(.7),matCristal('#ffffff'),en(0,1.7,0)),ha=[0,1,2,3,4,5].map(i=>{const o=poner(new THREE.CylinderGeometry(.05,.05,1,6),basico(tono(i,6)),p);return o;});h.dur=4.5;const pt=ha.map(()=>new V()),g=cada(.12,()=>pt.forEach(q=>{for(const f of [.35,.7,1])golpe(m.position.clone().lerp(q,f).setY(p.y+1),1.4,40,0);}));
      h.paso=(t,dt)=>{const f=Math.max(.02,Math.min(1,t*2,(4.5-t)*3));m.scale.set(f,f*1.8,f);m.rotation.y+=dt*2;ha.forEach((o,i)=>{const a=t*1.25+i*1.047;pt[i].copy(lat(a,8*f,.35));estirar(o,m.position,pt[i]);o.scale.x=o.scale.z=1+Math.sin(t*20+i)*.3;if(Math.random()<.25)emitir('luz',pt[i],1,2);});g(dt);};},
    // sin gravedad unos segundos… y de golpe todo cae
    gravedad(){const s=poner(new THREE.SphereGeometry(8,32,20),matAura(c2),en(0,1,0)),ro=Array.from({length:12},(_,i)=>poner(geoPiedra(1,i).scale(.22+(i%4)*.12,.22+(i%4)*.12,.22+(i%4)*.12),liso3(e1==='hielo'?'#9fc8e0':'#6a5a4a'),lat(i*2.4,1+i*.5,0)));let x=false;h.dur=4;h.paso=(t,dt)=>{s.scale.setScalar(Math.min(1,t*3)*(x?Math.max(.01,1-(t-3.2)*4):1));
        if(!x){if(cabeza().distanceTo(p)<11)gravT=.2;if(!ajena)for(const b of botsE())if(b.obj.position.distanceTo(p)<8){b.vel.y=1.6;b.congelado=.3;}ro.forEach((o,i)=>{o.position.y=p.y+Math.min(3.5,t*1.7)+Math.sin(t*2+i)*.3;o.rotation.x+=dt;o.rotation.z+=dt*.7;});emitir('vacio',en((Math.random()-.5)*8,1.5,(Math.random()-.5)*8),1,2);}
        else ro.forEach(o=>{o.position.y=Math.max(p.y+.15,o.position.y-dt*26);});
        if(t>3.2&&!x){x=true;if(!ajena)for(const b of botsE())if(b.obj.position.distanceTo(p)<9)b.vel.y=-20;onda(en(0,.4,0),c2,8);emitir('tierra',en(0,.4,0),26,13);marcar('tierra',p,5);son('derrumbe',p);golpe(en(0,1.6,0),8.5,45,3);manos.forEach(m=>pulso(m,.8,160));}};},
    // un pilar de luz cae del cielo tras avisar
    juicio(){const m=poner(new THREE.CircleGeometry(4,40),matSuelo('#ffe27a'),en(0,.13,0));m.rotation.x=-Math.PI/2;const co=poner(new THREE.CylinderGeometry(3,3,46,26,1,true),matColumna('#fff1b0'),en(0,23,0)),nu=poner(new THREE.CylinderGeometry(1.1,1.1,46,18,1,true),matColumna(e2==='dragon'?'#3df0c0':'#ffffff'),en(0,23,0));co.visible=nu.visible=false;let x=false;h.dur=2.7;h.paso=(t,dt)=>{m.rotation.z+=dt*(1+t*3);m.scale.setScalar(Math.max(.01,Math.min(1,t*2)));if(t<1)emitir('luz',lat(Math.random()*6.28,3.6,.1),1,1);
        if(t>1&&!x){x=true;co.visible=nu.visible=true;onda(en(0,1,0),'#ffe27a',7);emitir('luz',en(0,1,0),30,14);emitir(e1,en(0,1,0),14,10);marcar('luz',p,4);son('explosion',p);golpe(en(0,1,0),4.6,50,4);destello.position.copy(en(0,4,0));destello.color.set('#ffe9b0');destello.intensity=6;manos.forEach(q=>pulso(q,.8,200));}if(x){const f=Math.max(.01,Math.min(1,(2.7-t)*1.3));co.scale.set(f,1,f);nu.scale.set(f,1,f);}};},
    // puño de piedra rúnica que aplasta tres veces
    golem(){const g=new THREE.Group(),r=liso3('#6a5f58');for(const [x,y,z,w,al,d] of [[0,0,0,1.5,1.1,1.3],[-.55,-.65,.1,.34,.6,.9],[-.18,-.7,.1,.34,.7,.9],[.2,-.7,.1,.34,.7,.9],[.57,-.62,.1,.34,.55,.9],[.95,-.2,.2,.36,.75,.6],[0,1.3,0,1,1.7,1]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,al,d),r);m.position.set(x,y,z);g.add(m);}for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.72-i*.06,.045,5,6),basico('#ff5ad0'));m.rotation.x=Math.PI/2;m.position.y=.8+i*.45;g.add(m);}scene.add(g);objs.push(g);g.position.copy(en(0,-2,0));let n=0,a=p.clone(),t0=0,ya=true;h.dur=4;
      h.paso=(t,dt)=>{const f=(t-t0)/1.2;if(ya){ya=false;const z=blancos(11)[0];a=z?z.setY(p.y):lat(n*2.1,n?2.5:0);}
        const y=f<.65?p.y+Math.min(5,f*11):p.y+Math.max(.9,5-(f-.65)*34);g.position.lerp(new V(a.x,y,a.z),f<.65?Math.min(1,dt*7):1);g.position.y=y;emitir('mistico',g.position,1,2,.8);
        if(f>=.78&&!g.userData[n]){g.userData[n]=1;onda(a,'#ff5ad0',4.2);emitir('tierra',a.clone().setY(a.y+.3),24,11);marcar('tierra',a,2.8);son('derrumbe',a);golpe(a.clone().setY(a.y+.8),3.4,45,2.4);manos.forEach(m=>pulso(m,.6,120));}
        if(f>=1.05&&n<2){n++;t0=t;ya=true;}};},
    // nube de hojas o avispas que persigue
    enjambre(){const pl=e2==='planta',it=Array.from({length:18},(_,i)=>({p:lat(i*.35,1,1.2),v:new V().randomDirection().multiplyScalar(5),o:poner(pl?new THREE.PlaneGeometry(.34,.18):new THREE.OctahedronGeometry(.12),pl?new THREE.MeshBasicMaterial({color:i%3?'#6fdc5a':'#ffb3d9',side:THREE.DoubleSide}):basico(i%2?'#d8ff3a':'#2a2a08'),p)}));h.dur=5;h.fin=()=>it.forEach(q=>pl&&q.o.material.dispose());const g=cada(.15,()=>it.forEach((q,i)=>{if(i%3===0)golpe(q.p,1.3,35,0);}));
      h.paso=(t,dt)=>{const l=blancos(16);it.forEach((q,i)=>{const z=l.length?l[i%l.length]:lat(t*1.5+i*.35,3,1.8);q.v.addScaledVector(z.clone().sub(q.p).normalize(),30*dt).add(new V(Math.sin(t*9+i*3),Math.cos(t*7+i),Math.cos(t*8+i*2)).multiplyScalar(14*dt)).clampLength(0,9);q.p.addScaledVector(q.v,dt);if(q.p.y<p.y+.4)q.p.y=p.y+.4;q.o.position.copy(q.p);q.o.rotation.set(t*8+i,t*6,i);if(t>4.6)q.o.scale.setScalar(Math.max(.01,(5-t)*2.5));if(Math.random()<.06)emitir(e2,q.p,1,1);});g(dt);};},
    // dos portales unidos: entra por uno y sal por el otro
    portal(){const d=o0.clone().sub(p).setY(0),l=d.length()||1;d.divideScalar(l);const A=en(d.x*.2,1.5,d.z*.2),ce=suelo(o0.clone().addScaledVector(d,-Math.min(2.5,l*.3))),B=ce.setY(ce.y+1.5),an=Math.atan2(d.x,d.z),po=[[A,c1],[B,'#ff9a3c']].map(([q,c])=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CircleGeometry(1.15,36),matSuelo(c)),r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.05,6,44),basico(c));g.add(m,r);g.position.copy(q);g.rotation.y=an;scene.add(g);objs.push(g);return g;});h.dur=13;let en2=1.2;golpe(A,3.5,40,0);
      h.paso=(t,dt)=>{const f=Math.max(.01,Math.min(1,t*2.5,(13-t)*2.5));po.forEach((g,i)=>{g.scale.setScalar(f);g.children[0].rotation.z+=dt*(i?-2:2);if(Math.random()<.2)emitir('vacio',g.position,1,3);});en2-=dt;const c=cabeza();if(en2<0&&f>.9)for(const [x,y] of [[A,B],[B,A]])if(c.distanceTo(x)<.95){en2=1.3;const s=new V(Math.sin(an),0,Math.cos(an)).multiplyScalar(y===A?-1:1);rig.position.add(y.clone().addScaledVector(s,1.1).sub(c));vel.copy(s).multiplyScalar(Math.max(5,vel.length()));manos.forEach(m=>{m.ancla=m.red=m.rel=m.relRed=null;pulso(m,.8,140);m.previa.copy(posMano(m));});onda(y,'#a43cff',2.6);son('portal',p);0;break;}};},
    // flor carnívora: atrae, se abre y muerde
    flor(){const ta=poner(new THREE.CylinderGeometry(.16,.3,1.6,7),liso3('#2f7d3a'),en(0,.8,0)),bo=poner(new THREE.IcosahedronGeometry(.55,1),matEnergia('#a6e22e'),en(0,1.7,0)),pe=Array.from({length:7},(_,i)=>{const w=new THREE.Group(),m=new THREE.Mesh(new THREE.ConeGeometry(.55,2.3,5),liso3(i%2?'#d8327a':'#ff6aa8'));m.scale.z=.3;m.position.y=1.15;w.add(m);w.position.copy(en(0,1.6,0));w.rotation.order='YXZ';w.rotation.y=i*.8976;scene.add(w);objs.push(w);return w;});let x=0;h.dur=3.6;
      h.paso=(t,dt)=>{const ab=t<1.1?Math.min(1.35,t*1.6):t<1.3?1.35-(t-1.1)*6.5:t<2?.05:Math.min(1.35,(t-2)*3),c2=t<2.5?ab:1.35-(t-2.5)*6;const f=Math.max(.01,Math.min(1,t*3,(3.6-t)*4));pe.forEach(w=>{w.rotation.x=Math.max(.05,c2);w.scale.setScalar(f);});ta.scale.y=f;bo.scale.setScalar(f*(1+Math.sin(t*12)*.08));if(t<1.1||(t>2&&t<2.5)){tirar(7,dt,8);emitir('veneno',lat(Math.random()*6.28,4,1),1,1);}
        if((t>1.27&&x===0)||(t>2.68&&x===1)){x++;golpe(en(0,.9,0),3.6,45,0);parar(1,3.6);onda(en(0,1.6,0),'#ff6aa8',3.4);emitir('planta',en(0,1.8,0),18,8);emitir('veneno',en(0,1.8,0),12,6);son('mordida',p);}};},
    // una calavera te sigue y estalla
    maldicion(){const g=new THREE.Group(),m=liso3('#efe6ff'),cr=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),m),ma=new THREE.Mesh(new THREE.BoxGeometry(.5,.28,.45),m);ma.position.set(0,-.5,.1);g.add(cr,ma);for(const l of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),basico('#a6e22e'));e.position.set(l*.18,.02,.42);g.add(e);}scene.add(g);objs.push(g);const an=poner(new THREE.TorusGeometry(1,.04,5,32),basico('#ff5ad0'),p);an.rotation.x=Math.PI/2;let x=false;h.dur=2.9;g.position.copy(en(0,2,0));
      h.paso=(t,dt)=>{if(x)return;const z=blancos(30)[0]||en(0,.5,0);g.position.lerp(z.clone().setY(z.y+1.5),Math.min(1,dt*4));g.lookAt(cabeza());const s=1-t/2.5;an.position.copy(z).setY(z.y-.4);an.scale.setScalar(Math.max(.05,s*3));g.scale.setScalar(1+Math.sin(t*(8+t*9))*.12);emitir('veneno',g.position,1,2);
        if(t>2.5){x=true;g.visible=an.visible=false;explosion(z,'#c98bff',5);emitir('mistico',z,22,10);emitir('veneno',z,18,9);golpe(z,3.8,50,2.4);}};},
    // se dibuja una constelación y cada estrella cae
    constelacion(){const es=[0,1,2,3,4,5,6].map(i=>lat(i*2.51,1.2+i*.75,8+Math.sin(i*2)*1)),pu=es.map(q=>poner(new THREE.OctahedronGeometry(.28),basico('#ffffff'),q)),li=es.slice(1).map((q,i)=>{const o=poner(tubo,basico(c2),p);estirar(o,es[i],q);o.scale.x=o.scale.z=.6;o.visible=false;return o;}),ra=[];let n=0;pu.forEach(o=>o.visible=false);h.dur=3.4;
      h.paso=(t,dt)=>{pu.forEach((o,i)=>{if(t>i*.14)o.visible=!o.userData.x;o.rotation.y+=dt*3;});li.forEach((o,i)=>o.visible=t>.14+i*.14&&t<1.3+i*.24);while(n<7&&t>1.3+n*.24){const z=blancos(9)[0],q=z&&n%2===0?z.setY(p.y):es[n].clone().setY(p.y),o=poner(new THREE.CylinderGeometry(.12,.4,1,8,1,true),matColumna(c1),p);estirar(o,es[n],q);o.userData.t=t;ra.push(o);pu[n].userData.x=1;onda(q,c1,2.8);emitir('luz',q.clone().setY(q.y+.3),12,8);marcar(e1==='luz'?'luz':'mistico',q,1.4);son('toca_'+(e1==='luz'?'luz':'mistico'),q);golpe(q.setY(q.y+.8),2.9,42,0);n++;}
        ra.forEach(o=>{if(t-o.userData.t>.3)o.visible=false;});};},
    cadena(){pinta('agua',p,5);pinta('rayo',p,4.6);const ar=[0,1,2,3,4].map(()=>arco(10,'#dff4ff'));let n=0;h.dur=1.5;h.paso=t=>{if(n>=4||t<n*.35)return;n++;const o=en(0,1.2,0),l=blancos(13);zonas.filter(z=>z.el==='agua'&&z.p.distanceTo(p)<16).forEach(z=>l.push(z.p.clone().setY(z.p.y+.3)));const m=l.slice(0,5);while(m.length<5)m.push(en((Math.random()-.5)*12,Math.random()*3,(Math.random()-.5)*12));m.forEach((q,i)=>{trazar(ar[i],o,q,2,.6);onda(q,c1,1.4);emitir('rayo',q,5,6);golpe(q,2,38,0);});parar(1.2,13);destello.position.copy(o);destello.color.set('#9fdcff');destello.intensity=5;son('toca_luz',p);};},
    remolino(){ // el tornado camina, chupa lo que hay en el suelo y lo reparte
      const fr=k==='hielo+viento',b1=e1==='viento'?e2:e1,to=crearTornado(p,COLOR[b1],b1==='fuego'?'#ffd86a':b1==='rayo'?'#ffffff':'#e8f8ff',10,3.9),q=p.clone(),v=new V(),ar=b1==='rayo'?arco(10,'#bfe4ff'):null;to.el=b1;let tr=0,pi=0;h.dur=7;h.fin=()=>to.quitar();const g=cada(.3,()=>golpe(q.clone().setY(q.y+1),4.3,40,0));golpe(en(0,2,0),0,0,3);pinta(b1,p,4);
      h.paso=(t,dt)=>{const z=blancos(24,q)[0],d=(z?z.clone():lat(t*.9,7)).sub(q).setY(0);if(d.length()>.6)v.lerp(d.normalize().multiplyScalar(5.2),dt*1.6);q.addScaledVector(v,dt);to.g.position.copy(q);to.paso(t,dt,Math.min(1,t*2,(7-t)*2));luz(q.clone().setY(q.y+2.5),COLOR[to.el],5,15);if(Math.random()<.7)emitir(to.el,q.clone().add(new V((Math.random()-.5)*3,Math.random()*5,(Math.random()-.5)*3)),2,6,.8);
        pi-=dt;if(pi<0){pi=.28;pinta(to.el,q,2.3,.95);}
        if(ar){tr-=dt;if(tr<0){tr=.12;trazar(ar,q.clone().setY(q.y+9),q.clone().add(new V((Math.random()-.5)*7,0,(Math.random()-.5)*7)),1.1,.7);}}
        for(const o of botsE())if(!ajena){const w=q.clone().sub(o.obj.position).setY(0),l=w.length();if(l<9)o.obj.position.addScaledVector(w.normalize(),5*dt);if(l<3)o.vel.y=6;}const c=cabeza(),l=Math.hypot(c.x-q.x,c.z-q.z);if(l<3&&c.y<q.y+10)vel.y=Math.max(vel.y,8);else if(ajena&&!ali&&l<9)vel.addScaledVector(q.clone().sub(c).setY(0).normalize(),10*dt);g(dt);};},
    ventisca(){ // tormenta de nieve: cubre la calle de hielo, frena y levanta agujas
      pinta('hielo',p,8);h.dur=8;let ti=0;son('viento_largo',p);const g=cada(.7,()=>{golpe(en(0,1,0),8.5,7,0);vistos.clear();parar(.35,8.5);}),ag=cada(1.1,()=>{const z=blancos(9)[0],q=z?z.setY(p.y):lat(Math.random()*6.28,Math.random()*7);for(let i=0;i<3;i++){const o=new THREE.Mesh(geoPua,matCristal('#bff3ff'));o.scale.set(.32,1.2,.32);o.rotation.set((Math.random()-.5)*.6,0,(Math.random()-.5)*.6);o.position.set(q.x+(i-1)*.6,q.y-1.5,q.z);scene.add(o);picos.push({obj:o,t:-i*.05,y:q.y-2.2});}emitir('hielo',q.clone().setY(q.y+.5),6,5);golpe(q.clone().setY(q.y+.8),1.6,18,0);});
      h.paso=(t,dt)=>{for(let i=0;i<3;i++){const a=t*2.4+Math.random()*6.28,d=Math.random()*8.5,q=lat(a,d,.4+Math.random()*4.5);fx({tp:i?2:8,p:q,c:'#f4fbff',s:i?.13:.9,s1:i?undefined:2.6,vida:i?.9:1.3,vel:new V(-Math.sin(a)*8,-.6,Math.cos(a)*8),a:i?1:.42,add:i?1:.05});}if(ajena&&cabeza().distanceTo(p)<8.5)resbala=.2;g(dt);ag(dt);};},
    explota(){explosion(en(0,.6,0),c1,7);onda(p,c2,4.5);golpe(en(0,.8,0),6,45,4);const ll=Array.from({length:4},(_,i)=>({o:poner(new THREE.CylinderGeometry(.33,.33,.2,10),liso3('#1c1e24'),en(0,1,0)),v:new V(Math.cos(i*1.57)*5,8+i,Math.sin(i*1.57)*5)}));h.dur=2;h.paso=(t,dt)=>ll.forEach(q=>{q.v.y-=15*dt;q.o.position.addScaledVector(q.v,dt);q.o.rotation.x+=dt*9;if(q.o.position.y<p.y+.2&&q.v.y<0)q.v.y*=-.5;if(Math.random()<.4)emitir('fuego',q.o.position,1,1);});},
    pilares(){pinta('planta',p,5);for(let i=0;i<14;i++){const r=i<5?1.6:4.2,g=i<5?i*1.257:i*.698,o=new THREE.Mesh(new THREE.ConeGeometry(.55,3.6,6),liso3(i%2?c1:c2));o.position.copy(lat(g,r,-2));o.rotation.set(Math.sin(g)*.35,0,-Math.cos(g)*.35);scene.add(o);picos.push({obj:o,t:-i*.03,y:p.y-1.9});}emitir(e2,en(0,.5,0),18,10);emitir('tierra',en(0,.3,0),14,8);golpe(en(0,.8,0),5.5,45,3);if(!ajena)for(const o of botsE())if(o.obj.position.distanceTo(p)<5.5)o.vel.y=7;},
    propaga(){pinta('planta',p,8,.9);pinta('fuego',p,2);let n=0;h.dur=1.6;onda(p,c1,4);golpe(en(0,.8,0),4.5,32,0);h.paso=t=>{while(n<4&&t>.25+n*.25){const q=suelo(lat(n*1.571+.6,5,1.5));emitir(e1,q,16,7);emitir(e2,q,10,6);onda(q,c2,2.4);marcar(e1,q,2);golpe(q.clone().setY(q.y+.8),3,32,0);if(!ajena)crearZona(COMBO[k].z,q,2.4);n++;}};},
    congela(){pinta('hielo',p,7.5);for(let i=0;i<6;i++)luego(i*.09,()=>{const q=suelo(lat(i*1.047+.4,2.6+(i%2)*1.5,.5)),al=1+i*.55,o=new THREE.Group();for(let j=0;j<3;j++){const c=new THREE.Mesh(geoPua,matCristal(j?'#bff3ff':'#8fd8ff'));const kc=j===1?1:.62+.1*j;c.scale.set(.46,al*.70*kc,.46);c.position.set((j-1)*.36,al*.42*kc,(j%2)*.16);c.rotation.set((j%2)*.06,j*1.1,(1-j)*.24);o.add(c);}o.position.copy(q);if(cabeza().distanceTo(q)>2)estructura(o,q,1.25,al,18,{el:'hielo'});});const cr=Array.from({length:16},(_,i)=>{const o=poner(geoPua,matCristal(i%3?'#bff3ff':c1),lat(i*.79,1.4+(i%4),.6));o.rotation.set(Math.sin(i)*.4,i,Math.cos(i)*.4);return o;});h.dur=3;h.paso=t=>cr.forEach((o,i)=>o.scale.set(.50,1.35+(i%3)*.25,.50).multiplyScalar(Math.max(.01,Math.min(1,t*6-i*.12,(3-t)*3))));onda(p,c2,6);emitir('hielo',en(0,1,0),26,9);if(e2==='planta')emitir('planta',en(0,1,0),14,6);golpe(en(0,.8,0),6,32,0);parar(3,6.5);},
    cura(){const co=[0,1,2,3,4].map(i=>{const o=poner(new THREE.CylinderGeometry(3.4+i*.5,3.2+i*.5,3.6,26,1,true,i*1.2,1.5),matColumna(i%2?c1:c2,1),en(0,2.2,0));return o;});h.dur=2.6;let ya=false;h.paso=(t,dt)=>{co.forEach((o,i)=>{o.rotation.y+=dt*(i%2?.8:-.8);const f=Math.max(.01,Math.min(1,t*2,(2.6-t)*2));o.scale.set(f,f,f);});emitir('luz',lat(Math.random()*6.28,Math.random()*4,.2),2,1.5);if(!ya){ya=true;if(!ajena&&cabeza().distanceTo(p)<16)curar(60);}};},
    implosion(){const nu=poner(new THREE.SphereGeometry(.9,20,14),basico('#000000'),en(0,1.6,0)),an=[0].map(()=>{const o=discoNegro(c1,c2,1);o.position.copy(nu.position);o.rotation.x=1.3;scene.add(o);objs.push(o);return o;});nu.add(haloNegro(c1,c2,.9));let x=false;h.dur=1.7;h.paso=(t,dt)=>{an.forEach(o=>{o.rotation.z+=dt*6;o.scale.setScalar(3.1*Math.max(.1,1.6-t*.8));});nu.scale.setScalar(1+t*.4);emitir('vacio',nu.position,2,8);emitir(e1==='vacio'?e2:e1,nu.position.clone().add(new V().randomDirection().multiplyScalar(2.5)),1,1);tirar(9,dt,11);if(t>1.4&&!x){x=true;[nu,...an].forEach(o=>o.visible=false);explosion(nu.position,c1,7);emitir(e1==='vacio'?e2:e1,nu.position,24,14);golpe(nu.position,6,45,4.5);}};},
    lluvia(){const hi=e1==='hielo',ar=Array.from({length:10},(_,i)=>{const f=lat(i*2.4,i*.55),o=poner(hi?new THREE.OctahedronGeometry(.22).scale(1,4.4,1):geoEspectro,hi?matCristal('#bff3ff'):matEspectro(i%2?c1:c2),f.clone().setY(f.y+15));o.rotation.x=Math.PI;return {o,f,s:i*.13,ya:false};});h.dur=2.3;h.paso=t=>{for(const q of ar){if(q.ya||t<q.s)continue;const y=15-(t-q.s)*34;q.o.position.y=q.f.y+Math.max(.5,y);if(y<=.5){q.ya=true;q.o.visible=false;onda(q.f,c1,2.2);emitir(e1,q.f.clone().setY(q.f.y+.3),7,7);emitir('mistico',q.f,3,4);son('portal',q.f);golpe(q.f.clone().setY(q.f.y+.8),2.6,38,0);}}};}
  };
  F[ef]();hechizos.push(h);return h;
}
function curar(n){if(vida>=250)return;vida=Math.min(250,vida+n);if(n>10){flotar(cabeza().add(new V(0,-.1,-1.4).applyAxisAngle(ARRIBA,giroCuerpo())),'+'+n,'#ffffff',.35,1);son('cura');}marcador();}
function pasarZonas(dt){
  relojJuego+=dt;lentoT-=dt;
  const c=cabeza();
  for(const z of [...zonas]){
    if(!zonas.includes(z))continue;
    z.t-=dt;if(z.t<0){quitarZona(z,false);continue;}
    const e=ZONA[z.el];z.obj.scale.setScalar(Math.min(1,z.t/1.5,(25.4-z.t)*3)+.001);
    if(z.el==='viento'||z.el==='vacio')z.obj.rotation.y+=dt*3;
    if(Math.random()<.13&&z.p.distanceToSquared(c)<1200)emitir(z.el,z.p.clone().add(new V((Math.random()-.5)*z.r*1.6,.2,(Math.random()-.5)*z.r*1.6)),1,1.4);
    const dentroZ=enZona(z,c,e.sube?9:2.8);
    if(dentroZ&&e.sube)vel.y=Math.max(vel.y,7);
    if(dentroZ&&!z.mia&&!z.ali){if(e.lento)lentoT=.3;if(e.tira)vel.addScaledVector(z.p.clone().sub(c).setY(0).normalize(),8*dt);}
    z.tic-=dt;if(z.tic>0)continue;z.tic=.7;
    if(z.mia||z.ali){
      if(e.cura&&dentroZ)curar(e.cura);
      if(z.mia)for(const b of botsE())if(enZona(z,b.obj.position,3)){if(e.dano)herirBot(b,e.dano);if(e.lento)b.lento=1;if(e.sube)b.vel.y=7;}
    }else if(dentroZ&&e.dano)recibirDano(e.dano);
  }
}

