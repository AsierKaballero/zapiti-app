"""Prendas sueltas que se combinan entre sí: cada una es una fila de PRENDAS, por su sitio y su nombre, hecha sobre el mismo maniquí que los
atuendos. La app las viste por capas y a medida (`src/escena/atuendo.ts`): camisa, lo de encima, complementos y joyas. Los complementos y las
joyas se hacen como si fueran sobre la camisa lisa: la app los saca hacia fuera si debajo hay algo más grueso.
`python prendas.py hat-boina` rehace solo las que se digan; sin nombres, todas."""
import sys,numpy as np
from multiprocessing import Pool
from sdf import *
from ropa import *
from ropa import camisa as _camisa
from pelo import sombrero
import atuendos as A_
from atuendos import _eje,_hojas,_gorra,_corbata

def capas(f,cuales): return lambda c:(lambda g:lambda P:[L for i,L in enumerate(g(P)) if i in cuales])(f(c))   # parte de un atuendo
ORO,PLATA=hexc('#f0c04a'),hexc('#eef1f3')
def bajo_recto(P,d,y=-3.80): return smax(d,y-P[:,1],.04)   # que acabe derecho sobre el pantalón
def camisa(c,P,g=.05,escote=.05): return bajo_recto(P,_camisa(c,P,g,escote),-3.86)
def _vuelta(P): return np.arctan2(P[:,0],P[:,2]+.12)
def _clavel(P,n,r=.125): q=P-n; a=np.arctan2(q[:,1],q[:,0]); return np.linalg.norm(q/V(1,1,.8),axis=1)-r-.022*np.sin(a*9+np.linalg.norm(q[:,:2],axis=1)*40)

# ---- Sombreros
def boina(c):
    T=hexc('#2c3550')
    def f(P):
        q=_eje(P,-.10,-.16); d=ell(q,(.10,.98,-.04),(1.24,.33,1.24))+.012*np.sin(np.arctan2(q[:,0],q[:,2])*6+q[:,1]*4); d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]+.02,.62,c.sx[2]+.02)),.05)
        ci=smax(np.abs(np.hypot(q[:,0]/c.sx[0],(q[:,2]+.02)/c.sx[2])-1.02)-.05,np.abs(q[:,1]-.72)-.10,.04); return [(smin(d,ci,.06),T,3400),(cap(q,(.10,1.28,-.04),(.13,1.44,-.02),.035,.028),T*.8,200)]
    return f,((-1.5,.2,-1.5),(1.6,1.7,1.5))
def visera(c):
    def f(P):
        L,q=_gorra(c,P,hexc('#8b8f7c')); d=L[0][0]; raya=smax(np.minimum(np.abs(((q[:,0]+4)*2.7)%1-.5),np.abs(((q[:,2]+4)*2.7)%1-.5))/2.7-.016,d-.010,.008); return [*L,(raya,hexc('#5b4a38'),2600)]
    return f,((-1.5,.2,-1.4),(1.5,1.5,1.7))
def margaritas(c):
    def f(P):
        q=_eje(P,-.04,.08); r=np.hypot(q[:,0],q[:,2]); d,ci=sombrero(c,q,1.66,.56,y=.68,curva=.06,boca=.10); s=1+.10*np.sin(r*58)*(r>1)+.08*np.sin(q[:,1]*60)*(r<=1); pe,bo=[],[]
        for x,y,z,k in ((-.62,.92,.80,.19),(-.34,.90,.96,.15),(-.84,.90,.52,.15)): a,b=margarita(q,(x,y,z),k,k*9,7); pe.append(a); bo.append(b)
        ho=_hojas(q,(((-.48,.84,.96),1.2),((-.80,.84,.70),-1.1),((-.20,.86,1.02),-1.3)),(.07,.15,.04))
        return [(d,hexc('#ecd08a')[None]*np.clip(s,0,1.2)[:,None],4400),(ci,hexc('#4f7a9a'),900),(np.minimum.reduce(pe),hexc('#fdfaf1'),1100),(np.minimum.reduce(bo),hexc('#f0b93a'),300),(ho,hexc('#6f9440'),500)]
    return f,((-1.95,.2,-1.95),(1.95,1.6,1.95))
