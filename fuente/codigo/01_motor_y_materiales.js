const VERSION=28;
const V=THREE.Vector3;
for(const n of ['ShaderMaterial','MeshBasicMaterial']){const B=THREE[n];THREE[n]=function(p){const m=new B(p);m.forceSinglePass=true;return m;};} // transparente de dos caras: una sola pasada
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.xr.enabled=true;
renderer.xr.setReferenceSpaceType('local-floor');
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
renderer.setClearColor(0x000000,1);

const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.03,900);
const rig=new THREE.Group();rig.add(camera);scene.add(rig);

const geoPiedra=(det,sm=1)=>{const g=new THREE.IcosahedronGeometry(1,Math.max(2,det+1)),p=g.attributes.position,h=(x,y,z)=>{const q=Math.sin(x*12.9+y*78.2+z*37.7+sm)*43758.5;return q-Math.floor(q);},v=new V(),M=new Map(),K=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);K.push(Math.round(v.x*200)+','+Math.round(v.y*200)+','+Math.round(v.z*200));let k=.80+.20*Math.sin(v.x*3.1+sm)*Math.sin(v.y*2.7+sm*2)+.15*Math.sin(v.z*5.3+v.x*4.1+sm)+.06*Math.sin(v.y*11+v.z*9+sm*3)+(h(Math.round(v.x*40),Math.round(v.y*40),Math.round(v.z*40))-.5)*.09;for(let q=0;q<5;q++){const a=h(q,1,2)*6.28,b=h(q,3,4)*2-1,c=Math.sqrt(1-b*b),d=v.x*Math.cos(a)*c+v.y*b+v.z*Math.sin(a)*c,t=.60+.18*h(q,5,6);if(d*k>t)k=t/d;}p.setXYZ(i,v.x*k*1.06,v.y*k*.86,v.z*k);}
  g.computeVertexNormals();const n=g.attributes.normal;K.forEach((k,i)=>{const q=M.get(k)||[0,0,0];q[0]+=n.getX(i);q[1]+=n.getY(i);q[2]+=n.getZ(i);M.set(k,q);});K.forEach((k,i)=>{const q=M.get(k),l=Math.hypot(...q)||1;n.setXYZ(i,q[0]/l*.72+n.getX(i)*.28,q[1]/l*.72+n.getY(i)*.28,q[2]/l*.72+n.getZ(i)*.28);});return g;};
const liso=c=>new THREE.MeshBasicMaterial({color:c});
const planetas=new THREE.Group();scene.add(planetas);
function astro(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);planetas.add(m);return m;}
scene.fog=new THREE.Fog(0x1d1740,45,330);
// ===================================================================
//  MOTOR GRÁFICO · materiales con relieve horneados, luz física, sombras,
//  reflejos del entorno y seis universos que se mezclan sobre la misma ciudad
// ===================================================================
const conf={giro:30,vol:1,vineta:false,tuto:true,asist:1,hap:.5,graf:1};
try{Object.assign(conf,JSON.parse(localStorage.getItem('conf')||'{}'));}catch(e){}
const guardarConf=()=>{try{localStorage.setItem('conf',JSON.stringify(conf));}catch(e){}};
const CAL=[{n:'rendimiento',esc:1,fov:1,luces:2,sombra:0,cuarto:0,capa:256,fx:240,lejos:55},{n:'equilibrada',esc:1.25,fov:.5,luces:4,sombra:2048,cuarto:1,capa:512,fx:420,lejos:75},{n:'ultra',esc:1.45,fov:.2,luces:4,sombra:4096,cuarto:1,capa:512,fx:520,lejos:105}];
const cal=CAL[conf.graf]||CAL[1];
const uT={value:0};
const RUIDO=`precision highp float;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
// Dibuja fuera de pantalla sin que el visor se entrometa
function fuera(f){const x=renderer.xr.enabled,t=renderer.getRenderTarget(),fc=renderer.getActiveCubeFace?.()||0;renderer.xr.enabled=false;try{f();}finally{renderer.setRenderTarget(t,fc);renderer.xr.enabled=x;}}
const camPlana=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geoPlano=new THREE.PlaneGeometry(2,2);
const VPLANO='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Hornea varias capas con la GPU y las devuelve como una sola textura con mipmaps
function hornear(n,tam,frag,filtro=THREE.RepeatWrapping,aniso=4){
  const rt=new THREE.WebGLRenderTarget(tam,tam,{depthBuffer:false}),m=new THREE.ShaderMaterial({uniforms:{k:{value:0},px:{value:1/tam}},vertexShader:VPLANO,fragmentShader:frag,depthTest:false,depthWrite:false}),s=new THREE.Scene(),datos=new Uint8Array(tam*tam*4*n);
  s.add(new THREE.Mesh(geoPlano,m));
  fuera(()=>{for(let i=0;i<n;i++){m.uniforms.k.value=i;renderer.setRenderTarget(rt);renderer.render(s,camPlana);renderer.readRenderTargetPixels(rt,0,0,tam,tam,datos.subarray(i*tam*tam*4,(i+1)*tam*tam*4));}});
  rt.dispose();m.dispose();return arreglo(datos,tam,n,filtro,aniso);
}
function arreglo(datos,tam,n,filtro,aniso){const t=new THREE.DataArrayTexture(datos,tam,tam,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=filtro;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(aniso,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null;};return t;}
// 14 corteza 15 tierra con hojas 16 piel de otro mundo 17 suelo lunar 18 tela 19 racimo de hojas 20 pintura gastada
// Capas: 0 ladrillo 1 concreto 2 asfalto 3 losas 4 sillar 5 panel 6 basalto 7 nieve 8 madera 9 tejas 10 hierba 11 facetas 12 circuito 13 metal cepillado
const FCAPAS=`precision highp float;varying vec2 u;uniform float k,px;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(mod(i,n)),h(mod(i+vec2(1,0),n)),f.x),mix(h(mod(i+vec2(0,1),n)),h(mod(i+vec2(1,1),n)),f.x),f.y);}
float vq(vec2 p,vec2 n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(mod(i,n)),h(mod(i+vec2(1,0),n)),f.x),mix(h(mod(i+vec2(0,1),n)),h(mod(i+vec2(1,1),n)),f.x),f.y);}
vec3 vos(vec2 p,vec2 n){p*=n;vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,n),o=vec2(h(c+3.),h(c+19.))*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;id=h(c+5.);}else if(d<b)b=d;}return vec3(a,b-a,id);}
float raya(vec2 p,vec2 d,float s,float w){float x=fract(dot(p,d)+s+(vq(p*8.,vec2(8.))-.5)*.02);return smoothstep(w,.0,abs(x-.5))*smoothstep(.52,.7,vq(p*6.+s*9.,vec2(6.)));}
float fbm(vec2 p,float n){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p*n,n);n*=2.;a*=.5;p+=.37;}return s;}
vec3 vor(vec2 p,float n){p*=n;vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,n),o=vec2(h(c),h(c+17.))*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;id=h(c+5.);}else if(d<b)b=d;}return vec3(a,b-a,id);}
float bis(vec2 f,vec2 w){vec2 d=min(f,1.-f)/w;return clamp(min(d.x,d.y),0.,1.);}
// devuelve altura, tono y máscara (brillo o rugosidad)
vec3 capa(vec2 p){
  float g=vn(p*96.,96.),f=fbm(p,5.);
  if(k<.5){vec2 q=p*vec2(8.,24.);q.x+=mod(floor(q.y),2.)*.5;vec2 c=vec2(mod(floor(q.x),8.),floor(q.y));float b=bis(fract(q),vec2(.055,.15)),t=h(c+3.);return vec3(b*(.75+.25*t)+g*.12*b+f*.1,mix(.72,.3+.45*t+.2*(f-.5),b),mix(.9,.62+.2*g,b));}
  if(k<1.5){vec3 v=vor(p,7.);float gr=smoothstep(.02,.0,v.y)*step(.72,vn(p*3.,3.)),po=smoothstep(.08,.02,vor(p+.3,22.).x);return vec3(f*.5+g*.1-gr*.3-po*.25,.34+f*.36+g*.05-gr*.2,.66+.2*f);}
  if(k<2.5){vec3 v=vor(p,64.),w=vor(p+.21,30.),c=vor(p+vec2(f*.05),5.);float gr=smoothstep(.022,.0,c.y)*step(.55,vn(p*4.+2.,4.));return vec3((1.-v.x)*.42+(1.-w.x)*.3-gr*.7,.36+v.z*.2+f*.18-gr*.3,.7+.25*v.z);}
  if(k<3.5){vec2 q=p*4.,c=floor(q);float t=h(c+9.),b=bis(fract(q),vec2(.035));return vec3(b*(.8+t*.2)+f*.14+g*.05,mix(.2,.38+t*.2+f*.16,b),mix(.95,.5+.3*f,b));}
  if(k<4.5){vec2 q=p*vec2(3.,5.);float r=floor(q.y);q.x+=h(vec2(r,3.));q.x=mod(q.x,3.);vec2 c=vec2(floor(q.x),r);float t=h(c+21.),b=bis(fract(q),vec2(.05,.09));b=smoothstep(0.,1.,b);return vec3(b*(.6+.4*t)+f*.5*b+g*.07,mix(.18,.32+t*.24+f*.2,b),.8+.15*g);}
  if(k<5.5){vec2 q=p*2.,c=floor(q),fr=fract(q);float t=h(c+4.);if(t>.45){vec2 q2=fr*vec2(t>.7?2.:1.,t>.7?1.:3.);c+=floor(q2)*7.;fr=fract(q2);}float b=bis(fr,vec2(.03,.03)),t2=h(c+8.),bo=smoothstep(.05,.03,min(length(abs(fr-.5)-vec2(.42,.4)),9.)),ra=step(.72,t2)*step(.5,fract(fr.y*9.))*bis(fr,vec2(.2))*step(.3,bis(fr,vec2(.2)));return vec3(b*(.6+t2*.35)+bo*.2-ra*.25,.34+t2*.24+f*.12+bo*.15-(1.-b)*.25,mix(.7,.28+.3*f,b));}
  if(k<6.5){vec2 d=p+vec2(fbm(p+.3,4.),fbm(p+.7,4.))*.09;vec3 v=vor(d,5.),w=vor(d+.4,11.);float gr=min(smoothstep(0.,.11,v.y),.35+.65*smoothstep(0.,.07,w.y));return vec3(gr*.75+f*.4+g*.06,.2+gr*.2+f*.3,1.-gr);}
  if(k<7.5){float n=fbm(p+.2,3.),m=vn(p*48.,48.);return vec3(n*.75+m*.05,.55+n*.2+m*.08,.42+.35*vn(p*110.,110.));}
  if(k<8.5){vec2 q=p*vec2(5.,1.);float c=floor(q.x),t=h(vec2(c,7.)),v=fract(q.y+t),b=min(clamp(min(fract(q.x),1.-fract(q.x))/.035,0.,1.),clamp(min(v,1.-v)/.006,0.,1.));
    vec2 w=vec2(p.x+(vq(p*vec2(5.,4.)+t*3.,vec2(5.,4.))-.5)*.07,p.y);vec3 kn=vos(p+t*.0,vec2(5.,3.));float nu=smoothstep(.20,.03,kn.x)*step(.62,kn.z);w.x+=nu*.03*sign(fract(p.x*5.)-.5);
    float v1=vq(vec2(w.x*40.,w.y*3.),vec2(40.,3.)),v2=vq(vec2(w.x*130.,w.y*9.),vec2(130.,9.)),an=.5+.5*sin((kn.x*46.+v1*3.)*step(.62,kn.z));
    float ve=mix(v1*.6+v2*.4,an,nu*.8),gr=smoothstep(.80,.95,vq(vec2(w.x*56.+4.,w.y*5.),vec2(56.,5.)));
    return vec3(b*(.7+t*.14)+ve*.07-gr*.14-nu*.10,mix(.10,.24+t*.20+ve*.20-gr*.16-nu*.12+f*.10,b),.62+.25*ve);}
  if(k<9.5){vec2 q=p*vec2(8.,8.);q.x+=mod(floor(q.y),2.)*.5;vec2 c=vec2(mod(floor(q.x),8.),floor(q.y)),fr=fract(q);float t=h(c+31.),o=smoothstep(.0,.12,fr.y-.32*pow(abs(fr.x*2.-1.),2.2)),cu=sqrt(max(0.,1.-pow(fr.x*2.-1.,2.)));return vec3((1.-fr.y)*.55+cu*.4*o+t*.1,.24+t*.3+f*.16-(1.-o)*.2,.6+.2*f);}
  if(k<10.5){float t=fbm(p,6.),z=t*.22,to=.14+t*.20;for(int i=0;i<9;i++){float e=float(i);vec2 n=vec2(15.+mod(e,3.)*3.,8.+mod(e*2.,5.)),pp=mod(e,2.)<.5?p:p.yx,q=pp*n+vec2(e*.37,e*.61),c=mod(floor(q),n),x=(fract(q)-.5)/n;float a=(h(c+e*7.)-.5)*1.5;x=mat2(cos(a),-sin(a),sin(a),cos(a))*x;float L=.052,y=x.y/L+.5,w=.0075*(1.-y)*step(0.,y)*step(y,1.),l=smoothstep(w,w*.35,abs(x.x))*step(.0001,w);float al=.35+.07*e*h(c+3.)+y*.25;if(al>z){z=mix(z,al,l);to=mix(to,.24+h(c+11.)*.24+y*.20-smoothstep(.0014,.0,abs(x.x))*.07,l);}}
    return vec3(z,to,.88+.1*g);}
  if(k<11.5){vec3 v=vor(p,6.);return vec3(v.x*.9*(.4+v.z)+v.z*.5,.4+v.z*.3,.08+.2*smoothstep(.05,.0,v.y));}
  if(k<12.5){vec2 q=p*8.,c=floor(q),fr=fract(q)-.5;float t=h(c+2.),l=t<.35?abs(fr.x):t<.7?abs(fr.y):min(abs(length(fr-vec2(.5))-.5),abs(length(fr+vec2(.5))-.5));float m=smoothstep(.055,.03,l),nd=smoothstep(.17,.13,length(fr))*step(.86,t)-smoothstep(.09,.06,length(fr))*step(.86,t),re=smoothstep(.018,.0,min(min(fract(p.x*2.),1.-fract(p.x*2.)),min(fract(p.y*2.),1.-fract(p.y*2.))));m=max(max(m*step(.25,h(c+40.)),nd),re);return vec3(m*.5+.2,.25+m*.3,m);}
  if(k<13.5){float pa=smoothstep(.46,.74,fbm(p+.41,4.)),ra=max(max(raya(p,vec2(3.,1.),.1,.006),raya(p,vec2(-2.,5.),.43,.008)),raya(p,vec2(6.,-1.),.77,.005)),pi=smoothstep(.10,.02,vor(p+.6,30.).x)*step(.6,vn(p*7.,7.));
    return vec3(f*.16+g*.03-ra*.10-pi*.10-pa*.05,.40+f*.26-pa*.17+ra*.20-pi*.15,clamp(.26+.5*pa+.14*g-ra*.08,0.,1.));}
  if(k<14.5){vec2 d=p+vec2(vq(p*vec2(6.,3.),vec2(6.,3.))-.5,0.)*.11;vec3 v=vos(d,vec2(11.,3.)),w=vos(d+.37,vec2(26.,8.));float a=smoothstep(.0,.30,v.y),b=smoothstep(0.,.22,w.y);return vec3(a*.62+b*a*.24+f*.22+g*.05,.13+a*.19+b*a*.09+v.z*.06+f*.14,.62+.2*f+.18*(1.-a));}
  if(k<15.5){float z=0.,to=.16+f*.24;for(int i=0;i<3;i++){float e=float(i);vec2 n=vec2(9.+e*4.),q=p*n+e*.37,c=mod(floor(q),n),x=fract(q)-.5;float a=h(c+e*7.)*6.28;x+=vec2(h(c+2.),h(c+4.))*.4-.2;x=mat2(cos(a),-sin(a),sin(a),cos(a))*x;float l=smoothstep(.02,-.03,abs(x.x)-.15*(1.-x.y*x.y*9.))*step(abs(x.y),.33)*step(.34,h(c+9.));z=mix(z,.55+.25*h(c+5.)-abs(x.x)*.9,l);to=mix(to,.26+h(c+6.)*.34-step(abs(x.x),.018)*.1,l);}
    return vec3(max(z,f*.62)+g*.05,to,.8+.15*g);}
  if(k<16.5){vec2 d=p+vec2(fbm(p+.2,3.),fbm(p+.6,3.))*.05;vec3 v=vor(d,7.),w=vor(d+.3,24.);float bo=sqrt(max(0.,1.-v.x*v.x*1.5)),po=smoothstep(.13,.05,w.x)*step(.55,w.z),ve=smoothstep(.05,.0,v.y);return vec3(bo*.75-po*.16+f*.12+g*.03,.26+bo*.16+v.z*.13-po*.12+f*.10,mix(.45+.25*g,1.,max(ve*.95,po*.7)));}
  if(k<17.5){vec3 v=vor(p,4.),w=vor(p+.23,11.);float c1=smoothstep(.17,.25,v.x)*smoothstep(.40,.27,v.x)*step(.35,v.z),h1=smoothstep(.24,.10,v.x)*step(.35,v.z),c2=smoothstep(.14,.22,w.x)*smoothstep(.36,.24,w.x)*step(.5,w.z),h2=smoothstep(.20,.08,w.x)*step(.5,w.z),on=.5+.5*sin(p.y*50.265+fbm(p,4.)*9.);
    return vec3(f*.5+c1*.40-h1*.32+c2*.2-h2*.15+on*.06*(1.-c1)*(1.-h1)+g*.05,.28+f*.24+c1*.13-h1*.12+on*.05+h2*-.05,mix(.6+.2*g,1.,h1*.55+h2*.45*step(.8,w.z)));}
  if(k<18.5){vec2 q=p*44.,c=mod(floor(q),44.),x=fract(q)-.5;float o=mod(c.x+c.y,2.),a=o<.5?x.x:x.y,b=o<.5?x.y:x.x,al=sqrt(max(0.,1.-a*a*3.6))*(1.-.35*abs(b)*2.);float hi=vq(vec2(p.x*90.,p.y*6.),vec2(90.,6.));return vec3(al*.34+f*.18+g*.03,.30+al*.12+f*.20+(h(c)-.5)*.05+hi*.04,.85+.1*g);}
  if(k<19.5){float m=0.,z=.0,to=.3;for(int i=0;i<13;i++){float e=float(i),a=e*2.4+1.,R=.09+.235*sqrt(e/12.);vec2 c=vec2(.5)+vec2(cos(a),sin(a))*R,x=p-c;float g2=a+h(vec2(e,3.))*1.6-.8;x=mat2(cos(g2),-sin(g2),sin(g2),cos(g2))*x;float L=.13+.05*h(vec2(e,1.)),y=x.x/L,w=.052*(1.-y*y)*(1.-.35*y);if(abs(y)<1.&&abs(x.y)<w){m=1.;z=.4+e*.03-abs(x.y)*4.;to=.26+.36*h(vec2(e,8.))+.10*y-smoothstep(.006,.0,abs(x.y))*.14+(1.-abs(x.y)/w)*.08;}}
    return vec3(z,to,m);}
  float sa=smoothstep(.70,.735,fbm(p+.13,7.)*.72+vn(p*21.,21.)*.28),ar=max(raya(p,vec2(4.,3.),.2,.007),raya(p,vec2(-5.,2.),.61,.006)),pi2=vn(p*60.,60.);sa=max(sa,ar);
  return vec3(.5-sa*.22+pi2*.035+f*.06,.44+f*.12-sa*.03+pi2*.03,mix(.42+.12*pi2,1.,sa));
}
void main(){vec3 a=capa(u);float e=px*1.5,x=capa(fract(u+vec2(e,0.))).x-a.x,y=capa(fract(u+vec2(0.,e))).x-a.x;vec2 n=vec2(-x,-y)*9.;n/=sqrt(1.+dot(n,n));gl_FragColor=vec4(n*.5+.5,clamp(a.y,0.,1.),clamp(a.z,0.,1.));}`,uMat={value:hornear(28,typeof FOTOS==='undefined'?cal.capa:32,FCAPAS)};
// ---------- Materiales fotografiados: relieve, brillo y color de superficies reales (CC0, ambientCG) ----------
// uMat guarda relieve xy, claridad y rugosidad (o grietas que alumbran); uCol, las variaciones de color. Mientras se decodifican se usan las horneadas
const uTin={value:null},NCAPA=28;
{const d=new Uint8Array(4*4*4*NCAPA).fill(128),t=new THREE.DataArrayTexture(d,4,4,NCAPA);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;uTin.value=t;}
const GRIETA=new Set([6,16,23]),FFOTO=`precision highp float;varying vec2 u;uniform sampler2D a,b;uniform float modo,gri;
vec3 al(vec2 p){return pow(texture2D(a,p).rgb,vec3(2.2))*2.;}
void main(){vec2 q=u*.5;float e=.5/1024.;vec2 c=clamp(q,vec2(e),vec2(.5-e));vec3 r=al(u);float l=max(dot(r,vec3(.3,.59,.11)),.01);
  if(modo>.5){gl_FragColor=vec4(clamp(r/l*.5,0.,1.),1.);return;}
  float nx=texture2D(b,c+vec2(0.,.5)).r,ny=texture2D(b,c+vec2(.5,.5)).r,ru=texture2D(b,c).r,h=texture2D(b,c+vec2(.5,0.)).r;
  gl_FragColor=vec4(nx,ny,clamp((l-.42)/1.35,0.,1.),gri>.5?pow(1.-smoothstep(.03,.40,h),1.5):ru);}`;
const fotosListas=(async()=>{
  if(typeof FOTOS==='undefined')return false;
  const bit=async s=>{const x=atob(s.split(',')[1]),d=new Uint8Array(x.length);for(let i=0;i<x.length;i++)d[i]=x.charCodeAt(i);return createImageBitmap(new Blob([d],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});};
  try{
    const L=await Promise.all(FOTOS.map(async([k,a,b])=>[k,await bit(a),await bit(b)])),tam=cal.capa,tc=256,foto=new Map(L.map(([k,a,b])=>[k,[a,b]])),dm=new Uint8Array(tam*tam*4*NCAPA),dc=new Uint8Array(tc*tc*4*NCAPA).fill(128);
    const nt=im=>{const t=new THREE.Texture(im);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t;},R1=new THREE.WebGLRenderTarget(tam,tam,{depthBuffer:false}),R2=new THREE.WebGLRenderTarget(tc,tc,{depthBuffer:false});
    const mf=new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},modo:{value:0},gri:{value:0}},vertexShader:VPLANO,fragmentShader:FFOTO,depthTest:false,depthWrite:false}),mp=new THREE.ShaderMaterial({uniforms:{k:{value:0},px:{value:1/tam}},vertexShader:VPLANO,fragmentShader:FCAPAS,depthTest:false,depthWrite:false}),s=new THREE.Scene(),q=new THREE.Mesh(geoPlano,mf);s.add(q);
    for(let i=0;i<NCAPA;i++){const f=foto.get(i);let ta,tb;if(f){ta=nt(f[0]);tb=nt(f[1]);tb.generateMipmaps=false;tb.minFilter=THREE.LinearFilter;mf.uniforms.a.value=ta;mf.uniforms.b.value=tb;mf.uniforms.gri.value=GRIETA.has(i)?1:0;}
      fuera(()=>{q.material=f?mf:mp;mf.uniforms.modo.value=0;mp.uniforms.k.value=i===27?1:i;renderer.setRenderTarget(R1);renderer.render(s,camPlana);renderer.readRenderTargetPixels(R1,0,0,tam,tam,dm.subarray(i*tam*tam*4,(i+1)*tam*tam*4));
        if(f){mf.uniforms.modo.value=1;renderer.setRenderTarget(R2);renderer.render(s,camPlana);renderer.readRenderTargetPixels(R2,0,0,tc,tc,dc.subarray(i*tc*tc*4,(i+1)*tc*tc*4));}});
      if(f){ta.dispose();tb.dispose();f[0].close?.();f[1].close?.();}if(i%4===3)await new Promise(o=>setTimeout(o,0));}
    const viejo=[uMat.value,uTin.value];uMat.value=arreglo(dm,tam,NCAPA,THREE.RepeatWrapping,conf.graf===2?8:4);uTin.value=arreglo(dc,tc,NCAPA,THREE.RepeatWrapping,2);viejo.forEach(t=>t.dispose());R1.dispose();R2.dispose();mf.dispose();mp.dispose();FOTOS.length=0;return true;
  }catch(e){console.warn('Materiales fotográficos no disponibles',e);return false;}
})();


// ---------- Universos ----------
// Tipos de superficie: 0 fachada 1 cornisa 2 calle 3 acera 4 madera 5 metal 6 luz 7 planta 8 agua 9 vidrio 10 piedra 11 pintura
// Cada tipo: [tinte, cuánto tiñe, capa, metros por repetición, rugosidad, metal, relieve, brillo de la máscara]
const NT=14,B0=['#ffffff',0,1,3,.8,0,.6,0];
const MUNDOS=[
 {n:'Neón Cero',uso:'Cruza los aros para acelerar y cuélgate de los drones',lema:'Tus habilidades recargan más rápido',c:'#39d5ff',est:0,sol:[.50,.56,.86],cs:[.110,.140,.270],ci:[.125,.085,.110],nieb:.0052,lluvia:.75,nieve:0,refl:1.5,brillo:[.1,.7,1],clima:1,
  t:[['#8d8fa8',.18,0,1.5,.82,0,1.1,0],['#7b8194',.4,1,3,.72,0,1,0],['#262a35',.8,2,3,.6,0,.7,0],['#565b6a',.55,3,2.4,.62,0,1,0],['#6b4a2b',.2,8,1.4,.62,0,.9,0],['#7d8799',.3,13,1.5,.36,.9,.5,0],B0,['#3c7a4a',.25,10,1.5,.85,0,1,0],['#1c6dd0',.4,7,3,.04,0,.2,0],['#0a1020',.6,27,4,.06,.1,.05,0],['#9a9aa6',.3,4,3,.78,0,1,0],['#ffffff',0,20,2.2,.30,.3,.25,0],['#8f929b',.3,1,3.4,.84,0,1,0],['#9aa3b2',.3,13,2.2,.34,.85,.4,0]]},
 {n:'Reino del Alba',uso:'Dispara la ballesta de asedio y golpea la campana para curar',lema:'La vida se regenera poco a poco',c:'#ffc56a',est:1,sol:[2.2,1.38,.72],cs:[.20,.25,.40],ci:[.15,.11,.07],nieb:.0036,lluvia:0,nieve:0,refl:.8,brillo:[1,.62,.2],clima:2,
  t:[['#cbb08a',.6,22,2.4,.88,0,1.2,0],['#a8583a',.7,9,1.6,.74,0,1.1,0],['#7c7058',.7,26,1.8,.9,0,1.1,0],['#7f8a4e',.5,10,1.6,.92,0,1,0],['#6e4524',.5,8,1.4,.7,0,1,0],['#a9772f',.7,13,1.5,.36,.95,.5,0],['#ffb347',.55,27,3,.5,0,.2,0],['#6f9a3c',.45,10,1.5,.85,0,1,0],['#2f8f9a',.5,7,3,.05,0,.2,0],['#3b2f6a',.5,11,2.2,.12,.1,.5,0],['#d8c49c',.55,22,2.8,.86,0,1.2,0],['#8a6a3a',.55,8,1.6,.6,0,.8,0],['#dccba6',.65,25,2.6,.7,0,.9,0],['#b98a3c',.7,13,1.5,.34,.95,.5,0]]},
 {n:'Glaciar Eterno',uso:'Pisa un géiser para subir y derriba los carámbanos',lema:'Todo resbala y el hielo dura más',c:'#9fe8ff',est:2,sol:[.88,1.0,1.22],cs:[.17,.27,.47],ci:[.16,.22,.34],nieb:.0058,lluvia:0,nieve:1,refl:1.1,brillo:[.4,.85,1],clima:3,
  t:[['#a4c4dc',.66,23,4,.45,0,1,0],['#d4e6f2',.8,7,3,.55,0,1,0],['#a3c8e0',.82,24,3.4,.16,0,.5,0],['#dcebf5',.85,7,3,.7,0,1,0],['#5d4a3c',.4,8,1.4,.7,0,.8,0],['#8fa7bb',.6,13,1.5,.3,.8,.5,0],['#a8f0ff',.6,27,3,.5,0,.2,0],['#cfe2ea',.6,10,1.6,.7,0,1,0],['#9fdcf5',.7,24,3,.05,0,.5,0],['#27506e',.6,11,2.4,.08,.1,.5,0],['#a8c6dc',.66,4,3,.4,0,1,0],['#c5dcea',.45,20,2.2,.4,.1,.3,0],['#bcd2e2',.7,1,3.4,.5,0,1,0],['#9fc0d8',.6,13,2.2,.2,.7,.5,0]]},
 {n:'Forja Infernal',uso:'Enciende tu arma en la fragua y lanza rocas ardientes',lema:'El fuego y las explosiones pegan más',c:'#ff6a1a',est:3,sol:[1.5,.52,.22],cs:[.46,.215,.18],ci:[.80,.30,.12],nieb:.0072,lluvia:0,nieve:0,refl:.7,brillo:[1,.26,.03],clima:4,
  t:[['#4a3a38',.8,6,3.4,.85,0,1.2,1],['#2d2626',.85,6,3,.7,.2,1.1,.25],['#2b2423',.9,6,4.2,.85,0,1.2,.85],['#453a36',.85,26,2,.9,0,1.2,0],['#2a1c16',.75,8,1.4,.85,0,1,0],['#6a4a3c',.7,13,1.5,.42,.95,.6,0],['#ff7a1f',.7,27,3,.5,0,.2,0],['#5a2a16',.85,10,1.6,.9,0,1,0],['#ff4a08',.95,6,3,.4,0,.6,3],['#3a0f08',.6,11,2.4,.12,.2,.5,.4],['#4b3b38',.8,21,2.6,.88,0,1.2,0],['#50302a',.7,20,2,.5,.6,.4,0],['#3f3533',.85,1,3.4,.86,0,1.1,0],['#5a4238',.75,13,1.6,.45,.95,.6,0]]},
 {n:'La Rejilla',uso:'Toca un nodo para subir por un riel de luz y cruza las puertas',lema:'Gravedad reducida: saltas mucho más',c:'#4dffd2',est:4,sol:[.16,.24,.42],cs:[.035,.06,.12],ci:[.02,.05,.08],nieb:.0068,lluvia:0,nieve:0,refl:1.7,brillo:[.1,1,.85],clima:5,
  t:[['#070c18',.94,12,4,.16,.4,.3,1.1],['#0a1222',.95,5,3,.2,.5,.5,0],['#04070f',.97,12,7.5,.12,.3,.3,.5],['#081020',.95,12,3.75,.2,.3,.3,.6],['#101a2c',.92,12,2,.25,.3,.3,.4],['#0c1626',.9,13,1.5,.2,.9,.4,0],B0,['#06281f',.9,12,2,.2,.2,.3,1],['#0a5a6a',.8,12,3,.05,0,.2,1.4],['#02050a',.9,1,4,.05,.2,.05,0],['#0a1020',.94,12,4,.18,.4,.3,.9],['#0c1424',.8,13,3,.2,.5,.2,0],['#0b1424',.94,12,5,.2,.4,.3,.5],['#101c30',.9,13,2,.18,.9,.4,0]]},
 {n:'Tinta Pop',uso:'Rebota en los resortes y sube con un globo',lema:'Los golpes empujan mucho más lejos',c:'#ffe14f',est:5,sol:[1.9,1.75,1.5],cs:[.52,.58,.72],ci:[.40,.36,.42],nieb:.0035,lluvia:0,nieve:0,refl:.25,brillo:[1,.9,.3],clima:6,
  t:[['#ffffff',0,0,1.8,.9,0,.25,0],['#fff4dc',.6,27,4,.9,0,.1,0],['#6d5fa8',.8,27,5,.95,0,.1,0],['#ffd9a0',.7,3,3,.9,0,.25,0],['#c9762f',.4,8,2,.9,0,.3,0],['#8f9fd0',.4,27,4,.6,.1,.1,0],B0,['#5fd05a',.6,27,4,.9,0,.1,0],['#38b6ff',.8,27,4,.3,0,.1,0],['#3a49b8',.7,27,4,.4,0,.05,0],['#ffe0b0',.45,4,4,.9,0,.3,0],['#ffffff',0,27,4,.6,0,.05,0],['#e8e4ff',.3,27,4,.9,0,.1,0],['#9fb4ff',.5,27,4,.5,.1,.1,0]]},
 {n:'Bosque Encantado',uso:'Salta en los hongos y columpiate en las lianas',lema:'Los hongos gigantes te lanzan por los aires',c:'#8dffb4',est:6,sol:[1.25,1.10,.55],cs:[.21,.36,.37],ci:[.13,.20,.12],nieb:.0074,lluvia:0,nieve:0,refl:.55,brillo:[.34,1,.58],clima:7,
  t:[['#6f6a4e',.42,21,2.6,.92,0,1.3,0],['#50602c',.6,10,1.6,.93,0,1.1,0],['#4a3a26',.7,15,2.6,.95,0,1.2,0],['#4c6a30',.6,10,1.6,.93,0,1,0],['#6b4a2c',.45,14,1.3,.9,0,1.2,0],['#6a5a3c',.5,13,1.6,.6,.6,.8,0],['#9affb8',.6,27,3,.5,0,.2,0],['#4a7a34',.4,10,1.5,.9,0,1,0],['#1c7a68',.65,7,3,.05,0,.2,0],['#22382a',.5,27,2.4,.10,.05,.4,0],['#7b806c',.45,21,2.6,.93,0,1.3,0],['#66703f',.45,20,2,.72,.1,.5,0],['#64503a',.55,14,2.2,.92,0,1.3,0],['#5c5e42',.6,13,2,.6,.5,.7,0]]},
 {n:'Planeta Zyrk',uso:'Nada en las burbujas y haz estallar las vainas',lema:'El planeta late y recarga tus habilidades',c:'#ff6ad0',est:7,sol:[1.75,1.12,.92],cs:[.20,.36,.44],ci:[.27,.12,.28],nieb:.0044,lluvia:0,nieve:0,refl:.8,brillo:[.22,1,.62],clima:8,
  t:[['#8f78a8',.5,23,4.2,.7,0,1.3,.12],['#5c9c92',.55,16,1.2,.55,0,1.1,.1],['#6a5f80',.7,17,3.6,.95,0,1.2,0],['#b07c5a',.65,17,2.6,.93,0,1.1,0],['#8a6a90',.6,14,1.4,.82,0,1,0],['#6aa4ac',.6,13,1.8,.4,.7,.6,0],['#7dffc0',.6,27,3,.5,0,.2,0],['#c05a8c',.6,16,1,.65,0,1.1,.3],['#8fe835',.92,23,3,.06,0,.4,.9],['#2a1440',.7,11,2.4,.08,.1,.5,.25],['#c09068',.55,22,3,.92,0,1.2,0],['#d09050',.4,20,2,.55,.2,.4,0],['#9a86b8',.55,16,1.6,.6,0,1,.08],['#6fb0aa',.55,13,2,.35,.8,.5,0]]}
];
const lin=c=>{const q=new THREE.Color(c);return new THREE.Vector3(q.r**2.2,q.g**2.2,q.b**2.2);};
const DSOL=new V(.52,.70,.34).normalize();
// Dos ranuras: el universo actual (0) y el que llega (1). El frente esférico decide cuál se ve en cada punto
const vec4s=n=>Array.from({length:n},()=>new THREE.Vector4()),vec3s=n=>Array.from({length:n},()=>new THREE.Vector3());
const U={uT,uMat,uTin,uA:{value:vec4s(NT*2)},uB:{value:vec4s(NT*2)},uC:{value:vec4s(NT*2)},uSol:{value:vec3s(2)},uCs:{value:vec3s(2)},uCi:{value:vec3s(2)},uBri:{value:vec3s(2)},uW:{value:vec4s(2)},uW2:{value:vec4s(2)},
  uFr:{value:new THREE.Vector4(0,0,0,0)},uD:{value:DSOL},uEa:{value:null},uEb:{value:null},uCa:{value:null},uCb:{value:null},uSm:{value:null},uSmM:{value:new THREE.Matrix4()},uLp:{value:vec4s(4)},uLc:{value:vec3s(4)},uSup:{value:null},uSu2:{value:null},uOsc:{value:0},uModo:{value:-1},uCf:{value:new THREE.Vector3(1,1,1)},uAv:{value:new THREE.Vector4(0,1,0,0)},uLate:{value:0},uMar:{value:1},
  mSol:{value:vec3s(2)},mCs:{value:vec3s(2)},mCi:{value:vec3s(2)},mFa:{value:vec3s(2)},mNu:{value:new THREE.Vector2()},mSm:{value:null},mSmM:{value:new THREE.Matrix4()},uPl:{value:null},mC:{value:null},mD:{value:null},uAuC:{value:null},uAuD:{value:null}};
// Universos con la dirección nueva: luna o sol, cielo, rebote del piso y farolas. Los demás conservan su luz
const LUZM={0:{sol:[1.25,1.42,1.95],cs:[.215,.240,.400],ci:[.215,.150,.185],fa:[39,26,14.4]},6:{sol:[1.55,1.60,1.05],cs:[.215,.350,.340],ci:[.130,.185,.110],fa:[28.5,21,12]}};const ranuras=[0,0];
function marcarNuevas(){U.mNu.value.set(CIU.listo&&LUZM[ranuras[0]]?1:0,CIU.listo&&LUZM[ranuras[1]]?1:0);}
function cargarRanura(r,i){
  const m=MUNDOS[i];
  m.t.forEach((t,k)=>{const c=lin(t[0]),j=r*NT+k;U.uA.value[j].set(c.x,c.y,c.z,t[1]);U.uB.value[j].set(t[2],1/t[3],t[4],t[5]);U.uC.value[j].set(t[6],t[7],0,0);});
  U.uSol.value[r].set(...m.sol);U.uCs.value[r].set(...m.cs);U.uCi.value[r].set(...m.ci);U.uBri.value[r].set(...m.brillo);U.uW.value[r].set(m.est,m.nieb,m.lluvia,m.nieve);U.uW2.value[r].set(m.refl,0,0,0);
  const K=LUZM[i];ranuras[r]=i;U.mSol.value[r].set(...(K?K.sol:m.sol));U.mCs.value[r].set(...(K?K.cs:m.cs));U.mCi.value[r].set(...(K?K.ci:m.ci));U.mFa.value[r].set(...(K?K.fa:[9,6,3.3]));if(typeof window.CIU!=='undefined')marcarNuevas();
}
cargarRanura(0,0);cargarRanura(1,0);
const PRECI='precision highp float;precision highp int;precision highp sampler2DArray;precision highp samplerCube;\n';
const DEFS={NL:cal.luces,...(cal.sombra?{SOMBRA:1}:{}),...(cal.cuarto?{CUARTO:1}:{})};
// Bloque de luz compartido por la ciudad, los personajes y las armas
const LUZ=PRECI+`uniform sampler2DArray uMat,uTin;uniform samplerCube uEa,uEb;uniform vec4 uFr,uW[2],uW2[2],uLp[4];uniform vec3 uSol[2],uCs[2],uCi[2],uBri[2],uLc[4],uD,uCf;uniform float uT,uOsc,uModo,uLate;uniform highp sampler2D uSm;uniform mat4 uSmM;
vec3 aLin(vec3 c){return c*c*(.35+.65*c);}
float borde0(vec3 p){return distance(p,uFr.xyz)-uFr.w+.45*sin(p.y*1.3+uT*4.)*sin(p.x*.7+p.z*.9-uT*2.);}
int ranura(vec3 p){return uModo>-.5?int(uModo):uFr.w>.5&&borde0(p)<0.?1:0;}
vec3 entorno(vec3 d,float l,int m){return aLin(m==0?textureLod(uEa,d,l).rgb:textureLod(uEb,d,l).rgb);}
#ifdef SOMBRA
float sombra(vec3 p,vec3 n){vec4 q=uSmM*vec4(p+n*.13,1.);vec3 s=q.xyz*.5+.5;if(s.x<.002||s.y<.002||s.x>.998||s.y>.998||s.z>1.)return 1.;
  vec2 t=vec2(textureSize(uSm,0)),c=s.xy*t-.5,f=fract(c);ivec2 i=ivec2(c);float z=s.z-.0006;
  vec4 k=step(z,vec4(texelFetch(uSm,i,0).r,texelFetch(uSm,i+ivec2(1,0),0).r,texelFetch(uSm,i+ivec2(0,1),0).r,texelFetch(uSm,i+ivec2(1,1),0).r));
  return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
#else
float sombra(vec3 p,vec3 n){return 1.;}
#endif
#ifdef LUZ2
// Luz de la dirección nueva: una fuente principal con sombra fina, cielo y rebote, las farolas de cada esquina, lo que sale de las vitrinas y reflejo físico
uniform vec3 mSol[2],mCs[2],mCi[2],mFa[2];uniform highp sampler2D mSm;uniform mat4 mSmM;uniform sampler2D uPl;
#ifdef SOMBRA
float tomaM(vec2 c,float z){vec2 f=fract(c);ivec2 i=ivec2(c);vec4 k=step(z,vec4(texelFetch(mSm,i,0).r,texelFetch(mSm,i+ivec2(1,0),0).r,texelFetch(mSm,i+ivec2(0,1),0).r,texelFetch(mSm,i+ivec2(1,1),0).r));return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
float sombraM(vec3 p,vec3 n){
  #ifndef LEJOS
  vec4 q=mSmM*vec4(p+n*.045,1.);vec3 s=q.xyz*.5+.5;if(s.x>.004&&s.y>.004&&s.x<.996&&s.y<.996&&s.z<1.){vec2 c=s.xy*float(textureSize(mSm,0).x)-.5;float z=s.z-.0004;return (tomaM(c+vec2(-1.1,-.4),z)+tomaM(c+vec2(.4,-1.1),z)+tomaM(c+vec2(1.1,.4),z)+tomaM(c+vec2(-.4,1.1),z))*.25;}
  #endif
  return sombra(p,n);}
#else
float sombraM(vec3 p,vec3 n){return 1.;}
#endif
vec3 iluminar(vec3 b,vec3 N,vec3 P,vec3 v,float ru,float me,float ao,int m){
  float nv=max(dot(N,v),.03),nl=max(dot(N,uD),0.),s=nl>0.?sombraM(P,N)*nl:0.,a=ru*ru+.004,a2=a*a;vec3 F0=mix(vec3(.04),b,me),d=b*(1.-me);
  vec3 H=normalize(uD+v);float nh=max(dot(N,H),0.),q=nh*nh*(a2-1.)+1.;vec3 F=F0+(1.-F0)*pow(1.-max(dot(v,H),0.),5.);
  vec3 c=(d+F*min(a2/(q*q)*.5/(mix(2.*nl*nv,nl+nv,a)+.02),mix(.9,12.,me*smoothstep(.15,.50,max(F0.r,max(F0.g,F0.b))))))*mSol[m]*s*(1.-uOsc*.85);
  vec3 amb=mix(mCi[m],mCs[m],N.y*.5+.5);c+=d*(amb*ao+.012)*(1.-uOsc*.5);
  vec4 r=ru*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);vec2 ab=vec2(-1.04,1.04)*(min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y)+r.zw;
  vec3 rf=reflect(-v,N);c+=max(entorno(rf,ru*6.,m)*uW2[m].x*.75,amb*.55*smoothstep(.10,.45,ru))*(F0*ab.x+ab.y)*clamp(pow(nv+ao,exp2(-16.*ru-1.))-1.+ao,0.,1.)*mix(1.,.35+.65*smoothstep(-.5,.2,rf.y),ru); // nada queda negro: el metal refleja al menos el cielo
  if(P.y<13.&&max(abs(P.x),abs(P.z))<126.){
    // dos farolas por esquina, siempre en el mismo sitio de la cuadrícula: no hace falta buscarlas
    vec2 z=mod(P.xz+15.,30.)-15.;if(max(abs(P.x),abs(P.z))<105.)for(int i=0;i<2;i++){float e=float(i)*2.-1.;vec3 l=vec3(3.3*e-z.x,4.80-P.y,4.4*e-z.y);float r2=dot(l,l),w=max(0.,1.-r2/144.);if(w<=0.)continue;l*=inversesqrt(r2+.0001);float n=dot(N,l);n=max(n*.92+.08,0.);if(n<=0.)continue;
      float g=max(dot(N,normalize(l+v)),0.);g=g*g*(a2-1.)+1.;c+=(d*mix(1.,ao,.5)+F0*min(a2/(g*g)*.25/(nv*.5+.25),9.))*mFa[m]*n*w*w/(r2+.7)*mix(.22,1.,smoothstep(6.4,4.6,P.y));}
    c+=d*ao*mFa[m]*vec3(1.,1.12,1.25)*texture(uPl,(P.xz+128.)/256.).g*(.30+.70*max(N.y,0.))*.019*exp(-max(P.y-2.4,0.)*1.2);}
  for(int i=0;i<NL;i++){vec3 l=uLp[i].xyz-P;float r=dot(l,l),k=max(0.,1.-r/(uLp[i].w*uLp[i].w+.001));if(k<=0.)continue;l*=inversesqrt(r+.0001);k=k*k/(1.+r*.10);float n=max(dot(N,l)*.8+.2,0.),h=max(dot(N,normalize(l+v)),0.),e=pow(h,2./a2*.5+1.)*(.12/(a+.08));c+=(d*n+F0*e*n*4.)*uLc[i]*k;}
  return c;}
#else
vec3 iluminar(vec3 b,vec3 N,vec3 P,vec3 v,float ru,float me,float ao,int m){
  float nv=max(dot(N,v),.02),nl=max(dot(N,uD),0.),s=nl>0.?sombra(P,N)*nl:0.;
  vec3 F=mix(vec3(.04),b,me),d=b*(1.-me);float a=ru*ru+.002,a2=a*a;
  vec3 H=normalize(uD+v);float nh=max(dot(N,H),0.),q=nh*nh*(a2-1.)+1.,es=min(a2/(q*q)*(ru*.25+.25)*.32,14.);
  vec3 c=(d*(1.-F)+F*es)*uSol[m]*s*(1.-uOsc*.85);
  c+=d*mix(uCi[m],uCs[m],N.y*.5+.5)*ao*(1.-uOsc*.5);
  float fr=pow(1.-nv,5.)*(1.-ru)*(1.-ru);vec3 rf=reflect(-v,N);c+=entorno(rf,ru*6.5,m)*(F+fr)*uW2[m].x*(.30+.70*ao)*mix(1.,.45+.55*smoothstep(-.55,.25,rf.y),ru);
  for(int i=0;i<NL;i++){vec3 l=uLp[i].xyz-P;float r=dot(l,l),k=max(0.,1.-r/(uLp[i].w*uLp[i].w+.001));if(k<=0.)continue;l*=inversesqrt(r+.0001);k=k*k/(1.+r*.10);
    float n=max(dot(N,l)*.8+.2,0.),h=max(dot(N,normalize(l+v)),0.),e=pow(h,2./a2*.5+1.)*(.12/(a+.08));c+=(d*n+F*e*n*4.)*uLc[i]*k;}
  return c;}
#endif
vec3 niebla(vec3 c,vec3 P,vec3 v,float ds,int m){float k=1.-exp(-ds*uW[m].y*(.55+.45*exp(-max(P.y,0.)*.06)));return mix(c,entorno(-v,4.5,m)*1.15,clamp(k,0.,.93));}
vec3 tono(vec3 x){x*=1.18;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(.4545));float l=dot(x,vec3(.30,.59,.11));x=mix(vec3(l),x,1.08)+(1.-l)*(1.-l)*vec3(-.014,-.004,.018)+l*l*vec3(.022,.008,-.014);return clamp(mix(x,x*x*(3.-2.*x),.22),0.,1.);}
float azar(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// Borde ardiente donde un universo se come al otro
vec3 frente(vec3 c,vec3 P){if(uFr.w<.5||uModo>-.5)return c;float e=abs(borde0(P));c+=uCf*(exp(-e*5.)*1.7+exp(-e*.8)*.30)+vec3(exp(-e*13.)*.9);return c;}
`;
// Los planetas, los anillos y las galaxias van pintados en el cielo (ver galaxia): no cuestan nada por cuadro
const agujeroCielo=astro(new THREE.PlaneGeometry(250,250),new THREE.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:RUIDO+`uniform float uT;varying vec2 u;
  float disco(vec2 p,float r0,float r1){float r=length(p),a=atan(p.y,p.x);if(r<r0||r>r1)return 0.;float g=fb(vec3(cos(a-uT*.35+5./r*.12)*2.5,sin(a-uT*.35+5./r*.12)*2.5,r*16.));return pow(g*1.55,2.2)*smoothstep(r0,r0+.05,r)*smoothstep(r1,r1-.38,r);}
  void main(){vec2 p=mat2(.97,.24,-.24,.97)*u;float r=length(p),R=.27;
    float dop=1.+.65*p.x/.8;                                   // un lado brilla más
    float atras=disco(vec2(p.x,p.y/.92),R*1.02,.62)*step(0.,p.y+.02)*.8;   // luz doblada por arriba
    float abajo=disco(vec2(p.x,p.y/.9),R*1.02,.40)*step(p.y,0.)*.45;
    float frente=disco(vec2(p.x,p.y*6.5),R*1.05,.96);
    float foton=exp(-pow((r-R*1.05)*46.,2.))*1.3,halo=exp(-r*4.4)*.42;
    vec3 fue=vec3(1.,.58,.22),cal=vec3(1.,.93,.78),vio=vec3(.55,.28,.95);
    float sombra=smoothstep(R*1.0,R*.95,r);
    vec3 c=(mix(fue,cal,atras)*atras+mix(fue,cal,abajo)*abajo)*dop+cal*foton*dop+mix(vio,fue,smoothstep(.7,.2,r))*halo;
    c*=1.-sombra;c+=mix(fue,cal,min(1.,frente))*frente*1.7*dop;
    float borde=smoothstep(1.,.72,length(u));c*=borde;
    gl_FragColor=vec4(c,max(sombra,min(1.,frente))*borde);}`}),0,125,-330);
agujeroCielo.lookAt(0,10,0);
// Puntos de luz suaves: estrellas, farolas, objetos y partículas comparten este material
const uAlto={value:900};
const matPuntos=(tit=0)=>new THREE.ShaderMaterial({uniforms:{uAlto,uT},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec3 aC;attribute vec3 aS;uniform float uAlto,uT;varying vec3 vC;varying vec2 vA;varying float vF,vR;
  void main(){vec4 m=modelViewMatrix*vec4(position,1.);float z=-m.z;gl_Position=projectionMatrix*m;vC=aC;vF=aS.z;vR=position.x*3.+position.z*2.+uT*2.;
    float t=${tit?'.65+.35*sin(uT*(1.+fract(position.x)*3.)+position.y)':'1.'};
    vA=vec2(aS.y*t*smoothstep(.12,.75,z),step(.55,max(aC.r,max(aC.g,aC.b))));   // cerca de los ojos se desvanece
    gl_PointSize=min(aS.x*projectionMatrix[1][1]*uAlto*.5/max(z,.05),uAlto*.16);}`,
  fragmentShader:`varying vec3 vC;varying vec2 vA;varying float vF,vR;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;
    float s=pow(1.-r,1.7),n=smoothstep(.45,0.,r)*vA.y;
    if(vF>.5){float c=cos(vR),e=sin(vR);q=mat2(c,-e,e,c)*q;
      if(vF<1.5){s=exp(-abs(q.x*q.y)*70.)*pow(1.-r,1.2)+pow(1.-r,4.);n=pow(1.-r,3.);}                       // destello
      else if(vF<2.5){float a=atan(q.y,q.x);s=smoothstep(.22,.0,abs(sin(a*3.))*r)*(1.-r)*1.5+pow(1.-r,5.);n=s*.5;}   // copo
      else if(vF<3.5){s=1.-smoothstep(.75,1.,length(vec2(q.x*2.7,q.y*1.05)));s*=.75+.25*step(.05,abs(q.x));n=0.;}      // hoja
      else if(vF<4.5){s=(smoothstep(.13,.0,abs(r-.76))+smoothstep(.2,.0,length(q-vec2(-.3,-.32)))*.9)*.5;n=0.;}              // burbuja
      else if(vF<5.5){float d=abs(q.x)+abs(q.y);s=smoothstep(.1,.0,abs(d-.72))+smoothstep(.1,.0,abs(d-.34))*.8;n=s*.3;} // runa
      else{s=pow(1.-r,1.2)*.42;n=0.;}}                                                                             // polvo
    float a=min(1.,s*1.5)*vA.x;gl_FragColor=vec4((vC+n*.75)*a,a*(vF>5.5?1.:1.-vA.y*.72));}`});
