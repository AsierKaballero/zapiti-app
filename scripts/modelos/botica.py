"""Familia de la Botica: Hipólito, Aurelia, Celso, Blanca y Simón. Cara alargada, piel pálida y cejas finas."""
import numpy as np
from sdf import *
from pelo import raya, vetas
from ropa import *
VIDRIO=('#3f5566','#93b0bf')
CARA=dict(skull=(.80,1.04,.86),jaw=(.50,.68,.56),jawy=-.56,cheek=.26)

# ---- Hipólito, boticario: calva con dos mechones blancos, monóculo, bata y chaleco verde
def hipolito_pelo(c):
    def f(P):
        Q=c.M(P); d=ell(Q,(c.sx[0]*c.w*.98,.20,-.22),(.30,.50,.56))+.05*np.sin(P[:,1]*9+P[:,2]*7)+c.locks(P,16,.03); nu=smax(c.sc(P,.10)+c.locks(P,16,.03),np.maximum(P[:,1]-.30,P[:,2]+.15),.1); pi=ell(rot(Q,(1.05*c.w,.46,-.24),-.6,2),(1.12*c.w,.50,-.24),(.16,.34,.30)); return smax(smin(smin(d,nu,.12),pi,.14),-(P[:,1]+.50),.1),vetas(c,P,22,.07)
    return f
def hipolito_ropa(c):
    A,B,G=hexc('#f4f2ea'),hexc('#3f7a62'),hexc('#d9dfe0')
    def f(P):
        t=camisa(c,P,.04); ch=abierta(c,P,.085,.0,.30,.14); ba=abierta(c,P,.13,.28,.20,.16); so=solapas(c,P,.18,.28,.20); z=delante(c,.60,-2.3,.15); po=box(P,(.62,-2.52,z-.02),(.18,.17,.05),.04); tu=cap(P,(.60,-2.46,z+.02),(.60,-2.14,z+.02),.055); li=cap(P,(.60,-2.46,z+.02),(.60,-2.30,z+.02),.062)
        return [(t,hexc('#e8dfca'),1800),(ch,B,1800),(ba,A,3400),(so,G,1200),(po,G,400),(tu,hexc('#cfe2e6'),250),(li,hexc('#4f9a6a'),250),(pajarita(c,P),hexc('#8e2f3a'),700),botones(c,P,((0,-2.35),(0,-2.65)),'#d8b04e',.085)]
    return f
def hipolito_tocado(c):
    O=hexc('#c99a35')
    def f(P):   # monóculo con cadenilla y perilla blanca
        m=V(c.ex,c.ey,c.ez+c.er+.06); ar=tor(P,tuple(m),.285,.036,2); pts=[m+V(.26,-.10,0),(c.sx[0]*c.w*.92,-.52,.72),(c.sx[0]*c.w*.86,-1.10,.62),(.70,-1.80,.72)]; ca=tube(P,[tuple(x) for x in pts],.028); z=c.zf(0,c.jy-.40); pe=smin(ell(P,(0,c.jy-.48,z-.02),(.15,.26,.12)),cap(P,(0,c.jy-.6,z-.02),(.02,c.jy-.88,z+.04),.09,.02),.08)+.012*np.sin(P[:,0]*40)
        return [(np.minimum(ar,ca),O,1000),(pe,c.hair*.97,700)]
    return f,((-1.3,-2.2,.2),(1.3,.8,1.6))

# ---- Aurelia, herbolaria: moño rubio ceniza con ramitas, blusa crema y chal verde salvia
def aurelia_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.09)+c.locks(P,30,.014),.66,.46,.10); d=smax(d,-(P[:,1]+.44+.5*np.clip(P[:,2],0,1)),.1); mo=ell(P,(.05,1.30,-.24),(.44,.36,.42))+.035*np.sin(np.arctan2(P[:,0],P[:,2]+.24)*3+P[:,1]*12); me=tube(c.M(P),[(.76*c.w,.34,.50),(.90*c.w,-.14,.46),(.84*c.w,-.50,.52)],.055,.03,True); return smin(smin(d,mo,.10),me,.06),vetas(c,P,30,.14,'#d8cdb8')
    return f
def aurelia_ropa(c):
    A,S=hexc('#f3ead6'),hexc('#7d9a78')
    def f(P):
        q=chal(c,P); z=delante(c,0,-2.5,.18); br=ell(P,(0,-2.50,z+.03),(.13,.16,.07)); ho=np.minimum(ell(rot(P,(0,-2.5,z),.6,2),(.17,-2.5,z+.04),(.17,.07,.04)),ell(rot(P,(0,-2.5,z),-.6,2),(-.17,-2.5,z+.04),(.17,.07,.04))); return [(camisa(c,P,.05,.09),A,3000),(volante(c,P),A*1.02,1200),(q,S,3600),(ho,hexc('#4f7a3c'),350),(br,hexc('#c9a13c'),300)]
    return f