def pamela(c):
    def f(P):
        q=_eje(P,-.10,-.10); d,ci=sombrero(c,q,1.90,.52,y=.68,curva=.03,boca=.02); d=d+.02*np.sin(np.arctan2(q[:,0],q[:,2])*5)*np.clip(np.hypot(q[:,0],q[:,2])-1.1,0,1)
        x=V(.90,.88,.50); la=smin(ell(rot(q,tuple(x),.7,2),tuple(x+V(.10,.17,0)),(.11,.23,.12)),ell(rot(q,tuple(x),-.7,2),tuple(x+V(.10,-.17,0)),(.11,.23,.12)),.03); la=smin(la,sph(q,tuple(x+V(.05,0,0)),.085),.03)
        return [(d,hexc('#a8322c'),4200),(smin(ci,la,.03),hexc('#2a2330'),1300)]
    return f,((-2.15,.2,-2.15),(2.15,1.6,2.15))
def lana(c):
    def f(P):
        q=_eje(P,-.12,0); a=np.arctan2(q[:,0],q[:,2]); k=.020*np.sin(a*30); d=ell(q,(0,.66,-.02),(c.sx[0]+.13,.80,c.sx[2]+.13))+k; d=smax(d,.66-q[:,1],.04); d=smax(d,-ell(q,(0,.60,-.02),(c.sx[0]+.02,.70,c.sx[2]+.02)),.04)
        zz=np.abs(((a*12/np.pi)%2)-1)*.12-.06; gr=smax(np.abs(q[:,1]-1.05-zz)-.035,d-.018,.01); vu=smax(np.abs(np.hypot(q[:,0]/(c.sx[0]+.10),(q[:,2]+.02)/(c.sx[2]+.10))-1)-.075,np.abs(q[:,1]-.68)-.15,.05)+.018*np.sin(a*34)
        po=sph(q,(0,1.60,-.02),.22)+.035*np.sin(q[:,0]*34)*np.sin(q[:,1]*34)*np.sin(q[:,2]*34); return [(d,hexc('#3f7a62'),3400),(gr,hexc('#f3ead4'),1400),(vu,hexc('#f3ead4'),1800),(po,hexc('#c8432f'),900)]
    return f,((-1.4,.2,-1.4),(1.4,1.95,1.4))

# ---- Camisas
def blanca(c):
    W=hexc('#fbf7ec')
    def f(P):
        t=camisa(c,P); pl=smax(np.abs(P[:,0])-.085,smax(t-.018,-P[:,2],.02),.02); return [(t,W,3400),(pl,W*.95,700),(*c.collar(P,W),900),botones(c,P,((0,-1.98),(0,-2.30),(0,-2.62),(0,-2.94)),'#b9a98a',.06,.042)]
    return f
def de_cuadros(c):
    A,B=hexc('#2f6b5a'),hexc('#e9dfc2')
    def f(P):
        t=camisa(c,P); return [(t,A,2800),(cuadros(c,P,t,2.3,.030),B,3000),(*c.collar(P,A*1.1),900),botones(c,P,((0,-1.98),(0,-2.30),(0,-2.62),(0,-2.94)),'#fbf7ec',.06,.045)]
    return f
def de_rayas(c):
    A,B=hexc('#f6f0df'),hexc('#2f4f7a')
    def f(P):
        t=camisa(c,P); r=smax(np.abs(((P[:,1]+6)*3.6)%1-.5)/3.6-.050,t-.011,.008); cu=smax(np.abs(c.neck(P,.07))-.055,np.abs(P[:,1]+1.50+.10*P[:,2])-.09,.05); return [(t,A,2800),(r,B,3000),(cu,B,900)]
    return f
