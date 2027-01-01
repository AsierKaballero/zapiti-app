"""Familia del Olivar: hijos y nietos de Vitoria y el Tío Bernabé. Cada uno lleva rasgos de ellos (ojos azules, nariz de
Bernabé, mofletes de Vitoria) y algo suyo. Un personaje es su ficha y tres funciones, que reciben las medidas del cuerpo en `c`."""
import numpy as np
from sdf import *
AZUL=('#3e5b6b','#86a9b5'); CLARO=('#2f5876','#8fc0d8')   # los ojos de Vitoria y los de Bernabé

def raya(c,P,d,y0,caida,centro=0.,z0=.12):   # despeja la cara desde el nacimiento del pelo
    return smax(d,-np.maximum(P[:,1]-(y0-caida*np.clip(np.abs(P[:,0]-centro)-.06,0,1)),z0-P[:,2]),.08)
def vetas(c,P,f=28,a=.2,canas=None):
    o=np.sin(np.arctan2(P[:,0],P[:,2])*f+P[:,1]*5); k=c.hair[None]*(1+a*o[:,None])
    if canas is not None: k=k+(hexc(canas)-k)*(np.clip(o*np.sin(P[:,1]*3+1.3)*1.1-.3,0,.45))[:,None]
    return np.clip(k,0,1)

# ---- Amparo, molinera: media melena con canas, cinta en el pelo y mandil enharinado
def amparo_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.12)+c.locks(P,16,.030),.70,.55,.26); on=.06*np.sin(P[:,1]*6)
        lado=tube(Q+np.stack([on,0*on,0*on],1),[(.88*c.w,.42,.22),(1.03*c.w,-.08,.16),(1.05*c.w,-.55,.14),(.90*c.w,-.86,.26)],.24)+c.locks(P,18,.032)
        nuca=ell(P,(0,-.28,-.42),(1.0*c.w,.86,.50))+c.locks(P,16,.032); return smin(smin(d,lado,.18),nuca,.24),vetas(c,P,26,.18,'#d9d2c6')
    return f
def amparo_ropa(c):
    A,B=hexc('#c4623a'),hexc('#ece2cc')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.05),.05)
        ma=smax(np.abs(c.torso(P,.12)+c.fold(P)*.6)-.04,-P[:,2]+.05,.03); ma=smax(ma,smax(P[:,1]+1.98,Q[:,0]-.66+.22*np.clip(P[:,1]+2.5,0,1),.05),.04)
        ti=smax(smax(np.abs(c.torso(P,.125))-.035,np.abs(Q[:,0]-.50+.12*(P[:,1]+2.0))-.085,.02),smax(P[:,1]+1.50,-P[:,1]-2.08,.03),.03); ti=smax(ti,-P[:,2]-.05,.03)
        bo=smax(np.abs(c.torso(P,.17))-.03,np.maximum(np.abs(P[:,0])-.30,np.abs(P[:,1]+2.72)-.20),.04); bo=smax(bo,-P[:,2],.03)
        cu=smax(np.abs(c.neck(P,.14)+.10*(P[:,1]+1.5))-.045,np.abs(P[:,1]+1.60+.10*P[:,2])-.10,.04)
        return [(t,A,3400),(ma,B,1500),(ti,B*.95,700),(bo,hexc('#8a9a5b'),600),(cu,hexc('#f4ead6'),900)]
    return f
def amparo_tocado(c):
    R=hexc('#b5301f')
    def f(P):       # cinta, del rojo del pañuelo de su madre, con el nudo a un lado
        q=rot(P,(0,.3,0),.42,0); d=smax(np.abs(c.sc(P,.155)+.008*np.sin(q[:,0]*16))-.040,np.abs(q[:,2]-.10)-.15,.04); d=smax(d,-(P[:,1]+.10),.05)
        n=V(.56,1.10,.34); nu=ell(P,n,(.13,.12,.12)); a=cap(P,n,n+V(.30,.22,.06),.05,.12); b=cap(P,n,n+V(.34,-.06,.10),.05,.11); return [(smin(d,smin(nu,smin(a,b,.03),.05),.05),R,2200)]
    return f,((-1.6,-.4,-1.2),(1.6,1.7,1.3))

# ---- Julián, vareador: pelo corto entrecano, bigote, gorra plana y pañuelo al cuello
def julian_pelo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.065)+c.locks(P,30,.016); d=smax(d,P[:,2]-.34,.08); d=smax(smax(d,-(P[:,1]+.46),.10),P[:,1]-.72,.05)
        return smin(d,ell(Q,(c.sx[0]*c.w*.96,-.10,.30),(.075,.32,.11)),.06),vetas(c,P,34,.16,'#cfc8bc')
    return f
