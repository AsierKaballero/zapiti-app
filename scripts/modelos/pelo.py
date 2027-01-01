"""Lo que comparten los peinados de las familias."""
import numpy as np
from sdf import *

def raya(c,P,d,y0,caida,centro=0.,z0=.12):   # despeja la cara desde el nacimiento del pelo
    return smax(d,-np.maximum(P[:,1]-(y0-caida*np.clip(np.abs(P[:,0]-centro)-.06,0,1)),z0-P[:,2]),.08)
def vetas(c,P,f=28,a=.2,canas=None):
    o=np.sin(np.arctan2(P[:,0],P[:,2])*f+P[:,1]*5); k=c.hair[None]*(1+a*o[:,None])
    if canas is not None: k=k+(hexc(canas)-k)*(np.clip(o*np.sin(P[:,1]*3+1.3)*1.1-.3,0,.45))[:,None]
    return np.clip(k,0,1)
def rizos(c,P,g=.20,f=8.5,a=.075):   # cabeza de rizos: bultos que se cruzan
    return c.sc(P,g)-a*np.abs(np.sin(P[:,0]*f+np.sin(P[:,1]*5))*np.sin(P[:,1]*f+1)*np.sin(P[:,2]*f+np.sin(P[:,0]*4)))**.5+.03
def sombrero(c,q,ala,alto,y=.64,curva=.10,copa=.10,hundido=.0,boca=.06):   # ala y copa huecas; `q`, ya inclinado
    r=np.hypot(q[:,0]/c.w,q[:,2]); a=np.arctan2(q[:,0],q[:,2]); R=c.sx[2]+copa
    al=smax(np.abs(q[:,1]-y-curva*np.abs(np.sin(a))*np.clip(r-R,0,1)*2)-.045,r-ala,.05); al=smax(al,R-.12-r,.03)
    s=np.clip((q[:,1]-y)/alto,0,1); co=smax(r-R+boca*s,np.abs(q[:,1]-y-alto/2)-alto/2,.10); co=smax(co,-smax(r-R+.10+boca*s,q[:,1]-y-alto+.10+(hundido+.10 if hundido else 0),.05),.03)
    if hundido: co=smax(co,-ell(q,(0,y+alto+.10,0),(.34,.10+hundido,.72)),.10)
    ci=smax(np.abs(r-R-.015+boca*s)-.025,np.abs(q[:,1]-y-.12)-.085,.02)
    return smin(al,co,.05),ci
def pecosa(tocado,n=8,semilla=3):   # suma las pecas al tocado: con el color de la malla de la cara saldrían borrosas
    def g(c):
        f,(lo,hi)=tocado(c); r=np.random.default_rng(semilla); pts=[]
        while len(pts)<2*n:
            x,y=(1 if len(pts)<n else -1)*r.uniform(.24,.66)*c.w,r.uniform(-.36,-.06)
            if all(np.hypot(x-a,y-b)>.085 for a,b,_ in pts): pts.append((x,y,c.zf(x,y)))
        return (lambda P:[*f(P),(np.minimum.reduce([sph(P,(x,y,z-.021),.034) for x,y,z in pts]),c.sk*V(.86,.64,.50),1000)]),(tuple(np.minimum(lo,(-.9,-.5,.1))),tuple(np.maximum(hi,(.9,.1,1.3))))
    return g