def de_lunares(c):
    A,B=hexc('#b5303a'),hexc('#fbf3e4')
    def f(P):
        t=camisa(c,P); u=_vuelta(P)*.86*3.4; v=(P[:,1]+6)*3.4; fila=np.floor(v); uu=(u+.5*(fila%2)+20)%1-.5; l=smax(np.hypot(uu,v%1-.5)/3.4-.062,t-.012,.008); return [(t,A,2800),(l,B,3000),(volante(c,P,.13,13,-1.56),B,1600)]
    return f
def vaquera(c):
    A=hexc('#4f7397')
    def f(P):
        Q=c.M(P); t=camisa(c,P); z=np.abs(c.torso(P,.075)); bo=smax(smax(z-.03,np.maximum(np.abs(Q[:,0]-.50)-.19,np.abs(P[:,1]+2.30)-.20),.04),-P[:,2],.03); so=smax(smax(np.abs(c.torso(P,.105))-.025,np.maximum(np.abs(Q[:,0]-.50)-.20,np.abs(P[:,1]+2.13+.18*np.abs(Q[:,0]-.50))-.065),.03),-P[:,2],.03)
        return [(t,A,3000),(bo,A*.88,900),(so,A*.78,800),(*c.collar(P,A*.9),900),botones(c,P,((0,-1.98),(0,-2.30),(0,-2.62),(0,-2.94),(.50,-2.16),(-.50,-2.16)),'#c98a4a',.09,.042)]
    return f
def jersey(c):
    A,B,C=hexc('#ead9b4'),hexc('#8c3a2c'),hexc('#3f5f6b')
    def f(P):
        a=_vuelta(P); t=camisa(c,P,.075)+.010*np.sin(a*46); zz=np.abs(((a*11/np.pi)%2)-1); ro=smax(np.abs(np.abs(P[:,1]+2.28)-.17*zz)-.030,t-.016,.01); li=smax(np.minimum(np.abs(P[:,1]+2.02),np.abs(P[:,1]+2.54))-.035,t-.016,.01)
        cu=smax(np.abs(c.neck(P,.07))-.075,np.abs(P[:,1]+1.46+.10*P[:,2])-.15,.06)+.012*np.sin(a*34); return [(t,A,3400),(ro,B,2200),(li,C,1300),(cu,A*.95,1500)]
    return f

# ---- Encima de la camisa
def pana(c):
    B=hexc('#a5732f')
    def f(P):
        Q=c.M(P); v=bajo_recto(P,abierta(c,P,.12,.06,.34,.15,.84)+.010*np.sin(P[:,0]*46),-3.92); po=smax(smax(np.abs(c.torso(P,.155))-.03,np.maximum(np.abs(Q[:,0]-.56)-.17,np.abs(P[:,1]+2.62)-.045),.02),-P[:,2],.02); return [(v,B,3800,.026),(po,B*.66,600),botones(c,P,((.29,-2.50),(.20,-2.76)),'#f0dcb8',.16,.05)]
    return f
def plata(c):
    g=capas(A_.tamborilero_ropa,(1,2,10))(c)
    def f(P): v,*r=g(P); return [(bajo_recto(P,v[0],-3.92),*v[1:]),*r]
    return f
def domingo(c):
    A=hexc('#5f86a6')
    def f(P):
        L=A_._traje(c,P,A,A,.80,.12,.28); n=V(.62,-1.98,delante(c,.62,-1.98,.19)+.03); return [(bajo_recto(P,L[1][0],-3.94),*L[1][1:]),L[2],(_clavel(P,n),hexc('#d23a35'),800),(_hojas(P,(((.54,-2.14,n[2]-.01),.5),((.70,-2.14,n[2]-.02),-.5)),(.04,.10,.03)),hexc('#5f8f4a'),300),botones(c,P,((.24,-2.72),(.30,-2.46)),'#f4cf5c',.16,.05)]
    return f
def rebeca(c):
    A=hexc('#d09a35')
    def f(P):
        Q=c.M(P); a=_vuelta(P); v=bajo_recto(P,abierta(c,P,.13,.05,.42,.15)+.011*np.sin(a*40),-3.94); ab=.05+(P[:,1]+2.95)*.42; ri=smax(smax(np.abs(c.torso(P,.15))-.045,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.06)-.065,9),.03),P[:,1]+1.60,.04)+.010*np.sin(P[:,1]*60)
        return [(v,A,3800),(ri,A*.82,1900),botones(c,P,((.32,-2.44),(.22,-2.68),(.12,-2.92)),'#5b3a22',.19,.052)]
    return f