function nubePuntos(n,tit){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aC',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const p=new THREE.Points(g,matPuntos(tit));p.frustumCulled=false;g.setDrawRange(0,0);scene.add(p);let k=0;
  return {p,n,vaciar(){k=0;},poner(q,c,tam,alfa=1,f=0){if(k>=n)return;const a=g.attributes;a.position.setXYZ(k,q.x,q.y,q.z);a.aC.setXYZ(k,c.r,c.g,c.b);a.aS.setXYZ(k,tam,alfa,f);k++;},
    listo(){g.setDrawRange(0,k);for(const e of ['position','aC','aS'])g.attributes[e].needsUpdate=true;}};
}
{
  const e=nubePuntos(260,1),q=new V();for(let i=0;i<260;i++){q.randomDirection();if(q.y<-.05)q.y*=-1;q.multiplyScalar(520);const g=i%13===0;e.poner(q,new THREE.Color().setHSL([.6,.08,.62,.55][i%4],.75,.84),g?20+Math.random()*16:3+Math.random()*4,g?.9:.8,g?1:0);}e.listo();e.p.renderOrder=41;planetas.add(e.p);
}
const fugaz=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{o:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;varying vec2 u;void main(){float a=pow(u.x,3.)*(1.-abs(u.y*2.-1.))*o;gl_FragColor=vec4(vec3(.8,.9,1.)*a,1.);}'}));
fugaz.frustumCulled=false;fugaz.visible=false;planetas.add(fugaz);let fugazT=4,fugazV=null;
function pasoCielo(dt){
  uT.value+=dt;oscuro=Math.max(0,oscuro-dt*2);U.uOsc.value=oscuro;const bl=renderer.xr.isPresenting&&renderer.xr.getBaseLayer?.();uAlto.value=bl?.framebufferHeight||renderer.domElement.height||900;
  fugazT-=dt;
  if(!fugazV&&fugazT<0){const a=Math.random()*6.28,p=new V(Math.cos(a)*330,150+Math.random()*120,Math.sin(a)*330),t=new V(-Math.sin(a),-.35,Math.cos(a)).normalize();fugazV={p,t,k:0};
    const x=t.clone(),z=p.clone().normalize(),y=new V().crossVectors(z,x).normalize();fugaz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,new V().crossVectors(x,y)));fugaz.scale.set(55,1.6,1);fugaz.visible=true;}
  if(fugazV){fugazV.k+=dt*1.2;fugaz.position.copy(fugazV.p).addScaledVector(fugazV.t,fugazV.k*190);fugaz.material.uniforms.o.value=Math.sin(Math.min(1,fugazV.k)*3.14);if(fugazV.k>1){fugaz.visible=false;fugazV=null;fugazT=3+Math.random()*7;}}
}
// Cada caja es visible y sólida. Se dibujan por sectores en muy pocas llamadas.
const cajas=[],decos=[],sectores=new Map(),azoteas=[];
const geoCaja=new THREE.BoxGeometry(1,1,1);
// ---------- Prisma de esquinas curvas: la misma forma para dibujar, chocar, trepar, disparar y romper ----------
// b.red={r,m,ch,cx,cz,hx,hz}: planta original con radio r en las esquinas de la máscara m (1:−− 2:+− 4:−+ 8:++). ch: chaflán recto
const KP=6,geoPrisma=(()=>{
  const P=[],N=[],E=[],A=[],F=[],T=[];const v=(x,y,z,nx,ny,nz,t,k)=>{P.push(x,y,z);N.push(nx,ny,nz);E.push(t,k);return P.length/3-1;};
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const l=[];for(let i=0;i<=KP;i++)l.push([v(sx/2,-.5,sz/2,sx,0,0,i/KP,0),v(sx/2,.5,sz/2,sx,0,0,i/KP,0)]);A.push([sx*sz>0,l]);} // arcos
  for(const s of [-1,1]){ // caras planas
    let a=v(s/2,-.5,-.5,s,0,0,0,1),b=v(s/2,.5,-.5,s,0,0,0,1),c=v(s/2,-.5,.5,s,0,0,0,1),d=v(s/2,.5,.5,s,0,0,0,1);s>0?F.push(a,b,c,b,d,c):F.push(a,c,b,b,c,d);
    a=v(-.5,-.5,s/2,0,0,s,1,2);b=v(-.5,.5,s/2,0,0,s,1,2);c=v(.5,-.5,s/2,0,0,s,1,2);d=v(.5,.5,s/2,0,0,s,1,2);s>0?F.push(a,c,b,b,c,d):F.push(a,b,c,b,d,c);}
  for(const y of [-1,1]){const c=v(0,y/2,0,0,y,0,0,4),L=[];for(const [sx,sz,inv] of [[1,1,0],[-1,1,1],[-1,-1,0],[1,-1,1]])for(let i=0;i<=KP;i++)L.push(v(sx/2,y/2,sz/2,0,y,0,(inv?KP-i:i)/KP,3));T.push([y,c,L]);} // tapas en abanico
  const indice=p=>{const I=[];for(const [cw,l] of A)for(let i=0;i<KP;i+=p){const a=l[i],b=l[i+p];cw?I.push(a[0],a[1],b[0],a[1],b[1],b[0]):I.push(a[0],b[0],a[1],a[1],b[0],b[1]);}I.push(...F);const mu=I.length;
    for(const [y,c,L] of T){const l=L.filter((_,i)=>i%(KP+1)%p===0);for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];y>0?I.push(c,b,a):I.push(c,a,b);}}return [new THREE.BufferAttribute(new Uint16Array(I),1),mu];};
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aEs',new THREE.Float32BufferAttribute(E,2));const [fi,mu]=indice(1),[ba]=indice(2),[me]=indice(3),[mi]=indice(6);g.setIndex(fi);g.userData.muros=mu;g.fino=fi;g.bajo=ba;g.medio=me;g.minimo=mi;return g;})();
// La misma cuenta en el sombreador: vértice de la planta curva, recortado al pedazo que se dibuja
const GPRISMA=`
attribute vec2 aEs,aRad;
vec4 radios(){float m=mod(aRad.y,16.);vec4 b=mod(floor(vec4(m)/vec4(1.,2.,4.,8.)),2.);return b*aRad.x;}
void prisma(vec3 pos,vec3 nor,vec3 cen,vec3 tam,vec3 pc,vec3 pt,out vec3 w,out vec3 no,out vec4 re){
  vec4 R=radios();bool ch=aRad.y>15.5;vec2 es=vec2(pos.x<0.?-1.:1.,pos.z<0.?-1.:1.),h=tam.xz*.5,mn=pc.xz-pt.xz*.5-cen.xz,mx=pc.xz+pt.xz*.5-cen.xz;
  float r=es.x<0.?(es.y<0.?R.x:R.z):(es.y<0.?R.y:R.w),t=aEs.x,k=aEs.y;w.y=pc.y+pos.y*pt.y;no=nor;re=vec4(0.);
  if(k>3.5){w.xz=pc.xz;vec2 q=abs(w.xz-cen.xz);re.w=5.;return;}
  vec2 lo=vec2(es.x>0.?mn.x:-mx.x,es.y>0.?mn.y:-mx.y),hi=vec2(es.x>0.?mx.x:-mn.x,es.y>0.?mx.y:-mn.y),C=h-r,u,n2;
  if(ch){float tt=clamp((t*${KP.toFixed(1)}-1.)/${(KP-2).toFixed(1)},0.,1.);u=C+r*vec2(1.-tt,tt);n2=t<.01?vec2(1.,0.):t>.99?vec2(0.,1.):vec2(.7071);}
  else{float a=t*1.5707963;n2=vec2(cos(a),sin(a));u=C+r*n2;}
  if(k<2.5&&k>.5){n2=k<1.5?vec2(1.,0.):vec2(0.,1.);u=k<1.5?vec2(h.x,C.y):vec2(C.x,h.y);}
  float fx=lo.x-C.x,fz=lo.y-C.y;
  if(u.x>hi.x){u.x=hi.x;n2=vec2(1.,0.);}else if(u.x<lo.x){u.x=lo.x;u.y=fx>0.?C.y+(ch?r-fx:sqrt(max(0.,r*r-fx*fx))):h.y;}
  if(u.y>hi.y){u.y=hi.y;n2=vec2(0.,1.);}else if(u.y<lo.y){u.y=lo.y;u.x=min(hi.x,fz>0.?C.x+(ch?r-fz:sqrt(max(0.,r*r-fz*fz))):h.x);}
  if(k<2.5&&k>.5)n2=k<1.5?vec2(1.,0.):vec2(0.,1.);
  w.xz=cen.xz+es*u;if(k<2.5)no=vec3(es.x*n2.x,0.,es.y*n2.y);
  // recorrido a lo largo del muro (s), largo del muro y tipo: 1 cara x, 2 cara z, 3 curva, 5 tapa
  if(k<.5){vec2 d=u-C;float La=ch?r*1.41421:r*1.5707963,s=ch?clamp(d.y/max(r,.001),0.,1.)*La:atan(max(d.y,0.),max(d.x,.0001))*r;re=vec4(s-La*.5,La,es.x*es.y,3.);}
  else if(k<1.5){float a=es.x>0.?R.y:R.x,b=es.x>0.?R.w:R.z;re=vec4(w.z-cen.z-(a-b)*.5,tam.z-a-b,1.,1.);}
  else if(k<2.5){float a=es.y>0.?R.z:R.x,b=es.y>0.?R.w:R.y;re=vec4(w.x-cen.x-(a-b)*.5,tam.x-a-b,1.,2.);}
  else re.w=5.;
}
`;
// ---------- Índice por celdas de 10 m: los choques y rayos solo miran lo que tienen cerca ----------
const TC=10,celdas=new Map(),grandes=[],claveC=(i,j)=>i*4096+j;
function enCeldas(b,pon){
  if(b.max.x-b.min.x>60||b.max.z-b.min.z>60){const k=grandes.indexOf(b);if(pon)k<0&&grandes.push(b);else if(k>=0)grandes.splice(k,1);return;}
  for(let i=Math.floor(b.min.x/TC),I=Math.floor(b.max.x/TC);i<=I;i++)for(let j=Math.floor(b.min.z/TC),J=Math.floor(b.max.z/TC);j<=J;j++){const k=claveC(i,j);let l=celdas.get(k);if(pon){if(!l)celdas.set(k,l=[]);l.push(b);}else if(l){const q=l.indexOf(b);if(q>=0)l.splice(q,1);}}
}
function cercanas(x0,x1,z0,z1,f){for(const b of grandes)f(b);for(let i=Math.floor(x0/TC),I=Math.floor(x1/TC);i<=I;i++)for(let j=Math.floor(z0/TC),J=Math.floor(z1/TC);j<=J;j++){const l=celdas.get(claveC(i,j));if(l)for(let k=0;k<l.length;k++)f(l[k]);}}
// ¿Hay alguna caja que cumpla f entre las que quedan cerca de t?
function algunaCerca(t,f){for(const b of grandes)if(f(b))return true;for(let i=Math.floor(t.min.x/TC),I=Math.floor(t.max.x/TC);i<=I;i++)for(let j=Math.floor(t.min.z/TC),J=Math.floor(t.max.z/TC);j<=J;j++){const l=celdas.get(claveC(i,j));if(l)for(let k=0;k<l.length;k++)if(f(l[k]))return true;}return false;}
// Esquina curva que manda en ese punto de la planta: devuelve su centro local y el radio, o null si es zona recta
const _esq={x:0,z:0,r:0,sx:1,sz:1};
function esquinaR(R,x,z){const lx=x-R.cx,lz=z-R.cz,sx=lx<0?-1:1,sz=lz<0?-1:1,bit=(sx>0?1:0)+(sz>0?2:0);if(!(R.m>>bit&1))return null;const ax=lx*sx-(R.hx-R.r),az=lz*sz-(R.hz-R.r);if(ax<=0||az<=0)return null;_esq.x=R.cx+sx*(R.hx-R.r);_esq.z=R.cz+sz*(R.hz-R.r);_esq.r=R.r;_esq.sx=sx;_esq.sz=sz;return _esq;}
const fueraR=(R,x,z,m=0)=>{const e=esquinaR(R,x,z);if(!e)return false;const a=Math.abs(x-e.x),b=Math.abs(z-e.z);return R.ch?a+b>e.r+m:a*a+b*b>(e.r+m)*(e.r+m);};
const contiene=(b,p)=>b.giro?b.containsPoint(p)&&contiene(b.giro.b,p.clone().sub(b.giro.c).applyQuaternion(b.giro.i)):b.containsPoint(p)&&!(b.red&&fueraR(b.red,p.x,p.z));
// Un pedazo que cae entero en la esquina recortada no existe
function vacioR(R,mn,mx){for(let q=0;q<4;q++){if(!(R.m>>q&1))continue;const sx=q&1?1:-1,sz=q&2?1:-1,x=sx>0?mn.x:mx.x,z=sz>0?mn.z:mx.z;const e=esquinaR(R,x,z);if(e&&e.sx===sx&&e.sz===sz&&fueraR(R,x,z,-.05))return true;}return false;}
const _cp=new V(),_cn=new V(),_gp=new V(),_go=new V(),_gd=new V();
function chocar(p,r){
  let normal=null;
  const prueba=b=>{
    if(p.x<b.min.x-r||p.x>b.max.x+r||p.y<b.min.y-r||p.y>b.max.y+r||p.z<b.min.z-r||p.z>b.max.z+r)return;
    if(b.giro){const G=b.giro,w=p;p=_gp.copy(w).sub(G.c).applyQuaternion(G.i);const n0=normal;normal=null;prueba(G.b);const n=normal;if(n){n.applyQuaternion(G.q);w.copy(p).applyQuaternion(G.q).add(G.c);normal=(n0||new V()).copy(n);}else normal=n0;p=w;return;}
    const q=b.clampPoint(p,_cp);let e=null;
    if(b.red){for(let k=0;k<3;k++){e=esquinaR(b.red,q.x,q.z);if(!e)break;const dx=q.x-e.x,dz=q.z-e.z;if(b.red.ch){const s=dx*e.sx+dz*e.sz-e.r;if(s<=1e-6)break;q.x-=e.sx*s/2;q.z-=e.sz*s/2;}else{const l=Math.hypot(dx,dz);if(l<=e.r+1e-6)break;q.x=e.x+dx*e.r/l;q.z=e.z+dz*e.r/l;}b.clampPoint(q,q);}}
    const n=_cn.copy(p).sub(q);let d=n.length();if(d>=r)return;
    if(d<1e-5){ // centro dentro: salir por la cara más cercana
      let min=1e9;n.set(0,0,0);
      for(const c of ['x','y','z'])for(const [lim,s] of [[b.min[c],-1],[b.max[c],1]]){if(b.fijo?c!=='y'||s<0:c==='y'&&s<0&&b.min.y<.5)continue;const t=Math.abs(p[c]-lim);if(t<min){min=t;n.set(0,0,0)[c]=s;}}
      if(b.red&&(e=esquinaR(b.red,p.x,p.z))){const dx=p.x-e.x,dz=p.z-e.z;if(b.red.ch){const t=(e.r-dx*e.sx-dz*e.sz)*.7071;if(t<min){min=t;n.set(e.sx*.7071,0,e.sz*.7071);}}else{const l=Math.hypot(dx,dz),t=e.r-l;if(l>.01&&t<min){min=t;n.set(dx/l,0,dz/l);}}}
      p.addScaledVector(n,min+r);
    }else{n.divideScalar(d);p.addScaledVector(n,r-d);}
    normal=normal||new V();normal.copy(n);
  };
  cercanas(p.x-r,p.x+r,p.z-r,p.z+r,prueba);return normal;
}
// Rayo contra una caja; con esquinas curvas afina la entrada contra el cilindro o el chaflán
// Caja que puede estar inclinada: por fuera se guarda su envoltura y dentro su forma exacta
function girarCaja(b,c,q,h,red){const l=new THREE.Box3(h.clone().negate(),h.clone());l.fijo=false;l.red=red||null;b.giro={c:c.clone(),q:q.clone(),i:q.clone().invert(),b:l};return b;}
function envoltura(h,q){const v=new V();for(const [x,y,z] of [[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1]]){const k=new V(h.x*x,h.y*y,h.z*z).applyQuaternion(q);v.x=Math.max(v.x,Math.abs(k.x));v.y=Math.max(v.y,Math.abs(k.y));v.z=Math.max(v.z,Math.abs(k.z));}return v;}
function rayoCaja(b,o,d,mejor){
  if(b.giro){const G=b.giro;return rayoCaja(G.b,_go.copy(o).sub(G.c).applyQuaternion(G.i),_gd.copy(d).applyQuaternion(G.i),mejor);}
  let a=0,z=mejor;
  for(let k=0;k<3;k++){const e=k===0?'x':k===1?'y':'z',de=d[e];
    if(Math.abs(de)<1e-8){if(o[e]<b.min[e]||o[e]>b.max[e])return -1;continue;}
    let t1=(b.min[e]-o[e])/de,t2=(b.max[e]-o[e])/de;if(t1>t2){const t=t1;t1=t2;t2=t;}
    if(t1>a)a=t1;if(t2<z)z=t2;if(a>z)return -1;}
  if(b.red&&a<mejor){const R=b.red,x=o.x+d.x*(a+1e-4),y=o.z+d.z*(a+1e-4),e=esquinaR(R,x,y);
    if(e&&fueraR(R,x,y)){const px=o.x-e.x,pz=o.z-e.z;let t;
      if(R.ch){const den=d.x*e.sx+d.z*e.sz;if(den>=-1e-6)return -1;t=(e.r-(px*e.sx+pz*e.sz))/den;}
      else{const A=d.x*d.x+d.z*d.z,B=px*d.x+pz*d.z,C=px*px+pz*pz-e.r*e.r,D=B*B-A*C;if(A<1e-9||D<0)return -1;t=(-B-Math.sqrt(D))/A;}
      if(t<a-1e-3||t>z)return -1;const hx=o.x+d.x*t,hz=o.z+d.z*t;if((hx-e.x)*e.sx<-1e-3||(hz-e.z)*e.sz<-1e-3)return -1;a=t;}}
  return a>1e-6&&a<mejor?a:-1;
}
function rayar(o,d,max=70){
  let mejor=max,quien=null;const ve=b=>{const t=rayoCaja(b,o,d,mejor);if(t>0){mejor=t;quien=b;}};
  for(const b of grandes)ve(b);
  let i=Math.floor(o.x/TC),j=Math.floor(o.z/TC);const si=d.x>0?1:-1,sj=d.z>0?1:-1,ax=Math.abs(d.x)>1e-8,az=Math.abs(d.z)>1e-8,di=ax?TC/Math.abs(d.x):1e9,dj=az?TC/Math.abs(d.z):1e9;
  let ti=ax?((d.x>0?(i+1)*TC:i*TC)-o.x)/d.x:1e9,tj=az?((d.z>0?(j+1)*TC:j*TC)-o.z)/d.z:1e9,t=0;
  for(let k=0;k<90&&t<mejor;k++){const l=celdas.get(claveC(i,j));if(l)for(let q=0;q<l.length;q++)ve(l[q]);if(ti<tj){t=ti;ti+=di;i+=si;}else{t=tj;tj+=dj;j+=sj;}}
  return quien&&{distance:mejor,point:o.clone().addScaledVector(d,mejor),caja:quien};
}
// Normal de la cara que recibió el rayo
function caraDe(w,d){if(w.caja.giro){const G=w.caja.giro;return caraDe({caja:G.b,point:w.point.clone().sub(G.c).applyQuaternion(G.i)},d.clone().applyQuaternion(G.i)).applyQuaternion(G.q);}const b=w.caja,q=w.point,n=new V();if(b.red&&Math.abs(q.y-b.min.y)>.002&&Math.abs(q.y-b.max.y)>.002){const e=esquinaR(b.red,q.x,q.z);if(e){const dx=q.x-e.x,dz=q.z-e.z,l=Math.hypot(dx,dz);if(b.red.ch?Math.abs(dx*e.sx+dz*e.sz-e.r)<.02:Math.abs(l-e.r)<.02)return b.red.ch?n.set(e.sx*.7071,0,e.sz*.7071):n.set(dx/l,0,dz/l);}}
  let mj=1e9;for(const e of ['x','y','z'])for(const [li,s] of [[b.min[e],-1],[b.max[e],1]]){if(d[e]*s>=0)continue;const k=Math.abs(q[e]-li);if(k<mj){mj=k;n.set(0,0,0)[e]=s;}}return n;}
