"""Formato de las mallas de la app, comprimido con gzip: longitud de la cabecera, cabecera JSON y, por pieza, posiciones, normales, color e índices.
Todo va en diferencias con el vértice anterior y por planos de bytes, que es como mejor se comprime. Lo lee `src/escena/malla.ts`."""
import gzip,json,os,numpy as np
AQUI=os.path.dirname(os.path.abspath(__file__))
SALIDA=os.path.join(AQUI,'../../src/escena/modelos')
BARAJA=os.path.join(AQUI,'../../.modelos-baraja')   # solo para dibujar las cartas
def ordena(m):
    """Triángulos y vértices vecinos, seguidos."""
    v,t=m['v'],m['t'].astype(int); c=v[t].mean(1); h=float(np.ptp(v,axis=0).max())+1e-6
    t=t[np.lexsort((c[:,0],np.round(c[:,2]/h*16),np.round(c[:,1]/h*22)))].ravel(); u,p=np.unique(t,return_index=True); o=u[np.argsort(p)]; r=np.empty(len(v),int); r[o]=np.arange(len(o)); return o,r[t]
def guarda(nombre,meta,piezas,destino=None):
    cab,dat={},[]
    dif=lambda a:np.diff(a.astype(int),axis=0,prepend=0)
    for k,m in piezas.items():
        o,I=ordena(m); v=m['v'][o]; q=float(np.abs(v).max())*1.001; assert len(v)<65536
        C=np.round(np.clip(m['C'],0,1)*255).astype(np.uint8)
        C=(C//4)*4; X=m.get('x')      # vecinos: a qué dos huesos sigue cada vértice, cuánto al primero, y de qué es
        P=dif(np.round(v/q*4095)).astype('<i2'); N=dif(np.round(m['N'][o]*63)).astype(np.int8); C=dif(C[o]).astype(np.uint8)
        tope=np.maximum.accumulate(np.concatenate([[-1],I]))[:-1]+1; D=(tope-I).astype('<u2')
        cab[k]=dict(q=round(q,5),n=len(v),t=len(I)); X is None or cab[k].update(x=X.shape[1])
        dat+=[P.view(np.uint8).reshape(-1,3,2).transpose(1,2,0).tobytes(),N.T.tobytes(),C.T.tobytes(),D.view(np.uint8).reshape(-1,2).T.tobytes()]+([] if X is None else [dif(X[o]).astype(np.uint8).T.tobytes()])
    h=json.dumps(dict(meta=meta,piezas=cab),separators=(',',':'),default=float).encode()
    carpeta=BARAJA if destino=='baraja' else SALIDA; os.makedirs(carpeta,exist_ok=True); r=os.path.join(carpeta,nombre+'.bin')
    with open(r,'wb') as f: f.write(gzip.compress(np.uint32(len(h)).tobytes()+h+b''.join(dat),9,mtime=0))
    return os.path.getsize(r)
