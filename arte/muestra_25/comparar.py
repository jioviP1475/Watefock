"""Hojas de antes y después. python3 comparar.py <carpeta de fotos> : usa va_* (24) y vb_* (muestra)"""
import sys,os
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1];A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fotos');os.makedirs(A,exist_ok=True);f=lambda t:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',t)
for w,n in ((0,'neon_cero'),(6,'bosque_encantado')):
    V=['calle','vitrina','arma'];S=Image.new('RGB',(2*1200+30,3*(800+10)+80),'#14171d');d=ImageDraw.Draw(S);d.text((20,16),'ANTES (24)',font=f(38),fill='#b4bcc8');d.text((1250,16),'DESPUÉS (muestra)',font=f(38),fill='#ffb547')
    for i,v in enumerate(V):
        for k,p in enumerate('ab'):S.paste(Image.open(os.path.join(D,'v%s_%s_%d.png'%(p,v,w))).convert('RGB'),(10+k*1210,80+i*810))
    S.save(os.path.join(A,'antes_y_despues_%s.jpg'%n),quality=88)
