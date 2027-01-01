"""Familia del Monte: Ramona, Silvestre, Vera y Martín, con Eusebio. Ojos gris verdoso y nariz grande."""
import numpy as np
from sdf import *
from pelo import raya, rizos, sombrero, vetas
NIEBLA=('#4a5a3a','#8b9a5e')   # los ojos de Eusebio

def trenza(c,P,pts,r=.19):   # trenza que cae por delante del hombro
    return tube(P,pts,r)+.055*np.abs(np.sin(P[:,1]*9.5))-.03

# ---- Ramona, vaquera: trenza entrecana, sombrero de fieltro y chaleco de piel de borrego
def ramona_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.09)+c.locks(P,26,.016),.58,.40); d=smax(d,-(P[:,1]+.46+.4*np.clip(P[:,2],0,1)),.1); tz=trenza(c,P,[(.66,-.38,-.42),(.98,-.84,-.06),(.94,-1.36,.42),(.76,-1.90,.70),(.68,-2.36,.82)],.20); mo=ell(P,(.28,-.28,-.72),(.56,.40,.34))+c.locks(P,18,.02)
        return smax(smin(smin(d,mo,.2),tz,.12),P[:,1]-.98,.05),vetas(c,P,28,.16,'#b9b2a6')
    return f
def ramona_ropa(c):
    A,B,L=hexc('#9c4a33'),hexc('#7a5536'),hexc('#efe4cc')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.04)+c.fold(P),-c.neck(P,.05),.05); cu=smax(np.minimum(np.abs(((P[:,0]+4)*2.6)%1-.5),np.abs(((P[:,1]+6)*2.6)%1-.5))/2.6-.022,t-.010,.008); ab=.26+(P[:,1]+2.95)*.20; ch=smax(c.torso(P,.13)+c.fold(P)*.6,np.where(P[:,2]>0,ab-Q[:,0],-1),.05); ch=smax(ch,Q[:,0]-.88*c.sh*c.w,.05); ch=smax(ch,-c.neck(P,.20),.05)
        bu=.030*np.sin(P[:,0]*22)*np.sin(P[:,1]*22)*np.sin(P[:,2]*22+1); bo=smax(np.abs(c.torso(P,.17))-.08,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.02)-.10,9),.06); bo=smax(bo,P[:,1]+1.66,.05)+bu; ne=smax(np.abs(c.neck(P,.23))-.10,np.abs(P[:,1]+1.56+.10*P[:,2])-.13,.08)+bu
        return [(t,A,2600),(cu,A*.62,2400),(ch,B,3000),(np.minimum(bo,ne),L,3000),(*c.collar(P,A*.95),800)]
    return f
def ramona_tocado(c):
    F=hexc('#5b6a4a')
    def f(P):
        q=rot(P,(0,.75,0),-.08,0); d,ci=sombrero(c,q,1.46,.60,y=.68,curva=.14,boca=.12,hundido=.07); ta=tor(P,(.69,-2.26,.80),.19,.05,1); return [(d,F,3800),(ci,hexc('#3a2c22'),900),(ta,hexc('#b5301f'),400)]
    return f,((-1.8,-2.6,-1.7),(1.8,1.7,1.7))

# ---- Silvestre, guarda del monte: barba castaña, sombrero verde con pluma y guerrera con bandolera
def silvestre_pelo(c):
    def f(P):
        d=c.sc(P,.085)+c.locks(P,20,.020); d=smax(raya(c,P,d,.54,.08,0,.10),P[:,1]-.98,.05); return smax(d,-(P[:,1]+.50),.10),vetas(c,P,26,.16,'#a79b8b')
    return f
def silvestre_ropa(c):
    A,L,S=hexc('#5f6b45'),hexc('#d8b04e'),hexc('#7a4a28')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.07)+c.fold(P),-c.neck(P,.05),.05); pt=smax(np.abs(P[:,0])-.09,smax(t-.022,-P[:,2],.02),.015); po=box(Q,(.52,-2.28,c.zf(.52,-2.28,lambda p:c.torso(p,.07))-.01),(.20,.19,.05),.04); so=smax(po-.02,-(P[:,1]+2.20),.02)
        ba=smax(np.abs(c.torso(P,.13))-.035,np.abs(P[:,0]*.66-P[:,1]*.75-1.58)-.10,.03); z=c.zf(-.10,-2.20,lambda p:c.torso(p,.16)); ch=ell(P,(-.06,-2.16,z+.02),(.19,.23,.05)); es=np.minimum(ell(P,(-.06,-2.14,z+.07),(.07,.10,.03)),box(P,(-.06,-2.26,z+.07),(.025,.06,.02),.01))
        bo=[(ell(P,(0,y,c.zf(0,y,lambda p:c.torso(p,.07))+.04),(.05,.05,.035)),L) for y in (-1.86,-2.62,-2.88)]; return [(t,A,3200),(pt,A*.85,400),(po,A*.90,900),(so,A*.74,500),(ba,S,1500),(ch,L,500),(es,hexc('#3f6a35'),300),(*c.collar(P,A*.80),900),(*c.uni(bo),350)]
    return f
