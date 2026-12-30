"""Vecinos y animales del fondo. Cada uno es UNA malla; `l` dice a qué articulación pertenece cada vértice."""
from multiprocessing import Pool
from sdf import *
from empaqueta import guarda
A,B=V(1,0,1),V(0,1,1)          # colores que la app sustituye por la ropa de cada vecino
sk=hexc('#cf9068'); dk=hexc('#2a1b14'); gris=hexc('#b5b0a6'); moreno=hexc('#3b271c')
def M(P): Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); return Q
HIP,SH,NK,HD=2.55,4.12,4.45,5.12
def cabeza(tipo):
    c=(0,HD,0); fem=tipo in('pan','mono')
    def piel(P):
        Q=M(P); d=smin(ell(P,(0,HD+.08,0),(.60,.66,.60)),ell(P,(0,HD-.30,.10),(.43,.38,.42)),.25)
        d=smin(d,ell(P,(0,HD-.10,.66),(.13,.12,.14)),.10); d=smin(d,ell(Q,(.60,HD-.04,0),(.08,.16,.12)),.05)
        return smin(d,cap(P,(0,NK-.35,-.03),(0,HD-.3,-.03),.25),.12)
    ojos=lambda P:ell(M(P),(.21,HD+.07,.555),(.055,.085,.05))
    boca=lambda P:tube(P,[(-.13,HD-.37,.50),(0,HD-.41,.53),(.13,HD-.37,.50)],.025)
    cej=lambda P:cap(M(P),(.12,HD+.24,.57),(.32,HD+.22,.52),.035)
    L=[(piel,sk,900),(ojos,dk,120),(boca,hexc('#5a241c'),90)]
    casq=lambda P,g:ell(P,(0,HD+.10,-.03),(.60+g,.66+g,.60+g))
    if tipo=='boina':
        L+=[(lambda P:smax(smax(casq(P,.05),P[:,2]-.18,.05),-(P[:,1]-HD+.28),.05),gris,260),(cej,gris,100),
            (lambda P:tube(M(P),[(0,HD-.21,.68),(.14,HD-.24,.62),(.27,HD-.33,.50)],.075),gris,200),
            (lambda P:smax(smin(ell(rot(P,(0,HD+.5,0),.10,2),(.05,HD+.60,0),(.82,.24,.80)),cap(P,(0,HD+.8,0),(.02,HD+.92,0),.03),.04),-ell(P,(0,HD+.15,0),(.60,.56,.60)),.04),hexc('#252a33'),420)]
    elif tipo=='pelo':
        L+=[(lambda P:smax(casq(P,.09)+.02*np.sin(P[:,0]*18+P[:,2]*14),smax(P[:,2]-.20-.9*(P[:,1]-HD-.12),-(P[:,1]-HD+.30),.05),.05),moreno,520),(cej,moreno,100)]
    elif tipo=='pan':
        L+=[(lambda P:smax(smin(casq(P,.10),smin(cap(P,(-.42,HD-.35,.15),(0,HD-.72,.36),.12),cap(P,(.42,HD-.35,.15),(0,HD-.72,.36),.12),.1),.15),-ell(P,(0,HD-.06,.75),(.46,.55,.75)),.04),B,700),(cej,gris,90)]
    else:
        L+=[(lambda P:smin(smax(casq(P,.08)+.015*np.sin(P[:,0]*24),P[:,2]-.16-.8*(P[:,1]-HD-.10),.06),sph(P,(0,HD+.62,-.42),.27),.06),moreno,560),(cej,moreno,90)]
    return [(5,f,c,n) for f,c,n in L]
