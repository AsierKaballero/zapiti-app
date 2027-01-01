"""Figuras y palos de la baraja de la Sierra: el traje del lugar, coronas labradas y palos con más oficio. Solo se usan para dibujar las cartas.
Las figuras las levanta `jugadores.py` (`python jugadores.py mozo-oros…`) y los palos y caballos, `baraja.py` (`python baraja.py oro-s…`)."""
import numpy as np
from sdf import *
from pelo import vetas, raya, sombrero
from ropa import abierta, botones, panuelo, delante
ORO,ORO2,LUZ=hexc('#f0bd36'),hexc('#b87d18'),hexc('#ffe08a'); LINO,CUERO,CUERO2=hexc('#f8f1e0'),hexc('#8a5228'),hexc('#4e2c18'); PLATA=hexc('#d5dade'); ROJO,AZUL,VERDE=hexc('#c8302c'),hexc('#2f66a8'),hexc('#4c8a38')
# Por palo: paño, contraste, paño oscuro y pétalos de la flor que se repite en el bordado.
PALOS={'oros':('#e0a21c','#a8232b','#5a2320',8),'copas':('#bf2a2f','#2f5f8f','#27364f',5),'espadas':('#356fb0','#b52b30','#232f4c',4),'bastos':('#4f8d33','#c9862a','#4a3320',6)}

def mezcla(c,m,k): m=np.clip(m,0,1)[:,None]; return c+(k-c)*m
def borde(x,g=.010): return np.clip(.5-x/(2*g),0,1)   # 1 dentro, 0 fuera, con el canto suave
def flor(u,v,s,n):
    """Bordado que se repite cada `s`: pétalos, botón y hojas, al tresbolillo."""
    j=np.floor(v/s); a=(u/s+.5*(j%2))%1-.5; b=(v/s)%1-.5; r=np.hypot(a,b); t=np.arctan2(a,b)
    pe=borde((r-.27*(.74+.26*np.cos(n*t)))*s); bo=borde((r-.085)*s); a2=np.abs(a); ho=borde((np.hypot((a2-.36)*.75+(np.abs(b)-.30)*.55,((a2-.36)*.55-(np.abs(b)-.30)*.75)*2.3)-.115)*s); return pe*(1-bo),bo,ho*(1-pe)
def greca(u,y,s):
    """Cenefa: una onda con su punto a cada lado."""
    a=(u/s)%1; o=.24*np.sin(a*6.2832); on=borde((np.abs(y-o)-.085)*s*.8); pu=np.maximum(borde((np.hypot(a-.25,y+.18)-.11)*s),borde((np.hypot(a-.75,y-.18)-.11)*s)); return np.maximum(on,pu)
def rep(c,P): return np.repeat(c[None],len(P),0)

# ---- trajes
def _torso(c,P): return c.torso(P,.0)
def camisa(c,P,K,D):
    t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.03),.05); x,y=P[:,0],P[:,1]; pe=(np.abs(x)<.44)*(P[:,2]>0); m=np.maximum(borde(np.abs(np.abs(x)-.16)-.014),borde(np.abs(np.abs(x)-.30)-.014)); m=np.maximum(m,borde(np.abs(((y*3.4+np.where(np.abs(x)<.16,0,.5))%1)-.5)/3.4+np.abs(np.abs(x)-.23)*.9-.055)); m=m*pe
    return t-.010*m,np.where((y<-3.46)[:,None],D,mezcla(rep(LINO,P),m,K))   # bajo la faja ya es calzón
def chaleco(c,P,A,T,n,g=.115,ab=.20,inc=.30):
    """Abierto, ribeteado en cuero y bordado en los delanteros."""
    Q=c.M(P); e=np.where(P[:,2]>0,Q[:,0]-ab-(P[:,1]+2.95)*inc,9); si=.84*c.sh*c.w-Q[:,0]; d=smax(c.torso(P,g)+c.fold(P)*.5,-e,.04); d=smax(smax(d,-c.neck(P,.13),.05),-si,.05); d=smax(d,-(P[:,1]+3.18),.04)
    pe,bo,ho=flor(Q[:,0]*1.0+.07,P[:,1]+.1,.30,n); r=np.maximum(borde(e-.085),np.maximum(borde(si-.075),borde(P[:,1]+3.07))); col=mezcla(mezcla(mezcla(rep(A,P),pe,T),bo,LUZ),ho,A*.45); pes=np.maximum(borde(np.abs(e-.115)-.010),borde(np.abs(si-.105)-.010)); col=mezcla(mezcla(col,pes,LUZ),r,CUERO)
    return d-.012*np.maximum(pe,bo)-.022*r,col
def faja(c,P,B,g=.155):
    o=P[:,1]+3.34+.05*np.sin(P[:,0]*2.2); plg=np.abs(np.sin((P[:,1]+.10*P[:,0])*24)); d=smax(np.abs(c.torso(P,g)+.016*plg)-.05,np.abs(o)-.25,.06); r=borde(np.abs(np.abs(o)-.20)-.016); col=mezcla(rep(B,P)*(.78+.26*plg[:,None]),r,LINO)
    z=delante(c,-.52,-3.4,g); ca=box(rot(P,(-.52,-3.7,z),.10,2),(-.54,-3.92,z+.05),(.17,.36,.045),.04)-.010*np.sin(P[:,0]*52); fl=(P[:,1]<-4.08)[:,None]; li=borde(np.abs(((P[:,1]*6)%1)-.5)/6-.014); return [(d,col,60000),(ca,np.where(fl,LINO,mezcla(rep(B,P),li,LUZ)),30000)]
def plata(c,g,ab=.20,inc=.30): return [(s*(ab+.20+(y+2.95)*inc),y) for y in (-2.95,-2.65,-2.35,-2.05) for s in (1,-1)]
def ropa_mozo(palo):
    A,B,D,n=PALOS[palo]; A,B,D=hexc(A),hexc(B),hexc(D)
    def r(c):
        bot=plata(c,.12); zs={q:delante(c,*q,.12) for q in bot}
        def f(P):
            bo=np.minimum.reduce([ell(P,(x,y,zs[x,y]+.03),(.062,.062,.05)) for x,y in bot]); pa=panuelo(c,P); l=borde(np.abs(((P[:,0]+P[:,1])*5)%1-.5)/5-.022)*.9
            return [(*camisa(c,P,B,D),60000),(*chaleco(c,P,A,B,n),90000),(bo,PLATA,12000),*faja(c,P,B),(pa,mezcla(rep(B,P),l,LINO),30000)]
        return f
    return r