def silvestre_tocado(c):
    F=hexc('#48583a')
    def f(P):
        q=rot(rot(P,(0,.75,0),-.08,0),(0,.75,0),-.05,2); d,ci=sombrero(c,q,1.36,.64,y=.68,curva=.18,boca=.16,hundido=.08); x=1.0*c.w; pl=tube(q,[(x,.78,.30),(x+.14,1.20,.16),(x+.08,1.66,-.06)],.10,.03,True)+.014*np.sin(q[:,1]*34); return [(d,F,3800),(ci,hexc('#7a4a28'),900),(pl,hexc('#c8893a'),500)]
    return f,((-1.7,.2,-1.7),(1.7,2.0,1.7))

# ---- Vera, castañera: trenza oscura muy larga, gorro de lana con castañas y mitones de rayas
def vera_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.10)+c.locks(P,28,.016),.60,.46,-.16); d=smax(d,-(P[:,1]+.50+.4*np.clip(P[:,2],0,1)),.1); tz=trenza(c,P,[(.66,-.38,-.40),(.96,-.84,-.04),(.92,-1.36,.42),(.72,-1.90,.72),(.62,-2.62,.88)],.19); mo=ell(P,(.28,-.28,-.72),(.56,.40,.34))+c.locks(P,18,.02)
        me=tube(Q,[(.78*c.w,.34,.48),(.90*c.w,-.10,.46),(.84*c.w,-.44,.50)],.08,.05,True); return smax(smin(smin(smin(d,mo,.2),tz,.12),me,.06),P[:,1]-.95,.05),vetas(c,P,30,.25)
    return f
def vera_ropa(c):
    A,B,K=hexc('#3f5f6b'),hexc('#e7d7b4'),hexc('#b8632c')
    def f(P):
        Q=c.M(P); a=np.arctan2(P[:,0],P[:,2]); t=smax(c.torso(P,.07)+c.fold(P)*.7,-c.neck(P,.06),.05); bu=smax(np.abs(c.neck(P,.19)+.03*np.sin(P[:,1]*13+a*2))-.13,np.abs(P[:,1]+1.50+.12*P[:,2])-.20,.10); ra=smax(bu-.012,np.abs(np.sin(a*5+P[:,1]*2))-.30,.02)
        ap=smax(np.abs(c.torso(P,.12)+c.fold(P)*.4)-.04,np.where(P[:,2]>0,smax(Q[:,0]-.62,P[:,1]+2.26,.05),9),.03); C=[]
        for x,y in ((-.42,-2.62),(-.16,-2.50),(.10,-2.66)): z=c.zf(x,y,lambda p:c.torso(p,.16)); C.append(smin(ell(P,(x,y,z+.02),(.12,.10,.07)),ell(P,(x,y+.09,z+.02),(.03,.06,.03)),.04))
        return [(t,A,3400),(bu,K,2200),(ra,B,1400),(ap,B,1700),(np.minimum.reduce(C),hexc('#5a2c18'),900)]
    return f
def vera_tocado(c):
    G,B=hexc('#b8632c'),hexc('#e7d7b4')
    def f(P):       # gorro de punto con borla
        q=rot(P,(0,.75,0),-.16,0); a=np.arctan2(q[:,0],q[:,2]); d=ell(q,(0,.60,-.08),(1.06*c.w,.92,1.08))+.016*np.sin(a*30); d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]*c.w+.03,.84,c.sx[2]+.03)),.03); d=smax(d,.66-q[:,1],.05); vu=smax(np.abs(np.hypot(q[:,0]/(c.sx[0]*c.w+.13),q[:,2]/(c.sx[2]+.13))-1)*.95-.075+.014*np.sin(a*30),np.abs(q[:,1]-.70)-.15,.07)
        fr=smax(d-.014,np.abs(q[:,1]-1.06-.06*np.sin(a*12))-.045,.01); bo=sph(q,(0,1.62,-.10),.26)+.05*np.sin(q[:,0]*26)*np.sin(q[:,1]*26)*np.sin(q[:,2]*26); return [(d,G,3000),(vu,hexc('#3f5f6b'),2200),(fr,B,1000),(bo,B,1200)]
    return f,((-1.5,.2,-1.5),(1.5,2.1,1.5))