const LUCES=new Set(['#ff4fd8','#39d5ff','#ffe14f','#7dff6a','#ffe9a3','#fff0b8','#fff6d8','#ff3344']); // adornos que brillan solos
// ---------- Material de la ciudad ----------
const SOLOV=`
#ifdef SOLO
float solo(vec3 o){float a=1.-step(.5,abs(uW[0].x-SOLO)),b=1.-step(.5,abs(uW[1].x-SOLO));if(uModo>-.5)return uModo<.5?a:b;if(uFr.w<.5)return a;float g=smoothstep(-1.,11.,uFr.w-distance(o,uFr.xyz));return mix(a,b,g)*(1.+.35*sin(g*3.1416));}
#endif
`;
// Cada clase de superficie compila solo lo suyo. FACH: 0 sin fachada · 1 a 7 pisos altos de ese estilo · 10 planta baja con vitrina · 16 planta baja
// del ladrillo · 20 y 21 lo que está lejos, con fachada y sin ella · 30 todo junto (piezas que caen, miniaturas y el paso de un universo a otro). QUIETO: un solo universo a la vista
const VCIUDAD=`#ifdef LOTE
attribute vec3 aPc,aPt,aCo;
#define instanceMatrix mat4(aPt.x,0.,0.,0.,0.,aPt.y,0.,0.,0.,0.,aPt.z,0.,aPc,1.)
#define instanceColor aCo
#define USE_INSTANCING_COLOR
#endif
attribute vec4 aTipo;attribute vec3 aCen,aTam;uniform vec4 uFr;uniform float uT,uModo;varying vec3 vP,vN,vC,vL,vS,vQ,vNl;flat varying vec4 vT;
#ifdef MINI
uniform mat4 uMini;
#endif
#ifdef HOJAS
varying vec2 vU;
#endif
#ifdef SOLO
uniform vec4 uW[2];
#endif
#ifdef RED
varying vec4 vRe;flat varying vec4 vRr;flat varying float vCh;
`+GPRISMA+`
#endif
`+SOLOV+`void main(){vN=normal;vL=position;vT=aTipo;vC=vec3(1.);
#ifdef USE_INSTANCING_COLOR
  vC=instanceColor;
#endif
  vec4 po=vec4(position,1.);
  #ifdef SOLO
  po.xyz*=solo(instanceMatrix[3].xyz)*smoothstep(RAD,RAD*.85,distance(instanceMatrix[3].xyz,cameraPosition));
  #endif
  vP=(instanceMatrix*po).xyz;vS=aTam;vNl=normal;
  #ifdef RED
  prisma(position,normal,aCen,aTam,instanceMatrix[3].xyz,vec3(instanceMatrix[0][0],instanceMatrix[1][1],instanceMatrix[2][2]),vP,vN,vRe);vNl=vN;vRr=radios();vCh=step(15.5,aRad.y);
  #endif
  #ifdef CAIDA
  vec3 ta=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec3 of=vec3(aTipo.z,0.,aTipo.w);vQ=aCen+position*ta;vL=position;vS=ta;vN=normalize(mat3(instanceMatrix)*(normal/ta));
  #else
  vQ=vP;vL=(vP-aCen)/aTam;
  #endif

  #ifdef HOJAS
  vU=uv;vL=position;vP.xz+=sin(uT*1.3+vP.zx*.7+vP.y)*.05*min(vS.y,3.);vP.y+=sin(uT*2.1+vP.x*3.+vP.z*2.)*.018;vN=normal;
  #endif
  #ifdef MINI
  vP=(uMini*vec4(vP,1.)).xyz;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
let FCIUDAD=`#ifndef FACH
#define FACH 30
#endif
#if FACH==20||FACH==21
#define LEJOS
#define LETRA(a,b) .4
#else
#define LETRA(a,b) letra(a,b)
#endif
#if FACH==0||FACH==21
#define HAYF false
#else
#define HAYF (vT.y>.5)
#endif
#if FACH==6||FACH>=16
#define E6 (e==6)
#else
#define E6 false
#endif
`+LUZ+`uniform vec2 mNu;uniform float uMar;varying vec3 vP,vN,vC,vL,vS,vQ,vNl;flat varying vec4 vT;uniform vec4 uA[${NT*2}],uB[${NT*2}],uC[${NT*2}];uniform sampler2D uSup,uSu2;
#ifdef MINI
uniform float uFan,uEs;uniform mat3 uRo;
#endif
#ifdef HOJAS
varying vec2 vU;
#endif
#ifdef RED
varying vec4 vRe;flat varying vec4 vRr;flat varying float vCh;
float sdR(vec2 p,vec2 h){float r=p.x<0.?(p.y<0.?vRr.x:vRr.z):(p.y<0.?vRr.y:vRr.w);vec2 d=abs(p)-h+r;if(vCh>.5&&d.x>0.&&d.y>0.)return (d.x+d.y-r)*.7071;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
#endif
// Estilos: 1 clásico 2 muro cortina 3 bandas 4 brutalista 5 art déco 6 arcos 7 balcones 8 clásico sin vitrinas · [ancho de celda, planta, medio ancho, medio alto] y [centro, radio, hondo, junquillo]
const vec4 VA[9]=vec4[9](vec4(1.),vec4(2.05,3.2,.56,.86),vec4(1.5,4.,.715,1.58),vec4(3.2,3.9,1.56,.86),vec4(3.3,3.7,1.14,1.08),vec4(2.4,3.6,.62,1.36),vec4(2.35,4.,.64,1.32),vec4(3.6,3.2,1.42,1.18),vec4(2.05,3.2,.56,.86));
const vec4 VB[9]=vec4[9](vec4(0.),vec4(.50,.02,.17,0.),vec4(.43,.0,.05,1.),vec4(.48,.0,.16,2.),vec4(.50,.20,.60,4.),vec4(.47,.0,.30,5.),vec4(.47,.0,.24,0.),vec4(.43,.02,.22,5.),vec4(.50,.02,.17,0.));
const int GLI[12]=int[](115,144,47,95,67,79,63,51,83,128,55,121);
float letra(vec2 u,float s){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;int k=GLI[int(clamp(floor(fract(s*17.31)*12.),0.,11.))];bool up=u.y>.5;float g=.21,l=0.;
  if((k&(up?1:2))!=0)l=max(l,step(u.x,g));if((k&(up?4:8))!=0)l=max(l,step(1.-g,u.x));if((k&16)!=0)l=max(l,step(1.-g*.72,u.y));if((k&32)!=0)l=max(l,step(abs(u.y-.52),g*.36));if((k&64)!=0)l=max(l,step(u.y,g*.72));if((k&128)!=0)l=max(l,step(abs(u.x-.5),g*.5));return l;}
float vano(vec2 p,vec2 h,float r,float arco){if(arco>.5&&p.y>h.y-h.x)return length(p-vec2(0.,h.y-h.x))-h.x;vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec4 ruta(vec2 p){return texture(uMat,vec3(p,27.));}
void main(){
  #ifdef HOJAS
  vec4 hj=vec4(1.);float rp=1.;if(vU.x>-.5){rp=max(1.,floor(vS.x/2.7));vec2 uu=vec2(fract(vU.x),vU.y)*rp;hj=textureGrad(uMat,vec3(fract(uu),19.),dFdx(vU)*rp,dFdy(vU)*rp);if(hj.w<.42)discard;}
  #endif
  vec3 P=vP,v=cameraPosition-P;float ds=length(v),dr=ds,py=P.y;v/=ds;vec3 vw=v;
  #ifdef MINI
  v=v*uRo;
  if(uFan>0.&&fract(vP.y*22.-uT*.7)<uFan)discard;ds/=uEs;py=vQ.y;
  #endif
  
  #ifdef QUIETO
  int m=0;
  #else
  int m=ranura(P);
  #ifdef PASO
  if(mNu[m]>.5)discard;
  #endif
  #endif
  int ty=int(vT.x+.5),j=m*${NT}+ty;float es=uW[m].x;
  vec4 A=uA[j],B=uB[j],C=uC[j];vec3 N=normalize(vN),aN=abs(normalize(vNl)),T,Q;vec2 q;
  if(aN.y>.6){q=vQ.xz;T=vec3(1,0,0);Q=vec3(0,0,1);}else if(aN.x>aN.z){q=vQ.zy;T=vec3(0,0,1);Q=vec3(0,1,0);}else{q=vQ.xy;T=vec3(1,0,0);Q=vec3(0,1,0);}
  #ifdef RED
  if(vRe.w<4.){q=vec2(vRe.x+vRe.w*7.3+vRe.z*2.1,vQ.y);T=vRe.w<1.5?vec3(0,0,1):vRe.w<2.5?vec3(1,0,0):normalize(vec3(-N.z,0.,N.x)*vRe.z+1e-5);Q=vec3(0,1,0);}
  #ifdef BARANDA
  {float yb=(vL.y+.5)*vS.y,g2=fwidth(yb),ba=abs(fract(vRe.x/.15+.5)-.5)*.15,f2=fwidth(vRe.x);bool ri=yb>vS.y-.07||yb<.05;if(!ri&&(f2>.05?abs(yb-vS.y*.5)>.05:ba>.014+f2*.3))discard;}
  #endif
  #endif
  bool pared=aN.y<.5;if(ty==4||ty==5){vec2 sz=aN.x>.6?vS.zy:aN.y>.6?vS.xz:vS.xy;if(sz.x>sz.y){q=q.yx;vec3 z=T;T=Q;Q=z;}}
  // distancia al canto de la caja: bisel, desgaste y contornos
  vec3 bd=(.5-abs(vL))*vS;float borde=aN.x>.6?min(bd.y,bd.z):aN.y>.6?min(bd.x,bd.z):min(bd.x,bd.y),fw=fwidth(borde);
  float hondo=aN.x>.6?bd.x:aN.y>.6?bd.y:bd.z;
  #ifdef RED
  {float sr=-sdR(vL.xz*vS.xz,vS.xz*.5);if(vRe.w<4.){borde=bd.y;hondo=sr-max(vRr.x,max(vRr.y,max(vRr.z,vRr.w)))*.05;}else{borde=sr;hondo=bd.y;}fw=fwidth(borde);}
  #endif
  
  #ifdef LEJOS
  const bool corte=false;
  #else
  bool corte=vT.z>.5&&hondo>.035;
  #endif
  if(corte)borde=9.;
  bool tro=ty==4&&distance(vC,vec3(.42,.29,.169))<.03;if(tro)B.xy=vec2(14.,.62);vec4 t=texture(uMat,vec3(q*B.y,B.x));vec3 cro=texture(uTin,vec3(q*B.y,B.x)).rgb*2.;vec4 g=ruta(q*.043+.17);
  float hb=t.z,ma=t.w;vec3 col=aLin(vC);col=mix(col,A.rgb*mix(vec3(1.),col/(dot(col,vec3(.33))+.12),.28),A.a);
  float ru=clamp(B.z*(.72+.56*ma),.03,1.),me=B.w,ao=1.;vec3 em=vec3(0.);
  col*=(.42+hb*1.35)*mix(vec3(1.),cro,es==5.?.35:.9);col*=.74+g.z*.6;vec4 fino=vec4(.5);float cer=1.-smoothstep(3.,13.,ds);
  #ifdef LEJOS
  cer=0.;
  #else
  if(cer>0.){fino=texture(uMat,vec3(q*B.y*5.3+g.xy*.4,ty==4||(es==6.&&ty==12)?14.:ty==5||ty==13?13.:(B.x==5.||B.x==11.||B.x==12.||B.x==27.||B.x==20.)?27.:B.x));col*=1.+(fino.z-.44)*(ty==2?.6:1.1)*cer;ru=clamp(ru+(fino.w-.6)*.35*cer,.03,1.);}
  #endif
  vec3 n=N;vec2 nt=(t.xy*2.-1.)*C.x*(1.-smoothstep(14.,46.,ds))+(fino.xy*2.-1.)*C.x*(ty==2?.18:.42)*cer;
  if(vT.z>.5){float w=.055,k=(1.-smoothstep(0.,w,borde))*(1.-smoothstep(w*.4,w*1.5,fw));
    vec3 o=aN.x>.6?(bd.y<bd.z?vec3(0,sign(vL.y),0):vec3(0,0,sign(vL.z))):aN.y>.6?(bd.x<bd.z?vec3(sign(vL.x),0,0):vec3(0,0,sign(vL.z))):(bd.x<bd.y?vec3(sign(vL.x),0,0):vec3(0,sign(vL.y),0));
    #ifdef RED
    o=vRe.w<4.?vec3(0,sign(vL.y),0):normalize(vec3(vL.x*vS.x,0.001,vL.z*vS.z));
    #endif
    float me2=smoothstep(.30,.62,fino.z*.6+g.z*.5);n=normalize(n+o*k*.7*(.35+.65*me2));if(es!=4.&&es!=5.){col*=mix(.84,1.26,me2)*k+1.-k;ru=mix(ru,.9,k*.6);}}
  if(corte){ // interior expuesto: losas de concreto, habitaciones y varillas
    vec4 k=texture(uMat,vec3(q*.55,es==3.?6.:es==2.?24.:1.));vec3 cr=mix(vec3(.30,.28,.26),A.rgb,.45+.3*step(.5,es))*(.35+k.z*1.1);float h=HAYF&&pared?fract(vQ.y/4.):0.;float lo=smoothstep(.40,.34,abs(h-.02))+smoothstep(.93,.96,h);
    if(HAYF&&pared){vec2 c=vec2(floor(q.x/3.),floor(vQ.y/4.));float a2=azar(c+3.);vec3 cu=mix(vec3(.30,.22,.16),vec3(.16,.20,.24),a2)*(.35+.5*k.z)*(.5+.5*smoothstep(.0,.5,abs(fract(q.x/3.)-.5)));cr=mix(cu,cr,clamp(lo,0.,1.));cr=mix(cr,vec3(.10,.06,.04),step(.86,fract(q.x*2.4))*step(.1,lo)*step(k.z,.55)*.8);}
    col=cr;ru=.92;me=0.;nt=(k.xy*2.-1.)*1.4*(1.-smoothstep(14.,46.,ds));ao*=.72;if(es==4.){col=vec3(.01,.02,.035);em+=uBri[m]*smoothstep(.62,.9,texture(uMat,vec3(q*.5,12.)).w)*.9;}if(es==5.)col=mix(A.rgb,aLin(vC),1.-A.a)*.38;}
  if(pared)ao*=mix(.52,1.,smoothstep(0.,2.6,py+g.z*.8));
  if(pared&&!corte&&es!=4.&&es!=5.&&(ty<2||ty==10||ty==12)){vec4 ch=ruta(vec2(q.x*.55,q.y*.035)+vT.w);float hi=(.5-vL.y)*vS.y,su=smoothstep(.46,.72,ch.z)*exp(-hi*.22)*.42+smoothstep(.50,.30,ch.w*.5+g.z*.5)*smoothstep(5.,.0,py)*.34;col*=1.-su*(es==2.?.4:1.);col=mix(col,col*vec3(1.07,1.,.88),smoothstep(.45,.75,g.w)*.6);ru=mix(ru,.95,su*.6);}
  float mb=corte?0.:max(0.,C.y);
  if(mb>0.){float w=es==3.?smoothstep(.12,.95,ma):smoothstep(.45,.95,ma);em+=(es==3.?mix(vec3(.30,.012,.0),mix(vec3(.85,.10,.004),vec3(1.,.34,.05),smoothstep(.72,1.,w)),smoothstep(.15,.75,w))*w:uBri[m]*w)*mb*(.65+.35*sin(uT*1.1+P.x*.35+P.z*.27))*(es==3.?smoothstep(26.,-2.,P.y+g.z*9.)*.95+.08:1.);}
  // ---------- fachadas: ocho gramáticas de ventana, con vano profundo, marco, vidrio y habitación detrás ----------
  float vid=0.;
  #if FACH>0&&FACH!=21
  if(vT.y>.5&&pared&&!corte){
    #if FACH<10
    const int e=FACH;
    #elif FACH==16
    const int e=6;
    #else
    int e=int(vT.y+.5);
    #endif
    vec4 a1=VA[e],b1=VB[e];
    #ifdef RED
    float Lw=floor(vRe.y*100.+.5)*.01,sw=vRe.x,cara=floor(vRe.w+.5)+floor(vRe.z+1.5)*4.;
    #else
    float Lw=aN.x>.6?vS.z:vS.x,sw=aN.x>.6?vL.z*vS.z:vL.x*vS.x,cara=aN.x>.6?1.:2.;
    #endif
    float H=vS.y,yl=(vL.y+.5)*H,mg=min(.34,Lw*.06),nc=floor((Lw-2.*mg)/a1.x+.35),y0=vQ.y-yl<.6&&H>4.4?4.2:0.,nf=max(1.,floor((H-y0+.25)/a1.y)),fh=(H-y0)/nf,cw=(Lw-2.*mg)/max(nc,1.);
    
    #if FACH<10
    const bool tienda=false;
    #elif FACH<20
    const bool tienda=true;
    #else
    bool tienda=yl<y0&&e!=8;
    #endif
    vec2 bw=fwidth(q),p,h,id;float aa=max(bw.x,bw.y)*.75+.003,rad=b1.y,dep=b1.z,arco=0.;int tp=int(b1.w+.5);
    if(tienda){float n2=max(1.,floor((Lw-.5)/4.3+.35)),c2=(Lw-.5)/n2,x=(sw+Lw*.5-.25)/c2;id=vec2(floor(x),90.);p=vec2((fract(x)-.5)*c2,yl-1.80);h=vec2(c2*.5-.24,1.30);rad=.02;dep=.24;tp=3;if(Lw<2.4)h=vec2(-1.);}
    else{vec2 c=vec2((sw+Lw*.5-mg)/cw,(yl-y0)/fh);id=floor(c);p=vec2((fract(c.x)-.5)*cw,(fract(c.y)-b1.x)*fh);h=a1.zw*vec2(cw/a1.x,fh/a1.y);if(nc<.5||id.x<0.||id.x>=nc||yl<y0)h=vec2(-1.);arco=E6||(es==1.&&e!=2&&e!=3)?1.:0.;}
    if(es==7.&&!tienda){rad=min(h.x,h.y)*.55;}else if(es==6.&&!tienda&&arco<.5)rad=max(rad,min(h.x,h.y)*.22);
    if(h.x>0.){
      float az=azar(id+floor(vT.w*50.)+cara*3.),ed=dep*(1.-smoothstep(14.,42.,ds)),lejos=smoothstep(.22,.85,aa/h.x);vec2 vt=vec2(dot(v,T),dot(v,Q))/max(dot(v,N),.18),p2=p-vt*ed;
      float d1=vano(p,h,rad,arco),d2=vano(p2,h,rad,arco),vi=1.-smoothstep(-aa,aa,d1),vd=vi*(1.-smoothstep(-aa,aa,d2+.045));
      // junquillos del vidrio según el estilo
      float gr=.022+aa*.4,ju=tp==0?min(abs(p2.x),abs(p2.y-h.y*.35)):tp==1?abs(p2.y+h.y*.42):tp==2?min(abs(p2.x),9.):tp==3?abs(abs(p2.x)-h.x*.33):tp==5?abs(p2.x):9.,pal=(1.-smoothstep(gr-aa*.5,gr+aa*.5,ju))*(es==4.?0.:1.);
      vec3 marco=es==1.?vec3(.40,.31,.20):es==3.?vec3(.035):es==5.?vec3(1.):es==6.?vec3(.17,.12,.07):es==7.?vec3(.34,.27,.40):es==2.?vec3(.52,.60,.68):tp==0||arco>.5?vec3(.42,.40,.37):vec3(.10,.11,.125);
      if(e==2&&!tienda){float sp=step(abs(p.x),h.x)*step(h.y,abs(p.y))*(1.-lejos);col=mix(col,A.rgb*.10+vec3(.012,.018,.024),sp);ru=mix(ru,.16,sp);me=mix(me,.35,sp);nt*=1.-sp;float mt=1.-max(sp,vi);col=mix(col,vec3(.20,.21,.23),mt*.8);me=mix(me,.8,mt*.7);ru=mix(ru,.36,mt*.7);}
      if(e==5&&!tienda){float re=1.-smoothstep(-aa,aa,abs(p.x)-h.x),sp=re*(1.-vi);col=mix(col,col*.32+vec3(.02,.016,.010),sp);me=mix(me,.7,sp*.8);ru=mix(ru,.42,sp);nt*=1.-sp;n=normalize(n+T*sign(p.x)*sp*sin(p.x*42.)*.35*(1.-lejos));ao*=1.-sp*.28*smoothstep(h.x*.5,h.x,abs(p.x));}
      if(e==4&&!tienda){float ho=(1.-smoothstep(.0,.05+aa,d1))*(1.-vi);n=normalize(n+(T*sign(p.x)*step(abs(p.y)/h.y,abs(p.x)/h.x)+Q*sign(p.y)*step(abs(p.x)/h.x,abs(p.y)/h.y))*ho*.5);}
      if((e==3||e==4)&&!tienda){float ju2=1.-smoothstep(.018,.03+aa,abs(fract((yl-y0)/fh+.5)-.5)*fh);col*=1.-ju2*.45*(1.-lejos);}
      float tr=E6&&!tienda?0.:e==1||E6||e==8||arco>.5?(1.-smoothstep(.10-aa,.10+aa,d1))*(1.-vi):(1.-smoothstep(.035-aa,.035+aa,d1))*(1.-vi)*step(e==2||e==5?1.:0.,0.);
      col=mix(col,marco,tr);ru=mix(ru,.5,tr);nt*=1.-tr;n=normalize(n+(T*sign(p.x)*step(abs(p.y)-h.y,abs(p.x)-h.x)+Q*sign(p.y)*step(abs(p.x)-h.x,abs(p.y)-h.y))*tr*.35*(1.-lejos));
      float hu=vi*(1.-vd),fo=smoothstep(.02,-.10,d2);col=mix(col,marco*mix(.62,1.,fo*pal),hu);ru=mix(ru,.55,hu);me=mix(me,0.,hu);nt*=1.-vi;ao*=1.-hu*.42*step(.03,ed);
      col=mix(col,marco,vd*pal);vd*=1.-pal;
      if(E6){vid=vi*(tienda?1.:.9);em*=1.-vi;if(!tienda&&lejos<.98){ // edificio comun: arco de dovelas con clave, jambas a soga y tizon, alfeizar y chorreado
        float cd=1.-lejos,ya=p.y-h.y+h.x,ar=step(0.,ya),an=atan(p.x,max(ya,.0001)),kb=ar>.5?an*6.6+.5:p.y/.31,bk=floor(kb),fk=abs(fract(kb)-.5),cl=ar*step(abs(an),.076),wd=ar>.5?.19+.09*cl:.12+.09*step(.5,fract(bk*.5)),ab=-h.y-p.y,
          pi=(1.-smoothstep(wd-aa,wd+aa,d1))*(1.-vi)*step(ab,0.),jp=1.-smoothstep(.5-(.035+aa*.6)*(ar>.5?1.4:1.),.5,fk)*.55,vb=azar(vec2(bk+ar*40.,floor(az*97.)));
        vec3 pd=marco*(.62+hb*.62)*(.84+.32*vb)*mix(1.,1.16,cl);
        float al=(1.-smoothstep(h.x+.20-aa,h.x+.20+aa,abs(p.x)))*step(0.,ab)*(1.-smoothstep(.17-aa,.17+aa,ab)),so=step(.17,ab)*(1.-smoothstep(h.x+.10,h.x+.24,abs(p.x)));
        vec4 cq=ruta(vec2(q.x*.9+az,q.y*.05));float ch=so*exp(-(ab-.17)*1.5)*smoothstep(.40,.70,cq.z+.22*smoothstep(h.x*.55,h.x+.12,abs(p.x)))*cd;
        col*=1.-ch*(es==5.?.0:es==2.?.25:.62);ru=mix(ru,.95,ch*.7);ao*=1.-so*exp(-(ab-.17)*9.)*.55*cd;
        float sc=(1.-fract((yl-y0)/fh))*fh-.10;ao*=1.-.50*exp(-max(sc,0.)*5.5)*cd; // sombra bajo la moldura de cada planta
        if(es!=4.){col=mix(col,pd*jp,pi);col=mix(col,marco*(.70+hb*.62)*mix(.72,1.12,smoothstep(.15,.02,ab)),al);float pz=max(pi,al);ru=mix(ru,.72,pz);me*=1.-pz;nt*=1.-pz*.45;em*=1.-pz;
          vec2 rd=ar>.5?normalize(vec2(p.x,ya)+1e-4):vec2(sign(p.x),0.);n=normalize(n+(T*rd.x+Q*rd.y)*pi*(smoothstep(wd-.045,wd,d1)*.9-smoothstep(.035,.0,d1)*.7)*cd+Q*al*(smoothstep(.05,.0,ab)*.9-smoothstep(.11,.17,ab)*.8)*cd);}
        else em+=uBri[m]*((1.-smoothstep(.012,.03+aa,abs(d1-.03)))*.75+al*.35);
        col*=mix(1.,mix(.80,1.17,smoothstep(.34,.66,ruta(q*.115+vT.w*7.).z)),(1.-max(pi,al))*(1.-vi)*(es==5.?0.:1.)); // paños de ladrillo de distinta hornada
      }}
      // luz de adentro
      float lz=e==2||e==3?azar(vec2(id.y+floor(vT.w*90.),3.+cara*0.)):az,on=tienda?1.:step(es==2.?.70:es==4.?.8:e==2||e==3?.42:.56,mix(lz,az,e==2||e==3?.28:1.)),fr=step(.88,az);
      vec3 tib=mix(vec3(1.,.55,.2),vec3(1.,.78,.45),fract(az*37.));tib=mix(tib,vec3(.42,.66,1.),max(fr,e==2||e==3?.45*step(.5,fract(lz*17.)):0.));
      if(es==1.)tib=mix(tib,.5+.5*cos(6.28*(vec3(0.,.33,.67)+fract(az*17.)+floor(p2.x*2.)*.21+floor(p2.y*1.6)*.29)),.26);
      if(es==3.)tib=vec3(1.,.22,.03);if(es==4.)tib=uBri[m];if(es==6.)tib=mix(vec3(1.,.60,.24),vec3(.55,1.,.60),step(.88,az)*.6);if(es==7.)tib=mix(vec3(.55,.95,.80),vec3(1.,.62,.80),step(.6,fract(az*23.)));if(tienda)tib=es==3.?vec3(.85,.26,.06)*.55:es==4.?mix(uBri[m],vec3(.9,.2,.7),step(.6,fract(az*7.)))*.30:mix(vec3(1.,.74,.46),tib,.4)*.92;
      vec3 dentro=tib*.75;
      #if defined(CUARTO)&&FACH!=20
      if(ds<36.&&es!=4.&&(es!=5.||tienda)){vec2 f=clamp(p2/h*.5+.5,0.,1.);vec3 o=vec3(f,0.),r=vec3(dot(-v,T)/(2.*h.x+.2),dot(-v,Q)/(2.*h.y+.3),max(dot(v,N),.05)/(tienda?4.2:3.)),k=(step(vec3(0.),r)-o)/r;k.z=1./r.z;float hh=min(k.x,min(k.y,k.z));vec3 w=o+r*hh;
        float lu=.30+1.0*exp(-length(w-vec3(.5,.98,.45))*2.0);vec3 pa=vec3(.52,.47,.41)+.13*cos(6.28*(vec3(0.,.35,.6)+fract(az*7.)));
        if(k.y<=hh+1e-4)pa=r.y>0.?vec3(.72):vec3(.30,.20,.12)*(.8+.4*step(.5,fract(w.x*6.)));
        if(tienda&&w.z<=.97&&k.x<=hh+1e-4){vec2 s2=vec2(w.z*8.,w.y*5.);vec2 ic=floor(s2);float ih=azar(ic+az*7.);vec3 ip=fract(vec3(ih*7.1,ih*13.7,ih*23.3));ip=mix(vec3(dot(ip,vec3(.33))),ip,.42)*.75+.08;pa=mix(pa*mix(.8,.38,step(fract(s2.y),.10)),ip,step(.10,fract(s2.y))*step(fract(s2.y),.38+.5*fract(ih*31.))*step(.10+.12*fract(ih*17.),fract(s2.x))*step(w.y,.84)*step(.08,w.z)*.92);}
        if(w.z>.97){float mu=step(w.y,.30+.30*step(.5,fract(floor(w.x*4.)*.37+az*9.)));pa=mix(pa,vec3(.09,.07,.06)+.10*fract(vec3(floor(w.x*4.)*.31,floor(w.x*4.)*.57,az)*7.),mu*.85);pa=mix(pa,.25+.5*fract(vec3(az*31.,az*17.,az*53.)),step(abs(w.x-.62),.11)*step(abs(w.y-.64),.10)*(tienda?0.:1.));if(tienda){vec2 s2=vec2(w.x*11.,w.y*5.),ic=floor(s2);float ih=azar(ic+az*5.);vec3 ip=fract(vec3(ih*7.1,ih*13.7,ih*23.3));ip=mix(vec3(dot(ip,vec3(.33))),ip,.42)*.8+.08;pa=mix(pa*mix(.85,.38,step(fract(s2.y),.10)),ip,step(.10,fract(s2.y))*step(fract(s2.y),.38+.5*fract(ih*31.))*step(.10+.12*fract(ih*17.),fract(s2.x))*step(w.y,.84)*.92);}}
        dentro=mix(tib*pa*lu*1.8,tib*.6,smoothstep(20.,36.,ds));}
      #endif
      float cor=tienda?0.:step(.62,fract(az*91.))*(1.-smoothstep(h.y*(.9-1.5*fract(az*13.))-aa,h.y*(.9-1.5*fract(az*13.))+aa,-p2.y+h.y*.0));dentro=mix(dentro,tib*vec3(.62,.57,.50)*(.75+.12*sin(p2.x*60.)*(1.-smoothstep(6.,14.,ds))),cor*.85); // cortinas a media altura
      vec3 cris=e==2||e==3?mix(vec3(.030,.048,.060),A.rgb*.12,.3):vec3(.012,.017,.026);
      col=mix(col,cris,vd);ru=mix(ru,e==2||e==3?.17:.10,vd);me=mix(me,e==2?.42:e==3?.25:.0,vd);if(E6&&es!=4.&&es!=3.&&es!=5.)dentro*=min(1.,(tienda?.30:.42)+(tienda?.95:.85)*dot(dentro,vec3(.33)))*(tienda?.86:1.);em+=dentro*vd*on*(es==5.?.95:1.12);
      if(E6&&es!=5.&&es!=4.){vec2 ho=vec2(tienda?floor((p2.x/h.x+1.)*1.5):step(0.,p2.x),tienda?0.:step(h.y*.35,p2.y));vec2 gi=vec2(azar(ho+az*31.),azar(ho+az*57.+3.))-.5;float lu2=tienda?.10:mix(.30,.13,on);col=mix(col,vec3(.86,.95,1.)*lu2,vd);me=mix(me,.92,vd);ru=mix(ru,.045,vd);n=normalize(n+(T*gi.x*.07+Q*(gi.y*.05+.015*sin(p2.x*5.+az*20.)))*vd);}
      if(!tienda&&on<.5)em+=vd*cor*tib*.02;
      if(lejos>0.){vec3 med=mix(col,vec3(.05),.25);em=mix(em,em+tib*.05*on*0.,lejos);}
      if(tienda){float ro=(1.-smoothstep(-aa,aa,abs(yl-3.52)-.27))*(1.-smoothstep(-aa,aa,abs(p.x)-h.x)),lx=p.x*sign(dot(cross(vec3(0.,1.,0.),N),T))/.205,li=floor(lx),lm=1.-smoothstep(.016,.045,aa),le=(abs(p.x)<h.x*(.40+.26*fract(az*5.))&&azar(vec2(li,az*61.))>.15)?mix(.40*step(abs(yl-3.52),.13),LETRA(vec2((lx-li)*1.36-.18,(yl-3.52)/.26+.5),azar(vec2(li+7.,az*91.))),lm):0.;vec3 cr2=.5+.5*cos(6.28*(vec3(.0,.33,.67)+fract(az*11.)));
        col=mix(col,cr2*.10+.015,ro);ru=mix(ru,.4,ro);me=mix(me,0.,ro);nt*=1.-ro;em+=mix(vec3(1.,.95,.85),cr2,.55)*ro*le*(es==0.||es==4.||es==7.?1.5:es==5.?.7:.35);float zo=1.-smoothstep(.40-aa,.40+aa,yl);col=mix(col,vec3(.05,.052,.058),zo*.8);ru=mix(ru,.6,zo);
        #ifndef LEJOS
        if(E6&&lejos<.98){float cd=1.-lejos,ax=abs(p.x),xp=(p.x+h.x*.665)/(h.x*.335),pu=step(abs(xp),1.)*step(1.2,h.x)*step(yl,2.62),bo=abs(ro-.5)*2.;
          em*=1.-max(ro*(1.-le),step(yl,.5)*step(ax,h.x));float mr=ro*max(smoothstep(.215,.245,abs(yl-3.52)),smoothstep(h.x-.06,h.x-.03,ax))*cd;col=mix(col,es==5.?vec3(1.):marco*1.25,mr);em*=1.-mr;col*=1.-ro*(1.-mr)*.45*smoothstep(3.30,3.75,yl);
          vec3 md=es==5.?cr2*.55:mix(cr2,vec3(dot(cr2,vec3(.33))),.35)*.085+.012;float de=max(abs(xp)*h.x*.335-(h.x*.335-.15),max(yl-2.36,.78-yl)),ho=pu*step(.10,yl)*smoothstep(-aa,aa,de); // puerta de madera con vidrio
          float fi=.88+.24*fract(sin(floor(p.x*46.)*12.9)*43.)*(.6+.4*sin(yl*3.+floor(p.x*46.)));col=mix(col,md*1.5*fi,ho);nt*=1.-ho;me=mix(me,0.,ho);ru=mix(ru,.40,ho);em*=1.-ho;float ta=pu*(1.-smoothstep(.0,.02+aa,abs(max(abs(xp)*h.x*.335-(h.x*.335-.26),abs(yl-.44)-.20))));col*=1.-ta*.55*cd;col*=1.-pu*(1.-smoothstep(.0,.018+aa,h.x*.335*(1.-abs(xp))))*.7*cd;
          float ti=pu*(1.-smoothstep(.016,.024+aa,abs(xp-.62)*h.x*.335))*step(abs(yl-1.12),.30);col=mix(col,vec3(.75,.60,.32),ti);me=mix(me,.45,ti);ru=mix(ru,.32,ti);nt*=1.-ti;em*=1.-ti;
          float zc=(1.-pu)*(1.-smoothstep(.50-aa,.50+aa,yl))*(1.-smoothstep(h.x+.02,h.x+.03+aa,ax)),mo=smoothstep(.02,.0,abs(abs(yl-.27)-.15))*step(fract(p.x/.9+.5),.94)+smoothstep(.015,.0,abs(fract(p.x/.9+.5)-.5-.47)*.9);col=mix(col,es==4.?col:md*1.35,zc);nt*=1.-zc*(es==4.?0.:1.);ru=mix(ru,.46,zc);col*=1.-zc*min(mo,1.)*.45*cd; // antepecho de paneles
          float pl=step(h.x+.03,ax),ba=pl*(1.-smoothstep(.62-aa,.62+aa,yl)),ca2=pl*(1.-smoothstep(.13,.13+aa,abs(yl-3.05)));if(es!=4.){float pz=max(ba,ca2);col=mix(col,marco*(.66+hb*.6)*(1.-.35*smoothstep(.04,.0,abs(yl-.56))),pz);ru=mix(ru,.75,pz);em*=1.-pz;nt*=1.-pz*.4;n=normalize(n+Q*(ba*smoothstep(.55,.62,yl)+ca2*sign(yl-3.05)*smoothstep(.07,.13,abs(yl-3.05)))*.7*cd);}
          ao*=1.-.45*cd*(smoothstep(3.0,3.24,yl)*step(yl,3.25)*step(ax,h.x)+exp(-max(4.0-yl,0.)*7.)*.8);}
        #endif
        }
    }
    #if FACH!=20
    if(E6&&ds<46.&&Lw>4.5&&es!=4.
    #ifdef RED
    &&vRe.w<2.5
    #endif
    ){float dx=sw+Lw*.5-.13,ab=fract(yl/2.05)*2.05,rr=.058+.020*step(ab,.10),fb=max(fwidth(sw),.001),tu=(1.-smoothstep(rr-fb,rr+fb,abs(dx)))*(1.-smoothstep(30.,46.,ds)),sm=smoothstep(rr+.13,rr,dx)*step(rr,dx);col*=1.-sm*.45*(1.-smoothstep(12.,26.,ds));
      col=mix(col,es==5.?vec3(.20,.22,.30):mix(vec3(.10,.135,.12),A.rgb*.5,.35)*(.7+.6*hb),tu);ru=mix(ru,.45,tu);me=mix(me,.25,tu);em*=1.-tu;nt*=1.-tu;n=normalize(mix(n,normalize(N*sqrt(max(.02,1.-dx*dx/(rr*rr)))+T*clamp(dx/rr,-1.,1.)),tu));}
    #endif
  }
  #endif
  if(ty==6){float pl=1.;if(min(vS.x,vS.z)<.036&&vS.y>.5&&vS.y<1.6)pl=letra(vec2(aN.x>.6?-vL.z*sign(N.x):vL.x*sign(N.z),vL.y)*1.06+.5,vT.w+floor(P.y*1.7)*.13);if(max(min(vS.x,vS.y),min(max(vS.x,vS.y),vS.z))>.9){vec2 r=vec2(1.05,1.5),g2=fract(q/r+.02);float mu=min(1.,step(g2.x,.07)+step(g2.y,.05)),ce=azar(floor(q/r+.02));pl*=mix((.40+.60*ce)*(.70+.30*g2.y),.015,mu);} // ventanales con marcos, no paneles lisos
    em+=aLin(mix(vC,uBri[m],A.a))*(es==5.?1.1:mix(2.6,.72,smoothstep(.9,3.,max(min(vS.x,vS.y),min(max(vS.x,vS.y),vS.z)))))*pl*(.93+.07*sin(uT*31.+vT.w*90.)*step(.8,vT.w));col*=.2;}
  if(ty==8){vec2 w=vec2(sin(P.x*3.+uT*1.7)+sin(P.z*4.3-uT*1.3),sin(P.z*3.7+uT*1.5)+sin(P.x*5.1+uT));n=normalize(n+vec3(w.x,0.,w.y)*.05);if(es<1.5||es==6.){float fo=smoothstep(.40,.66,g.z+.10*sin(P.x*2.3+uT*.7)*sin(P.z*1.9-uT*.6)),lg=dot(col,vec3(.33));col=mix(mix(vec3(lg),col,.45)*vec3(.20,.33,.36),vec3(.42,.52,.55),fo*.45);ru=mix(.07,.5,fo);me=0.;em*=.3;}}
  // nieve y musgo que se acumulan arriba
  if(uW[m].w>.5&&!corte){float s=smoothstep(.35,.75,N.y+(g.z-.5)*.5)+(pared?smoothstep(.10,.0,(.5-vL.y)*vS.y-.06*g.z)*.9:0.);s=clamp(s,0.,1.)*(ty==6?0.:1.);if(ty==2)s*=smoothstep(.35,.62,g.z+g.w*.2);col=mix(col,vec3(.50,.60,.73)*(.72+g.z*.5),s);ru=mix(ru,.7,s);me*=1.-s;float bri=step(.985,azar(floor(q*70.)))*s*(1.-smoothstep(2.,9.,ds));em+=bri*.5;}
  if(es==1.&&ty!=6&&ty!=9&&!corte){float s=smoothstep(.56,.74,g.z+hb*.22)*(pared?smoothstep(7.,0.,py)*.8:(ty==2?.75:.9));s*=1.-vid;col=mix(col,vec3(.10,.19,.035)*(.6+hb),s*(ty==5||ty==11?.25:1.));ru=mix(ru,.95,s);}
  if(es==6.&&ty!=6&&ty!=9&&!corte){ // musgo espeso, hiedra que cuelga y vetas de luz
    float s=smoothstep(.52,.66,g.z+hb*.22+(fino.z-.44)*.3+(pared?-.16+.34*smoothstep(1.2,.0,(.5-vL.y)*vS.y)+.26*smoothstep(4.,0.,py):ty==2?-.10:.06))*(1.-vid);vec4 h=texture(uMat,vec3(q*.55,10.));col=mix(col,mix(vec3(.030,.062,.020),vec3(.13,.20,.055),h.z)*(.35+h.z*1.5)*(.7+g.w*.6),s*.92);nt=mix(nt,(h.xy*2.-1.)*1.1,s);ru=mix(ru,.95,s);me*=1.-s;
    if(pared){float x=q.x*1.7,c=floor(x),l=azar(vec2(c,floor(vT.w*50.))),hi=(.5-vL.y)*vS.y;float cu=smoothstep(.36,.10,abs(fract(x)-.5+.18*sin(q.y*2.3+l*9.)))*step(.45,l)*smoothstep(l*9.,l*9.-1.5,hi);col=mix(col,vec3(.05,.15,.03)*(.4+h.z*1.6),cu);nt=mix(nt,(h.xy*2.-1.)*1.8,cu);}
    vec2 li=q*2.6,lc=floor(li);float lh=azar(lc+floor(vT.w*30.)),lr=length(fract(li)-.5-.25*vec2(sin(lh*40.),cos(lh*60.)));em+=mix(uBri[m],vec3(.35,.7,1.),step(.6,fract(lh*9.)))*step(.955,lh)*(exp(-lr*lr*160.)*1.6+exp(-lr*9.)*.10)*(.6+.4*sin(uT*1.3+lh*70.));} // setas diminutas que alumbran
  if(es==7.&&ty!=6&&!corte){ // piel que respira: brillo húmedo y manchas que laten
    float la=.5+.5*sin(uT*.9+g.z*14.+P.y*.25);em+=mix(uBri[m],vec3(1.,.25,.75),step(.5,fract(vT.w*7.)))*smoothstep(.80,.98,ma)*(.10+.38*la+uLate*.7)*(ty==2||ty==3?.35:1.)*(1.-vid);if(pared||ty==1){float vb=fract(vT.w*5.3);col*=vb<.34?vec3(.74,1.04,1.):vb<.67?vec3(1.05,.92,1.06):vec3(1.14,1.,.80);}if(ty==0)ru*=.72;}
  // calle mojada
  float agua=0.;if(N.y>.6&&uW[m].z>0.&&P.y<.3){agua=smoothstep(.56,.40,g.z+(g.w-.5)*.35)*uW[m].z*1.3;}
  // ---------- marcas vivas de los elementos ----------
  #ifndef LEJOS
  if(uMar<.5){if(N.y>.6&&P.y<.3&&abs(P.x)<127.&&abs(P.z)<127.)ao*=1.-texture(uSu2,(P.xz+(t.xy-.5)*.5+(g.xy-.5)*1.4+128.)/256.).z*.62;}
  else if(P.y<5.&&abs(P.x)<127.&&abs(P.z)<127.){
    vec2 su=(P.xz+N.xz*.35+(t.xy-.5)*.5+(g.xy-.5)*1.4+128.)/256.;float al=pared?smoothstep(.95,.1,P.y+g.z*.5-.25):smoothstep(3.6,.15,P.y+g.z*1.2-.3);vec4 s=texture(uSup,su)*al,s2=texture(uSu2,su);
    if(N.y>.6&&P.y<.3)ao*=1.-s2.z*.62;
    float no=(ma-.5)*.35+(g.z-.5)*.5;
    float mg=smoothstep(.22,.55,s2.y*al+no);if(mg>0.){vec4 h=texture(uMat,vec3(q*.6,10.));col=mix(col,vec3(.05,.20,.03)*(.5+h.z*2.2),mg);nt=mix(nt,(h.xy*2.-1.)*1.2,mg);ru=mix(ru,.9,mg);em+=mg*step(.93,azar(floor(q*9.)))*vec3(.5,1.,.3)*.6;}
    float ve=smoothstep(.2,.55,s.a+no);if(ve>0.){float bu=smoothstep(.55,.9,texture(uMat,vec3(q*.35+vec2(0.,uT*.03),11.)).x);col=mix(col,vec3(.10,.22,.01),ve*.9);ru=mix(ru,.08,ve);em+=ve*vec3(.22,.55,.02)*(.25+bu*.9*(.6+.4*sin(uT*3.+q.x*4.)));}
    agua=max(agua,smoothstep(.16,.5,s.g+no));
    float hi=smoothstep(.18,.5,s.b+no);
    if(hi>0.){vec4 h=texture(uMat,vec3(q*.42,11.));float gi=pow(1.-abs(h.x*2.-1.),6.);col=mix(col,mix(vec3(.16,.42,.60),vec3(.75,.9,1.),h.z*.7+gi*.3),hi*.93);nt=mix(nt,(h.xy*2.-1.)*.5,hi);ru=mix(ru,.09+.3*g.z,hi);me*=1.-hi;agua*=1.-hi;em+=hi*vec3(.05,.13,.19);}
    float ca=s.r;if(ca>.01){vec4 h=texture(uMat,vec3(q*.34,6.));float qu=smoothstep(.06,.42,ca+no*.6),la=smoothstep(.45,.85,ca+no*.35),gr=smoothstep(.25,.9,h.w);col=mix(col,vec3(.018,.014,.012),qu*.93);nt=mix(nt,(h.xy*2.-1.)*1.3,qu);ru=mix(ru,.8,qu);
      float la2=max(la*.75*smoothstep(.2,.8,.5+.5*sin(q.x*.9+uT*.5+g.z*9.)*cos(q.y*.8-uT*.4)),gr*smoothstep(.12,.6,ca));em+=mix(vec3(1.,.13,.01),vec3(1.,.55,.09),la2)*la2*(1.6+1.5*la);agua*=1.-qu;}
    float el=s2.x*al;if(el>.02){vec2 e=q*1.1+vec2(sin(uT*9.+q.y*3.),cos(uT*8.+q.x*3.))*.12;float a1=abs(texture(uMat,vec3(e*.21+uT*.07,27.)).z-.52),a2=abs(texture(uMat,vec3(e*.33-uT*.09,27.)).z-.52),r=smoothstep(.022,.0,a1)+smoothstep(.016,.0,a2);em+=vec3(.35,.75,1.)*(r*3.2+.12)*el*(.7+.3*sin(uT*40.+q.x));}
  }
  #endif
  if(agua>0.){agua=clamp(agua,0.,1.);float ll=uW[m].z;vec2 w=vec2(sin(q.x*4.1+uT*2.)+sin(q.y*5.3-uT*2.4),cos(q.y*4.7+uT*2.2)+cos(q.x*6.1+uT*1.9))*.012;
    if(ll>0.&&ds<12.){vec2 c=q*1.6,id=floor(c),f=fract(c)-.5;float ph=fract(uT*.9+azar(id)),r=length(f)-ph*.45;w+=normalize(f+.0001)*smoothstep(.05,.0,abs(r))*(1.-ph)*.22*ll;}
    col*=mix(1.,.38,agua);ru=mix(ru,.035,agua);nt=mix(nt,w,agua);if(pared)nt*=.6;}
  n=normalize(n+(T*nt.x+Q*nt.y));
  #ifdef HOJAS
  col=mix(aLin(vC),A.rgb,A.a*.75)*(.8+.4*g.z);if(vU.x>-.5){float cid=azar(vec2(floor(vU.x),floor(vT.w*37.)));vec4 h=hj;col*=(.22+h.z*1.75)*(.62+.72*cid);col=mix(col,col*vec3(1.45,1.12,.45),step(.72,cid)*.45);n=normalize(normalize(vN)*(gl_FrontFacing?1.:.8)+(T*(h.x*2.-1.)+Q*(h.y*2.-1.))*.45);
    float con=max(dot(-vw,uD),0.);em+=col*uSol[m]*pow(con,3.)*.22;}else{col*=.42;n=normalize(vN);} // a contraluz las hojas dejan pasar el sol
  col=mix(col,col*vec3(1.35,1.2,.6),.5*smoothstep(.0,.5,vL.y));ao*=.40+.75*smoothstep(-.45,.45,vL.y);ru=.82;me=0.;if(es==6.)em+=uBri[m]*step(.988,azar(floor(fract(vU)*9.)+floor(vL.xy*7.)))*.5*step(-.5,vU.x);if(es==7.)em+=mix(uBri[m],vec3(1.,.3,.8),step(.5,vT.w))*.16*smoothstep(-.3,.5,vL.y);
  if(uW[m].w>.5)col=mix(col,vec3(.55,.66,.78),smoothstep(.1,.45,vL.y));if(es==3.){float br=azar(floor(vU*1.+.001)+floor(vT.w*37.));col=vec3(.045,.03,.026)*(.5+g.z);em+=mix(vec3(.5,.03,.0),vec3(.9,.20,.02),fract(br*9.))*step(.84,br)*step(-.5,vU.x)*(.25+.55*g.z)*(.7+.3*sin(uT*2.+br*40.));}if(es==4.){em+=uBri[m]*.25*smoothstep(-.4,.5,vL.y);}
  #endif
  #ifdef MINI
  n=uRo*n;N=uRo*N;v=vw;
  #endif
  vec3 c;
  if(es==5.){ // cómic: luz en bloques, tramas de puntos y contorno de tinta
    float l=max(dot(n,uD),0.)*(dot(N,uD)>0.?sombra(P,N):0.),k=step(.18,l)*.5+step(.55,l)*.35;vec2 tr=fract(vec2(q.x+q.y,q.x-q.y)*5.)-.5;float pu=1.-smoothstep(.0,.06,length(tr)-.30*(1.-k)-.02);
    c=col*(uCs[m]*.95+uSol[m]*k*.75);c=mix(c,c*vec3(.45,.35,.75),pu*(1.-step(.8,k))*(1.-smoothstep(16.,40.,ds)));for(int i=0;i<NL;i++){vec3 d=uLp[i].xyz-P;float r=length(d);c+=col*uLc[i]*step(.35,max(0.,1.-r/(uLp[i].w+.01))*max(dot(n,d/r),0.)*1.6)*.55;}
    c+=em;float an=.022+ds*.0022;if(vT.z>.5)c*=smoothstep(an-fw*.7,an+fw*.7,borde);
  }else{
    #ifdef LUZ2
    bool nu=es<.5||es==6.;
    #ifdef HOJAS
    if(nu){float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,.70)*vec3(.90,.80,.74)*.62;}
    #endif
    #ifdef BARANDA
    if(nu)col=vec3(.030,.030,.034)*(.7+hb*.8);
    #endif
    if(nu){ru=max(ru,.50);me=0.;}
    #else
    const bool nu=false;
    #endif
    c=iluminar(col,n,P,v,ru,me,ao,m)+em;
    if(!nu&&es<.5&&max(abs(P.x),abs(P.z))<98.&&P.y<7.){vec2 z=mod(P.xz+15.,30.)-15.,l1=vec2(3.3,4.4);vec2 lz=dot(z-l1,z-l1)<dot(z+l1,z+l1)?l1:-l1;if(abs(z.x-3.3)+abs(z.y+4.4)<0.)lz=l1;vec3 lp=vec3(P.x-z.x+lz.x,4.9,P.z-z.y+lz.y),l=lp-P;float r2=dot(l,l);l*=inversesqrt(r2);float at=6.5/(1.+r2*.32)*smoothstep(6.6,4.6,P.y),h=max(dot(n,normalize(l+v)),0.);c+=(col*(1.-me)*max(dot(n,l)*.85+.15,0.)*ao+pow(h,2.2/(ru*ru+.004))*(.07/(ru+.1)))*vec3(1.,.55,.2)*at;} // farolas
    if(es==4.&&vT.z>.5&&ty!=6&&!corte){float e=exp(-borde*34.)*1.1+exp(-borde*7.)*.10;vec3 ne=vT.w<.6?uBri[m]:vec3(1.,.12,.6);float pu=pow(.5+.5*sin(P.y*.8+P.x*.21+P.z*.17-uT*2.6),12.);c+=ne*e*(.45+1.5*pu)*(fw<.12?1.:.35);}
  }
  #ifdef MINI
  if(uFan>0.)c=mix(c,vec3(.25,1.,.85)*(.35+dot(c,vec3(.33))),min(.75,uFan*1.4));
  #endif
  #ifndef QUIETO
  c=frente(c,P);
  #endif
  c=tono(niebla(c,P,v,dr,m));c+=(azar(gl_FragCoord.xy+fract(uT))-.5)*.006;gl_FragColor=vec4(c,1.);}`;
const matC=(d,lado=THREE.FrontSide)=>new THREE.ShaderMaterial({uniforms:U,defines:{...DEFS,...d},vertexShader:VCIUDAD,fragmentShader:FCIUDAD,side:lado});
const matCiudad=matC({}),matCurvo=matC({RED:1}),matCaida=matC({CAIDA:1}),matBaranda=matC({LOTE:1,RED:1,BARANDA:1,FACH:0},THREE.DoubleSide),matHojas=matC({LOTE:1,HOJAS:1,FACH:0},THREE.DoubleSide);
// ---------- Material para personajes, armas y objetos ----------
// fis(color, metal, rugosidad, brillo): metal real que refleja el universo en el que estás
const VFIS=`uniform vec3 uCol;varying vec3 vP,vN,vC,vF,vO;
#if defined(AUTO)||defined(MUEBLE)
varying vec2 vU;
#endif
#ifdef SOLO
uniform vec4 uFr,uW[2];uniform float uT,uModo;
#endif
`+SOLOV+`
#ifdef FIJO
uniform vec3 uFis;
#else
attribute vec3 aFis;
#endif
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=uCol;
#ifdef SOLO
  vec3 oo=(modelMatrix*instanceMatrix[3]).xyz;float fa=oo.x*1.7+oo.z;
  #if MOV==1
  {float h=max(0.,PIE-p.y);p.z+=sin(uT*PASO+(p.x*p.z>0.?0.:3.1416)+float(gl_InstanceID)*2.)*h*.55;p.y+=max(0.,cos(uT*PASO+(p.x*p.z>0.?0.:3.1416)+float(gl_InstanceID)*2.))*h*.12;}
  #elif MOV==2
  {float x=abs(p.x);p.y+=sin(uT*PASO+float(gl_InstanceID)*1.7-x*.9)*x*.55;}
  #elif MOV==3
  {float l=sin(uT*PASO+float(gl_InstanceID)*1.9+min(p.y,0.)*1.4);p.xz*=1.+.14*l;p.x+=sin(uT*1.3+p.y*1.7+float(gl_InstanceID))*min(p.y,0.)*.10;}
  #endif
  p.xyz*=solo(oo);
  #ifdef RAD
  p.xyz*=smoothstep(RAD,RAD*.80,distance(oo,cameraPosition));
  #endif
#endif
#ifdef USE_COLOR
  vC*=color;
#endif
#ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef MUEBLE
  if(abs(aFis.z-instanceColor.r)>.5)p=vec4(0.,-99.,0.,1.);
#elif defined(USE_INSTANCING_COLOR)
  vC*=instanceColor;
#endif
#ifdef FIJO
  vF=uFis;
#else
  vF=aFis;
#endif
  #if defined(AUTO)||defined(MUEBLE)
  vU=uv;
  #endif
  vO=position;vec4 w=modelMatrix*p;
#ifdef SOLO
  #if MOV==0
  {float h=max(0.,w.y-oo.y);w.xz+=vec2(sin(uT*1.3+fa+h),cos(uT*1.1+fa*1.3))*h*h/(h+1.5)*.045;}
  #endif
#endif
  vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FFIS=LUZ+`varying vec3 vP,vN,vC,vF,vO;uniform float uGolpe;
#if defined(AUTO)||defined(MUEBLE)
varying vec2 vU;uniform sampler2D uAuC,uAuD;
vec3 relieve(vec3 n,vec2 r){vec3 dp=dFdx(vP),dq=dFdy(vP);vec2 a=dFdx(vU),b=dFdy(vU);float s=a.x*b.y-a.y*b.x<0.?-1.:1.;return normalize(n+normalize(dp*b.y-dq*a.y+1e-9)*s*r.x+normalize(dq*a.x-dp*b.x+1e-9)*s*r.y);}
#endif
void main(){vec3 v=cameraPosition-vP;float ds=length(v);v/=ds;int m=ranura(vP);float es=uW[m].x;
  vec3 N=normalize(vN);
  #ifdef PLANO
  N=normalize(cross(dFdx(vP),dFdy(vP)));
  #endif
  if(dot(N,v)<0.)N=-N;
  // vF.x guarda metal + 10 × textura; sin textura elige según lo que sea: metal gastado, pintura saltada o grano mate
  float cp=floor(vF.x*.1+.001),me=clamp(vF.x-cp*10.,0.,1.),lu=step(.5,vF.z);if(cp<.5)cp=me>.4?13.:vF.y<.5?20.:1.;
  vec3 a=abs(normalize(cross(dFdx(vO),dFdy(vO))+1e-7));vec2 q=a.x>.6?vO.zy:a.y>.6?vO.xz:vO.xy;if(cp==8.&&a.y<.6)q=q.yx;float es2=cp==18.?7.:cp==20.?7.5:cp==1.||cp==6.?1.3:cp==14.||cp==16.||cp==17.?.8:4.2;vec4 t=texture(uMat,vec3(q*es2,cp)),d2=ds<5.?texture(uMat,vec3(q*es2*3.7+.3,cp==18.?18.:27.)):vec4(.5,.5,.42,.6);
  vec3 col=aLin(vC),em=col*vF.z*2.4;float gris=dot(col,vec3(.3,.59,.11));col=mix(vec3(gris),col,mix(.80,1.,lu)); // pigmento real: nunca del todo puro
  float ru=clamp(vF.y*(.72+t.w*.55)+(d2.w-.6)*.25,.06,1.);if(vF.y>.16)ru=mix(max(ru,me>.4?.27:.40),ru,lu);
  vec4 gd=texture(uMat,vec3(q*es2*.21+vC.xy*.37,1.));col*=mix(1.,.74+gd.z*.60,1.-lu);ru=clamp(ru+(gd.w-.6)*.35*(1.-lu),.06,1.); // manchas grandes de uso
  float cu=ds<7.?clamp(dot(fwidth(normalize(vN)),vec3(1.))/(dot(fwidth(vP),vec3(1.))+1e-5)*.010,0.,1.)*(1.-lu)*smoothstep(7.,3.,ds):0.;
  if(cp==1.||cp==4.||cp==0.||cp==6.||cp==17.||cp==16.||cp==14.)t.z=clamp((t.z-.43)*1.12+.43,0.,1.);col*=mix((.42+t.z*1.4)*(.66+d2.z*.8)*mix(vec3(1.),texture(uTin,vec3(q*es2,cp)).rgb*2.,.7),vec3(1.),lu);
  if(cp==20.){float sa=smoothstep(.84,.98,t.w)*.8*(1.-lu)*mix(1.,.30,smoothstep(.12,.55,dot(vC,vec3(.33))));col=mix(col,vec3(.17,.165,.16)*(.6+d2.z),sa*.72);me=mix(me,.8,sa*.7);ru=mix(max(ru,.34),.42,sa);} // donde falta pintura asoma el metal
  if(cp==13.){col=mix(col,col*vec3(.70,.60,.52),smoothstep(.55,.85,t.w)*.40);ru=max(ru,.27);}
  if(cp==13.||cp==20.){float de=smoothstep(.25,.75,cu+(t.w-.5)*.35);col=mix(col,mix(vec3(.30),col*1.9+.02,me),de*.42);ru=mix(ru,.34,de*.5);} // los cantos se gastan
  vec3 tx=normalize(abs(N.y)<.9?cross(N,vec3(0.,1.,0.)):vec3(1.,0.,0.)),ty=cross(N,tx);vec2 rl=((t.xy-.5)*(cp==18.?.9:cp==1.||cp==14.||cp==6.||cp==17.?1.7:.8)+(d2.xy-.5)*.5)*(1.-smoothstep(4.,16.,ds))*(1.-lu);N=normalize(N+tx*rl.x+ty*rl.y);
  float oc=1.;
  #ifdef AUTO
  // pintura mate con su textura: juntas, vidrios, faros y polvo. Alfa: 1 pintura, medio vidrio, 0 plástico
  vec3 Ng=normalize(vN);if(dot(Ng,v)<0.)Ng=-Ng;vec4 ac=texture(uAuC,vU),ad=texture(uAuD,vU);float pn=smoothstep(.60,.90,ac.a),vd=smoothstep(.40,.47,ac.a)*(1.-smoothstep(.53,.60,ac.a));col=aLin(vC);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.72)*.40;
  col=mix(ac.rgb*ac.rgb*(1.-.92*smoothstep(.04,.14,ac.a)*(1.-vd)),col*ac.rgb*ac.rgb*2.,pn);ru=ad.z;me=0.;oc=ad.w;em=vec3(0.);N=relieve(Ng,(ad.xy*2.-1.)*(1.-smoothstep(9.,22.,ds)));
  #endif
  #ifdef MUEBLE
  {vec3 Ng=normalize(vN);if(dot(Ng,v)<0.)Ng=-Ng;vec4 ac=texture(uAuC,vU),ad=texture(uAuD,vU);col=ac.rgb*ac.rgb*1.12;me=ac.a*.55;ru=max(ad.z,.34);oc=ad.w;em=vec3(0.);N=relieve(Ng,(ad.xy*2.-1.)*(1.-smoothstep(8.,20.,ds)));}
  #endif
  vec3 c;float nv=max(dot(N,v),0.);
  if(es==5.){float l=max(dot(N,uD),0.),k=step(.15,l)*.45+step(.6,l)*.35;c=col*(uCs[m]*1.05+uSol[m]*k*.8);c*=smoothstep(.16,.24,nv);}
  else{c=iluminar(col,N,vP,v,ru,me,(.42+.58*smoothstep(-1.,1.,N.y))*oc,m);if(es==4.)c+=uBri[m]*pow(1.-nv,3.)*.8;else c+=(uCs[m]+uSol[m]*.12)*pow(1.-nv,4.)*.085*(1.-ru*.6);}
  c+=(col*.09+vec3(.010,.011,.014))*smoothstep(.07,.0,dot(c,vec3(.33)))*(.55+.45*nv); // nada queda negro del todo: a la sombra se sigue viendo su forma
  #ifdef AUTO
  if(es!=5.)c+=max(entorno(reflect(-v,N),mix(1.6,.3,vd),m)*1.1,mCs[m]*.35)*(mix(.032,.10,vd)+mix(.34,.80,vd)*pow(1.-max(dot(N,v),0.),5.))*oc*max(pn,vd); // barniz fino; el vidrio refleja más
  #endif
  c+=em+uGolpe*vec3(1.,.5,.4);c=tono(niebla(c,vP,v,ds,m));gl_FragColor=vec4(c,1.);}`;
const uGolpe0={value:0};
function fis(c,metal=0,rug=.6,brillo=0,op={}){
  const col=new THREE.Color(c),f=[metal+10*(op.capa||0),rug,brillo],m=new THREE.ShaderMaterial({uniforms:{...U,uCol:{value:col},uFis:{value:new THREE.Vector3(...f)},uGolpe:op.golpe||uGolpe0},defines:{...DEFS,LUZ2:1,FIJO:1,...(op.plano?{PLANO:1}:{}),...(op.auto?{AUTO:1}:{}),...(op.mueble?{MUEBLE:1}:{}),...(op.solo?{SOLO:op.solo.toFixed(1),MOV:op.mov||0,PASO:(op.paso||3).toFixed(2),PIE:(op.pie||1).toFixed(2),...(op.rad?{RAD:op.rad.toFixed(1)}:{})}:{})},vertexShader:VFIS,fragmentShader:FFIS,side:op.doble?THREE.DoubleSide:THREE.FrontSide,vertexColors:!!op.vc});
  if(op.lote){delete m.defines.FIJO;}m.color=col;m.fis=f;m.clone=()=>fis(col.getHex(),metal,rug,brillo,op);return m;
}

// ---------- Cielo: cada universo tiene el suyo, horneado en un cubo ----------
const FCIELO=RUIDO+`varying vec3 d;uniform float w;uniform vec3 uD;
vec3 estrellas(vec3 v,float ba){vec3 c=vec3(0.);for(int k=0;k<3;k++){float e=90.+float(k)*85.;vec3 q=v*e,i=floor(q),f=fract(q)-.5;float r=h3(i+float(k)*31.);if(r>.985-.012*ba){float s=smoothstep(.34,.0,length(f));vec3 t=mix(vec3(.65,.78,1.),vec3(1.,.82,.62),h3(i+5.));c+=t*s*(.35+.65*h3(i+9.));}}return c;}
// ---------- Galaxia: se pinta una sola vez, al cargar. Por cuadro no cuesta nada ----------
float fg(vec3 p){float a=.5,s=0.;mat3 m=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);for(int i=0;i<7;i++){s+=a*n3(p);p=m*p*2.05+3.7;a*=.52;}return s;}
float cr(vec3 p){float a=.55,s=0.;mat3 m=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);for(int i=0;i<6;i++){float n=1.-abs(n3(p)*2.-1.);s+=a*n*n;p=m*p*2.1+5.1;a*=.5;}return s;}
vec3 astrosG(vec3 v,float e,float um,float ba,float k){ // una estrella por celda, sobre la cara del cubo, para que salgan redondas
  vec3 a=abs(v);float c=a.x>a.y&&a.x>a.z?0.:a.y>a.z?1.:2.;vec3 u=c<.5?vec3(v.yz/a.x,sign(v.x)):c<1.5?vec3(v.xz/a.y,sign(v.y)*2.):vec3(v.xy/a.z,sign(v.z)*3.);
  vec2 q=u.xy*e,i=floor(q),f=fract(q)-.5;vec3 s=vec3(i,u.z*7.+k*13.);float r=h3(s);if(r>um-ba)return vec3(0.);
  vec2 o=(vec2(h3(s+3.1),h3(s+7.7))-.5)*.6;float d=length(f-o),b=h3(s+11.3),t=h3(s+17.9);b=pow(b,5.)*1.6+.10;
  vec3 col=t<.18?vec3(1.,.62,.38):t<.42?vec3(1.,.86,.66):t<.75?vec3(.95,.97,1.):vec3(.62,.76,1.);return col*b*(exp(-d*d*46.)+.10*exp(-d*9.)*step(.7,b));}
vec3 mundoG(vec3 c,vec3 v,vec3 e,float R,vec3 a,vec3 b,vec3 g,float ban,float sem,float anillo){ // planeta con relieve, atmósfera y anillos
  float ez=dot(v,e);if(ez<.3)return c;vec3 L=normalize(vec3(-.55,.35,.10)+e*-.35),ex=normalize(cross(vec3(.18,1.,.1),e)),ey=cross(e,ex);vec2 p=vec2(dot(v,ex),dot(v,ey))/ez/R;float r=length(p);
  vec3 nA=normalize(ey*.94+e*-.30+ex*.20);
  if(anillo>.5){vec3 q=v*(dot(e/R,nA)/dot(v,nA))-e/R;float ra=length(q),z=dot(q,e);bool tras=z>0.;if(ra>1.35&&ra<2.45&&!(tras&&r<1.)){float h=(.35+.65*n3(vec3(ra*26.,1.,sem)))*(.5+.5*n3(vec3(ra*90.,4.,sem)))*smoothstep(1.35,1.45,ra)*smoothstep(2.45,2.2,ra)*smoothstep(.015,.05,abs(ra-1.98));float so=length(q-L*dot(q,L))<1.&&dot(q,L)<0.?.10:1.;c=mix(c,mix(g,a,.3)*(.25+.9*so),min(1.,h*1.35));if(!tras&&r<1.&&h>.25)return c;}}
  if(r<1.02){float z=sqrt(max(0.,1.-r*r));vec3 N=normalize(ex*p.x+ey*p.y-e*z),O=vec3(dot(N,ex),dot(N,nA),dot(N,cross(ex,nA)));float w=fg(O*vec3(2.,2.+ban*5.,2.)+sem),f=fg(O*vec3(3.,3.+ban*9.,3.)+w*1.7+sem),t=ban>.5?.5+.5*sin(O.y*19.+w*7.+sem):smoothstep(.44,.60,f);
    vec3 k=mix(a,b,t);k=mix(k,g,smoothstep(.52,.72,f)*.7);k*=.62+.7*f;float nl=dot(N,L),l=smoothstep(-.12,.75,nl),at=pow(1.-z,3.);
    vec3 s=k*(l*1.15+.012)+mix(g,vec3(.45,.70,1.),.6)*at*smoothstep(-.35,.6,nl)*.9;if(ban<.5)s+=vec3(1.,.95,.85)*pow(max(dot(reflect(-L,N),-v),0.),24.)*(1.-t)*.25;c=mix(c,s,smoothstep(1.015,.985,r));}
  return c+mix(g,vec3(.45,.70,1.),.6)*exp(-max(r-1.,0.)*16.)*step(1.,r)*.20*smoothstep(-.9,.9,dot(normalize(p),vec2(dot(L,ex),dot(L,ey))));}
vec3 espiral(vec3 v,vec3 e,vec3 up,float R,float inc){ // otra galaxia, lejana: brazos en espiral con polvo y cúmulos azules
  float ez=dot(v,e);if(ez<.4)return vec3(0.);vec3 ex=normalize(cross(up,e)),ey=cross(e,ex);vec2 p=vec2(dot(v,ex),dot(v,ey)/inc)/ez/R;float r=length(p);if(r>1.7)return vec3(0.);
  float a=atan(p.y,p.x),n=fg(vec3(p*3.2,2.)),n2=fg(vec3(p*9.,7.)),br=.5+.5*cos(2.*(a-log(r+.03)*3.1)+n*2.4),b=pow(br,2.2);
  float po=smoothstep(.35,.95,.5+.5*cos(2.*(a-log(r+.03)*3.1)+.95+n*2.4))*smoothstep(.10,.3,r),d=exp(-r*2.5)*(.24+1.35*b)*(.55+.9*n2);
  vec3 c=mix(vec3(1.,.80,.55),vec3(.45,.62,1.),smoothstep(.05,.55,r))*d*1.5;c+=vec3(1.,.36,.55)*pow(n2,5.)*b*exp(-r*2.)*5.*smoothstep(.15,.4,r);c*=1.-po*.62*smoothstep(.35,.6,n2+.1);
  c+=vec3(1.,.90,.72)*(exp(-r*17.)*1.9+exp(-r*6.5)*.42);return c*smoothstep(1.7,.9,r);}
vec3 galaxia(vec3 v){
  vec3 eje=normalize(vec3(.62,.46,.63)),nu=normalize(cross(eje,vec3(-.92,.10,.38)));if(nu.z>0.)nu=-nu;       // plano de la vía y dirección del núcleo, al fondo de la calle
  float al=dot(v,eje),lo=dot(v,nu);vec3 w=v*2.3;float w1=fg(w+2.),w2=fg(w*1.9+w1*2.1+9.),al2=al+(w1-.5)*.20+(w2-.5)*.09;
  float nuc=exp(-pow(max(0.,1.-lo)*2.5,1.1)),an=mix(.15,.30,nuc),vi=exp(-pow(al2/an,2.)),vf=exp(-pow(al2/(an*2.3),2.));
  vec3 c=mix(vec3(.010,.014,.040),vec3(.022,.016,.060),smoothstep(-.5,.7,v.y));
  c+=vec3(.05,.06,.16)*vf*.9;
  // nebulosas: filamentos de gas
  vec3 q=v*2.1+vec3(w1,w2,w1)*1.25;float f1=cr(q),f2=cr(q*1.35+11.),g1=smoothstep(.34,.78,fg(q*.9+4.)),g2=smoothstep(.36,.80,fg(q*.8+21.)),lejos=.35+.65*vf;
  c+=vec3(.62,.07,.42)*pow(f1,2.2)*g1*lejos*.95+vec3(1.,.42,.50)*pow(f1,6.)*g1*lejos*.85;
  c+=vec3(.03,.30,.48)*pow(f2,2.)*g2*lejos*.95+vec3(.30,.95,.95)*pow(f2,6.5)*g2*lejos*.65;
  c+=vec3(.22,.10,.62)*pow(fg(q*1.2+33.),2.4)*.55*lejos;
  // la vía: luz de millones de estrellas y vetas de polvo
  float gr=fg(v*9.+w2*2.),gf=fg(v*24.+7.);vec3 lu=mix(vec3(.50,.58,.98),vec3(1.,.80,.56),smoothstep(.05,.85,nuc));
  c+=lu*vi*(.22+.75*gr)*(.55+.75*gf)*mix(.60,1.25,nuc);c+=vec3(1.,.70,.40)*pow(nuc,2.2)*exp(-pow(al2/.16,2.))*.55;c+=vec3(1.,.92,.78)*pow(nuc,7.)*exp(-pow(al2/.10,2.))*.45;
  float ve=cr(v*3.1+vec3(w2*1.4)+17.),vt=smoothstep(.40,.86,ve*.72+fg(v*7.+w1*3.)*.55)*exp(-pow((al2+.018)/(an*.72),2.));
  c=mix(c,c*vec3(.20,.12,.11)+vec3(.030,.012,.010),vt*.90);
  {float h=fg(v*6.5+w1*2.+40.);c+=vec3(1.,.30,.46)*smoothstep(.50,.80,h)*pow(cr(v*13.+h*2.),1.8)*vf*(1.-vt*.7)*1.05;}
  // estrellas de muchos tamaños, más juntas dentro de la vía
  float de=vi*(.35+gr)*(1.-vt*.85);c+=astrosG(v,300.,.20+.55*de,0.,1.)*(.42+.5*de);c+=astrosG(v,170.,.14+.24*de,0.,2.)*.95;c+=astrosG(v,70.,.085+.07*de,0.,3.)*1.5;
  c+=espiral(v,normalize(vec3(-.58,.56,.59)),normalize(vec3(.35,.8,.3)),.44,.50)*1.25;c+=espiral(v,normalize(vec3(.90,.42,-.14)),normalize(vec3(-.3,.5,.9)),.055,.30)*.9;
  c=mundoG(c,v,normalize(vec3(.46,.36,.81)),.145,vec3(.72,.40,.20),vec3(.96,.80,.58),vec3(1.,.90,.72),1.,21.,1.);
  c=mundoG(c,v,normalize(vec3(-.66,.40,-.64)),.088,vec3(.04,.16,.38),vec3(.16,.40,.30),vec3(.88,.96,1.),0.,8.3,0.);
  c=mundoG(c,v,normalize(vec3(.40,.66,-.62)),.030,vec3(.42,.16,.50),vec3(.80,.42,.72),vec3(1.,.80,.96),1.,33.,0.);
  // resplandor de la ciudad en el horizonte
  float y=max(v.y,0.);c+=mix(vec3(.50,.13,.40),vec3(.09,.28,.50),smoothstep(-.7,.7,v.x))*exp(-y*9.)*.42+vec3(.95,.48,.26)*exp(-y*20.)*.20;
  c=c*.90;c=c/(1.+max(max(c.r,c.g),c.b)*.22);return pow(max(c,0.),vec3(1.05));}
void main(){vec3 v=normalize(d),c;float y=v.y,so=max(dot(v,uD),0.);
  if(w<.5){c=galaxia(v);
  }else if(w<1.5){ // atardecer con nubes doradas y un anillo roto
    c=mix(vec3(1.,.62,.30),vec3(.24,.36,.66),smoothstep(-.02,.62,y));c=mix(c,vec3(.98,.46,.28),exp(-abs(y-.04)*9.)*.55);c+=vec3(1.,.75,.4)*(pow(so,6.)*.35+pow(so,90.)*.8+smoothstep(.9993,.9997,so)*3.);
    vec3 q=v/(abs(y)+.16);float n=fb(vec3(q.xz*.75,1.)),n2=fb(vec3(q.xz*.75+uD.xz*.16,1.)),k=smoothstep(.44,.74,n)*smoothstep(-.02,.1,y),lu=clamp((n-n2)*3.2+.55,0.,1.);
    c=mix(c,mix(vec3(.46,.33,.42),vec3(1.,.84,.58),lu)+vec3(1.,.6,.3)*pow(so,8.)*.6,k*.93);
    vec3 e=normalize(vec3(-.55,.52,-.65));float r=acos(clamp(dot(v,e),-1.,1.)),an=atan(dot(v,normalize(cross(e,vec3(0,1,0)))),dot(v,cross(e,normalize(cross(e,vec3(0,1,0))))));float ro=smoothstep(.12,.35,abs(sin(an*2.5+.6*sin(an*7.))));
    c+=vec3(1.,.74,.36)*(smoothstep(.022,.006,abs(r-.36))*ro*.62+exp(-abs(r-.36)*16.)*.22+smoothstep(.007,.0,abs(r-.30))*.35+smoothstep(.006,.0,abs(sin(an*12.)*.3))*step(.30,r)*step(r,.35)*.0);
  }else if(w<2.5){ // aurora
    c=mix(vec3(.30,.46,.62),vec3(.03,.07,.20),smoothstep(-.05,.55,y));c+=estrellas(v,.3)*smoothstep(.1,.4,y);
    for(int i=0;i<3;i++){float k=float(i);vec3 q=v/(max(y,.0)+.28);float x=q.x*(.8+.2*k)+k*2.1,z=q.z+sin(x*1.7+k)*.35+fb(vec3(x*1.1,k*4.,1.))*1.2-1.7+k*1.25,l=exp(-abs(z)*3.6)*(.55+.45*n3(vec3(x*14.,k,2.)));c+=mix(vec3(.12,.95,.62),vec3(.45,.28,.95),smoothstep(.1,.7,y+k*.1))*l*smoothstep(.06,.3,y)*.75;}
    c+=vec3(.75,.88,1.)*(pow(so,18.)*.35+smoothstep(.9985,.9992,so)*1.4);c=mix(c,vec3(.72,.82,.90),exp(-max(y,0.)*8.)*.6);
    float mo=fb(vec3(atan(v.z,v.x)*3.2,2.,4.))*.34-.02;if(y<mo&&y>-.2)c=mix(vec3(.36,.48,.62),vec3(.80,.88,.95),smoothstep(-.02,.0,y-mo+.09*fb(v*22.)))*(.75+.25*fb(v*9.));
  }else if(w<3.5){ // ceniza y volcanes
    vec3 q=v/(abs(y)+.2);float n=fb(vec3(q.xz*.8,3.)+fb(v*3.)*1.3);c=mix(vec3(.62,.17,.05),vec3(.07,.03,.04),smoothstep(-.05,.45,y));c=mix(c,mix(vec3(.05,.025,.03),vec3(.95,.28,.06),pow(smoothstep(.62,.30,n),2.)),smoothstep(.02,.25,y)*.85);
    c+=vec3(1.,.35,.08)*(pow(so,5.)*.3+smoothstep(.998,.9988,so)*1.6);float a=atan(v.z,v.x),mo=0.,cr=0.;for(int i=0;i<4;i++){float f=float(i)*1.65+.4,k=abs(mod(a-f+3.1416,6.2832)-3.1416);float hh=max(0.,.33-k*(.8+.1*float(i)))*step(k,.42);hh=min(hh,.24);mo=max(mo,hh);cr+=exp(-k*k*90.)*exp(-abs(y-.27)*7.);}
    mo+=.05*fb(vec3(a*8.,1.,2.));if(y<mo&&y>-.2){c=vec3(.05,.022,.02)*(.7+fb(v*14.));float rv=smoothstep(.022,.0,abs(fract(a*2.4+fb(v*9.)*.5)-.5)*(.6-y));c+=vec3(1.,.3,.03)*rv*.9;}else c+=vec3(1.,.32,.06)*cr*1.1;
  }else if(w<4.5){ // rejilla
    c=mix(vec3(.02,.09,.13),vec3(.004,.008,.022),smoothstep(-.05,.6,y));vec3 q=v/(abs(y)+.10);vec2 g=abs(fract(q.xz*1.1)-.5);float l=smoothstep(.035,.0,min(g.x,g.y)*(abs(y)+.1)*2.2);c+=vec3(.08,.75,.62)*l*smoothstep(.03,.4,y)*.42;
    vec3 k=floor(v*46.);float r=h3(k);c+=vec3(.3,1.,.85)*step(.985,r)*.45;float s=dot(v,uD),di=smoothstep(.955,.957,s),ra=step(.42,fract((v.y-uD.y)*34.+.2))+step(.05,v.y-uD.y);c+=mix(vec3(1.,.10,.55),vec3(1.,.75,.25),smoothstep(-.18,.2,v.y-uD.y))*di*min(ra,1.)*1.1+vec3(.9,.15,.55)*pow(max(s,0.),16.)*.3;
    c+=vec3(.1,.9,.75)*exp(-abs(y)*16.)*.55;float a=floor(atan(v.z,v.x)*26.),h=h3(vec3(a,3.,1.))*.22+.02;if(y<h&&y>-.1){c=vec3(.005,.015,.03);c+=vec3(.1,.9,.75)*step(.9,fract(y*90.))*step(.5,h3(vec3(a,floor(y*90.),2.)))*.55+vec3(.1,.9,.75)*smoothstep(.006,.0,abs(y-h));}
  }else if(w<5.5){ // tinta: nubes planas y tramas
    c=mix(vec3(1.,.86,.55),vec3(.22,.62,1.),smoothstep(.0,.55,y));float a=atan(v.z-uD.z*1.0,v.x-uD.x);vec3 e=normalize(cross(uD,vec3(0,1,0))),f=cross(e,uD);float an=atan(dot(v,f),dot(v,e));c=mix(c,c*vec3(1.12,1.08,.9)+.04,step(.5,fract(an*3.82)));
    vec3 q=v/(abs(y)+.22);float n=0.;for(int i=0;i<3;i++){float k=float(i);vec3 p=vec3(q.xz*(.9+k*.35)+k*7.,k);vec3 ii=floor(p),ff=fract(p);float r=9.;for(int x=-1;x<2;x++)for(int z=-1;z<2;z++){vec3 g=vec3(x,z,0);vec2 o=vec2(h3(ii+g),h3(ii+g+9.));r=min(r,length(vec2(x,z)+o-ff.xy)-.34*step(.55,h3(ii+g+4.))*(.6+.5*h3(ii+g+2.)));}n=max(n,smoothstep(.02,-.02,r)*(1.+.0*k)*step(.06,y)*.5+step(r,.0)*step(.06,y)*.5-step(.0,r)*step(r,.035)*.0);}
    c=mix(c,vec3(1.),n);c=mix(c,vec3(1.,.95,.4),step(.985,so));c=mix(c,vec3(.12,.08,.2),step(.983,so)*step(so,.985));vec2 h=fract(vec2(atan(v.z,v.x)*26.,y*26.))-.5;c=mix(c,c*vec3(.82,.72,1.),(1.-smoothstep(.0,.05,length(h)-.34*smoothstep(.4,.0,y)))*step(.0,y)*(1.-n));
  }else if(w<6.5){ // bosque: bruma, luna enorme y siluetas de árboles colosales
    c=mix(vec3(.30,.44,.33),vec3(.03,.09,.15),smoothstep(-.02,.62,y));c+=estrellas(v,.35)*smoothstep(.18,.5,y);c+=vec3(1.,.86,.48)*(pow(so,5.)*.34+pow(so,40.)*.35);
    vec3 e=normalize(vec3(-.52,.50,-.62));float lu=acos(clamp(dot(v,e),-1.,1.)),ll=smoothstep(.205,.200,lu);vec3 mo=vec3(.92,1.,.86)*(.62+.45*fb(v*9.)-.22*smoothstep(.5,.7,fb(v*4.+7.)));c=mix(c,mo,ll)+vec3(.45,.85,.62)*exp(-max(lu-.2,0.)*7.)*.30;
    for(int i=0;i<2;i++){float k=float(i);vec3 q=v/(max(y,0.)+.3);float z=q.z+sin(q.x*1.3+k*2.)*.5+fb(vec3(q.x*.9,k*3.,2.))*1.4-1.+k*1.6;c+=mix(vec3(.10,.55,.42),vec3(.55,.35,.75),k)*exp(-abs(z)*3.)*smoothstep(.12,.45,y)*.32;}
    float a=atan(v.z,v.x)/6.2832+.5;for(int i=2;i>=0;i--){float k=float(i),N=26.+k*17.,f=a*N,id=floor(f),x=fract(f)-.5,h=.10+.26*h3(vec3(id,k,1.))+(2.-k)*.035,tr=.045+.05*h3(vec3(id,k,4.)),oc=.35+.65*step(.25,h3(vec3(id,k,8.)));h*=oc;float esc=N/6.2832;x+=.05*sin(y*22.+id)*(1.-y*3.);float t=smoothstep(.02,.0,abs(x)-tr*(1.+2.2*exp(-max(y,0.)*22.)))*step(y,h);
      float ho=fb(vec3(v.xz*26.,y*30.+k*5.));for(int j=0;j<4;j++){float e=float(j);vec2 o=vec2((h3(vec3(id,e,k+2.))-.5)*.34,h-e*.035+.02);t=max(t,smoothstep(.012,-.008,length(vec2((x-o.x)/esc,(y-o.y)*1.5))-.030-.045*ho-.012*h3(vec3(id,e,3.))));}
      c=mix(c,mix(mix(vec3(.13,.24,.20),vec3(.050,.112,.118),smoothstep(.02,.26,y)),vec3(.15,.26,.21),k*.46),t*step(-.2,y));}
    c=mix(c,vec3(.30,.44,.34),exp(-max(y,0.)*13.)*.75);
  }else{ // otro planeta: nubes en espiral, dos soles y un gigante con anillos
    vec3 q=v*2.2+vec3(0.,0.,0.);float n1=fb(q+fb(q*1.7+4.)*1.9),ba=.5+.5*sin(y*13.+n1*9.);c=mix(vec3(.96,.44,.40),vec3(.10,.10,.34),smoothstep(-.05,.62,y));c=mix(c,mix(vec3(.20,.62,.62),vec3(.78,.26,.62),ba),smoothstep(.36,.72,n1)*.62*smoothstep(1.,.15,y));c+=estrellas(v,.6)*smoothstep(.25,.7,y);
    c+=vec3(1.,.82,.55)*(pow(so,7.)*.35+pow(so,60.)*.5+smoothstep(.9975,.9982,so)*2.);float s2=max(dot(v,normalize(uD+vec3(.34,-.10,-.22))),0.);c+=vec3(.55,1.,.85)*(pow(s2,50.)*.35+smoothstep(.9990,.9994,s2)*1.8);
    vec3 e=normalize(vec3(-.62,.40,-.55)),ex=normalize(cross(e,vec3(.25,1.,.0))),ey=cross(ex,e);float ez=dot(v,e);if(ez>.2){vec2 p=vec2(dot(v,ex),dot(v,ey))/ez;float r=length(p),R=.27,z=sqrt(max(0.,1.-r*r/(R*R)));vec2 w2=vec2(p.x,p.y*4.2+p.x*.5);float ra=length(w2)/R,an=smoothstep(1.35,1.42,ra)*smoothstep(2.35,2.25,ra)*(.45+.55*n3(vec3(ra*17.,1.,2.)))*step(.08,abs(ra-1.86));
      if(r<R){vec3 N=ex*p.x/R+ey*p.y/R-e*z;float b2=.5+.5*sin(p.y*58.+fb(vec3(p*9.,2.))*7.);vec3 k=mix(vec3(.95,.62,.30),mix(vec3(.62,.22,.44),vec3(.98,.84,.62),b2),.75);float l=smoothstep(-.35,.8,dot(N,uD));vec3 g=k*(.12+1.*l);g=mix(g,c,.12);c=mix(c,g,smoothstep(R,R-.006,r));}
      float de=r<R?step(w2.y,0.):1.;c=mix(c,vec3(1.,.80,.58)*.95,an*de*.8);}
    vec3 e2=normalize(vec3(.75,.55,-.2));float r2=acos(clamp(dot(v,e2),-1.,1.));if(r2<.085){float l=smoothstep(-.02,.06,dot(v-e2,uD));c=mix(c,mix(vec3(.08,.16,.20),vec3(.45,.95,.80),l)*(.6+.6*fb(v*24.)),smoothstep(.085,.081,r2));}
    c=mix(c,vec3(1.,.60,.46),exp(-max(y,0.)*10.)*.6);
  }
  gl_FragColor=vec4(c,1.);}`;
const escCielo=new THREE.Scene(),matCielo=new THREE.ShaderMaterial({uniforms:{w:{value:0},uD:{value:DSOL}},side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FCIELO});
escCielo.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,24),matCielo));
const nuevoCubo=(t,mip)=>new THREE.WebGLCubeRenderTarget(t,mip?{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}:{});
const cielos=[nuevoCubo(conf.graf?1024:512),nuevoCubo(conf.graf?1024:512)],reflejos=[nuevoCubo(128,1),nuevoCubo(128,1)];
const carasCubo=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]]; // sentido de cada cara
const camCielo=new THREE.CubeCamera(1,200,cielos[0]),camRefl=new THREE.CubeCamera(.5,400,reflejos[0]);camRefl.position.set(0,7,0);camRefl.children.forEach(c=>c.layers.enable(5));
function cara(cam,rt,esc,i){cam.renderTarget=rt;cam.parent===null&&cam.updateMatrixWorld();renderer.setRenderTarget(rt,i);renderer.render(esc,cam.children[i]);}
function hornearCielo(r,mundo,i){matCielo.uniforms.w.value=mundo;fuera(()=>cara(camCielo,cielos[r],escCielo,i));}
// Lo que reflejan los charcos y el metal: el cielo más la ciudad vista desde el centro
function hornearReflejo(r,i){const a=[U.uEa.value,U.uEb.value,U.uModo.value,U.uCa.value,U.uCb.value];U.uEa.value=U.uEb.value=cielos[r].texture;U.uCa.value=U.uCb.value=cielos[r].texture;U.uModo.value=r;const v=rig.visible;rig.visible=false;fuera(()=>cara(camRefl,reflejos[r],scene,i));rig.visible=v;[U.uEa.value,U.uEb.value,U.uModo.value,U.uCa.value,U.uCb.value]=a;}
for(let i=0;i<6;i++)hornearCielo(0,0,i);
U.uCa.value=U.uCb.value=cielos[0].texture;U.uEa.value=U.uEb.value=cielos[0].texture;
const domo=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
  fragmentShader:PRECI+`uniform samplerCube uCa,uCb;uniform vec4 uFr,uAv;uniform vec3 uCf;uniform float uOsc,uModo,uT;varying vec3 d;void main(){vec3 v=normalize(d),c;if(uModo>-.5)c=uModo<.5?texture(uCa,v).rgb:texture(uCb,v).rgb;else if(uFr.w<.5)c=texture(uCa,v).rgb;else{
    float k=(1.-dot(v,uAv.xyz))*.5,b=uAv.w-k+.02*sin(v.y*21.+uT*3.)*sin(v.x*17.-uT*2.);c=b>0.?texture(uCb,v).rgb:texture(uCa,v).rgb;c+=uCf*(exp(-abs(b)*42.)*1.1+exp(-abs(b)*9.)*.25);}
    gl_FragColor=vec4(c*(1.-uOsc*.8),1.);}`}));
