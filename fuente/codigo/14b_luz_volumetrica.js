// ===================================================================
//  LUZ VOLUMÉTRICA · haces de las farolas y reflectores de las azoteas
//  Todo es una sola malla: una llamada de dibujo. Solo de noche, en Neón Cero
// ===================================================================
const hacesLuz=(()=>{
  const g=new THREE.CylinderGeometry(1,1,1,26,1,true);g.translate(0,-.5,0); // y: 0 arriba (la lámpara), -1 abajo
  const F=[],poner=(x,y,z,tipo,fase,largo,a0,a1)=>F.push([x,y,z,tipo,fase,largo,a0,a1]);
  for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const s of [-1,1])poner(i*30+s*3.3,4.86,j*30+s*4.4,0,(i*7+j*13+s)*.37,4.8,.13,2.05);
  const n=F.length,N=n+5,geo=new THREE.InstancedBufferGeometry();geo.index=g.index;geo.setAttribute('position',g.attributes.position);
  const A=new Float32Array(N*4),B=new Float32Array(N*4);F.forEach((f,i)=>{A.set(f.slice(0,4),i*4);B.set(f.slice(4),i*4);});
  const at=new THREE.InstancedBufferAttribute(A,4),bt=new THREE.InstancedBufferAttribute(B,4);geo.setAttribute('aL',at);geo.setAttribute('aM',bt);geo.instanceCount=N;
  const m=new THREE.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,side:THREE.FrontSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 aL,aM;uniform float uT;varying vec3 vW,vN;varying vec4 vK;
    void main(){float h=-position.y,r=mix(aM.z,aM.w,h),t=aL.w;vec3 p=vec3(position.x*r,position.y*aM.y,position.z*r),n=normalize(vec3(position.x,(aM.w-aM.z)/aM.y,position.z));
      if(t>.5){p.xy=-p.xy;n.xy=-n.xy;float a=.34+.16*sin(uT*.11+aM.x),b=uT*(.05+.02*sin(aM.x*3.))+aM.x*2.1,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
        p=vec3(p.x*ca+p.y*sa,p.y*ca-p.x*sa,p.z);p=vec3(p.x*cb-p.z*sb,p.y,p.x*sb+p.z*cb);n=vec3(n.x*ca+n.y*sa,n.y*ca-n.x*sa,n.z);n=vec3(n.x*cb-n.z*sb,n.y,n.x*sb+n.z*cb);}
      vec3 w=p+aL.xyz;float d=distance(aL.xz,cameraPosition.xz);vW=w;vN=n;vK=vec4(h,t,aM.x,t>.5?1.:smoothstep(58.,38.,d));
      gl_Position=vK.w<=0.?vec4(0.,0.,-2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`precision highp float;uniform float uT;varying vec3 vW,vN;varying vec4 vK;
    void main(){vec3 v=cameraPosition-vW;float d=length(v),f=abs(dot(normalize(vN),v/d)),h=vK.x;vec3 c;float a;
      if(vK.y<.5){float po=.82+.18*sin(vW.x*2.3+uT*.35+sin(vW.y*3.1-uT*.5)*1.4)*sin(vW.z*2.1-uT*.27+vW.y*1.7);
        a=pow(f,1.6)*(1.-h)*(.80+1.15*exp(-h*5.))*po*smoothstep(.5,2.4,d)*vK.w*(.96+.04*sin(uT*9.+vK.z*40.)*step(.93,fract(vK.z*7.3)));c=mix(vec3(1.,.60,.26),vec3(1.,.80,.52),exp(-h*5.));}
      else{a=pow(f,2.2)*(1.-h)*(1.-h)*.52;c=mix(vec3(.42,.85,1.),vec3(.95,.50,.95),step(.5,fract(vK.z*.5+.1)));}
      gl_FragColor=vec4(c*a,a*.12);}`});
  const o=new THREE.Mesh(geo,m);o.frustumCulled=false;o.renderOrder=43;scene.add(o);
  // los reflectores van en las azoteas más altas, lejos unos de otros
  o.userData.azoteas=()=>{const L=cajas.filter(b=>!b.ido&&b.max.y>30&&b.max.x-b.min.x>5).sort((a,b)=>b.max.y-a.max.y),S=[];for(const b of L){const c=b.getCenter(new V());if(S.every(q=>Math.hypot(q.x-c.x,q.z-c.z)>55))S.push(c.setY(b.max.y));if(S.length>4)break;}
    for(let i=0;i<5;i++){const c=S[i],k=n+i;if(c){at.setXYZW(k,c.x,c.y+.3,c.z,1);bt.setXYZW(k,i*1.7+.3,150,.5,9);}else{at.setXYZW(k,0,-99,0,1);bt.setXYZW(k,0,.01,0,0);}}at.needsUpdate=bt.needsUpdate=true;return S.length;};
  return o;
})();
hacesLuz.userData.azoteas();
