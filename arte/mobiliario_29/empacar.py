"""Une texturas y geometría del mobiliario y las deja al final de fuente/datos/ciudad.js. Uso: python3 empacar.py <carpeta con mueble.npz y mueble.json>"""
import sys,os,json,base64,io,numpy as np,cv2
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__));H=sys.argv[1];d=np.load(H+'/mueble.npz');c,n,r,o=(d[k] for k in 'cnro');ok=c[...,3]>.5;print('cobertura %.2f'%ok.mean())
def llena(a):
    a=np.where(ok[...,None],a[...,:3],0).astype(np.float32);f=a.copy();w=ok.astype(np.float32);l=ok.copy()
    for s in (1,2,5,14,60):
        k=cv2.GaussianBlur(w,(0,0),s);b=cv2.GaussianBlur(a,(0,0),s)/np.maximum(k,1e-4)[...,None];z=~l&(k>.02);f[z]=b[z];l|=z
    return f
c,n,r,o=map(llena,(c,n,r,o));n=cv2.GaussianBlur(n,(0,0),.7);r=cv2.GaussianBlur(r,(0,0),.9);o=cv2.GaussianBlur(o,(0,0),.9);C=np.dstack([np.sqrt(np.clip(c,0,1)),np.clip(r[...,1],0,1)]);D=np.dstack([n[...,:2],np.clip(r[...,0],.05,1),np.clip(o[...,0],0,1)]);tx=[]
for k,a,q in (('c',C,86),('d',D,58)):
    f=io.BytesIO();im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA');im.save(f,'WEBP',quality=q,alpha_quality=90,method=6,exact=True);tx.append(f.getvalue());open(os.path.join(AQ,'mueble_%s.webp'%k),'wb').write(f.getvalue())
G=json.load(open(H+'/mueble.json'));b=b'';I={}
for k,g in G.items():
    m=len(g['p'])//3;I[k]=[len(b),m];b+=np.round(np.array(g['p'])/2*32767).astype('<i2').tobytes()+np.round(np.clip(g['u'],0,1)*np.array(65535)).astype('<u2').tobytes()+np.round(np.array(g['n'])*127).astype('i1').tobytes();b+=b'\0'*(-len(b)%2)
e=lambda x:base64.b64encode(x).decode();m='// Mobiliario de la calle.'
p=os.path.join(AQ,'../../fuente/datos/ciudad.js');s=open(p,encoding='utf8',newline='').read();i=s.find(m);s=s[:i] if i>=0 else s
open(p,'w',encoding='utf8',newline='').write(s.rstrip('\n')+'\n'+m+' Se crea con arte/mobiliario_29/empacar.py\nconst MUEB_T={c:"%s",d:"%s",g:"%s",i:%s};\n'%(e(tx[0]),e(tx[1]),e(b),json.dumps(I,separators=(',',':'))))
print([len(t)//1024 for t in tx],len(b)//1024,'KB');W=Image.new('RGB',(2048,1024));W.paste(Image.fromarray((np.clip(C[...,:3],0,1)*255).astype(np.uint8)),(0,0));W.paste(Image.fromarray((np.clip(D[...,[0,1,3]],0,1)*255).astype(np.uint8)),(1024,0));W.save('/tmp/mu.jpg')
