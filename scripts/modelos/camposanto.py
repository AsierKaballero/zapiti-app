"""Familia del Camposanto: Severo, Engracia, Librado, Telmo y Águeda. Altos y delgados, de ojos hundidos y sonrisa amable."""
import numpy as np
from sdf import *
from pelo import raya, rizos, sombrero, vetas
from ropa import *
LUNA=('#454a66','#a3a9c9')
CARA=dict(skull=(.80,1.06,.86),jaw=(.48,.72,.55),jawy=-.60,cheek=.27,eye=.225,sh=.92)

# ---- Severo, enterrador: melena blanca, sombrero de ala ancha con una margarita, levita y bufanda
def severo_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.09)+c.locks(P,20,.022),.54,.14); la=tube(Q,[(.84*c.w,.40,.06),(.95*c.w,-.10,.0),(.92*c.w,-.56,.0),(.80*c.w,-.90,.06)],.13)+c.locks(P,20,.022); nu=ell(P,(0,-.36,-.44),(.94*c.w,.78,.42))+c.locks(P,20,.02); return smax(smin(smin(d,la,.14),nu,.2),P[:,1]-.98,.05),vetas(c,P,24,.08)
    return f
def severo_ropa(c):
    A,B,S=hexc('#3a3a4a'),hexc('#efe8da'),hexc('#8f7ab0')
    def f(P):
        t=camisa(c,P,.04); ch=abierta(c,P,.115,.10,.24,.13); so=solapas(c,P,.16,.10,.24,ancho=.15); bu=smax(np.abs(c.neck(P,.18)+.03*np.sin(P[:,1]*14))-.13,np.abs(P[:,1]+1.50+.12*P[:,2])-.21,.10); z=delante(c,-.34,-2.2,.14); bu=smin(bu,box(rot(P,(-.34,-2.1,z),-.08,2),(-.34,-2.12,z+.03),(.18,.50,.07),.06),.08); ry=smax(bu-.014,np.abs(((P[:,1]+5)*3.2)%1-.5)/3.2-.045,.012)
        return [(t,B,1400),(ch,A,3600),(so,A*.72,1200),(bu,S,2400),(ry,hexc('#f3ead6'),1600),botones(c,P,((.24,-2.72),),'#d8b04e',.13)]
    return f
def severo_tocado(c):
    F=hexc('#2f2f3c')
    def f(P):
        q=rot(rot(P,(0,.75,0),-.07,0),(0,.75,0),.06,2); d,ci=sombrero(c,q,1.56,.78,y=.70,curva=.06,boca=-.02); pe,bo=margarita(q,(.52*c.w,.96,.94),.24,.3,8); return [(d,F,4200),(ci,hexc('#8f7ab0'),900),(pe,hexc('#fdfaf0'),800),(bo,hexc('#f0b93a'),300)]
    return f,((-1.9,.2,-1.8),(1.9,1.8,1.8))

# ---- Engracia, florista: moño bajo con mechón claro, corona de flores y vestido malva con cesta
FLORES=('#e0607a','#f6f0e0','#f0b93a','#9a7ac0','#f09a5a')
def engracia_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.09)+c.locks(P,30,.014),.66,.50); d=smax(d,-(P[:,1]+.46+.5*np.clip(P[:,2],0,1)),.1); mo=ell(P,(0,-.42,-.84),(.48,.40,.34))+.03*np.sin(np.arctan2(P[:,0],P[:,1]+.42)*3+P[:,2]*9); k=vetas(c,P,30,.22); m=np.exp(-((P[:,0]+.34+.25*np.clip(.9-P[:,1],0,2))/.09)**2)*(P[:,2]>.1); return smin(d,mo,.14),k+(hexc('#d5cfd8')-k)*(m*.85)[:,None]
    return f
def engracia_ropa(c):
    A,B=hexc('#8a6aa6'),hexc('#f4ecdf')
    def f(P):
        t=camisa(c,P,.06,.10); cu=smax(np.abs(c.torso(P,.10))-.04,smax(c.neck(P,.52),-P[:,1]-2.0,.05),.05); pu=cu+.022*np.sin(np.arctan2(P[:,0],P[:,2])*26); F=[]
        for i,(x,y) in enumerate(((-.42,-2.36),(-.10,-2.52),(.24,-2.40),(.50,-2.62),(-.28,-2.80),(.10,-2.86))): pe,bo=margarita(P,(x,y,delante(c,x,y,.08)+.01),.13,i*.4,5); F+=[(pe,hexc(FLORES[(i*2+1)%5]),260),(bo,hexc('#f7d774'),120)]
        return [(t,A,3200),(pu,B,2200),*F]
    return f