def ropa_jinete(palo):
    A,B,D,n=PALOS[palo]; A,B,D=hexc(A),hexc(B),hexc(D)
    def r(c):
        bot=plata(c,.12); zs={q:delante(c,*q,.12) for q in bot}
        def f(P):
            Q=c.M(P); an=np.arctan2(P[:,0],P[:,2]+.1); bo=np.minimum.reduce([ell(P,(x,y,zs[x,y]+.03),(.062,.062,.05)) for x,y in bot])
            # Capa con esclavina: paño por fuera, forro vivo y cenefa en el canto.
            ca=np.abs(c.torso(P,.22)+.05*np.sin(an*9)*np.clip(-2-P[:,1],0,1))-.05; ca=smax(ca,smax(P[:,2]-.02,P[:,1]+1.62,.05),.05); eb=P[:,2]+.02; cc=mezcla(rep(B,P),borde(np.abs(eb+.13)-.07),LUZ)
            es=np.abs(c.torso(P,.25))-.055; es=smax(es,smax(P[:,1]+1.50,-(P[:,1]+2.30),.05),.05); es=smax(es,np.where(P[:,2]>0,.52-Q[:,0]+.25*(P[:,1]+2.3),-1),.05); ba=(P[:,1]+2.16)/.17; m=greca(an*1.1,np.clip(ba,-.6,.6),.26)*(np.abs(ba)<.5); ce=mezcla(mezcla(rep(B,P),borde(np.abs(np.abs(ba)-.62)*.17-.014),LUZ),m,LUZ)
            cu=smax(np.abs(c.neck(P,.16))-.05,np.abs(P[:,1]+1.50+.14*P[:,2])-.13,.05); cu=smax(cu,np.where(P[:,2]>0,.14-Q[:,0],-1),.03); br=np.minimum(tube(P,[(-.40,-1.84,.62),(0,-1.92,.74),(.40,-1.84,.62)],.030),np.minimum(ell(Q,(.42,-1.84,.60),(.11,.11,.06)),9+0*P[:,0]))
            return [(*camisa(c,P,B,D),60000),(*chaleco(c,P,A,B,n),90000),(bo,PLATA,12000),*faja(c,P,B),(ca,cc,60000),(es-.012*m,ce,60000),(cu,LINO,20000),(br,PLATA,16000)]
        return f
    return r
def ropa_rey(palo):
    A,B,D,n=PALOS[palo]; A,B,D=hexc(A),hexc(B),hexc(D)
    def r(c):
        z0=delante(c,0,-2.72,.16); cintura=lambda P,g:smin(c.torso(P,g),cap(P,(0,-3.55,-.05),(0,-6.4,.0),.88,1.22)+.07-g,.10); za=c.zf(0,-3.34,lambda p:cintura(p,.14))
        def f(P):
            t=smax(c.torso(P,.05)+c.fold(P)*.6,-c.neck(P,.03),.05); ro,rc=brocado(P[:,0],P[:,1],P,A,B,n); ce=np.abs(P[:,0])<.155; m=greca(P[:,1],np.clip(P[:,0]/.15,-.7,.7),.24)*ce*(P[:,2]>0); bb=borde(np.abs(np.abs(P[:,0])-.155)-.018)*(P[:,2]>0); tc=np.where((ce*(P[:,2]>0))[:,None],mezcla(rep(B,P),m,LUZ),rc); tc=mezcla(tc,bb,ORO)
            an=np.arctan2(P[:,0],P[:,2]+.12); ar=np.abs(c.torso(P,.21)+.022*np.sin(an*26+P[:,1]*3))-.095; fo=.14*np.abs(np.cos(an*6)); ar=smax(ar,smax(P[:,1]+1.50,-(P[:,1]+2.26+fo),.06),.06); j=np.floor(an*4.2); u,v=(an*4.2)%1-.5,(P[:,1]*3.9+.5*(j%2))%1-.5; co=np.maximum(borde(np.hypot(u*.24*1.5,(v-.10)*.25)-.022),borde(np.hypot(np.abs(u)*.24-.030,(v+.14)*.25-.04*np.abs(u))-.020)); arc=mezcla(rep(hexc('#fbf6ea'),P),co,hexc('#2a1d1a'))
            # Collar de eslabones con una medalla del palo.
            k=np.linspace(-1.02,1.02,15); cad=9+0*P[:,0]
            for i,a in enumerate(k):
                x,y=.80*np.sin(a),-1.66-.92*np.cos(a)**1.0; z=c.zf(x,y,lambda p:c.torso(p,.30)); cad=np.minimum(cad,(tor(P,(x,y,z),.062,.026,2) if i%2 else ell(P,(x,y,z),(.066,.066,.045))))
            me=smax(np.hypot(P[:,0],P[:,1]+2.74)-.20,np.abs(P[:,2]-z0-.14)-.05,.03); gm=ell(P,(0,-2.74,z0+.19),(.10,.10,.06))
            ci=smax(np.abs(cintura(P,.12))-.05,np.abs(P[:,1]+3.34)-.15,.04); cm=greca(an*.95,np.clip((P[:,1]+3.34)/.16,-.6,.6),.22); he=smax(np.maximum(np.abs(P[:,0])-.20,np.abs(P[:,1]+3.34)-.20),np.abs(P[:,2]-za-.03)-.05,.03); he=smax(he,-np.maximum(np.abs(P[:,0])-.11,np.abs(P[:,1]+3.34)-.11),.02)
            return [(t-.010*ro,tc,90000),(ar,arc,90000),(np.minimum(cad,me),ORO,60000),(gm,B if palo!='copas' else AZUL,8000),(ci,mezcla(rep(CUERO2,P),cm,ORO),40000),(he,LUZ,12000)]
        return f
    return r
def brocado(u,v,P,A,B,n,s=.40):
    """Seda labrada: rombos finos de oro y una flor en cada uno."""
    a=np.abs(((u+v)/s)%1-.5); b=np.abs(((u-v)/s)%1-.5); re=np.maximum(borde(a*s-.011),borde(b*s-.011)); p,q=((u+v)/s)%1-.5,((u-v)/s)%1-.5; p,q=((u+v)/s+.5)%1-.5,((u-v)/s+.5)%1-.5; r=np.hypot(p,q)*s*.72; t=np.arctan2(p,q); pe=borde(r-.085*(.72+.28*np.cos(n*t))); bo=borde(r-.026)
    c=mezcla(mezcla(mezcla(rep(A,P),re,A*.52),pe,LUZ),bo,B); return np.maximum(re*.6,pe),c
