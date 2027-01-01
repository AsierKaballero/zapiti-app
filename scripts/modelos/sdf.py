"""Campos de distancia: formas orgánicas que se funden entre sí y se convierten en malla."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

def V(*a): return np.array(a, np.float32)
def hexc(h): h=h.lstrip('#'); return (np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255)
def ell(P,c,r):
    q=(P-V(*c))/V(*r); k0=np.linalg.norm(q,axis=1); k1=np.linalg.norm(q/V(*r),axis=1)+1e-9
    return k0*(k0-1)/k1
def sph(P,c,r): return np.linalg.norm(P-V(*c),axis=1)-r
def cap(P,a,b,r,r2=None):
    a=V(*a); ba=V(*b)-a; pa=P-a; h=np.clip(pa@ba/(ba@ba+1e-12),0,1)
    return np.linalg.norm(pa-h[:,None]*ba,axis=1)-(r if r2 is None else r+(r2-r)*h)
def box(P,c,b,r):
    q=np.abs(P-V(*c))-V(*b)+r; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def tor(P,c,R,r,ax=1,sq=(1,1,1)):
    p=(P-V(*c))/V(*sq); o=[i for i in range(3) if i!=ax]
    return np.hypot(np.hypot(p[:,o[0]],p[:,o[1]])-R,p[:,ax])-r
def rot(P,c,ang,ax):
    c=V(*c); p=P-c; s,k=np.sin(ang),np.cos(ang); q=p.copy(); i,j=[(1,2),(2,0),(0,1)][ax]
    q[:,i]=k*p[:,i]+s*p[:,j]; q[:,j]=-s*p[:,i]+k*p[:,j]; return q+c
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def tube(P,pts,r,k=.0,taper=False):
    d=None; n=len(pts)-1
    for i in range(n):
        ra=r if not taper else r*(.45+.55*np.sin(np.pi*(i+.0+.15)/(n+.3))); rb=r if not taper else r*(.45+.55*np.sin(np.pi*(i+1+.15)/(n+.3)))
        e=cap(P,pts[i],pts[i+1],ra,rb); d=e if d is None else (smin(d,e,k) if k else np.minimum(d,e))
    return d
def noise(P,f,seed=0):
    r=np.random.default_rng(seed); o=np.zeros(len(P),np.float32)
    for _ in range(5):
        w=r.normal(size=3); w=w/np.linalg.norm(w)*f; o+=np.sin(P@w.astype(np.float32)+r.uniform(0,6.3))
    return o/5
def paint(items,k=.0,sharp=.02):
    """Une piezas (distancia, color): forma fundida y color de la más cercana."""
    d=items[0][0]
    for e,_ in items[1:]: d=smin(d,e,k) if k else np.minimum(d,e)
    D=np.stack([i[0] for i in items]); w=np.exp(-(D-D.min(0))/sharp); w/=w.sum(0)
    c=sum(w[i][:,None]*(items[i][1] if np.ndim(items[i][1])>1 else items[i][1][None]) for i in range(len(items)))
    return d,c

def grad(f,P,e=.006):
    g=np.zeros_like(P)
    for a in range(3):
        d=np.zeros(3,np.float32); d[a]=e; g[:,a]=f(P+d)[0]-f(P-d)[0]
    return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)

def mesh(f,lo,hi,step,tris,scene=None,ao=(.55,.5),agg=3):
    lo,hi=np.array(lo,np.float32),np.array(hi,np.float32); n=np.ceil((hi-lo)/step).astype(int)+1
    ax=[lo[i]+np.arange(n[i],dtype=np.float32)*step for i in range(3)]
    G=np.empty(n,np.float32)
    for i in range(n[0]):
        y,z=np.meshgrid(ax[1],ax[2],indexing='ij'); P=np.stack([np.full(y.size,ax[0][i],np.float32),y.ravel(),z.ravel()],1)
        G[i]=f(P)[0].reshape(y.shape)
    G=np.pad(G,1,constant_values=1.)
    if G.min()>=0: return None
    v,t,_,_=marching_cubes(G,0); v=(v-1)*step+lo; v=v.astype(np.float32); t=t[:,::-1].astype(np.int32)
    if len(t)>tris: v,t=fast_simplification.simplify(v,t,target_count=tris,agg=agg); v=v.astype(np.float32); t=t.astype(np.int32)
    # orientación hacia fuera
    N=grad(f,v); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*N[t[:,0]]).sum()<0: t=t[:,::-1].copy(); fn=-fn
    C=f(v)[1]
    C=np.broadcast_to(C,v.shape).astype(np.float32).copy()
    if scene is not None:   # oclusión ambiental cocida
        occ=np.zeros(len(v),np.float32); s=1.
        for h in (.05,.12,.24,.42): occ+=s*np.maximum(h-scene(v+N*h),0)/h; s*=.75
        C=np.concatenate([C,np.clip(1-ao[0]*occ/1.6,ao[1]*.5,1)[:,None]],1)
    else: C=np.concatenate([C,np.ones((len(v),1),np.float32)],1)
    return v,N,C,t