domo.frustumCulled=false;domo.renderOrder=40;domo.layers.enable(5);scene.add(domo);

// ---------- Sombras de la ciudad: un solo mapa que se rehace cuando algo cambia ----------
const sombraRt=cal.sombra?new THREE.WebGLRenderTarget(cal.sombra,cal.sombra,{depthTexture:new THREE.DepthTexture(cal.sombra,cal.sombra,THREE.UnsignedIntType)}):null;
const camSol=new THREE.OrthographicCamera(-150,150,120,-120,1,420);camSol.position.copy(DSOL).multiplyScalar(210);camSol.lookAt(0,0,0);camSol.updateMatrixWorld();camSol.layers.set(2);
const matSombra=new THREE.ShaderMaterial({colorWrite:false,vertexShader:GPRISMA+'\n#ifndef USE_INSTANCING\nattribute vec3 aPc,aPt;\n#define instanceMatrix mat4(aPt.x,0.,0.,0.,0.,aPt.y,0.,0.,0.,0.,aPt.z,0.,aPc,1.)\n#endif\nattribute vec3 aCen,aTam;void main(){vec3 w=(instanceMatrix*vec4(position,1.)).xyz;if(aRad.x>0.){vec3 n;vec4 e;prisma(position,normal,aCen,aTam,instanceMatrix[3].xyz,vec3(instanceMatrix[0][0],instanceMatrix[1][1],instanceMatrix[2][2]),w,n,e);}gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
let sombraSucia=true,sombraT=0;
if(sombraRt){U.uSm.value=sombraRt.depthTexture;U.uSmM.value.multiplyMatrices(camSol.projectionMatrix,camSol.matrixWorldInverse);}
function hornearSombra(rt,cam,cual){lotesSombra(true,cual);const o=scene.overrideMaterial;scene.overrideMaterial=matSombra;fuera(()=>{renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);});scene.overrideMaterial=o;lotesSombra(false);}
function pasoSombra(dt){
  sombraT-=dt;if(sombraRt&&sombraSucia&&sombraT<=0){sombraSucia=false;sombraT=.4;CIU.sombra.sucia=true;hornearSombra(sombraRt,camSol);}else pasoSombraFina(dt);
}
// Luces de los hechizos: las cuatro más cercanas iluminan la calle, las paredes y a los personajes
const lucesT=[];
function luz(p,c,fuerza,radio=11){lucesT.push({p:p.clone?p.clone():p,c:lin(c),f:fuerza,r:radio});}
const lucesF=[]; // destellos que se apagan solos
function fogonazo(p,c,f=6,r=15,dur=.45){if(lucesF.length>10)lucesF.shift();lucesF.push({p:p.clone(),c:lin(c),f,r,t:0,dur});}
function pasoLuces(dt){
  for(let i=lucesF.length-1;i>=0;i--){const l=lucesF[i];l.t+=dt;if(l.t>l.dur){lucesF.splice(i,1);continue;}const k=1-l.t/l.dur;lucesT.push({p:l.p,c:l.c,f:l.f*k*k,r:l.r});}
  const o=cabeza();for(const l of lucesT)l.o=l.f/(1+l.p.distanceToSquared(o)*.004);lucesT.sort((a,b)=>b.o-a.o);
  for(let i=0;i<4;i++){const l=lucesT[i];if(l){U.uLp.value[i].set(l.p.x,l.p.y,l.p.z,l.r);U.uLc.value[i].copy(l.c).multiplyScalar(l.f);}else U.uLp.value[i].w=0;}
  lucesT.length=0;
}
const matFisV=fis('#ffffff',0,.6,0,{vc:1,lote:1,doble:1}),matBrillo=new THREE.MeshBasicMaterial({vertexColors:true});
// ---------- Materiales de energía ----------
const mats={};
// Neón: núcleo casi blanco y borde de color, nunca un color plano
const matNeon=c=>{const col=new THREE.Color(c),ne=Math.max(col.r,col.g,col.b)>.55?1:0;return Object.assign(new THREE.ShaderMaterial({uniforms:{c:{value:col},w:{value:ne}},vertexShader:'varying vec3 vN,vV;void main(){vec4 p=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\nvec4 m=modelViewMatrix*p;vN=normalMatrix*n;vV=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 c;uniform float w;varying vec3 vN,vV;void main(){float k=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(c*(.62+.5*k)+vec3(pow(k,3.)*.5*w),1.);}'}),{color:col,fis:[0,.5,.9]});};
const basico=c=>mats[c]||(mats[c]=matNeon(c));
// Electricidad: hilo blanco dentro de un resplandor
const matArco=c=>mats['r'+c]||(mats['r'+c]=Object.assign(new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},uT},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,vertexShader:'varying vec3 vN,vV;void main(){vec3 p=position;p.xz*=3.4;vec4 m=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 c;uniform float uT;varying vec3 vN,vV;void main(){float k=abs(dot(normalize(vN),normalize(vV))),f=.8+.2*sin(uT*90.);gl_FragColor=vec4((c*pow(k,3.)*.8+vec3(1.)*pow(k,18.)*1.6)*f,0.);}'}),{color:new THREE.Color(c)}));
// Bola de fuego: la superficie hierve y las llamas se quedan atrás
const matFuego=(c,c2='#ffd86a')=>new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)},c2:{value:new THREE.Color(c2)}},vertexShader:RUIDO+`uniform float uT;varying float h;varying vec3 vN,vW;void main(){vec3 p=position,q=normalize(p);float n=n3(q*2.6+vec3(0.,0.,uT*4.))*.6+n3(q*6.+vec3(uT*5.,0.,uT*3.))*.4;h=n;p*=.72+n*.62;p.z-=max(0.,-q.z)*(1.+n*1.8)*length(position)*.9;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:RUIDO+`uniform vec3 c,c2;uniform float uT;varying float h;varying vec3 vN,vW;void main(){float k=abs(dot(normalize(vN),normalize(cameraPosition-vW))),n=fb(vW*2.6-vec3(0.,uT*2.,0.)),t=clamp(h*.9+k*.7+(n-.5)*1.1-.35,0.,1.);vec3 o=mix(c*vec3(.35,.12,.08),c,smoothstep(0.,.35,t));o=mix(o,c2,smoothstep(.35,.75,t));o=mix(o,vec3(1.,.98,.9),smoothstep(.75,1.,t));gl_FragColor=vec4(o,1.);}`});
// Remolino: vetas que suben en espiral dentro de un embudo transparente
const matTornado=(c,c2)=>new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)},c2:{value:new THREE.Color(c2)},a:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'uniform float uT;varying vec2 u;varying vec3 vN,vW;void main(){u=uv;vec3 p=position;float y=uv.y;p.xz*=.18+pow(y,1.35)*1.0+.07*sin(y*17.-uT*9.);p.x+=sin(y*4.2+uT*3.1)*.28*y;p.z+=cos(y*3.6+uT*2.6)*.28*y;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:RUIDO+`uniform float uT,a;uniform vec3 c,c2;varying vec2 u;varying vec3 vN,vW;void main(){float g=u.x*6.2832-mod(uT,62.8319)*6.+u.y*7.+.6*sin(uT*1.7+u.y*4.);vec3 q=vec3(cos(g)*1.7,sin(g)*1.7,u.y*3.2-uT*1.3);float n=n3(q)*.6+n3(q*vec3(2.6,2.6,1.4)+4.)*.4,v=cameraPosition==vW?0.:length(cameraPosition-vW),k=pow(abs(dot(normalize(vN),(cameraPosition-vW)/v)),.7);
    float s=smoothstep(.42,.8,n)*k*smoothstep(1.,.72,u.y)*smoothstep(0.,.05,u.y)*smoothstep(.8,4.,v)*a;vec3 o=mix(c,c2,smoothstep(.45,.9,n3(q*1.7+9.)))+vec3(1.)*pow(smoothstep(.62,.92,n),3.)*.7;gl_FragColor=vec4(o*s,s*.62);}`});
// Ola: agua translúcida con espuma en la cresta y reflejo del cielo
// Marea: agua con cuerpo. Refleja el cielo, se ve turquesa a contraluz, le corren vetas de luz y rompe en espuma
const matOla=new THREE.ShaderMaterial({uniforms:{...U,a:{value:1}},transparent:true,side:THREE.DoubleSide,vertexShader:'uniform float uT;varying vec2 u;varying vec3 vN,vW;void main(){u=uv;vec3 p=position;float k=uv.y;p.y+=(sin(p.x*1.3+uT*5.)*.16+sin(p.x*3.1-uT*7.)*.06)*k;p.z+=cos(p.x*1.9+uT*4.)*.16*k+sin(p.x*.8+uT*2.1)*.22*k*k;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:PRECI+RUIDO.replace('precision highp float;','')+`uniform samplerCube uEa;uniform vec3 uCs[2];uniform float uT,a;varying vec2 u;varying vec3 vN,vW;
  float ca(vec2 p){float s=0.;for(int i=0;i<2;i++){vec2 q=p+.55*sin(p.yx*1.7+uT*(1.1+float(i)*.5));s+=pow(1.-abs(sin(q.x*1.6)*sin(q.y*1.5+.6)),9.);p=mat2(.8,.6,-.6,.8)*p*1.35+1.7;}return s;}
  void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec3 N=normalize(vN);if(dot(N,v)<0.)N=-N;
    vec2 q=vec2(u.x*14.,u.y*5.-uT*1.7);float n=n3(vec3(q*1.3,uT)),n2=n3(vec3(q*3.1+4.,uT*1.6)),n3b=fb(vec3(u.x*26.,u.y*7.-uT*2.6,uT*.7));N=normalize(N+vec3(n-.5,(n2-.5)*.6,n2-.5)*.85);
    float f=.05+.95*pow(1.-max(dot(N,v),0.),4.);vec3 e=textureLod(uEa,reflect(-v,N),.6).rgb;
    float gr=smoothstep(.05,.9,u.y),luz=pow(gr,1.6)*(.55+.45*n);vec3 c=mix(vec3(.004,.05,.11),vec3(.02,.30,.42),gr)+vec3(.05,.62,.60)*luz*.75;c*=.75+uCs[0]*1.2;c+=vec3(.35,.95,.90)*ca(q*.9)*(.10+.30*gr);c+=e*f*1.5;
    vec3 h=normalize(v+normalize(vec3(.4,.8,.3)));c+=vec3(.9,.97,1.)*pow(max(dot(N,h),0.),90.)*1.6;
    float cr=smoothstep(.66,1.02,u.y+(n3b-.5)*.75),pie=smoothstep(.20,.0,u.y+(n3b-.5)*.30),hi=smoothstep(.60,.76,n3b)*smoothstep(.25,.75,u.y)*.55,es=clamp(cr+pie*.85+hi,0.,1.);
    c=mix(c,vec3(.80,.92,1.)*(.72+.35*n2)+vec3(.05,.16,.20),es);c=c/(1.+c*.16);
    gl_FragColor=vec4(c,(.84+.16*es)*smoothstep(.4,2.2,d)*smoothstep(.0,.05,u.x+(n3b-.5)*.05)*smoothstep(1.,.95,u.x-(n3b-.5)*.05)*(1.-smoothstep(.93,1.,u.y+(n3b-.5)*.22)*.75)*a);}`});
// Escudo: celdas hexagonales; las que reciben el golpe se encienden y la onda se propaga
const matEscudo=(c)=>new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)},h:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,1,9))},vi:{value:1},na:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec3 vO,vN,vW;void main(){vO=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:RUIDO+`uniform float uT,vi,na;uniform vec3 c;uniform vec4 h[4];varying vec3 vO,vN,vW;float hx(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
  void main(){vec3 o=vO,a=abs(o);vec2 p=o.xy/(1.+abs(o.z))*9.;vec2 r=vec2(1.,1.7320508),q=r*.5,x=mod(p,r)-q,y=mod(p-q,r)-q,g=dot(x,x)<dot(y,y)?x:y,id=p-g;float bo=.5-hx(g),l=smoothstep(.055,.0,bo);
    vec2 cc=id/9.;float cl=dot(cc,cc);vec3 ce=normalize(vec3(cc*2.,(1.-cl)*sign(o.z+.0001)));float k=abs(dot(normalize(vN),normalize(cameraPosition-vW))),f=pow(1.-k,2.6),d=distance(cameraPosition,vW),br=0.;
    for(int i=0;i<4;i++){float s=distance(ce,h[i].xyz),t=h[i].w;if(t<1.4){br+=smoothstep(.34,.0,abs(s-t*1.9))*(1.4-t)*1.3+smoothstep(.45,.0,s)*max(0.,.7-t)*2.2;}}
    float rn=h3(vec3(id,floor(uT*3.)+1.)),gr=step(vi,h3(vec3(id,7.)));float en=smoothstep(0.,1.,na*2.6-(1.-o.y)*.8);
    float s=(l*(.20+.55*f)+f*.55+step(.955,rn)*.10+br*(.35+l*.9)+gr*l*.5)*en*smoothstep(.25,.9,d);vec3 z=mix(c,vec3(1.),clamp(br*.6+l*f*.5,0.,1.));z=mix(z,vec3(1.,.35,.2),gr*.6);gl_FragColor=vec4(z*s,s*.30);}`});
const golpeEscudo=(m,dir)=>{const h=m.uniforms.h.value;h.unshift(h.pop());h[0].set(dir.x,dir.y,dir.z,0);};
const pasoEscudo=(m,dt)=>{for(const h of m.uniforms.h.value)h.w+=dt;m.uniforms.na.value=Math.min(1,m.uniforms.na.value+dt*4);};
// Haz continuo de energía
const matHaz=c=>new THREE.ShaderMaterial({uniforms:{uT,c:{value:new THREE.Color(c)},a:{value:1},l:{value:10}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 u;varying vec3 vN,vW;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:RUIDO+`uniform float uT,a,l;uniform vec3 c;varying vec2 u;varying vec3 vN,vW;void main(){float d=distance(cameraPosition,vW),k=abs(dot(normalize(vN),(cameraPosition-vW)/d)),y=u.y*l,g=u.x*6.2832;float n=fb(vec3(cos(g+y*.9)*1.4,sin(g+y*.9)*1.4,y*.7-uT*13.));float s=(pow(k,2.2)*(.35+n*1.1)+pow(k,14.)*1.6)*a*smoothstep(.35,1.4,d);gl_FragColor=vec4(mix(c,vec3(1.),clamp(pow(k,5.)+pow(n,5.)*3.,0.,1.))*s,s*.45);}`});
// Roca astillada para picos, colmillos y proyectiles de tierra
const geoRoca=(()=>{const g=new THREE.ConeGeometry(1,2,7,4).toNonIndexed(),p=g.attributes.position,h=(x,y,z)=>{const q=Math.sin(x*12.9+y*78.2+z*37.7)*43758.5;return q-Math.floor(q);};for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(h(Math.round(x*50),Math.round(y*50),Math.round(z*50))-.5)*.36*(1-Math.abs(y)*.6);p.setXYZ(i,x*(1+k)+y*.08,y+k*.25,z*(1+k*1.2));}g.computeVertexNormals();return g;})();
// Colmillo: un pico curvo y quebrado, con estratos y astillas a los lados
const geoColmillo=(()=>{const h=(a,b,c)=>{const q=Math.sin(a*12.9+b*78.2+c*37.7)*43758.5;return q-Math.floor(q);},P=[],tri=(a,b,c)=>P.push(...a,...b,...c),pico=(R,H,cx,cz,ix,iz,s,N=8,M=7)=>{const A=[];for(let j=0;j<=M;j++){const t=j/M,r=R*(1-t)*(1+.22*Math.sin(t*9+s))*(1-.35*t)+(j===M?.012:.035),l=[];for(let i=0;i<N;i++){const a=(i+(j%2)*.5)/N*6.2832,k=r*(.78+.44*h(i%N,j,s));l.push([cx+Math.cos(a)*k+ix*t*t,t*H+(j&&j<M?(h(i,j,s+3)-.5)*H*.07:0),cz+Math.sin(a)*k+iz*t*t]);}A.push(l);}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=A[j][i],b=A[j][(i+1)%N],c=A[j+1][i],d=A[j+1][(i+1)%N];tri(a,c,b);tri(b,c,d);}};
  pico(1,2,0,0,.42,.1,1);pico(.42,1.0,.78,.25,.42,.15,2,6,4);pico(.38,.85,-.72,.35,-.2,.3,3,6,4);pico(.34,.7,-.15,-.82,.1,-.35,4,6,4);pico(.26,.5,.5,-.7,.3,-.2,5,5,3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.translate(0,-1,0);g.computeVertexNormals();return g;})();
// Espada espectral con filo, nervio y guarda
const geoEspectro=(()=>{const f=new THREE.Shape();const M=[[.045,.02],[.058,.3],[.072,.75],[.054,1.22],[0,1.5]],G=[[.055,0],[.13,.012],[.2,.07],[.235,.12],[.222,.02],[.15,-.06],[.05,-.085],[.017,-.11],[.02,-.3],[.044,-.335],[.036,-.395],[0,-.425]];[...M,...M.slice(0,4).reverse().map(([x,y])=>[-x,y]),...G.map(([x,y])=>[-x,y]),...G.slice(0,11).reverse()].forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));return new THREE.ExtrudeGeometry(f,{depth:.02,bevelEnabled:true,bevelThickness:.022,bevelSize:.018,bevelSegments:1}).translate(0,-.5,-.01);})();
const geoEscama=(()=>{ // tramo de cuerpo de dragón: placa que se monta sobre la siguiente, cresta y espinas; lomo oscuro y vientre claro
  const L=[],mete=(g,f)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)L.push([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),...f(p.getX(i),p.getY(i),p.getZ(i))]);};
  const Z=[[-1.12,.50],[-1.0,.78],[-.72,.86],[-.2,.80],[.42,.70],[1.02,.44]],N=16,V3=[],I=[];Z.forEach(([z,r])=>{for(let i=0;i<=N;i++){const a=i/N*6.2832,s=Math.sin(a);V3.push(Math.cos(a)*r*.90,s*r*(s<0?.64:.80),z);}});
  for(let k=0;k<Z.length-1;k++)for(let i=0;i<N;i++){const q=k*(N+1)+i,w=q+N+1;I.push(q,q+1,w,q+1,w+1,w);}
  const c=new THREE.BufferGeometry();c.setAttribute('position',new THREE.Float32BufferAttribute(V3,3));c.setIndex(I);c.computeVertexNormals();
  mete(c,(x,y,z)=>{const l=y>.30?.55:y<-.22?1.55:1,b=z<-.85?1.22:1;return [l*b*(y<-.22?1.25:1),l*b,l*b*(y<-.22?.86:1)];});
  const cre=new THREE.ConeGeometry(.44,1.0,8,4).translate(0,.5,0),p=cre.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)*.17*(1-y*.3),y*.92+.52,p.getZ(i)-y*y*.85-.05);}cre.computeVertexNormals();mete(cre,(x,y)=>{const k=.42+Math.max(0,y-.7)*.9;return [k*1.5,k,k];});
  for(const s of [-1,1]){const e=new THREE.ConeGeometry(.12,.62,6,2).translate(0,.31,0);e.rotateX(-1.0);e.rotateZ(-s*1.15);e.translate(s*.64,.10,-.25);mete(e,()=>[1.9,1.6,1.35]);}
  const g=new THREE.BufferGeometry();[['position',0],['normal',3],['color',6]].forEach(([n,o])=>g.setAttribute(n,new THREE.Float32BufferAttribute(L.flatMap(v=>v.slice(o,o+3)),3)));return g;})();
const geoOla=(()=>{const g=new THREE.PlaneGeometry(1,1,40,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),v=p.getY(i)+.5,a=v*2.5,an=1-Math.pow(Math.abs(x*2),3)*.75;p.setXYZ(i,x*11,(Math.sin(a*.72)*2.6*Math.min(1,v*1.4)+v*.5)*an,(-Math.cos(a*1.05)*1.5*v+1.2*(1-v)+(v>.72?-(v-.72)*3.4:0))*an+(1-an)*1.2);}g.computeVertexNormals();return g;})();
// Púa de cristal: prisma de seis caras con punta tallada, compartida por todas
const geoPua=(()=>{const g=new THREE.LatheGeometry([[.001,-1],[.55,-1],[.70,-.1],[.58,.48],[.16,.93],[.001,1]].map(q=>new THREE.Vector2(...q)),6).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)+.05*Math.max(0,y),y,p.getZ(i)*.86);}g.computeVertexNormals();return g;})();
const geoGira=[0,1,2].map(i=>geoPiedra(1,i));
// Tornado que avanza, arrastra escombros y absorbe el elemento del suelo que cruza
function crearTornado(p,c1,c2,alto=9,ancho=3.4){
  const g=new THREE.Group(),geo=new THREE.CylinderGeometry(ancho,ancho,alto,28,18,true),a=new THREE.Mesh(geo,matTornado(c1,c2)),b=new THREE.Mesh(geo,matTornado(c2,c1));a.position.y=b.position.y=alto/2;b.scale.set(.62,1,.62);b.rotation.y=2;g.add(a,b);g.position.copy(p);scene.add(g);
  const giran=Array.from({length:9},(_,i)=>{const o=new THREE.Mesh(geoGira[i%3],liso3('#5b5048'));o.scale.setScalar(.13+(i%3)*.07);g.add(o);return o;});
  return {g,el:null,mezcla(el){this.el=el;const c=COLOR[el];a.material.uniforms.c.value.set(c);b.material.uniforms.c2.value.set(c);},
    paso(t,dt,f){g.scale.set(f,Math.max(.01,f),f);giran.forEach((o,i)=>{const y=((t*.35+i*.137)%1)*alto*.85,k=(.35+Math.pow(y/alto,1.3)*1.05)*ancho,q=t*(8-y*.4)+i*2.2;o.position.set(Math.cos(q)*k,y,Math.sin(q)*k);o.rotation.set(t*5+i,t*3,0);});
      const c=g.position;if(Math.random()<.5)fx({tp:8,p:new V(c.x+(Math.random()-.5)*2.4,c.y+.3,c.z+(Math.random()-.5)*2.4),c:HUMO[this.el||'tierra'],s:.7,s1:2.2,vida:.9,vel:new V((Math.random()-.5)*5,1.5,(Math.random()-.5)*5),a:.4,add:0});
      const k=celda(c.x,c.z);if(k>=0&&c.y<1){const e=CA[k]>.3?'fuego':EL[k]>.2?'rayo':HI[k]>.3?'hielo':VE[k]>.3?'veneno':AG[k]>.3?'agua':MU[k]>.3?'planta':null;if(e&&e!==this.el&&!(this.el==='fuego'&&e==='agua'))this.mezcla(e);}
      for(const e of escombros){const q=c.clone().sub(e.obj.position);if(Math.hypot(q.x,q.z)<8){e.quieto=false;e.vel.add(new V(-q.z*2+q.x*2,16,q.x*2+q.z*2).multiplyScalar(dt*1.5));}}},
    quitar(){scene.remove(g);geo.dispose();a.material.dispose();b.material.dispose();}};
}
// ===================================================================
//  EFECTOS VOLUMÉTRICOS · explosiones, humo, llamas y salpicaduras animadas cuadro a cuadro
// ===================================================================
// Tipos: 0 luz 1 destello 2 copo 3 hoja 4 burbuja 5 runa 6 polvo 7 explosión 8 humo 9 llama 10 salpicadura 11 chispa 12 anillo 13 arco 14 estrella 15 tinta
const uFlip={value:hornear(4,cal.capa*2,RUIDO+`varying vec2 u;uniform float k,px;float t;
float f3(vec3 p){return .55*n3(p)+.28*n3(p*2.1+5.)+.17*n3(p*4.3+9.);}
float de(vec3 p){float r=length(p*vec3(1.,k>.5&&k<1.5?1.05:1.,1.)),n=f3(p*(k<.5?2.7:2.1)+vec3(3.+k*7.,-t*(k<.5?2.6:1.3),k*5.)),R=k<.5?mix(.22,.74,1.-pow(1.-t,3.)):mix(.42,.72,t);
  return clamp(((R-r)*1.5+(n-.52)*1.7-smoothstep(k<.5?.45:.35,1.,t)*(1.25-n)*1.3)*2.6,0.,1.)*smoothstep(.98,.72,r);}
void main(){vec2 g=u*8.,c=floor(g),q=(fract(g)*2.-1.)*1.06;t=(c.x+(7.-c.y)*8.)/63.;
  if(k<1.5){float a=0.,h=0.,l=0.;for(int i=0;i<12;i++){vec3 p=vec3(q,1.-float(i)/5.5);if(dot(p,p)>1.05)continue;float d=de(p);if(d>.01){float s=de(p+vec3(.12,.26,.10)),o=(1.-a)*d*(k<.5?.62:.40),n=f3(p*3.1+vec3(0.,-t*3.,2.));a+=o;l+=o*(.18+.95*(1.-s));h+=o*clamp((1.25-t*1.55)*(1.7*n+.30)+(.45-length(p))*(1.-t)*1.3,0.,1.);}}
    gl_FragColor=vec4(a,a>.004?h/a:0.,a>.004?l/a:0.,1.);return;}
  if(k<2.5){float an=t*6.2832;vec2 p=vec2(q.x,q.y*.5+.5);vec3 z=vec3(cos(an),sin(an),0.)*.55;float a=f3(vec3(p.x*2.2,p.y*1.6-t*4.,1.)+z),b=f3(vec3(p.x*2.2,p.y*1.6-(t-1.)*4.,1.)+z),n=mix(a,b,t);p.x+=(n-.5)*1.5*p.y+sin(p.y*5.-t*12.57)*.10*p.y;
    float w=.78*pow(max(1.-p.y,0.),.8)*smoothstep(-.02,.34,p.y+.05),d=smoothstep(w+.01,w*.45,abs(p.x))*smoothstep(.20,.50,n+.50-p.y*.78)*smoothstep(1.,.9,p.y);d*=smoothstep(0.,.2,p.y)*smoothstep(1.,.88,abs(q.x));gl_FragColor=vec4(d,clamp(d*1.35-p.y*.85+n*.25,0.,1.),n,1.);return;}
  float R=1.-pow(1.-t,2.4),n2=n3(vec3(q*3.6+2.,t*2.2)),ni=smoothstep(1.,.05,length(q*vec2(1.,1.12)+vec2(0.,t*.28))/(.20+.70*R))*clamp(n2*1.7-.42,0.,1.)*pow(1.-t,1.6)*.62,h=0.;
  for(int i=0;i<30;i++){float f=float(i),a=f*2.399+h3(vec3(f,3.,7.))*.7,v=.22+.74*h3(vec3(f,1.,2.));vec2 d=vec2(cos(a),sin(a)*.82+.42),o=d*v*R,w=d*v*2.6*pow(1.-t,1.4)-vec2(0.,1.9*t);o.y-=t*t*.8;float l=length(w);w/=max(l,.001);vec2 e=q-o;float s=(.006+.013*h3(vec3(f,5.,1.)))*(1.-t*.35),L=s*(1.4+l*3.4),u=dot(e,w)/L,k=dot(e,vec2(-w.y,w.x))/(s*(1.-.45*clamp(u,-1.,1.)));h=max(h,smoothstep(1.,.35,u*u+k*k));}
  float d=max(ni,h*(1.-smoothstep(.72,1.,t)));gl_FragColor=vec4(d*smoothstep(1.,.93,max(abs(q.x),abs(q.y))),h,.35+.65*n2,1.);}`,THREE.ClampToEdgeWrapping,1)};
const NFX=cal.fx+160,fxG=(()=>{const g=new THREE.InstancedBufferGeometry();g.index=new THREE.BufferAttribute(new Uint16Array([0,1,2,2,1,3]),1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));
  for(const k of ['iA','iB','iC'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(NFX*4),4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('iD',new THREE.InstancedBufferAttribute(new Float32Array(NFX*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g;})();
const matFx=new THREE.ShaderMaterial({uniforms:{...U,uFlip},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 iA,iB,iC,iD;varying vec2 q;varying vec4 vB;flat varying vec4 vC;varying float vN2,vPi;uniform float uT;
  void main(){vec4 m=viewMatrix*vec4(iA.xyz,1.);float z=-m.z,s=iA.w;q=position.xy;vec2 o=position.xy;float tp=floor(iC.x+.5);
    if(tp==11.){vec3 v=mat3(viewMatrix)*iD.xyz;float l=length(v.xy);vec2 d=l>.01?v.xy/l:vec2(0.,1.);o=vec2(-d.y,d.x)*o.x*s*.16+d*o.y*(s*.35+min(l*.035,1.1));}
    else if(tp==9.){o*=vec2(s*.80,s);o.y+=s*.72;}
    else{float c=cos(iC.z),e=sin(iC.z);o=mat2(c,e,-e,c)*o*s;}
    float dz=min(s*.35,z*.25);m.xy+=o;m.z+=dz;if(tp==16.){m=viewMatrix*vec4(iA.xyz+vec3(position.x,0.,position.y)*s,1.);z=-m.z;}vPi=iD.w<-900.?9.:(iA.y+dot(viewMatrix[1].xyz,vec3(o,dz))-iD.w)/max(.06,s*.34);float r=max(s,.12);vB=iB;vB.a*=smoothstep(r*.30+.08,r*1.25+.35,z);vC=iC;vN2=z;gl_Position=projectionMatrix*m;if(vB.a<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:PRECI+`uniform sampler2DArray uFlip;uniform vec3 uSol[2],uCs[2],uLc[4];uniform vec4 uLp[4];uniform float uT;varying vec2 q;varying vec4 vB;flat varying vec4 vC;varying float vN2,vPi;
  vec3 pel(float k,float t){float f=clamp(t,0.,.999)*63.,i=floor(f);vec2 g=clamp(q*.5+.5,.01,.99);vec2 a=(vec2(mod(i,8.),7.-floor(i/8.))+g)/8.;float j=min(i+1.,63.);vec2 b=(vec2(mod(j,8.),7.-floor(j/8.))+g)/8.;return mix(texture(uFlip,vec3(a,k)).rgb,texture(uFlip,vec3(b,k)).rgb,f-i);}
  void main(){float tp=floor(vC.x+.5),t=vC.y,r=length(q),a=0.,ad=vC.w,pi=clamp(vPi,0.,1.);pi*=pi*(3.-2.*pi);if(pi<.004)discard;vec3 c=vB.rgb,o;float bl=step(.5,max(c.r,max(c.g,c.b)));
    if(tp>6.5&&tp<10.5){vec3 p=pel(tp==7.?0.:tp==8.?1.:tp==9.?2.:3.,tp==9.?fract(t):t);a=p.x*vB.a*pi;if(a<.004)discard;
      if(tp==7.){vec3 hu=(uCs[0]*1.3+uSol[0]*p.z*.8)*.20;float h=p.y;vec3 f=mix(c*vec3(.58,.30,.24),c*vec3(1.,.95,.88),smoothstep(.16,.58,h))*smoothstep(.0,.20,h);f=mix(f,mix(c,vec3(1.,.87,.60),.74),smoothstep(.60,.98,h));o=hu*(1.-smoothstep(.0,.55,h))+f;o=min(o,vec3(1.));a=min(1.,a*1.15);ad=max(ad*.35,h*.08);}
      else if(tp==8.){o=c*(uCs[0]*1.5+uSol[0]*p.z*.55+uLc[0]*.16*max(0.,1.-r*.4)*step(.1,uLp[0].w));o=sqrt(o/(1.+o*.6))*.92;a*=.72;}
      else if(tp==9.){float h=p.y;o=mix(c*vec3(.60,.32,.26),c*vec3(1.,.95,.88),smoothstep(.10,.52,h));o=mix(o,mix(c,vec3(1.,.88,.60),.72),smoothstep(.56,1.,h));a*=.80;ad=.24;}
      else{o=c*(.30+.42*p.z+.20*p.y)+vec3(1.)*p.y*p.z*.22;ad=.18;}
      gl_FragColor=vec4(o*a,a*(1.-ad));return;}
    if(tp==11.){float k=1.-abs(q.x),l=1.-abs(q.y);a=pow(k,2.)*pow(l,1.2);o=c*a+vec3(1.)*pow(k,8.)*l*.9*bl;gl_FragColor=vec4(o*vB.a,0.);return;}
    if(r>1.)discard;float n=smoothstep(.45,0.,r)*bl,s=pow(1.-r,1.7);
    if(tp==1.||tp==14.){s=exp(-abs(q.x*q.y)*(tp==14.?150.:70.))*pow(1.-r,1.2)+pow(1.-r,4.);n=pow(1.-r,3.);}
    else if(tp==2.){float an=atan(q.y,q.x);s=smoothstep(.22,.0,abs(sin(an*3.))*r)*(1.-r)*1.5+pow(1.-r,5.);n=s*.5;}
    else if(tp==3.){s=1.-smoothstep(.75,1.,length(vec2(q.x*2.7,q.y*1.05)));s*=.7+.3*step(.05,abs(q.x));n=0.;ad=0.;}
    else if(tp==4.){float bb=smoothstep(.90,.84,r);s=bb*(.05+.34*pow(r/.88,5.))+smoothstep(.17,.03,length((q-vec2(-.30,.36))*vec2(1.,1.5)))*.55+smoothstep(.10,.02,length(q-vec2(.34,-.36)))*.22;n=smoothstep(.13,.0,length((q-vec2(-.30,.36))*vec2(1.,1.5)))*.7;}
    else if(tp==5.){float d=abs(q.x)+abs(q.y);s=smoothstep(.08,.0,abs(d-.8))+smoothstep(.08,.0,abs(d-.4))*.8+smoothstep(.05,.0,min(abs(q.x),abs(q.y)))*step(d,.4)*.7;n=s*.3;}
    else if(tp==6.){s=pow(1.-r,1.2)*.42;n=0.;ad=0.;}
    else if(tp==12.){float w=.11*(1.-t)+.02;s=smoothstep(w,.0,abs(r-.90+w*.4))*.85;n=smoothstep(w*.3,.0,abs(r-.90+w*.4))*.4;}
    else if(tp==13.){float y=q.y,x=q.x+.34*sin(y*7.+vC.z*9.+floor(uT*24.)*2.1)*.6+.16*sin(y*19.+floor(uT*24.)*3.7);s=smoothstep(.13,.0,abs(x))*(1.-y*y);n=smoothstep(.045,.0,abs(x))*(1.-y*y);}
    else if(tp==15.){float an=atan(q.y,q.x),e=.62+.3*abs(fract(an*2.069+vC.z)-.5)*2.;s=step(r,e);float b=step(r,e-.13);gl_FragColor=vec4(mix(vec3(.05,.03,.1),mix(c,vec3(1.,.95,.6),step(r,e*.55)),b)*s*vB.a,s*vB.a);return;}
    if(tp==16.){float w=.13*(1.-t)+.025,e=abs(r-.90);s=smoothstep(w,.0,e)*.8+smoothstep(.35,.9,r)*smoothstep(.97,.88,r)*.22;n=smoothstep(w*.35,.0,e)*.35;}
    a=min(1.,s*1.4)*vB.a*(tp==12.?pi:1.);gl_FragColor=vec4((c+n*.8)*a,a*(1.-ad));}`});
const mallaFx=new THREE.Mesh(fxG,matFx);mallaFx.frustumCulled=false;mallaFx.renderOrder=6;scene.add(mallaFx);
const colF={},cf=c=>colF[c]||(colF[c]=new THREE.Color(c));
let presup=1; // baja solo si el visor empieza a perder fluidez
// Agrega una partícula. o: {tp,p,c,s,s1,vel,vida,g,dr,vr,add,a,k}
const pFx={p:new V(0,-99,0),y:0,t:-9},pisoFx=p=>{if(p.y>60)return -1e3;if(relojJuego-pFx.t<.3&&Math.abs(p.x-pFx.p.x)<1&&Math.abs(p.z-pFx.p.z)<1&&p.y>pFx.y-.1&&p.y<pFx.p.y+1.6)return pFx.y;pFx.p.copy(p);pFx.t=relojJuego;return pFx.y=suelo(p).y;};
function fx(o){if(parts.length>=cal.fx*presup&&!o.imp)return null;if((o.tp===7||o.tp===8||o.tp===10||o.tp===12)&&(o.s1||o.s)>.45)o.py=pisoFx(o.p);o.vida=o.vida||.8;o.v0=o.vida;o.p=o.p.clone();o.vel=o.vel||new V();o.c=o.c.isColor?o.c:cf(o.c);o.rot=o.rot??Math.random()*6.28;o.g=o.g||0;o.f=o.tp;parts.push(o);return o;}
const alAzar=(f=1)=>new V().randomDirection().multiplyScalar(f);
function dibujarFx(){
  const A=fxG.attributes,a=A.iA.array,b=A.iB.array,c=A.iC.array,d=A.iD.array;let n=0;
  for(let pasada=0;pasada<2;pasada++)for(const q of parts){ // primero lo opaco (humo), después lo que brilla
    const hu=q.f===8||q.f===6||q.f===3;if(hu!==!pasada||n>=NFX)continue;
    const t=1-q.vida/(q.v0||(q.v0=q.vida)),e=1-(1-t)*(1-t),s=q.s1?q.s+(q.s1-q.s)*e:q.tp===undefined?q.s*1.25:q.s,al=(q.a??1)*(q.f===7?1:q.f===9?Math.min(1,t*7,(1-t)*3.5):q.f===8?Math.min(1,t*6)*(1-t*t):Math.min(1,(1-t)*2.6));
    a[n*4]=q.p.x;a[n*4+1]=q.p.y;a[n*4+2]=q.p.z;a[n*4+3]=s;b[n*4]=q.c.r;b[n*4+1]=q.c.g;b[n*4+2]=q.c.b;b[n*4+3]=al;
    c[n*4]=q.f||0;c[n*4+1]=q.f===9?(q.rot+t*1.3)%1:t;c[n*4+2]=q.f===9?0:(q.rot||0)+(q.vr||0)*t;c[n*4+3]=q.add??1;d[n*4]=q.vel.x;d[n*4+1]=q.vel.y;d[n*4+2]=q.vel.z;d[n*4+3]=q.py??-1e3;n++;
  }
  fxG.instanceCount=n;mallaFx.visible=n>0;for(const k of ['iA','iB','iC','iD']){A[k].updateRange.count=n*A[k].itemSize;A[k].needsUpdate=true;}
}
// ---------- Sellos mágicos: un círculo distinto por elemento, se dibuja solo y se deshace ----------
const LADOS={fuego:3,agua:12,hielo:6,rayo:5,tierra:4,viento:9,planta:8,veneno:7,luz:10,vacio:11,mistico:7,dragon:8,vida:6,fractura:5};
const texSello={};
function dibujoSello(el){
  if(texSello[el])return texSello[el];
  const T=512,v=document.createElement('canvas');v.width=v.height=T;const g=v.getContext('2d'),n=LADOS[el]||6;let z=n*977+el.length*31;const r=()=>(z=(z*16807)%2147483647)/2147483647;
  g.translate(T/2,T/2);g.strokeStyle=g.fillStyle='#fff';g.lineCap='round';g.lineJoin='round';const aro=(q,w)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,q,0,7);g.stroke();},P=(i,q,m=n,d=0)=>[Math.cos((i+d)/m*6.2832-1.5708)*q,Math.sin((i+d)/m*6.2832-1.5708)*q];
  aro(244,5);aro(232,2);aro(186,2);aro(178,5);
  const m=28;for(let i=0;i<m;i++){g.save();g.rotate(i/m*6.2832);g.translate(0,-209);g.lineWidth=3.6;g.beginPath();const pt=()=>[(r()-.5)*19,(Math.floor(r()*3)-1)*12];g.moveTo(...pt());for(let k=0;k<3;k++)g.lineTo(...pt());if(r()<.5){g.moveTo(-8,-13);g.lineTo(8,-13);}g.stroke();g.restore();} // letras rúnicas
  const st=n>4?Math.max(2,Math.floor(n/2.4)):1;g.lineWidth=4;g.beginPath();for(let i=0;i<n;i++){g.moveTo(...P(i,176));g.lineTo(...P(i+st,176));}g.stroke();
  if(n<5){g.beginPath();for(let i=0;i<n;i++){g.moveTo(...P(i,176,n,.5));g.lineTo(...P(i+1,176,n,.5));}g.stroke();}
  for(let i=0;i<n;i++){g.lineWidth=3;g.beginPath();g.arc(...P(i,176),13,0,7);g.stroke();g.beginPath();g.arc(...P(i,176),5,0,7);g.fill();}
  aro(76,3);aro(66,5);g.lineWidth=5;g.beginPath();
  if(el==='fuego'){g.moveTo(0,42);g.bezierCurveTo(-48,30,-26,-10,-6,-48);g.bezierCurveTo(4,-18,40,2,0,42);}else if(el==='agua')for(const y of [-20,4,28]){g.moveTo(-40,y);g.bezierCurveTo(-20,y-22,-10,y+18,8,y);g.bezierCurveTo(20,y-14,30,y+8,40,y-4);}
  else if(el==='hielo')for(let i=0;i<6;i++){g.moveTo(0,0);g.lineTo(...P(i,46,6));g.moveTo(...P(i,28,6));g.lineTo(...P(i,42,6,.35));g.moveTo(...P(i,28,6));g.lineTo(...P(i,42,6,-.35));}
  else if(el==='rayo'){g.moveTo(14,-46);g.lineTo(-20,4);g.lineTo(4,4);g.lineTo(-12,46);g.lineTo(24,-10);g.lineTo(0,-10);g.closePath();}else if(el==='planta'){g.moveTo(0,44);g.lineTo(0,-10);g.moveTo(0,20);g.bezierCurveTo(-46,14,-40,-20,-34,-26);g.bezierCurveTo(-10,-20,0,0,0,20);g.moveTo(0,0);g.bezierCurveTo(44,-6,38,-36,32,-44);g.bezierCurveTo(8,-38,0,-20,0,0);}
  else if(el==='vida'){g.moveTo(0,-40);g.lineTo(0,40);g.moveTo(-40,0);g.lineTo(40,0);}else{const q=(n%4)+3;for(let i=0;i<=q;i++)g[i?'lineTo':'moveTo'](...P(i,44,q));for(let i=0;i<=q;i++)g[i?'lineTo':'moveTo'](...P(i,24,q,.5));}
  g.stroke();const t=new THREE.CanvasTexture(v);t.anisotropy=4;return texSello[el]=t;
}
const sellos=[],geoSello=new THREE.PlaneGeometry(2,2);
const matSello=(el,c)=>new THREE.ShaderMaterial({uniforms:{t:{value:dibujoSello(el)},c:{value:new THREE.Color(c)},k:{value:0},f:{value:1},uT},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec2 q;varying float z;void main(){q=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform sampler2D t;uniform vec3 c;uniform float k,f,uT;varying vec2 q;varying float z;void main(){float r=length(q),a=atan(q.y,q.x)/6.2832+.5;float e=step(r,1.);if(r>1.)discard;
    float g=uT*.35;mat2 A=mat2(cos(g),sin(g),-sin(g),cos(g)),B=mat2(cos(g),-sin(g),sin(g),cos(g));vec2 p=(r>.70?A:B)*q;float m=texture2D(t,p*.97*.5+.5).a,fw=fwidth(m);m=mix(m,clamp((m-.5)/max(fw,.03)+.5,0.,1.),smoothstep(.45,.10,fw));
    float v=smoothstep(a-.03,a+.03,k*1.1),bo=smoothstep(.05,.0,abs(a-k*1.1))*step(k,.97);m=m*v+bo*m*1.5;float ha=pow(max(0.,1.-abs(r-.72)*2.6),2.)*.16*v;
    float s=(m*.82+ha*.8)*f*smoothstep(.18,.75,z);gl_FragColor=vec4(mix(c,vec3(1.),m*.2+bo*.35)*s,s*.16);}`});