def manton(c):
    A=hexc('#2b2530')
    def f(P):
        d=chal(c,P,.17,-3.02,.56); fl,bt=[],[]
        for x,y,r in ((.66,-2.02,.17),(.40,-2.46,.15),(.92,-2.50,.13)):
            for s in (1,-1): a,b=margarita(P,(s*x,y,delante(c,x,y,.17)+.045),r,.3*s,6); fl.append(a); bt.append(b)
        ho=_hojas(P,[((s*x,y,delante(c,x,y,.17)+.035),g*s) for s in (1,-1) for x,y,g in ((.86,-2.22,.5),(.50,-2.24,-.7),(.60,-2.66,.6),(.34,-2.20,.2))],(.05,.12,.03))
        Q=c.M(P); bor=smax(np.abs(c.torso(P,.175))-.055,np.where(P[:,2]>0,np.abs(Q[:,0]-.06-(P[:,1]+2.98)*.56-.02)-.045,9),.03); bor=smax(bor,P[:,1]+1.66,.04)
        fe=smax(smax(np.abs(c.torso(P,.16))-.03,np.abs(P[:,1]+3.12)-.20,.03),np.abs(((_vuelta(P)*9)%1)-.5)/9-.030,.02); return [(d,A,3600),(np.minimum.reduce(fl),hexc('#d8383a'),1500),(np.minimum.reduce(bt),ORO,300),(ho,hexc('#6fa04a'),700),(bor,hexc('#c8432f'),900),(fe,hexc('#c8432f'),2200)]
    return f

# ---- Complementos
def panuelo_rojo(c):
    def f(P): d=panuelo(c,P); u=_vuelta(P)*4.2; l=smax(np.hypot((u+20)%1-.5,((P[:,1]+6)*5)%1-.5)/5-.030,d-.010,.006); return [(d,hexc('#c8302c'),2000),(l,hexc('#fbf3e4'),900)]
    return f
def pajarita_(c):
    def f(P): d=pajarita(c,P,-1.70,delante(c,0,-1.74,.06)+.08); return [(d,hexc('#7a2340'),1000),(smax(np.hypot(((P[:,0]+4)*9)%1-.5,((P[:,1]+4)*9)%1-.5)/9-.020,d-.008,.005),hexc('#f0c04a'),700)]
    return f
def corbata(c):
    def f(P): d=_corbata(c,P,.07); r=smax(np.abs(((P[:,1]*.8+P[:,0]*.6+6)*4.4)%1-.5)/4.4-.030,d-.009,.006); return [(d,hexc('#2f5f4a'),1000),(r,hexc('#e0b04a'),800)]
    return f
def bufanda(c):
    A=hexc('#4a6a8a'); B=hexc('#f0e4c8')
    def f(P):
        k=.012*np.sin(_vuelta(P)*30); d=smax(np.abs(c.neck(P,.16))-.12,np.abs(P[:,1]+1.50+.12*P[:,2])-.20,.10)+k
        x,y0,y1=.24,-1.66,-2.74; ca=smax(np.abs(c.torso(P,.13))-.055,np.abs(P[:,0]-x-.05*(P[:,1]+1.7))-.17,.05); ca=smax(smax(ca,np.maximum(P[:,1]-y0,y1-P[:,1]),.04),-P[:,2],.02)+.008*np.sin(P[:,0]*52)
        t=smin(d,ca,.06); r=smax(smax(np.abs(((P[:,1]+6)*3.2)%1-.5)/3.2-.045,P[:,1]+1.95,.01),ca-.010,.008); fl=smax(smax(np.abs(c.torso(P,.13))-.03,np.abs(P[:,1]-y1+.08)-.11,.02),np.maximum(np.abs(P[:,0]-x+.05)-.16,np.abs(((P[:,0]*14)%1)-.5)/14-.022),.01); return [(t,A,3000),(r,B,900),(smax(fl,-P[:,2],.02),B,700)]
    return f