# ---- piernas
def piernas_mozo(palo,monta=False):
    A,B,D,n=PALOS[palo]; B,D=hexc(B),hexc(D)
    def g(c):
        def f(P):
            Q=c.M(P)
            if monta: mu=smin(ell(P,(0,-3.70,0),(.80,.50,.62)),cap(Q,(.55,-3.85,.0),(1.22,-4.45,.42),.42,.36),.1); pi=cap(Q,(1.22,-4.50,.42),(1.30,-5.75,.10),.31,.21); pie=(1.32,-5.85,.30); ro=(1.24,-4.66,.40)
            else: mu=smin(ell(P,(0,-3.62,-.02),(.80,.52,.60)),cap(Q,(.42,-3.80,.0),(.46,-4.90,.03),.47,.37),.12)+.014*np.sin(P[:,1]*9+P[:,0]*3); pi=smin(cap(Q,(.46,-4.85,.02),(.47,-5.35,-.03),.30,.29),cap(Q,(.47,-5.35,-.03),(.48,-6.02,.03),.29,.18),.1); pie=(.50,-6.12,.22); ro=(.46,-4.92,.03)
            ca=mezcla(rep(D,P),borde(np.abs(Q[:,0]-.80+.1*(P[:,1]+4.2))-.022) if not monta else 0*P[:,0],LUZ); li=tor(Q,ro,.36 if not monta else .33,.055,1); lz=ell(Q,(ro[0]+.33,ro[1]-.08,ro[2]+.12),(.10,.13,.06))
            po=pi-.045; po=smax(po,P[:,1]-(ro[1]-.34),.03); co=borde(np.abs(((P[:,1]*5.2)%1)-.5)/5.2-.022)*(np.abs(P[:,2]-.22)<.16)*(P[:,2]>.05); pc=mezcla(rep(CUERO,P),co,LINO)   # polainas de cuero acordonadas
            me=mezcla(rep(LINO,P),borde(np.abs(((P[:,1]*6)%1)-.5)/6-.018),B)
            zap=smin(ell(Q,pie,(.25,.19,.48)),cap(Q,(pie[0]-.01,pie[1]+.36,pie[2]-.19),(pie[0]-.01,pie[1]+.07,pie[2]-.17),.23,.24),.07); su=smax(ell(Q,(pie[0],pie[1]-.03,pie[2]),(.285,.20,.52)),np.abs(P[:,1]-pie[1]+.15)-.045,.03)
            return paint([(mu,ca),(pi,me),(po,pc),(li,rep(B,P)),(lz,rep(B,P)),(zap,rep(CUERO2,P)),(su,rep(hexc('#2a1a12'),P))],0,.008)
        return f
    return g
def piernas_rey(palo):
    A,B,D,n=PALOS[palo]; A,B=hexc(A),hexc(B)
    def g(c):
        def f(P):
            Q=c.M(P); an=np.arctan2(P[:,0],P[:,2]); ple=np.clip(-3.9-P[:,1],0,1); tu=cap(P,(0,-3.55,-.05),(0,-6.4,.0),.88,1.22)+.055*np.sin(an*13)*ple; tu=smax(tu,-(P[:,1]+6.3),.05); R=.9+.13*np.clip(-3.5-P[:,1],0,3); u=an*R; ro,rc=brocado(u,P[:,1],P,A,B,n)
            y=(P[:,1]+5.98)/.25; ba=np.abs(y)<1; m=greca(u,np.clip(y*.5,-.6,.6),.40)*ba; rc=np.where(ba[:,None],mezcla(rep(B,P),m,LUZ),rc); rc=mezcla(rc,borde(np.abs(np.abs(y)-1)*.25-.030),ORO); tu=tu-.010*ro-.02*ba; fl=borde(P[:,1]+6.24); rc=mezcla(rc,fl*(.5+.5*np.sin(u*70)),LUZ)
            ma=np.abs(cap(P,(0,-3.4,-.15),(0,-6.4,-.2),1.16,1.56)+.03*np.sin(an*11))-.065; ma=smax(ma,smax(P[:,2]-.22,-(P[:,1]+6.34),.05),.05); ca=P[:,2]-.22; ar=np.maximum(borde(-(ca+.20)),borde(P[:,1]+6.14)); man=borde(np.hypot(((P[:,1]*3.4+.5*np.floor(an*5)%2)%1-.5)*.29,((an*5)%1-.5)*.25)-.030); pe,bo,ho=flor(u*1.0,P[:,1],.46,n); mc=mezcla(mezcla(rep(B,P),pe,B*.55+ORO*.45),bo,LUZ); mc=mezcla(mc,ar,hexc('#fbf6ea')); mc=mezcla(mc,ar*man,hexc('#2a1d1a'))
            pu=ell(Q,(.42,-6.35,1.05),(.28,.17,.44)); pc=mezcla(rep(CUERO2,P),borde(np.hypot(Q[:,0]-.42,P[:,2]-1.25)-.07),LUZ); return paint([(tu,rc),(ma,mc),(pu,pc)],0,.008)
        return f
    return g
# ---- pelo y tocados
def pelo_mozo(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.10)+c.locks(P,22,.026); d=raya(c,P,d,.50,.10,.18,.12); d=smax(d,-(P[:,1]+.40),.1); si=tube(Q,[(.86*c.w,.35,.20),(.97*c.w,-.10,.14),(.96*c.w,-.48,.06)],.19)+c.locks(P,20,.03); ba=ell(P,(0,-.22,-.42),(.93*c.w,.72,.44))+c.locks(P,18,.03); return smin(smin(d,si,.16),ba,.2),vetas(c,P,34,.30)
    return f
def pelo_jinete(c):
    def f(P):
        Q=c.M(P); d=c.sc(P,.09)+c.locks(P,26,.022); d=smax(d,-np.maximum(P[:,1]-.48,.12-P[:,2]),.08); d=smax(d,-(P[:,1]+.42),.1); pa=tube(Q,[(.88*c.w,.35,.22),(.92*c.w,-.05,.28),(.86*c.w,-.42,.34)],.11)+c.locks(P,24,.02); ba=ell(P,(0,-.25,-.44),(.93*c.w,.72,.44))+c.locks(P,18,.03); return smin(smin(d,pa,.12),ba,.2),vetas(c,P,34,.28)
    return f
