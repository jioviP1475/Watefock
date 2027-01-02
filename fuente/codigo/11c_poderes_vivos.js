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