def zurron(c):
    A=hexc('#8a5230')
    def f(P):
        ba=banda(c,P,.10,-1.,1.18,.060); x=V(.66,-2.86,delante(c,.66,-2.80,.10)+.06); u=rot(P,tuple(x),-.10,2)-x; bo=box(P,(0,0,0),(1,1,1),.1)*0+np.linalg.norm(np.maximum(np.abs(u)-V(.24,.20,.05),0),axis=1)-.10; so=np.linalg.norm(np.maximum(np.abs(u-V(0,.10,.09))-V(.25,.12,.03),0),axis=1)-.07; he=np.maximum(np.hypot(u[:,0],u[:,1]+.06)-.055,np.abs(u[:,2]-.20)-.03)
        return [(ba,A*.72,1200),(bo,A,1400),(so,A*.82,900),(he,ORO,250)]
    return f

# ---- Joyas: las de las orejas van con la cabeza
def _oreja(c): return V(c.sx[0]*c.w+.07,-.30,.02)
def aros(c):
    def f(P):
        Q=c.M(P); o=_oreja(c); q=rot(Q,tuple(o),.35,1); return [(np.minimum(tor(q,tuple(o+V(0,-.19,0)),.175,.034,2),sph(Q,tuple(o+V(0,.0,.02)),.055)),ORO,1400),(sph(Q,tuple(o+V(.0,-.38,0)),.060),hexc('#c8302c'),400)]
    return f,((-1.4,-1.0,-.4),(1.4,0.1,.5))
def _collar(c,P,largo,n,r,g=.06):   # cuentas en un arco sobre el pecho
    L=[]
    for k in np.linspace(-1,1,n):
        x=.52*np.sin(k*1.45); y=-1.60-largo*np.cos(k*1.45)**1.2; L.append(sph(P,(x,y,delante(c,x,y,g)+r*.5),r))
    return np.minimum.reduce(L)
def coral(c):
    def f(P): return [(_collar(c,P,.24,13,.066),hexc('#d8443a'),1700),(_collar(c,P,.46,15,.072),hexc('#d8443a'),1900),(sph(P,(0,-2.16,delante(c,0,-2.16,.06)+.05),.10),ORO,400)]
    return f
def coral_orejas(c):
    def f(P): Q=c.M(P); o=_oreja(c); return [(np.minimum(sph(Q,tuple(o+V(0,-.02,.02)),.05),ell(Q,tuple(o+V(0,-.34,0)),(.05,.05,.05))),ORO,500),(ell(Q,tuple(o+V(0,-.19,0)),(.075,.12,.075)),hexc('#d8443a'),600)]
    return f,((-1.4,-1.0,-.4),(1.4,0.1,.5))
def bellota(c):
    def f(P):
        pts=[(x,-1.58-.66*np.cos(x/.52*1.45)**1.1 if abs(x)<.52 else -1.58,0) for x in np.linspace(-.5,.5,13)]; pts=[(x,y,delante(c,x,y,.06)+.02) for x,y,_ in pts]; ca=tube(P,pts,.024); n=(0,-2.36,delante(c,0,-2.36,.06)+.06)
        return [(ca,ORO,1100),(ell(P,n,(.095,.135,.085)),hexc('#f4cf5c'),600),(ell(P,(0,-2.27,n[2]),(.118,.062,.105)),hexc('#b8802a'),500)]
    return f
