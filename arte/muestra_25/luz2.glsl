#ifdef LUZ2
// Luz de la nueva dirección: una fuente principal con sombra fina, cielo y rebote, seis luces de calle de verdad y reflejo físico
uniform vec4 mLp[6];uniform vec3 mLc[6],mSol,mCs,mCi;uniform highp sampler2D mSm;uniform mat4 mSmM;
#ifdef SOMBRA
float tomaM(vec2 c,float z){vec2 f=fract(c);ivec2 i=ivec2(c);vec4 k=step(z,vec4(texelFetch(mSm,i,0).r,texelFetch(mSm,i+ivec2(1,0),0).r,texelFetch(mSm,i+ivec2(0,1),0).r,texelFetch(mSm,i+ivec2(1,1),0).r));return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
float sombraM(vec3 p,vec3 n){vec4 q=mSmM*vec4(p+n*.045,1.);vec3 s=q.xyz*.5+.5;if(s.x<.004||s.y<.004||s.x>.996||s.y>.996||s.z>1.)return sombra(p,n);vec2 c=s.xy*2048.-.5;float z=s.z-.0004;return (tomaM(c+vec2(-1.1,-.4),z)+tomaM(c+vec2(.4,-1.1),z)+tomaM(c+vec2(1.1,.4),z)+tomaM(c+vec2(-.4,1.1),z))*.25;}
#else
float sombraM(vec3 p,vec3 n){return 1.;}
#endif
vec3 iluminar(vec3 b,vec3 N,vec3 P,vec3 v,float ru,float me,float ao,int m){
  float nv=max(dot(N,v),.03),nl=max(dot(N,uD),0.),s=nl>0.?sombraM(P,N)*nl:0.,a=ru*ru+.004,a2=a*a;vec3 F0=mix(vec3(.04),b,me),d=b*(1.-me);
  vec3 H=normalize(uD+v);float nh=max(dot(N,H),0.),q=nh*nh*(a2-1.)+1.;vec3 F=F0+(1.-F0)*pow(1.-max(dot(v,H),0.),5.);
  vec3 c=(d+F*min(a2/(q*q)*.5/(mix(2.*nl*nv,nl+nv,a)+.02),12.))*mSol*s*(1.-uOsc*.85);
  vec3 amb=mix(mCi,mCs,N.y*.5+.5);c+=d*(amb*ao+.012)*(1.-uOsc*.5);
  vec4 r=ru*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);vec2 ab=vec2(-1.04,1.04)*(min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y)+r.zw;
  vec3 rf=reflect(-v,N);c+=max(entorno(rf,ru*6.,m)*uW2[m].x*.75,amb*.55)*(F0*ab.x+ab.y)*clamp(pow(nv+ao,exp2(-16.*ru-1.))-1.+ao,0.,1.)*mix(1.,.35+.65*smoothstep(-.5,.2,rf.y),ru); // nada queda negro: el metal refleja al menos el cielo
  for(int i=0;i<6;i++){vec3 l=mLp[i].xyz-P;float r2=dot(l,l),w=max(0.,1.-r2/(mLp[i].w*mLp[i].w));if(w<=0.)continue;l*=inversesqrt(r2+.0001);float n=dot(N,l);n=max(n*.92+.08,0.);if(n<=0.)continue;vec3 h=normalize(l+v);float g=max(dot(N,h),0.);g=g*g*(a2-1.)+1.;c+=(d*mix(1.,ao,.5)+F0*min(a2/(g*g)*.25/(nv*.5+.25),9.))*mLc[i]*n*w*w/(r2+.7);}
  for(int i=0;i<NL;i++){vec3 l=uLp[i].xyz-P;float r=dot(l,l),k=max(0.,1.-r/(uLp[i].w*uLp[i].w+.001));if(k<=0.)continue;l*=inversesqrt(r+.0001);k=k*k/(1.+r*.10);float n=max(dot(N,l)*.8+.2,0.),h=max(dot(N,normalize(l+v)),0.),e=pow(h,2./a2*.5+1.)*(.12/(a+.08));c+=(d*n+F0*e*n*4.)*uLc[i]*k;}
  return c;}
#else
