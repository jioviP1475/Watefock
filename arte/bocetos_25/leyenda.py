"""Une los cuatro dibujos con su leyenda. python3 leyenda.py <carpeta de bo_*.png>"""
import sys,os
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1];A=os.path.dirname(os.path.abspath(__file__));f=lambda t,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),t)
T=[('riel','Riel de luz',['Nodo de metal con aro ámbar: ahí se toca','Núcleo claro, halo naranja y abrazaderas','Las flechas y el aro del techo dicen a dónde llegas']),('aros','Circuito de aros',['Las rayitas de arriba cuentan el orden: 1, 2, 3…','Línea fina y flechas hacia el siguiente','El último es ámbar: marca la meta']),('geiser','Géiser',['Columna casi transparente: no tapa la vista','Los arcos de las manos muestran hacia dónde giras','El recorrido ámbar termina en la azotea']),('liana','Lianas en cadena',['Punta con bulbo verde: brilla cuando la alcanzas','El aro marca la altura del agarre','Los puntos ámbar enseñan el salto a la próxima'])]
W=1100;H=697;P=190;S=Image.new('RGB',(W*2+60,(H+P)*2+60),'#14171d');d=ImageDraw.Draw(S)
for i,(n,t,L) in enumerate(T):
    x=20+(i%2)*(W+20);y=20+(i//2)*(H+P+20);im=Image.open(os.path.join(D,'bo_%s.png'%n)).convert('RGB').resize((W,H),3);S.paste(im,(x,y));im=Image.open(os.path.join(D,'bo_%s.png'%n)).convert('RGB');im.save(os.path.join(A,n+'.jpg'),quality=88)
    d.text((x+6,y+H+14),t,font=f(34,1),fill='#ffb547');[d.text((x+6,y+H+62+k*38),'· '+q,font=f(26),fill='#f2eee6') for k,q in enumerate(L)]
S.save(os.path.join(A,'bocetos.jpg'),quality=88)
