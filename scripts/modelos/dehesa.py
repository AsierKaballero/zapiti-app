"""Familia de la Dehesa: Leonor, Adela, Álvaro y Diego, con Don Evaristo. Pelo negro, ojos oscuros y cara ancha."""
import numpy as np
from sdf import *
from pelo import raya, rizos, sombrero, vetas
CARBON=('#2c1c14','#6b4426')   # los ojos de Evaristo

# ---- Leonor, ganadera: pelo blanco recogido, sombrero de ala corta, chaqueta verde con solapas y pañuelo
def leonor_pelo(c):
    def f(P):
        d=c.sc(P,.085)+c.locks(P,26,.016); d=raya(c,P,d,.56,.34); d=smax(d,-(P[:,1]+.42+.5*np.clip(P[:,2],0,1)),.1); mo=ell(P,(0,-.34,-.96),(.46,.34,.30))+.035*np.sin(np.arctan2(P[:,0],P[:,1]+.34)*2+np.hypot(P[:,0],P[:,1]+.34)*18)
        on=tube(c.M(P),[(.30,.66,.78),(.66,.52,.60),(.88*c.w,.16,.34),(.88*c.w,-.24,.06)],.12)+c.locks(P,22,.014); return smax(smin(smin(d,on,.1),mo,.12),P[:,1]-.98,.05),vetas(c,P,30,.09)
    return f
def leonor_ropa(c):
    A,B,R=hexc('#47603d'),hexc('#f3ead6'),hexc('#b3302a')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.04)+c.fold(P),-c.neck(P,.05),.05); ab=.10+(P[:,1]+2.95)*.40
        ch=smax(c.torso(P,.11)+c.fold(P)*.7,np.where(P[:,2]>0,ab-Q[:,0],-1),.04); ch=smax(ch,-c.neck(P,.12),.05)
        so=smax(np.abs(c.torso(P,.16))-.035,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.15)-.15-.10*np.clip(P[:,1]+2.2,0,.5),9),.04); so=smax(so,np.abs(P[:,1]+2.04)-.46,.05)
        pa=smax(np.abs(c.neck(P,.12)+.02*np.sin(np.arctan2(P[:,0],P[:,2])*10))-.07,np.abs(P[:,1]+1.50+.12*P[:,2])-.14,.06); n=V(.05,-1.66,.60); pa=smin(pa,smin(ell(P,n,(.11,.10,.10)),np.minimum(cap(P,n,n+V(.15,-.36,.02),.06,.12),cap(P,n,n+V(-.14,-.34,.02),.06,.12)),.04),.05)
        bo=[(ell(P,(-.02,y,c.zf(.0,y,lambda p:c.torso(p,.11))+.02),(.065,.065,.045)),hexc('#d7b25a')) for y in (-2.80,)]
        return [(t,B,1900),(ch,A,3600),(so,A*.72,1500),(pa,R,1500),(*c.uni(bo),300)]
    return f
def leonor_tocado(c):
    F=hexc('#3a2c26')
    def f(P):
        q=rot(P,(0,.75,0),-.06,0); d,ci=sombrero(c,q,1.42,.62,y=.66,curva=.05,boca=.05,hundido=.02); Q=c.M(P); pe=sph(Q,(c.sx[0]*c.w+.10,-.36,.06),.085); return [(d,F,3800),(ci,hexc('#b3302a'),900),(pe,hexc('#f6efe0'),500)]
    return f,((-1.8,-.6,-1.6),(1.8,1.6,1.6))

# ---- Adela, bodeguera: melena negra corta con un mechón gris, chaqueta de punto color vino y catavino al cuello
def adela_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.12)+c.locks(P,24,.016),.64,.46,.30); la=tube(Q,[(.84*c.w,.44,.26),(.99*c.w,-.02,.20),(1.00*c.w,-.50,.24),(.86*c.w,-.82,.36)],.20)+c.locks(P,24,.018); nu=ell(P,(0,-.26,-.40),(.99*c.w,.74,.50))+c.locks(P,20,.018)
        k=vetas(c,P,30,.25); m=np.exp(-((P[:,0]-.36-.25*np.clip(.9-P[:,1],0,2))/.10)**2)*(P[:,2]>.1); return smin(smin(d,la,.18),nu,.22),k+(hexc('#b9b3ad')-k)*(m*.85)[:,None]
    return f
