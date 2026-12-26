#!/usr/bin/env python3
"""Pasa un juego completo (index.html o prueba.html) a los archivos de fuente/.
Sirve para traer trabajo empezado sobre el archivo unico.   dividir.py juego.html
Solo escribe los archivos que cambian. Despues revisa con: git status, y areas.py tras el commit"""
import re,sys,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fuente')
C=[('MOTOR GRÁFICO', '01_motor_y_materiales'),
   ('Ciudad en cuadrícula', '02_ciudad'),
   ('Manos, traje y cuerpos', '03_cuerpos'),
   ('@let planeo=2.5', '04_movimiento'),
   ('P-12, E-6, S-30 y L-1', '05_modelos_armas'),
   ('Balas por cargador', '06_armas_y_objetos'),
   ('SONIDO · cada efecto', '07_sonido'),
   ('Elementos, zonas', '08_elementos_y_superficies'),
   ('Textos flotantes', '09_telaranas_y_baston'),
   ('Explosión y choque de hechizos', '10_impactos'),
   ('Paneles: pausa', '11_textos_de_ayuda'),
   ('@const E=800,panel=', '11b_paneles_y_sandbox'),
   ('===== Hechizos', '12_hechizos'),
   ('PARTIDAS · tres', '13_partidas_y_camara'),
   ('AUTOS · carrocería', '14_autos'),
   ('2. Tabla Estelar', '15_herramientas_y_red'),
   ('MULTIVERSO · una', '16_universos'),
   ('INGENIOS · lo que', '17_objetos_de_universo'),
   ('HABILIDADES · una', '18_habilidades'),
   ('LO QUE ENCUENTRAS', '19_municion'),
   ('Precalentado', '20_arranque')]
html=open(sys.argv[1],encoding='utf8',newline='').read()
i=html.index('const VERSION=');j=html.index('</script>',i);pre=html[:i];js=html[i:j]
k1=pre.index('// Texturas fotogr\u00e1ficas');k2=pre.index('\nconst P12=')+1;k3=pre.index('\nconst ARM3=')+1
R={'pagina_inicio.html':pre[:k1],'datos/texturas.js':pre[k1:k2],'datos/p12.js':pre[k2:k3],'datos/armas3.js':pre[k3:],'pagina_fin.html':html[j:]}
L=js.split('\n');ini=[]
for t,n in C:
    m=[a for a,l in enumerate(L) if (l.startswith(t[1:]) if t[0]=='@' else l.startswith('//') and t in l)]
    if len(m)<1:sys.exit('No encuentro el titulo que separa %s: %s'%(n,t))
    a=m[0]
    if a and re.match(r'^// ={10,}',L[a-1]):a-=1
    ini.append(a)
ini[0]=0
if ini!=sorted(ini):sys.exit('Los titulos de seccion estan en otro orden: no se puede dividir')
ini.append(len(L))
for q,(t,n) in enumerate(C):R['codigo/%s.js'%n]='\n'.join(L[ini[q]:ini[q+1]])+('\n' if q<len(C)-1 else '')
o=['pagina_inicio.html','datos/texturas.js','datos/p12.js','datos/armas3.js']+['codigo/%s.js'%n for _,n in C]+['pagina_fin.html']
assert ''.join(R[k] for k in o)==html,'la division no es exacta'
c=0
for k,t in R.items():
    p=os.path.join(F,k)
    if open(p,encoding='utf8',newline='').read()!=t:open(p,'w',encoding='utf8',newline='').write(t);print('cambia',k);c+=1
print(c,'archivos cambiados')
