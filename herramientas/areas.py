#!/usr/bin/env python3
"""Comprueba que una rama solo cambie archivos de su area.  areas.py [rama] [base]"""
import subprocess,sys
G='01_motor_y_materiales 02_ciudad 03_cuerpos 05_modelos_armas 14_autos 14b_luz_volumetrica 16_universos'
M='04_movimiento 06_armas_y_objetos 09_telaranas_y_baston 11b_paneles_y_sandbox 13_partidas_y_camara 15_herramientas_y_red 17_objetos_de_universo 19_municion'
P='07_sonido 08_elementos_y_superficies 10_impactos 11_textos_de_ayuda 11c_poderes_vivos 12_hechizos 18_habilidades'
D={}
for a,l in(('graficos',G),('mecanicas',M),('poderes',P)):
    for n in l.split():D['fuente/codigo/%s.js'%n]=a
for n in('texturas','p12','armas3','ciudad'):D['fuente/datos/%s.js'%n]='graficos'
g=lambda *a:subprocess.run(['git',*a],capture_output=True,text=True,check=True).stdout
rama=sys.argv[1] if len(sys.argv)>1 else g('rev-parse','--abbrev-ref','HEAD').strip();base=sys.argv[2] if len(sys.argv)>2 else 'origin/main'
mal=[]
for f in g('-c','core.quotepath=off','diff','--name-only',base+'...'+rama).splitlines():
    d=D.get(f,'graficos' if f.startswith('arte/') else 'principal');ok=d==rama;print('bien ' if ok else 'AJENO',f,'' if ok else '(dueno: %s)'%d)
    if not ok:mal.append(f)
print('RESULTADO:','%d archivos ajenos: necesitan permiso del chat principal'%len(mal) if mal else 'solo archivos de su area');sys.exit(bool(mal))
