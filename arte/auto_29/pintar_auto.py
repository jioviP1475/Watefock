"""Textura del auto: dibuja en proyección (costado, techo, frente y cola) lo que la carrocería no modela: juntas, vidrios, faros, parrilla, manijas y desgaste.
El relieve sale de un mapa de alturas en metros. Las medidas son las mismas de 14_autos. Uso: python3 pintar_auto.py → auto_c.webp y auto_d.webp
Color: rgb + alfa (1 pintura, .5 vidrio, 0 plástico). Datos: pendiente en u y v, rugosidad, oclusión"""
import os,numpy as np,cv2
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__));W,H,S,K=2048,1024,3,400
VIS={'lado':lambda a,b:((a+2)*K+4,(1.52-b)*K+4),'techo':lambda a,b:((a+2)*K+4,b*K+618),'frente':lambda a,b:(1612+a*K,4+(1.10-b)*K),'cola':lambda a,b:(1612+a*K,392+(1.52-b)*K)}
REC={'lado':(0,0,1608,614),'techo':(0,614,1608,1024),'frente':(1608,0,1976,388),'cola':(1608,388,1976,944)}
h,w=H*S,W*S;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);rg=np.random.RandomState(7)
def ruido(esc,oct=4):
    r=np.zeros((h,w),np.float32);a=1.;t=0
    for o in range(oct):
        n=max(2,int(h/(esc*S)*2**o)+2);q=rg.rand(n,n*2).astype(np.float32);r+=a*cv2.resize(q,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return np.clip(r/t,0,1)
g1,g2,g3=ruido(300),ruido(60),ruido(10,2)
alto=np.zeros((h,w),np.float32);col=np.full((h,w,3),.5,np.float32);al=np.ones((h,w),np.float32);ru=np.full((h,w),.40,np.float32);ao=np.ones((h,w),np.float32)
def px(v,P):return np.array([[c*S for c in VIS[v](*p)] for p in P],np.float32)
def dentro(v):
    m=np.zeros((h,w),np.float32);a,b,c,d=REC[v];m[b*S:d*S,a*S:c*S]=1;return m
def suave(P,n=12):
    P=np.array(P,float);R=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for t in np.linspace(0,1,n,endpoint=False):R.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(R+[P[-1]])
def poli(v,P,red=0.):
    m=np.zeros((h,w),np.float32);cv2.fillPoly(m,[np.round(px(v,P)).astype(np.int32)],1.,lineType=cv2.LINE_AA)
    if red:
        s=red*K*S*.55;m=cv2.GaussianBlur(m,(0,0),s);m=np.clip((m-.5)*s*1.6+.5,0,1)
    return m*dentro(v)
def caja(v,x0,y0,x1,y1,red=0.):return poli(v,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],red)
def linea(v,P,an=.006,curva=False):
    m=np.zeros((h,w),np.float32);Q=suave(P) if curva else P;cv2.polylines(m,[np.round(px(v,Q)).astype(np.int32)],False,1.,max(1,int(round(an*K*S))),cv2.LINE_AA);return m*dentro(v)
def disco(v,c,r):
    m=np.zeros((h,w),np.float32);p=px(v,[c])[0];cv2.circle(m,(int(p[0]),int(p[1])),int(r*K*S),1.,-1,cv2.LINE_AA);return m*dentro(v)
def encoge(m,d):return cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(d*K*S)+1,)*2))
def sobre(m,c=None,a=None,r=None,o=None,z=None):
    global alto,col,al,ru,ao
    if c is not None:col[:]=col*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
    if a is not None:al[:]=al*(1-m)+a*m
    if r is not None:ru[:]=ru*(1-m)+r*m
    if o is not None:ao[:]=ao*(1-m*(1-o))
    if z is not None:alto[:]=alto*(1-m)+z*m
NEG,VID=(.045,.046,.050),(.014,.017,.021)
def junta(m,hondo=.0035):
    global alto;alto-=m*hondo;s=cv2.GaussianBlur(m,(0,0),2.2*S);ao[:]=ao*(1-.75*m)*(1-np.clip(s*.35,0,.3));col[:]=col*(1-.55*m[...,None])