def pelo_rey(c):
    def f(P):
        Q=c.M(P); ri=.05*np.sin(P[:,1]*9+np.arctan2(P[:,0],P[:,2])*3); d=c.sc(P,.10)+c.locks(P,24,.026); d=smax(d,-np.maximum(P[:,1]-.55,.12-P[:,2]),.08); d=smax(d,-(P[:,1]+.42),.1); si=tube(Q,[(.92*c.w,.30,.12),(1.02*c.w,-.20,.10),(1.05*c.w,-.70,.04),(1.02*c.w,-1.12,.10),(1.16*c.w,-1.36,.08)],.21)+ri+c.locks(P,22,.034); ba=ell(P,(0,-.42,-.40),(1.0*c.w,.98,.46))+ri+c.locks(P,20,.034); return smin(smin(d,si,.16),ba,.2),vetas(c,P,36,.26)
    return f
def hojas(q,sitios,rx=.11,ry=.20):   # ramito prendido del sombrero
    return np.minimum.reduce([ell(rot(q,(x,y,z),a,2),(x,y,z),(rx,ry,.05)) for x,y,z,a in sitios])
def prenda(c,q,palo,x,y,z):
    """Lo que lleva prendido cada palo: sol, racimo, pluma o bellotas."""
    ho=hojas(q,[(x-.16,y+.10,z,.9),(x+.18,y+.12,z-.02,-.8),(x+.02,y+.26,z,.1)])
    if palo=='oros':
        p=q-V(x,y,z+.04); t=np.arctan2(p[:,1],p[:,0]); r=np.hypot(p[:,0],p[:,1]); s=smax(r-.20-.06*np.cos(t*10),np.abs(p[:,2])-.05,.03); return [(ho,VERDE,12000),(s,ORO,20000),(ell(q,(x,y,z+.10),(.10,.10,.06)),ROJO,6000)]
    if palo=='copas': return [(ho,VERDE,12000),(np.minimum.reduce([sph(q,(x+.10*(i-(2-f)/2),y-.02-.11*f,z+.07),.078) for f in range(3) for i in range(3-f)]),hexc('#6b2a5e'),20000)]
    if palo=='espadas':
        pts=[(x,y,z),(x+.10,y+.50,z-.12),(x+.02,y+.98,z-.42)]; pl=tube(q,pts,.15,.08,True); pl=smax(pl,np.abs(q[:,2]-z+.25*(q[:,1]-y)**1.0)-.22,.05)+.022*np.sin(q[:,1]*40-np.abs(q[:,0]-x-.08)*40); return [(pl,LINO,30000),(ell(q,(x,y,z+.05),(.11,.11,.07)),PLATA,8000)]
    be=np.minimum.reduce([ell(q,(x+s*.11,y-.08,z+.08),(.082,.13,.082)) for s in (-1,1)]); cp=np.minimum.reduce([ell(q,(x+s*.11,y+.01,z+.08),(.10,.07,.10)) for s in (-1,1)]); return [(ho,VERDE,12000),(be,hexc('#c98538'),12000),(cp,hexc('#7a4f28'),8000)]
def tocado_mozo(palo):
    A,B,D,n=PALOS[palo]; B,D=hexc(B),hexc(D)
    def t(c):
        def f(P):   # sombrero de paño con el ala vuelta
            q=rot(rot(P,(0,.75,0),-.12,0),(0,.75,0),-.14,2); r=np.hypot(q[:,0]/c.w,q[:,2]); a=np.arctan2(q[:,0],q[:,2]); al=np.abs(r-1.12-.16*np.clip(q[:,1]-.62,0,.5))-.05; al=smax(al,np.abs(q[:,1]-.84)-.21-.05*np.cos(a*2),.05); co=ell(q,(0,.86,-.02),(1.02*c.w,.74,1.0)); co=smax(co,-ell(q,(0,1.66,0),(.26,.24,.66)),.14); co=smax(smax(co,.70-q[:,1],.03),-ell(q,(0,.55,-.02),(.93*c.w,.84,.91)),.02)
            m=greca(a*1.15,np.clip((q[:,1]-.84)/.26,-.6,.6),.30); ri=borde(np.abs(np.abs(q[:,1]-.84)-.20)-.020); return [(co,D*1.25,50000),(al-.010*m,mezcla(mezcla(rep(B,P),m,LUZ),ri,LUZ),60000),*prenda(c,q,palo,.62*c.w,1.02,1.02)]
        return f,((-1.7,.2,-1.5),(1.8,2.3,1.6))
    return t
def tocado_jinete(palo):
    A,B,D,n=PALOS[palo]; B,D=hexc(B),hexc(D)
    def t(c):
        def f(P):   # sombrero de ala ancha con cinta bordada
            q=rot(rot(P,(0,.75,0),-.04,0),(0,.75,0),.10,2); r=np.hypot(q[:,0]/c.w,q[:,2]); a=np.arctan2(q[:,0],q[:,2]); dob=.34*np.clip(np.abs(np.sin(a))-.25,0,1)*np.clip(r-1.05,0,1); br=smax(smax((np.abs(q[:,1]-.70-dob)-.042)*.9,r-1.66,.05),.80-r,.03); co=ell(q,(0,.80,-.02),(1.0*c.w,.96,.99)); co=smax(smax(co,q[:,1]-1.48,.14),-ell(q,(0,1.56,0),(.50,.14,.62)),.08); co=smax(smax(co,.70-q[:,1],.03),-ell(q,(0,.55,-.02),(.92*c.w,.82,.90)),.02)
            ba=smax(np.abs(ell(q,(0,.80,-.02),(1.02*c.w,.98,1.01)))-.035,np.abs(q[:,1]-.90)-.14,.03); m=greca(a*1.05,np.clip((q[:,1]-.90)/.16,-.6,.6),.28); fi=mezcla(rep(D,P),borde(np.abs(r-1.58)-.035),LUZ); return [(np.minimum(br,co),fi,90000),(ba-.010*m,mezcla(rep(B,P),m,LUZ),40000),*prenda(c,q,palo,.70*c.w,.98,.84)]
        return f,((-2.0,.1,-2.0),(2.0,2.3,2.0))
    return t
