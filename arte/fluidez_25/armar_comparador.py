#!/usr/bin/env python3
"""Crea comparador.html: una sola página con siete versiones del juego y una medición automática de 40 s en el visor.
   Uso, desde la raíz del repositorio: python3 arte/fluidez_25/armar_comparador.py [salida]"""
import subprocess,sys,os,re,json,gzip,base64
A=os.path.dirname(os.path.abspath(__file__));B=os.path.join(A,'..','..')
V23='bb02afb';V24='bc020dd'
def de(c,n):return subprocess.run(['git','-C',B,'show',c+':fuente/'+n],capture_output=True,check=True).stdout.decode()
def lista(c):return sorted(x.split('/')[-1] for x in subprocess.run(['git','-C',B,'ls-tree','--name-only',c,'fuente/codigo/'],capture_output=True,check=True).stdout.decode().split() if x.endswith('.js'))
cod=lambda c:''.join(de(c,'codigo/'+n) for n in lista(c))
loc=lambda n:open(os.path.join(B,'fuente',n),encoding='utf8',newline='').read()
c24=cod(V24);c25=''.join(loc('codigo/'+n) for n in sorted(os.listdir(os.path.join(B,'fuente/codigo'))))
sin=c24.replace(de(V24,'codigo/01_motor_y_materiales.js'),de(V24+'~1','codigo/01_motor_y_materiales.js'));assert sin!=c24
med=open(os.path.join(A,'medir.js'),encoding='utf8').read()
z=lambda s:base64.b64encode(gzip.compress(s.encode(),9)).decode()
P={'ini23':de(V23,'pagina_inicio.html'),'ini24':de(V24,'pagina_inicio.html'),'fin':de(V24,'pagina_fin.html'),'tex':de(V24,'datos/texturas.js'),'d23':de(V23,'datos/p12.js')+de(V23,'datos/armas3.js'),'d24':de(V24,'datos/p12.js')+de(V24,'datos/armas3.js'),'c23':cod(V23),'c24':c24,'csin':sin,'c25':c25,'med':med}
assert de(V23,'datos/texturas.js')==P['tex']
# la esquina de muestra: mismo juego de fuente/, con sus texturas y su material
import tempfile;t=os.path.join(tempfile.mkdtemp(),'m.html');subprocess.run([sys.executable,os.path.join(A,'..','muestra_25','armar_muestra.py'),t],check=True,capture_output=True);m=open(t,encoding='utf8',newline='').read()
mt=open(os.path.join(A,'..','muestra_25','muestra_texturas.js'),encoding='utf8',newline='').read();i=m.index(mt)+len(mt);P['mtex']=mt;P['cmue']=m[i:len(m)-len(loc('pagina_fin.html'))]
VS=[('23',['ini23','tex','d23','c23'],'La versión publicada'),('24',['ini24','tex','d24','c24'],'La que probaste el 25'),('24 sin edificio',['ini24','tex','d24','csin'],'La 24 sin la muestra del edificio'),('24 armas de la 23',['ini24','tex','d23','c24'],'La 24 con las armas viejas'),('25',['ini24','tex','d24','c25'],'Sombreador dividido, sin el ajuste de nitidez'),('25 regulada',['ini24','tex','d24','c25'],'Igual, con la nitidez que se ajusta sola: así irá en el juego'),('25 con muestra',['ini24','tex','d24','mtex','cmue'],'La 25 con la esquina de la nueva dirección visual')]
h='''<!doctype html><html lang="es"><meta charset="utf8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Comparador de fluidez</title>
<style>body{margin:0;background:#14171d;color:#f2eee6;font:18px/1.45 system-ui,sans-serif;padding:28px;max-width:860px}h1{color:#ffb547;font-size:30px;margin:0 0 8px}button{display:block;width:100%;text-align:left;font:600 20px system-ui;color:#f2eee6;background:#20252e;border:2px solid #39414e;border-radius:12px;padding:16px 18px;margin:10px 0;cursor:pointer}button small{display:block;font:400 16px system-ui;color:#aeb6c2}button:hover{border-color:#f2eee6}table{border-collapse:collapse;margin-top:18px}td,th{border-bottom:1px solid #39414e;padding:8px 12px;text-align:left}</style>
<h1>Comparador de fluidez</h1><p>Elige una versión, entra en VR y quédate quieto 45 segundos. Te lleva sola a cuatro lugares y al final muestra una tabla. Sal, recarga la página y elige la siguiente.</p><div id="l"></div><table id="t"></table><button id="b">Borrar las medidas</button>
'''+''.join('<script type="text/plain" id="z_%s">%s</script>\n'%(k,z(v)) for k,v in P.items())+'''<script>
const VS=%s,abre=async k=>new Response(new Blob([Uint8Array.from(atob(document.getElementById('z_'+k).textContent),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
for(const [n,p,d] of VS){const b=document.createElement('button');b.innerHTML=n+'<small>'+d+'</small>';b.onclick=async()=>{b.textContent='Preparando '+n+'…';const T=await Promise.all([...p,'med','fin'].map(abre));document.open();document.write(T.join('').replace("window.VERSION_MEDIDA||'?'",JSON.stringify(n)));document.close();};l.append(b);}
const m=JSON.parse(localStorage.getItem('medidas25')||'{}');if(Object.keys(m).length)t.innerHTML='<tr><th>Versión<th>Calle<th>Ladrillo<th>Plaza<th>Azotea</tr>'+Object.entries(m).map(([k,r])=>'<tr><td>'+k+r.map(q=>'<td>'+q[0]+' ('+q[1]+')').join('')).join('');
document.getElementById('b').onclick=()=>{localStorage.removeItem('medidas25');location.reload();};
</script></html>'''.replace("%s",json.dumps(VS,ensure_ascii=False),1)
s=sys.argv[1] if len(sys.argv)>1 else os.path.join(B,'comparador.html');open(s,'w',encoding='utf8').write(h);print(s,len(h)//1000,'KB')