# ---- Martín, carpintero: pelo revuelto, lápiz en la oreja, bigote joven y mandil con serrín
def martin_pelo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.15)+.05*np.sin(P[:,0]*9+P[:,2]*4)*np.sin(P[:,2]*8+P[:,1]*3)+c.locks(P,22,.02); pi=np.minimum.reduce([ell(rot(P,(x,y,z),g,2),(x,y,z),(.13,.34,.18)) for x,y,z,g in ((-.42,1.06,.36,.7),(-.08,1.16,.38,.35),(.28,1.12,.36,-.25),(.58,.96,.30,-.7),(.05,1.14,-.1,.0))]); d=smin(d,pi,.16); d=raya(c,P,d,.66,.30,.05,.10); d=smax(d,-(P[:,1]+.46),.10)
        return smin(d,ell(Q,(c.sx[0]*c.w*.97,-.14,.28),(.08,.34,.11)),.07),vetas(c,P,26,.25)
    return f
def martin_ropa(c):
    A,B,M=hexc('#7f8f6a'),hexc('#a9743c'),hexc('#e2c48e')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.05),.05); ap=smax(np.abs(c.torso(P,.11)+c.fold(P)*.5)-.045,-P[:,2]+.05,.03); ap=smax(ap,smax(P[:,1]+1.94,Q[:,0]-.66,.05),.04); ti=smax(smax(np.abs(c.torso(P,.13))-.035,np.abs(Q[:,0]-.46)-.075,.02),smax(P[:,1]+1.50,-P[:,1]-2.06,.03),.03); ti=smax(ti,-P[:,2]-.05,.03)
        z=c.zf(.0,-2.5,lambda p:c.torso(p,.15)); po=box(P,(0,-2.54,z-.01),(.40,.20,.05),.04); me=box(rot(P,(-.20,-2.40,z+.04),.06,2),(-.20,-2.34,z+.04),(.075,.24,.035),.015); es=np.minimum(cap(P,(.16,-2.50,z+.05),(.16,-2.14,z+.05),.045),box(P,(.16,-2.06,z+.05),(.05,.09,.03),.01)); cos=smax(np.abs(po-.0)-.012,-P[:,2],.01)
        return [(t,A,3200),(ap,B,2100),(ti,B*.80,800),(po,B*.86,700),(me,hexc('#f0c93e'),350),(es,hexc('#cfd6da'),350),(*c.collar(P,A*1.08),900)]
    return f
def martin_tocado(c):
    def f(P):       # lápiz de carpintero en la oreja y dos virutas en el pelo
        x=c.sx[0]*c.w; a,b=V(x+.14,.34,-.62),V(x+.17,.30,.34); u=(b-a)/np.linalg.norm(b-a); la=cap(P,a,b,.060); pu=cap(P,b,b+u*.16,.055,.012); vi=np.minimum(tor(rot(P,(-.40,1.22,.56),.6,0),(-.40,1.22,.56),.12,.035,1),tor(rot(P,(-.24,1.38,.40),1.0,2),(-.24,1.38,.40),.10,.035,1)); return [(la,hexc('#c8382c'),600),(pu,hexc('#e8cb96'),250),(vi,hexc('#ecc98c'),900)]
    return f,((-1.0,-.1,-.9),(1.5,1.7,1.3))

PERSONAJES={
 'ramona':dict(skin='#c98a63',hair='#6f625a',age=0,fem=1,wide=1.06,iris=NIEBLA,manga='#9c4a33',pierna='#4c4f42',ceja=.060,forma=dict(cheek=.31,jaw=(.62,.60,.61),nose=1.22,sh=1.06),pelo=ramona_pelo,ropa=ramona_ropa,tocado=ramona_tocado),
 'silvestre':dict(skin='#c4855d',hair='#5b4536',age=0,fem=0,wide=1.08,iris=NIEBLA,manga='#5f6b45',pierna='#4f5840',ceja=.10,bigote=.11,barba=.30,forma=dict(nose=1.30,jaw=(.63,.61,.61),cheek=.30,ear=1.1,sh=1.12),pelo=silvestre_pelo,ropa=silvestre_ropa,tocado=silvestre_tocado),
 'vera':dict(skin='#d09670',hair='#33261f',age=0,fem=1,wide=.98,iris=NIEBLA,manga='#3f5f6b',pierna='#5a4638',forma=dict(cheek=.31,jaw=(.57,.60,.60),nose=1.14,sh=.99),pelo=vera_pelo,ropa=vera_ropa,tocado=vera_tocado),
 'martin':dict(skin='#cc9069',hair='#4a382c',age=0,fem=0,wide=1.0,iris=NIEBLA,manga='#7f8f6a',pierna='#5b5f6a',ceja=.088,bigote=.065,forma=dict(nose=1.24,jaw=(.59,.61,.60),cheek=.29,ear=1.2,sh=1.05),pelo=martin_pelo,ropa=martin_ropa,tocado=martin_tocado),
}
