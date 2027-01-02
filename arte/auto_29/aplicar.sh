#!/bin/bash
# Vuelve a pintar la textura y la deja al final de fuente/datos/ciudad.js
cd "$(dirname "$0")" && python3 pintar_auto.py && python3 - <<'P'
import base64
b=lambda n:base64.b64encode(open(n,'rb').read()).decode();m='// Textura del auto.'
p='../../fuente/datos/ciudad.js';s=open(p,encoding='utf8',newline='').read();i=s.find(m);r=''
if i>=0:
    f=s.index(';\n',s.index('const AUTO_T=',i))+2;r=s[f:];s=s[:i]
open(p,'w',encoding='utf8',newline='').write(s.rstrip('\n')+'\n'+m+' Se crea con arte/auto_29/aplicar.sh\nconst AUTO_T={c:"%s",d:"%s"};\n'%(b('auto_c.webp'),b('auto_d.webp'))+r)
P
