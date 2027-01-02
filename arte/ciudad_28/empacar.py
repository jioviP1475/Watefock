"""Convierte lo horneado en las dos tiras de texturas del juego. Uso: python3 empacar.py <carpeta con los .exr>
Capa de color: raíz del color y, en alfa, metal (0 a .5) o vidrio (1). Capa de datos: relieve x, relieve y, rugosidad y, en alfa, sombra de contacto"""
import sys,os,numpy as np,cv2,base64
from exr import lee
from PIL import Image,ImageDraw,ImageFont,ImageFilter
AQ=os.path.dirname(os.path.abspath(__file__));H=sys.argv[1];OUT=os.path.join(AQ,'horneado');T=1024;os.makedirs(OUT,exist_ok=True)
CAPAS=['ladrillo_piso','ladrillo_tienda','concreto_piso','concreto_tienda','piedra_piso','ladrillo_muro','concreto_muro','piedra_muro','acera','asfalto','pintura','hierro','madera','ladrillo_recto','cristal_piso','concreto_hondo','deco_piso','piedra_tienda']
def orillas(a,n):
    """La imagen trae un margen por lado: se funde con el lado contrario para que repita sin costura"""
    w,h,mx,mz=map(float,open(os.path.join(H,n+'.txt')).read().split());k=a.shape[1]/(w+2*mx);px,pz=int(round(mx*k)),int(round(mz*k));W,Q=a.shape[1]-2*px,a.shape[0]-2*pz
    if px:
        b=a[:,px:px+W].copy();f=(np.arange(px)/px*.5+.5)[None,:,None];f=f*f*(3-2*f);d=a[:,px+W:px+W+px];b[:,:px]=b[:,:px]*f+d*(1-f);g=1-(np.arange(px)/px*.5);g=(g*g*(3-2*g))[None,:,None];e=a[:,:px];b[:,W-px:]=b[:,W-px:]*g+e*(1-g);a=b
    if pz:
        b=a[pz:pz+Q].copy();f=(np.arange(pz)/pz*.5+.5)[:,None,None];f=f*f*(3-2*f);d=a[pz+Q:pz+Q+pz];b[:pz]=b[:pz]*f+d*(1-f);g=1-(np.arange(pz)/pz*.5);g=(g*g*(3-2*g))[:,None,None];e=a[:pz];b[Q-pz:]=b[Q-pz:]*g+e*(1-g);a=b
    return a
tot=0;med={}
for n in CAPAS:
    c,no,m,o=(lee(os.path.join(H,'%s_%s.exr'%(n,k)))[...,:3] for k in 'cnmo');o=cv2.bilateralFilter(cv2.GaussianBlur(o[...,:1].copy(),(3,3),0).astype(np.float32),7,.18,3)[...,None]
    c,no,m,o=(cv2.resize(orillas(np.atleast_3d(x),n),(T,T),interpolation=cv2.INTER_AREA) for x in (c,no,m,o));o=np.atleast_3d(o)
    nx,ny=(cv2.GaussianBlur(no[...,k].copy(),(0,0),.75) for k in (0,2));l=np.sqrt(np.clip(nx**2+ny**2,0,.98));vi=m[...,2]>.5
    al=np.where(vi,1.,np.clip(m[...,1],0,1)*.5);C=np.dstack([np.sqrt(np.clip(c,0,1)),al]);D=np.dstack([nx*.5+.5,ny*.5+.5,np.clip(m[...,0],.04,1),np.clip(o[...,0],0,1)**1.15])
    med[n]=[round(float(x),4) for x in c.reshape(-1,3).mean(0)]
    for k,a,q in (('c',C,82),('d',D,54 if n in ('asfalto','pintura','hierro','madera') else 64)):
        p=os.path.join(OUT,n+'_'+k+'.webp');Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA').save(p,quality=q,alpha_quality=70,method=6,exact=True);tot+=os.path.getsize(p)