def plastico(m,r=.82,c=NEG,z=None):sobre(m,c,0,r,None,z);col[:]=col*(1+m[...,None]*(g3[...,None]-.5)*.35)
def vidrio(m,z=-.004):sobre(m,VID,.5,.07,None,z)
# ---------- costado ----------
v='lado';X,Y=(xx/S-4)/K-2,1.52-(yy/S-4)/K;L=dentro(v)
for cx in (1.22,-1.22): # paso de rueda con moldura
    d=np.hypot(X-cx,Y-.33);m=np.clip((.462-d)*K*S+.5,0,1)*L*(Y<.86);e=np.clip((.468-d)*K*S*.5+.5,0,1)*L-m
    alto+=m*.004;plastico(m,.80);ao*=1-.5*np.clip(1-np.abs(d-.464)/.006,0,1)*L
zo=np.clip((.298-Y)*K*S+.5,0,1)*L;plastico(zo,.80);alto+=zo*.003;junta(linea(v,[(-2,.298),(2,.298)],.004),.002)
DLO=suave([(.800,.965),(.55,1.155),(.255,1.368),(-.05,1.408),(-.45,1.418),(-.90,1.398),(-1.24,1.318),(-1.47,1.130),(-1.535,1.030)],10).tolist()+[(-1.50,.985),(-1.0,.980),(0,.972),(.60,.962)]
D=poli(v,DLO,.03);plastico(D,.30,(.018,.019,.022),-.002);G=encoge(D,.014)
for P in ([(-.262,.9),(-.262,1.5),(-.365,1.5),(-.365,.9)],[(-1.060,.9),(-1.115,1.5),(-1.150,1.5),(-1.090,.9)],[(.52,.9),(.52,1.5),(.498,1.5),(.498,.9)]):G*=1-poli(v,P)
vidrio(G,-.005)
def asiento(cx):
    m=poli(v,suave([(cx-.17,.90),(cx-.24,1.10),(cx-.27,1.20),(cx-.16,1.215),(cx-.05,1.10),(cx+.02,.90)],8).tolist(),.03);c=poli(v,[(cx-.335,1.215),(cx-.20,1.215),(cx-.215,1.335),(cx-.325,1.335)],.035);return np.clip(m+c,0,1)
inte=np.clip((Y-.98)/.42,0,1)*G;col+=(inte*.030)[...,None]*np.array([.9,1.,1.15],np.float32)
for cx in (.02,-.86):m=asiento(cx)*G;col[:]=col*(1-m[...,None]*.72)
m=linea(v,[(.28,.97),(.36,1.07),(.33,1.13)],.03,True)*G;col[:]=col*(1-m[...,None]*.6)
junta(linea(v,[(.842,.945),(.800,.80),(.765,.62),(.742,.300)],.0065,True));junta(linea(v,[(-.313,.968),(-.313,.300)],.0065));junta(linea(v,[(-1.165,.972),(-1.085,.86),(-.935,.735),(-.800,.560),(-.765,.300)],.0065,True))
junta(linea(v,[(1.650,.520),(1.690,.600),(1.700,.655)],.006,True));junta(linea(v,[(-1.655,.500),(-1.720,.600),(-1.860,.655),(-2.0,.660)],.006,True));junta(linea(v,[(-1.700,.985),(-1.745,.900),(-1.760,.800),(-1.800,.645)],.006,True))
for cx,cy in ((-.170,.828),(-1.000,.840)): # manijas empotradas
    b=caja(v,cx-.105,cy-.022,cx+.105,cy+.022,.02);sobre(b,(.16,.16,.16),None,None,.45,-.010);t=caja(v,cx-.095,cy-.010,cx+.088,cy+.013,.010);sobre(t,(.5,.5,.5),1,.40,1.,.002);ao[:]=np.where(t>.5,1,ao)
