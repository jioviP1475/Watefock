#!/usr/bin/env python3
"""Une los archivos de fuente/ en un solo juego.
  armar.py              crea prueba.html, para probar (no se sube)
  armar.py --publicar   crea index.html. Solo lo usa el chat principal"""
import os,sys,glob
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');F=os.path.join(B,'fuente')
r=lambda n:open(os.path.join(F,n),encoding='utf8',newline='').read()
cod=sorted(os.path.basename(p) for p in glob.glob(os.path.join(F,'codigo','*.js')))
s=r('pagina_inicio.html')+''.join(r('datos/%s.js'%n) for n in('texturas','p12','armas3','ciudad'))+''.join(r('codigo/'+n) for n in cod)+r('pagina_fin.html')
d='index.html' if '--publicar' in sys.argv else 'prueba.html'
open(os.path.join(B,d),'w',encoding='utf8',newline='').write(s);print(d,len(s.encode()),'bytes,',len(cod),'archivos de codigo')
