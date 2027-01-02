// ===================================================================
//  PODERES VIVOS · materiales y piezas para que los poderes de siempre se vean mejor
//  Solo aspecto: daño, alcance, tiempos y controles no cambian
// ===================================================================
// Vetas que arden dentro de un material: uVe color · uBr cuánto brilla en reposo · uOn origen y hora: el fuego corre por delante y deja brasas
function conVetas(m,color,esc=[1,1,1],reposo=.3,punta=0){
  m.uniforms.uVe={value:new THREE.Color(color)};m.uniforms.uBr={value:reposo};m.uniforms.uOn={value:new THREE.Vector4(0,0,0,-99)};
  const o='  c+=em+uGolpe*vec3(1.,.5,.4);',f=m.fragmentShader;if(!f.includes(o))return m;
  m.fragmentShader=f.replace('void main(){vec3 v=cameraPosition-vP;',`uniform vec3 uVe;uniform float uBr;uniform vec4 uOn;
  float veta(vec3 p){p+=.55*sin(p.yzx*1.9+1.3);p+=.27*sin(p.zxy*4.3+2.1);float a=abs(sin(p.x*2.1+1.2*sin(p.y*1.3))),b=abs(sin(p.z*2.4+1.1*sin(p.y*1.7+2.)));return 1.-min(a,b);}
  void main(){vec3 v=cameraPosition-vP;`).replace(o,`  {float r=veta(vO*vec3(${esc.map(x=>x.toFixed(2))})),l=(uT-uOn.w)*20.-distance(vP.xz,uOn.xz),b=uBr*(.75+.25*sin(uT*3.+vP.x+vP.z))+step(0.,l)*(1.9*exp(-l*.11)+.25*exp(-l*.03));
    float fina=smoothstep(.90,.985,r),ancha=smoothstep(.62,1.,r),pu=${punta.toFixed(2)}*smoothstep(.1,1.,vO.y);c*=mix(.48,.16,ancha*.7);c+=(uVe*(ancha*ancha*.5+pu*.5)+mix(uVe,vec3(1.,.92,.7),.28)*fina*1.25)*b;}
`+o);return m;
}
// ---------- Tierra: tres colmillos en una sola pieza (antes eran tres) ----------
const geoRacimo=(()=>{const P=[],N=[],p=geoColmillo.attributes.position,n=geoColmillo.attributes.normal,v=new V(),w=new V(),q=new THREE.Quaternion(),e=new THREE.Euler();
  for(const [x,z,s,h,ry,rz] of [[0,0,1,1,0,0],[-1.45,.25,.86,.62,2.1,.16],[1.45,-.2,.9,.55,4.0,-.18],[.55,1.1,.5,.34,1.1,-.1],[-.7,-1.05,.46,.30,5.2,.12]]){q.setFromEuler(e.set(0,ry,rz));for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.y+=1;v.x*=s;v.z*=s;v.y*=h;v.applyQuaternion(q);P.push(v.x+x,v.y-1,v.z+z);w.fromBufferAttribute(n,i);w.y/=Math.max(.3,h);w.applyQuaternion(q).normalize();N.push(w.x,w.y,w.z);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.comun=true;return g;})();
const matRocaViva=()=>conVetas(fis('#6b5646',0,.88,0,{capa:21}),'#ff7a1e',[1.5,3.4,1.5],.22,.10);
// ---------- Zarzas: corteza con savia que brilla y flor de loto ----------
const vivaCache={};
function zarzaViva(g){g.traverse(o=>{if(o.isMesh)o.material=vivaCache.z||(vivaCache.z=conVetas(fis('#ffffff',0,.7,0,{vc:1,lote:1,doble:1}),'#37ffa0',[1.5,1.1,1.5],.75));});return g;}
const geoLoto=(()=>{const P=[],N=[],C=[],I=[],U=7,K=5,a=new THREE.Color('#ff4fa8'),b=new THREE.Color('#ffd6f2'),c=new THREE.Color(),q=new V(),x=new V(),y=new V();
  const pet=(r,inc,l,an,t)=>{const o=P.length/3,f=(u,w)=>{const k=u*Math.PI,wi=Math.sin(k*.5+.25)*Math.pow(1-u,.55)*an*1.5,h=.12+u*l,cu=inc+u*u*.75;return q.set(w*wi,Math.sin(cu)*h+.07*w*w,Math.cos(cu)*h).applyAxisAngle(ARRIBA,r).clone();};
    for(let i=0;i<=U;i++)for(let j=0;j<=K;j++){const u=i/U,w=j/K*2-1,p=f(u,w);x.copy(f(Math.min(1,u+.02),w)).sub(f(Math.max(0,u-.02),w));y.copy(f(u,w+.05)).sub(f(u,w-.05));if(y.lengthSq()<1e-9)y.set(1,0,0).applyAxisAngle(ARRIBA,r);x.cross(y).normalize();P.push(p.x,p.y,p.z);N.push(-x.x,-x.y,-x.z);c.copy(b).lerp(a,Math.pow(u,.8)*t);C.push(c.r,c.g,c.b);}
    for(let i=0;i<U;i++)for(let j=0;j<K;j++){const s=o+i*(K+1)+j;I.push(s,s+1,s+K+1,s+1,s+K+2,s+K+1);}};
  for(const [n,inc,l,an,t,g] of [[9,.12,1.25,.34,1,0],[8,.55,1.05,.30,.8,.35],[6,.98,.78,.24,.5,.1]])for(let i=0;i<n;i++)pet(i/n*6.2832+g,inc,l,an,t);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.comun=true;return g;})();
const matLoto=new THREE.ShaderMaterial({uniforms:{uT},side:THREE.DoubleSide,vertexShader:'attribute vec3 aC;uniform float uT;varying vec3 vN,vW,vC,vO;void main(){vO=position;vC=aC;vec3 p=position;float r=length(p.xz);p.y+=sin(uT*2.2+atan(p.z,p.x)*2.)*.05*r;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'precision highp float;uniform float uT;varying vec3 vN,vW,vC,vO;void main(){vec3 v=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,v)<0.)N=-N;float r=length(vO),f=pow(1.-max(dot(N,v),0.),2.5),l=.45+.55*max(dot(N,normalize(vec3(.3,.9,.3))),0.),ve=smoothstep(.75,1.,abs(sin(atan(vO.z,vO.x)*34.)))*.12;vec3 c=vC*vC*(l-ve)*1.05+vec3(1.,.72,.30)*exp(-r*3.2)*1.5*(.85+.15*sin(uT*5.))+vec3(1.,.55,.95)*f*.55;c=c/(1.+c*.35);gl_FragColor=vec4(sqrt(c),1.);}'});
// ===================================================================
//  DRAGÓN, SIETE ESPADAS Y TORMENTA · cada uno en una o dos mallas; antes eran 23, 7 y 10
// ===================================================================
// Un trozo de galaxia dentro de un material: gas índigo, magenta y turquesa, con estrellas que titilan
const GALA=`float hG(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float nG(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hG(i),hG(i+vec3(1,0,0)),f.x),mix(hG(i+vec3(0,1,0)),hG(i+vec3(1,1,0)),f.x),f.y),mix(mix(hG(i+vec3(0,0,1)),hG(i+vec3(1,0,1)),f.x),mix(hG(i+vec3(0,1,1)),hG(i+vec3(1,1,1)),f.x),f.y),f.z);}
  vec3 cosmos(vec3 p,float es){float a=nG(p*1.7+uT*.06),b=nG(p*3.9+a*2.2+4.);vec3 c=mix(vec3(.02,.02,.12),vec3(.40,.05,.42),smoothstep(.34,.74,a));c=mix(c,vec3(.04,.40,.58),smoothstep(.46,.84,b)*.85);c+=vec3(1.,.52,.86)*pow(a*b,3.)*2.4;
    vec3 q=p*es,i=floor(q),f=fract(q)-.5;float r=hG(i);return c+step(.80,r)*smoothstep(.36,.0,length(f-(r-.9)*2.2))*mix(vec3(.70,.86,1.),vec3(1.,.84,.60),fract(r*57.))*(1.3+.9*sin(uT*3.+r*90.));}
`;
// Junta piezas con color, tipo y hueso. k: 0 escama · 1 cuerno y garra · 2 melena que alumbra · 3 ojo · 4 vientre
function costal(){const S={position:[],normal:[],color:[],aFis:[],aK:[],aHue:[]},c=new THREE.Color();return {S,
  mete(g,k,col,hue,fi=[0,.5,0]){if(!g.attributes.normal)g.computeVertexNormals();g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);S.position.push(x,y,z);S.normal.push(n.getX(i),n.getY(i),n.getZ(i));c.set(typeof col==='function'?col(x,y,z):col);S.color.push(c.r,c.g,c.b);S.aFis.push(...fi);S.aK.push(typeof k==='function'?k(x,y,z):k);S.aHue.push(...hue(x,y,z));}},
  listo(){const g=new THREE.BufferGeometry();for(const k in S)g.setAttribute(k,new THREE.Float32BufferAttribute(S[k],k==='aK'?1:3));g.comun=true;return g;}};}
