"""Familia de la Fragua: Fulgencio, Damián y Rocío, con Zacarías, Saturnina y Nico. Anchos, morenos y de cejas pobladas."""
import numpy as np
from sdf import *
from pelo import raya, vetas
BRASA=('#6b4a1c','#c99440'); NEGRO=('#2a1a16','#74462a')   # los ojos de Zacarías y los de Saturnina

# ---- Fulgencio, forjador: pelo blanco a los lados, barba corta, casquete de cuero y mandil remachado
def fulgencio_pelo(c):
    def f(P):
        d=c.sc(P,.11)+c.locks(P,20,.030); d=smax(d,P[:,1]-.42-.10*P[:,2],.09); d=smax(d,P[:,2]-.24,.08); return smax(d,-(P[:,1]+.52),.10),vetas(c,P,28,.12)
    return f
def fulgencio_ropa(c):
    A,B,M=hexc('#8c3b2e'),hexc('#7a5230'),hexc('#c2c6c8')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.03),.05)
        ap=smax(np.abs(c.torso(P,.12)+c.fold(P)*.5)-.05,-P[:,2]+.05,.03); ap=smax(ap,smax(P[:,1]+2.02,Q[:,0]-.66+.3*np.clip(P[:,1]+2.5,0,1),.05),.04)
        ti=smax(smax(np.abs(c.torso(P,.13))-.038,np.abs(Q[:,0]-.46+.10*(P[:,1]+2.0))-.10,.02),smax(P[:,1]+1.50,-P[:,1]-2.14,.03),.03); ti=smax(ti,-P[:,2]-.05,.03)
        re=[(ell(Q,(x,y,c.zf(x,y,lambda p:c.torso(p,.12))+.05),(.052,.052,.04)),M) for x,y in ((.46,-2.16),(.60,-2.50),(.64,-2.86),(.16,-2.14))]
        bo=smax(np.abs(c.torso(P,.17))-.03,np.maximum(np.abs(P[:,0])-.28,np.abs(P[:,1]+2.74)-.17),.03); bo=smax(bo,-P[:,2],.03)
        return [(t,A,3600),(ap,B,1700),(ti,B*.8,700),(bo,B*.82,500),(*c.collar(P,A*.9),900),(*c.uni(re),500)]
    return f
def fulgencio_tocado(c):
    L=hexc('#5e3a22')
    def f(P):       # casquete de cuero con costuras
        q=rot(P,(0,.75,0),-.14,0); a=np.arctan2(q[:,0],q[:,2]); d=ell(q,(0,.46,-.04),(1.02*c.w,.82,1.04)); d=smax(d,-ell(q,(0,.34,-.02),(c.sx[0]*c.w+.02,.82,c.sx[2]+.02)),.03); d=smax(d,.66-q[:,1],.04)
        cos=(np.abs(((a/6.2832*6)%1)-.5)<.05)[:,None]; bo=smax(np.abs(np.hypot(q[:,0]/(c.sx[0]*c.w+.10),q[:,2]/(c.sx[2]+.10))-1)*.9-.05,np.abs(q[:,1]-.70)-.09,.04); return [(smin(d,ell(q,(0,1.28,-.04),(.07,.05,.07)),.03),np.where(cos,L*.55,L),2400),(bo,hexc('#a8763f'),1000)]
    return f,((-1.5,.2,-1.4),(1.5,1.6,1.4))

# ---- Damián, campanero: barba cerrada, gorro de lana y la maroma de la campana al hombro
def damian_pelo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.10)+c.locks(P,16,.034); d=raya(c,P,d,.46,0,0,.10); d=smax(d,-(P[:,1]+.56),.10); return smin(d,ell(Q,(c.sx[0]*c.w*.97,-.16,.26),(.10,.36,.14)),.07),vetas(c,P,26,.2)
    return f
def damian_ropa(c):
    A,S=hexc('#3d5470'),hexc('#d8bd86')
    def f(P):
        t=smax(c.torso(P,.06)+c.fold(P),-c.neck(P,.05),.05)+.010*np.sin(np.arctan2(P[:,0],P[:,2])*44); cu=smax(np.abs(c.neck(P,.11))-.08+.014*np.sin(np.arctan2(P[:,0],P[:,2])*28),np.abs(P[:,1]+1.50)-.17,.07)
        def vuelta(g,s,r=.115):   # maroma de tres cabos: la torsión gira alrededor del eje
            u=P[:,0]*.72+P[:,1]*.69+s; v=c.torso(P,g); return np.hypot(v,u)-r+.030*np.abs(np.sin(1.5*np.arctan2(v,u)+(P[:,0]*.69-P[:,1]*.72)*6.5))
        ma=np.minimum(vuelta(.13,1.34),vuelta(.14,1.57)+.02*np.sin(P[:,0]*3))
        co=smax(np.abs(c.torso(P,.20))-.04,np.maximum(np.abs(P[:,0]*.72+P[:,1]*.69+1.45)-.27,np.abs(P[:,0]*.69-P[:,1]*.72-1.55)-.10),.04); co=smax(co,-P[:,2],.03)
        return [(t,A,4200),(cu,A*.82,1000),(ma,S,4200),(co,S*.72,500)]
    return f