# ramillete: el alfa es el recorte y el color se extiende por debajo para que no haya borde oscuro
c,no,m,o=(lee(os.path.join(H,'hojas_%s.exr'%k))[...,:3] for k in 'cnmo');al=(m[...,0]>.02).astype(np.float32);c=np.where(al[...,None]>.5,c,0);f=c.copy();w=al.copy()
for r in (3,9,31,127):
    b=cv2.GaussianBlur(f,(0,0),r);k=cv2.GaussianBlur(w,(0,0),r)[...,None];z=(w<.5)&(k[...,0]>.02);f[z]=(b/np.maximum(k,1e-4))[z];w[z]=1
f[w<.5]=c[al>.5].mean(0);nx=np.where(al>.5,no[...,0],0);ny=np.where(al>.5,no[...,2],0);r3=lambda x:cv2.resize(x.astype(np.float32),(T,T),interpolation=cv2.INTER_AREA)
C=np.dstack([np.sqrt(np.clip(r3(f),0,1)),r3(al)]);D=np.dstack([r3(nx)*.5+.5,r3(ny)*.5+.5,np.clip(r3(np.where(al>.5,m[...,0],.6)),.04,1),np.clip(r3(np.where(al>.5,o[...,0],1.)),0,1)])
for k,a_ in (('c',C),('d',D)):
    p=os.path.join(OUT,'hojas_'+k+'.webp');Image.fromarray((np.clip(a_,0,1)*255+.5).astype(np.uint8),'RGBA').save(p,quality=84,alpha_quality=80,method=6,exact=True);tot+=os.path.getsize(p)
# interiores: A y B arriba y abajo; las cuatro habitaciones en su propia capa
def png(n,w,h):return Image.open(os.path.join(H,n+'.png')).convert('RGB').resize((w,h),Image.LANCZOS)
a=Image.new('RGB',(T,T));a.paste(png('int_a',T,512),(0,0));a.paste(png('int_b',T,512),(0,512));b=Image.new('RGB',(T,T))
for i in range(4):b.paste(png('hab_%d'%i,512,512),((i%2)*512,(i//2)*512))
# rótulos: ocho nombres propios, dos por fila
F='/usr/share/fonts/truetype/';NOM=[('Librería Orbe','s'),('Papel y Tinta','i'),('El Faro','s'),('Café Lectura','i'),('Flores Iris','i'),('Vivero Lima','s'),('La Maceta','s'),('Jardín Norte','i')]
r=Image.new('RGB',(T,T),(0,0,0))
for i,(t,e) in enumerate(NOM):
    f=ImageFont.truetype(F+'liberation/LiberationSerif-'+('Bold' if e=='s' else 'BoldItalic')+'.ttf',200);g=Image.new('L',(2048,256),0);d=ImageDraw.Draw(g);s=t.upper() if e=='s' else t;an=14 if e=='s' else 4;W=sum(d.textlength(q,font=f)+an for q in s)-an;x=(2048-W)/2
    for q in s:d.text((x,132),q,font=f,fill=255,anchor='lm');x+=d.textlength(q,font=f)+an
    if e=='s':
        for k in (-1,1):d.ellipse([1024+k*(W/2+70)-9,123,1024+k*(W/2+70)+9,141],fill=255)
    g=g.resize((T,128),Image.LANCZOS);r.paste(Image.merge('RGB',(g,g,g)),(0,i*128))
for n,im in (('interiores',a),('habitaciones',b),('rotulos',r)):
    p=os.path.join(OUT,n+'_c.webp');im.convert('RGBA').save(p,quality=88 if n!='rotulos' else 70,method=6);tot+=os.path.getsize(p)
j='// Texturas de la ciudad, horneadas en Blender. Se crean con arte/ciudad_28/empacar.py\nconst CIU_T={c:['+','.join('"'+base64.b64encode(open(os.path.join(OUT,n+'_c.webp'),'rb').read()).decode()+'"' for n in CAPAS+['interiores','habitaciones','rotulos','hojas'])+'],d:['+','.join('"'+base64.b64encode(open(os.path.join(OUT,n+'_d.webp'),'rb').read()).decode()+'"' for n in CAPAS+['hojas'])+']};\n'
open(os.path.join(AQ,'ciudad_texturas.js'),'w').write(j);print('webp',tot//1000,'KB; js',len(j)//1000,'KB');print(med)