// Tubo que se afina: cuernos, patas y bigotes
function cuernoV(pts,radios,lados=6,seg=8){const C=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),P=[],I=[],x=new V(),y=new V(),a=new V(0,1,0),p=new V(),t=new V();
  for(let i=0;i<=seg;i++){const f=i/seg,q=f*(radios.length-1),j=Math.min(radios.length-2,Math.floor(q)),r=radios[j]+(radios[j+1]-radios[j])*(q-j);C.getPoint(f,p);C.getTangent(f,t);if(!i&&Math.abs(t.y)>.9)a.set(1,0,0);x.crossVectors(a,t).normalize();y.crossVectors(t,x);a.copy(y);for(let k=0;k<=lados;k++){const w=k/lados*6.2832;P.push(p.x+(x.x*Math.cos(w)+y.x*Math.sin(w))*r,p.y+(x.y*Math.cos(w)+y.y*Math.sin(w))*r,p.z+(x.z*Math.cos(w)+y.z*Math.sin(w))*r);}}
  for(let i=0;i<seg;i++)for(let k=0;k<lados;k++){const q=i*(lados+1)+k,w=q+lados+1;I.push(q,q+1,w,q+1,w+1,w);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}
// Casco liso a partir de anillos [z, medio ancho, arriba, abajo]
function cascoV(A,N=14,pot=.82){const P=[],I=[],s=v=>Math.sign(v)*Math.pow(Math.abs(v),pot);for(const [z,w,ar,ab] of A){const m=(ar+ab)/2,h=(ar-ab)/2;for(let i=0;i<=N;i++){const a=i/N*6.2832;P.push(s(Math.cos(a))*w,m+s(Math.sin(a))*h,z);}}
  for(let k=0;k<A.length-1;k++)for(let i=0;i<N;i++){const q=k*(N+1)+i,w=q+N+1;I.push(q,q+1,w,q+1,w+1,w);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const n=g.attributes.normal;for(let k=0;k<A.length;k++){const a=k*(N+1),b=a+N;for(const q of ['X','Y','Z']){const v=(n['get'+q](a)+n['get'+q](b))/2;n['set'+q](a,v);n['set'+q](b,v);}}return g;}
// ---------- Dragón Astral: cabeza, mandíbula, bigotes y un cuerpo continuo de 22 huesos ----------
// huesos: 0 cabeza · 1 mandíbula · 2-4 y 5-7 bigotes · 8 a 29 cuerpo · 30 nuca (une el cuello con la cabeza)
const DR={N:22,P:1.34,B:31},perfilD=s=>(s<2?.70+.11*Math.min(1,Math.max(0,s+.7)/2.7):.81)*(s>17?Math.max(.03,1-Math.pow((s-17)/4.6,1.6)):1);
const geoDragonV=(()=>{let g=null;return ()=>{if(g)return g;const T=costal(),K=new THREE.Color(),
    lomo=new THREE.Color('#08202f'),lado=new THREE.Color('#0f5460'),vi=new THREE.Color('#86cdb6'),piel=(x,y,r)=>{const h=y/(r||.8);return '#'+(h<-.42?K.copy(vi):h<.35?K.copy(lado).lerp(vi,Math.max(0,-h-.1)*.5):K.copy(lado).lerp(lomo,Math.min(1,(h-.35)*2))).getHexString();},
    hu=z=>{const s=-z/DR.P;if(s<0)return [8,30,Math.min(1,-s/.7)];const i=Math.min(DR.N-1,Math.floor(s));return [8+i,8+Math.min(DR.N-1,i+1),i>=DR.N-1?0:s-i];},H0=()=>[0,0,0],H1=()=>[1,1,0];
  {const A=[];for(let j=0;j<=70;j++){const s=-.7+j/70*21.9,r=perfilD(s);A.push([-s*DR.P,r*.92,r*.84,-r*.70]);}
    T.mete(cascoV(A,14,.9),(x,y,z)=>y/perfilD(-z/DR.P)<-.44?4:0,(x,y,z)=>piel(x,y,perfilD(-z/DR.P)),(x,y,z)=>hu(z),[160,.42,0]);}
  // melena: llamas que salen del lomo y se echan hacia atrás; más altas en el cuello y otra vez en la cola
  const llama=(s,a,alto,an,atr)=>{const r=perfilD(s)*.80,z=-s*DR.P,cx=Math.sin(a),cy=Math.cos(a),P=[],I=[];for(let k=0;k<=3;k++){const f=k/3,l=alto*f,w=an*(1-f*f)*.5+.004;for(const q of [-1,1])P.push(cx*(r+l)*1.05,cy*(r+l)*.98-.02,z-atr*f*f+q*w);if(k<3)I.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);}const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(P,3));m.setIndex(I);m.computeVertexNormals();
    T.mete(m,(x,y)=>2+Math.min(.9,Math.max(0,(Math.hypot(x,y)-r)/alto)*.9),'#39e8c6',(x,y)=>hu(z),[0,.6,0]);};
  for(let j=0;j<58;j++){const s=-.5+j*.375,cu=Math.exp(-Math.pow((s-1)/2.6,2)),co=s>17.5?.55:0;llama(s,(j%2?.07:-.07),(.38+.62*cu+co)*(j%2?1:.72)*(s>19?.8:1),.72,.55+.5*cu);}
  for(const l of [-1,1])for(let j=0;j<9;j++){const s=-.55+j*.42;llama(s,l*(.62+.1*(j%3)),.72*(1-j/12),.62,.85);}
  for(const l of [-1,0,1])llama(20.4,l*1.9,.85,.9,1.5); // penacho de la cola
  for(const [s,e] of [[2.6,1],[11.4,.92]])for(const l of [-1,1]){ // cuatro patas recogidas
    const r=perfilD(s),z=-s*DR.P,h=()=>hu(z);T.mete(cuernoV([[l*r*.72,-r*.30,z+.10],[l*(r+.34*e),-r*.62,z-.22*e],[l*(r+.30*e),-r*.98,z+.16*e],[l*(r+.22*e),-r*1.02,z+.50*e]],[.26*e,.20*e,.13*e,.12*e],8,9),0,'#0f5460',h,[160,.42,0]);
    for(const d of [-1,0,1])T.mete(cuernoV([[l*(r+.22*e)+d*.09*e,-r*1.02,z+.44*e],[l*(r+.22*e)+d*.17*e,-r*1.0,z+.68*e],[l*(r+.22*e)+d*.19*e,-r*1.18,z+.80*e]],[.055*e,.045*e,.004],5,4),1,'#efe6cc',h,[60,.35,0]);}
  // cabeza
  const pc=(x,y)=>y>.20?'#0a2a3c':y<-.10?'#7cc4ae':'#105a66';
  T.mete(cascoV([[-.86,.30,.30,-.34],[-.62,.44,.43,-.40],[-.30,.50,.47,-.36],[.02,.47,.45,-.25],[.26,.40,.40,-.18],[.44,.30,.29,-.15],[.66,.25,.21,-.13],[.92,.23,.18,-.11],[1.14,.235,.21,-.11],[1.27,.17,.16,-.08],[1.33,.03,.05,.0]],16),.25,pc,H0,[160,.40,0]);
  T.mete(cascoV([[-.06,.27,-.10,-.34],[.18,.27,-.13,-.33],[.48,.22,-.15,-.29],[.80,.19,-.145,-.27],[1.06,.165,-.13,-.245],[1.16,.10,-.13,-.20],[1.19,.01,-.15,-.17]],14),4.3,'#7cc4ae',H1,[160,.45,0]);
  T.mete(cascoV([[.10,.18,-.11,-.16],[.5,.15,-.12,-.16],[1.0,.10,-.12,-.155],[1.08,.01,-.13,-.14]],10),2.2,'#39e8c6',H1,[0,.6,0]); // boca encendida
  for(const l of [-1,1]){
    T.mete(new THREE.SphereGeometry(1,12,9).scale(.055,.072,.105).translate(.345*l,.235,.27),3,'#ffd36a',H0,[0,.2,0]);
    T.mete(cuernoV([[.17*l,.30,.56],[.35*l,.37,.34],[.47*l,.42,.02],[.50*l,.52,-.24]],[.03,.085,.075,.012],7,8),.25,'#0b2c40',H0,[160,.4,0]); // ceja
    T.mete(cuernoV([[.24*l,.36,-.28],[.36*l,.62,-.58],[.50*l,.80,-.98],[.55*l,1.10,-1.34]],[.095,.075,.052,.006],8,12),1,'#f0e7cf',H0,[60,.32,0]); // asta con una rama
    T.mete(cuernoV([[.415*l,.69,-.72],[.60*l,.82,-.74],[.72*l,1.02,-.84]],[.045,.034,.004],6,6),1,'#f0e7cf',H0,[60,.32,0]);
    T.mete(cuernoV([[.44*l,.02,-.25],[.66*l,.08,-.48],[.84*l,.05,-.86]],[.10,.075,.006],6,7),2.35,'#39e8c6',H0,[0,.6,0]);T.mete(cuernoV([[.42*l,-.16,-.25],[.62*l,-.20,-.5],[.74*l,-.30,-.84]],[.085,.06,.006],6,6),2.35,'#39e8c6',H0,[0,.6,0]);
    T.mete(new THREE.SphereGeometry(1,8,6).scale(.05,.04,.06).translate(.105*l,.175,1.20),3.5,'#1a8a90',H0,[0,.4,0]);
    for(let i=0;i<6;i++){const z=.42+i*.13,w=.215-i*.008;T.mete(new THREE.ConeGeometry(.03,i%3===0||i===5?.19:.11,5).rotateX(Math.PI).translate(w*l,-.16,z),1,'#fff6e0',H0,[0,.25,0]);if(i<5)T.mete(new THREE.ConeGeometry(.026,i%2?.10:.14,5).translate((.17-i*.008)*l,-.09,z+.03),1,'#fff6e0',H1,[0,.25,0]);}
    const b=l<0?2:5;T.mete(cuernoV([[0,0,0],[0,0,-1],[0,0,-2],[0,0,-3]],[.022,.019,.013,.003],5,15),2.12,'#39e8c6',(x,y,z)=>{const s=Math.min(2.999,-z),i=Math.min(2,Math.floor(s));return [b+i,b+Math.min(2,i+1),i>1?0:s-i];},[0,.6,0]);}
  return g=T.listo();};})();