def julian_ropa(c):
    A,B=hexc('#4f7390'),hexc('#7a5636')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.03),.05)
        v=c.torso(P,.11)+c.fold(P)*.6; v=smax(v,Q[:,0]-.82*c.sh*c.w,.05); v=smax(v,np.where(P[:,2]>0,.04+(P[:,1]+2.95)*.46-Q[:,0],-1),.03); v=smax(v,P[:,1]+1.62,.05)
        pa=smax(np.abs(c.neck(P,.12)+.03*np.sin(np.arctan2(P[:,0],P[:,2])*8))-.065,np.abs(P[:,1]+1.50+.12*P[:,2])-.15,.06); nu=ell(P,(0,-1.72,.52),(.13,.11,.12)); pu=cap(Q,(.04,-1.78,.56),(.20,-2.10,.66),.05,.11)
        return [(t,A,3600),(v,B,2200),(smin(pa,smin(nu,pu,.05),.05),hexc('#d9a437'),1500),(*c.uni(c.btn(P,(-2.45,-2.75),'#efe3c8',.05)),300)]
    return f
def julian_tocado(c):
    T=hexc('#6d6a52')
    def f(P):       # gorra plana de paño
        q=rot(rot(P,(0,.75,0),.14,0),(0,.75,0),.07,2); d=ell(q,(0,.86,.12),(1.12*c.w,.36,1.26)); d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]*c.w+.02,.62,c.sx[2]+.02)),.05)+.010*np.sin(np.arctan2(q[:,0],q[:,2])*8)
        d=smin(d,tor(q,(0,.66,-.02),.90,.06,1,(c.w*c.sx[0]/.9,1,c.sx[2]/.9)),.05); r=np.hypot(q[:,0]/c.w,q[:,2]-.10); vi=smax(smax(np.abs(q[:,1]-.66+.16*(r-.9)+.10*q[:,0]**2)-.035,r-1.32,.04),smax(.84-r,.30-q[:,2],.05),.04)
        es=.86+.14*np.sign(np.sin(q[:,0]*26+q[:,2]*26)*np.sin(q[:,0]*26-q[:,2]*26)); return [(smin(d,ell(q,(0,1.20,.08),(.08,.04,.08)),.03),T[None]*es[:,None],3000),(vi,T*.72,900)]
    return f,((-1.5,.2,-1.4),(1.5,1.6,1.7))

# ---- Inés, catadora de aceite: coleta alta, pendientes de aceituna y pañuelo verde
def ines_pelo(c):
    def f(P):
        d=c.sc(P,.085)+c.locks(P,32,.014); d=raya(c,P,d,.66,.42,-.20); d=smax(d,-(P[:,1]+.44+.5*np.clip(P[:,2],0,1)),.1)
        fl=tube(P,[(-.22,.90,.66),(.20,.80,.70),(.56,.56,.62),(.80*c.w,.14,.46)],.13,.05,True)+c.locks(P,26,.012)
        on=.07*np.sin(P[:,1]*5); co=tube(P+np.stack([on,0*on,0*on],1),[(0,1.06,-.72),(.10,1.34,-1.08),(.30,.96,-1.34),(.52,.30,-1.30),(.66,-.42,-1.10),(.84,-1.02,-.92)],.30,.10,True)+.035*np.sin(np.arctan2(P[:,0]-.4,P[:,2]+1.1)*7+P[:,1]*3)
        return smin(smin(d,fl,.10),co,.10),vetas(c,P,32,.22)
    return f
def ines_ropa(c):
    A,B=hexc('#f0ead9'),hexc('#3f6b4a')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.05),.05)
        ch=smax(smax(c.torso(P,.10)+c.fold(P)*.7,-c.neck(P,.11),.05),np.where(P[:,2]>0,.05+(P[:,1]+3.15)*.34-Q[:,0],-1),.04)
        so=smax(np.abs(c.torso(P,.155))-.032,np.abs(Q[:,0]-(.16+(P[:,1]+3.1)*.34))-.12,.03); so=smax(smax(so,np.abs(P[:,1]+2.25)-.66,.03),-P[:,2],.03)
        ho=np.minimum.reduce([ell(rot(P,(-.62,y,c.zt(-2.1,.15)-.12),g,2),(-.62+x,y,c.zt(-2.1,.15)-.12),(.045,.12,.05)) for x,y,g in ((-.05,-2.02,.5),(.06,-1.98,-.5),(0,-2.16,.1))])   # ramita de olivo en la solapa
        return [(t,A,1600),(ch,B,3600),(so,B*1.25,1000),(ho,hexc('#b9c87a'),500),(*c.uni(c.btn(P,(-2.1,-2.4,-2.7),'#c9a24a')),300)]
    return f
def ines_tocado(c):
    def f(P):       # coletero y pendientes de aceituna
        Q=c.M(P); pe=ell(Q,(c.sx[0]*c.w+.15,-.50,.06),(.075,.12,.075)); g=sph(Q,(c.sx[0]*c.w+.14,-.34,.06),.045)
        return [(tor(rot(P,(.03,1.16,-.84),-.75,0),(.03,1.16,-.84),.24,.085,1),hexc('#d9a437'),900),(pe,hexc('#7d8f3a'),700),(g,hexc('#f0c040'),300)]
    return f,((-1.4,-.8,-1.4),(1.4,1.7,.5))

