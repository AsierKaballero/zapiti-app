"""Familia del Corral: Petra, Gervasio, Pilar, Quica y Ramiro. Pelo cobrizo de punta y nariz pequeña y afilada."""
import numpy as np
from sdf import *
from pelo import raya, sombrero, vetas
from ropa import *
GRANO=('#6b3b16','#c98430')
CARA=dict(nose=.80,cheek=.34,jaw=(.60,.54,.60),jawy=-.44,eye=.245)

def puntas(c,P,sitios,largo=.5,r=.20,k=.10):   # mechones tiesos desde la coronilla: (ángulo, altura, fondo)
    E=[]
    for a,h,z in sitios: o=V(np.sin(a)*.62*c.w,.20+h*c.sx[1]*.82,z); u=V(np.sin(a)*1.0,np.cos(a)*.9+.12,z*.35); u=u/np.linalg.norm(u); E.append(cap(P,o,o+u*(largo+.28),r,.015))
    d=E[0]
    for e in E[1:]: d=smin(d,e,k)
    return d
def cresta(c,P,largo): return puntas(c,P,[(a,1-.38*abs(a),z) for z,A in ((.34,(-.95,-.5,-.1,.32,.75,1.1)),(-.10,(-1.15,-.65,-.2,.25,.7,1.2)),(-.5,(-.8,-.2,.4,.9))) for a in A],largo)

# ---- Petra, gallinera: pelo cobrizo con canas saliendo del pañuelo rojo, toquilla y mandil de cuadros
def petra_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.08)+c.locks(P,22,.02),.62,.36); d=smax(d,-(P[:,1]+.40),.1); fl=puntas(c,P,[(a,.86-.30*abs(a),.52) for a in (-.9,-.45,0,.45,.9)],.24,.17,.08); return smin(d,fl,.08),vetas(c,P,24,.14,'#efe2d2')
    return f
def petra_ropa(c):
    A,B,T=hexc('#f6ecd8'),hexc('#3f6f8c'),hexc('#c9762e')
    def f(P):
        t=camisa(c,P,.05,.06); ap,ti=peto(c,P,.58,-2.20); return [(t,A,2600),(ap,B,1800),(cuadros(c,P,ap,3.2,.018),hexc('#f6ecd8'),1600),(chal(c,P,.16,-2.44,.62),T,3400),(*c.collar(P,A),700)]
    return f
def petra_tocado(c):
    R=hexc('#cf3a2c')
    def f(P):   # pañuelo atado arriba: las puntas hacen de cresta
        q=rot(P,(0,.4,0),-.22,0); d=ell(q,(0,.26,-.08),(c.sx[0]*c.w+.17,c.sx[1]+.15,c.sx[2]+.18))+.014*np.sin(q[:,0]*8+q[:,2]*6); d=smax(d,-ell(q,(0,.20,-.04),(c.sx[0]*c.w+.08,c.sx[1]+.06,c.sx[2]+.09)),.03); d=smax(d,q[:,2]-.60+.16*np.abs(q[:,0]),.05); d=smax(d,-(q[:,1]-.02),.05); n=V(0,1.36,.34)
        nu=smin(ell(P,n,(.15,.13,.13)),np.minimum.reduce([cap(P,n,n+V(x,y,.04),.09,.13) for x,y in ((-.34,.28),(0,.40),(.34,.28))]),.05); lu=np.minimum.reduce([sph(q,(np.sin(a)*(c.sx[0]*c.w+.17)*np.cos(h),.26+np.sin(h)*(c.sx[1]+.15),np.cos(a)*(c.sx[2]+.18)*np.cos(h)-.08),.055) for a,h in ((1.5,.5),(-1.5,.5),(1.25,.95),(-1.25,.95),(1.9,.8),(-1.9,.8),(2.6,.5),(-2.6,.5),(3.1,.9),(.75,1.2),(-.75,1.2))]); return [(smin(d,nu,.05),R,3800),(lu,hexc('#f8ead0'),900)]
    return f,((-1.4,-.1,-1.4),(1.4,2.0,1.0))