def aurelia_tocado(c):
    def f(P):   # romero y manzanilla prendidos del moño
        R=[]; 
        for s,a in ((1,.9),(1,.45),(1,1.35)):
            b=V(.30,1.24,.14); u=V(np.sin(a),np.cos(a),.10); R.append(cap(P,b,b+u*.66,.022)); R+=[ell(rot(P,tuple(b+u*(.16+.10*i)),-a+.8*(-1)**i,2),tuple(b+u*(.16+.10*i)),(.10,.030,.035)) for i in range(6)]
        pe,bo=zip(*[margarita(P,x,.15,k) for x,k in (((-.34,1.20,.20),.2),((-.10,1.06,.52),.5),((-.56,1.00,.34),.0))]); return [(np.minimum.reduce(R),hexc('#5f8a4c'),1800),(np.minimum.reduce(pe),hexc('#fbf7ea'),1300),(np.minimum.reduce(bo),hexc('#e9b93a'),350)]
    return f,((-.95,.75,-.1),(1.2,2.1,.95))

# ---- Celso, practicante: pelo peinado a raya, bigotito, casaca azul cruzada y maletín al hombro
def celso_pelo(c):
    def f(P):
        d=c.sc(P,.10)+.016*np.sin(P[:,1]*14-P[:,0]*9)+c.locks(P,20,.010); d=raya(c,P,d,.60,.24,-.34,.10); cr=np.abs(P[:,0]+.34+.10*(P[:,2]-.3))-.022; d=smax(d,-smax(cr,.55-P[:,1],.02),.03); d=smax(d,-(P[:,1]+.42),.10); return smin(d,ell(c.M(P),(c.sx[0]*c.w*.97,-.14,.26),(.07,.32,.10)),.07),vetas(c,P,28,.16)
    return f
def celso_ropa(c):
    A,L=hexc('#7fa6bd'),hexc('#8a5a34')
    def f(P):
        t=camisa(c,P,.07); so=smax(np.abs(P[:,0]-.30-.10*(P[:,1]+2.2))-.016,smax(t-.02,-P[:,2],.02),.012); cu=smax(np.abs(c.neck(P,.11))-.055,np.abs(P[:,1]+1.50+.08*P[:,2])-.15,.05); ba=banda(c,P); z=delante(c,.56,-2.66,.18); ma=box(rot(P,(.56,-2.7,z),.10,2),(.56,-2.80,z),(.36,.26,.11),.07); cz=np.minimum(box(P,(.56,-2.78,z+.12),(.14,.045,.02),.01),box(P,(.56,-2.78,z+.12),(.045,.14,.02),.01)); cz2=ell(P,(.56,-2.78,z+.10),(.20,.20,.04))
        return [(t,A,3400),(so,A*.72,500),(cu,A*.90,900),(smin(ba,ma,.03),L,1600),(cz2,hexc('#f6f0e2'),300),(cz,hexc('#4f9a6a'),300),botones(c,P,[(x,y) for x in (.14,.44) for y in (-1.92,-2.22)],'#f0eadb',.08)]
    return f
def celso_tocado(c):
    def f(P): return [(smin(ell(P,(-.62*c.w,.94,.62),(.10,.05,.08)),ell(P,(-.55*c.w,.98,.64),(.05,.04,.05)),.03),hexc('#8a5a34'),300)]
    return f,((-.9,.8,.4),(-.3,1.15,.85))

# ---- Blanca, farmacéutica: melena lisa con flequillo y diadema, bata blanca y bolígrafos
def blanca_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.11)+c.locks(P,34,.010),.50,.10); la=tube(Q,[(.84*c.w,.46,.26),(.99*c.w,0,.20),(1.02*c.w,-.50,.22),(.94*c.w,-.96,.32)],.20)+c.locks(P,34,.010); nu=ell(P,(0,-.34,-.38),(1.0*c.w,.84,.52))+c.locks(P,30,.010); d=smin(smin(d,la,.18),nu,.22); return smax(d,-(P[:,1]+1.06),.06),vetas(c,P,36,.14)
    return f
def blanca_ropa(c):
    A,B=hexc('#f7f5ee'),hexc('#4f9a86')
    def f(P):
        t=camisa(c,P,.04,.09); ba=abierta(c,P,.11,.20,.26,.14); so=solapas(c,P,.155,.20,.26); z=delante(c,.56,-2.3,.13); po=box(P,(.58,-2.48,z-.02),(.20,.17,.05),.04); bo=[(cap(P,(x,-2.44,z+.03),(x,-2.14,z+.03),.030),hexc(k)) for x,k in ((.50,'#c8452f'),(.60,'#31628c'),(.70,'#3f8a55'))]; pl=box(P,(-.56,-2.20,delante(c,-.56,-2.2,.13)),(.19,.085,.03),.02)
        return [(t,B,2200),(ba,A,3600),(so,A*.90,1200),(po,A*.90,400),*[(d,k,200) for d,k in bo],(pl,hexc('#e0ac3c'),250)]
    return f