# Silueta de cada punta de la corona: altura y media anchura. Rayos, pámpanos, cruces de lis y hojas de roble.
PUNTAS={'oros':(12,[(.98,.5),(1.02,.34),(1.74,.02),(1.80,0)]),'copas':(8,[(1.0,.5),(1.05,.20),(1.16,.40),(1.32,.47),(1.40,.30),(1.50,.34),(1.62,.16),(1.72,0)]),'espadas':(8,[(1.0,.5),(1.05,.11),(1.24,.10),(1.30,.36),(1.44,.36),(1.50,.12),(1.62,.20),(1.72,.12),(1.84,0)]),'bastos':(9,[(1.0,.5),(1.04,.12),(1.14,.38),(1.20,.25),(1.30,.44),(1.37,.27),(1.47,.38),(1.55,.22),(1.72,0)])}
def corona(palo):
    A,B,D,n_=PALOS[palo]; B=hexc(B); n,pt=PUNTAS[palo]; ys,hw=zip(*pt)
    def t(c):
        def f(P):
            a=np.arctan2(P[:,0],P[:,2]); r=np.hypot(P[:,0]/c.w,P[:,2]*1.02); y=P[:,1]; R=.99+.17*(y-.6); k=a/6.2832*n; i=np.floor(k); u=k-i-.5; an=6.2832*1.1/n; alto=np.where((i%2==1)&(palo=='oros'),1.0+(y-1.0)*1.45,y); g=(np.abs(u)-np.interp(alto,ys,hw,right=-.3))*an*.75
            ne=borde(np.abs(u)*an-.016)*(y>1.02)*(y<1.6); d=smax(np.abs(r-R)-.055-.016*ne,smax(g,np.maximum(y-1.86,.50-y),.03),.03)
            cu=lambda y0:np.hypot(r-(.99+.17*(y0-.6))-.045,y-y0)-.058+.020*np.sin(a*46+(y-y0)*26)   # cordones del aro
            ce=greca(a*1.1,np.clip((y-.78)/.16,-.6,.6),.24)*(np.abs(y-.78)<.13); d=d-.016*ce; aro=np.minimum(cu(.58),cu(.985)); j=np.floor(k)+.5; aj=j/n*6.2832; ge=np.linalg.norm(np.stack([P[:,0]-np.sin(aj)*1.125*c.w,y-.78,P[:,2]-np.cos(aj)*1.105],1)/V(1,1.15,1),axis=1)-.100; en=np.linalg.norm(np.stack([P[:,0]-np.sin(aj)*1.06*c.w,y-.78,P[:,2]-np.cos(aj)*1.04],1)/V(1,1.15,1),axis=1)-.125
            pe=np.linalg.norm(np.stack([P[:,0]-np.sin(aj)*(1.19)*c.w,y-(1.80 if palo!='espadas' else 1.37),P[:,2]-np.cos(aj)*(1.165)],1),axis=1)-.058; pe=pe+np.where((i%2==1)&(palo=='oros'),1,0); go=np.where((j.astype(int)%2==0)[:,None],hexc('#cf2f2c'),hexc('#2f6fb8')); fo=smax(ell(P,(0,.86,-.02),(.96*c.w,.60,.95)),.62-y,.03)+.03*np.cos(a*8)
            return [(np.minimum(d,en),mezcla(rep(ORO,P),ce*0+borde(np.abs(np.abs(y-.78)-.145)-.012),ORO2),120000),(aro,LUZ,60000),(ge,go,16000),(pe,hexc('#f7f0e2'),12000),(fo,B*.85,16000)]
        return f,((-1.6,.3,-1.6),(1.6,2.0,1.6))
    return t
PERSONAJES={}
for p_,(A_,B_,D_,_) in PALOS.items():
    PERSONAJES['mozo-'+p_]=dict(skin='#e2ab84',hair='#5a3018',age=0,fem=0,wide=.94,forma=dict(nose=.96,jaw=(.57,.60,.59)),iris=('#4a2f1c','#9a6a3a'),manga='#f8f1e0',puno=B_,pierna=D_,pelo=pelo_mozo,ropa=ropa_mozo(p_),tocado=tocado_mozo(p_),piernas=piernas_mozo(p_))
    PERSONAJES['jinete-'+p_]=dict(skin='#d79c74',hair='#33201a',age=0,fem=0,wide=.98,bigote=.085,iris=('#3b2a1c','#7d5530'),manga='#f8f1e0',puno=B_,pierna=D_,pelo=pelo_jinete,ropa=ropa_jinete(p_),tocado=tocado_jinete(p_),piernas=piernas_mozo(p_,True))
    PERSONAJES['patriarca-'+p_]=dict(skin='#dca680',hair='#e6e2d8',age=1,fem=0,wide=1.04,bigote=.115,barba=.85,iris=('#3a4f6b','#8fb2cf'),manga=A_,puno=B_,pierna=B_,pelo=pelo_rey,ropa=ropa_rey(p_),tocado=corona(p_),piernas=piernas_rey(p_))

# ---- palos
def cordon(x,y,a,R,r=.05,f=44): return np.hypot(x-R,y)-r+.016*np.sin(a*f+np.arctan2(y,x-R)*2)
def rueda(a,n,d=0): return ((a/6.2832*n+.5+d)%1-.5)*6.2832/n
def oro(P):
    """Botón de filigrana: cordones, granos, esmalte y dos flores superpuestas."""
    r=np.hypot(P[:,0],P[:,1]); a=np.arctan2(P[:,1],P[:,0]); z=np.abs(P[:,2]); d=smax(r-.98,z-.10,.05); pl=lambda R,nr,ax,ay,az,h,de=0:ell(np.stack([r*np.cos(rueda(a,nr,de))-R,r*np.sin(rueda(a,nr,de)),z-h],1),(0,0,0),(ax,ay,az))
    co=np.minimum.reduce([cordon(r,z-.10,a,.95,.062,60),cordon(r,z-.12,a,.70,.036,52),cordon(r,z-.14,a,.30,.032,26)]); gr=pl(.825,26,.052,.052,.06,.11); ar=np.abs(pl(.80,13,.135,.105,.2,.10))-.018; ar=smax(ar,z-.15,.02)
    p1=pl(.50,8,.19,.115,.07,.11); p2=pl(.45,8,.15,.055,.07,.13,.5); ne=borde(np.abs(r*np.sin(rueda(a,8)))-.012)*(r>.36)*(r<.64); bo=ell(np.stack([P[:,0],P[:,1],z-.13],1),(0,0,0),(.20,.20,.13)); es=((r>.34)&(r<.67))[:,None]; f=np.where(es,hexc('#b3262b'),ORO2); return paint([(d,f),(co,hexc('#f6c83f')),(gr,LUZ),(p1-.010*ne,mezcla(rep(ORO,P),ne,ORO2)),(p2,LUZ),(bo,mezcla(rep(ORO,P),borde(np.abs(np.sin(a*4))*r-.022)*(r>.05),ORO2))],0,.007)