def persona(tipo):
    fem=tipo in('pan','mono'); out=cabeza(tipo); w=.50 if fem else .60
    def tronco(P,g=0): return smin(ell(P,(0,HIP+.95,0),(w+.06+g,1.0+g,.42+g)),cap(M(P),(.1,SH-.12,-.02),(w-.02,SH-.12,-.02),.24+g),.25)
    if fem:
        falda=lambda P:smin(smax(np.hypot(P[:,0]*.92,P[:,2]*1.12)-(.44+.22*np.clip(HIP+.5-P[:,1],0,3))+.022*np.sin(np.arctan2(P[:,0],P[:,2])*14),np.abs(P[:,1]-1.75)-1.05,.10),tronco(P)+9*(P[:,1]<HIP),.1)
        out+=[(0,falda,B if tipo=='mono' else hexc('#4a4038'),900),(0,lambda P:smax(tronco(P,.03),-(P[:,1]-HIP-.25),.06),A,650)]
        if tipo=='pan': out+=[(0,lambda P:smax(smax(np.abs(np.hypot(P[:,0]*.92,P[:,2]*1.12)-(.49+.22*np.clip(HIP+.5-P[:,1],0,3)))-.03,-P[:,2]+.12,.03),np.abs(P[:,1]-1.95)-.75,.05),hexc('#e9e2d0'),420)]
    else:
        out+=[(0,lambda P:smax(tronco(P,.02),-(P[:,1]-HIP+.10),.08),A if tipo=='boina' else hexc('#efe9da'),700)]
        if tipo=='boina': out+=[(0,lambda P:smax(smax(tronco(P,.05),.10+(P[:,1]-SH-.05)*-.0-P[:,2],.02),np.abs(P[:,0])-.04-.17*np.clip(P[:,1]-HIP-.7,0,2),.02),hexc('#efe9da'),260)]
        else: out+=[(0,lambda P:smax(smax(smax(np.abs(tronco(P,.07))-.03,-P[:,2]+.05,.03),np.abs(P[:,0])-.42,.04),np.abs(P[:,1]-HIP-.25)-1.0,.05),B,420)]
    for s,(l1,l2) in ((1,(1,3)),(-1,(2,4))):
        y0=.95 if fem else HIP-.05
        out+=[(l1,lambda P,s=s:cap(P,(s*.24,y0,0),(s*.25,.35,0),.17 if fem else .25,.12 if fem else .19),hexc('#d8cbb8') if fem else (hexc('#4b4038') if tipo=='boina' else hexc('#3f4a58')),300),
              (l1,lambda P,s=s:smax(ell(P,(s*.26,.13,.13),(.20,.19,.36)),-P[:,1],.03),hexc('#33241a'),200),
              (l2,lambda P,s=s:smin(cap(P,(s*w,SH-.12,0),(s*(w+.20),3.25,.02),.20,.165),cap(P,(s*(w+.20),3.25,.02),(s*(w+.17),2.55,.20),.165,.135),.05),A if tipo!='pelo' else hexc('#efe9da'),360),
              (l2,lambda P,s=s:ell(P,(s*(w+.16),2.36,.26),(.12,.18,.14)),sk,140)]
    piv=[[0,HIP,0],[.24,HIP,0],[-.24,HIP,0],[w,SH-.10,0],[-w,SH-.10,0],[0,NK,0]]
    return out,piv,((-1.35,-.05,-1.1),(1.35,6.3,1.1))
def cuadrupedo(k):
    ov=k=='oveja'; lana=hexc('#ece3cf'); c=dk if ov else hexc('#8a5a36'); Y=1.0
    n=lambda P:.05*(np.sin(P[:,0]*11+1)*np.sin(P[:,1]*11)*np.sin(P[:,2]*10)) if ov else 0
    L=[(0,lambda P:ell(P,(0,1.22,0),(.52 if ov else .38,.52 if ov else .40,.88))+n(P),lana if ov else c,900),
       (5,lambda P:smin(smin(cap(P,(0,1.45,.75),(0,1.85,1.05),.20,.17),ell(P,(0,1.86,1.22),(.20,.21,.36)),.1),ell(M(P),(.27,1.95,1.02),(.17,.06,.09)),.05),c if ov else c*1.1,420),
       (5,lambda P:ell(M(P),(.15,1.95,1.36),(.035,.05,.05)),hexc('#f3ead0') if ov else dk,90),(0,lambda P:cap(P,(0,1.45,-.8),(0,1.15,-1.05),.10,.08),lana if ov else c,120)]
    if ov: L+=[(5,lambda P:ell(P,(0,2.03,.95),(.24,.16,.22))+n(P),lana,200)]
    else: L+=[(5,lambda P:tube(M(P),[(.09,2.02,1.05),(.16,2.35,.90),(.24,2.55,.62)],.055),hexc('#d9c9a6'),200),(5,lambda P:cap(P,(0,1.70,1.38),(0,1.42,1.34),.07,.03),hexc('#e6dac2'),90)]
    for i,(x,z) in enumerate(((.24,.52),(-.24,.52),(.24,-.52),(-.24,-.52))): L+=[(i+1,lambda P,x=x,z=z:cap(P,(x,1.0,z),(x,.06,z),.12,.085),c,150)]
    return L,[[0,1.2,0],[.24,1,.52],[-.24,1,.52],[.24,1,-.52],[-.24,1,-.52],[0,1.45,.75]],((-.8,-.1,-1.4),(.8,2.8,1.9))
def cerdo():
    c=hexc('#4a3b38'); c2=c*1.25
    L=[(0,lambda P:smin(ell(P,(0,1.02,-.05),(.50,.50,.98)),ell(P,(0,1.10,.62),(.42,.44,.46)),.2),c,900),
       (5,lambda P:smin(ell(P,(0,1.05,1.05),(.33,.34,.38)),cap(P,(0,.92,1.25),(0,.80,1.62),.20,.145),.12),c,480),(5,lambda P:smax(cap(P,(0,.80,1.60),(0,.79,1.70),.155),-ell(rot(M(P),(0,0,0),0,0),(.055,.80,1.86),(.035,.045,.05)),.01),hexc('#8a6660'),160),
       (5,lambda P:ell(rot(M(P),(.24,1.30,1.02),-.5,0),(.27,1.24,1.18),(.15,.06,.25)),c2,180),(5,lambda P:ell(M(P),(.19,1.10,1.36),(.03,.045,.04)),hexc('#120c0a'),80),
       (0,lambda P:tube(P,[(0,1.20,-1.0),(.09,1.28,-1.12),(.02,1.38,-1.14),(-.07,1.30,-1.17)],.035),c2,120)]
    for i,(x,z) in enumerate(((.25,.52),(-.25,.52),(.25,-.55),(-.25,-.55))): L.append((i+1,lambda P,x=x,z=z:cap(P,(x,.80,z),(x,.06,z),.15,.085),c,150))
    return L,[[0,1.0,0],[.25,.8,.52],[-.25,.8,.52],[.25,.8,-.55],[-.25,.8,-.55],[0,1.1,.75]],((-.9,-.1,-1.5),(.9,2.0,2.1))