// Aparece trazándose, gira y se expande al desaparecer
function sello(el,p,normal,radio=.8,dur=.9,c=COLOR[el]||'#ffffff',sigue){
  if(sellos.length>=12){const v=sellos.shift();scene.remove(v.o);v.o.material.dispose();}
  const o=new THREE.Mesh(geoSello,matSello(el,c));o.position.copy(p);o.quaternion.setFromUnitVectors(new V(0,0,1),normal.clone().normalize());o.renderOrder=5;scene.add(o);const s={o,t:0,dur,radio,sigue,fu:radio>1.4?.55:1,fin(){s.dur=Math.min(s.dur,s.t+.3);}};sellos.push(s);return s;
}
function pasoSellos(dt){for(let i=sellos.length-1;i>=0;i--){const s=sellos[i];s.t+=dt;const u=s.o.material.uniforms,q=s.dur-s.t;u.k.value=Math.min(1,s.t/Math.min(.35,s.dur*.4));u.f.value=s.fu*Math.min(1,Math.max(0,q/.28));s.o.scale.setScalar(s.radio*(.72+.28*Math.min(1,s.t*5)+(q<.28?(.28-q)*1.2:0)));if(s.sigue)s.sigue(s.o);if(q<=0){scene.remove(s.o);s.o.material.dispose();sellos.splice(i,1);}}}
// ---------- Impactos por capas: destello, bola de fuego, humo, chispas y onda ----------
const HUMO={fuego:'#8a7468',agua:'#dfefff',hielo:'#e8f8ff',rayo:'#9fb4d8',tierra:'#b08a62',viento:'#e8fff4',planta:'#a8d890',veneno:'#8fc22a',luz:'#fff0c0',vacio:'#5a2f8f',mistico:'#c79aff',dragon:'#6fd8c0'};
function estallido(el,p,r=3,imp=false){
  const c=COLOR[el]||'#ffb04a',h=HUMO[el]||'#998877',k=Math.min(1.6,.45+r*.18);
  fx({tp:14,p,c,s:r*.55,s1:r*1.15,vida:.16,imp:1});fogonazo(p,c,7+r*1.4,r*3.4+5,.5);
  if(['fuego','dragon','luz','rayo','vacio','mistico'].includes(el)||!EST[el])for(let i=0;i<4;i++)fx({tp:7,p:p.clone().add(alAzar(r*.22)),c:i%2?c:el==='fuego'?'#ffa030':c,s:r*.30,s1:r*(.58+i*.07),vida:.6+i*.15,vel:alAzar(r*.5),add:0,imp:i<2});
  if(el==='agua'||el==='hielo'||el==='veneno'||el==='planta')for(let i=0;i<4;i++)fx({tp:10,p:p.clone().add(alAzar(r*.15)),c:el==='hielo'?'#d8f6ff':el==='planta'?'#7fd05a':c,s:r*.25,s1:r*(.55+i*.1),vida:.5+i*.12,imp:i<2});
  for(let i=0;i<5;i++)fx({tp:8,p:p.clone().add(alAzar(r*.25)),c:h,s:r*.26,s1:r*(.52+Math.random()*.3),vida:1.1+Math.random()*.9,vel:alAzar(r*.35).add(new V(0,.9,0)),g:-.5,dr:1.4,a:.62,add:0,vr:(Math.random()-.5)*1.5});
  for(let i=0;i<12*k;i++)fx({tp:11,p,c:i%3?c:'#fff2c8',s:.16+Math.random()*.2,vida:.35+Math.random()*.5,vel:alAzar(5+r*2.4*Math.random()),g:9,dr:.8});
}

