"""Familia de la Huerta: Basilisa, Lorenzo, Elvira y Bruno, con Candela. Piel tostada y ojos color miel."""
import numpy as np
from sdf import *
from pelo import raya, rizos, sombrero, vetas
MIEL=('#5b3517','#a8702f')   # los ojos de Candela

# ---- Basilisa, hortelana: pañuelo de flores bajo un sombrero de paja, delantal azul y rebeca mostaza
def basilisa_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.085)+c.locks(P,24,.018),.56,.40); d=smax(d,-(P[:,1]+.30),.1); mo=ell(P,(0,-.40,-.92),(.38,.34,.28))+c.locks(P,14,.02); return smax(smin(d,mo,.12),P[:,1]-.95,.05),vetas(c,P,28,.10)
    return f
def basilisa_ropa(c):
    A,B,D=hexc('#d39a2d'),hexc('#f4ead2'),hexc('#3f6a8f')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.04)+c.fold(P),-c.neck(P,.08),.05); ab=.24+(P[:,1]+2.95)*.24; ch=smax(c.torso(P,.11)+c.fold(P)*.7+.010*np.sin(np.arctan2(P[:,0],P[:,2])*44),np.where(P[:,2]>0,ab-Q[:,0],-1),.05); ch=smax(ch,-c.neck(P,.14),.05)
        ap=smax(np.abs(c.torso(P,.075))-.03,np.where(P[:,2]>0,smax(Q[:,0]-.50,P[:,1]+2.10,.05),9),.03); z=c.zf(0,-2.5,lambda p:c.torso(p,.11)); bo=smax(np.abs(box(P,(0,-2.62,z),(.24,.22,.05),.05))-.018,-P[:,2],.01)
        return [(t,B,2200),(ch,A,3800),(ap,D,1500),(bo,D*.72,600),(*c.collar(P,B*1.02),800)]
    return f
def basilisa_tocado(c):
    R,S=hexc('#b9392f'),hexc('#e2bd6a')
    def f(P):       # el pañuelo sujeta el sombrero y se anuda bajo la barbilla
        q=rot(P,(0,.75,0),-.05,0); d,ci=sombrero(c,q,1.56,.60,y=.70,curva=.07,boca=.10); r=np.hypot(q[:,0]/c.w,q[:,2]); a=np.arctan2(q[:,0],q[:,2]); Q=c.M(P)
        pa=tube(Q,[(.72*c.w,.74,.52),(.98*c.w,.20,.32),(.90*c.w,-.42,.34),(.52*c.w,-.98,.52),(.06,-1.24,.62)],.16,.06,True)+.014*np.sin(P[:,1]*11); n=V(0,-1.26,.66); nu=smin(ell(P,n,(.13,.11,.10)),np.minimum(cap(P,n,n+V(.20,-.30,.06),.06,.11),cap(P,n,n+V(-.18,-.32,.06),.06,.11)),.05)
        lu=np.minimum.reduce([sph(Q,p,.05) for p in ((1.06*c.w,.16,.42),(1.02*c.w,-.22,.44),(.84*c.w,-.62,.56))]); return [(d,np.clip(S*(1+.09*np.sin(r*50))[:,None],0,1),3800),(ci,R,900),(smin(pa,nu,.05),R,2200),(lu,hexc('#f6e7c6'),300)]
    return f,((-1.9,-1.8,-1.8),(1.9,1.6,1.8))

# ---- Lorenzo, hortelano: sombrero de paja deshilachado, bigote de morsa y peto verde
def lorenzo_pelo(c):
    def f(P):
        d=c.sc(P,.09)+c.locks(P,20,.022); d=smax(raya(c,P,d,.52,.08,0,.08),P[:,1]-.98,.05); return smax(d,-(P[:,1]+.48),.10),vetas(c,P,26,.18,'#8a7a6c')
    return f
def lorenzo_ropa(c):
    A,B,G=hexc('#efe2c4'),hexc('#4d7343'),hexc('#d8b04e')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P)*1.2,-c.neck(P,.05),.05)
        pe=smax(np.abs(c.torso(P,.11)+c.fold(P)*.5)-.045,-P[:,2]+.0,.03); pe=smax(pe,smax(P[:,1]+2.02,Q[:,0]-.62,.05),.04); ti=smax(smax(np.abs(c.torso(P,.13))-.035,np.abs(Q[:,0]-.50+.06*(P[:,1]+2.0))-.085,.02),smax(P[:,1]+1.50,-P[:,1]-2.14,.03),.03)
        bo=[(ell(Q,(.50,-2.13,c.zf(.50,-2.13,lambda p:c.torso(p,.15))+.02),(.075,.075,.045)),G)]; z=c.zf(.0,-2.5,lambda p:c.torso(p,.15)); po=box(P,(0,-2.56,z-.02),(.26,.20,.06),.05)
        za=[cap(P,(x,-2.34,z+.03),(x*1.3,-2.18+.03*abs(x),z+.05),.045,.055) for x in (-.13,0,.13)]; ho=[ell(P,(x*1.3,-2.05,z+.04),(.07,.12,.06)) for x in (-.13,0,.13)]
        return [(t,A,3200),(pe,B,2100),(ti,B*.86,800),(po,B*.84,500),(np.minimum.reduce(za),hexc('#e07a26'),350),(np.minimum.reduce(ho),hexc('#5f9a3a'),350),(*c.collar(P,A),900),(*c.uni(bo),300)]
    return f