def ciguena():
    b=hexc('#f7f3ea'); n=hexc('#2b2624'); r=hexc('#d0482a')
    L=[(0,lambda P:ell(rot(P,(0,1.75,0),.35,0),(0,1.75,-.05),(.36,.38,.72)),b,520),(0,lambda P:ell(rot(M(P),(.30,1.72,-.35),.45,0),(.29,1.70,-.42),(.12,.24,.66)),n,300),
       (5,lambda P:smin(tube(P,[(0,1.95,.45),(0,2.35,.62),(0,2.75,.52),(0,3.05,.58)],.115,.05),ell(P,(0,3.10,.64),(.17,.17,.22)),.08),b,420),
       (5,lambda P:cap(P,(0,3.12,.82),(0,3.06,1.62),.060,.018),r,140),(1,lambda P:cap(P,(0,3.05,.80),(0,2.98,1.56),.050,.016),r*.9,140),(5,lambda P:ell(M(P),(.135,3.15,.72),(.03,.04,.045)),n,60)]
    L+=[(0,lambda P:tube(M(P),[(.13,1.45,0),(.15,.75,-.10),(.15,.04,.02)],.040),r,160),(0,lambda P:cap(M(P),(.15,.04,-.06),(.17,.04,.22),.035),r,90)]
    return L,[[0,1.7,0],[0,3.08,.80],[0,0,0],[0,0,0],[0,0,0],[0,1.95,.40]],((-.6,-.1,-1.3),(.6,3.5,1.8))
def gato():
    c=hexc('#c77f3c')
    L=[(0,lambda P:smin(ell(P,(0,.42,-.12),(.30,.42,.36)),ell(P,(0,.75,.08),(.20,.34,.20)),.15),c,500),(0,lambda P:ell(P,(0,.68,.22),(.12,.24,.10)),hexc('#f3e6cf'),160),
       (5,lambda P:smin(ell(P,(0,1.22,.14),(.27,.23,.24)),cap(M(P),(.16,1.38,.12),(.20,1.56,.10),.08,.02),.04),c,360),(5,lambda P:ell(M(P),(.11,1.25,.35),(.035,.05,.03)),dk,80),(5,lambda P:ell(P,(0,1.15,.36),(.08,.06,.05)),hexc('#f3e6cf'),80),
       (1,lambda P:tube(P,[(0,.12,-.40),(.25,.10,-.68),(.55,.16,-.66),(.70,.34,-.52)],.075),c,240)]
    L+=[(0,lambda P:cap(M(P),(.13,.55,.22),(.13,.06,.30),.085,.08),c,240)]
    return L,[[0,.4,0],[0,.12,-.4],[0,0,0],[0,0,0],[0,0,0],[0,1.0,.1]],((-.8,-.1,-1.0),(1.0,1.8,.7))
def hacer(k):
    L,piv,(lo,hi)=persona(k) if k in('boina','pelo','pan','mono') else gato() if k=='gato' else cerdo() if k=='cerdo' else ciguena() if k=='ciguena' else cuadrupedo(k)
    vs,ns,cs,ls,ts,o=[],[],[],[],[],0
    for li,f,c,n in L:
        X=np.stack(np.meshgrid(*[np.linspace(lo[i],hi[i],46,dtype=np.float32) for i in range(3)],indexing='ij'),-1).reshape(-1,3); d=f(X); sel=X[d<max(.10,d.min()+.05)]; l,h=sel.min(0)-.12,sel.max(0)+.12
        m=mesh(lambda P:(f(P),np.repeat(c[None],len(P),0)),l,h,max(.014,float((h-l).max())/62),n)
        if m is None: print('vacío',k,li); continue
        v,N,C,t=m; vs.append(v); ns.append(N); cs.append(C[:,:3]); ls.append(np.full(len(v),li,np.uint8)); ts.append(t+o); o+=len(v)
    return k,piv,dict(v=np.concatenate(vs),N=np.concatenate(ns),C=np.concatenate(cs),l=np.concatenate(ls),t=np.concatenate(ts))
if __name__=='__main__':
    with Pool(4) as p: r=p.map(hacer,['boina','pelo','pan','mono','oveja','cabra','cerdo','gato','ciguena'],1)
    print(guarda('vecinos',{k:piv for k,piv,_ in r},{k:m for k,_,m in r}),{k:len(m['v']) for k,_,m in r})