def filigrana(c):       # botón charro: una rosa de bolitas de plata
    def f(P):
        Q=c.M(P); o=_oreja(c)+V(.02,-.16,.04); q=rot(Q,tuple(o),.9,1)-o; r=np.hypot(q[:,0],q[:,1]); a=np.arctan2(q[:,1],q[:,0]); di=smax(r-.15,np.abs(q[:,2])-.03,.02)
        bo=np.minimum.reduce([np.linalg.norm(q-V(.13*np.cos(k),.13*np.sin(k),.03),axis=1)-.036 for k in np.arange(8)*.7854]+[np.linalg.norm(q-V(0,0,.04),axis=1)-.062]); pe=np.minimum.reduce([np.linalg.norm(q-V(x,-.25-abs(x)*-.4,0),axis=1)-.034 for x in (-.08,0,.08)]); return [(np.minimum(di,sph(Q,tuple(_oreja(c)),.04)),PLATA*.80,700),(np.minimum(bo,pe),PLATA,1900)]
    return f,((-1.5,-1.0,-.4),(1.5,0.1,.6))
def broche(c):
    def f(P):
        x,y=-.60,-1.98; n=(x,y,delante(c,x,y,.06)+.06); a,b=margarita(P,n,.235,.2,5); ma=np.minimum.reduce([ell(P,(x+.115*np.cos(k),y+.115*np.sin(k),n[2]+.055),(.030,.040,.018)) for k in .2+np.pi/2+np.arange(5)*1.2566]); return [(a,hexc('#fdfaf3'),1200),(b,ORO,400),(ma,hexc('#8c2f4a'),500),(_hojas(P,(((x-.24,y-.14,n[2]-.03),1.0),((x+.24,y-.14,n[2]-.03),-1.0)),(.055,.14,.03)),hexc('#5f8f4a'),400)]
    return f

# ---- Pantalones y faldas: de pie, con su calzado. Aquí no hace falta el cuerpo, que acaba en la cadera.
SUELO=-7.10
def _piernas(P,r0=.44,r1=.30,y1=-6.72): Q=np.abs(P*V(1,0,0))+P*V(0,1,1); return smin(cap(Q,(.40,-3.95,-.06),(.43,y1,-.02),r0,r1),ell(P,(0,-3.85,-.06),(.86,.55,.60)),.12)+.014*np.sin(P[:,1]*7+P[:,0]*9)
def _zapato(P,bota=0.,y=SUELO):
    Q=np.abs(P*V(1,0,0))+P*V(0,1,1); d=smin(ell(Q,(.46,y+.16,.20),(.25,.19,.48)),cap(Q,(.43,y+.20,-.02),(.43,y+.34+bota,-.02),.235,.25),.08); return smax(d,y-P[:,1],.02)
def _suela(P,y=SUELO): Q=np.abs(P*V(1,0,0))+P*V(0,1,1); return smax(ell(Q,(.46,y+.10,.20),(.275,.30,.51)),np.abs(P[:,1]-y-.035)-.045,.02)
def _corta(d,P,y): return smax(d,y-P[:,1],.03)
def vaquero(P):
    Q=np.abs(P*V(1,0,0))+P*V(0,1,1); A=hexc('#3f5f86'); d=_corta(_piernas(P),P,-6.62); vu=smax(np.abs(np.hypot(Q[:,0]-.43,P[:,2]+.02)-.335)-.045,np.abs(P[:,1]+6.56)-.13,.04)
    return [(d,A),(vu,hexc('#9db4cc')),(_zapato(P,.10),hexc('#8a5230')),(_suela(P),hexc('#efe3c6'))]
def vestir(P):
    Q=np.abs(P*V(1,0,0))+P*V(0,1,1); d=_corta(_piernas(P,.43,.29),P,-6.74); r=smax(np.abs(((P[:,0]+4)*5.2)%1-.5)/5.2-.020,d-.010,.006); return [(d,hexc('#4a4c58')),(r,hexc('#a3a5ae')),(_zapato(P),hexc('#241c1c')),(_suela(P),hexc('#14100f'))]