# ---- Gervasio, criador: cresta cobriza de punta a punta, patillas, camisa de cuadros y chaleco de plumas
def gervasio_pelo(c):
    def f(P):
        d=smax(raya(c,P,c.sc(P,.06)+c.locks(P,18,.02),.62,.20),-(P[:,1]+.40),.1); cr=puntas(c,P,[(s*.10,1.02,z) for z,s in ((.52,1),(.28,-1),(.02,1),(-.26,-1),(-.52,1))],.58,.25,.12); pa=ell(c.M(P),(c.sx[0]*c.w*.94,-.34,.34),(.10,.48,.22))+.03*np.sin(P[:,1]*20); return smin(smin(d,cr,.12),pa,.08),vetas(c,P,24,.24)
    return f
def gervasio_ropa(c):
    A,B,L=hexc('#e9dcc0'),hexc('#8a4a2c'),hexc('#c8452f')
    def f(P):
        t=camisa(c,P,.05); ch=abierta(c,P,.13,.20,.24,.18,.90); a=np.arctan2(P[:,0],P[:,2]); es=ch-.030*np.abs(np.sin(a*9+(np.floor(P[:,1]*4.5)%2)*1.57))*(1-((P[:,1]*4.5)%1)); k=rayas3(P); return [(t,A,2600),(cuadros(c,P,t,2.4,.020),L,2200),(es,k,4200),(*c.collar(P,A),800),botones(c,P,((0,-2.2),(0,-2.5)),'#8a4a2c')]
    return f
def rayas3(P):
    K=[hexc(x) for x in ('#9c5a30','#7a3f22','#c98a4a')]; i=(np.floor(P[:,1]*4.5)%3).astype(int); return np.stack(K)[i]
def gervasio_tocado(c):
    def f(P):   # una pluma tras la oreja
        x=c.sx[0]*c.w+.14; d=tube(P,[(x,.02,.16),(x+.10,.46,.04),(x+.06,.92,-.10)],.085,.05,True)+.014*np.sin(P[:,1]*34); return [(d,hexc('#f4ead6'),700),(cap(P,(x-.01,-.14,.20),(x+.08,.5,.03),.022),hexc('#8a4a2c'),250)]
    return f,((.6,-.4,-.5),(1.6,1.3,.6))

# ---- Pilar, huevera: puntas cortas con una cinta amarilla, blusa azul y mandil con huevos
def pilar_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.10)+c.locks(P,24,.02),.60,.34); Q=c.M(P); la=np.minimum.reduce([cap(Q,(.86*c.w,y+.14,.18),(1.24*c.w,y-.16,.24),.20,.02) for y in (.16,-.14,-.44)]); d=smin(smin(d,cresta(c,P,.24),.10),la,.10); return smax(d,-(P[:,1]+.92),.06),vetas(c,P,26,.22)
    return f
def pilar_ropa(c):
    A,B=hexc('#4f86a8'),hexc('#f8efdb')
    def f(P):
        t=camisa(c,P,.05,.09); ap,ti=peto(c,P,.64,-2.02); E=[]
        for x,y,k in ((-.30,-2.36,'#e6b98c'),(.02,-2.30,'#fdf8ec'),(.32,-2.38,'#cf9460'),(-.14,-2.70,'#fdf8ec'),(.18,-2.68,'#e6b98c')): E.append((ell(P,(x,y,delante(c,x,y,.155)+.01),(.105,.135,.06)),hexc(k)))
        ni=smax(ell(P,(.02,-2.86,delante(c,0,-2.8,.15)),(.56,.16,.10)),-9+0*P[:,0],.01)+.014*np.sin(P[:,0]*40+P[:,1]*20); return [(t,A,3000),(volante(c,P,.14,11),B,1100),(ap,B,1900),(ti,B*.92,700),*[(d,k,260) for d,k in E],(ni,hexc('#d9a94c'),700)]
    return f