def engracia_tocado(c):
    def f(P):
        q=rot(P,(0,.5,0),-.28,0); R=[]; B=[]; H=[]
        for i in range(11):
            a=-1.75+i*.35; x=V(np.sin(a)*(c.sx[0]*c.w+.13),.86+.05*(-1)**i,np.cos(a)*(c.sx[2]+.13)); p=rot(q,tuple(x),a,1); pe,bo=margarita(p,tuple(x),.24 if i%2 else .20,i,6); R.append((pe,i%5)); B.append(bo); H.append(ell(rot(p,tuple(x),.9*(-1)**i,2),tuple(x+V(.16,0,-.05)),(.20,.07,.03)))
        return [*[(np.minimum.reduce([d for d,k in R if k==j]),hexc(FLORES[j]),700) for j in range(5)],(np.minimum.reduce(B),hexc('#f7d774'),700),(np.minimum.reduce(H),hexc('#5f8f4a'),900)]
    return f,((-1.4,.2,-.8),(1.4,1.6,1.5))

# ---- Librado, cantero: gorro de papel, barba gris de polvo, mandil de cuero con cincel y maceta
def librado_pelo(c):
    def f(P):
        d=smax(raya(c,P,c.sc(P,.08)+c.locks(P,20,.022),.56,.10),-(P[:,1]+.46),.10); return smax(d,P[:,1]-.95,.05),vetas(c,P,26,.12,'#d8d2c8')
    return f
def librado_ropa(c):
    A,B=hexc('#a9b4b8'),hexc('#7a5436')
    def f(P):
        t=camisa(c,P,.05); ap,ti=peto(c,P,.64,-1.96); z=delante(c,0,-2.4,.155); po=box(P,(0,-2.56,z),(.42,.20,.05),.04); ci=np.minimum(cap(P,(-.20,-2.56,z+.05),(-.20,-2.10,z+.05),.045),box(P,(-.20,-2.06,z+.05),(.075,.05,.04),.01)); ma=np.minimum(cap(P,(.18,-2.56,z+.05),(.18,-2.16,z+.05),.045),box(P,(.18,-2.08,z+.06),(.17,.10,.08),.03)); return [(t,A,3200),(ap,B,2100),(ti,B*.8,800),(po,B*.82,600),(ci,hexc('#cfd6da'),350),(ma,hexc('#8d949c'),350),(*c.collar(P,A*1.06),900)]
    return f
def librado_tocado(c):
    W=hexc('#efe7d2')
    def f(P):   # gorro de papel de periódico
        q=rot(P,(0,.7,0),-.12,0); r=np.sqrt((q[:,0]/(c.sx[0]*c.w+.13))**2+(q[:,2]/(c.sx[2]+.13))**2); d=smax(np.abs(r-1)*.9-.045,np.abs(q[:,1]-.94)-.27,.03); te=smax(np.maximum(r-1,0)*.9-.01,np.abs(q[:,1]-1.18+.10*np.cos(q[:,0]*2.2))-.05,.03); te=np.where(r<1,np.abs(q[:,1]-1.10-.14*np.abs(q[:,0]))-.05,te); d=smin(d,smax(te,r-1.02,.03),.03); vu=smax(np.abs(r-1.07)*.9-.03,np.abs(q[:,1]-.76)-.10,.02)
        li=(np.sin(q[:,1]*46)>.35)&(np.sin(np.arctan2(q[:,0],q[:,2])*9+np.floor(q[:,1]*7.3)*2)>-.5); return [(d,np.where(li[:,None],hexc('#a9a294'),W),5200),(vu,W*.94,1500)]
    return f,((-1.4,.3,-1.4),(1.4,1.6,1.4))

# ---- Telmo, campanillero: rizos negros, capa corta azul y collar de campanillas
def telmo_pelo(c):
    def f(P):
        d=rizos(c,P,.26,7.5,.10); d=raya(c,P,d,.54,.12,0,.08); return smax(d,-(P[:,1]+.52),.10),vetas(c,P,24,.28)
    return f
def telmo_ropa(c):
    A,B,O=hexc('#31486b'),hexc('#f0e6d2'),hexc('#d9a93a')
    def f(P):
        t=camisa(c,P,.05,.06); ca=abierta(c,P,.15,.04,.56,.15); ca=smax(ca,-(P[:,1]+2.66+.05*np.sin(np.arctan2(P[:,0],P[:,2])*12)),.06); ri=smax(np.abs(ca)-.025,np.abs(P[:,1]+2.60)-.045,.02); C=[]; H=[]
        for x,y in ((-.44,-1.94),(-.24,-2.16),(0,-2.25),(.24,-2.16),(.44,-1.94)):
            z=delante(c,x,y,.17)+.05; q=P-V(x,y,z); r=np.hypot(q[:,0],q[:,2]); C.append(smin(smax(r-.055-.05*np.clip(-(q[:,1]-.06)/.16,0,1)**1.5,np.abs(q[:,1]+.02)-.085,.02),sph(P,(x,y-.13,z),.030),.01))
        pts=[(-.62,-1.62,.44),(-.44,-1.84,delante(c,-.44,-1.84,.17)+.04),(0,-2.14,delante(c,0,-2.14,.17)+.04),(.44,-1.84,delante(c,.44,-1.84,.17)+.04),(.62,-1.62,.44)]; return [(t,B,2200),(ca,A,3800),(ri,O,900),(tube(P,pts,.032),hexc('#b5301f'),600),(np.minimum.reduce(C),O,900),(*c.collar(P,B),800)]
    return f