# ---- Tomé, tractorista: gorra con visera, rizo rebelde y mono de trabajo
def tome_pelo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.10)+c.locks(P,17,.032); d=raya(c,P,d,.52,.10,0,.18); d=smax(d,-(P[:,1]+.44),.10); d=smin(d,ell(Q,(c.sx[0]*c.w*.97,-.12,.30),(.08,.30,.12)),.07)
        ri=np.minimum(tube(P,[(-.10,.74,.92),(-.34,.60,1.02),(-.46,.40,.98)],.11,.04,True),tube(P,[(.06,.74,.94),(-.14,.58,1.04),(-.20,.42,1.02)],.10,.04,True)); return smin(d,ri,.06),vetas(c,P,26,.2)
    return f
def tome_ropa(c):
    A,B=hexc('#3e5f8a'),hexc('#efe6d2')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.045)+c.fold(P),-c.neck(P,.05),.05); li=smax(smax(t-.012,np.abs(((P[:,1]*3.4)%1)-.5)/3.4-.062,.012),P[:,1]+1.62,.02)
        pe=c.torso(P,.11)+c.fold(P)*.7; pe=smax(pe,smax(P[:,1]+np.where(P[:,2]>0,2.12,2.55),Q[:,0]-.60-.9*np.clip(-2.45-P[:,1],0,1),.06),.05)
        ti=smax(smax(np.abs(c.torso(P,.125))-.035,np.abs(Q[:,0]-.50+.10*(P[:,1]+2.0))-.09,.02),smax(P[:,1]+1.48,-P[:,1]-2.60,.03),.03)
        bo=smax(np.abs(c.torso(P,.15))-.03,np.maximum(np.abs(P[:,0])-.27,np.abs(P[:,1]+2.52)-.19),.04); bo=smax(bo,-P[:,2],.03); z=c.zt(-2.18,.15)-.05
        return [(t,B,2600),(li,hexc('#c8452f'),3200),(pe,A,2400),(ti,A*.92,1000),(bo,A*1.16,600),(*c.uni([(ell(Q,(.48,-2.20,z),(.075,.075,.05)),hexc('#d6a647'))]),300)]
    return f
def tome_tocado(c):
    G,B=hexc('#3f8a55'),hexc('#f2ecdc')
    def f(P):       # gorra de visera, echada hacia atrás
        q=rot(rot(P,(0,.75,0),-.16,0),(0,.75,0),-.10,2); d=ell(q,(0,.66,-.02),(1.03*c.w,.78,1.04)); d=smax(d,-ell(q,(0,.42,-.02),(c.sx[0]*c.w+.03,.84,c.sx[2]+.04)),.03); d=smax(d,.58-q[:,1],.04)
        fr=smax(smax(d-.014,np.abs(q[:,0])-.56+.25*np.clip(q[:,1]-.9,0,1),.02),.30-q[:,2],.02); r=np.hypot(q[:,0]/c.w,(q[:,2]-.55)/1.15); vi=smax(smax(np.abs(q[:,1]-.62+.20*q[:,0]**2+.08*(q[:,2]-1))-.035,r-.92,.04),.80-q[:,2],.04)
        ol=ell(rot(q,(0,1.02,.90),.5,2),(0,1.02,.90),(.13,.19,.10)); return [(smin(d,ell(q,(0,1.44,-.02),(.08,.05,.08)),.03),G,2600),(fr,B,900),(vi,G*.9,1000),(ol,hexc('#6f8133'),300)]
    return f,((-1.5,.2,-1.5),(1.5,1.9,1.8))

PERSONAJES={
 'amparo':dict(skin='#d79a73',hair='#6b4a36',age=0,fem=1,wide=1.06,iris=AZUL,manga='#c4623a',pierna='#4b4038',forma=dict(cheek=.35,jaw=(.64,.60,.62),nose=1.04,sh=1.06),pelo=amparo_pelo,ropa=amparo_ropa,tocado=amparo_tocado),
 'julian':dict(skin='#b87a56',hair='#6f665c',age=0,fem=0,wide=1.02,iris=CLARO,manga='#4f7390',pierna='#4c4a42',ceja=.10,bigote=.10,forma=dict(nose=1.26,jaw=(.60,.66,.62),cheek=.27,ear=1.12),pelo=julian_pelo,ropa=julian_ropa,tocado=julian_tocado),
 'ines':dict(skin='#dda27b',hair='#5a3522',age=0,fem=1,wide=.96,iris=AZUL,manga='#3f6b4a',pierna='#39424f',forma=dict(cheek=.33,jaw=(.55,.61,.59),nose=1.0,sh=1.0),pelo=ines_pelo,ropa=ines_ropa,tocado=ines_tocado),
 'tome':dict(skin='#c98d66',hair='#57402f',age=0,fem=0,wide=1.07,iris=CLARO,manga='#c8452f',pierna='#3e5f8a',ceja=.088,forma=dict(nose=1.18,jaw=(.64,.60,.62),cheek=.32,ear=1.18),pelo=tome_pelo,ropa=tome_ropa,tocado=tome_tocado),
}