def pilar_tocado(c):
    Y=hexc('#f0c23a')
    def f(P):
        q=rot(P,(0,.3,0),-.24,0); d=smax(np.abs(ell(q,(0,.20,-.03),(c.sx[0]*c.w+.16,c.sx[1]+.17,c.sx[2]+.16)))-.050,np.abs(q[:,2]-.34)-.11,.04); d=smax(d,-(q[:,1]-.10),.05); pe=ell(c.M(P),(c.sx[0]*c.w+.20,-.52,.30),(.075,.105,.075)); return [(d,Y,1900),(pe,hexc('#fdf8ec'),400)]
    return f,((-1.4,-.8,-.5),(1.4,1.7,1.3))

# ---- Quica, cocinera: gorro alto, puntas que se escapan y chaquetilla cruzada con pañuelo
def quica_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.09)+c.locks(P,24,.02),.56,.30); Q=c.M(P); la=np.minimum.reduce([cap(Q,(.84*c.w,y+.14,.22),(1.20*c.w,y-.06,.34),.18,.02) for y in (.34,.08,-.18)]); nu=ell(P,(0,-.28,-.62),(.52,.40,.40))+c.locks(P,18,.02); return smax(smin(smin(d,la,.10),nu,.15),P[:,1]-.90,.05),vetas(c,P,26,.24)
    return f
def quica_ropa(c):
    A,R=hexc('#faf6ec'),hexc('#d8452f')
    def f(P):
        t=camisa(c,P,.07,.06); so=smax(np.abs(P[:,0]-.34-.14*(P[:,1]+2.2))-.018,smax(t-.02,-P[:,2],.02),.012); z=delante(c,-.55,-2.2,.10); ma=smin(cap(P,(-.56,-2.52,z+.03),(-.56,-2.16,z+.03),.028),ell(P,(-.56,-2.10,z+.03),(.10,.14,.05)),.03); return [(t,A,3600),(so,R,500),(panuelo(c,P),R,1700),(ma,hexc('#a8703a'),350),botones(c,P,[(x,y) for x in (.10,.50) for y in (-1.98,-2.26,-2.54)],'#d8452f',.08)]
    return f
def quica_tocado(c):
    W=hexc('#fcf9f0')
    def f(P):
        q=rot(rot(P,(0,.7,0),-.10,0),(0,.7,0),.08,2); a=np.arctan2(q[:,0],q[:,2]); r=np.hypot(q[:,0]/c.w,q[:,2]); R=c.sx[2]+.12; ba=smax(np.abs(r-R)-.05,np.abs(q[:,1]-.84)-.20,.04); gl=ell(q,(0,1.44,0),(1.16*c.w,.54,1.16))-.045*np.abs(np.sin(a*6)); gl=smax(gl,-(q[:,1]-.98),.08); return [(smin(ba,gl,.10),W,4400),(smax(np.abs(r-R-.045)-.02,np.abs(q[:,1]-.72)-.035,.01),hexc('#d8452f'),800)]
    return f,((-1.5,.4,-1.5),(1.5,2.2,1.5))

# ---- Ramiro, feriante de aves: bombín con una pluma roja, chaleco mostaza y corbata de gallo
def ramiro_pelo(c):
    def f(P):
        Q=c.M(P); d=raya(c,P,c.sc(P,.09)+c.locks(P,22,.024),.56,.16); la=np.minimum.reduce([cap(Q,(.84*c.w,y+.10,.10),(1.22*c.w,y+.02,.14),.20,.02) for y in (.36,.06,-.22)]); fl=puntas(c,P,[(a,.70,.60) for a in (-.6,-.2,.2,.6)],.16,.15,.08); d=smin(smin(d,la,.10),fl,.08); return smax(smax(d,-(P[:,1]+.46),.08),P[:,1]-.92,.05),vetas(c,P,26,.24)
    return f