// Copas: un centro oscuro y un manto de hojas que se mecen
const geoCopa=(()=>{ // un centro oscuro y racimos de hojas recortadas a su alrededor
  const a=new THREE.IcosahedronGeometry(.37,1),P=[],N=[],T=[],q=a.attributes.position;{const m=new THREE.IcosahedronGeometry(.43,0).attributes.position,v=new V();for(let i=0;i<m.count;i++){v.fromBufferAttribute(m,i);P.push(v.x,v.y,v.z);v.normalize();N.push(v.x,v.y,v.z);T.push(-1,-1);}}const n8=P.length/3;for(let i=0;i<q.count;i++){const v=new V().fromBufferAttribute(q,i),k=1+.10*Math.sin(v.x*17+v.y*9)*Math.cos(v.z*15-v.y*6);P.push(v.x*k,v.y*k,v.z*k);v.normalize();N.push(v.x,v.y,v.z);T.push(-1,-1);}
  const n00=n8;const n0=P.length/3;let z=9;const r=()=>(z=(z*16807)%2147483647)/2147483647,M=96,MF=34;
  for(let j=0;j<M;j++){const i=(j*37)%M,y=1-2*(i+.5)/M,g=i*2.39996,w=Math.sqrt(1-y*y),c=new V(Math.cos(g)*w,y,Math.sin(g)*w),t=new V(r()-.5,r()-.5,r()-.5).cross(c).normalize(),b=c.clone().cross(t).addScaledVector(c,(r()-.5)*1.1).normalize(),k=.40+r()*.09,l=(.115+r()*.05)*(j<MF?1.22:1),O=c.clone().multiplyScalar(k);
    const E=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[O.clone().addScaledVector(t,x*l).addScaledVector(b,y*l),(x+1)/2,(y+1)/2]);for(const m of [0,1,2,0,2,3]){const [v,u,h]=E[m];P.push(v.x,v.y,v.z);N.push(c.x,c.y,c.z);T.push(u*.998+.001+i,h);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setDrawRange(n00,1/0);const NV=[[n00,1/0],[n00,n0+MF*6-n00],[n00,n0-n00],[0,n00]];g.userData.tramos=NV;g.userData.nivel=(m,n)=>{if(m.userData.nv!==n){m.userData.nv=n;m.geometry.setDrawRange(NV[n][0],NV[n][1]);}};return g;})();
const T0=['#b5533c','#3f6f8f','#7a5c99','#3d7a63','#c08a3e','#8a4f68','#4d5f9e','#a8674a','#5d7a8c'],TIPO={};
for(const [t,l] of [[0,T0],[1,['#a4adc6','#b9c1d2','#e6ebf5','#f2f4fa','#c3cad9','#b8c0cf','#d9d9e0','#ffffff']],[2,['#343944']],[3,['#8c93a3','#c9cedb','#c9b98f']],[4,['#8b5a2b','#5c3a1c','#3a2418','#6b4a2b','#5a4632']],[5,['#2b3040','#3a3f4f','#5a6272','#8891a8','#5d6680','#7f8cb0','#a4a9b1','#15171c','#e8b81f','#b78f10','#5d6670']],[7,['#3f8a4f','#4f9a5a','#2f6f45','#6fc27a','#2f6b3c','#5fae69']],[8,['#4fb8e8']],[9,['#1b2238','#163049','#3f79a8','#22407a','#2b6f9a']],[10,['#bfb8a4','#d5cfbf','#efe9da','#8d93a8','#6f768d','#9aa0b5','#c9a86a','#b8965c','#8a6f42','#8f949c','#3d5a7a']]])for(const c of l)TIPO[c]=t;
let pinturaAuto=false;const tipoDe=c=>pinturaAuto&&!['#1b2238','#15171c','#fff6d8','#ff3344'].includes(c)?11:LUCES.has(c)?6:TIPO[c]??11;
function sectorDe(x,z){
  const i=Math.floor((x+150)/30),j=Math.floor((z+150)/30),k=i+','+j;
  let s=sectores.get(k);if(!s){s={x:i*30-135,z:j*30-135,cajas:[],decos:[],sucio:true,f:{}};sectores.set(k,s);}
  return s;
}
const colorTmp=new THREE.Color(),matTmp=new THREE.Matrix4(),quatNulo=new THREE.Quaternion(),posTmp=new V(),tamTmp=new V();
// De qué caja entera salió: así un pedazo conserva sus ventanas, luces, bordes y textura
const cuna=o=>({c:o.getCenter(new V()).toArray(),s:o.getSize(new V()).toArray()});
const geoRueda=(()=>{const g=new THREE.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2);return [g,g.clone().rotateY(Math.PI/2)];})(),grande=o=>Math.max(o.max.x-o.min.x,o.max.y-o.min.y,o.max.z-o.min.z),ejeX=o=>o.max.x-o.min.x<o.max.z-o.min.z;
const curva=k=>k===3||k===4||k===8,hojas=k=>k===2||k===5,baseDe=k=>hojas(k)?geoCopa:curva(k)?geoPrisma:k>5?geoRueda[k-6]:geoCaja; // las usan las miniaturas de la cámara
// ---------- Lotes: toda la ciudad en unos veinte dibujos ----------
// Cada sector guarda fichas ya listas (RG números por pieza). Un lote junta las que comparten forma y sombreador: cerca, cada
// estilo de fachada con el suyo; a más de LEJ metros, uno solo y ligero. Se rehacen al andar 2,5 m o cuando algo se rompe
const RG=21,LEJ=60,PB=4.2;
class Ficha{constructor(){this.n=0;this.a=new Float32Array(RG*16);}
  pon(o,tipo,est,canto,y0,y1){ // y0,y1: tramo de altura que se dibuja
    if((this.n+1)*RG>this.a.length){const v=this.a;this.a=new Float32Array(v.length*2);this.a.set(v);}
    const a=this.a,i=this.n++*RG,r=o.orig||(o.orig=cuna(o)),c=r.c,t=r.s,q=Math.sin(c[0]*12.9+c[2]*78.2)*43758.5;colorTmp.set(o.color);
    a[i]=(o.min.x+o.max.x)/2;a[i+1]=(y0+y1)/2;a[i+2]=(o.min.z+o.max.z)/2;a[i+3]=o.max.x-o.min.x;a[i+4]=y1-y0;a[i+5]=o.max.z-o.min.z;a[i+6]=colorTmp.r;a[i+7]=colorTmp.g;a[i+8]=colorTmp.b;
    a[i+9]=tipo;a[i+10]=est;a[i+11]=canto;a[i+12]=q-Math.floor(q);a[i+13]=c[0];a[i+14]=c[1];a[i+15]=c[2];a[i+16]=t[0];a[i+17]=t[1];a[i+18]=t[2];a[i+19]=o.red?o.red.r:0;a[i+20]=o.red?o.red.m+(o.red.ch?16:0):0;}
}
const CLASES=['arbT','arbH','mueC','mueR','caja','deco','piso','baja','curvo','menudo','copa','mata','baranda','rz','rx'];
function pintarSector(s){
  s.sucio=false;sombraSucia=CIU.plano.sucio=true;reparto.solido=reparto.hoja=true;const f=s.f;for(const k of CLASES)(f[k]||(f[k]=new Ficha())).n=0;
  const sanos=new Map();s.arboles=[];s.muebles=[];
  const una=(o,deco)=>{
    if(o.oculto||deco&&!o.v)return;if(o.tipo===undefined)o.tipo=o.luz?6:tipoDe(o.color);const t=o.tipo,a=o.min.y,b=o.max.y;
    if(o.grupo&&CIU.arbol){const k=CIU.arbol(o,o.grupo,s,sanos);if(k)return f[k].pon(o,t,0,0,a,b);const q=CIU.mueble?.(o,o.grupo,s,sanos);if(q)return f[q].pon(o,t,0,0,a,b);}
    if(o.rueda)return f[ejeX(o)?'rx':'rz'].pon(o,t,0,0,a,b);
    if(o.esf)return f[grande(o)>=1.3?'copa':'mata'].pon(o,t,0,0,a,b);
    if(o.baranda)return f.baranda.pon(o,t,0,1,a,b);
    const e=o.ventanas===true?1:o.ventanas||0,k=o.fijo?0:1;
    if(!e)return f[o.red?deco&&o.menudo?'menudo':'curvo':deco?'deco':'caja'].pon(o,t,0,k,a,b);
    const r=o.orig||(o.orig=cuna(o)),y=r.c[1]-r.s[1]/2,m=e!==8&&y<.6&&r.s[1]>4.4?y+PB:-1e3; // la vitrina y los pisos altos van aparte
    if(a<m)f.baja.pon(o,t,e,k,a,Math.min(b,m));if(b>m)f.piso.pon(o,t,e,k,Math.max(a,m),b);
  };
  for(const o of s.cajas)una(o,false);for(const o of s.decos)una(o,true);
}
const lotes={},reparto={solido:true,hoja:true,o:new V(1e9,0,0),turno:0,transito:null};
function nuevoLote(k,base,mat,op={}){
  const g=new THREE.InstancedBufferGeometry(),m=new THREE.Mesh(g,mat),L={m,g,n:0,a:null,ib:null,mat,todo:op.todo||null};
  for(const q in base.attributes)g.setAttribute(q,base.attributes[q]);g.setIndex(op.indice||base.index);if(op.rango)g.setDrawRange(...op.rango);
  m.frustumCulled=false;m.visible=false;m.matrixAutoUpdate=false;m.renderOrder=op.orden||0;crecerLote(L,op.cupo||64);scene.add(m);return lotes[k]=L;
}
function crecerLote(L,c){
  const v=L.a,g=L.g;if(v)g.dispose();L.a=new Float32Array(c*RG);if(v)L.a.set(v);L.c=c;g._maxInstanceCount=undefined;const b=L.ib=new THREE.InstancedInterleavedBuffer(L.a,RG,1);b.setUsage(THREE.DynamicDrawUsage);
  for(const [n,k,d] of [['aPc',3,0],['aPt',3,3],['aCo',3,6],['aTipo',4,9],['aCen',3,13],['aTam',3,16],['aRad',2,19]])g.setAttribute(n,new THREE.InterleavedBufferAttribute(b,k,d));
}
function echar(L,a,i,n=1){if(L.n+n>L.c)crecerLote(L,Math.ceil((L.n+n)*1.5));const d=L.a;let k=L.n*RG;for(let e=i+n*RG;i<e;i++)d[k++]=a[i];L.n+=n;}
function cerrarLote(L){L.g.instanceCount=L.n;L.m.visible=L.n>0;L.ib.updateRange.count=L.n*RG;L.ib.needsUpdate=true;}
// Mientras un universo entra, cada punto decide en cuál está: ahí se usa el sombreador completo. El resto del tiempo, el corto
const matArbolV=matC({LOTE:1,HOJAS:1,FACH:0,PASO:1},THREE.DoubleSide),matTodoC=matC({LOTE:1,PASO:1}),matTodoR=matC({LOTE:1,RED:1,PASO:1}),matQ=d=>matC({LOTE:1,QUIETO:1,...d}),matHojasQ=matC({LOTE:1,HOJAS:1,FACH:0,QUIETO:1},THREE.DoubleSide),matBarandaQ=matC({LOTE:1,RED:1,BARANDA:1,FACH:0,QUIETO:1},THREE.DoubleSide);
{
  const mc=matQ({FACH:0}),mr=matQ({RED:1,FACH:0}),R=geoPrisma,re=(k,m,i,o)=>nuevoLote(k,R,m,{indice:i,todo:matTodoR,orden:o});
  nuevoLote('caja',geoCaja,mc,{todo:matTodoC,orden:3,cupo:3000});nuevoLote('lejosC',geoCaja,matQ({FACH:21}),{todo:matTodoC,orden:4,cupo:3000});nuevoLote('rz',geoRueda[0],mc,{todo:matTodoC,orden:3});nuevoLote('rx',geoRueda[1],mc,{todo:matTodoC,orden:3});
  re('c0',mr,R.fino,2);re('c1',mr,R.bajo,2);re('c2',mr,R.minimo,2);
  for(let e=1;e<8;e++){const m=matQ({RED:1,FACH:e});re('p'+e+'a',m,R.fino,1);re('p'+e+'b',m,R.bajo,1);}
  for(const e of [10,16]){const m=matQ({RED:1,FACH:e});re('b'+e+'a',m,R.fino,1);re('b'+e+'b',m,R.bajo,1);}
  {const m=matQ({RED:1,FACH:20});re('lejos',m,R.medio,4);re('lejosM',m,R.minimo,4);}
  const mu=new THREE.BufferAttribute(R.fino.array.slice(0,R.userData.muros),1);nuevoLote('baranda',R,matBarandaQ,{indice:mu,todo:matBaranda,orden:3});
  const NV=geoCopa.userData.tramos;for(let n=0;n<4;n++){nuevoLote('h'+n,geoCopa,matHojasQ,{todo:matHojas,rango:NV[n],orden:3});nuevoLote('a'+n,geoCopa,matHojasQ,{todo:matArbolV,rango:NV[n],orden:3});} // a: copas de los árboles enteros
  // Solo existen mientras se rehace el mapa de sombras: la ciudad entera
  nuevoLote('s0',geoCaja,mc,{cupo:6000});nuevoLote('s1',R,mr,{indice:R.bajo,cupo:3000});nuevoLote('s2',geoCopa,mc,{rango:NV[1],cupo:1100});for(const k of ['s0','s1','s2'])lotes[k].m.layers.enable(2);
}
const LSOMBRA=['s0','s1','s2'],LSOLIDO=Object.keys(lotes).filter(k=>!/^[hsa]\d/.test(k)),LHOJA=['h0','h1','h2','h3','a0','a1','a2','a3'];
function lotesSombra(si,cual){
  if(si){for(const k of LSOMBRA)lotes[k].n=0;for(const s of sectores.values()){const f=s.f;if(!f.caja||cual&&!cual(s))continue;echar(lotes.s0,f.caja.a,0,f.caja.n);echar(lotes.s0,f.deco.a,0,f.deco.n);echar(lotes.s0,f.mueC.a,0,f.mueC.n);for(const k of ['curvo','piso','baja','arbT','mueR'])echar(lotes.s1,f[k].a,0,f[k].n);echar(lotes.s2,f.copa.a,0,f.copa.n);echar(lotes.s2,f.arbH.a,0,f.arbH.n);}}
  for(const k in lotes){const L=lotes[k],q=LSOMBRA.includes(k);if(si&&q)cerrarLote(L);else L.m.visible=!si&&!q&&L.n>0;if(L.gem&&si)L.gem.visible=false;}
}
function repartirSolidos(c){
  for(const k of LSOLIDO)lotes[k].n=0;const {caja:C,c0,c1,c2,lejos:F,lejosC:FC,lejosM:FM}=lotes,lej=(a,i)=>a[i+19]<2.6?FM:F; // de lejos, a una esquina pequeña le bastan dos caras: la normal la redondea
  const dist=(a,i)=>{const x=Math.max(0,Math.abs(c.x-a[i])-a[i+3]/2),y=Math.max(0,Math.abs(c.y-a[i+1])-a[i+4]/2),z=Math.max(0,Math.abs(c.z-a[i+2])-a[i+5]/2);return Math.sqrt(x*x+y*y+z*z);};
  for(const s of sectores.values()){const f=s.f;if(!f.caja)continue;const d=Math.hypot(c.x-s.x,c.z-s.z);let q=f.caja;
    for(let i=0,e=q.n*RG;i<e;i+=RG)echar(dist(q.a,i)<LEJ?C:FC,q.a,i);
    if(d<cal.lejos){q=f.deco;if(d<LEJ-22)echar(C,q.a,0,q.n);else for(let i=0,e=q.n*RG;i<e;i+=RG)echar(dist(q.a,i)<LEJ?C:FC,q.a,i);}
    q=f.curvo;for(let i=0,e=q.n*RG;i<e;i+=RG){const l=dist(q.a,i);echar(l<16?c0:l<LEJ?l>32&&q.a[i+19]<2.6?c2:c1:lej(q.a,i),q.a,i);}
    q=f.piso;for(let i=0,e=q.n*RG;i<e;i+=RG){const l=dist(q.a,i),t=q.a[i+10];echar(l<LEJ?lotes['p'+(reparto.fusion?6:t>7?1:t)+(l<20?'a':'b')]:lej(q.a,i),q.a,i);}
    q=f.baja;for(let i=0,e=q.n*RG;i<e;i+=RG){const l=dist(q.a,i);echar(l<LEJ?lotes[(reparto.fusion?'p6':'b'+(q.a[i+10]===6?16:10))+(l<20?'a':'b')]:lej(q.a,i),q.a,i);}
    if(reparto.viejos!==false&&d<LEJ+20){q=f.arbT;echar(d<34?c1:c2,q.a,0,q.n);}if(d<66){q=f.menudo;echar(d<18?c0:d<34?c1:c2,q.a,0,q.n);}if(d<56){echar(lotes.rz,f.rz.a,0,f.rz.n);echar(lotes.rx,f.rx.a,0,f.rx.n);}
    if(d<cal.lejos*.72)echar(lotes.baranda,f.baranda.a,0,f.baranda.n);
  }
  if(lejania.n)echar(F,lejania.a,0,lejania.n);for(const k of LSOLIDO)cerrarLote(lotes[k]);
}
function repartirHojas(c){
  for(const k of LHOJA)lotes[k].n=0;
  for(const s of sectores.values()){const f=s.f;if(!f.copa)continue;const d=Math.hypot(c.x-s.x,c.z-s.z);
    if(d<112){echar(lotes['h'+(d<16?0:d<46?1:d<72?2:3)],f.copa.a,0,f.copa.n);if(reparto.viejos!==false)echar(lotes['a'+(d<16?0:d<46?1:d<72?2:3)],f.arbH.a,0,f.arbH.n);}if(d<62)echar(lotes['h'+(d<20?0:d<38?1:d<48?2:3)],f.mata.a,0,f.mata.n);}
  for(const k of LHOJA)cerrarLote(lotes[k]);repartirArboles(c);CIU.repartirMuebles?.(c);
}
function actualizarSectores(){
  pasoAutos(1/72);const c=cabeza(),R=reparto;let max=3;for(const s of sectores.values())if(s.sucio&&max-->0)pintarSector(s);
  if(R.o.distanceToSquared(c)>6.25){R.o.copy(c);R.solido=R.hoja=true;}
  if(R.solido&&(R.turno^=1)||!R.hoja&&R.solido){R.solido=false;repartirSolidos(c);}else if(R.hoja){R.hoja=false;repartirHojas(c);}
  if((R.t=(R.t||0)+1)%12===0)mirarMarcas();pasoPlano();calentarLotes();pasoNitidez();
}
// Los sombreadores se compilan de uno en uno durante la portada, para que ninguno dé un tirón al aparecer jugando
let porCalentar=null;
function calentarLotes(){if(!porCalentar){porCalentar=[];for(const q of [L=>L.nue,L=>L.gem?.material,L=>L.todo,L=>L.mat])for(const k in lotes){const m=q(lotes[k]);if(m&&!porCalentar.some(e=>e[1]===m))porCalentar.push([lotes[k],m]);}}if(!porCalentar.length||reparto.t%3)return;const [L,m]=porCalentar.shift(),e=new THREE.Scene();e.add(new THREE.Mesh(L.g,m));renderer.compile(e,camera);}
// Nitidez que se ajusta sola: si el visor no llega a su ritmo, cada ojo se dibuja con menos puntos (hasta el 70 % por lado) y la recupera al sobrar tiempo.
// Espera un minuto antes de volver a probar un nivel que ya no aguantó, para no estar subiendo y bajando
const nitidez={k:1,n:0,t:0,mal:0,bien:0,techo:1,hasta:0,avisa:0,fps:0,fija:false};
function pasoNitidez(){
  const N=nitidez,s=renderer.xr.isPresenting&&renderer.xr.getSession();if(!s){N.t=0;N.k=N.techo=1;N.avisa=0;return;}
  const a=performance.now(),meta=s.frameRate||72;if(!N.t||a-N.t>4000){N.t=a;N.n=0;return;}N.n++;
  if(a-N.t>=1000){N.fps=N.n*1000/(a-N.t);N.t=a;N.n=0;if(a>N.hasta)N.techo=1;
    if(N.fps<meta*.93){N.mal++;N.bien=0;}else{N.mal=0;N.bien=N.fps>meta*.975?N.bien+1:0;}
    if(!N.fija&&N.mal>=2&&N.k>.7){if(N.k>=N.techo-.01||N.techo===1){N.techo=Math.max(.7,N.k-.06);N.hasta=a+60000;}N.k=Math.max(.7,N.k-(N.fps<meta*.75?.12:.06));N.mal=0;N.avisa=3;}
    else if(!N.fija&&N.bien>=6&&N.k<N.techo-.005){N.k=Math.min(N.techo,N.k+.03);N.bien=0;N.avisa=3;}}
  if(N.avisa>0){N.avisa--;const f=renderer.xr.getFrame?.(),v=f?.getViewerPose?.(renderer.xr.getReferenceSpace());if(v)for(const o of v.views)o.requestViewportScale?.(N.k);}
}
// ¿Queda fuego, hielo, agua o veneno en alguna superficie? Si no, la calle no paga por mirarlo en cada punto
function mirarMarcas(){const a=U.uSup.value?.image?.data,b=U.uSu2.value?.image?.data;if(!a||!b)return;const x=reparto.x||(reparto.x=[new Uint32Array(a.buffer,a.byteOffset,a.length>>2),new Uint32Array(b.buffer,b.byteOffset,b.length>>2)]);let hay=0;for(let i=0;i<x[0].length;i++)if(x[0][i]|(x[1][i]&0xffff)){hay=1;break;}U.uMar.value=hay;}
// ===================================================================
//  DIRECCIÓN VISUAL · material de la ciudad con texturas horneadas en Blender (arte/ciudad_28). Lo usan Neón Cero y Bosque Encantado.
//  Las piezas, sus cajas de choque y su destrucción son las de siempre: solo cambia el material con que se dibujan
// ===================================================================
const CIU=window.CIU={listo:false,sombra:{x:1e9,y:0,z:0,t:0,sucia:true},plano:{d:new Uint8Array(256*256*4),t:0,sucio:true}};
{const t=new THREE.DataTexture(CIU.plano.d,256,256,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.uPl.value=t;}
const FM=`#ifndef FACH
#define FACH 0
#endif
`+LUZ+`varying vec3 vP,vN,vC,vL,vS,vQ,vNl;flat varying vec4 vT;uniform vec2 mNu;uniform float uMar;uniform sampler2D uSup,uSu2;uniform sampler2DArray mC,mD;
#ifdef MINI
uniform float uFan,uEs;uniform mat3 uRo;
#endif
#ifdef RED
varying vec4 vRe;flat varying vec4 vRr;flat varying float vCh;
float sdR(vec2 p,vec2 h){float r=p.x<0.?(p.y<0.?vRr.x:vRr.z):(p.y<0.?vRr.y:vRr.w);vec2 d=abs(p)-h+r;if(vCh>.5&&d.x>0.&&d.y>0.)return (d.x+d.y-r)*.7071;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
#endif
// módulo de cada estilo: [ancho de celda, alto, medio ancho del hueco, medio alto] [centro, hondo, arco, hojas] [pisos, tienda, muro liso]
const vec4 VA[9]=vec4[9](vec4(1.),vec4(2.05,3.2,.56,.86),vec4(1.5,4.,.715,1.58),vec4(3.2,3.9,1.56,.86),vec4(3.3,3.7,1.14,1.08),vec4(2.4,3.6,.62,1.36),vec4(2.35,4.,.64,1.32),vec4(3.6,3.2,1.42,1.18),vec4(2.05,3.2,.56,.86));
const vec4 VM[9]=vec4[9](vec4(0.),vec4(.50,.15,0.,1.),vec4(.43,.06,0.,1.),vec4(.48,.17,0.,2.),vec4(.50,.20,0.,1.),vec4(.47,.15,0.,2.),vec4(.47,.17,1.,1.),vec4(.43,.17,0.,2.),vec4(.50,.15,0.,1.));
const vec3 VK[9]=vec3[9](vec3(4.,3.,6.),vec3(13.,1.,5.),vec3(14.,3.,6.),vec3(2.,3.,6.),vec3(15.,3.,6.),vec3(16.,17.,7.),vec3(0.,1.,5.),vec3(4.,17.,7.),vec3(13.,13.,5.));
float vano(vec2 p,vec2 h,float arco){if(arco>.5&&p.y>h.y-h.x)return length(p-vec2(0.,h.y-h.x))-h.x;vec2 d=abs(p)-h;return max(d.x,d.y);}
vec3 li2(vec3 c){return c*c;}
vec3 tienda(float t){return t<.5?vec3(1.,.70,.40):t<1.5?vec3(.80,1.,.70):t<2.5?vec3(1.,.68,.36):t<3.5?vec3(.66,.36,1.):t<4.5?vec3(1.,.86,.68):vec3(.50,.76,1.);} // color de la luz de cada tienda
vec3 neon(float t){return t<.34?vec3(.16,.85,1.):t<.67?vec3(1.,.22,.62):vec3(1.,.74,.40);}
// lo que refleja un charco: la fachada de enfrente, si el rayo no le pasa por encima. a: cuánto tapa del cielo
vec4 enfrente(vec3 P,vec3 r){
  vec2 z=mod(P.xz+15.,30.)-15.,s=vec2(r.x<0.?-1.:1.,r.z<0.?-1.:1.),t=(5.9*s-z)/(r.xz+s*1e-4),u=z.yx+r.zx*t;float T=99.;vec2 dd=vec2(0.);float k=0.;
  if(abs(z.x)<5.9&&abs(mod(u.x+15.,30.)-15.)>5.2&&t.x<T){T=t.x;dd=vec2(s.x,0.);k=P.z+r.z*t.x;}if(abs(z.y)<5.9&&abs(mod(u.y+15.,30.)-15.)>5.2&&t.y<T){T=t.y;dd=vec2(0.,s.y);k=P.x+r.x*t.y;}
  if(T>40.)return vec4(0.);float h=P.y+r.y*T,H=texture(uPl,(P.xz+r.xz*T+dd*2.+128.)/256.).r*128.;if(H<3.)return vec4(0.);
  float a=smoothstep(H+1.,H-1.,h),q=azar(vec2(floor(k/4.4),dd.x*3.+dd.y*7.)),w=abs(fract(k/4.4)-.5);vec2 c=vec2(k/2.3,(h-4.2)/3.7),f=abs(fract(c)-.5);float on=step(.5,azar(floor(c)+q*9.));
  vec3 o=h<3.25?li2(textureLod(mC,vec3(fract(k/4.4),(clamp(h/3.25,.03,.97)+step(.5,fract(q*7.)))*.5,q<.34?18.:q<.67?22.:23.),2.2).rgb)*1.15*smoothstep(.47,.42,w)*smoothstep(.0,.5,h):h<3.95?neon(q)*1.5*smoothstep(.40,.30,w):vec3(.018,.016,.024)+vec3(1.,.64,.34)*.55*on*smoothstep(.34,.24,f.x)*smoothstep(.42,.32,f.y);
  return vec4(o*a,a);}
void main(){
  vec3 P=vP,v=cameraPosition-P;float ds=length(v);v/=ds;
  #ifdef QUIETO
  const int m=0;
  #else
  int m=ranura(P);if(mNu[m]<.5)discard;
  #endif
  int ty=int(vT.x+.5);float es=uW[m].x,py=P.y,dv=ds;
  #ifdef MINI
  vec3 vw=v;v=v*uRo;if(uFan>0.&&fract(vP.y*22.-uT*.7)<uFan)discard;ds/=uEs;py=vQ.y;
  #endif
  vec3 N=normalize(vN),aN=abs(normalize(vNl)),T,Q;vec2 q;
  if(aN.y>.6){q=vQ.xz;T=vec3(1,0,0);Q=vec3(0,0,1);}else if(aN.x>aN.z){q=vQ.zy;T=vec3(0,0,1);Q=vec3(0,1,0);}else{q=vQ.xy;T=vec3(1,0,0);Q=vec3(0,1,0);}
  #ifdef RED
  if(vRe.w<4.){q=vec2(vRe.x+vRe.w*7.3+vRe.z*2.1,vQ.y);T=vRe.w<1.5?vec3(0,0,1):vRe.w<2.5?vec3(1,0,0):normalize(vec3(-N.z,0.,N.x)*vRe.z+1e-5);Q=vec3(0,1,0);}
  #endif
  bool pared=aN.y<.5;
  vec3 bd=(.5-abs(vL))*vS;float borde=aN.x>.6?min(bd.y,bd.z):aN.y>.6?min(bd.x,bd.z):min(bd.x,bd.y),hondo=aN.x>.6?bd.x:aN.y>.6?bd.y:bd.z;
  #ifdef RED
  {float sr=-sdR(vL.xz*vS.xz,vS.xz*.5);if(vRe.w<4.){borde=bd.y;hondo=sr-max(vRr.x,max(vRr.y,max(vRr.z,vRr.w)))*.05;}else{borde=sr;hondo=bd.y;}}
  #endif
  #ifdef LEJOS
  const bool corte=false;
  #else
  bool corte=vT.z>.5&&hondo>.035;if(corte)borde=9.;
  #endif
  float finf=min(vS.x,min(vS.y,vS.z));
  // ---------- qué material es y dónde se lee ----------
  float capa=6.,k=1./2.4;vec2 uv,gx,gy;vec3 cv=aLin(vC);float lv=dot(cv,vec3(.3,.59,.11));float pint=0.,raya=0.;
  if(ty==0){capa=5.;}else if(ty==2){capa=9.;}else if(ty==3){capa=8.;}else if(ty==4){capa=12.;k=1.;}else if(ty==5||ty==13){capa=11.;k=.8;pint=ty==5?1.:.72;if(ty==5&&finf>.5&&max(vS.x,max(vS.y,vS.z))>1.7&&max(cv.r,max(cv.g,cv.b))-min(cv.r,min(cv.g,cv.b))<.22){capa=6.;k=1./2.4;pint=0.;}}else if(ty==11||ty==9){capa=10.;k=.9;pint=1.;}else if(ty==10){capa=7.;}else if(ty==1){capa=finf<.4?6.:7.;}
  if((ty==1||ty==11||ty==5)&&vS.y<.05&&py<.2&&N.y>.6){capa=9.;raya=1.;pint=0.;}                 // marcas de la calle: pintura gastada sobre asfalto
  if(capa==6.&&N.y>.6&&py<.35)capa=8.;
  if(N.y>.6&&py>5.&&ty!=7&&ty!=8&&ty!=9&&ty!=4&&min(vS.x,vS.z)>4.){capa=8.;k=.30;}                 // azoteas: losas grandes
  if(ty==4&&!(vS.x>vS.z&&(!pared||vS.x>vS.y)))q=q.yx;
  uv=q*(capa==5.?vec2(1./2.35,.5):vec2(k));if(ty==4){uv.y=uv.y*2.+vT.w*5.;uv.x+=vT.w*3.;}else if(pint>0.)uv+=vT.w*vec2(3.7,1.9);
  gx=dFdx(uv);gy=dFdy(uv);
  float tipo=0.,vid=0.,az=0.,recto=1.,tien=0.,d1=9.,cris=0.,rot=0.,dr=9.;vec2 pi=vec2(0.),hu=vec2(1.),id=vec2(0.);vec3 em=vec3(0.),vt3=vec3(0.);float hj=1.;vec2 uvr=vec2(0.);
  #if FACH>0
  if(vT.y>.5&&pared&&!corte){
    #ifdef CAIDA
    int e=ty==0?1:ty==12?4:ty==9?2:ty==10?7:3;
    #else
    int e=int(vT.y+.5);
    #endif
    vec4 a1=VA[e],b1=VM[e];vec3 K=VK[e];
    #ifdef RED
    float Lw=floor(vRe.y*100.+.5)*.01,sw=vRe.x,cara=floor(vRe.w+.5)+floor(vRe.z+1.5)*4.;
    #else
    float Lw=aN.x>.6?vS.z:vS.x,sw=aN.x>.6?vL.z*vS.z:vL.x*vS.x,cara=aN.x>.6?1.:2.;
    #endif
    float H=vS.y,yl=(vL.y+.5)*H,mg=min(.34,Lw*.06),nc=floor((Lw-2.*mg)/a1.x+.35),y0=e!=8&&vQ.y-yl<.6&&H>4.4?4.2:0.,nf=max(1.,floor((H-y0+.25)/a1.y)),fh=(H-y0)/nf,cw=(Lw-2.*mg)/max(nc,1.);
    vec2 vt=vec2(dot(v,T),dot(v,Q))/max(dot(v,N),.22),p,h,ce;float dep=b1.y,arco=b1.z;bool hay=true;
    capa=K.z;uv=capa==5.?vec2(sw/2.35,yl*.5):vec2(sw,yl)/2.4;gx=dFdx(uv);gy=dFdy(uv);
    if(yl<y0){float n2=max(1.,floor((Lw-.5)/4.3+.35)),c2=(Lw-.5)/n2,x=(sw+Lw*.5-.25)/c2;tien=1.;
      if(Lw<2.4){hay=false;}else{capa=K.y;id=vec2(floor(x),90.);ce=vec2(c2,4.2);uv=vec2(x,yl/4.2);p=vec2((fract(x)-.5)*c2,yl-1.80);h=vec2(c2*.5-.24,1.30);dep=.17;arco=0.;tipo=mod(id.x*5.+floor(vT.w*50.)+cara,6.);}}
    else{vec2 c=vec2((sw+Lw*.5-mg)/cw,(yl-y0)/fh);id=floor(c);if(nc<.5||id.x<0.||id.x>=nc)hay=false;else{capa=K.x;ce=vec2(cw,fh);uv=c;p=vec2((fract(c.x)-.5)*cw,(fract(c.y)-b1.x)*fh);h=a1.zw*vec2(cw/a1.x,fh/a1.y);}}
    if(hay){
      gx=dFdx(q)/ce;gy=dFdy(q)/ce;cris=e==2&&tien<.5?1.:0.;hj=b1.w;
      if(cris>.5){float o=mod(id.x,2.);az=azar(vec2(floor(id.x*.5),id.y)+floor(vT.w*50.)+cara*3.);p.x+=o<.5?-.0:.0;hj=o<.5?-1.:-2.;}else az=azar(id+floor(vT.w*50.)+cara*3.);
      d1=vano(p,h,arco);
      if(tien>.5&&yl>2.6){float s=sign(dot(cross(vec3(0.,1.,0.),N),T));float an=min(3.55,h.x*1.92);dr=abs(yl-3.52);uvr=vec2(p.x*s/an+.5,(yl-3.52)/(.44*an/3.55)+.5);rot=dr<.27&&abs(p.x)<h.x?1.:0.;}
      if(d1<0.){vec2 p2=p;
        #ifndef LEJOS
        p2-=vt*dep*(1.-smoothstep(26.,44.,ds));
        #endif
        float d2=vano(p2,h,arco);uv+=(p2-p)/ce;recto=smoothstep(.03,-.10,d2)*.5+.5;pi=p2;vt3=vec3(vt,1.);vid=1.;hu=h;}
    }
  }
  #endif
  vec4 c=textureGrad(mC,vec3(uv,capa),gx,gy),d=textureGrad(mD,vec3(uv,capa),gx,gy);
  #ifdef LEJOS
  float vi=vid*smoothstep(.50,.85,c.a);
  #else
  float vi=vid*smoothstep(.70,.85,c.a);
  #endif
  float ru=d.z,ao=d.w*recto,me=c.a>.6?0.:c.a*2.;vec3 col=li2(c.rgb);vec2 nt=(d.xy*2.-1.)*(1.-smoothstep(20.,55.,ds));
  vec4 g=texture(uMat,vec3(q*.043+.17,27.)),g2=texture(uMat,vec3(q*.31+vT.w,27.));float lu=dot(col,vec3(.33));vec3 n=N;
  // color propio de cada pieza, siempre un poco apagado
  cv=mix(vec3(lv),cv,.72);
  if(pint>0.&&capa>9.5&&capa<11.5){col=mix(col,cv*(.50+lu*.85)*1.05,pint);me*=(1.-pint)*.35;ru=mix(ru,.60+.22*(g2.w-.5),pint);if(ty==9){col*=.30;ru=.14+.12*g2.z;me=0.;}}
  else if(raya>.5){float ga=smoothstep(.50,.80,g2.z*.75+c.r*.45+g.z*.22)*.85;col=mix(cv*.60+.02,col,ga);ru=mix(.72,ru,ga);nt*=mix(.55,1.,ga);}
  else if(ty==7){vec4 h1=texture(uMat,vec3(q*.62,10.)),h2=texture(uMat,vec3(q*2.1+.3,10.));float f=h1.z*.62+h2.z*.5;col=mix(vec3(.020,.036,.012),vec3(.105,.135,.040),f*f*1.5)*mix(.62,1.25,g.z)*(.55+cv/max(lv,.02)*.45);col=mix(col,vec3(.13,.115,.055)*(.4+f),smoothstep(.56,.74,g.z*.7+g2.z*.35)*.55);nt=((h1.xy+h2.xy)*2.-2.)*.9*(1.-smoothstep(20.,55.,ds));ru=.92;me=0.;ao=.45+f*.7;}
  else if(ty==8){col=vec3(.010,.030,.036);ru=.06;me=0.;ao=1.;nt=vec2(sin(P.x*3.+uT*1.7)+sin(P.z*4.3-uT*1.3),sin(P.z*3.7+uT*1.5)+sin(P.x*5.1+uT))*.035;}
  else if(ty!=6&&ty!=4){if(vid<.5&&rot<.5){vec3 pr=cv/max(lv,.02);float hb=fract(vT.w*7.31),la=capa==5.||capa<1.5||capa==13.?1.:0.;col*=mix(vec3(1.),pr*clamp(lv/.32,.72,1.25),la>.5?0.:.42);col=mix(col,dot(col,vec3(.3,.59,.11))*pr,la*.30)*mix(1.,mix(.74,1.22,hb),la);}if(ty==2){float l2=dot(col,vec3(.33));col*=mix(1.,.034/max(l2,.012),.55)*.74;if(es<.5)ru*=.82;}else if(raya>.5)col*=.95;else if(capa==8.)col*=.80;}
  if(ty==4)col*=mix(vec3(1.),cv/max(lv,.02)*clamp(lv/.10,.6,1.3),.35);
  if(capa==5.||capa<1.||capa==13.)col*=mix(1.,mix(.84,1.12,smoothstep(.35,.65,g.z)),1.-vi);
  #ifndef LEJOS
  // cantos gastados, suciedad donde se acumula y chorreado
  if(corte){vec4 k6=texture(uMat,vec3(q*.55,1.));col=vec3(.23,.21,.19)*(.4+k6.z);ru=.92;me=0.;ao*=.7;nt=(k6.xy*2.-1.)*1.2;}
  else if(vT.z>.5&&ty!=6&&ty!=8){float w=pint>0.?.016:.030,kb=1.-smoothstep(w*.15,w,borde+(g2.z-.5)*w*1.7);kb*=1.-smoothstep(12.,30.,ds);
    vec3 o=aN.x>.6?(bd.y<bd.z?vec3(0,sign(vL.y),0):vec3(0,0,sign(vL.z))):aN.y>.6?(bd.x<bd.z?vec3(sign(vL.x),0,0):vec3(0,0,sign(vL.z))):(bd.x<bd.y?vec3(sign(vL.x),0,0):vec3(0,sign(vL.y),0));
    #ifdef RED
    o=vRe.w<4.?vec3(0,sign(vL.y),0):normalize(vec3(vL.x*vS.x,0.001,vL.z*vS.z));
    #endif
    if(pint>0.){col=mix(col,vec3(.13,.125,.12)*(.7+.6*g2.z),kb*.32);ru=mix(ru,.58,kb*.8);}else col*=1.+.30*kb;
    n=normalize(n+o*(1.-smoothstep(0.,.022,borde))*.55*(1.-smoothstep(5.,16.,ds)));}
  float sucio=pared?smoothstep(.95,.0,py+(g2.z-.5)*.9):0.;
  if(pared&&!corte){float hi=(.5-vL.y)*vS.y;vec4 ch=texture(uMat,vec3(q.x*.55,q.y*.035+vT.w,27.));sucio=max(sucio,smoothstep(.50,.74,ch.z)*exp(-hi*.35)*(vS.y>1.5?.6:.25));}
  sucio*=1.-vi;col=mix(col,col*vec3(.42,.37,.31)+vec3(.006,.005,.004),sucio*.62);ru=mix(ru,.92,sucio*.45);
  #endif
  if(pared)ao*=mix(.45,1.,smoothstep(0.,1.3,py));
  if(N.y>.6&&P.y<.3&&abs(P.x)<127.&&abs(P.z)<127.)ao*=1.-texture(uSu2,(P.xz+128.)/256.).z*.60;
  // ---------- lo que hay detrás del vidrio ----------
  #if FACH>0
  if(vid>.5||d1<.30){
    float i2=hj<0.?az:azar(vec2(az*91.,(hj>1.5?sign(pi.x):0.)+3.)),on=tien>.5?1.:step(.46,fract(i2*17.3)),op=azar(vec2(id.y,floor(vT.w*90.)));if(hj<0.)on=step(.50,mix(op,i2,.45));
    if(vi>0.){
      vec3 dentro;
      #ifdef LEJOS
      if(tien>.5)dentro=tienda(tipo)*.55;else dentro=(hj<0.?mix(vec3(.62,.46,.30),vec3(.50,.56,.60),step(.4,fract(i2*7.7)))*mix(.5,1.,fract(i2*31.)):mix(vec3(.78,.50,.25),vec3(.62,.60,.50),step(.62,fract(i2*11.)))*(.45+.75*fract(i2*5.7)))*mix(.05,.58,on);
      #else
      if(tien>.5){vec2 p3=pi-vt3.xy*.95*(1.-smoothstep(24.,40.,ds));float A=1.-mod(tipo,2.),ca=tipo<1.5?18.:tipo<3.5?22.:23.;vec2 u=clamp(vec2(p3.x/(hu.x*2.48)+.5,(p3.y+.42)/3.25+.5),.004,.996);dentro=li2(textureLod(mC,vec3(u.x,(u.y+A)*.5,ca),clamp(log2(ds*.32),0.,5.)).rgb)*(tipo<1.5?mix(2.1,1.7,A):tipo<2.5?2.2:tipo<3.5?2.5:tipo<4.5?1.3:2.1);}
      else if(hj<0.){float w=on<.5?3.:floor(fract(i2*7.7)*2.999);vec2 p3=vec2(pi.x+(hj>-1.5?-.75:.75),pi.y+.27)-vt3.xy*1.1*(1.-smoothstep(24.,40.,ds)),u=clamp(vec2(p3.x/2.95+.5,p3.y/3.15+.5),.006,.994);dentro=li2(textureLod(mC,vec3(vec2(mod(w,2.),1.-floor(w*.5))*.5+u*.5,24.),clamp(log2(ds*.34),0.,5.)).rgb)*(on>.5?mix(.95,1.45,fract(i2*31.)):step(.80,fract(i2*13.))*1.6+.05);}
      else{float s=hj>1.5?sign(pi.x):0.,hx=hu.x/max(hj,1.),an=hj<0.?3.1:2.2;vec2 p3=vec2(hj<0.?pi.x+(hj>-1.5?-.75:.75):pi.x-s*hx,pi.y)-vt3.xy*.9*(1.-smoothstep(24.,40.,ds));vec2 u=clamp(vec2(p3.x/an+.5,(p3.y+(hu.y>1.25?.05:.25))/(hj<0.?3.3:2.9)+.5),.006,.994);float w=floor(i2*3.999);
        dentro=li2(textureLod(mC,vec3(vec2(mod(w,2.),1.-floor(w*.5))*.5+u*.5,19.),clamp(log2(ds*.32),0.,4.)).rgb);dentro*=mix(.06,1.2+.9*fract(i2*5.7),on);}
      #endif
      if(on<.5&&hj>0.)dentro=vec3(dot(dentro,vec3(.33)))*vec3(.7,.85,1.2);
      dentro*=mix(vec3(1.),vec3(.96,1.,.94),step(5.5,es));
      float f=pow(1.-max(dot(N,v),0.),4.);em+=dentro*vi*(1.-f)*1.35;col=mix(col,cris>.5?vec3(.095,.108,.125):vec3(.060,.066,.074),vi);ru=mix(ru,cris>.5?.045:.05+.10*smoothstep(.4,.8,g2.z),vi);me=mix(me,1.,vi);nt*=1.-vi*.92;ao=mix(ao,1.,vi*.5);
    }
    // la luz de adentro baña el marco y el hueco
    em+=(tien>.5?tienda(tipo)*.32:hj<0.?vec3(.55,.66,.85)*.10:vec3(1.,.64,.34)*.22)*on*(.06+col)*(1.-vi)*exp(-max(d1,0.)*16.)*.8*(d1<0.?.45:1.);
  }
  if(dr<1.6){float t3=fract(az*13.7);vec3 ne=es<.5?(tipo>2.5&&tipo<3.5?(t3<.5?vec3(.16,.85,1.):vec3(1.,.22,.72)):tipo>4.5?vec3(.25,.75,1.):neon(t3)):vec3(1.,.78,.48);float ro=tipo*4.+floor(fract(az*31.)*3.999),fi=7.-mod(ro,8.),cr=ro<8.?20.:ro<16.?25.:26.,fu=es<.5?1.5:.22;
    if(rot>.5){vec3 pl=tipo<.5?vec3(.020,.045,.036):tipo<1.5?vec3(.045,.050,.020):tipo<2.5?vec3(.060,.022,.014):tipo<3.5?vec3(.018,.012,.050):tipo<4.5?vec3(.050,.040,.034):vec3(.012,.028,.052);col=mix(col,pl*(.7+.6*lu*8.),.75);}
    if(rot>.5&&uvr.x>0.&&uvr.x<1.&&uvr.y>0.&&uvr.y<1.){float l=smoothstep(.35,.65,texture(mC,vec3(uvr.x,(fi+uvr.y)/8.,cr)).r);col=mix(col,vec3(.62,.50,.30),l);ru=mix(ru,.50,l);em+=ne*l*fu;col=mix(col,ne*.5,l*step(es,.5));}
    #ifndef LEJOS
    // halo del rótulo sobre la fachada
    em+=ne*textureLod(mC,vec3(clamp(uvr.x,.0,1.),(fi+.5)/8.,cr),5.2).r*fu*(exp(-dr*2.6)*.20+exp(-dr*9.)*.22)*(.35+col*3.)*(1.-vi*.6)*smoothstep(.62,.46,abs(uvr.x-.5));
    #endif
  }
  #endif
  // ---------- lo propio de cada universo, con el mismo lenguaje ----------
  if(es>5.5&&!corte&&ty!=6&&ty!=7&&ty!=8){ // bosque: musgo espeso, hiedra que cuelga y setas diminutas que alumbran
    bool piso=N.y>.6;vec4 h=texture(uMat,vec3(q*.62,10.));float hi=(.5-vL.y)*vS.y,s=smoothstep(.46,.66,g.z*.62+g2.z*.38+(1.-ao)*(vid>0.||rot>.5?.28:.60)+(pared?-.15+.34*smoothstep(2.4,.0,py)+.28*smoothstep(.9,.0,hi):piso?(ty==2?-.13:-.02):-.30))*(1.-vi)*(rot>.5?.2:1.);
    col*=mix(vec3(1.),vec3(.70,.86,.66),1.-vi);col=mix(col,mix(vec3(.018,.040,.012),vec3(.062,.108,.028),h.z)*(.45+h.z*1.3),s*.94);nt=mix(nt,h.xy*2.-1.,s);ru=mix(ru,.93,s);me*=1.-s;ao*=mix(1.,.6+h.z*.7,s);
    #ifndef LEJOS
    if(pared){float x=q.x*1.7,cx=floor(x),l=azar(vec2(cx,floor(vT.w*50.))),cu=smoothstep(.34,.12,abs(fract(x)-.5+.18*sin(q.y*2.3+l*9.)))*step(.52,l)*smoothstep(l*7.,l*7.-1.5,hi)*(1.-vi*.6)*(rot>.5?.3:1.);col=mix(col,vec3(.040,.110,.022)*(.4+h.z*1.6),cu);em*=1.-cu;nt=mix(nt,(h.xy*2.-1.)*1.6,cu);ru=mix(ru,.9,cu);me*=1.-cu;}
    vec2 li=q*2.6,lc=floor(li);float lh=azar(lc+floor(vT.w*30.)),lr=length(fract(li)-.5-.25*vec2(sin(lh*40.),cos(lh*60.)));em+=mix(uBri[m],vec3(.35,.7,1.),step(.6,fract(lh*9.)))*step(.962,lh)*(exp(-lr*lr*160.)*1.5+exp(-lr*9.)*.10)*(.6+.4*sin(uT*1.3+lh*70.))*(1.-vi);
    #endif
  }
  float agua=0.;if(es<.5&&N.y>.6&&P.y<.3&&ty!=7&&ty!=8)agua=smoothstep(.53,.30,g.z*.75+(g2.z-.5)*.22+c.r*.22);    // charcos de la lluvia
  if(ty==6)em+=aLin(vC)*mix(5.,1.4,smoothstep(.5,2.,max(vS.x,max(vS.y,vS.z))));
  // ---------- marcas vivas de los elementos ----------
  #ifndef LEJOS
  if(uMar>.5&&P.y<5.&&abs(P.x)<127.&&abs(P.z)<127.){
    vec2 su=(P.xz+N.xz*.35+(g2.xy-.5)*1.1+(g.xy-.5)*1.4+128.)/256.;float al=pared?smoothstep(.95,.1,P.y+g.z*.5-.25):smoothstep(3.6,.15,P.y+g.z*1.2-.3);vec4 s=texture(uSup,su)*al,s2=texture(uSu2,su);float no=(g2.z-.5)*.35+(g.z-.5)*.5;
    float mg=smoothstep(.22,.55,s2.y*al+no);if(mg>0.){vec4 h=texture(uMat,vec3(q*.6,10.));col=mix(col,vec3(.05,.20,.03)*(.5+h.z*2.2),mg);nt=mix(nt,(h.xy*2.-1.)*1.2,mg);ru=mix(ru,.9,mg);em+=mg*step(.93,azar(floor(q*9.)))*vec3(.5,1.,.3)*.6;}
    float ve=smoothstep(.2,.55,s.a+no);if(ve>0.){float bu=smoothstep(.55,.9,texture(uMat,vec3(q*.35+vec2(0.,uT*.03),11.)).x);col=mix(col,vec3(.10,.22,.01),ve*.9);ru=mix(ru,.08,ve);em+=ve*vec3(.22,.55,.02)*(.25+bu*.9*(.6+.4*sin(uT*3.+q.x*4.)));}
    agua=max(agua,smoothstep(.16,.5,s.g+no));
    float hi=smoothstep(.18,.5,s.b+no);if(hi>0.){vec4 h=texture(uMat,vec3(q*.42,11.));float gi=pow(1.-abs(h.x*2.-1.),6.);col=mix(col,mix(vec3(.05,.17,.27),vec3(.36,.50,.60),h.z*.6+gi*.4),hi*.93);nt=mix(nt,(h.xy*2.-1.)*.5,hi);ru=mix(ru,.09+.3*g.z,hi);me*=1.-hi;agua*=1.-hi;em+=hi*vec3(.05,.13,.19);}
    float ca=s.r;if(ca>.01){vec4 h=texture(uMat,vec3(q*.34,6.));float qu=smoothstep(.06,.42,ca+no*.6),la=smoothstep(.45,.85,ca+no*.35),gr=smoothstep(.25,.9,h.w);col=mix(col,vec3(.018,.014,.012),qu*.93);nt=mix(nt,(h.xy*2.-1.)*1.3,qu);ru=mix(ru,.8,qu);
      float la2=max(la*.75*smoothstep(.2,.8,.5+.5*sin(q.x*.9+uT*.5+g.z*9.)*cos(q.y*.8-uT*.4)),gr*smoothstep(.12,.6,ca));em+=mix(vec3(1.,.13,.01),vec3(1.,.55,.09),la2)*la2*(1.6+1.5*la);agua*=1.-qu;}
    float el=s2.x*al;if(el>.02){vec2 e=q*1.1+vec2(sin(uT*9.+q.y*3.),cos(uT*8.+q.x*3.))*.12;float a1=abs(texture(uMat,vec3(e*.21+uT*.07,27.)).z-.52),a2=abs(texture(uMat,vec3(e*.33-uT*.09,27.)).z-.52),r=smoothstep(.022,.0,a1)+smoothstep(.016,.0,a2);em+=vec3(.35,.75,1.)*(r*3.2+.12)*el*(.7+.3*sin(uT*40.+q.x));}
  }
  #endif
  if(agua>0.){vec2 w=vec2(sin(q.x*4.1+uT*2.)+sin(q.y*5.3-uT*2.4),cos(q.y*4.7+uT*2.2)+cos(q.x*6.1+uT*1.9))*.006;col*=mix(1.,.42,agua);ru=mix(ru,.05,agua);nt=mix(nt,w+nt*.008,smoothstep(.0,.6,agua));ao=mix(ao,1.,agua*.5);}
  n=normalize(n+(T*nt.x+Q*nt.y)*1.15);
  #ifdef MINI
  n=uRo*n;N=uRo*N;v=vw;
  #endif
  if(es<.5&&agua>.05&&N.y>.6){vec4 r=enfrente(P,normalize(reflect(-v,n)*vec3(1.,1.,1.)));float f=.03+.97*pow(1.-max(dot(n,v),0.),4.);em+=r.rgb*f*agua;ao*=1.-r.a*agua*.75;}
  vec3 L=iluminar(col,n,P,v,clamp(ru,.045,1.),me,ao,m)+em;
  #ifndef QUIETO
  L=frente(L,P);
  #endif
  #ifdef MINI
  if(uFan>0.)L=mix(L,vec3(.25,1.,.85)*(.35+dot(L,vec3(.33))),min(.75,uFan*1.4));
  #endif
  L=tono(niebla(L,P,v,dv,m));L+=(azar(gl_FragCoord.xy+fract(uT))-.5)*.006;gl_FragColor=vec4(L,1.);}`;
// Copias de la cámara: un solo sombreador con los dos materiales; cada punto usa el de su universo
const FVIEJO=FCIUDAD;FCIUDAD=`#if defined(MINI)&&!defined(HOJAS)&&!defined(BARANDA)
#define LUZ2
#endif
`+FVIEJO.replace('void main(){',`#if defined(MINI)&&!defined(HOJAS)&&!defined(BARANDA)
#define main mainC
#endif
void main(){`)+`
#if defined(MINI)&&!defined(HOJAS)&&!defined(BARANDA)
#undef main
#undef LETRA
uniform sampler2DArray mC,mD;
`+FM.slice(FM.indexOf('// módulo de cada estilo')).replace(/\bV([AMK])\b/g,'V$1m').replace(/\bvano\(/g,'vanoM(').replace('void main(){','void mainM(){')+`
void main(){if(mNu[ranura(vP)]>.5)mainM();else mainC();}
#endif`;
const matM=(d,q=1)=>new THREE.ShaderMaterial({uniforms:U,defines:{...DEFS,LUZ2:1,...(q?{QUIETO:1}:{}),...d},vertexShader:VCIUDAD,fragmentShader:FM});
{ // qué usa cada lote: «nue» con un solo universo a la vista; «paso» mientras entra otro, en los puntos que siguen en un universo con la dirección nueva
  const C=matM({LOTE:1}),R=matM({LOTE:1,RED:1}),F=matM({LOTE:1,RED:1,FACH:1}),LC=matM({LOTE:1,LEJOS:1}),LF=matM({LOTE:1,RED:1,FACH:1,LEJOS:1}),pC=matM({LOTE:1},0),pF=matM({LOTE:1,RED:1,FACH:1},0);
  const H=matC({LOTE:1,HOJAS:1,FACH:0,QUIETO:1,LUZ2:1},THREE.DoubleSide),B=matC({LOTE:1,RED:1,BARANDA:1,FACH:0,QUIETO:1,LUZ2:1},THREE.DoubleSide);CIU.caida=matM({CAIDA:1,FACH:1},0);
  for(const k in lotes){const L=lotes[k];if(/^[sa]\d/.test(k))continue;const [n,p]=/^h\d/.test(k)?[H]:k==='baranda'?[B]:/^(caja|r[zx])$/.test(k)?[C,pC]:k==='lejosC'?[LC,pC]:/^lejos/.test(k)?[LF,pF]:/^c\d/.test(k)?[R,pF]:[F,pF];
    L.nue=n;if(p){const t=L.gem=new THREE.Mesh(L.g,p);t.frustumCulled=false;t.visible=false;t.matrixAutoUpdate=false;t.renderOrder=L.m.renderOrder;scene.add(t);}}
}
// Con la dirección nueva todas las fachadas comparten material: dieciséis lotes se vuelven dos
function estadoCiudad(){
  const f=U.uFr.value,t=f.w>.5||U.uModo.value>.5,a=U.mNu.value.x>.5,b=U.mNu.value.y>.5,k=(t?8:0)+(a?1:0)+(t&&b?2:0),R=reparto,mezcla=t&&a!==b;
  if(k!==R.estado){R.estado=k;const fu=!!(t?a||b:a),viejos=!(t?a&&b:a);if(fu!==R.fusion||viejos!==R.viejos){R.fusion=fu;R.viejos=viejos;const c=cabeza();repartirSolidos(c);repartirHojas(c);}
    for(const o of mArbol)o.material=t?matArbolP:matArbolQ;
    for(const n in lotes){const L=lotes[n];if(!L.nue)continue;L.m.material=!t?(a?L.nue:L.mat):a&&b&&L.gem?L.gem.material:L.todo;if(L.gem)L.gem.visible=false;}
    if(R.caida)R.caida.material=!t&&a?CIU.caida:matCaida;}
  if(mezcla)for(const n in lotes){const L=lotes[n];if(L.gem)L.gem.visible=L.m.visible;}
}
scene.onBeforeRender=estadoCiudad;
// Plano de la ciudad, un punto por metro: alto de cada edificio (para los charcos) y luz que las vitrinas echan a la acera
function pasoPlano(){
  const K=CIU.plano;if(!K.sucio||K.t-->0)return;K.sucio=false;K.t=40;const d=K.d;d.fill(0);
  for(const s of sectores.values())for(const b of s.cajas){const e=b.ventanas===true?1:b.ventanas||0;if(b.min.y>.6||b.fijo||b.oculto||b.max.y<3)continue;const h=Math.min(255,b.max.y*2),vi=e&&e!==8&&b.max.y>4.4,g=vi?4:0,x0=Math.max(0,Math.floor(b.min.x+128-g)),x1=Math.min(255,Math.ceil(b.max.x+128+g)),z0=Math.max(0,Math.floor(b.min.z+128-g)),z1=Math.min(255,Math.ceil(b.max.z+128+g));
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const X=x+.5-128,Z=z+.5-128,i=(z*256+x)*4,q=Math.hypot(Math.max(0,b.min.x-X,X-b.max.x),Math.max(0,b.min.z-Z,Z-b.max.z));if(q<.3)d[i]=Math.max(d[i],h);if(vi)d[i+1]=Math.max(d[i+1],255*Math.exp(-q*.55)*Math.max(0,1-q/4));}}
  U.uPl.value.needsUpdate=true;
}
// Sombra fina alrededor del jugador: 2,6 cm por punto en lugar de 15. Se rehace al alejarse o cuando algo se rompe
const sombraMRt=sombraRt?new THREE.WebGLRenderTarget(2048,2048,{depthTexture:new THREE.DepthTexture(2048,2048,THREE.UnsignedIntType)}):null,camSolM=new THREE.OrthographicCamera(-27,27,27,-27,1,320);camSolM.layers.set(2);if(sombraMRt)U.mSm.value=sombraMRt.depthTexture;
function pasoSombraFina(dt){
  const S=CIU.sombra;S.t-=dt;if(!sombraMRt||S.t>0||U.mNu.value.x<.5)return;const c=cabeza(),l=Math.hypot(c.x-S.x,c.y-S.y,c.z-S.z);if(!S.sucia&&l<9)return;S.sucia=false;S.t=.35;S.x=c.x;S.y=c.y;S.z=c.z;
  camSolM.position.copy(DSOL).multiplyScalar(150).add(c);camSolM.lookAt(c);camSolM.updateMatrixWorld();U.mSmM.value.multiplyMatrices(camSolM.projectionMatrix,camSolM.matrixWorldInverse);
  const q=Math.hypot(DSOL.x,DSOL.z),ux=DSOL.x/q,uz=DSOL.z/q;hornearSombra(sombraMRt,camSolM,s=>{const x=s.x-c.x,z=s.z-c.z,a=x*ux+z*uz,p=Math.abs(x*uz-z*ux);return p<50&&a>-62&&a<135;});
}
// Las texturas se abren una sola vez, al cargar. Hasta entonces se ve el material de siempre
const _render0=renderer.render;CIU.promesa=(async()=>{if(typeof CIU_T==='undefined')return;const abre=async(L,n,t)=>{const D=new Uint8Array(t*t*4*n);for(let i=0;i<L.length;i++){const b=atob(L[i]),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);const im=await createImageBitmap(new Blob([u],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:t,resizeHeight:t,resizeQuality:'medium',imageOrientation:'flipY'});
    // por la gráfica, para no perder color donde el alfa es cero
    const tx=new THREE.Texture(im);tx.flipY=false;tx.premultiplyAlpha=false;tx.minFilter=tx.magFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true;const rt=new THREE.WebGLRenderTarget(t,t),mt=new THREE.ShaderMaterial({uniforms:{t:{value:tx}},vertexShader:VPLANO,fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u);}',depthTest:false}),e=new THREE.Scene();e.add(new THREE.Mesh(geoPlano,mt));
    fuera(()=>{renderer.setRenderTarget(rt);_render0.call(renderer,e,camPlana);renderer.readRenderTargetPixels(rt,0,0,t,t,D.subarray(i*t*t*4,(i+1)*t*t*4));});tx.dispose();rt.dispose();mt.dispose();im.close();L[i]=null;if(i%3===2)await new Promise(o=>setTimeout(o,0));}
   const a=new THREE.DataArrayTexture(D,t,t,n);a.format=THREE.RGBAFormat;a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=conf.graf===2?8:4;a.needsUpdate=true;a.onUpdate=()=>{a.image.data=null;a.onUpdate=null;};return a;};
  const C=await abre(CIU_T.c,CIU_T.c.length,conf.graf===0?512:1024),D=await abre(CIU_T.d,CIU_T.d.length,conf.graf===2?1024:512);U.mC.value=C;U.mD.value=D;CIU_T.c=CIU_T.d=null;CIU.listo=true;marcarNuevas();if(mundo.listo&&mundo.fase==='calma'){mundo.listo=false;mundo.k=0;} /* los reflejos se rehacen con la ciudad nueva */})().catch(e=>console.warn('Texturas de la ciudad',e));
