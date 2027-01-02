// ===================================================================
//  MUESTRA · una esquina con la nueva dirección visual. Solo existe en muestra.html, no en el juego
//  Las piezas, sus cajas de choque y su destrucción son las de siempre: cambia el material con que se dibujan
// ===================================================================
const ZM={x0:-16,x1:31,z0:-57,z1:-12},NCM=16;                           // zona de la esquina
const MUE=window.MUE={on:true,listo:false};
const LUZM={ // luz por universo: sol o luna, cielo y rebote del piso
  0:{sol:[1.25,1.42,1.95],cs:[.215,.240,.400],ci:[.215,.150,.185],faro:[1,.66,.36],kf:15},
  6:{sol:[2.75,2.35,1.50],cs:[.330,.420,.380],ci:[.190,.205,.115],faro:[1,.74,.42],kf:9}};
const FM=`#ifndef FACH
#define FACH 0
#endif
`+LUZ+`varying vec3 vP,vN,vC,vL,vS,vQ,vNl;flat varying vec4 vT;uniform vec4 uA[${NT*2}];uniform sampler2D uSu2;uniform sampler2DArray mC,mD;
#ifdef RED
varying vec4 vRe;flat varying vec4 vRr;flat varying float vCh;
float sdR(vec2 p,vec2 h){float r=p.x<0.?(p.y<0.?vRr.x:vRr.z):(p.y<0.?vRr.y:vRr.w);vec2 d=abs(p)-h+r;if(vCh>.5&&d.x>0.&&d.y>0.)return (d.x+d.y-r)*.7071;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
#endif
// módulo de cada estilo: [ancho de celda, alto, medio ancho del hueco, medio alto] [centro, hondo, arco, hojas]
const vec4 VA[9]=vec4[9](vec4(1.),vec4(2.05,3.2,.56,.86),vec4(1.5,4.,.715,1.58),vec4(3.2,3.9,1.56,.86),vec4(3.3,3.7,1.14,1.08),vec4(2.4,3.6,.62,1.36),vec4(2.35,4.,.64,1.32),vec4(3.6,3.2,1.42,1.18),vec4(2.05,3.2,.56,.86));
const vec4 VM[9]=vec4[9](vec4(0.),vec4(0.),vec4(0.),vec4(.48,.17,0.,2.),vec4(0.),vec4(0.),vec4(.47,.17,1.,1.),vec4(.43,.17,0.,2.),vec4(0.));
float vano(vec2 p,vec2 h,float arco){if(arco>.5&&p.y>h.y-h.x)return length(p-vec2(0.,h.y-h.x))-h.x;vec2 d=abs(p)-h;return max(d.x,d.y);}
vec3 li2(vec3 c){return c*c;}
void main(){
  vec3 P=vP,v=cameraPosition-P;float ds=length(v);v/=ds;int m=0,ty=int(vT.x+.5);float es=uW[0].x,py=P.y;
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
  bool corte=vT.z>.5&&hondo>.035;if(corte)borde=9.;
  float finf=min(vS.x,min(vS.y,vS.z));
  // ---------- qué material es y dónde se lee ----------
  float capa=6.,k=1./2.4;vec2 uv,gx,gy;vec3 cv=aLin(vC);float lv=dot(cv,vec3(.3,.59,.11));vec3 tinte=vec3(1.);float pint=0.,raya=0.;
  if(ty==0){capa=5.;}else if(ty==2){capa=9.;}else if(ty==3){capa=8.;}else if(ty==4){capa=12.;k=1.;}else if(ty==5||ty==13){capa=11.;k=.8;pint=ty==5?1.:.35;}else if(ty==11||ty==9){capa=10.;k=.9;pint=1.;}else if(ty==10){capa=7.;}else if(ty==1){capa=finf<.4?6.:7.;}
  if((ty==1||ty==11||ty==5)&&vS.y<.05&&py<.2&&N.y>.6){capa=9.;raya=1.;pint=0.;}                 // marcas de la calle: pintura gastada sobre asfalto
  if(ty==4&&vS.x>vS.z&&vS.x>vS.y&&pared||ty==4&&!pared&&vS.x>vS.z)q=q;else if(ty==4)q=q.yx;
  uv=q*(capa==5.?vec2(1./2.35,.5):vec2(k));if(ty==4){uv.y=uv.y*2.+vT.w*5.;uv.x+=vT.w*3.;}else if(pint>0.)uv+=vT.w*vec2(3.7,1.9);
  gx=dFdx(uv);gy=dFdy(uv);
  float vid=0.,az=0.,recto=1.,tien=0.;vec2 pi=vec2(0.);vec3 em=vec3(0.),vt3=vec3(0.);float rot=0.;vec2 uvr=vec2(0.);
  #if FACH>0
  if(pared&&!corte){
    int e=int(vT.y+.5);vec4 a1=VA[e],b1=VM[e];
    #ifdef RED
    float Lw=floor(vRe.y*100.+.5)*.01,sw=vRe.x,cara=floor(vRe.w+.5)+floor(vRe.z+1.5)*4.;
    #else
    float Lw=aN.x>.6?vS.z:vS.x,sw=aN.x>.6?vL.z*vS.z:vL.x*vS.x,cara=aN.x>.6?1.:2.;
    #endif
    float H=vS.y,yl=(vL.y+.5)*H,mg=min(.34,Lw*.06),nc=floor((Lw-2.*mg)/a1.x+.35),y0=vQ.y-yl<.6&&H>4.4?4.2:0.,nf=max(1.,floor((H-y0+.25)/a1.y)),fh=(H-y0)/nf,cw=(Lw-2.*mg)/max(nc,1.);
    vec2 vt=vec2(dot(v,T),dot(v,Q))/max(dot(v,N),.22),p,h,ce;float dep=b1.y,arco=b1.z;vec2 id;bool hay=true;
    capa=e==6?5.:e==7?7.:6.;if(e==6)uv=vec2(sw/2.35,yl*.5);else uv=vec2(sw,yl)/2.4;gx=dFdx(uv);gy=dFdy(uv);
    if(yl<y0){float n2=max(1.,floor((Lw-.5)/4.3+.35)),c2=(Lw-.5)/n2,x=(sw+Lw*.5-.25)/c2;tien=1.;
      if(Lw<2.4){hay=false;}else{capa=e==6?1.:3.;id=vec2(floor(x),90.);ce=vec2(c2,4.2);uv=vec2(x,yl/4.2);p=vec2((fract(x)-.5)*c2,yl-1.80);h=vec2(c2*.5-.24,1.30);dep=.17;arco=0.;}}
    else{vec2 c=vec2((sw+Lw*.5-mg)/cw,(yl-y0)/fh);id=floor(c);if(nc<.5||id.x<0.||id.x>=nc)hay=false;else{capa=e==6?0.:e==3?2.:4.;ce=vec2(cw,fh);uv=c;p=vec2((fract(c.x)-.5)*cw,(fract(c.y)-b1.x)*fh);h=a1.zw*vec2(cw/a1.x,fh/a1.y);}}
    if(hay){
      gx=dFdx(q)/ce;gy=dFdy(q)/ce;az=azar(id+floor(vT.w*50.)+cara*3.);float d1=vano(p,h,arco);
      if(tien>.5&&abs(yl-3.52)<.27&&abs(p.x)<h.x){float s=sign(dot(cross(vec3(0.,1.,0.),N),T));float an=min(3.55,h.x*1.92);rot=1.;uvr=vec2(p.x*s/an+.5,(yl-3.52)/(.44*an/3.55)+.5);}
      if(d1<0.){vec2 p2=p-vt*dep*(1.-smoothstep(26.,44.,ds));float d2=vano(p2,h,arco);uv+=(p2-p)/ce;recto=smoothstep(.03,-.10,d2)*.5+.5;pi=p2;vt3=vec3(vt,1.);vid=1.;tinte=vec3(h,b1.w);}
    }
  }
  #endif
  vec4 c=textureGrad(mC,vec3(uv,capa),gx,gy),d=textureGrad(mD,vec3(uv,capa),gx,gy);
  float ru=d.z,ao=d.w*recto,vi=vid*smoothstep(.70,.85,c.a),me=c.a>.6?0.:c.a*2.;vec3 col=li2(c.rgb);vec2 nt=(d.xy*2.-1.)*(1.-smoothstep(20.,55.,ds));
  vec4 g=texture(uMat,vec3(q*.043+.17,27.)),g2=texture(uMat,vec3(q*.31+vT.w,27.));float lu=dot(col,vec3(.33));vec3 n=N;
  // color propio de cada pieza, siempre un poco apagado
  cv=mix(vec3(lv),cv,.72);
  if(pint>0.){col=mix(col,cv*(.55+lu*.9)*1.15,pint);me=mix(me,0.,pint);ru=mix(ru,.46+.25*(g2.w-.5),pint);}
  else if(raya>.5){float ga=smoothstep(.50,.80,g2.z*.75+c.r*.45+g.z*.22)*.85;col=mix(cv*.60+.02,col,ga);ru=mix(.72,ru,ga);nt*=mix(.55,1.,ga);}
  else if(ty!=6&&ty!=4)col*=mix(vec3(1.),cv/max(lv,.02)*clamp(lv/.32,.72,1.25),vid>0.||rot>.5?0.:ty==0||capa<5.?.10:.42);if(ty==2||raya>.5)col*=1.3;
  if(ty==4)col*=mix(vec3(1.),cv/max(lv,.02)*clamp(lv/.10,.6,1.3),.35);
  if(capa==5.||capa<1.)col*=mix(1.,mix(.84,1.12,smoothstep(.35,.65,g.z)),1.-vi);
  // cantos gastados, suciedad donde se acumula y chorreado
  if(corte){vec4 k6=texture(uMat,vec3(q*.55,1.));col=vec3(.23,.21,.19)*(.4+k6.z);ru=.92;me=0.;ao*=.7;nt=(k6.xy*2.-1.)*1.2;}
  else if(vT.z>.5&&ty!=6){float w=pint>0.?.016:.030,kb=1.-smoothstep(w*.15,w,borde+(g2.z-.5)*w*1.7);kb*=1.-smoothstep(12.,30.,ds);
    vec3 o=aN.x>.6?(bd.y<bd.z?vec3(0,sign(vL.y),0):vec3(0,0,sign(vL.z))):aN.y>.6?(bd.x<bd.z?vec3(sign(vL.x),0,0):vec3(0,0,sign(vL.z))):(bd.x<bd.y?vec3(sign(vL.x),0,0):vec3(0,sign(vL.y),0));
    #ifdef RED
    o=vRe.w<4.?vec3(0,sign(vL.y),0):normalize(vec3(vL.x*vS.x,0.001,vL.z*vS.z));
    #endif
    if(pint>0.){col=mix(col,vec3(.21,.20,.185)*(.7+.6*g2.z),kb*.85);me=mix(me,.75,kb*.85);ru=mix(ru,.38,kb*.8);}else col*=1.+.30*kb;
    n=normalize(n+o*(1.-smoothstep(0.,.022,borde))*.55*(1.-smoothstep(5.,16.,ds)));}
  float sucio=pared?smoothstep(.95,.0,py+(g2.z-.5)*.9):0.;
  if(pared&&!corte){float hi=(.5-vL.y)*vS.y;vec4 ch=texture(uMat,vec3(q.x*.55,q.y*.035+vT.w,27.));sucio=max(sucio,smoothstep(.50,.74,ch.z)*exp(-hi*.35)*(vS.y>1.5?.6:.25));}
  sucio*=1.-vi;col=mix(col,col*vec3(.42,.37,.31)+vec3(.006,.005,.004),sucio*.62);ru=mix(ru,.92,sucio*.45);
  if(pared)ao*=mix(.45,1.,smoothstep(0.,1.3,py));
  if(N.y>.6&&P.y<.3&&abs(P.x)<127.&&abs(P.z)<127.)ao*=1.-texture(uSu2,(P.xz+128.)/256.).z*.60;
  // ---------- lo que hay detrás del vidrio ----------
  if(vi>0.){
    vec3 dentro;float on=1.,sup=0.;vec2 h=tinte.xy;
    if(tien>.5){vec2 p3=pi-vt3.xy*.95*(1.-smoothstep(24.,40.,ds));float A=step(.5,fract(az*7.3));vec2 u=vec2(p3.x/(h.x*2.48)+.5,(p3.y+.42)/3.25+.5);sup=step(u.x,1.)*step(0.,u.x);u=clamp(u,.004,.996);dentro=li2(textureLod(mC,vec3(u.x,(u.y+A)*.5,13.),clamp(log2(ds*.32),0.,5.)).rgb)*mix(1.7,2.1,A);}
    else{float hj=tinte.z,s=hj>1.5?sign(pi.x):0.,hx=h.x/hj;float i2=azar(vec2(az*91.,s+3.));vec2 p3=vec2(pi.x-s*hx,pi.y)-vt3.xy*.9*(1.-smoothstep(24.,40.,ds));vec2 u=clamp(vec2(p3.x/2.2+.5,(p3.y+(h.y>1.25?.05:.25))/2.9+.5),.006,.994);float w=floor(i2*3.999);
      dentro=li2(textureLod(mC,vec3(vec2(mod(w,2.),1.-floor(w*.5))*.5+u*.5,14.),clamp(log2(ds*.32),0.,4.)).rgb);on=step(.46,fract(i2*17.3));dentro*=mix(.06,1.2+.9*fract(i2*5.7),on);if(on<.5)dentro=vec3(dot(dentro,vec3(.33)))*vec3(.7,.85,1.2);
    }
    dentro*=mix(vec3(1.),vec3(.96,1.,.94),step(5.5,es));
    float f=pow(1.-max(dot(N,v),0.),4.);em+=dentro*vi*(1.-f)*1.35;col=mix(col,vec3(.010,.012,.014),vi);ru=mix(ru,.05+.10*smoothstep(.4,.8,g2.z),vi);me*=1.-vi;nt*=1.-vi*.9;ao=mix(ao,1.,vi*.5);
  }
  if(rot>.5&&uvr.x>0.&&uvr.x<1.&&uvr.y>0.&&uvr.y<1.){float A=step(.5,fract(az*7.3)),i=floor(fract(az*31.)*3.999)+(1.-A)*4.;float l=texture(mC,vec3(uvr.x,(7.-i+uvr.y)/8.,15.)).r;l=smoothstep(.35,.65,l);col=mix(col,vec3(.62,.50,.30),l);me=mix(me,.55,l);ru=mix(ru,.36,l);float t3=fract(az*13.7);vec3 ne=es<.5?(t3<.34?vec3(.16,.85,1.):t3<.67?vec3(1.,.22,.62):vec3(1.,.74,.40)):vec3(1.,.78,.48);em+=ne*l*(es<.5?1.5:.22);col=mix(col,ne*.5,l*step(es,.5));}
  // ---------- lo propio de cada universo, con el mismo lenguaje ----------
  if(es>5.5&&!corte&&ty!=6){vec4 h=texture(uMat,vec3(q*.62,10.));float s=smoothstep(.50,.78,g.z*.55+g2.z*.35+(1.-ao)*(capa<4.5?.28:.75)+(pared?-.12+.42*smoothstep(1.1,.0,py)+.20*smoothstep(.5,.0,(.5-vL.y)*vS.y):N.y>.6?(ty==2?-.10:.05):-.4))*(1.-vi)*(rot>.5?.25:1.);
    col*=mix(vec3(1.),vec3(.88,.96,.78),1.-vi);col=mix(col,mix(vec3(.030,.052,.018),vec3(.105,.140,.045),h.z)*(.5+h.z*1.2),s*.94);nt=mix(nt,(h.xy*2.-1.)*1.0,s);ru=mix(ru,.93,s);me*=1.-s;ao*=mix(1.,.6+h.z*.7,s);}
  if(es<.5&&N.y>.6&&P.y<.3){float a=smoothstep(.55,.36,g.z*.75+(g2.z-.5)*.30+c.r*.18);col*=mix(1.,.45,a);ru=mix(ru,.07,a);nt*=1.-a*.88;ao=mix(ao,1.,a*.5);}    // charcos de la lluvia
  if(ty==6)em+=aLin(vC)*mix(5.,1.4,smoothstep(.5,2.,max(vS.x,max(vS.y,vS.z))));
  n=normalize(n+(T*nt.x+Q*nt.y)*1.15);
  vec3 L=iluminar(col,n,P,v,clamp(ru,.05,1.),me,ao,m)+em;
  L=tono(niebla(L,P,v,ds,m));L+=(azar(gl_FragCoord.xy+fract(uT))-.5)*.006;gl_FragColor=vec4(L,1.);}`;