def bombacho(P):
    Q=np.abs(P*V(1,0,0))+P*V(0,1,1); d=smin(smin(ell(P,(0,-3.85,-.06),(.88,.55,.62)),cap(Q,(.42,-4.05,-.04),(.50,-5.10,-.02),.46,.46),.15),ell(Q,(.48,-5.20,-.02),(.47,.34,.46)),.1)+.020*np.sin(np.arctan2(Q[:,0]-.46,P[:,2])*9); pu=smax(np.abs(np.hypot(Q[:,0]-.45,P[:,2]+.02)-.29)-.05,np.abs(P[:,1]+5.56)-.09,.03)
    me=cap(Q,(.44,-5.3,-.02),(.43,-6.80,-.02),.285,.235)+.010*np.sin(np.arctan2(Q[:,0]-.44,P[:,2])*16); return [(d,hexc('#7a5636')),(pu,hexc('#4a3220')),(me,hexc('#f0e4c8')),(_zapato(P),hexc('#3a2418')),(_suela(P),hexc('#1d120c'))]
def _falda(P,y1,r1,ondas,a): u=np.clip((-3.6-P[:,1])/(-3.6-y1),0,1); t=np.arctan2(P[:,0],P[:,2]+.06); R=.84+(r1-.84)*u**.8+a*u*np.sin(t*ondas); d=(np.hypot(P[:,0],(P[:,2]+.06)*1.22)-R)*.72; return smax(smax(d,y1-P[:,1],.05),P[:,1]+3.45,.1)
def _medias(P,c='#f0e4c8'): Q=np.abs(P*V(1,0,0))+P*V(0,1,1); return (cap(Q,(.40,-5.0,-.04),(.40,-6.85,-.02),.27,.20),hexc(c))
def refajo(P):
    d=_falda(P,-6.12,1.34,16,.045); b=[(smax(np.abs(P[:,1]-y0)-g,d-.014,.008),hexc(k)) for y0,g,k in ((-5.88,.075,'#23202a'),(-5.64,.050,'#f0b93a'),(-5.40,.075,'#23202a'))]
    return [(d,hexc('#b5303a')),*b,_medias(P),(_zapato(P),hexc('#241c1c')),(_suela(P),hexc('#14100f'))]
def volantes(P):
    c=('#3f8a7a','#57a08c','#3f8a7a'); L=[(_falda(P,-4.95,1.06,9,.03),hexc(c[0]))]
    for i,(y0,y1,r) in enumerate(((-4.7,-5.55,1.26),(-5.3,-6.25,1.44))): L.append((smax(_falda(P,y1,r,14+i*3,.075),P[:,1]-y0,.05),hexc(c[i+1])))
    bo=[smax(np.abs(d)-.03,np.abs(P[:,1]-y)-.045,.02) for (d,_),y in zip(L[1:],(-5.50,-6.20))]; return L+[(np.minimum(*bo),hexc('#fbf3e4')),_medias(P,'#fbf3e4'),(_zapato(P),hexc('#a8322c')),(_suela(P),hexc('#5c1a1c'))]
def lisos(P): return [(_corta(_piernas(P),P,-6.72),hexc('#808080')),(_zapato(P),hexc('#3a281e')),(_suela(P),hexc('#1d120c'))]
def lisa(P): return [(_falda(P,-6.35,1.22,13,.04),hexc('#808080')),_medias(P),(_zapato(P),hexc('#3a281e')),(_suela(P),hexc('#1d120c'))]

