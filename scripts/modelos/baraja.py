"""Los cuatro palos y el caballo de la baraja, modelados para fotografiarlos (scripts/baraja.mjs). No viajan en la app."""
import sys,numpy as np
from multiprocessing import Pool
from sdf import *
from empaqueta import guarda
G,G2,GL=hexc('#f3bf38'),hexc('#c98a1c'),hexc('#ffdc6e'); R,R2=hexc('#cf2f2c'),hexc('#8f1a1d'); AZ=hexc('#3f78b8'); VE=hexc('#4f9a3a')
def rad(P,c=(0,0)): return np.hypot(P[:,0]-c[0],P[:,2]-c[1])
def torno(P,pts):   # perfil de revolución: [(radio, altura)...]
    r=rad(P); q=np.stack([r,P[:,1]],1).astype(np.float32); d=np.full(len(P),9.,np.float32); s=np.ones(len(P),np.float32); n=len(pts); v=np.array(pts,np.float32)
    d=((q-v[0])**2).sum(1)
    for i in range(n):
        j=(i-1)%n; e=v[j]-v[i]; w=q-v[i]; b=w-e*np.clip((w@e)/(e@e+1e-9),0,1)[:,None]; d=np.minimum(d,(b**2).sum(1))
        c=np.stack([q[:,1]>=v[i,1],q[:,1]<v[j,1],e[0]*w[:,1]>e[1]*w[:,0]],1); s=np.where(c.all(1)|(~c).all(1),-s,s)
    return s*np.sqrt(d)
def oro(P):
    r=np.hypot(P[:,0],P[:,1]); a=np.arctan2(P[:,1],P[:,0]); z=P[:,2]
    d=smax(r-1.,np.abs(z)-.13,.05)-.0; d=smin(d,np.hypot(r-.95,np.abs(z)-.10)-.085,.03)           # disco y canto
    d=d+.012*np.sin(a*44)*np.clip((r-.96)*20,0,1)
    d=np.minimum(d,np.hypot(np.hypot(r-.76,0*r),np.abs(z)-.135)-.028)
    ab=((a/6.2832*22+.5)%1-.5)*6.2832/22; bol=np.sqrt((r*np.cos(ab)-.845)**2+(r*np.sin(ab))**2+(np.abs(z)-.13)**2)-.042
    p8=((a/6.2832*8+.5)%1-.5)*6.2832/8; x,y=r*np.cos(p8),r*np.sin(p8); pet=ell(np.stack([x-.43,y,np.abs(z)-.12],1),(0,0,0),(.235,.125,.085))   # sol de ocho pétalos
    p9=((a/6.2832*8)%1-.5)*6.2832/8; x2,y2=r*np.cos(p9),r*np.sin(p9); ray=ell(np.stack([x2-.55,y2,np.abs(z)-.125],1),(0,0,0),(.13,.045,.05))
    bot=ell(np.stack([P[:,0],P[:,1],np.abs(z)-.13],1),(0,0,0),(.17,.17,.10))
    hondo=np.where((r<.74)[:,None],G2,G); return paint([(d,hondo),(bol,GL),(pet,G),(ray,GL),(bot,GL)],0,.008)
def copa(P):
    a=np.arctan2(P[:,0],P[:,2]); r=rad(P)
    pie=torno(P,[(0,-1.5),(.72,-1.5),(.74,-1.40),(.60,-1.30),(.30,-1.16),(.15,-.95),(.13,-.75),(0,-.75)])-.03
    nudo=ell(P,(0,-.80,0),(.27,.16,.27))+.02*np.cos(a*8)
    vaso=torno(P,[(0,-.62),(.22,-.62),(.58,-.36),(.82,.10),(.90,.62),(.92,.98),(.80,.98),(.78,.60),(.68,.10),(.40,-.30),(0,-.42)])-.03
    banda=smax(np.abs(torno(P,[(0,-.62),(.22,-.62),(.58,-.36),(.82,.10),(.90,.62),(.92,.98),(0,.98)])-.05)-.045,np.abs(P[:,1]-.80)-.19,.03)
    hoj=ell(np.stack([((a/6.2832*8+.5)%1-.5)*6.2832/8*np.maximum(r,.3),P[:,1]+.28,r-.60-(P[:,1]+.28)*.45],1),(0,0,0),(.20,.36,.07))
    an=((a/6.2832*10+.5)%1-.5)*6.2832/10; ge=ell(np.stack([an*r,P[:,1]-.80,r-1.0],1),(0,0,0),(.10,.10,.07)); aro=np.hypot(r-.66,P[:,1]+1.38)-.07
    return paint([(pie,G),(nudo,AZ),(vaso,R),(banda,G),(hoj,G),(ge,AZ),(aro,GL)],0,.008)
