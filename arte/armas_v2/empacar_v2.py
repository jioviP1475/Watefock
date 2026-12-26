"""WATEFOCK - une geo.glb + texturas armas_v2_*.png:
  armas_v2.glb        modelo completo con texturas PBR (Blender, Unity, visores)
  ARM3_v2.js          la linea de datos que usa el juego web
  index_prueba.html   copia del juego con SOLO esa linea cambiada
Uso: python3 empacar_v2.py <carpeta con geo.glb y PNG> <index.html original> <carpeta de salida>"""
import json, struct, sys, io, os, base64
import numpy as np
from PIL import Image
S, IDX, OUT = sys.argv[1:4]
d = open(os.path.join(S, 'geo.glb'), 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); B = d[28 + n:]
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}; DT = {5126: '<f4', 5123: '<u2', 5125: '<u4'}
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = NC[a['type']]
    return np.frombuffer(B, DT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
def webp(k, **op):
    a = Image.open(os.path.join(S, 'armas_v2_%s.png' % k)).convert('RGB'); f = io.BytesIO(); a.save(f, 'WEBP', method=6, **op); b = f.getvalue()
    e = np.abs(np.asarray(a).astype(int) - np.asarray(Image.open(io.BytesIO(b)).convert('RGB')))
    print('%-7s %s %5d KB  error medio %.2f' % (k, a.size, len(b) // 1024, e.mean())); return b

# ---- juego web: mismos nombres y mismo formato comprimido
juego = open(IDX, encoding='utf8', newline='').read(); L = juego.split('\n'); fila = [i for i, l in enumerate(L) if l.startswith('const ARM3=')]; assert len(fila) == 1; fila = fila[0]
viejo = json.loads(L[fila][len('const ARM3='):].strip().rstrip(';'))
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
M = {}; tot = [0, 0]
for nd in j['nodes']:
    if 'mesh' not in nd: continue
    p = j['meshes'][nd['mesh']]['primitives']; assert len(p) == 1; p = p[0]; A = p['attributes']
    P, N, T, U = (acc(A[k]) for k in ('POSITION', 'NORMAL', 'TANGENT', 'TEXCOORD_0')); I = acc(p['indices']).ravel(); e = float(np.abs(P).max()); assert len(P) < 65536
    q = lambda a, w=None: np.round(np.clip(np.hstack([a[:, :3], np.zeros((len(a), 1)) if w is None else w]), -1, 1) * 127).astype('i1')
    M[nd['name']] = dict(p=b64(np.round(P / e * 32767).astype('<i2')), e=round(e, 6), n=b64(q(N)), t=b64(q(T, T[:, 3:])), u=b64(np.round(np.clip(U, 0, 1) * 65535).astype('<u2')), i=b64(I.astype('<u2')))
    if e > round(e, 6): M[nd['name']]['e'] = round(e + 1e-6, 6)
    # la caja de cada pieza debe coincidir con la anterior: mismas manos, miras y colisiones
    o = viejo['m'][nd['name']]; V = np.frombuffer(base64.b64decode(o['p']), '<i2').reshape(-1, 3) / 32767 * o['e']; dif = max(np.abs(V.min(0) - P.min(0)).max(), np.abs(V.max(0) - P.max(0)).max()) * 1000
    ti = len(base64.b64decode(o['i'])) // 6; tot[nd['name'].endswith('_b')] += len(I) // 3
    print('%-8s tri %5d -> %5d   vert %5d -> %5d   diferencia de caja %.2f mm' % (nd['name'], ti, len(I) // 3, len(V), len(P), dif)); assert dif < 3
assert set(M) == set(viejo['m'])
print('--- texturas para el juego')
tx = dict(tC=webp('color', quality=88), tO=webp('orm', quality=92), tN=webp('normal', quality=88))
nueva = 'const ARM3=' + json.dumps({'m': M, 't': {k: base64.b64encode(v).decode() for k, v in tx.items()}}, separators=(',', ':')) + ';'
print('linea ARM3: %d KB -> %d KB' % (len(L[fila]) // 1024, len(nueva) // 1024))
open(os.path.join(OUT, 'ARM3_v2.js'), 'w', newline='').write(nueva + '\n')
cr = '\r' if L[fila].endswith('\r') else ''; L2 = list(L); L2[fila] = nueva + cr
open(os.path.join(OUT, 'index_prueba.html'), 'w', encoding='utf8', newline='').write('\n'.join(L2))
assert [i for i, (a, b) in enumerate(zip(L, L2)) if a != b] == [fila]; print('unica linea distinta:', fila + 1)

# ---- GLB completo
print('--- texturas para el GLB')
buf = bytearray(B[:j['buffers'][0]['byteLength']]); im = []
for k, op in (('color', dict(quality=93)), ('normal', dict(quality=96)), ('orm', dict(lossless=True)), ('emit', dict(lossless=True))):
    b = webp(k, **op)
    while len(buf) % 4: buf.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b)}); buf.extend(b); im.append({'name': 'armas_v2_' + k, 'mimeType': 'image/webp', 'bufferView': len(j['bufferViews']) - 1})
while len(buf) % 4: buf.append(0)
j['images'] = im; j['samplers'] = [{'magFilter': 9729, 'minFilter': 9987}]; j['textures'] = [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(4)]
j['extensionsUsed'] = j['extensionsRequired'] = ['EXT_texture_webp']
j['materials'] = [{'name': 'armas', 'doubleSided': True, 'emissiveFactor': [1, 1, 1], 'emissiveTexture': {'index': 3}, 'normalTexture': {'index': 1}, 'occlusionTexture': {'index': 2},
                   'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}}}]
j['buffers'] = [{'byteLength': len(buf)}]; J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); f = os.path.join(OUT, 'armas_v2.glb')
open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(buf)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
print('armas_v2.glb', os.path.getsize(f) // 1024, 'KB | triangulos de cerca', tot[0], '| de lejos', tot[1])