b=caja(v,-1.520,.745,-1.385,.875,.03);junta(np.clip(b-encoge(b,.005),0,1),.003)
# faro y luz trasera que doblan la esquina
plastico(poli(v,[(1.700,.742),(2.0,.735),(2.0,.630),(1.735,.650)],.02),.22,(.020,.021,.024),-.003);plastico(poli(v,[(-1.720,.905),(-2.0,.915),(-2.0,.815),(-1.752,.828)],.02),.14,(.16,.012,.016),.002)
sobre(caja(v,1.625,.565,1.665,.580,.005),(.75,.34,.06),0,.25)
# ---------- techo, capó y parabrisas ----------
v='techo';Z=(yy/S-618)/K;L=dentro(v)
junta(linea(v,[(.985,.700),(1.25,.690),(1.55,.668),(1.76,.630)],.0065,True));junta(linea(v,[(1.76,.630),(1.845,.50),(1.880,.25),(1.890,0)],.0065,True))
for a,b in (((1.05,.30),(1.72,.235)),((1.05,.315),(1.72,.25))):alto+=cv2.GaussianBlur(linea(v,[a,b],.02),(0,0),9*S)*.006 # dos nervios del capó
plastico(poli(v,[(.930,0),(1.000,0),(.985,.715),(.915,.735)],.01),.75);
for k in range(18):sobre(caja(v,.945,.03+k*.037,.985,.05+k*.037,.004),(.010,.010,.012),0,.9,.4,-.006)
P=poli(v,[(.935,-.1),(.300,-.1),(.315,.545),(.890,.690),(.935,.690)],.03);plastico(P,.25,(.016,.017,.020),-.002);Gp=encoge(P,.022)*(1-poli(v,[(.36,-.1),(.30,-.1),(.30,.09),(.38,.07)],.01));vidrio(Gp,-.003)
col+=(Gp*np.clip((.95-X)/.6,0,1)*.018)[...,None]*np.array([.9,1.,1.15],np.float32)
for z in (.36,):
    for m in (caja(v,.30,z-.17,.56,z+.17,.06),):col[:]=col*(1-(m*Gp)[...,None]*.55)
m=linea(v,[(.90,.62),(.86,.10)],.014);plastico(m,.6,(.02,.02,.022),.006);m=linea(v,[(.905,.12),(.865,-.1)],.014);plastico(m,.6,(.02,.02,.022),.006)
P=poli(v,[(.175,-.1),(.190,.440),(-.960,.470),(-.985,-.1)],.05);plastico(P,.16,(.016,.018,.022),-.002);vidrio(encoge(P,.020)*(1-caja(v,-.36,-.1,-.33,1)),-.002)
junta(linea(v,[(.235,.560),(-.35,.585),(-1.08,.575)],.012,True),.006);junta(linea(v,[(-1.120,0),(-1.110,.35),(-1.085,.575)],.006,True))
# ---------- frente ----------
v='frente';Zf,Yf=(xx/S-1612)/K,1.10-(yy/S-4)/K;L=dentro(v)
plastico(poli(v,[(-.1,.742),(.86,.742),(.86,.632),(-.1,.632)],.02),.20,(.018,.019,.022),-.004)
for cz in (.455,.545,.635): # tres módulos de faro dentro de la banda
    b=caja(v,cz-.036,.648,cz+.036,.712,.016);sobre(b,(.10,.105,.115),0,.18,.8,-.014);sobre(disco(v,(cz,.680),.022),(.62,.66,.72),.5,.06,1.,-.006);sobre(disco(v,(cz,.680),.010),(.12,.13,.15),.5,.06,1.,-.003)