def telmo_tocado(c):
    def f(P):
        x=c.sx[0]*c.w+.20; return [(tor(rot(P,(x,-.30,.12),.5,1),(x,-.30,.12),.09,.022,2),hexc('#d9a93a'),400)]
    return f,((.5,-.6,-.2),(1.5,0,.5))

# ---- Águeda, jardinera: melena lisa muy larga con flequillo, lazo, peto verde y una mariquita
def agueda_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.10)+c.locks(P,34,.010),.46,.02); la=tube(Q,[(.84*c.w,.46,.22),(1.00*c.w,0,.18),(1.04*c.w,-.70,.18),(1.02*c.w,-1.40,.34),(.92*c.w,-2.06,.52)],.19)+c.locks(P,34,.010); nu=ell(P,(0,-.60,-.44),(1.0*c.w,1.30,.46))+c.locks(P,30,.010); return smin(smin(d,la,.18),nu,.22),vetas(c,P,36,.20)
    return f
def agueda_ropa(c):
    A,B=hexc('#f2dcae'),hexc('#56804a')
    def f(P):
        t=camisa(c,P,.05,.07); ry=smax(np.abs(((P[:,1]+5)*3.4)%1-.5)/3.4-.040,t-.010,.008); ap,ti=peto(c,P,.60,-2.06); z=delante(c,0,-2.5,.155); po=box(P,(0,-2.60,z),(.28,.20,.05),.05); pa=np.minimum(cap(P,(.06,-2.54,z+.05),(.06,-2.24,z+.05),.030),ell(P,(.06,-2.14,z+.05),(.075,.13,.04))); m=V(.46,-1.98,delante(c,.46,-1.98,.14)+.02); mq=ell(P,tuple(m),(.085,.10,.06)); mc=np.minimum(ell(P,tuple(m+V(0,.10,0)),(.05,.04,.045)),np.minimum.reduce([sph(P,tuple(m+V(x,y,.05)),.022) for x,y in ((-.035,.02),(.035,.02),(-.035,-.045),(.035,-.045))]))
        return [(t,A,2800),(ry,hexc('#c8643c'),1800),(ap,B,2100),(ti,B*.84,800),(po,B*.84,500),(pa,hexc('#cfd6da'),300),(mq,hexc('#d8352a'),260),(mc,hexc('#2a1a1c'),260)]
    return f
def agueda_tocado(c):
    def f(P):
        n=V(.52*c.w,1.04,.52); la=smin(ell(P,tuple(n),(.11,.10,.09)),np.minimum(ell(rot(P,tuple(n),.5,2),tuple(n+V(.24,0,0)),(.22,.13,.08)),ell(rot(P,tuple(n),-.5,2),tuple(n+V(-.24,0,0)),(.22,.13,.08))),.04); return [(la,hexc('#c8643c'),900)]
    return f,((-.3,.6,.1),(1.3,1.5,1.0))

PERSONAJES={
 'severo':dict(skin='#dcb49a',hair='#ebe8e4',age=1,fem=0,wide=.96,iris=LUNA,manga='#3a3a4a',pierna='#2f2f3c',ceja=.085,forma=dict(CARA,nose=1.22,ear=1.15),pelo=severo_pelo,ropa=severo_ropa,tocado=severo_tocado),
 'engracia':dict(skin='#e2bba2',hair='#2f2a36',age=0,fem=1,wide=.95,iris=LUNA,manga='#8a6aa6',pierna='#54466a',forma=dict(CARA,nose=1.06),pelo=engracia_pelo,ropa=engracia_ropa,tocado=engracia_tocado),
 'librado':dict(skin='#d3a98d',hair='#8b8680',age=0,fem=0,wide=.99,iris=LUNA,manga='#a9b4b8',pierna='#5a5f63',ceja=.085,bigote=.09,barba=.18,forma=dict(CARA,nose=1.18,sh=.98),pelo=librado_pelo,ropa=librado_ropa,tocado=librado_tocado),
 'telmo':dict(skin='#dfb69c',hair='#28242e',age=0,fem=0,wide=.93,iris=LUNA,manga='#31486b',pierna='#3a3f4a',ceja=.070,forma=dict(CARA,nose=1.10,ear=1.15),pelo=telmo_pelo,ropa=telmo_ropa,tocado=telmo_tocado),
 'agueda':dict(skin='#e4bfa6',hair='#2b2630',age=0,fem=1,wide=.92,iris=LUNA,manga='#f2dcae',pierna='#56804a',forma=dict(CARA,nose=1.0),pelo=agueda_pelo,ropa=agueda_ropa,tocado=agueda_tocado),
}
