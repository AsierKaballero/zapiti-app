"""Familia de la Quesería: Justa y sus nietos, con Remedios, Fermín y Ovidio. Comparten la piel clara y los mofletes
colorados; las gafas las llevan Justa, Remedios y Marina."""
import numpy as np
from sdf import *
from pelo import raya, vetas
MIEL=('#4b3a24','#9a7a3c'); PARDO=('#3b2a1c','#7d5530')   # los ojos de Remedios y los de Ovidio

# ---- Justa, hornera: moño blanco, pañuelo anudado arriba, toquilla de punto y mandil de flores
def justa_pelo(c):
    def f(P):
        d=c.sc(P,.085)+c.locks(P,24,.018); d=raya(c,P,d,.62,.30); d=smax(d,-(P[:,1]+.40+.5*np.clip(P[:,2],0,1)),.1)
        on=tube(c.M(P),[(.16,.86,.72),(.50,.76,.68),(.80*c.w,.40,.44),(.90*c.w,.02,.22)],.13)+c.locks(P,24,.014)
        mo=sph(P,(0,.58,-1.02),.40)+.045*np.sin(np.arctan2(P[:,0],P[:,1]-.58)*2+np.hypot(P[:,0],P[:,1]-.58)*17); return smin(smin(d,on,.10),mo,.10),vetas(c,P,30,.10)
    return f
def justa_ropa(c):
    A,B,T=hexc('#55749a'),hexc('#f3e6cf'),hexc('#c9893a')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.04),.05)
        ap=smax(np.abs(c.torso(P,.11)+c.fold(P)*.6)-.035,-P[:,2]+.05,.03); ap=smax(ap,smax(P[:,1]+2.10,Q[:,0]-.60,.05),.04)
        u=c.torso(P,.17)+.016*np.sin(P[:,0]*26)*np.sin(P[:,1]*26); tq=smax(np.abs(u)-.05,np.where(P[:,2]>0,.16+(P[:,1]+2.70)*.42-Q[:,0],-1),.05); tq=smax(smax(tq,-(P[:,1]+2.62),.06),P[:,1]+1.58,.05)
        return [(t,A,2800),(ap,B,1500),(tq,T,3200),(*c.collar(P,hexc('#f7f1e4'),h=.22),700)]
    return f
def justa_tocado(c):
    K=hexc('#f4efe3')
    def f(P):       # pañuelo blanco anudado arriba, a la manera de las horneras
        q=rot(P,(0,.3,0),-.30,0); d=smax(np.abs(c.sc(P,.15)+.010*np.sin(q[:,0]*13))-.042,np.abs(q[:,2]-.02)-.25+.10*np.clip(-q[:,1],0,1),.05); d=smax(d,-(P[:,1]+.20),.05)
        n=V(.04,1.30,.34); nu=ell(P,n,(.15,.12,.12)); a=cap(P,n,n+V(.34,.22,.02),.06,.13); b=cap(P,n,n+V(-.32,.24,.02),.06,.13); return [(smin(d,smin(nu,smin(a,b,.03),.05),.06),K,2600)]
    return f,((-1.6,-.5,-1.3),(1.6,1.9,1.3))

# ---- Marina, pastelera: media melena con las puntas hacia fuera, chaquetilla cruzada y una fresa en el pelo
def marina_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.11)+c.locks(P,20,.020),.66,.50,.24)
        la=tube(Q,[(.86*c.w,.44,.24),(1.00*c.w,-.06,.16),(.99*c.w,-.50,.14),(1.20*c.w,-.80,.22)],.22)+c.locks(P,20,.024); nu=ell(P,(0,-.22,-.42),(.98*c.w,.78,.48))+c.locks(P,18,.026)
        return smin(smin(d,la,.18),nu,.22),vetas(c,P,30,.20)
    return f
def marina_ropa(c):
    A,R=hexc('#f6f1e6'),hexc('#d9667a')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.06)+c.fold(P),-c.neck(P,.06),.05); cr=smax(np.abs(P[:,0]-.34-.06*(P[:,1]+2.2))-.022,smax(t-.022,-P[:,2],.02),.015)
        pa=smax(np.abs(c.neck(P,.13)+.03*np.sin(np.arctan2(P[:,0],P[:,2])*8))-.065,np.abs(P[:,1]+1.52+.12*P[:,2])-.15,.06); la=np.minimum(cap(P,(0,-1.74,.56),(.24,-1.84,.60),.05,.12),cap(P,(0,-1.74,.56),(-.24,-1.84,.60),.05,.12)); pa=smin(pa,smin(ell(P,(0,-1.72,.57),(.10,.09,.09)),la,.03),.05)
        bo=[(ell(P,(x,y,zc),(.055,.055,.035)),R) for x in (-.20,.20) for y in (-2.12,-2.42,-2.72) for zc in (c.zf(x,y,lambda p:c.torso(p,.06)),)]
        return [(t,A,3600),(cr,A*.72,500),(pa,R,1500),(*c.uni(bo),500)]
    return f