const nuevoDragonM=H=>{const m=fis('#ffffff',0,.5,0,{vc:1,lote:1,doble:1}),U=m.uniforms;U.uHue={value:H};U.uDis={value:0};U.uMo={value:-9};U.uEn={value:1};U.uCa={value:0};
  m.vertexShader=m.vertexShader.replace('void main(){vec4 p=vec4(position,1.);vec3 n=normal;',`attribute vec3 aHue;attribute float aK;uniform mat4 uHue[${DR.B}];uniform float uT,uCa;varying float vK;
void main(){vK=aK;mat4 hu=uHue[int(aHue.x+.5)]*(1.-aHue.z)+uHue[int(aHue.y+.5)]*aHue.z;vec3 q0=position;if(aK>=2.&&aK<2.3+.7){float f=(aK-2.)*1.1;q0.x+=sin(position.z*1.15+uT*6.5)*f*f*.34;q0.y+=sin(position.z*.8+uT*5.1+1.)*f*f*.10;if(aHue.x>7.5)q0.xy*=1.-uCa*f*.40;}vec4 p=hu*vec4(q0,1.);vec3 n=mat3(hu)*normal;`);
  m.fragmentShader=m.fragmentShader.replace('void main(){vec3 v=cameraPosition-vP;',`varying float vK;uniform float uDis,uMo,uEn;`+GALA+`
void main(){vec3 v=cameraPosition-vP;{float l0=length(v),cer=1.-smoothstep(1.0,1.9,l0),ba=hG(floor(vO*85.)+.5);if(ba<cer)discard;if(uDis>0.&&nG(vO*3.1)*.8+.2*ba<uDis*1.15)discard;}`)
  .replace('  c+=em+uGolpe*vec3(1.,.5,.4);',`  {float nf=1.-max(dot(normalize(vN)*(gl_FrontFacing?1.:-1.),v),0.),on=exp(-abs(-vO.z-uMo)*.55);
    if(vK<.5||vK>3.9){float an=atan(vO.y,vO.x),ve=step(3.9,vK),cb=step(.1,vK)*step(vK,.5)+step(4.2,vK);vec2 s=ve>.5?vec2(.5,-vO.z*(cb>.5?10.:3.2)):vec2(an*(cb>.5?3.5:2.865)+20.,-vO.z*(cb>.5?9.5:4.6));float fi=floor(s.y);if(ve<.5)s.x+=.5*mod(fi,2.);vec2 f=vec2(fract(s.x)-.5,fract(s.y));
      float r=ve>.5?f.y:length(vec2(f.x*.95,f.y*.62)),bo=smoothstep(ve>.5?.80:.47,ve>.5?.97:.56,r),le=1.-smoothstep(9.,26.,ds),ola=pow(.5+.5*sin(vO.z*.62+uT*4.2),10.);
      c*=mix(1.,.20+.95*(1.-r),le*(ve>.5?.6:.9));vec3 g=cosmos(vO*(cb>.5?1.5:.62),8.5);float lo=ve>.5?0.:smoothstep(-.45,.45,vO.y/(cb>.5?.4:1.));
      c=mix(c,c*.45+g*g*.9+g*.10,lo*.80*(1.-.7*bo*le));c+=vec3(.06,.85,.70)*bo*le*(.022+.26*ola+1.4*on)*(ve>.5?.3:1.)*uEn;c+=mix(vec3(.06,.60,.62),vec3(.50,.16,.85),smoothstep(-.6,.6,vO.y))*pow(nf,3.)*.50;}
    else if(vK<1.5)c=c*vec3(1.,.95,.86)+vec3(.45,.30,.75)*pow(nf,3.)*.35;
    else if(vK<2.95){float f=(vK-2.)*1.1,h=.5+.5*sin(vO.z*5.5+uT*7.-f*5.);vec3 k=mix(vec3(.05,.78,.66),mix(vec3(.45,.20,.98),vec3(1.,.35,.80),f),smoothstep(.15,.95,f));c=k*k*(.30+.60*h*h+.6*f+1.1*on)*(.35+.65*(1.-nf*nf*.6))*(.62+.48*N.y)*uEn;}
    else if(vK<3.3){vec3 e=(vO-vec3(sign(vO.x)*.345,.235,.27))/vec3(.055,.072,.105);float ri=abs(e.z)*1.0;c=mix(vec3(1.,.62,.10)*1.5+vec3(.9,.7,.2)*(1.-min(1.,length(e.yz)*1.1)),vec3(.01,.0,.03),smoothstep(.20,.12,ri)*smoothstep(1.,.7,abs(e.y)));c+=vec3(1.)*smoothstep(.34,.2,length(e.yz-vec2(.38,.30)));}}
`+'  c+=em+uGolpe*vec3(1.,.5,.4);');return m;};
// Mueve el dragón: recibe el camino ya calculado y solo decide cómo se ve. Cada tramo cuelga de un resorte, más suelto hacia la cola
function crearDragonV(){
  const H=Array.from({length:DR.B},()=>new THREE.Matrix4().makeScale(0,0,0)),o=new THREE.Mesh(geoDragonV(),nuevoDragonM(H)),U=o.material.uniforms,R1=Array.from({length:DR.N},(_,i)=>({m:null,s:0})),B=[-1,1].map(l=>({l,q:[0,1,2].map(i=>new MuelleV(new V(),5.5-i*1.3,.42)),ya:false})),z=new V(),x=new V(),y=new V(),up=new V(),a=new V(),c=new V(),mh=new THREE.Matrix4(),mt=new THREE.Matrix4(),qj=new THREE.Quaternion(),bo=new Muelle(0,5,.45);let ult=null;
  o.frustumCulled=false;scene.add(o);
  const base=(M,p,s,atras)=>{x.crossVectors(up,z);if(x.lengthSq()<1e-5)x.set(1,0,0);x.normalize();y.crossVectors(z,x);M.makeBasis(x,y,z).scale(a.set(s,s,s)).setPosition(p).multiply(mt.makeTranslation(0,0,atras));};
  return {o,muerde(){ult=0;},paso(t,dt,cab,partes,boca,calma){
    if(ult!==null){ult+=dt*26;if(ult>34)ult=null;}U.uMo.value=ult===null?-9:ult;U.uCa.value+=((calma?1:0)-U.uCa.value)*(1-Math.exp(-4*dt));
    cab.updateMatrix();mh.copy(cab.matrix);H[0].copy(mh);const ab=bo.paso(.10+.05*Math.sin(t*3.1)+boca*.62,dt);
    H[1].copy(mh).multiply(mt.makeTranslation(0,-.16,-.02)).multiply(mt.makeRotationX(ab)).multiply(mt.makeTranslation(0,.16,.02));
    const sc=cab.scale.x,s0=partes[0].scale.x,ra=s0/Math.max(.05,sc);H[30].copy(mh).multiply(mt.makeScale(ra,ra,ra)).multiply(mt.makeTranslation(0,-.04,-(.15/s0+DR.P)));
    up.set(0,1,0).transformDirection(mh);let pr=cab.position;
    for(let i=0;i<DR.N;i++){const p=partes[i],r=R1[i],M=H[8+i];r.s+=((p.visible?1:0)-r.s)*(1-Math.exp(-14*dt));
      if(!r.m){if(!p.visible){M.copy(H[i?7+i:0]).scale(a.set(.001,.001,.001));continue;}r.m=new MuelleV(p.position,6.5-3.6*i/DR.N,.5);}
      z.copy(pr).sub(p.position).normalize();x.crossVectors(up,z).normalize();const k=Math.min(1,i*.22)*(calma?.07:.30);c.copy(p.position).addScaledVector(x,Math.sin(t*6.2-i*.52)*k);
      const q=r.m.paso(c,dt),l=calma?.16:.55;a.copy(q).sub(c);if(a.length()>l){q.copy(c).add(a.setLength(l));r.m.v.multiplyScalar(.6);}
      z.copy(pr).sub(q);if(z.lengthSq()<1e-6)z.set(0,0,1);z.normalize();base(M,q,Math.max(.001,p.scale.x*r.s),i*DR.P);up.copy(y).lerp(c.set(0,1,0),.16).normalize();pr=q;}
    for(const b of B){let p0=c.set(b.l*.20,-.02,1.12).applyMatrix4(mh).clone(),d=new V(b.l*1.0,.35,-.12).transformDirection(mh);const L=.60*sc;up.set(0,1,0).transformDirection(mh);
      for(let i=0;i<3;i++){const m=b.q[i];c.copy(p0).addScaledVector(d,L);c.y+=Math.sin(t*4.4+i*1.1+b.l)*.07*sc;if(!b.ya)m.p.copy(c);m.paso(c,dt);z.copy(p0).sub(m.p).normalize();m.p.copy(p0).addScaledVector(z,-L);
        base(H[(b.l<0?2:5)+i],p0,1,0);H[(b.l<0?2:5)+i].scale(a.set(sc,sc,L)).multiply(mt.makeTranslation(0,0,i));p0=m.p.clone();d.copy(z).negate().lerp(a.set(0,0,-1).transformDirection(mh),.45).normalize();}b.ya=true;}
  },
  // se deshace en estrellas desde donde quedó
  fin(){if(!o.parent||this.ya)return;this.ya=true;const pts=[];for(let i=0;i<DR.N;i+=2)if(R1[i].m&&R1[i].s>.3)pts.push(R1[i].m.p.clone());objHab.push({t:.75,paso(t){U.uDis.value=1-t/.75;if(pts.length&&Math.random()<.75){const p=pts[Math.floor(Math.random()*pts.length)];fx({tp:1,p:p.clone().add(alAzar(.5)),c:Math.random()<.5?'#7ff5da':'#d79bff',s:.10+Math.random()*.12,vida:.7,vel:alAzar(1.2).add(new V(0,.9,0))});}},fin(){scene.remove(o);o.material.dispose();}});}};
}
// ---------- Siete Espadas: hojas de cristal talladas, en una sola malla de siete copias ----------
const geoEspadaV=(()=>{let g=null;return ()=>{if(g)return g;const P=[],E=[],K=[],tri=(a,b,c,k)=>{for(const q of [a,b,c]){P.push(q[0],q[1],q[2]);E.push(q[3]);K.push(k);}},
    // hoja: seis caras; e=1 en el filo, .6 en la arista
    A=[[-.50,.060,.030],[-.34,.072,.034],[.02,.082,.036],[.42,.088,.034],[.74,.066,.028],[.92,.034,.016],[1.02,.002,.001]].map(([y,w,t],j)=>[[w,0,1],[w*.34,t,.55],[-w*.30,t*.9,.55],[-w,0,1],[-w*.38,-t,.55],[w*.28,-t*.9,.55]].map(([x,z,e])=>[x,y+(j&&j<6?x*.12:0),z,e]));
  for(let j=0;j<A.length-1;j++)for(let i=0;i<6;i++){const a=A[j][i],b=A[j][(i+1)%6],c=A[j+1][i],d=A[j+1][(i+1)%6];tri(a,c,b,0);tri(b,c,d,0);}
  const cu=(pts,r,l,s,k)=>{const q=cuernoV(pts,r,l,s).toNonIndexed(),p=q.attributes.position;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));E.push(0);K.push(k);}};
  for(const s of [-1,1]){cu([[0,-.52,0],[s*.13,-.53,0],[s*.235,-.47,0],[s*.285,-.33,0]],[.036,.034,.026,.003],5,8,1);cu([[s*.05,-.50,0],[s*.10,-.40,0],[s*.095,-.26,0]],[.022,.018,.002],5,5,1);}
  cu([[0,-.54,0],[0,-.66,0],[0,-.80,0],[0,-.88,0]],[.022,.027,.022,.018],6,8,2);
  const ge=(y,r,h)=>{const o=new THREE.OctahedronGeometry(1,0).scale(r,h,r*.8).translate(0,y,0),p=o.attributes.position;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));E.push(.5);K.push(3);}};ge(-.52,.048,.066);ge(-.915,.036,.05);
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(E,1));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));g.computeVertexNormals();return g;};})();
// aQ: tono · carga · cuánto se ha roto · semilla
const matEspadaV=new THREE.ShaderMaterial({uniforms:{uT},vertexShader:`attribute float aE,aK;attribute vec4 aQ;varying vec3 vP,vN,vO,vW,vNw;varying float vE,vK;varying vec4 vQ;void main(){vP=position;vE=aE;vK=aK;vQ=aQ;vN=normal;mat3 M=mat3(instanceMatrix);vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vNw=normalize(M*normal);float s=dot(M[0],M[0])+1e-9;vO=transpose(M)*(cameraPosition-w.xyz)/s;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`precision highp float;uniform float uT;varying vec3 vP,vN,vO,vW,vNw;varying float vE,vK;varying vec4 vQ;`+GALA+`void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;if(hG(floor(vP*vec3(210.,150.,210.))+.5)<1.-smoothstep(.55,1.05,d))discard;
    if(vQ.z>0.){float q=hG(floor(vP*vec3(34.,17.,34.)+vQ.w*9.));if(q<vQ.z)discard;}
    vec3 N=normalize(vNw),o=normalize(vO),n=normalize(vN);if(dot(N,v)<0.){N=-N;n=-n;}float nv=max(dot(N,v),0.),fr=pow(1.-nv,3.),es=pow(max(dot(reflect(-v,N),normalize(vec3(.35,.85,.30))),0.),40.);vec3 t=mix(vec3(.62,.38,1.),vec3(1.,.34,.80),vQ.x),c;
    if(vK<.5||vK>2.5){vec3 r=refract(-o,n,.74);c=cosmos(vP*vec3(5.,2.6,5.)+r*.55+vQ.w*3.,vK>2.5?7.:6.);c=(c*c*1.15+c*.10)*(.75+.8*vQ.y);float fi=smoothstep(.80,1.,vE),ar=smoothstep(.50,.56,vE)*smoothstep(.64,.57,vE);c+=t*t*(fi*(.75+1.1*vQ.y)+ar*.10)+vec3(1.)*fi*fi*fi*.30;
      c+=mix(vec3(.18,.30,.85),vec3(.30,.95,.95),N.y*.5+.5)*fr*.42+vec3(1.,.96,1.)*es*1.1;float co=(vP.y+.5)/1.5;c+=t*exp(-abs(fract(uT*.55+vQ.w*.37)*1.6-.3-co)*14.)*.55*step(vK,.5);if(vK>2.5)c+=t*(.35+.3*sin(uT*5.+vQ.w*6.));}
    else{float b=vK>1.5?step(.5,fract(vP.y*26.+vP.x*9.)):1.;c=mix(vec3(.008,.008,.022),vec3(.055,.042,.11),max(N.y*.5+.5,0.)*b)+vec3(.95,.72,.98)*es*.6+t*t*fr*.35;}
    if(vQ.z>0.)c+=t*1.3*vQ.z;c=c/(1.+c*.30);gl_FragColor=vec4(sqrt(max(c,0.))*1.02,1.);}`});
function crearEspadasV(){const g=geoEspadaV().clone(),q=new THREE.InstancedBufferAttribute(new Float32Array(28),4);g.setAttribute('aQ',q);const o=new THREE.InstancedMesh(g,matEspadaV,7),M=new THREE.Matrix4(),c0=new THREE.Matrix4().makeScale(0,0,0);o.frustumCulled=false;for(let i=0;i<7;i++){o.setMatrixAt(i,c0);q.setXYZW(i,i%2,0,0,i*1.37);}scene.add(o);
  return {o,pon(i,p,rot,s,carga,roto){if(roto>=1||s<=0)o.setMatrixAt(i,c0);else o.setMatrixAt(i,M.compose(p,rot,_dm.set(s,s,s)));q.setY(i,carga);q.setZ(i,roto);o.instanceMatrix.needsUpdate=q.needsUpdate=true;}};}
// ---------- Tormenta: una nube con volumen y un rayo que se ramifica, dos mallas ----------
const geoNubeV=(()=>{let g=null;return ()=>{if(g)return g;const P=[],N=[],I=[],b=new THREE.IcosahedronGeometry(1,3),p=b.attributes.position;let z=5;const r=()=>(z=(z*16807)%2147483647)/2147483647;
  for(let j=0;j<15;j++){const a=j*2.4,d=j?1.2+4.3*Math.sqrt(j/15):0,R=(2.5-d*.20)*(.85+.3*r()),x=Math.cos(a)*d,w=Math.sin(a)*d*.9,y=(r()-.3)*.9-d*.05;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),q=p.getZ(i),n=1+.13*Math.sin(u*5+j)*Math.cos(q*4.3-v*3.1)+.07*Math.sin(v*9+u*7+j);P.push(x+u*R*n,y+v*R*n*(v<0?.48:.74),w+q*R*n);N.push(u,v*1.3,q);}}
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.comun=true;return g;};})();
const nuevaNubeM=()=>new THREE.ShaderMaterial({uniforms:{uT,uA:{value:0},uF:{value:new THREE.Vector4(0,0,0,0)}},...PREM,vertexShader:'uniform float uT;varying vec3 vN,vW,vO;void main(){vO=position;vec3 p=position+normal*.14*sin(position*1.3+uT*vec3(.9,1.1,.8)).x;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`precision highp float;uniform float uT,uA;uniform vec4 uF;varying vec3 vN,vW,vO;`+GALA+`void main(){vec3 v=cameraPosition-vW;float d=length(v),f=abs(dot(normalize(vN),v/d)),n=nG(vO*.62+vec3(uT*.16,0.,uT*.10)),m=nG(vO*1.7-uT*.12+n*2.),a=smoothstep(.10,.72,f+(n-.5)*.75+(m-.5)*.35)*uA*smoothstep(1.,3.5,d);
    float ar=normalize(vN).y*.5+.5;vec3 c=mix(vec3(.004,.005,.016),vec3(.030,.022,.070),ar*ar*(.4+m*.8));c+=vec3(.20,.02,.22)*smoothstep(.55,.85,m)*.16;vec3 q=vW-uF.xyz;c+=vec3(.30,.50,1.)*uF.w*exp(-dot(q,q)*.13)*(.12+1.5*m*m*m)*(1.1-ar*.75);gl_FragColor=vec4(sqrt(c)*a*.95,a*.94);}`});
// Rayo: cintas que siempre miran a los ojos. aT rumbo · aL lado, ancho, avance, rama
const RV={T:22,R:7,S:9};
const nuevoRayoM=()=>new THREE.ShaderMaterial({uniforms:{uT,uA:{value:0},uC:{value:new THREE.Color('#5aa6ff')}},...PREM,side:THREE.DoubleSide,vertexShader:'attribute vec3 aT;attribute vec4 aL;uniform float uA;varying float x,r;varying float l;void main(){vec3 v=cameraPosition-position;l=length(v);vec3 s=normalize(cross(aT,v)+1e-6);x=aL.x;r=aL.w;gl_Position=projectionMatrix*viewMatrix*vec4(position+s*aL.x*max(aL.y,l*.0075*(1.-.45*aL.w))*(.45+.55*uA),1.);}',
  fragmentShader:'uniform float uA,uT;uniform vec3 uC;varying float x,r,l;void main(){float k=1.-abs(x),n=smoothstep(.66,.88,k),h=pow(k,2.1),a=uA*smoothstep(.7,2.2,l)*(1.-.42*r);gl_FragColor=vec4((uC*h*.85+vec3(.92,.97,1.)*n*1.15)*a,(n*.9+h*.15)*a);}'});
function quebrado(a,b,n,am){const L=[a.clone()];for(let i=1;i<n;i++){const f=i/n,q=Math.sin(f*Math.PI),p=a.clone().lerp(b,f);L.push(p.add(alAzar(am*(.35+q)).multiplyScalar(i%2?1:.55)));}L.push(b.clone());return L;}
function crearTormentaV(centro){
  const nub=new THREE.Mesh(geoNubeV(),nuevaNubeM()),g=new THREE.BufferGeometry(),NP=(RV.T+1)+RV.R*(RV.S+1),P=new Float32Array(NP*6),T=new Float32Array(NP*6),L=new Float32Array(NP*8),I=[];let b=0;for(const n of [RV.T,...Array(RV.R).fill(RV.S)]){for(let i=0;i<n;i++){const q=(b+i)*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}b+=n+1;}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aT',new THREE.BufferAttribute(T,3));g.setAttribute('aL',new THREE.BufferAttribute(L,4));g.setIndex(I);const ra=new THREE.Mesh(g,nuevoRayoM());ra.frustumCulled=nub.frustumCulled=false;ra.visible=false;ra.renderOrder=6;nub.renderOrder=3;scene.add(nub,ra);
  let edad=9,hilo=null,re=0,ch=0;const t=new V(),fu=nub.material.uniforms.uF.value,
    cinta=(k,pts,an,rama)=>{for(let i=0;i<pts.length;i++){const p=pts[i];t.copy(pts[Math.min(pts.length-1,i+1)]).sub(pts[Math.max(0,i-1)]).normalize();for(const s of [0,1]){const j=(k+i)*2+s;P.set([p.x,p.y,p.z],j*3);T.set([t.x,t.y,t.z],j*3);L.set([s?1:-1,an*(rama?1-.8*i/(pts.length-1):1),i/(pts.length-1),rama],j*4);}}},
    traza=()=>{const {a,f,ramas}=hilo,tr=quebrado(a,f,RV.T,.62);cinta(0,tr,.30,0);ramas.forEach((r,i)=>{const k=RV.T+1+i*(RV.S+1),de=r.de<0?f:tr[r.de];cinta(k,quebrado(de,r.a,RV.S,r.de<0?.16:.42),r.de<0?.11:.15,1);});for(const q of ['position','aT','aL'])g.attributes[q].needsUpdate=true;};
  return {nub,ra,
    // las ramas buscan autos y charcos cercanos; las que no encuentran nada se pierden en el aire
    cae(f){const a=centro.clone().add(new V((Math.random()-.5)*3,-.9,(Math.random()-.5)*3)),me=[];
      for(const c of cajas)if(c.auto&&!c.ido&&me.length<2){const q=c.getCenter(new V());if(q.distanceTo(f)<11&&q.distanceTo(f)>1.5&&!me.some(m=>m.distanceTo(q)<2))me.push(q.setY(c.max.y));}
      for(let i=0;i<14&&me.length<4;i++){const w=i*2.4,d=2.5+i*.42,q=new V(f.x+Math.cos(w)*d,.06,f.z+Math.sin(w)*d),c=celda(q.x,q.z);if(f.y<2.5&&c>=0&&AG[c]>.25&&!me.some(m=>m.distanceTo(q)<2.5))me.push(q);}
      const ramas=me.map((q,i)=>({de:9+i*3,a:q}));for(let i=ramas.length;i<5;i++){const de=5+((i*5)%13),w=Math.random()*6.28,l=1.6+Math.random()*2.6,y=centro.y+(f.y-centro.y)*de/RV.T;ramas.push({de,a:new V(centro.x+(f.x-centro.x)*de/RV.T+Math.cos(w)*l,y-l*.8,centro.z+(f.z-centro.z)*de/RV.T+Math.sin(w)*l)});}
      for(let i=0;i<2;i++){const w=Math.random()*6.28,l=1.3+Math.random();ramas.push({de:-1,a:new V(f.x+Math.cos(w)*l,f.y+.05,f.z+Math.sin(w)*l)});} // dos hilos que corren por el suelo
      hilo={a,f:f.clone(),ramas};traza();edad=0;re=0;ra.visible=true;fu.set(a.x,a.y+.6,a.z,2.3);for(const q of me){luz(q,'#8fc8ff',4,7);for(let i=0;i<4;i++)fx({tp:11,p:q,c:'#cfe6ff',s:.10,vida:.35,vel:alAzar(3).setY(2+Math.random()*2),g:9});}},
    paso(t0,dt,dur){nub.position.copy(centro);nub.rotation.y+=dt*.10;nub.material.uniforms.uA.value=Math.min(1,t0*3.2)*Math.min(1,Math.max(0,(dur-t0)/.55));const e=Math.min(1,.55+t0*1.6);nub.scale.set(e,e,e);edad+=dt;
      if(edad<.36){if(edad>.075&&!re){re=1;traza();}const k=edad<.05?1:edad<.085?.45:edad<.15?.95:Math.max(0,1-(edad-.15)/.21);ra.material.uniforms.uA.value=k;ra.visible=k>.01;}else ra.visible=false;
      fu.w*=Math.exp(-7*dt);if((ch-=dt)<0&&t0<dur-.6){ch=.16+Math.random()*.38;if(fu.w<1.2)fu.set(centro.x+(Math.random()-.5)*8,centro.y+(Math.random()-.5),centro.z+(Math.random()-.5)*7,.9+Math.random());}},
    fin(){scene.remove(nub,ra);g.dispose();nub.material.dispose();ra.material.dispose();}};
}
// Se compilan con los demás al abrir el juego, para que no haya un tirón la primera vez
setTimeout(()=>{try{calor.cola.push(()=>new THREE.Mesh(geoDragonV(),nuevoDragonM(Array.from({length:DR.B},()=>new THREE.Matrix4()))),()=>{const e=crearEspadasV();scene.remove(e.o);return e.o;},()=>new THREE.Mesh(geoNubeV(),nuevaNubeM()),()=>{const g=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['aT',3],['aL',4]])g.setAttribute(k,new THREE.Float32BufferAttribute(new Float32Array(3*n).fill(.1),n));return new THREE.Mesh(g,nuevoRayoM());});}catch(e){}},0);