// ===================================================================
//  ÁRBOLES · tronco ramificado y copas separadas, con un ramillete de hojas horneado en Blender. Un solo dibujo por nivel de detalle.
//  El tronco para chocar y las copas de siempre siguen debajo: aparecen cuando el árbol se rompe y en los universos sin la dirección nueva
// ===================================================================
const geoArbol=[0,1,2].map(niv=>{
  let z=4711;const r=()=>(z=(z*16807)%2147483647)/2147483647,Pt=[],N=[],X=[],W=[],I=[],lados=[8,5,3][niv],a=new V(),b=new V(),c=new V();
  const pon=(p,n,u,v,tipo,fl,to,ao)=>{Pt.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);X.push(u,v,tipo,fl);W.push(to,ao);return Pt.length/3-1;};
  const tubo=(Q,R,raiz)=>{const C=new THREE.CatmullRomCurve3(Q),n=[Q.length*2-1,Q.length,Q.length][niv];let an=null,lg=0;const K=[];for(let i=0;i<n;i++){const t=i/(n-1),p=C.getPoint(t),d=C.getTangent(t),f=t*(R.length-1),k=Math.min(R.length-2,Math.floor(f)),ra=R[k]+(R[k+1]-R[k])*(f-k);a.set(1,0,0).addScaledVector(d,-d.x).normalize();b.crossVectors(d,a);if(an)lg+=p.distanceTo(an);an=p;const fila=[];
      for(let j=0;j<=lados;j++){const g=j/lados*6.2832,s=raiz?1+.75*Math.exp(-p.y*7)*Math.pow(.5+.5*Math.cos(g*5+.4),2):1;c.copy(a).multiplyScalar(Math.cos(g)).addScaledVector(b,Math.sin(g));fila.push(pon(p.clone().addScaledVector(c,ra*s),c,j/lados*Math.max(1,Math.round(ra*9)),lg*.9,0,Math.max(0,p.y-1.6)*.10,0,raiz?.55+.45*Math.min(1,p.y*2):Math.max(.45,1-(p.y-2.2)*.25)));}K.push(fila);}
    for(let i=0;i<n-1;i++)for(let j=0;j<lados;j++)I.push(K[i][j],K[i+1][j],K[i][j+1],K[i+1][j],K[i+1][j+1],K[i][j+1]);};
  tubo([new V(0,-.05,0),new V(.03,.35,.01),new V(.05,1.0,-.03),new V(-.02,1.75,.02),new V(.0,2.35,.0)],[.235,.185,.165,.150,.120],true);
  const M=[];const rama=(i,an,al,le,y0,ra,sub)=>{const d=new V(Math.cos(an),0,Math.sin(an)),p0=new V(0,y0,0),p1=d.clone().multiplyScalar(le*.38).setY(y0+(al-y0)*.38),p2=d.clone().multiplyScalar(le*.78).setY(y0+(al-y0)*.80),p3=d.clone().multiplyScalar(le).setY(al);if(niv<2||i<3)tubo([p0,p1,p2,p3],[ra,ra*.72,ra*.45,ra*.2]);M.push([p3.clone().add(new V(0,.10,0)),.66+r()*.14]);
    for(const s of sub){const q=p1.clone().lerp(p2,.45),e=q.clone().add(new V(Math.cos(an+s)*le*.52,.42+r()*.35,Math.sin(an+s)*le*.52));if(niv<1)tubo([q,q.clone().lerp(e,.5).add(new V(0,-.05,0)),e],[ra*.45,ra*.30,ra*.12]);M.push([e,.50+r()*.12]);}};
  const A=[[.3,3.55,1.55,[.75]],[1.55,4.25,1.25,[-.7]],[2.7,3.35,1.62,[.8]],[3.75,4.15,1.35,[.7]],[4.85,3.50,1.55,[-.75]],[5.75,4.55,1.05,[]]];A.forEach(([an,al,le,s],i)=>rama(i,an+(r()-.5)*.2,al,le,1.55+i*.13,.105,s));
  if(niv<2)tubo([new V(0,2.3,0),new V(.08,3.2,-.05),new V(-.05,4.35,.05)],[.118,.08,.03]);M.push([new V(-.05,4.95,.05),.72],[new V(.35,4.35,-.35),.58],[new V(-.30,3.75,.25),.55]);
  const cen=new V(0,3.7,0),nC=[20,8,3][niv],tam=[.48,.68,.98][niv];
  M.forEach(([p,R],m)=>{const to=r();
    if(niv<2){const g=new THREE.IcosahedronGeometry(R*.52,0).attributes.position,v=new V();for(let i=0;i<g.count;i++){v.fromBufferAttribute(g,i);const n=v.clone().normalize();I.push(pon(v.add(p),n,-1,-1,1,.25,to,.18));}}
    for(let j=0;j<nC;j++){const y=1-2*(j+.5)/nC,an=j*2.39996+m,w=Math.sqrt(1-y*y),d=new V(Math.cos(an)*w,y*.82,Math.sin(an)*w),q=p.clone().addScaledVector(d,R*(.60+.28*r())),nn=d.clone().add(new V(r()-.5,r()-.3,r()-.5).multiplyScalar(.9)).normalize(),t=new V(r()-.5,r()-.5,r()-.5).cross(nn).normalize(),u=nn.clone().cross(t),h=tam*(.82+.36*r())*(R/.66),n=d.clone().multiplyScalar(.75).add(q.clone().sub(cen).multiplyScalar(.22)).normalize(),ao=Math.min(1,.42+.34*(d.y+.6)+.10*(q.y-3));
      const k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,e])=>pon(q.clone().addScaledVector(t,x*h).addScaledVector(u,e*h).addScaledVector(d,-.10*h),n,(x+1)/2*.96+.02,(e+1)/2*.96+.02,1,.5+.3*r(),to,ao));I.push(k[0],k[1],k[2],k[0],k[2],k[3]);}});
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pt,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aX',new THREE.Float32BufferAttribute(X,4));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,2));g.setIndex(I);
  for(const k of ['aA','aB']){const t=new THREE.InstancedBufferAttribute(new Float32Array(260*4),4);t.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,t);}g.instanceCount=0;return g;});