def damian_tocado(c):
    G=hexc('#b5552c')
    def f(P):       # gorro de lana con vuelta
        q=rot(P,(0,.75,0),-.10,0); a=np.arctan2(q[:,0],q[:,2]); d=ell(q,(0,.58,-.08),(1.05*c.w,.94,1.08))+.016*np.sin(a*34); d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]*c.w+.03,.84,c.sx[2]+.03)),.03); d=smax(d,.62-q[:,1],.05)
        vu=smax(np.abs(np.hypot(q[:,0]/(c.sx[0]*c.w+.13),q[:,2]/(c.sx[2]+.13))-1)*.95-.075+.014*np.sin(a*34),np.abs(q[:,1]-.66)-.17,.07); return [(d,G,3200),(vu,G*.78,2400)]
    return f,((-1.6,.2,-1.5),(1.6,1.8,1.5))

# ---- Rocío, bailadora: trenza larga sobre el hombro, cintas de colores y corpiño bordado
def rocio_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.095)+c.locks(P,28,.016),.70,.52,0.); d=smax(d,-(P[:,1]+.50+.4*np.clip(P[:,2],0,1)),.1)
        tr=[(.70,-.40,-.40),(.98,-.85,-.06),(.92,-1.35,.40),(.74,-1.85,.66),(.66,-2.40,.78)]; tz=tube(P,tr,.20)+.055*np.abs(np.sin(P[:,1]*9.5))-.03; mo=ell(P,(.30,-.30,-.74),(.56,.40,.34))+c.locks(P,18,.02)
        return smin(smin(d,mo,.2),tz,.12),vetas(c,P,30,.30)
    return f
def rocio_ropa(c):
    A,B,F=hexc('#f4ecdc'),hexc('#1f6f78'),[hexc(x) for x in ('#e0453a','#f0b93a','#f4ecdc')]
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.07)+c.fold(P)*1.3,-c.neck(P,.12),.05); vo=smax(np.abs(c.neck(P,.20)+.05*np.sin(np.arctan2(P[:,0],P[:,2])*12))-.045,np.abs(P[:,1]+1.60+.10*P[:,2])-.11,.05)
        co=smax(c.torso(P,.115)+c.fold(P)*.4,np.where(P[:,2]>0,.16+(P[:,1]+2.70)*.50-Q[:,0],-1),.04); co=smax(co,P[:,1]+1.74,.05); co=smax(co,Q[:,0]-.82*c.sh*c.w,.05)
        fl=[]
        for i,(x,y) in enumerate(((.58,-2.16),(.44,-2.52),(.62,-2.82),(.34,-2.84))):
            z=c.zf(x,y,lambda p:c.torso(p,.115)); r=np.hypot(Q[:,0]-x,P[:,1]-y); an=np.arctan2(P[:,1]-y,Q[:,0]-x); fl.append((smax(r-.085-.028*np.cos(an*5),np.abs(P[:,2]-z)-.045,.02),F[i%3],400))
        la=np.minimum.reduce([tube(Q,[(-.01,y,c.zt(y,.13)),(.20+.5*(y+2.7),y-.12,c.zt(y,.13)-.01)],.022) for y in (-2.44,-2.60)]); return [(t,A,3200),(vo,A*1.03,1500),(co,B,2600),*fl,(la,F[1],400)]
    return f
def rocio_tocado(c):
    R=[hexc(x) for x in ('#e0453a','#f0b93a','#2f8f9a')]
    def f(P):       # cinta trenzada, aros y lazo de la trenza
        Q=c.M(P); q=rot(P,(0,.3,0),.30,0); d=smax(np.abs(c.sc(P,.14))-.035,np.abs(q[:,2]-.12)-.11,.04); d=smax(d,-(P[:,1]+.16),.05); k=(np.floor((q[:,0]*2.2+q[:,2]*3))%3).astype(int); col=np.stack(R)[k]
        aro=tor(Q,(c.sx[0]*c.w+.13,-.58,.04),.20,.034,0); n=V(.68,-2.26,.78); la=smin(ell(P,n,(.14,.10,.12)),np.minimum.reduce([cap(P,n,n+V(x,y,.04),.05,.11) for x,y in ((.26,.10),(-.26,.10),(.14,-.34),(-.12,-.36))]),.04)
        return [(d,col,2000),(aro,hexc('#f0c040'),900),(la,R[0],1000)]
    return f,((-1.6,-2.9,-1.3),(1.6,1.6,1.3))

PERSONAJES={
 'fulgencio':dict(skin='#b57852',hair='#e6e2da',age=1,fem=0,wide=1.18,iris=BRASA,manga='#8c3b2e',pierna='#3c3a3e',ceja=.12,bigote=.12,barba=.20,forma=dict(nose=1.24,jaw=(.68,.60,.63),cheek=.29,ear=1.15,sh=1.12),pelo=fulgencio_pelo,ropa=fulgencio_ropa,tocado=fulgencio_tocado),
 'damian':dict(skin='#b0724f',hair='#2b1d18',age=0,fem=0,wide=1.14,iris=NEGRO,manga='#3d5470',pierna='#4b4038',ceja=.115,bigote=.10,barba=.05,forma=dict(nose=1.16,jaw=(.66,.60,.62),cheek=.30,sh=1.12),pelo=damian_pelo,ropa=damian_ropa,tocado=damian_tocado),
 'rocio':dict(skin='#c68a63',hair='#1f1516',age=0,fem=1,wide=1.06,iris=BRASA,manga='#f4ecdc',pierna='#a8322b',ceja=.062,forma=dict(cheek=.31,jaw=(.60,.60,.60),nose=1.0,sh=1.04),pelo=rocio_pelo,ropa=rocio_ropa,tocado=rocio_tocado),
}