def lorenzo_tocado(c):
    S=hexc('#d3a955')
    def f(P):
        q=rot(rot(P,(0,.75,0),-.10,0),(0,.75,0),.05,2); a=np.arctan2(q[:,0],q[:,2]); d,ci=sombrero(c,q,1.58,.62,y=.68,curva=.16,boca=.12,hundido=.06); r=np.hypot(q[:,0]/c.w,q[:,2]); d=smax(d,r-1.50-.07*np.sin(a*13)*np.sin(a*5+1),.03)
        return [(d,np.clip(S*(1+.12*np.sin(r*46)*np.cos(a*26))[:,None],0,1),4200),(ci,hexc('#4d7343'),900)]
    return f,((-1.9,.1,-1.8),(1.9,1.7,1.8))

# ---- Elvira, frutera: pelo castaño suelto y largo, sombrero verde con cerezas, aros y blusa de cerezas
def elvira_pelo(c):
    def f(P):
        Q=c.M(P); d=smax(raya(c,P,c.sc(P,.11)+c.locks(P,26,.018),.60,.42,.14),P[:,1]-.98,.05); la=tube(Q,[(.82*c.w,.48,.20),(1.00*c.w,0,.16),(1.02*c.w,-.60,.12),(1.00*c.w,-1.16,.22),(.90*c.w,-1.60,.38)],.23)+.05*np.sin(P[:,1]*7+Q[:,0]*3)+c.locks(P,22,.022); nu=ell(P,(0,-.50,-.42),(.98*c.w,1.20,.48))+c.locks(P,20,.02); return smin(smin(d,la,.18),nu,.22),vetas(c,P,30,.28)
    return f
def elvira_ropa(c):
    A,R,V_=hexc('#f6efdf'),hexc('#c5283a'),hexc('#4f8a3c')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.12),.05); vo=smax(np.abs(c.neck(P,.16)+.04*np.sin(np.arctan2(P[:,0],P[:,2])*12))-.05,np.abs(P[:,1]+1.62+.12*P[:,2])-.10,.05); C,T=[],[]
        for x,y in ((-.52,-2.05),(0,-2.20),(.50,-2.02),(-.28,-2.56),(.28,-2.58),(.78,-2.44),(-.78,-2.46)):
            z=lambda a,b: c.zf(a,b,lambda p:c.torso(p,.05)); C+=[ell(P,(x+s*.07,y-.05-.02*s,z(x+s*.07,y-.05)),(.065,.065,.045)) for s in (-1,1)]; T+=[tube(P,[(x+s*.07,y,z(x+s*.07,y)+.02),(x+.02,y+.13,z(x+.02,y+.13)+.02)],.016) for s in (-1,1)]
        return [(t,A,3400),(vo,A*1.02,1500),(np.minimum.reduce(C),R,1300),(np.minimum.reduce(T),V_,700)]
    return f
def elvira_tocado(c):
    G=hexc('#3f8a55')
    def f(P):
        q=rot(rot(P,(0,.75,0),-.14,0),(0,.75,0),.10,2); d,ci=sombrero(c,q,1.34,.50,y=.74,curva=.10,copa=.14,boca=.10); b=V(-.74*c.w,.98,.92); ce=np.minimum(sph(q,tuple(b+V(-.10,-.10,.06)),.12),sph(q,tuple(b+V(.13,-.13,.08)),.12)); ho=np.minimum(ell(rot(q,tuple(b),.6,2),tuple(b+V(.20,.06,.02)),(.19,.09,.05)),ell(rot(q,tuple(b),-.5,2),tuple(b+V(-.20,.08,-.02)),(.19,.09,.05)))
        ar=tor(rot(c.M(P),(c.sx[0]*c.w+.20,-.52,.40),.5,1),(c.sx[0]*c.w+.20,-.52,.40),.13,.026,2); return [(d,G,3600),(ci,hexc('#f6e7c6'),900),(ce,hexc('#c5283a'),400),(ho,hexc('#7fae45'),350),(ar,hexc('#e2b23a'),700)]
    return f,((-1.7,-.8,-1.6),(1.7,1.7,1.6))