def ramiro_ropa(c):
    A,B,T=hexc('#dfe7ea'),hexc('#d09a2c'),hexc('#8e2f3a')
    def f(P):
        t=camisa(c,P,.05); ch=abierta(c,P,.105,.0,.46,.18,.86); z=lambda y:delante(c,0,y,.06)+.05; co=smin(ell(P,(0,-1.66,.66),(.13,.11,.09)),cap(P,(0,-1.78,z(-1.8)),(0,-2.44,z(-2.4)),.10,.17),.04); ga=smin(ell(P,(0,-2.28,z(-2.28)+.13),(.09,.075,.03)),ell(P,(.07,-2.20,z(-2.2)+.13),(.045,.05,.03)),.03); ca=tube(P,[(.10,-2.76,delante(c,.1,-2.76,.13)),(.34,-2.88,delante(c,.34,-2.88,.14)),(.58,-2.66,delante(c,.58,-2.66,.13))],.022)
        return [(t,A,2800),(ch,B,2600),(*c.collar(P,A*1.02),800),(co,T,700),(ga,hexc('#f0c23a'),300),(ca,hexc('#f0d68a'),300),botones(c,P,((0,-2.68),(0,-2.90)),'#8e2f3a',.11)]
    return f
def ramiro_tocado(c):
    F=hexc('#5a3a2c')
    def f(P):   # bombín
        q=rot(rot(P,(0,.7,0),-.08,0),(0,.7,0),-.12,2); r=np.hypot(q[:,0]/c.w,q[:,2]); a=np.arctan2(q[:,0],q[:,2]); co=ell(q,(0,.78,0),(1.06*c.w,.72,1.08)); co=smax(co,-ell(q,(0,.66,0),(.97*c.w,.68,.99)),.03); co=smax(co,.72-q[:,1],.04); al=smax(np.abs(q[:,1]-.74-.16*np.abs(np.sin(a))*np.clip(r-1,0,1)*2)-.05,r-1.34,.05); al=smax(al,.97-r,.03); ci=smax(np.abs(co)-.03,np.abs(q[:,1]-.88)-.09,.02)
        x=-1.0*c.w; pl=np.minimum(tube(q,[(x,.86,.34),(x-.20,1.34,.20),(x-.10,1.78,.0)],.11,.04,True),tube(q,[(x,.86,.26),(x-.34,1.22,.04),(x-.42,1.56,-.2)],.09,.04,True))+.014*np.sin(q[:,1]*34); return [(smin(co,al,.06),F,4000),(ci,hexc('#d09a2c'),900),(pl,hexc('#d8452f'),900)]
    return f,((-1.8,.3,-1.5),(1.6,2.0,1.5))

PERSONAJES={
 'petra':dict(skin='#e3a683',hair='#c98258',age=1,fem=1,wide=1.06,iris=GRANO,manga='#f6ecd8',pierna='#3f6f8c',ceja=.05,forma=dict(CARA,sh=1.03),pelo=petra_pelo,ropa=petra_ropa,tocado=petra_tocado),
 'gervasio':dict(skin='#dc9a74',hair='#b3541f',age=0,fem=0,wide=1.08,iris=GRANO,manga='#e9dcc0',pierna='#5b4a38',ceja=.085,forma=dict(CARA,nose=.90,ear=1.1,sh=1.14),pelo=gervasio_pelo,ropa=gervasio_ropa,tocado=gervasio_tocado),
 'pilar':dict(skin='#e8ae8a',hair='#c0622a',age=0,fem=1,wide=1.03,iris=GRANO,manga='#4f86a8',pierna='#4a5f6b',forma=dict(CARA,sh=1.02),pelo=pilar_pelo,ropa=pilar_ropa,tocado=pilar_tocado),
 'quica':dict(skin='#ebb592',hair='#c4682c',age=0,fem=1,wide=1.08,iris=GRANO,manga='#faf6ec',pierna='#3d4650',forma=dict(CARA,cheek=.36,sh=1.02),pelo=quica_pelo,ropa=quica_ropa,tocado=quica_tocado),
 'ramiro':dict(skin='#e2a47e',hair='#bd5a22',age=0,fem=0,wide=1.0,iris=GRANO,manga='#dfe7ea',pierna='#5a3a2c',ceja=.075,forma=dict(CARA,nose=.88,ear=1.2,sh=1.04),pelo=ramiro_pelo,ropa=ramiro_ropa,tocado=ramiro_tocado),
}