def espada(P):   # punta hacia arriba
    y=P[:,1]; an=np.interp(y,[-.95,.2,1.35,1.95],[.20,.205,.165,.0]); Q=np.abs(P[:,0]); hoja=smax((Q*.42+np.abs(P[:,2])*1.0-an*.42)*.9,-(y+1.0),.02)
    ca=smax(np.abs(P[:,2])-.0-.0*y+0-.05,smax(Q-.030,np.abs(y+.05)-.85,.01),.01); hoja=smax(hoja,-smax(smax(.040-np.abs(P[:,2]),Q-.030,.01),np.abs(y-.05)-.80,.02),.02)
    M=np.stack([Q,y,P[:,2]],1); gu=tube(M,[(0,-1.02,0),(.30,-1.00,0),(.52,-.93,0),(.60,-.80,0),(.52,-.70,0),(.44,-.78,0)],.085,.05); gu=smin(gu,ell(P,(0,-1.02,0),(.24,.16,.16)),.05); go=sph(M,(.44,-.80,0),.10)
    pu=cap(P,(0,-1.12,0),(0,-1.62,0),.115,.10)+.018*np.sin(P[:,1]*46+np.arctan2(P[:,0],P[:,2])); po=ell(P,(0,-1.76,0),(.17,.17,.15)); ge=ell(P,(0,-1.02,.13),(.09,.09,.06))
    return paint([(hoja,np.where((P[:,0]>0)[:,None],hexc('#7fa9d6'),hexc('#c4dcf0'))),(gu,G),(go,GL),(pu,R),(po,G),(ge,R)],0,.008)
def basto(tono):
    a_,b_={'v':('#5fa339','#3c7a22'),'r':('#c4392f','#8a201c'),'o':('#dda02c','#a56c12')}[tono]; A,B=hexc(a_),hexc(b_)
    def f(P):        # porra con la cabeza arriba
        y=P[:,1]; ej=.06*np.sin(y*1.5+.5); q=P.copy(); q[:,0]-=ej; an=np.arctan2(q[:,0],q[:,2]); rr=np.interp(y,[-1.75,-1.2,-.2,.8,1.35,1.75],[.15,.17,.25,.37,.42,.34])
        d=smax(np.hypot(q[:,0],q[:,2])-rr,np.abs(y)-1.66,.22)*.93; ve=.016*np.sin(an*6+y*2.2+np.sin(y*3)*1.2); d=d+ve
        nu=[(.30,1.05,.20,.15),(-.34,.55,.16,.14),(.24,.02,.20,.12),(-.24,-.45,.14,.11),(.30,.62,-.05,.12),(-.36,1.30,.06,.12),(.18,-.85,.12,.09)]
        no=np.minimum.reduce([smin(sph(q,(x,yy,z),k),sph(q,(x*1.28,yy+.03,z*1.28),k*.62),.06) for x,yy,z,k in nu]); d=smin(d,no,.10)
        co=np.minimum.reduce([ell(q,(x*1.28+np.sign(x)*k*.45,yy+.03,z*1.28+k*.30),(k*.42,k*.42,k*.30)) for x,yy,z,k in nu])
        t=np.clip(.5+.5*np.sin(an*6+y*2.2+np.sin(y*3)*1.2),0,1)[:,None]; tapa=ell(q,(0,1.60,.0),(.25,.10,.25)); base=ell(q,(0,-1.66,0),(.12,.05,.12))
        return paint([(d,B+(A-B)*t),(co,hexc('#f0d59a')),(tapa,hexc('#f0d59a')),(base,hexc('#f0d59a'))],.0,.01)
    return f
def rama(P):    # ramo de olivo para el as de oros
    Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); arc=[(.05,-1.42,0),(.62,-1.32,0),(1.08,-.95,0),(1.32,-.40,0),(1.36,.20,0),(1.22,.72,0)]; ta=tube(Q,arc,.035,.03); H=[]; O=[]
    pts=np.array(arc,float)
    for i,u in enumerate(np.linspace(.4,4.95,12)):
        k=int(u); c=pts[k]+(pts[min(k+1,5)]-pts[k])*(u-k); t=pts[min(k+1,5)]-pts[k]; an=np.arctan2(t[1],t[0])+(.75 if i%2 else -.75); m=c+V(np.cos(an),np.sin(an),.12*(-1)**i)*.24
        q=rot(Q,tuple(m),an,2); H.append(ell(q,tuple(m),(.27,.095,.05)))
        if i%3==1: O.append(ell(Q,tuple(c+V(np.cos(an),np.sin(an),.3)*-.15),(.085,.11,.085)))
    la=smax(ell(P,(0,-1.42,.05),(.22,.13,.10)),-9+0*P[:,0],.01); return paint([(ta,hexc('#6b5a2c')),(np.minimum.reduce(H),VE),(np.minimum.reduce(O),hexc('#3a2f4a')),(la,R)],0,.01)