def blanca_tocado(c):
    def f(P):
        q=rot(P,(0,.3,0),-.30,0); d=smax(np.abs(ell(q,(0,.20,-.03),(c.sx[0]*c.w+.15,c.sx[1]+.16,c.sx[2]+.15)))-.040,np.abs(q[:,2]-.10)-.085,.04); return [(smax(d,-(q[:,1]-.10),.05),hexc('#4f9a86'),1500)]
    return f,((-1.3,0,-1.0),(1.3,1.7,1.1))

# ---- Simón, perfumista: tupé hacia atrás, chaqueta violeta, fular y una flor en el ojal
def simon_pelo(c):
    def f(P):
        d=c.sc(P,.10)+.03*np.sin(P[:,0]*15+np.sin(P[:,2]*4)); tu=ell(rot(P,(0,1.02,.34),-.35,0),(0,1.08,.30),(.66*c.w,.34,.58))+.035*np.sin(P[:,0]*15+np.sin(P[:,2]*4)); d=smin(d,tu,.16); d=raya(c,P,d,.66,.30,0,.10); return smax(d,-(P[:,1]+.40),.10),vetas(c,P,26,.24)
    return f
def simon_ropa(c):
    A,B=hexc('#6d4a86'),hexc('#f4e7d4')
    def f(P):
        t=camisa(c,P,.04); ch=abierta(c,P,.11,.16,.26,.14); so=solapas(c,P,.155,.16,.26,ancho=.15); fu=smax(np.abs(c.neck(P,.14)+.028*np.sin(P[:,1]*15))-.10,np.abs(P[:,1]+1.52+.12*P[:,2])-.18,.09); fu=smin(fu,cap(P,(.02,-1.66,.66),(.05,-2.20,delante(c,.05,-2.2,.10)),.15,.20),.08)+.010*np.sin(P[:,0]*30); z=delante(c,.52,-2.05,.19); pe,bo=margarita(P,(.56,-2.02,z+.04),.17,.2,6)
        return [(t,B,1400),(ch,A,3600),(so,A*.74,1300),(fu,hexc('#d88aa0'),2000),(pe,hexc('#f6f0fb'),500),(bo,hexc('#e9b93a'),250)]
    return f
def simon_tocado(c):
    def f(P):   # pendiente y frasquito colgado
        x=c.sx[0]*c.w+.13; return [(sph(P,(x,-.28,.10),.055),hexc('#e2b23a'),250)]
    return f,((.5,-.6,-.2),(1.3,0,.5))

PERSONAJES={
 'hipolito':dict(skin='#ecc6a8',hair='#f1eee6',age=1,fem=0,wide=.98,iris=VIDRIO,manga='#f4f2ea',pierna='#4a4f55',ceja=.045,bigote=.055,forma=dict(CARA,nose=1.24,sh=1.0),pelo=hipolito_pelo,ropa=hipolito_ropa,tocado=hipolito_tocado),
 'aurelia':dict(skin='#efcaae',hair='#b79a72',age=0,fem=1,wide=.98,iris=VIDRIO,manga='#f3ead6',pierna='#5d6f58',ceja=.032,forma=dict(CARA,nose=1.04,sh=.98),pelo=aurelia_pelo,ropa=aurelia_ropa,tocado=aurelia_tocado),
 'celso':dict(skin='#eac3a5',hair='#5a4630',age=0,fem=0,wide=.99,iris=VIDRIO,manga='#7fa6bd',pierna='#3d4f60',ceja=.045,bigote=.045,forma=dict(CARA,nose=1.10,ear=1.15,sh=1.02),pelo=celso_pelo,ropa=celso_ropa,tocado=celso_tocado),
 'blanca':dict(skin='#f0cdb4',hair='#8a6a48',age=0,fem=1,wide=.95,iris=VIDRIO,manga='#f7f5ee',pierna='#3f6f66',ceja=.032,forma=dict(CARA,nose=.96,sh=.96),pelo=blanca_pelo,ropa=blanca_ropa,tocado=blanca_tocado),
 'simon':dict(skin='#edc8ab',hair='#a07a4c',age=0,fem=0,wide=.95,iris=VIDRIO,manga='#6d4a86',pierna='#3c3548',ceja=.045,forma=dict(CARA,nose=1.04,sh=.98),pelo=simon_pelo,ropa=simon_ropa,tocado=simon_tocado),
}