U.mC={value:null};U.mD={value:null};
const matM=d=>new THREE.ShaderMaterial({uniforms:U,defines:{...DEFS,LUZ2:1,LOTE:1,QUIETO:1,...d},vertexShader:VCIUDAD,fragmentShader:FM});
const matMC=matM({}),matMR=matM({RED:1}),matMF=matM({RED:1,FACH:1});
nuevoLote('mc',geoCaja,matMC,{orden:3,cupo:900});nuevoLote('mr',geoPrisma,matMR,{indice:geoPrisma.bajo,orden:2,cupo:300});nuevoLote('mf',geoPrisma,matMF,{indice:geoPrisma.fino,orden:1,cupo:200});
// ---------- las piezas de la zona pasan a la muestra ----------
const zonaM=(a,i)=>a[i]>ZM.x0&&a[i]<ZM.x1&&a[i+2]>ZM.z0&&a[i+2]<ZM.z1,ESTM=new Set([3,6,7]),TIPM=new Set([0,1,2,3,4,5,6,10,11,12,13]);
const _pintarSector=pintarSector;pintarSector=function(s){
  _pintarSector(s);const f=s.f,M=s.m||(s.m={mc:new Ficha(),mr:new Ficha(),mf:new Ficha()});for(const k in M)M[k].n=0;if(!MUE.on)return;
  const saca=(k,d,ok)=>{const F=f[k],a=F.a;let w=0;for(let i=0;i<F.n;i++){const j=i*RG;if(zonaM(a,j)&&ok(a,j)){const D=M[d];if((D.n+1)*RG>D.a.length){const v=D.a;D.a=new Float32Array(v.length*2);D.a.set(v);}D.a.set(a.subarray(j,j+RG),D.n++*RG);}else{if(w!==i)a.copyWithin(w*RG,j,j+RG);w++;}}F.n=w;};
  const t=(a,j)=>TIPM.has(a[j+9]);saca('caja','mc',(a,j)=>t(a,j)&&a[j+3]<100);saca('deco','mc',t);saca('curvo','mr',t);saca('menudo','mr',t);const e=(a,j)=>ESTM.has(a[j+10]);saca('piso','mf',e);saca('baja','mf',e);
  // la losa de la calle mide 300 m: se parte en el trozo de la muestra y lo demás
  {const F=f.caja,a=F.a;for(let i=0;i<F.n;i++){const j=i*RG;if(a[j+3]<200||a[j+9]!==2)continue;const b=a.slice(j,j+RG),x0=b[0]-b[3]/2,x1=b[0]+b[3]/2,z0=b[2]-b[5]/2,z1=b[2]+b[5]/2,R=(x,X,z,Z)=>{const r=b.slice();r[0]=(x+X)/2;r[3]=X-x;r[2]=(z+Z)/2;r[5]=Z-z;return r;};
      const Z=ZM,res=[R(x0,x1,z0,Z.z0),R(x0,x1,Z.z1,z1),R(x0,Z.x0,Z.z0,Z.z1),R(Z.x1,x1,Z.z0,Z.z1)];a.set(res[0],j);for(const r of res.slice(1)){if((F.n+1)*RG>F.a.length){const v=F.a;F.a=new Float32Array(v.length*2);F.a.set(v);}F.a.set(r,F.n++*RG);}
      const D=M.mc;if((D.n+1)*RG>D.a.length){const v=D.a;D.a=new Float32Array(v.length*2);D.a.set(v);}D.a.set(R(Z.x0,Z.x1,Z.z0,Z.z1),D.n++*RG);break;}}
};
const _repartir=repartirSolidos;repartirSolidos=function(c){_repartir(c);for(const k of ['mc','mr','mf']){lotes[k].n=0;for(const s of sectores.values())if(s.m)echar(lotes[k],s.m[k].a,0,s.m[k].n);cerrarLote(lotes[k]);}};
LSOLIDO.splice(0,LSOLIDO.length,...LSOLIDO.filter(k=>!['mc','mr','mf'].includes(k)));
// ---------- sombras finas de la esquina: 2,5 cm por punto en lugar de 15 ----------
const sombraM=sombraRt?new THREE.WebGLRenderTarget(2048,2048,{depthTexture:new THREE.DepthTexture(2048,2048,THREE.UnsignedIntType)}):null,camSolM=new THREE.OrthographicCamera(-27,27,27,-27,1,320);
{const c=new V((ZM.x0+ZM.x1)/2,4,(ZM.z0+ZM.z1)/2);camSolM.position.copy(DSOL).multiplyScalar(150).add(c);camSolM.lookAt(c);camSolM.updateMatrixWorld();camSolM.layers.set(2);if(sombraM){U.mSm.value=sombraM.depthTexture;U.mSmM.value.multiplyMatrices(camSolM.projectionMatrix,camSolM.matrixWorldInverse);}}
const _lotesSombra=lotesSombra;lotesSombra=function(si){
  _lotesSombra(si);if(!si)return;for(const s of sectores.values())if(s.m){echar(lotes.s0,s.m.mc.a,0,s.m.mc.n);echar(lotes.s1,s.m.mr.a,0,s.m.mr.n);echar(lotes.s1,s.m.mf.a,0,s.m.mf.n);}cerrarLote(lotes.s0);cerrarLote(lotes.s1);for(const k of ['mc','mr','mf'])lotes[k].m.visible=false;
  if(sombraM){const o=scene.overrideMaterial;scene.overrideMaterial=matSombra;const t=renderer.getRenderTarget();fuera(()=>{renderer.setRenderTarget(sombraM);renderer.clear();renderer.render(scene,camSolM);});renderer.setRenderTarget(t);scene.overrideMaterial=o;}
};
// ---------- farolas y luz que sale de las vitrinas ----------
const FAROS=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(const s of [-1,1])FAROS.push([i*30+s*3.3,4.95,j*30+s*4.4,1,.68,.38,46,14]);
const VITR=[];for(const s of sectores.values())for(const o of s.cajas){const e=o.ventanas;if(!ESTM.has(e)||o.min.y>.6||o.max.y<4.4)continue;const x=(o.min.x+o.max.x)/2,z=(o.min.z+o.max.z)/2;for(const [nx,nz,l] of [[1,0,o.max.z-o.min.z],[-1,0,o.max.z-o.min.z],[0,1,o.max.x-o.min.x],[0,-1,o.max.x-o.min.x]])for(let a=-l/2+2.4;a<l/2-1.5;a+=4.4)VITR.push([x+nx*((o.max.x-o.min.x)/2+.5)+(nx?0:a),1.9,z+nz*((o.max.z-o.min.z)/2+.5)+(nz?0:a),1,.80,.56,5.5,7.5]);}
const FTODAS=[...FAROS,...VITR];let tFaro=0;
function pasoFaros(){
  if(tFaro-->0)return;tFaro=14;const c=cabeza(),e=U.uW.value[0].x,K=LUZM[e]||null;const d=FTODAS.map(f=>[Math.hypot(f[0]-c.x,f[2]-c.z)-(f[6]>9?5:0),f]).sort((a,b)=>a[0]-b[0]).slice(0,6);
  d.forEach(([l,f],i)=>{const k=Math.max(0,Math.min(1,(26-l)/6)),n=e===6?.62:1;U.mLp.value[i].set(f[0],f[1],f[2],f[7]);U.mLc.value[i].set(f[3],f[4],f[5]).multiplyScalar(f[6]*k*n);});
  const S=K||{sol:U.uSol.value[0].toArray(),cs:U.uCs.value[0].toArray(),ci:U.uCi.value[0].toArray()};U.mSol.value.set(...S.sol);U.mCs.value.set(...S.cs);U.mCi.value.set(...S.ci);
}
const _actualizar=actualizarSectores;actualizarSectores=function(){_actualizar();pasoFaros();};
// ---------- texturas: se abren una sola vez, al cargar ----------
const _render0=renderer.render;MUE.promesa=(async()=>{const t=conf.graf===0?512:1024,abre=async(L,n)=>{const v=document.createElement('canvas');v.width=v.height=t;const D=new Uint8Array(t*t*4*n);for(let i=0;i<L.length;i++){const b=atob(L[i]),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);const im=await createImageBitmap(new Blob([u],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:t,resizeHeight:t,resizeQuality:'medium',imageOrientation:'flipY'});
    // por la gráfica, para no perder color donde el alfa es cero
    const tx=new THREE.Texture(im);tx.flipY=false;tx.premultiplyAlpha=false;tx.minFilter=tx.magFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true;const rt=new THREE.WebGLRenderTarget(t,t),mt=new THREE.ShaderMaterial({uniforms:{t:{value:tx}},vertexShader:VPLANO,fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u);}',depthTest:false}),e=new THREE.Scene();e.add(new THREE.Mesh(geoPlano,mt));
    fuera(()=>{renderer.setRenderTarget(rt);_render0.call(renderer,e,camPlana);renderer.readRenderTargetPixels(rt,0,0,t,t,D.subarray(i*t*t*4,(i+1)*t*t*4));});tx.dispose();rt.dispose();mt.dispose();im.close();}
   const a=new THREE.DataArrayTexture(D,t,t,n);a.format=THREE.RGBAFormat;a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=conf.graf===2?8:4;a.needsUpdate=true;return a;};
  U.mC.value=await abre(MUE_T.c,16);U.mD.value=await abre(MUE_T.d,13);MUE_T.c=MUE_T.d=null;MUE.listo=true;})();
sectores.forEach(s=>{s.sucio=true;});sombraSucia=true;