def copa(P,torno):
    """Cáliz dorado: gajos, banda esmaltada con uvas y pámpanos, nudo y pie lobulado."""
    a=np.arctan2(P[:,0],P[:,2]); r=np.hypot(P[:,0],P[:,2]); y=P[:,1]; lob=.05*np.cos(a*8); q=P*V(1,1,1); k=1+lob*np.clip((-1.05-y)*3,0,1); pie=torno(q*np.stack([1/k,1+0*k,1/k],1),[(0,-1.5),(.74,-1.5),(.78,-1.42),(.62,-1.30),(.32,-1.16),(.15,-.98),(.13,-.75),(0,-.75)])-.03
    nu=ell(P,(0,-.84,0),(.25,.17,.25))-.03*np.abs(np.cos(a*4)); ga=np.abs(np.cos(a*6)); perf=[(0,-.62),(.22,-.62),(.58,-.36),(.82,.10),(.90,.62),(.92,.98),(.80,.98),(.78,.60),(.68,.10),(.40,-.30),(0,-.42)]; va=torno(P,perf)-.03-.045*ga*np.clip((.10-y)*3,0,1)*np.clip((y+.66)*6,0,1)
    full=torno(P,[(0,-.62),(.22,-.62),(.58,-.36),(.82,.10),(.90,.62),(.92,.98),(0,.98)]); ba=smax(np.abs(full-.045)-.035,np.abs(y-.52)-.27,.03); cu=lambda Y,R,g=.040:np.hypot(r-R,y-Y)-g+.012*np.sin(a*60+(y-Y)*30); co=np.minimum.reduce([cu(.25,.89),cu(.80,.975),cu(.99,.97,.055),cu(-1.36,.74+.03*np.cos(a*8)),cu(-.66,.20)])
    u=rueda(a,7)*.95; h=y-.50; rz=r-.975; uv=np.minimum.reduce([ell(np.stack([u-.078*(i-(2-f)/2)*1.0,h-.04+.115*f,rz],1),(0,0,0),(.062,.062,.055)) for f in range(3) for i in range(3-f)]); v=rueda(a,7,.5)*.95; b=np.arctan2(v,h+.02); rr=np.hypot(v,h+.02); ho=smax(rr-.15*(.72+.30*np.cos(b*5)),np.abs(rz)-.045,.02); ta=ell(np.stack([u,h-.15,rz],1),(0,0,0),(.13,.035,.04)); vi=smax(r-.72,np.abs(y-.66)-.03,.02)
    return paint([(pie,mezcla(rep(ORO,P),borde(np.abs(np.sin(a*4))*r-.018)*(y<-1.15),ORO2)),(nu,AZUL),(va,mezcla(rep(ROJO,P),borde((1-ga)-.10,.03)*(y<.16),ORO)),(ba,ORO),(co,LUZ),(uv,hexc('#5a2468')),(np.minimum(ho,ta),hexc('#7fae3c')),(vi,hexc('#6e1830'))],0,.007)
def espada(P):
    """Hoja con canal grabado, guarda de lazo, empuñadura de alambre y borla."""
    y=P[:,1]; Q=np.abs(P[:,0]); an=np.interp(y,[-.95,.2,1.35,1.97],[.215,.205,.165,.0]); ho=smax((Q*.42+np.abs(P[:,2])-an*.42)*.9,-(y+1.0),.02); ca=smax(Q-.045,np.abs(y+.05)-.80,.02); ho=smax(ho,-smax(.045-np.abs(P[:,2]),ca,.01),.02); gr=borde(np.abs(Q-.018*np.sin(y*22)-.010)-.016)*(np.abs(y+.05)<.76)
    M=np.stack([Q,y,P[:,2]],1); cu=lambda R,Y,g:np.hypot(np.hypot(P[:,0],P[:,2]*1.25)-R,y-Y)-g+.010*np.sin(np.arctan2(P[:,0],P[:,2])*30); gu=tube(M,[(0,-1.04,0),(.34,-1.02,0),(.56,-.94,0),(.66,-.78,0),(.58,-.64,0),(.46,-.68,0),(.46,-.80,0)],.070,.05)+.012*np.sin(Q*60); ta=smax(np.abs(ell(P,(0,-1.20,0),(.44,.34,.36)))-.035,-(y+1.16),.03); pc=np.abs(np.sin(np.arctan2(P[:,0],P[:,2])*6)); ta=smax(ta,-smax(.10-pc*.16,np.abs(y+1.02)-.06,.02),.02)
    pu=cap(P,(0,-1.16,0),(0,-1.62,0),.115,.10)+.020*np.sin(y*58+np.arctan2(P[:,0],P[:,2])); po=ell(P,(0,-1.78,0),(.19,.17,.16)); ge=ell(P,(0,-1.78,.14),(.08,.08,.05)); aro=np.minimum(cu(.14,-1.62,.035),cu(.20,-1.10,.04)); bu=sph(M,(.46,-.80,0),.09); ca_=mezcla(np.where((P[:,0]>0)[:,None],hexc('#7fa4cf'),hexc('#d3e4f2')),borde(Q-.045)*(np.abs(y+.05)<.82),hexc('#4f78a8')); ca_=mezcla(ca_,gr,LUZ)
    return paint([(ho,ca_),(gu,ORO),(ta,mezcla(rep(ORO,P),borde(np.abs(y+.94)-.03),LUZ)),(pu,np.where((np.sin(y*58+np.arctan2(P[:,0],P[:,2]))>.2)[:,None],ROJO*.7,LUZ)),(po,ORO),(ge,ROJO),(aro,LUZ),(bu,LUZ)],0,.007)