def caballo(P):  # de lado, mirando a la izquierda (-x), al trote
    q=P.copy(); Q=P.copy(); Q[:,2]=np.abs(Q[:,2]); C,C2,CR=hexc('#c07a45'),hexc('#8a4f28'),hexc('#4a2a1a')
    d=ell(P,(.0,.0,0),(1.50,.82,.74)); d=smin(d,ell(P,(-1.05,.10,0),(.78,.88,.68)),.4); d=smin(d,ell(P,(1.10,.12,0),(.82,.86,.72)),.4)
    d=smin(d,cap(P,(-1.25,.45,0),(-2.05,1.75,0),.62,.42),.35); cab=smin(cap(P,(-2.10,1.95,0),(-2.80,1.25,0),.46,.30),ell(P,(-2.88,1.12,0),(.33,.27,.27)),.2); d=smin(d,cab,.2)
    d=smin(d,cap(Q,(-1.98,2.20,.20),(-1.92,2.62,.27),.14,.05),.08)
    def pata(z,pts,r0,r1): return smin(cap(P,(*pts[0],z),(*pts[1],z),r0,r1*1.15),cap(P,(*pts[1],z),(*pts[2],z),r1*1.1,r1),.12)
    pt=[(.38,[(-1.25,-.35),(-1.75,-1.15),(-1.35,-1.75)],.36,.17),(-.38,[(-1.10,-.45),(-1.12,-1.45),(-1.05,-2.35)],.36,.17),(.38,[(1.20,-.35),(1.05,-1.35),(1.42,-2.30)],.44,.18),(-.38,[(1.30,-.35),(1.62,-1.30),(1.85,-2.15)],.44,.18)]
    for z,p_,r0,r1 in pt: d=smin(d,pata(z,p_,r0,r1),.15)
    cas=np.minimum.reduce([smax(cap(P,(*p_[2],z),(p_[2][0]-.10,p_[2][1]-.26,z),.20,.25),-(P[:,1]-(p_[2][1]-.34)),.03) for z,p_,_,_ in pt])
    cr=tube(P,[(-2.35,2.32,0),(-1.95,2.42,0),(-1.50,1.95,0),(-1.15,1.35,0),(-.85,.90,0)],.26,.1)+.05*np.sin(P[:,0]*13+P[:,1]*11); co=tube(P,[(1.75,.55,0),(2.25,.45,0),(2.45,-.25,0),(2.35,-1.15,0)],.25,.15,True)+.04*np.sin(P[:,0]*17+P[:,1]*4)
    hoc=ell(P,(-2.98,1.05,0),(.27,.22,.24)); oj=sph(Q,(-2.42,1.82,.33),.115); ojb=sph(Q,(-2.47,1.86,.40),.045); na=ell(Q,(-3.12,1.16,.15),(.05,.045,.04))
    ri=np.minimum(tor(rot(P,(-2.72,1.36,0),.80,2),(-2.72,1.36,0),.37,.045,1),tor(rot(P,(-2.25,1.80,0),.80,2),(-2.25,1.80,0),.50,.045,1)); ri=np.minimum(ri,tube(Q,[(-2.75,1.20,.32),(-1.7,.75,.62),(-.65,.95,.55)],.045))
    ma=smax(ell(P,(.0,.02,0),(1.56,.90,.80)),smax(np.abs(P[:,0]-.05)-.70,-(P[:,1]+.42),.04),.04)
    return paint([(smin(d,hoc,.06),np.where((hoc<d+.05)[:,None],C*.72,C)),(cas,hexc('#3a2418')),(cr,CR),(co,CR),(oj,hexc('#1c1210')),(ojb,hexc('#ffffff')),(na,CR),(ri,R2),(ma,None)][:8]+[(ma,MANTA[0]),(smax(np.abs(ma)-.03,np.abs(P[:,1]+.42)-.09,.02),G)],0,.012)
MANTA=[R]
import sierra
M={'oro':(oro,1.12,1.12,.3),'copa':(copa,1.15,1.65,1.15),'espada':(espada,.75,2.05,.3),'basto-v':(basto('v'),.65,1.9,.65),'basto-r':(basto('r'),.65,1.9,.65),'basto-o':(basto('o'),.65,1.9,.65),'rama':(rama,1.7,1.7,.3)}
for p_,c_ in (('oros','#a8232b'),('copas','#2f5f8f'),('espadas','#b52b30'),('bastos','#c9862a')): M['caballo-'+p_]=(caballo,3.4,2.9,1.1,c_)
# La baraja de la Sierra: los mismos palos, con más labor.
M.update({'oro-s':(sierra.oro,1.12,1.12,.3),'copa-s':(lambda P:sierra.copa(P,torno),1.15,1.65,1.15),'espada-s':(sierra.espada,.80,2.05,.45),'rama-s':(sierra.rama,1.9,1.9,.3)})
for t_ in 'vro': M[f'basto-{t_}-s']=(sierra.basto(t_),.95,2.15,.75)
for p_ in sierra.PALOS: M[f'caballo-{p_}-s']=(sierra.caballo(p_),3.4,3.0,1.15)
FINOS={k for k in M if k.endswith('-s')}
def haz(n):
    f,x,y,z,*c=M[n]
    if c: MANTA[0]=hexc(c[0])
    st=max(x,y)/((210 if y>2.5 else 130) if n in FINOS else 95 if not c else 80); m=mesh(f,(-x,-y,-z),(x,y,z),st,110000 if n in FINOS else 60000,lambda P:f(P)[0]); v,N,C,t=m
    return n,guarda('baraja-'+n,{},{'todo':dict(v=v,N=N,C=C,t=t)},'baraja'),len(v)
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(haz,sys.argv[1:] or list(M)): print(*r,flush=True)
