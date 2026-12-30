"""Formato de las mallas de la app: longitud de la cabecera, cabecera JSON y los datos, todo alineado a 4 bytes."""
import json,os,numpy as np
SALIDA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/escena/modelos')
def guarda(nombre,meta,piezas):
    cab,dat,o={},[],0
    def mete(a):
        nonlocal o
        b=a.tobytes(); b+=b'\0'*(-len(b)%4); dat.append(b); i=o; o+=len(b); return i
    for k,m in piezas.items():
        v=m['v']; q=float(np.abs(v).max())*1.001; assert len(v)<65536
        C=np.round(np.clip(m['C'],0,1)*255).astype(np.uint8)
        if C.shape[1]==3: C=np.concatenate([C,m['l'][:,None]],1)      # vecinos: en vez de la sombra va la articulación
        N=np.concatenate([np.round(m['N']*127).astype(np.int8),np.zeros((len(v),1),np.int8)],1)
        P=np.concatenate([np.round(v/q*32767).astype(np.int16),np.zeros((len(v),1),np.int16)],1)
        cab[k]=dict(q=round(q,5),n=len(v),t=int(m['t'].size),p=mete(P),N=mete(N),c=mete(C),i=mete(m['t'].astype(np.uint16)))
    h=json.dumps(dict(meta=meta,piezas=cab),separators=(',',':'),default=float).encode(); h+=b' '*(-len(h)%4)
    os.makedirs(SALIDA,exist_ok=True); r=os.path.join(SALIDA,nombre+'.bin')
    with open(r,'wb') as f: f.write(np.uint32(len(h)).tobytes()+h+b''.join(dat))
    return os.path.getsize(r)