def basto(tono):
    K={'v':hexc('#3f8a34'),'r':hexc('#c23029'),'o':hexc('#dd9f27')}[tono]; A,B=K*.86+hexc('#b27b42')*.14,K*.64+hexc('#5a3518')*.16
    def f(P):
        """Garrota de olivo: corteza teñida con vetas, nudos cortados, cinta y un brote de encina."""
        y=P[:,1]; q=P.copy(); q[:,0]-=.07*np.sin(y*1.6+.4); an=np.arctan2(q[:,0],q[:,2]); rr=np.interp(y,[-1.75,-1.3,-.3,.7,1.25,1.72],[.15,.17,.24,.34,.41,.35]); w=np.sin(an*7+y*1.8+np.sin(y*3.1+an)*1.3)+.5*np.sin(an*13+y*5); d=smax(np.hypot(q[:,0],q[:,2])-rr,np.abs(y)-1.66,.16)*.92+.018*w
        nu=[(.31,.92,.18,.15),(-.34,.40,.16,.14),(.24,-.15,.18,.12),(-.22,-.62,.12,.10),(-.36,1.22,.10,.13)]; no=np.minimum.reduce([smin(sph(q,(x,Y,z),k),sph(q,(x*1.28,Y+.04,z*1.28),k*.66),.06) for x,Y,z,k in nu]); d=smin(d,no,.10)
        co=np.minimum.reduce([ell(q,(x*1.30+np.sign(x)*k*.45,Y+.04,z*1.28+k*.34),(k*.48,k*.48,k*.30)) for x,Y,z,k in nu]); tx=np.minimum.reduce([np.linalg.norm(q-V(x*1.30+np.sign(x)*k*.45,Y+.04,z*1.28+k*.34),axis=1)/k for x,Y,z,k in nu]); cc=mezcla(rep(hexc('#f0d59a'),P),.5+.5*np.sin(tx*34),hexc('#c08a4c')); ta=ell(q,(0,1.62,0),(.26,.09,.26)); tt=mezcla(rep(hexc('#f0d59a'),P),.5+.5*np.sin(np.hypot(q[:,0],q[:,2])*58),hexc('#c08a4c'))
        h=y*2.05+an/6.2832*1.0; ci=smax(np.hypot(q[:,0],q[:,2])-rr-.050,np.abs((h%1)-.5)*.42-.072,.02); ci=smax(ci,np.maximum(y-.10,-1.30-y),.03); lc=borde(np.abs(np.abs((h%1)-.5)*.42-.050)-.010)
        ra=tube(q,[(.10,1.50,.30),(.34,1.66,.42),(.50,1.86,.36)],.035); hs=[(.42,1.50,.46,-1.9),(.20,1.84,.42,.35),(.62,1.84,.34,-.9)]; ho=[]
        for x,Y,z,g in hs: e=rot(q,(x,Y,z),g,2)-V(x,Y,z); ho.append(ell(e,(0,0,0),(.115,.21,.04))+.030*np.cos(e[:,1]*38))
        be=ell(q,(.16,1.52,.50),(.085,.13,.085)); cp=ell(q,(.16,1.62,.49),(.105,.07,.105)); t=np.clip(.5-.45*w,0,1)[:,None]
        return paint([(d,A+(B-A)*t),(co,cc),(ta,tt),(ci,mezcla(rep(ORO if tono!='o' else ROJO,P),lc,LUZ)),(ra,B),(np.minimum.reduce(ho),hexc('#5f9a3a')),(be,hexc('#d2903f')),(cp,hexc('#7a4f28'))],0,.008)
    return f
def rama(P):
    """Corona de olivo y encina para el as de oros."""
    Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); arc=np.array([(.05,-1.45,0),(.62,-1.36,0),(1.10,-1.0,0),(1.38,-.45,0),(1.43,.18,0),(1.32,.75,0),(1.06,1.22,0)]); ta=tube(Q,[tuple(x) for x in arc],.038,.03); H=[];O=[];N=[]
    for i,u in enumerate(np.linspace(.3,5.95,20)):
        k=min(int(u),5); t=arc[k+1]-arc[k]; c=arc[k]+t*(u-k); g=np.arctan2(t[1],t[0])+(.72 if i%2 else -.72); m=c+V(np.cos(g),np.sin(g),.10*(-1)**i)*.25; q=rot(Q,tuple(m),g,2); e=ell(q,tuple(m),(.26,.088,.045)); H.append(e); N.append(borde(np.abs(q[:,1]-m[1])-.010)*(e<.03)); 
        if i%4==1: O.append(ell(Q,tuple(c+V(np.cos(g),np.sin(g),.3)*-.16),(.085,.115,.085)))
    n=np.maximum.reduce(N); cl=mezcla(rep(hexc('#5f9440'),P),n,hexc('#cfe09a')); la=smin(ell(Q,(.24,-1.44,.10),(.24,.12,.07)),ell(P,(0,-1.45,.14),(.10,.10,.09)),.03); co=smax(cap(Q,(.08,-1.50,.08),(.36,-1.72,.06),.06,.10),np.abs(P[:,2]-.07)-.05,.03); return paint([(ta,hexc('#6b5a2c')),(np.minimum.reduce(H),cl),(np.minimum.reduce(O),hexc('#3a2f4a')),(np.minimum(la,co),hexc('#b3262b'))],0,.008)
