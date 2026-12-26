"""WATEFOCK - P-12: une geo.glb + pistola_v2_*.png en pistola_v2.glb y P12_v2.js (la linea de datos del juego).
Uso: python3 empacar_p12_v2.py <carpeta con geo.glb y PNG> <index.html> <carpeta de salida>"""
import json, struct, sys, io, os, base64
import numpy as np
from PIL import Image
S, IDX, OUT = sys.argv[1:4]
d = open(os.path.join(S, 'geo.glb'), 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); B = d[28 + n:]
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}; DT = {5126: '<f4', 5123: '<u2', 5125: '<u4'}
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = NC[a['type']]
    return np.frombuffer(B, DT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
def webp(k, tam=0, **op):
    a = Image.open(os.path.join(S, 'pistola_v2_%s.png' % k)).convert('RGB'); a = a.resize((tam, tam), Image.BOX) if tam and a.width > tam else a; f = io.BytesIO(); a.save(f, 'WEBP', method=6, **op); print('%-7s %s %d KB' % (k, a.size, len(f.getvalue()) // 1024)); return f.getvalue()
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
L = open(IDX, encoding='utf8', newline='').read().split('\n'); fila = [i for i, l in enumerate(L) if l.startswith('const P12=')]; assert len(fila) == 1; vieja = L[fila[0]]; viejo = json.loads(vieja[10:].strip().rstrip(';'))
M = {}; q = lambda a, w: np.round(np.clip(np.hstack([a[:, :3], w]), -1, 1) * 127).astype('i1')
for nd in j['nodes']:
    if 'mesh' not in nd: continue
    p = j['meshes'][nd['mesh']]['primitives']; assert len(p) == 1; p = p[0]; A = p['attributes']; P, N, T, U = (acc(A[k]) for k in ('POSITION', 'NORMAL', 'TANGENT', 'TEXCOORD_0')); I = acc(p['indices']).ravel()
    M[nd['name']] = dict(p=b64(P.astype('<f4')), n=b64(q(N, np.zeros((len(N), 1)))), t=b64(q(T, T[:, 3:])), u=b64(np.round(np.clip(U, 0, 1) * 65535).astype('<u2')), i=b64(I.astype('<u2')))
    o = viejo['m'][nd['name']]; V = np.frombuffer(base64.b64decode(o['p']), '<f4').reshape(-1, 3); dif = max(np.abs(V.min(0) - P.min(0)).max(), np.abs(V.max(0) - P.max(0)).max()) * 1000
    print('%-12s tri %5d -> %5d   diferencia de caja %.2f mm' % (nd['name'], len(base64.b64decode(o['i'])) // 6, len(I) // 3, dif)); assert dif < 3
assert set(M) == set(viejo['m'])
tx = dict(tC=webp('color', 1024, quality=90), tO=webp('orm', 1024, quality=90), tN=webp('normal', 1024, quality=92))
nueva = 'const P12=' + json.dumps({'m': M, 't': {k: base64.b64encode(v).decode() for k, v in tx.items()}}, separators=(',', ':')) + ';'; print('linea P12: %d -> %d KB' % (len(vieja) // 1024, len(nueva) // 1024))
open(os.path.join(OUT, 'P12_v2.js'), 'w', newline='').write(nueva + '\n')
buf = bytearray(B[:j['buffers'][0]['byteLength']]); im = []
for k, op in (('color', dict(quality=93)), ('normal', dict(quality=96)), ('orm', dict(lossless=True)), ('emit', dict(lossless=True))):
    b = webp(k, **op)
    while len(buf) % 4: buf.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b)}); buf.extend(b); im.append({'name': 'pistola_v2_' + k, 'mimeType': 'image/webp', 'bufferView': len(j['bufferViews']) - 1})
while len(buf) % 4: buf.append(0)
j.update(images=im, samplers=[{'magFilter': 9729, 'minFilter': 9987}], textures=[{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(4)], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'],
  materials=[{'name': 'pistola', 'doubleSided': True, 'emissiveFactor': [1, 1, 1], 'emissiveTexture': {'index': 3}, 'normalTexture': {'index': 1}, 'occlusionTexture': {'index': 2}, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}}}], buffers=[{'byteLength': len(buf)}])
J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(os.path.join(OUT, 'pistola_v2.glb'), 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(buf)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
