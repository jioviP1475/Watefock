import OpenEXR,numpy as np
def lee(p):
    """Devuelve RGB, o XYZ si es un vector. Los canales se buscan por su última letra: Blender puede agregar alfa u otros"""
    f=OpenEXR.File(p);ch=f.channels();k=list(ch)[0];v=ch[k].pixels
    if v.ndim==2:
        u={c[-1].upper():c for c in ch};v=np.dstack([ch[u[c]].pixels for c in ('XYZ' if 'X' in u else 'RGB')])
    return v[...,:3].astype(np.float32)