# Capa de cada caballo: pelo, patas y crines.
PELAJE={'oros':('#d9a860','#b98442','#f3e6c8'),'copas':('#9c5430','#4a2618','#2c1a14'),'espadas':('#c3c5c8','#8d9298','#f0efec'),'bastos':('#6a4430','#3a241a','#1f1512')}
def caballo(palo):
    A,B,D,n=PALOS[palo]; A,B,D=hexc(A),hexc(B),hexc(D); C,C2,CR=map(hexc,PELAJE[palo])
    def f(P):        # de lado, mirando a la izquierda (-x), al trote
        Q=P.copy(); Q[:,2]=np.abs(Q[:,2]); x,y=P[:,0],P[:,1]
        d=ell(P,(.0,.0,0),(1.50,.80,.74)); d=smin(d,ell(P,(-1.05,.10,0),(.78,.88,.68)),.4); d=smin(d,ell(P,(1.10,.12,0),(.82,.86,.72)),.4); d=smin(d,cap(P,(-1.25,.45,0),(-2.02,1.80,0),.62,.38),.35); cab=smin(cap(P,(-2.08,1.98,0),(-2.80,1.24,0),.43,.27),ell(P,(-2.88,1.10,0),(.31,.25,.25)),.2); cab=smin(cab,ell(Q,(-2.20,1.72,.24),(.34,.34,.18)),.14); d=smin(d,cab,.2); d=smin(d,cap(Q,(-1.98,2.20,.20),(-1.92,2.66,.27),.13,.04),.08)
        pt=[(.38,[(-1.25,-.35),(-1.80,-1.10),(-1.42,-1.72)],.37,.15),(-.38,[(-1.10,-.45),(-1.12,-1.45),(-1.05,-2.35)],.36,.15),(.38,[(1.20,-.35),(1.05,-1.35),(1.42,-2.30)],.46,.16),(-.38,[(1.30,-.35),(1.62,-1.30),(1.85,-2.15)],.46,.16)]; cas=[]; cer=[]
        for z,p,r0,r1 in pt:
            l=smin(cap(P,(*p[0],z),(*p[1],z),r0,r1*1.2),cap(P,(*p[1],z),(*p[2],z),r1*1.15,r1),.12); l=smin(l,sph(P,(*p[1],z),r1*1.32),.08); d=smin(d,l,.15); cas.append(smax(cap(P,(*p[2],z),(p[2][0]-.10,p[2][1]-.26,z),.20,.26),-(y-(p[2][1]-.36)),.03)); cer.append(ell(P,(p[2][0]+.05,p[2][1]-.02,z),(.21,.14,.20))+.02*np.sin(x*40))
        cas,cer=np.minimum.reduce(cas),np.minimum.reduce(cer); baj=np.clip((-1.15-y)*1.6,0,1); ho=np.clip(1-np.hypot(x+2.95,y-1.08)/.5,0,1)*1.3; co=mezcla(mezcla(rep(C,P),baj,C2),ho,C2)
        if palo=='espadas': co=mezcla(co,np.clip(noise(P,7,5)*2.6-.5,0,1)*(x>-1.6)*.55,hexc('#eef0f2'))   # tordo rodado
        co=mezcla(co,borde(np.abs(z_cara(P))-.10)*(x<-2.15),LINO) if palo in('copas','bastos') else co
        tz=np.array([(-2.42,2.30,0),(-2.02,2.46,0),(-1.56,2.08,0),(-1.22,1.52,0),(-.90,1.02,0)]); cr=tube(P,[tuple(v) for v in tz],.19,.10)+.055*np.sin(x*15+y*13); mo=np.minimum.reduce([ell(P,tuple(tz[i]*(1-u)+tz[i+1]*u+V(.05,.10,.0)),(.13,.13,.22)) for i,u in ((0,.9),(1,.9),(2,.9))]); flq=tube(P,[(-2.15,2.42,.05),(-2.46,2.10,.22),(-2.62,1.84,.24)],.13,.06,True)+.02*np.sin(x*40)
        col=tube(P,[(1.72,.58,0),(2.22,.56,0),(2.50,.0,0),(2.42,-.75,0),(2.28,-1.42,0)],.27,.16,True)+.045*np.sin(x*19+y*3); lz=np.minimum(tor(rot(P,(2.20,.54,0),-.5,2),(2.20,.54,0),.20,.07,0),9)
        oj=sph(Q,(-2.42,1.84,.345),.115); ob=sph(Q,(-2.47,1.88,.425),.045); ce=tube(Q,[(-2.56,1.92,.36),(-2.42,1.99,.38),(-2.28,1.92,.36)],.035); na=ell(Q,(-3.12,1.14,.14),(.055,.045,.04))
        # Cabezada, pretal con borlas, manta tejida y silla.
        ri=np.minimum(tor(rot(P,(-2.70,1.36,0),.80,2),(-2.70,1.36,0),.345,.048,1),tor(rot(P,(-2.22,1.80,0),.80,2),(-2.22,1.80,0),.49,.048,1)); ri=np.minimum(ri,cap(Q,(-2.66,1.50,.33),(-2.18,1.94,.44),.035)); ri=np.minimum(ri,tube(Q,[(-2.75,1.20,.32),(-1.7,.78,.62),(-.70,1.10,.50)],.045)); he=np.minimum.reduce([sph(Q,(-2.68,1.30,.345),.075),sph(Q,(-2.20,1.90,.46),.075)])
        pr=smax(np.abs(d-.03)-.045,np.abs((y-.02)+.22*(x+1.2))-.085,.03); pr=smax(pr,x+.60,.03); bor=[(-.90,-.06),(-1.18,.0),(-1.46,.06),(-1.70,.10)]; bz=[float(Zs(u,v)) for u,v in bor]; bl=np.minimum.reduce([cap(Q,(u,v-.10,z+.05),(u-.01,v-.30,z+.03),.045,.085) for (u,v),z in zip(bor,bz)]); bn=np.minimum.reduce([sph(Q,(u,v-.08,z+.05),.07) for (u,v),z in zip(bor,bz)])
        ma=smax(ell(P,(.0,.02,0),(1.60,.92,.84)),smax(np.abs(x-.10)-.82,-(y+.62),.04),.04); v=(x-.10)/.82; ra=np.floor((np.abs(v)*5.2)); pe,bo,hj=flor(x-.10,y+.02,.34,n); mc=np.where((np.abs(v)>.58)[:,None],np.where((ra%2==0)[:,None],B,LINO),A); mc=mezcla(mezcla(mezcla(mc,pe*(np.abs(v)<.54),B),bo*(np.abs(v)<.54),LUZ),borde(np.abs(np.abs(v)-.58)*.82-.020),LUZ); m=greca(x,np.clip((y+.42)/.22,-.6,.6),.30)*(np.abs(y+.42)<.13); mc=np.where((np.abs(y+.42)<.14)[:,None],mezcla(rep(D,P),m,LUZ),mc); fl=(y<-.56)[:,None]; mc=np.where(fl,LINO*(.80+.2*np.sin(x*80)[:,None]),mc)
        si=smax(ell(P,(.12,.42,0),(.78,.58,.66)),-(y-.55),.06); ar=np.minimum(ell(P,(-.52,1.02,0),(.16,.30,.34)),ell(P,(.78,1.04,0),(.16,.34,.42)))
        return paint([(d,co),(cas,hexc('#33211a')),(cer,C2),(np.minimum.reduce([cr,flq,col]),np.clip(CR[None]*(1+.28*np.sin(x*22+y*9)[:,None]),0,1)),(np.minimum(mo,lz),B),(oj,hexc('#1c1210')),(ob,hexc('#ffffff')),(ce,C2*.7),(na,C2*.5),(ri,CUERO2),(he,LUZ),(pr,CUERO2),(bl,B),(bn,LUZ),(ma,mc),(np.minimum(si,ar),CUERO)],0,.008)
    return f
def z_cara(P): return P[:,2]   # lucero a lo largo de la cara
def Zs(u,v):   # costado del pecho a esa altura
    z=np.linspace(1.2,0,400,dtype=np.float32); P=np.stack([np.full(400,u,np.float32),np.full(400,v,np.float32),z],1); d=smin(ell(P,(0,0,0),(1.50,.80,.74)),ell(P,(-1.05,.10,0),(.78,.88,.68)),.4); i=np.argmax(d<0); return z[i]