const matArbol=q=>new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,defines:{...DEFS,LUZ2:1,...(q?{QUIETO:1}:{})},
  vertexShader:`attribute vec4 aX,aA,aB;attribute vec2 aW;uniform float uT;varying vec3 vP,vN;varying vec4 vX;varying vec4 vW;
  void main(){float c=cos(aA.w),s=sin(aA.w);vec3 p=position*vec3(aB.x,aB.y,aB.x),n=normal;p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c);n.xz=vec2(n.x*c-n.z*s,n.x*s+n.z*c);vec3 w=p+aA.xyz;
    w.xz+=sin(uT*vec2(1.1,.9)+aA.xz*.3+w.yy*.5)*aX.w*.045;w.y+=sin(uT*2.3+w.x*3.1+w.z*2.7)*aX.w*aX.z*.022;vP=w;vN=n;vX=aX;vW=vec4(aW,aB.zw);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:LUZ+`uniform vec2 mNu;uniform sampler2DArray mC,mD;varying vec3 vP,vN;varying vec4 vX;varying vec4 vW;
  void main(){
    #ifdef QUIETO
    const int m=0;
    #else
    int m=ranura(vP);if(mNu[m]<.5)discard;
    #endif
    vec3 v=cameraPosition-vP,n=normalize(vN),col,em=vec3(0.);float ds=length(v),ru=.85,ao=vW.y,es=uW[m].x;v/=ds;vec2 u=vX.xy,du=fwidth(u);
    if(vX.z>.5){
      if(u.x<0.)col=vec3(.012,.020,.008);else{vec4 c=texture(mC,vec3(u,21.));float l=max(0.,log2(max(du.x,du.y)*1024.));if(c.a*(1.+l*.22)<.46)discard;vec4 d=texture(mD,vec3(u,18.));vec3 dp=dFdx(vP),dq=dFdy(vP);vec2 a=dFdx(u),b=dFdy(u);vec3 T=normalize(dp*b.y-dq*a.y+1e-7),Q=normalize(dq*a.x-dp*b.x+1e-7);
        n=normalize(n+(T*(d.x*2.-1.)+Q*(d.y*2.-1.))*.55*(1.-smoothstep(12.,35.,ds)));col=c.rgb*c.rgb;ru=clamp(d.z,.62,1.);ao*=mix(1.,d.w,.6);}
      col*=mix(vec3(.72,.86,.70),vec3(1.18,1.06,.72),fract(vW.x*3.7+vW.z))*mix(.80,1.15,vW.w);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.78);
      float con=pow(max(dot(-v,uD),0.),3.);em=col*mSol[m]*con*.30*ao;
      if(es>5.5)em+=uBri[m]*step(.985,azar(floor(u*11.)+floor(vW.x*40.)))*step(0.,u.x)*.35*(.6+.4*sin(uT*1.4+vW.x*40.));
    }else{vec4 t=texture(uMat,vec3(u,14.));col=texture(uTin,vec3(u,14.)).rgb;col=vec3(.17,.125,.095)*(.35+t.z*1.25)*mix(vec3(1.),col*2.,.5);vec3 T=normalize(cross(vec3(0.,1.,0.),n)+1e-4);n=normalize(n+(T*(t.x*2.-1.)+vec3(0.,1.,0.)*(t.y*2.-1.))*1.3*(1.-smoothstep(10.,30.,ds)));
      float mu=smoothstep(.62,.2,vP.y-floor(vP.y*.0))*smoothstep(.45,.7,t.w);col=mix(col,vec3(.05,.075,.02),es>5.5?smoothstep(.35,.6,t.z)*.8:mu*.35);}
    vec3 c=iluminar(col,n,vP,v,ru,0.,ao,m)+em;
    #ifndef QUIETO
    c=frente(c,vP);
    #endif
    c=tono(niebla(c,vP,v,ds,m));gl_FragColor=vec4(c,1.);}`});
const matArbolQ=matArbol(1),matArbolP=matArbol(0),mArbol=geoArbol.map(g=>{const o=new THREE.Mesh(g,matArbolQ);o.frustumCulled=false;o.matrixAutoUpdate=false;o.visible=false;o.renderOrder=3;scene.add(o);return o;});
CIU.arbol=(o,g,s,M)=>{ // ¿esta pieza es de un árbol entero? Devuelve dónde va: tronco, copa o nada
  const n=g.n;if(n!=='Árbol'&&n!=='Arbolito')return null;let ok=M.get(g);if(ok===undefined){ok=!g.partes.some(p=>p.ido||p.v===false);M.set(g,ok);}if(!ok)return null;
  if(o.esf)return 'arbH';if(o.tipo!==4)return null;const h=o.max.y-o.min.y;if(h>.9){const q=o.getCenter(new V()),k=Math.sin(q.x*12.9+q.z*78.2)*43758.5,e=(n==='Árbol'?1:.80)*h/2.8,r=k-Math.floor(k);s.arboles.push([q.x,o.min.y,q.z,r*6.283,e*(.94+.16*((r*7.3)%1)),e*(.92+.20*((r*3.7)%1)),(r*11.3)%1,(r*17.9)%1]);}return 'arbT';};
function repartirArboles(c){
  const n=[0,0,0],li=conf.graf===0?[8,26,95]:conf.graf===2?[20,55,150]:[11,34,120];
  if(reparto.fusion)for(const s of sectores.values())for(const a of s.arboles||[]){const d=Math.hypot(a[0]-c.x,a[1]+3-c.y,a[2]-c.z),k=d<li[0]?0:d<li[1]?1:d<li[2]?2:-1;if(k<0||n[k]>=260)continue;const g=geoArbol[k].attributes,i=n[k]++;g.aA.array.set(a.slice(0,4),i*4);g.aB.array.set(a.slice(4),i*4);}
  geoArbol.forEach((g,k)=>{g.instanceCount=n[k];g._maxInstanceCount=undefined;mArbol[k].visible=n[k]>0;g.attributes.aA.needsUpdate=g.attributes.aB.needsUpdate=true;});
}
const hacerCaja=(x,y,z,w,h,d)=>new THREE.Box3(new V(x-w/2,y-h/2,z-d/2),new V(x+w/2,y+h/2,z+d/2));
function meter(b){b.ido=false;cajas.push(b);enCeldas(b,true);b.sector.cajas.push(b);b.sector.sucio=true;}
function caja(x,y,z,w,h,d,color,ventanas=false,trozo=false,flota=false){
  const b=hacerCaja(x,y,z,w,h,d);
  Object.assign(b,{color,ventanas,trozo,flota,tipo:tipoDe(color),auto:pinturaAuto,fijo:y+h/2<=.05,sector:sectorDe(x,z)});if(ventanas&&!trozo)b.edif={min:b.min.clone(),max:b.max.clone()};meter(b);return b;
}
// Volumen con esquinas curvas (r) o en chaflán (ch); v: estilo de fachada; m: esquinas que se redondean
function planta(x,z,w,d,o){const r=Math.min(o.r||0,w/2,d/2);return r>.02?{r,m:o.m??15,ch:!!o.ch,cx:x,cz:z,hx:w/2,hz:d/2}:null;}
function cajaR(x,y,z,w,h,d,color,o={}){const b=caja(x,y,z,w,h,d,color,o.v||false,false,!!o.flota);if(o.t!==undefined)b.tipo=o.t;b.red=planta(x,z,w,d,o);return b;}
function decoR(x,y,z,w,h,d,color,o={}){const b=deco(x,y,z,w,h,d,color);if(o.t!==undefined)b.tipo=o.t;b.red=planta(x,z,w,d,o)||{r:.001,m:0,ch:false,cx:x,cz:z,hx:w/2,hz:d/2};if(o.baranda)b.baranda=o.baranda;if(o.lejos)b.lejos=true;if(o.mini)b.menudo=true;return b;}
function deco(x,y,z,w,h,d,color){
  const b=hacerCaja(x,y,z,w,h,d);
  Object.assign(b,{color,ventanas:false,tipo:tipoDe(color),auto:pinturaAuto,v:true,p:new V(x,y,z),sector:sectorDe(x,z)});decos.push(b);b.sector.decos.push(b);return b;
}
// Un solo auto para la ciudad, el Sandbox, el imán y las copias: [largo, alto, ancho, medidas, color, opciones]. s: choca; g: rueda; r: esquinas curvas
const COCHE=c=>[[0,.60,0,3.9,.50,1.70,c,{s:1,r:.42}],[-.16,1.19,0,2.2,.52,1.44,'#1b2238',{s:1,r:.44}],[-.2,1.48,0,1.80,.09,1.32,c,{r:.42}],[-.02,.90,0,3.74,.12,1.60,c,{r:.46}],[0,.38,0,4.02,.17,1.77,'#2b3040',{r:.46}],[-.16,1.19,0,.09,.53,1.46,c,{}],
  ...[-1.22,1.22].flatMap(a=>[-.78,.78].flatMap(b=>[[a,.33,b,.66,.66,.24,'#15171c',{g:1}],[a,.33,b*1.02,.36,.36,.25,'#a4a9b1',{g:1}]])),...[-.55,.55].flatMap(b=>[[1.88,.66,b,.14,.15,.34,'#fff6d8',{}],[-1.88,.68,b,.14,.13,.32,'#ff3344',{}]]),[1.94,.58,0,.05,.12,.56,'#15171c',{}],...[-.92,.92].map(b=>[.78,1.02,b,.2,.13,.16,c,{r:.05}])];

// ===================================================================
//  TEMA · guía visual de la interfaz. Todo panel nuevo toma de aquí colores, letra, formas y estados
//  Guía con ejemplos: arte/interfaz_25/
// ===================================================================
const TEMA={
  color:{fondo:'#14171d',placa:'#222833',alta:'#2f3745',borde:'#4a5464',texto:'#f2eee6',suave:'#b4bcc8',tenue:'#8b94a2',acento:'#ffb547',tinta:'#16181d',bien:'#76d39a',mal:'#ff7a63',opaco:.94},
  // Tamaño de la letra en milímetros de alto de renglón, para leer a 1,5 m. Menos de «nota» no se usa
  letra:{nota:22,cuerpo:27,boton:32,titulo:46,cifra:64},peso:{nota:500,cuerpo:500,boton:700,titulo:800,cifra:800},familia:'system-ui,"Segoe UI",Roboto,sans-serif',interlinea:1.32,columna:46, // letras por renglón como máximo
  forma:{radio:16,borde:2.5,marca:6,aire:14,margen:24,toque:70}, // milímetros. toque: lado mínimo de lo que se toca con la mano
  tiempo:{senalar:.09,elegir:.16,abrir:.18},                    // segundos
  distancia:{leer:1.5,mano:.55,baja:-.18},                      // metros: panel de lectura, panel que se toca, y altura respecto a los ojos
  // Milímetros a puntos del lienzo: ancho del panel en metros y en puntos
  px:(mm,metros,puntos)=>mm/1000*puntos/metros,
  // Cada estado cambia el color y también la forma, para que se entienda sin distinguir colores
  estado:{
    normal: {placa:'#222833',borde:'#4a5464',grueso:1,  texto:'#f2eee6',icono:'#f2eee6',escala:1},
    senalado:{placa:'#2f3745',borde:'#f2eee6',grueso:2.2,texto:'#ffffff',icono:'#ffffff',escala:1.06},
    elegido:{placa:'#ffb547',borde:'#ffb547',grueso:1,  texto:'#16181d',icono:'#16181d',escala:1,marca:true},
    agotado:{placa:'#1a1e25',borde:'#4a5464',grueso:1,  texto:'#8b94a2',icono:'#6d7683',escala:1,trazos:true}
  }
};
// Fuente lista para el lienzo. k: puntos por milímetro
TEMA.fuente=(g,t,k)=>{g.font=TEMA.peso[t]+' '+Math.round(TEMA.letra[t]*k)+'px '+TEMA.familia;g.textBaseline='middle';};
// Rectángulo con las esquinas de siempre: tres curvas y una cortada, arriba a la derecha
TEMA.ruta=(g,x,y,w,h,k,r=TEMA.forma.radio)=>{r=Math.min(r*k,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.lineTo(x+w,y+r);g.lineTo(x+w,y+h-r);g.arcTo(x+w,y+h,x+w-r,y+h,r);g.lineTo(x+r,y+h);g.arcTo(x,y+h,x,y+h-r,r);g.lineTo(x,y+r);g.arcTo(x,y,x+r,y,r);g.closePath();};
TEMA.panel=(g,x,y,w,h,k)=>{const C=TEMA.color;g.save();TEMA.ruta(g,x,y,w,h,k,26);g.globalAlpha=C.opaco;g.fillStyle=C.fondo;g.fill();g.globalAlpha=1;g.lineWidth=TEMA.forma.borde*k;g.strokeStyle=C.borde;g.stroke();g.restore();};
// Una placa: botón, casilla o fila. Devuelve el color para el texto y el icono
TEMA.placa=(g,x,y,w,h,k,estado='normal')=>{const e=TEMA.estado[estado],F=TEMA.forma,b=F.borde*e.grueso*k;g.save();const s=e.escala;g.translate(x+w/2,y+h/2);g.scale(s,s);g.translate(-w/2,-h/2);TEMA.ruta(g,0,0,w,h,k);g.fillStyle=e.placa;g.fill();if(e.trazos)g.setLineDash([9*k,7*k]);g.lineWidth=b;g.strokeStyle=e.borde;TEMA.ruta(g,b/2,b/2,w-b,h-b,k);g.stroke();
  if(e.marca&&h<110*k){g.setLineDash([]);g.fillStyle=e.texto;g.fillRect(w*.3,h-11*k,w*.4,5*k);} // en lo bajo no cabe la palomita: va una raya
  else if(e.marca){const m=26*k;g.setLineDash([]);g.fillStyle=e.texto;g.beginPath();g.arc(m*.95,m*.95,m*.5,0,7);g.fill();g.strokeStyle=e.placa;g.lineWidth=3.4*k;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(m*.72,m*.96);g.lineTo(m*.89,m*1.13);g.lineTo(m*1.2,m*.76);g.stroke();}g.restore();return e;};
// Barra de lo que queda: de 0 a 1. Por debajo de un cuarto cambia a rojo y además se parte en tramos
TEMA.barra=(g,x,y,w,k,v,estado='normal')=>{const h=9*k,C=TEMA.color,p=v<.25,sel=estado==='elegido';g.save();TEMA.ruta(g,x,y,w,h,k,4.5);g.fillStyle=sel?'#c98a2c':C.borde;g.fill();if(v>0){g.fillStyle=sel?C.tinta:p?C.mal:C.texto;if(p)for(let i=0,a=11*k;i*(a+4*k)<w*v;i++)g.fillRect(x+i*(a+4*k),y,Math.min(a,w*v-i*(a+4*k)),h);else{TEMA.ruta(g,x,y,Math.max(h,w*v),h,k,4.5);g.fill();}}g.restore();};
// Iconos de línea en una rejilla de 24 con trazo de 2: se dibujan en el color que toque
TEMA.icono={cerrar:'M5 5L19 19M19 5L5 19',atras:'M14 5L7 12L14 19',traer:'M12 3V14M7 10L12 15L17 10M5 20H19',fijar:'M8 4H16L15 10L18 13H6L9 10ZM12 13V21',agotado:'M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12M6.5 6.5L17.5 17.5',recarga:'M19 12A7 7 0 1 1 16.5 6.6M17 3V7.5H12.5',infinito:'M12 12C9 7 3 7 3 12S9 17 12 12S21 7 21 12S15 17 12 12',ayuda:'M8.5 9A3.5 3.5 0 1 1 12 12.6V14.6M12 18.4V18.6',mano:'M7 12V7.2M10 11.5V4.8M13 11.5V4.4M16 12V6.4M7 11.5C5 9.5 3.4 11 4.6 13L8 18.6C9 20.2 10.4 21 12.4 21C16 21 18 18.6 18 15V9.2',arma:'M3 8H20V12H13L12 14.5H9.5L8.5 19H4.5L6 12H3Z',herramienta:'M4 20L14 10M12 4L20 12L17.5 14.5L9.5 6.5Z',poder:'M13 2.5L5.5 13.5H11L10 21.5L18.5 9.8H12.6Z',objeto:'M12 3L20 7.5V16.5L12 21L4 16.5V7.5ZM4 7.5L12 12L20 7.5M12 12V21'};
TEMA.dibujarIcono=(g,n,x,y,mm,k,color)=>{const s=mm*k/24;g.save();g.translate(x-12*s,y-12*s);g.scale(s,s);g.strokeStyle=color;g.lineWidth=2;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(TEMA.icono[n]));g.restore();};