G=(.62,.84,1.02)
PRENDAS={
 'hat':{'boina':dict(tocado=boina,recoge=(.62,.84,1.06)),'visera':dict(tocado=visera,recoge=G),'canotier':dict(tocado=A_.domingo_tocado,recoge=(.68,.82,1.18),paja=1),'margaritas':dict(tocado=margaritas,recoge=(.66,.80,1.04),paja=1),
  'lana':dict(tocado=lana,recoge=(.60,.84,1.20)),'clavel':dict(tocado=A_.tamborilero_tocado,recoge=(.66,.82,1.06)),'fragua':dict(tocado=A_.herrero_tocado,recoge=G),'pamela':dict(tocado=pamela,recoge=(.66,.80,1.02)),'velo':dict(tocado=A_.colmenero_tocado,recoge=(.66,.80,1.10),paja=1)},
 'shirt':{'blanca':dict(ropa=blanca,manga='#fbf7ec'),'cuadros':dict(ropa=de_cuadros,manga='#2f6b5a'),'rayas':dict(ropa=de_rayas,manga='#f6f0df'),'lunares':dict(ropa=de_lunares,manga='#b5303a'),'vaquera':dict(ropa=vaquera,manga='#4f7397'),'jersey':dict(ropa=jersey,manga='#ead9b4')},
 'jacket':{'pana':dict(ropa=pana),'mandil':dict(ropa=capas(A_.herrero_ropa,(1,2,3,4,5,6,8))),'plata':dict(ropa=plata),'rebeca':dict(ropa=rebeca,manga='#d09a35'),'domingo':dict(ropa=domingo,manga='#5f86a6'),'manton':dict(ropa=manton)},
 'accessory':{'panuelo':dict(ropa=panuelo_rojo),'pajarita':dict(ropa=pajarita_,bajo=1),'corbata':dict(ropa=corbata,bajo=1),'bufanda':dict(ropa=bufanda),'zurron':dict(ropa=zurron),'tamboril':dict(ropa=capas(A_.tamborilero_ropa,(3,4,5,6,7,8)))},
 'jewel':{'aros':dict(tocado=aros),'coral':dict(ropa=coral,tocado=coral_orejas),'bellota':dict(ropa=bellota),'filigrana':dict(tocado=filigrana),'broche':dict(ropa=broche)},
 'trousers':{'vaquero':dict(piernas=vaquero),'vestir':dict(piernas=vestir),'bombacho':dict(piernas=bombacho),'refajo':dict(piernas=refajo),'volantes':dict(piernas=volantes),'lisos':dict(piernas=lisos,tinte=1),'lisa':dict(piernas=lisa,tinte=1)},   # las dos últimas no se venden: son las de siempre, y la app las tiñe
}
def hace(cual):
    import jugadores as J
    from empaqueta import guarda
    sitio,k=cual.split('-'); a=PRENDAS[sitio][k]; meta={m:a[m] for m in ('manga','recoge','paja','bajo','tinte') if m in a}
    if 'piernas' in a:
        g=a['piernas']; n=len(g(np.zeros((1,3),np.float32))); todo=lambda P:np.minimum.reduce([d for d,_ in g(P)]); ms=[]
        for i in range(n):
            f=lambda P,i=i:(g(P)[i][0],np.repeat(np.asarray(g(P)[i][1])[None],len(P),0)); ms.append(mesh(f,(-1.75,-7.2,-1.5),(1.75,-3.3,1.5),.028,2600 if i==0 else 1500,todo))
        o=np.cumsum([0]+[len(m[0]) for m in ms]); p={'legs':dict(v=np.concatenate([m[0] for m in ms]),N=np.concatenate([m[1] for m in ms]),C=np.concatenate([m[2] for m in ms]),t=np.concatenate([m[3]+k for m,k in zip(ms,o)]))}
    else:
        nada=lambda c:(lambda P:[]); J.WHO['maniqui']=dict(skin='#c9a27c',hair='#c9a27c',age=0,fem=0,wide=1.,pelo=A_._calvo,ropa=a.get('ropa',nada),tocado=a.get('tocado',lambda c:(None,None)),solo=('cloth','hat')); J.IRIS['maniqui']=('#000000','#000000')
        _,_,p=J.build('maniqui')
        # Las orejas se mueven con la cabeza, como los sombreros, pero no son uno: se pueden llevar a la vez.
        if sitio!='hat': p={('joya' if n.startswith('hat') else sitio)+n[3 if n.startswith('hat') else 5:]:m for n,m in p.items()}
    return cual,guarda(f'prenda-{cual}',meta,p),{n:len(x['v']) for n,x in p.items()}
if __name__=='__main__':
    todas=[f'{s}-{k}' for s,ks in PRENDAS.items() for k in ks]
    with Pool(4) as p:
        for r in p.imap_unordered(hace,[x for x in todas if x in sys.argv[1:] or x.split('-')[0] in sys.argv[1:]] if len(sys.argv)>1 else todas): print(*r,flush=True)