def adela_ropa(c):
    A,B=hexc('#7c2340'),hexc('#efe3cf'); M=hexc('#c9ced2')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.04)+c.fold(P),-c.neck(P,.10),.05); ab=.20+(P[:,1]+2.95)*.26; a=np.arctan2(P[:,0],P[:,2])
        ch=smax(c.torso(P,.11)+c.fold(P)*.5+.010*np.sin(a*46),np.where(P[:,2]>0,ab-Q[:,0],-1),.05); ch=smax(ch,-c.neck(P,.16),.05); ri=smax(np.abs(c.torso(P,.14))-.05,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.05)-.06,9),.04); ri=smax(ri,P[:,1]+1.62,.05)
        zc=c.zf(0,-2.34,lambda p:c.torso(p,.05)); ca=tube(Q,[(.44,-1.62,.52),(.30,-1.95,zc-.02),(.02,-2.18,zc+.05)],.030); q=rot(P,(0,-2.36,zc+.05),0,0); co=smax(ell(P,(0,-2.36,zc+.03),(.22,.22,.11)),-ell(P,(0,-2.36,zc+.15),(.17,.17,.09)),.02); vi=ell(P,(0,-2.36,zc+.075),(.14,.14,.03)); return [(t,B,2200),(ch,A,4000),(ri,A*.70,1400),(ca,M,600),(co,M,900),(vi,hexc('#6d1027'),200)]
    return f
def adela_tocado(c):
    def f(P):
        Q=c.M(P); return [(np.minimum(sph(Q,(c.sx[0]*c.w+.17,-.50,.30),.085),cap(Q,(c.sx[0]*c.w+.17,-.56,.30),(c.sx[0]*c.w+.17,-.80,.30),.035,.07)),hexc('#e2b23a'),900)]
    return f,((-1.5,-1.1,-.2),(1.5,-.2,.7))

# ---- Álvaro, cortador de jamón: pañuelo negro a la cabeza, chaquetilla oscura de cuello alto y mandil granate
def alvaro_pelo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.07)+c.locks(P,18,.018); d=raya(c,P,d,.50,0,0,.14); d=smax(d,-(P[:,1]+.50),.10); return smin(d,ell(Q,(c.sx[0]*c.w*.97,-.20,.28),(.08,.40,.11)),.07),vetas(c,P,28,.2)
    return f
def alvaro_ropa(c):
    A,B,G=hexc('#2f3138'),hexc('#8e2432'),hexc('#d9b25a')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.06)+c.fold(P),-c.neck(P,.05),.05); cu=smax(np.abs(c.neck(P,.11))-.055,np.abs(P[:,1]+1.48+.08*P[:,2])-.16,.05); cu=smax(cu,np.where(P[:,2]>0,.07-np.abs(P[:,0]),-1),.03); ri=smax(np.abs(c.neck(P,.15))-.03,np.abs(P[:,1]+1.34+.08*P[:,2])-.03,.02)
        cr=smax(np.abs(P[:,0]-.30)-.018,smax(t-.022,smax(-P[:,2],P[:,1]+1.62,.02),.02),.015); ap=smax(np.abs(c.torso(P,.12)+c.fold(P)*.5)-.04,-P[:,2]-.2,.03); ap=smax(ap,P[:,1]+2.48,.04); ci=smax(np.abs(c.torso(P,.16))-.035,np.abs(P[:,1]+2.52)-.06,.03)
        bo=[(ell(Q,(x,y,c.zf(x,y,lambda p:c.torso(p,.06))),(.055,.055,.04)),G) for x in (.16,.44) for y in (-1.94,-2.24)]; return [(t,A,3600),(cu,A*.85,900),(ri,B,400),(cr,B,300),(ap,B,1700),(ci,B*.7,700),(*c.uni(bo),500)]
    return f
def alvaro_tocado(c):
    N=hexc('#8e2432')
    def f(P):       # pañuelo ceñido, anudado atrás
        q=rot(P,(0,.6,0),-.16,0); d=ell(q,(0,.30,-.04),(1.0*c.w,.98,1.03))+.022*np.sin(q[:,0]*7+q[:,1]*9+q[:,2]*3); d=smax(d,-ell(q,(0,.20,-.02),(c.sx[0]*c.w+.03,.98,c.sx[2]+.03)),.03); d=smax(d,.56-q[:,1]-.16*np.clip(-q[:,2],0,1),.05)
        n=V(.10,.34,-1.06); nu=smin(ell(P,n,(.15,.13,.12)),np.minimum(cap(P,n,n+V(.34,-.42,-.06),.07,.15),cap(P,n,n+V(.02,-.56,-.04),.07,.15)),.05); bo=smax(np.abs(ell(q,(0,.30,-.04),(1.02*c.w,1.0,1.05)))-.045,np.abs(q[:,1]-.62-.16*np.clip(q[:,2],-1,0))-.085,.04); return [(d,N,3600),(bo,hexc('#f0e2c8'),1500),(nu,N*.9,900)]
    return f,((-1.5,-.4,-1.5),(1.5,1.6,1.4))

