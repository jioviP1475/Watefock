"""Cuatro tiendas, cuatro oficinas y dieciséis rótulos más. Crea fuente/datos/ciudad.js, que se suma a CIU_T. Uso: python3 empacar_tiendas.py"""
import sys,os,io,base64
from PIL import Image,ImageDraw,ImageFont
AQ=os.path.dirname(os.path.abspath(__file__));H=sys.argv[1] if len(sys.argv)>1 else os.path.join(AQ,'interiores');T=1024
C=[]
def b64(im,q):
    f=io.BytesIO();im.convert('RGBA').save(f,'WEBP',quality=q,method=6);return base64.b64encode(f.getvalue()).decode()
png=lambda n,w,h:Image.open(os.path.join(H,n+'.png')).convert('RGB').resize((w,h),Image.LANCZOS)
def dos(a,b):r=Image.new('RGB',(T,T));r.paste(png(a,T,512),(0,0));r.paste(png(b,T,512),(0,512));return r
of=Image.new('RGB',(T,T))
for i in range(4):of.paste(png('of_%d'%i,512,512),(i%2*512,i//2*512))
F='/usr/share/fonts/'
import subprocess
def letra(n):return subprocess.run(['fc-match','-f','%{file}|%{index}',n],capture_output=True,text=True).stdout.split('|')
NOM=[('Café Nébula','Caladea:bold:italic'),('LA TAZA AZUL','Archivo Black'),('Grano y Luna','Gelasio:bold:italic'),('PANADERÍA SOL','Anton'),
     ('GALAXIA ARCADE','Archivo Black'),('NEÓN 8 BITS','DejaVu Sans Mono:bold'),('SALÓN COMETA','Anton'),('Doble Salto','Comic Relief:bold'),
     ('Hilo y Seda','Cardo:italic'),('CASA VIOLETA','Gelasio'),('Moda Aurora','Caladea:italic'),('EL TELAR','Cardo:bold'),
     ('ONDA SONORA','Inter Display:black'),('RADIO ÓRBITA','Archivo Black'),('Vinilo Azul','Fira Sans:black:italic'),('CIRCUITO','Anonymous Pro:bold')]
def rotulos(L):
    r=Image.new('RGB',(T,T))
    for i,(t,f) in enumerate(L):
        p,ix=letra(f);ft=ImageFont.truetype(p,190,index=int(ix)&0xffff);g=Image.new('L',(2048,256));d=ImageDraw.Draw(g);an=14 if t.isupper() else 4;W=sum(d.textlength(q,font=ft)+an for q in t)-an
        if W>1900:ft=ft.font_variant(size=int(190*1900/W));W=sum(d.textlength(q,font=ft)+an for q in t)-an
        x=(2048-W)/2
        for q in t:d.text((x,132),q,font=ft,fill=255,anchor='lm');x+=d.textlength(q,font=ft)+an
        g=g.resize((T,128),Image.LANCZOS);r.paste(Image.merge('RGB',(g,g,g)),(0,i*128))
    return r
r1,r2=rotulos(NOM[:8]),rotulos(NOM[8:]);r1.save('/tmp/r1.png');r2.save('/tmp/r2.png')
C+=[b64(dos('int_c','int_d'),88),b64(dos('int_e','int_f'),88),b64(of,88),b64(r1,70),b64(r2,70)]
j='// Más tiendas, oficinas y rótulos, horneados en Blender. Se crean con arte/ciudad_28/interiores2.py y empacar_tiendas.py. Capas 22 a 26 de mC\nCIU_T.c.push('+','.join('"%s"'%x for x in C)+');\n'
open(os.path.join(AQ,'..','..','fuente','datos','ciudad.js'),'w').write(j);print(len(C),len(j)//1000,'KB')