def marina_tocado(c):
    def f(P):       # horquilla con una fresa
        ctr=V(-.74*c.w,.62,.60); q=P-ctr; d=ell(rot(P,tuple(ctr),.35,2),tuple(ctr),(.15,.19,.12)); pin=(np.sin(q[:,0]*46+1)*np.sin(q[:,1]*40)>.72)[:,None]
        ho=np.minimum.reduce([cap(P,ctr+V(0,.15,.02),ctr+V(.16*np.cos(a),.20+.09*np.sin(a),.05),.045,.02) for a in (-.4,.7,1.6,2.5,3.5)]); return [(d,np.where(pin,hexc('#f7dfa0'),hexc('#d8302f')),900),(ho,hexc('#4c8a3a'),500)]
    return f,((-1.4,.1,.1),(0,1.2,1.2))

# ---- Mateo, repartidor: casco de bici, chaqueta de dos colores y la correa del zurrón
def mateo_pelo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.09)+c.locks(P,18,.030); d=raya(c,P,d,.50,.08,0,.18); d=smax(d,-(P[:,1]+.44),.10); d=smin(d,ell(Q,(c.sx[0]*c.w*.97,-.12,.30),(.08,.30,.12)),.07)
        fl=np.minimum.reduce([tube(P,[(x,.70,.90),(x-.12,.56,1.00),(x-.10,.44,.99)],.12,.04,True) for x in (-.30,-.06,.18,.40)]); return smin(d,fl,.07),vetas(c,P,28,.2)
    return f
def mateo_ropa(c):
    A,B,N=hexc('#2f7f86'),hexc('#f0b93a'),hexc('#3a2c26')
    def f(P):
        t=smax(c.torso(P,.07)+c.fold(P)*1.2,-c.neck(P,.06),.05); ba=smax(t-.018,np.abs(P[:,1]+2.24)-.075,.015); co2=smax(t-.012,-(P[:,1]+2.24),.015)
        cu=smax(np.abs(c.neck(P,.13))-.07+.008*np.sin(np.arctan2(P[:,0],P[:,2])*26),np.abs(P[:,1]+1.50+.06*P[:,2])-.17,.06); cr=smax(np.abs(P[:,0])-.030,smax(t-.025,smax(-P[:,2],P[:,1]+1.45,.02),.02),.015)
        u=P[:,0]*.78-P[:,1]*.62; co=smax(np.abs(c.torso(P,.14))-.04,np.abs(u-1.38)-.085,.03); heb=smax(np.abs(c.torso(P,.18))-.03,np.maximum(np.abs(u-1.38)-.13,np.abs(P[:,0]*.62+P[:,1]*.78+1.72)-.10),.03); heb=smax(heb,-P[:,2],.03)
        return [(t,A,2600),(co2,B,2800),(ba,hexc('#f6f0e2'),1800),(cu,A*.85,900),(cr,hexc('#f6f0e2'),500),(co,N,1400),(heb,hexc('#c9a24a'),300)]
    return f
def mateo_tocado(c):
    R,G=hexc('#d8452f'),hexc('#f4efe2')
    def f(P):       # casco con ranuras y su correa
        q=rot(P,(0,.75,0),-.12,0); d=ell(q,(0,.62,-.06),(1.10*c.w,.84,1.20)); d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]*c.w+.05,.84,c.sx[2]+.06)),.03); d=smax(d,.60-q[:,1]-.10*np.clip(-q[:,2],0,1),.05)
        ra=np.minimum.reduce([ell(q,(x,1.22-.34*abs(x),.18),(.075,.60,.62)) for x in (-.62,-.21,.21,.62)]); fo=smax(d+.07,-9+0*P[:,0],.01); d=smax(d,-ra,.05)
        Q=c.M(P); co=tube(Q,[(c.sx[0]*c.w+.07,.50,.16),(c.sx[0]*c.w+.05,-.30,.24),(.52*c.w,-.84,.44),(0,-1.06,.56)],.035); ba=smax(np.abs(q[:,1]-.70)-.055,smax(d-.014,-.2-q[:,2],.02),.02)
        return [(d,R,3800),(fo,hexc('#2c2f36'),1400),(ba,G,900),(co,hexc('#2c2f36'),600)]
    return f,((-1.5,-1.2,-1.5),(1.5,1.7,1.4))

PERSONAJES={
 'justa':dict(skin='#e6b494',hair='#dcd8d0',age=1,fem=1,wide=1.10,iris=MIEL,manga='#55749a',pierna='#4a4150',gafas='#7a4a2c',forma=dict(cheek=.37,jaw=(.66,.58,.62),nose=1.14,sh=1.08),pelo=justa_pelo,ropa=justa_ropa,tocado=justa_tocado),
 'marina':dict(skin='#eab795',hair='#7c4024',age=0,fem=1,wide=1.03,iris=MIEL,manga='#f6f1e6',pierna='#56647a',gafas='#b8324a',forma=dict(cheek=.35,jaw=(.60,.58,.60),nose=.98,sh=1.02),pelo=marina_pelo,ropa=marina_ropa,tocado=marina_tocado),
 'mateo':dict(skin='#e5b28d',hair='#46301f',age=0,fem=0,wide=1.06,iris=PARDO,manga='#2f7f86',pierna='#3f4654',ceja=.080,forma=dict(cheek=.35,jaw=(.62,.58,.61),nose=1.02,ear=1.1,sh=1.02),pelo=mateo_pelo,ropa=mateo_ropa,tocado=mateo_tocado),
}