# ---- Diego, secador: pelo negro ondulado, sombrero de fieltro pequeño, bata gris y bufanda de rayas
def diego_pelo(c):
    def f(P):
        d=rizos(c,P,.15,9,.06); d=raya(c,P,d,.52,.10,0,.10); d=smax(smax(d,-(P[:,1]+.52),.10),P[:,1]-1.0,.05); return d,vetas(c,P,26,.25)
    return f
def diego_ropa(c):
    A,B=hexc('#8b97a1'),hexc('#f2ecdf'); R=[hexc(x) for x in ('#c8862b','#efe3c8','#31486b')]
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.05),.05); ab=.05+(P[:,1]+2.95)*.24; ba=smax(c.torso(P,.10)+c.fold(P)*.8,np.where(P[:,2]>0,ab-Q[:,0],-1),.04); ba=smax(ba,-c.neck(P,.12),.05)
        so=smax(np.abs(c.torso(P,.15))-.03,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.12)-.12,9),.04); so=smax(so,np.abs(P[:,1]+2.02)-.40,.05); bu=smax(np.abs(c.neck(P,.18)+.03*np.sin(P[:,1]*14))-.13,np.abs(P[:,1]+1.52+.12*P[:,2])-.22,.10); z=c.zf(.34,-2.2,lambda p:c.torso(p,.13)); pu=box(rot(P,(.34,-2.1,z),.10,2),(.34,-2.12,z+.03),(.19,.50,.07),.06)
        ry=smax(pu-.015,np.minimum(np.abs(P[:,1]+2.30),np.abs(P[:,1]+2.48))-.045,.015); bo=smax(np.abs(c.torso(P,.13))-.03,np.maximum(np.abs(P[:,0]+.62)-.18,np.abs(P[:,1]+2.42)-.16),.03); bo=smax(bo,-P[:,2],.03); bl=np.minimum(cap(P,(-.68,-2.34,c.zf(-.68,-2.3,lambda p:c.torso(p,.14))+.02),(-.68,-2.10,c.zf(-.68,-2.1,lambda p:c.torso(p,.14))+.02),.035),9)
        return [(t,B,1200),(ba,A,3600),(so,A*.80,1100),(bu,R[0],2200),(pu,R[0],700),(ry,R[2],500),(bo,A*.82,400),(bl,hexc('#c8452f'),250)]
    return f
def diego_tocado(c):
    F=hexc('#6b5a48')
    def f(P):
        q=rot(rot(P,(0,.75,0),-.16,0),(0,.75,0),.07,2); d,ci=sombrero(c,q,1.26,.58,y=.76,curva=.07,copa=.08,boca=.10,hundido=.05); return [(d,F,3600),(ci,hexc('#2b2a30'),900)]
    return f,((-1.8,.2,-1.6),(1.8,1.8,1.6))

PERSONAJES={
 'leonor':dict(skin='#dfa480',hair='#ece8e0',age=1,fem=1,wide=1.14,iris=CARBON,manga='#47603d',pierna='#4b4038',ceja=.062,forma=dict(cheek=.33,jaw=(.68,.58,.62),nose=1.16,sh=1.08),pelo=leonor_pelo,ropa=leonor_ropa,tocado=leonor_tocado),
 'adela':dict(skin='#e1a783',hair='#211a1c',age=0,fem=1,wide=1.12,iris=CARBON,manga='#7c2340',pierna='#33323c',ceja=.056,forma=dict(cheek=.33,jaw=(.66,.58,.61),nose=1.08,sh=1.05),pelo=adela_pelo,ropa=adela_ropa,tocado=adela_tocado),
 'alvaro':dict(skin='#dc9f78',hair='#1c181b',age=0,fem=0,wide=1.15,iris=CARBON,manga='#2f3138',pierna='#2f3138',ceja=.095,forma=dict(cheek=.31,jaw=(.68,.60,.62),nose=1.14,sh=1.12),pelo=alvaro_pelo,ropa=alvaro_ropa,tocado=alvaro_tocado),
 'diego':dict(skin='#e0a47e',hair='#231c1e',age=0,fem=0,wide=1.10,iris=CARBON,manga='#8b97a1',pierna='#4a4a55',ceja=.085,forma=dict(cheek=.33,jaw=(.64,.58,.61),nose=1.06,ear=1.1,sh=1.04),pelo=diego_pelo,ropa=diego_ropa,tocado=diego_tocado),
}
