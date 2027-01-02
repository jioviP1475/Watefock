import OpenEXR,numpy as np
def lee(p):
    f=OpenEXR.File(p);ch=f.channels();k=list(ch)[0];v=ch[k].pixels
    if v.ndim==2:v=np.dstack([ch[c].pixels for c in sorted(ch,key=lambda c:'RGBAXYZV'.index(c[-1]) if c[-1] in 'RGBAXYZV' else 9)])
    return v[...,:3].astype(np.float32)