P=poli(v,[(-.1,.560),(.47,.560),(.56,.440),(.50,.330),(-.1,.330)],.03);plastico(P,.85,(.012,.012,.014),-.016);ao*=1-.35*P
for k in range(6):plastico(caja(v,-.1,.350+k*.036,.55,.363+k*.036)*encoge(P,.006),.45,(.035,.036,.040),-.002)
P=poli(v,[(.625,.575),(.745,.560),(.720,.400),(.660,.380)],.03);plastico(P,.85,(.012,.012,.014),-.014);plastico(caja(v,-.1,.1,.9,.315),.80);junta(linea(v,[(-.1,.315),(.9,.315)],.005))
junta(linea(v,[(0,.772),(.55,.768),(.80,.755)],.005,True));b=disco(v,(0,.800),.030);sobre(b,(.52,.54,.58),0,.28,None,.004)
# ---------- cola ----------
v='cola';Yc=1.52-(yy/S-392)/K
P=poli(v,[(-.1,1.385),(.545,1.372),(.640,1.060),(.600,1.035),(-.1,1.035)],.04);plastico(P,.25,(.016,.017,.020),-.002);Gq=encoge(P,.022);vidrio(Gq,-.004);col+=(Gq*np.clip((Yc-1.03)/.35,0,1)*.018)[...,None]
for k in range(9):col+=(linea(v,[(-.1,1.075+k*.031),(.6,1.075+k*.031)],.0022)*Gq*.05)[...,None]
plastico(linea(v,[(.03,1.045),(.36,1.075)],.015),.6,(.02,.02,.022),.006)
plastico(poli(v,[(-.1,.915),(.86,.915),(.86,.815),(-.1,.815)],.02),.12,(.16,.012,.016),.002);plastico(caja(v,-.1,.835,.9,.850)*.8,.2,(.05,.004,.006))
junta(linea(v,[(-.1,1.005),(.60,1.005),(.700,.95),(.735,.80),(.700,.655),(-.1,.655)],.0065))
b=caja(v,-.1,.675,.285,.790,.02);sobre(b,None,None,None,.6,-.014);p=caja(v,-.1,.682,.262,.782,.012);sobre(p,(.60,.61,.58),0,.45,1.,-.008)
im=np.zeros((120*S,400*S),np.uint8)
from PIL import ImageDraw,ImageFont
I=Image.fromarray(im);d=ImageDraw.Draw(I);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(.070*K*S));x0,y0=px(v,[(0,.732)])[0];T=Image.new('L',(w,h));d=ImageDraw.Draw(T)
for t,z in (('V',0),('O',.085),('H',.175)):d.text((x0+z*K*S,y0),t,font=f,fill=255,anchor='mm')
sobre(np.asarray(T,np.float32)/255*p,(.03,.04,.09),0,.45)
plastico(caja(v,-.1,.1,.9,.440),.80,None or NEG,.002);junta(linea(v,[(-.1,.440),(.9,.440)],.005));P=poli(v,[(-.1,.350),(.42,.350),(.46,.255),(-.1,.255)],.02);plastico(P,.85,(.012,.012,.014),-.016)
for z in (.14,.28,.42):plastico(caja(v,z-.008,.255,z+.008,.350),.6,(.035,.036,.04),-.001)
plastico(caja(v,.56,.470,.69,.495,.006),.15,(.30,.015,.02),.002)
# ---------- desgaste, polvo y salida ----------
pn=al>.75;ab=np.zeros((h,w),np.float32)
for n_,c in (('lado',Y),('frente',Yf),('cola',Yc)):ab+=dentro(n_)*np.clip((.62-c+(g2-.5)*.22)/.42,0,1)
ab=np.clip(ab,0,1);po=np.clip(ab*.75+np.clip(g1-.62,0,1)*.35,0,.8)
col[:]=np.where(pn[...,None],col*(1-.10*(g1[...,None]-.5))*(1-po[...,None]*.38),col*(1-po[...,None]*.1)+np.array([.10,.088,.072])*po[...,None]*.20)
ru=np.clip(ru+(g2-.5)*.10+po*.32*(al!=.5),.05,1);esc=(g3>.905)&(g2>.60)&pn;col[esc]*=.88
dx=cv2.Sobel(cv2.GaussianBlur(alto,(0,0),1.1*S),cv2.CV_32F,1,0,scale=1/8)*K*S;dy=cv2.Sobel(cv2.GaussianBlur(alto,(0,0),1.1*S),cv2.CV_32F,0,1,scale=1/8)*K*S
R=lambda a:cv2.resize(a.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)
# u crece con el píxel; v de la textura crece hacia arriba
C=np.dstack([np.sqrt(np.clip(R(col),0,1)),R(al)]);DD=np.dstack([np.clip(-R(dx)*.5+.5,0,1),np.clip(R(dy)*.5+.5,0,1),np.clip(R(ru),0,1),np.clip(R(ao),0,1)])
C[950:,1990:]=(*np.sqrt(np.array(NEG)),0);DD[950:,1990:]=(.5,.5,.85,.55)
t=0
for n,a,q in (('auto_c',C,86),('auto_d',DD,80)):
    p=os.path.join(AQ,n+'.webp');Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA').save(p,quality=q,alpha_quality=100,method=6,exact=True);t+=os.path.getsize(p)
print(t//1024,'KB');Image.fromarray((np.clip(C[...,:3],0,1)*255).astype(np.uint8)).save('/tmp/auto_c.png')