# ---- Bruno, setero: sombrero redondo, pelo ondulado, jersey granate y seta en el zurrón
def bruno_pelo(c):
    def f(P):
        d=rizos(c,P,.17,8,.07); d=raya(c,P,d,.50,.12,0,.10); d=smax(smax(d,-(P[:,1]+.56),.10),P[:,1]-.92,.05); return d,vetas(c,P,26,.25)
    return f
def bruno_ropa(c):
    A,B,S=hexc('#8a3a34'),hexc('#efe3c8'),hexc('#8a6238')
    def f(P):
        a=np.arctan2(P[:,0],P[:,2]); t=smax(c.torso(P,.07)+c.fold(P)*.6+.012*np.sin(a*40),-c.neck(P,.06),.05); cu=smax(np.abs(c.neck(P,.13)+.012*np.sin(a*26))-.085,np.abs(P[:,1]+1.50+.10*P[:,2])-.17,.07); fr=smax(t-.016,np.abs(P[:,1]+2.30+.07*np.sign(np.sin(a*18)))-.05,.01)
        co=smax(np.abs(c.torso(P,.13))-.035,np.abs(P[:,0]*.80+P[:,1]*.60+1.22)-.085,.03); z=c.zf(.52,-2.62,lambda p:c.torso(p,.16)); zu=box(rot(P,(.52,-2.7,z),.12,2),(.52,-2.78,z),(.34,.26,.10),.06); pi=cap(P,(.44,-2.52,z+.03),(.42,-2.30,z+.03),.07); so=smax(ell(P,(.42,-2.30,z+.03),(.20,.17,.16)),-(P[:,1]+2.33),.03)
        return [(t,A,3800),(cu,A*.84,1300),(fr,B,1700),(smin(co,zu,.03),S,1500),(pi,hexc('#f3e6cc'),250),(so,hexc('#c9752e'),500)]
    return f
def bruno_tocado(c):
    G=hexc('#a5693a')
    def f(P):       # sombrero redondo, con aire de seta
        q=rot(rot(P,(0,.75,0),-.10,0),(0,.75,0),-.06,2); r=np.hypot(q[:,0]/c.w,q[:,2]); d=ell(q,(0,.70,0),(1.40*c.w,.72,1.42)); d=smax(d,-ell(q,(0,.44,-.02),(c.sx[0]*c.w+.06,.74,c.sx[2]+.06)),.03); d=smax(d,.68-.10*np.clip(r-.9,0,1)-q[:,1],.07); ci=smax(np.abs(d+.0)-.02,np.abs(q[:,1]-.84)-.05,.02)
        mo=np.minimum.reduce([ell(q,(x,y,z),(.15,.10,.15)) for x,y,z in ((-.55,1.27,.62),(.30,1.37,.55),(.88,1.13,.52),(-.05,1.10,1.13),(-1.02,1.05,.30))]); return [(d,np.repeat(G[None],len(P),0)*(1+.05*np.sin(r*18))[:,None],3800),(mo,hexc('#f0dfbe'),700),(ci,hexc('#5a3a22'),1100)]
    return f,((-1.8,.2,-1.7),(1.8,1.7,1.7))

PERSONAJES={
 'basilisa':dict(skin='#b9784f',hair='#e4dccd',age=1,fem=1,wide=1.02,iris=MIEL,manga='#d39a2d',pierna='#3f4f5f',forma=dict(cheek=.32,jaw=(.58,.58,.60),nose=1.14,sh=1.0),pelo=basilisa_pelo,ropa=basilisa_ropa,tocado=basilisa_tocado),
 'lorenzo':dict(skin='#b5734b',hair='#3a261b',age=0,fem=0,wide=1.06,iris=MIEL,manga='#efe2c4',pierna='#4d7343',ceja=.10,bigote=.135,forma=dict(nose=1.20,jaw=(.63,.60,.61),cheek=.31,ear=1.15,sh=1.10),pelo=lorenzo_pelo,ropa=lorenzo_ropa,tocado=lorenzo_tocado),
 'elvira':dict(skin='#c58a5e',hair='#4a2a1a',age=0,fem=1,wide=.96,iris=MIEL,manga='#f6efdf',pierna='#4f6a45',forma=dict(cheek=.31,jaw=(.56,.60,.60),nose=.98,sh=.98),pelo=elvira_pelo,ropa=elvira_ropa,tocado=elvira_tocado),
 'bruno':dict(skin='#bd7f55',hair='#352219',age=0,fem=0,wide=1.0,iris=MIEL,manga='#8a3a34',pierna='#5a4a33',ceja=.082,forma=dict(nose=1.08,jaw=(.60,.60,.60),cheek=.29,sh=1.04),pelo=bruno_pelo,ropa=bruno_ropa,tocado=bruno_tocado),
}
