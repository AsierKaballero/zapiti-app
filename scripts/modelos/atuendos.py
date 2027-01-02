"""Atuendos que el jugador se pone en el perfil. Cada uno es una fila de ATUENDOS: ropa, tocado y color de las mangas, hechos sobre
un maniquí de medidas fijas. La app los ajusta al cuerpo de quien los lleve (`src/escena/atuendo.ts`), así que valen para todos.
Todos llevan tocado: bajo el sombrero de algunos personajes no hay pelo. `python atuendos.py ganster` rehace solo los que se digan.
`recoge` dice dónde mete la app el pelo: altura del ala, radio de la copa por dentro y altura de la copa."""
import sys,json,os,numpy as np
from types import SimpleNamespace
from multiprocessing import Pool
from sdf import *
from ropa import *
from pelo import sombrero

def _eje(P,dx=0.,dz=0.): return rot(rot(P,(0,.75,0),dx,0),(0,.75,0),dz,2)
def _hojas(P,sitios,r=(.05,.15,.035)):   # hojas sueltas: (punto, giro)
    return np.minimum.reduce([ell(rot(P,x,g,2),x,r) for x,g in sitios])
def _rama(P,n,lado=1,largo=.44):         # ramita de olivo prendida en `n`
    f=V(*n)+V(.16*lado,largo,-.04); t=cap(P,n,tuple(f),.022,.014); h=[]
    for k in (.25,.5,.75,1.):
        x=V(*n)+(f-V(*n))*k
        for s in (1,-1): h.append((tuple(x+V(.10*s,.05,.01)),-1.0*s))
    return t,_hojas(P,h,(.045,.125,.030)),np.minimum.reduce([ell(P,tuple(V(*n)+V(x,y,.05)),(.060,.078,.060)) for x,y in ((.11*lado,.07),(-.06*lado,.17))])
def _corbata(c,P,g=.07,fin=-2.9):
    y=P[:,1]; d=smax(np.abs(c.torso(P,g))-.045,np.abs(P[:,0])-(.055+.075*np.clip((-1.75-y)/.9,0,1)),.03); d=smax(smax(d,smax(y+1.70,fin-y,.02),.02),-P[:,2],.02); return smin(d,ell(P,(0,-1.66,delante(c,0,-1.72,g)-.03),(.105,.095,.085)),.03)
def _traje(c,P,A,S,forro=1.,ab=.06,inc=.30):   # camisa, chaqueta y solapas
    ch=abierta(c,P,.11,ab,inc,.13); so=solapas(c,P,.16,ab,inc,(-2.62,-1.58),.135); so=smax(so,-smax(np.abs(P[:,1]+1.98)-.035,ab+(P[:,1]+2.95)*inc+.13-np.abs(P[:,0]),.01),.02)
    return [(camisa(c,P),S,2000),(ch,A,4200),(so,A*forro,1700),(*c.collar(P,S),900)]
def _gorra(c,P,T):
    q=_eje(P,.14,.07); d=ell(q,(0,.86,.12),(1.12,.36,1.26)); d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]+.02,.62,c.sx[2]+.02)),.05)+.010*np.sin(np.arctan2(q[:,0],q[:,2])*8)
    d=smin(d,tor(q,(0,.66,-.02),.90,.06,1,(c.sx[0]/.9,1,c.sx[2]/.9)),.05); r=np.hypot(q[:,0],q[:,2]-.10); vi=smax(smax(np.abs(q[:,1]-.66+.16*(r-.9)+.10*q[:,0]**2)-.035,r-1.32,.04),smax(.84-r,.30-q[:,2],.05),.04)
    return [(smin(d,ell(q,(0,1.20,.08),(.08,.04,.08)),.03),T,3200),(vi,T*.72,900)],q

# ---- Vareador: camisa teja, chaleco de pana, pañuelo verde y gorra con una ramita de olivo
def vareador_ropa(c):
    A,B=hexc('#93402c'),hexc('#6d5136')
    def f(P):
        Q=c.M(P); t=camisa(c,P)
        v=abierta(c,P,.11,.10,.38,.15,.84)+.009*np.sin(P[:,0]*52); bo=botones(c,P,((0,-2.32),(0,-2.62)),'#f0dcb8')
        po=smax(np.abs(c.torso(P,.145))-.03,np.maximum(np.abs(Q[:,0]-.62)-.17,np.abs(P[:,1]+2.66)-.045),.02); po=smax(po,-P[:,2],.02)
        return [(t,A,2200),(v,B,3600,.026),(po,B*.66,500),(panuelo(c,P),hexc('#55793c'),1700),bo]
    return f
def vareador_tocado(c):
    def f(P):
        L,_=_gorra(c,P,hexc('#7b6a4a')); t,h,a=_rama(P,(.62,.86,.86),1,.40); return [*L,(t,hexc('#6a4a2c'),300),(h,hexc('#8ba35a'),1000),(a,hexc('#3c2a3d'),500)]
    return f,((-1.5,.2,-1.4),(1.6,1.75,1.7))

# ---- Pastor: zamarra de borrego, zurrón cruzado y sombrero pardo de ala ancha con una pluma
def pastor_ropa(c):
    L_,C=hexc('#efe3c6'),hexc('#8a5a36')
    def f(P):
        Q=c.M(P); ab=.14+(P[:,1]+2.95)*.24; lana=.040*np.sin(P[:,0]*17+np.sin(P[:,1]*9))*np.sin(P[:,1]*17+np.sin(P[:,2]*8))*np.sin(P[:,2]*15+1)
        z=abierta(c,P,.14,.14,.24,.16,.90); bo=smax(np.abs(c.torso(P,.17))-.085,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.09)-.11,9),.07); cu=smax(np.abs(c.neck(P,.24))-.10,np.abs(P[:,1]+1.56+.14*P[:,2])-.13,.08); cu=smax(cu,np.where(P[:,2]>0,.12-np.abs(P[:,0]),-1),.05); lanas=smin(bo,cu,.08)+lana
        si=smax(smax(np.abs(c.torso(P,.13))-.12,np.abs(Q[:,0]-.90*1.08)-.07,.05),-(P[:,1]+2.5),.05)+lana
        return [(camisa(c,P),hexc('#5f7480'),2600),(z,C,3600),(np.minimum(lanas,si),L_,5200,.026),(banda(c,P,.20),hexc('#4a2f1e'),1100),(ell(P,(.02,-1.92,delante(c,.02,-1.92,.2)),(.07,.10,.05)),hexc('#d6a94a'),250)]
    return f
def pastor_tocado(c):
    def f(P):
        q=_eje(P,-.05,-.08); d,ci=sombrero(c,q,1.58,.66,y=.66,curva=.12,boca=.12,hundido=.05); pl=tube(q,[(.96,.80,.26),(1.16,1.24,.06),(1.14,1.66,-.30)],.10,.08,True)+.016*np.sin(q[:,1]*46+q[:,2]*20)
        return [(d,hexc('#6b4c33'),4200),(ci,hexc('#2f241c'),900),(pl,hexc('#c6562f'),700)]
    return f,((-1.9,.1,-1.9),(1.9,1.95,1.9))

# ---- Vendimiador: blusa clara, mandil color vino y sombrero de paja con pámpanos y un racimo
def vendimia_ropa(c):
    A,B=hexc('#f3ead4'),hexc('#7a2340')
    def f(P):
        ma,ti=peto(c,P,.66,-2.02); bo=smax(np.abs(c.torso(P,.16))-.03,np.maximum(np.abs(P[:,0])-.30,np.abs(P[:,1]+2.66)-.20),.04); bo=smax(bo,-P[:,2],.03); z=delante(c,0,-2.5,.17)
        uv=np.minimum.reduce([sph(P,(x,-2.50-y,z+.03),.062) for y,xs in ((0,(-.14,-.045,.05,.145)),(.085,(-.095,0,.095)),(.17,(-.05,.05)),(.25,(0,))) for x in xs]); ho=_hojas(P,(((.06,-2.37,z+.03),.9),((-.07,-2.38,z+.03),-.9)),(.06,.11,.03))
        return [(camisa(c,P),A,3400),(ma,B,1900),(ti,B*.82,800),(bo,B*.74,700),(uv,hexc('#8f4f9c'),1000),(ho,hexc('#7fa047'),350),(panuelo(c,P),hexc('#d9a437'),1700)]
    return f
def vendimia_tocado(c):
    def f(P):
        q=_eje(P,.08,.05); r=np.hypot(q[:,0],q[:,2]); d,ci=sombrero(c,q,1.66,.60,y=.68,curva=.04,boca=.14); d=d+.03*0; s=1+.10*np.sin(r*60)*(r>1)+.08*np.sin(q[:,1]*62)*(r<=1)
        uv=np.minimum.reduce([sph(q,(x,y,z),.095) for x,y,z in ((.56,.94,.98),(.72,.90,.84),(.64,.80,1.02),(.80,.78,.88),(.70,1.04,.80),(.72,.72,1.04))]); ho=_hojas(q,(((.36,.98,1.02),.9),((.88,1.02,.66),-.7),((.48,1.10,.88),.2),((.94,.84,.66),-1.5)),(.12,.17,.045))
        return [(d,hexc('#e2bd69')[None]*np.clip(s,0,1.2)[:,None],4800),(ci,hexc('#7a2340'),900),(uv,hexc('#6c2f78'),1000),(ho,hexc('#6f9440'),800)]
    return f,((-1.95,.2,-1.95),(1.95,1.6,1.95))

# ---- De fiesta: camisa blanca, chaleco negro bordado, faja roja y sombrero con cintas de colores
def fiesta_ropa(c):
    N,O=hexc('#2a2530'),hexc('#f0b93a')
    def f(P):
        Q=c.M(P); ab=.12+(P[:,1]+2.95)*.34; v=abierta(c,P,.11,.12,.34,.15,.84); ri=smax(np.abs(c.torso(P,.135))-.035,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.045)-.045,9),.02); ri=smax(ri,P[:,1]+1.62,.04)
        fl,bt=[],[]
        for x,y,r in ((.60,-1.98,.15),(.50,-2.44,.13)):
            for s in (1,-1): a,b=margarita(P,(s*x,y,delante(c,x,y,.12)+.01),r,.3*s,6); fl.append(a); bt.append(b)
        ho=_hojas(P,[((s*x,y,delante(c,x,y,.12)+.005),g*s) for s in (1,-1) for x,y,g in ((.74,-2.22,.5),(.56,-2.22,-.6),(.42,-2.68,.5))],(.042,.10,.028))
        fa=smax(np.abs(c.torso(P,.15)+.012*np.sin(P[:,1]*46))-.05,np.abs(P[:,1]+3.02)-.24,.05)
        return [(camisa(c,P),hexc('#fbf7ec'),3000),(v,N,3200),(ri,O,1300),(np.minimum.reduce(fl),hexc('#d8383a'),1000),(np.minimum.reduce(bt),O,300),(ho,hexc('#6fa04a'),600),(fa,hexc('#c02d2a'),1700),(*c.collar(P,hexc('#fbf7ec')),900),botones(c,P,((0,-1.95),(0,-2.25),(0,-2.55)),'#f0b93a')]
    return f
def fiesta_tocado(c):
    K=('#d8383a','#f0b93a','#3f8a55','#3c78b4')
    def f(P):
        q=_eje(P,-.03,-.07); d,ci=sombrero(c,q,1.44,.52,y=.68,curva=.14,boca=.05); L=[(d,hexc('#27222b'),3900),(ci,hexc('#d8383a'),900)]
        for i,k in enumerate(K):      # cintas que caen por un lado
            x=V(1.02-.03*i,.80,.34-.20*i); on=.03*np.sin(P[:,1]*6+i); u=tube(P+np.stack([0*on,0*on,on],1),[tuple(x),tuple(x+V(.42,-.06,.02)),tuple(x+V(.46,-.66,.04)),tuple(x+V(.40,-1.25-.12*(i%2),.08))],.060); L.append((u,hexc(k),450))
        a,b=margarita(P,(1.00,.90,.52),.20,.2,7); return [*L,(a,hexc('#fbf7ec'),500),(b,hexc('#f0b93a'),200)]
    return f,((-1.7,-.8,-1.7),(1.8,1.55,1.7))

# ---- Alcalde: levita oscura, banda de Extremadura, medalla y chistera
def alcalde_ropa(c):
    A=hexc('#2b3350'); W=hexc('#fbf7ec')
    def f(P):
        b=lambda o:banda(c,P,.20,-1.,1.22+o,.075)
        L=_traje(c,P,A,W,.72,.06,.26); me=(.52,-2.62,delante(c,.52,-2.62,.22)); o=botones(c,P,((.0,-2.95),(.28,-2.80),(-.28,-2.80)),'#e5bd52',.15,.06)
        return [*L,(_corbata(c,P),hexc('#7a2340'),800),(b(-.15),hexc('#2f8a4e'),1100),(b(0),W,1100),(b(.15),hexc('#23232a'),1100),(smax(sph(P,me,.145),np.abs(P[:,2]-me[2])-.05,.02),hexc('#e5bd52'),600),o]
    return f
def alcalde_tocado(c):
    def f(P):
        q=_eje(P,-.05,-.06); d,ci=sombrero(c,q,1.36,1.02,y=.68,curva=.16,boca=-.05); return [(d,hexc('#25242d'),4200),(ci,hexc('#7a2340'),900)]
    return f,((-1.65,.2,-1.65),(1.65,1.95,1.65))

# ---- Gánster: traje oscuro y camisa negra, corbata roja, clavel en el ojal y borsalino ladeado
def ganster_ropa(c):
    A=hexc('#2c2c36')
    def f(P):
        L=_traje(c,P,A,hexc('#14131a'),1.5,.05,.28)
        n=V(.60,-1.96,delante(c,.60,-1.96,.19)+.03); q=P-n; a=np.arctan2(q[:,1],q[:,0]); cl=np.linalg.norm(q/V(1,1,.8),axis=1)-.125-.022*np.sin(a*9+np.linalg.norm(q[:,:2],axis=1)*40)
        pa=np.minimum.reduce([ell(rot(P,(-.62,-2.16,.5),g,2),(-.62,-2.10,delante(c,.62,-2.12,.13)),(.05,.11,.05)) for g in (.35,0,-.35)])
        return [*L,(_corbata(c,P),hexc('#c8302c'),900),(cl,hexc('#f6efe6'),900),(pa,hexc('#c8302c'),500),botones(c,P,((0,-2.90),),'#8d8d98',.13,.06)]
    return f
def ganster_tocado(c):
    def f(P):
        q=_eje(P,.10,-.15); d,ci=sombrero(c,q,1.44,.70,y=.68,curva=.06,boca=.16,hundido=.10); r=np.hypot(q[:,0],q[:,2]); return [(d,hexc('#33323d'),4200),(ci,hexc('#efe8da'),900)]
    return f,((-1.8,.0,-1.75),(1.8,1.75,1.75))

# ---- Magnate del jamón: abrigo granate con cuello de piel, chaleco dorado, cadena, bellota de oro y bombín
def jamon_ropa(c):
    A,O=hexc('#6a2030'),hexc('#e5b23e')
    def f(P):
        Q=c.M(P); ab=.20+(P[:,1]+2.95)*.24; W=hexc('#fbf7ec'); ve=abierta(c,P,.085,.01,.26,.11); ch=abierta(c,P,.15,.20,.24,.18)
        pe=smax(np.abs(c.torso(P,.20))-.10,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.13)-.15,9),.08); pe=smax(pe,P[:,1]+1.62,.06); cu=smax(np.abs(c.neck(P,.28))-.12,np.abs(P[:,1]+1.56+.16*P[:,2])-.15,.08); cu=smax(cu,np.where(P[:,2]>0,.20-np.abs(P[:,0]),-1),.05); pe=smin(pe,cu,.10)+.022*np.sin(P[:,0]*31+np.sin(P[:,1]*13)*2)*np.sin(P[:,1]*27+P[:,2]*19)
        z=delante(c,0,-2.5,.10)+.03; ca=tube(Q,[(.40,-2.40,z-.04),(.22,-2.55,z+.01),(0,-2.60,z+.02)],.024); n=(0,-2.74,z+.03); be=smin(ell(P,n,(.085,.12,.08)),ell(P,(0,-2.67,z+.03),(.105,.055,.095)),.01)
        return [(camisa(c,P),W,1600),(ve,O*.92,2200),(ch,A,3400),(pe,hexc('#4a3326'),5200,.026),(*c.collar(P,W),900),(pajarita(c,P,-1.64,delante(c,0,-1.70,.09)),hexc('#2a2026'),700),(ca,O,600),(be,hexc('#f4cf5c'),600),botones(c,P,((0,-2.12),(0,-2.36)),'#6a2030',.10,.045)]
    return f
def jamon_tocado(c):
    def f(P):
        q=_eje(P,-.03,.05); r=np.hypot(q[:,0],q[:,2]); al=smax(np.abs(q[:,1]-.68-.55*np.clip(r-1.12,0,1)**1.3)-.050,smax(r-1.36,.84-r,.03),.05); cr=smax(ell(q,(0,.74,0),(1.0,.80,1.02)),.68-q[:,1],.04); cr=smax(cr,-ell(q,(0,.60,0),(.89,.84,.91)),.03)
        ci=smax(np.abs(ell(q,(0,.74,0),(1.01,.82,1.03)))-.035,np.abs(q[:,1]-.84)-.09,.02); n=(.56,.92,.86); be=smin(ell(q,n,(.10,.14,.08)),ell(q,(.56,1.01,.85),(.125,.065,.10)),.01); return [(smin(al,cr,.05),hexc('#3a2420'),4000),(ci,hexc('#6a2030'),900),(be,hexc('#f4cf5c'),600)]
    return f,((-1.65,.2,-1.65),(1.65,1.75,1.65))

# ---- Magnate del aceite: traje de lino claro, chaleco verde oliva, pañuelo de seda, gota de oro y panamá
def aceite_ropa(c):
    A,O=hexc('#eadfc4'),hexc('#6f7f35')
    def f(P):
        L=_traje(c,P,A,hexc('#fdf9ee'),.88,.14,.26); ve=abierta(c,P,.08,.01,.30,.11); z=delante(c,0,-1.95,.09); fo=smax(np.abs(c.torso(P,.075)+.02*np.sin(P[:,0]*30))-.05,np.abs(P[:,0])-.17+.15*np.clip(-1.75-P[:,1],0,1),.04); fo=smax(smax(fo,np.abs(P[:,1]+1.80)-.26,.04),-P[:,2],.03)
        g=V(.62,-2.02,delante(c,.62,-2.02,.20)); go=smin(sph(P,tuple(g),.085),cap(P,tuple(g+V(0,.03,0)),tuple(g+V(0,.19,0)),.06,.012),.03); t,h,a=_rama(P,(-.62,-2.28,delante(c,.62,-2.2,.17)),-1,.30)
        return [*L,(ve,O,2200),(fo,hexc('#d9a437'),900),(go,hexc('#f4cf5c'),400),(t,hexc('#6a4a2c'),250),(h,hexc('#7f9a48'),800),(a,hexc('#3f4f24'),400),botones(c,P,((0,-2.34),(0,-2.62)),'#f4cf5c',.09,.045)]
    return f
def aceite_tocado(c):
    def f(P):
        q=_eje(P,-.04,.09); d,ci=sombrero(c,q,1.52,.64,y=.68,curva=.07,boca=.12,hundido=.08); return [(d,hexc('#f4ecd6'),4200),(ci,hexc('#55652a'),900)]
    return f,((-1.85,.1,-1.75),(1.85,1.7,1.75))

# ---- Agricultor: camisa de cuadros, peto de faena, pañuelo rojo y sombrero de paja con espigas de trigo
def _espiga(P,n,giro=0.,k=1.):
    q=rot(P,n,giro,2)-V(*n); g=[ell(q,(.045*k*s,(.10+.085*i)*k,.01),(.038*k,.070*k,.036*k)) for i in range(4) for s in (1,-1)]+[ell(q,(0,.46*k,0),(.036*k,.085*k,.036*k))]
    return np.minimum.reduce([*g,cap(q,(0,-.26*k,0),(0,.10*k,0),.016*k,.016*k)])
def agricultor_ropa(c):
    A,B,T=hexc('#efe3c6'),hexc('#b4492f'),hexc('#46617d')
    def f(P):
        ca=camisa(c,P); pe,ti=peto(c,P,.60,-2.06)
        po=smax(np.abs(c.torso(P,.16))-.03,np.maximum(np.abs(P[:,0])-.27,np.abs(P[:,1]+2.62)-.17),.04); po=smax(po,-P[:,2],.03); z=delante(c,.1,-2.4,.18)
        return [(ca,B,2600),(cuadros(c,P,ca),A,2600),(pe,T,2000),(ti,T*.84,900),(po,T*.76,700),(np.minimum(_espiga(P,(.10,-2.48,z),-.25,.8),_espiga(P,(-.06,-2.50,z),.22,.8)),hexc('#e3b04b'),900),(panuelo(c,P),hexc('#c8362c'),1700),botones(c,P,((.46,-2.16),(-.46,-2.16)),'#e5bd52',.17,.06)]
    return f
def agricultor_tocado(c):
    def f(P):
        q=_eje(P,.05,-.07); r=np.hypot(q[:,0],q[:,2]); d,ci=sombrero(c,q,1.62,.64,y=.68,curva=.10,boca=.10,hundido=.06); s=1+.10*np.sin(r*58)*(r>1)+.08*np.sin(q[:,1]*60)*(r<=1)
        e=np.minimum.reduce([_espiga(q,(x,.86,z),g,1.05) for x,z,g in ((.74,.78,-.55),(.62,.90,-.15),(.84,.62,-.95))])
        return [(d,hexc('#dcb25c')[None]*np.clip(s,0,1.2)[:,None],4800),(ci,hexc('#46617d'),900),(e,hexc('#f0cf7a'),1100)]
    return f,((-1.95,.1,-1.95),(1.95,1.75,1.95))

# ---- Panadero: blusa blanca, mandil azul, una barra de pan en el bolsillo y gorro blando de obrador
def panadero_ropa(c):
    W,B=hexc('#fbf7ec'),hexc('#5d7f93')
    def f(P):
        ma,ti=peto(c,P,.64,-2.04); bo=smax(np.abs(c.torso(P,.165))-.035,np.maximum(np.abs(P[:,0]-.18)-.25,np.abs(P[:,1]+2.68)-.17),.04); bo=smax(bo,-P[:,2],.03); z=delante(c,.18,-2.45,.16)
        a,b=V(.10,-2.72,z-.02),V(.34,-2.08,z+.05); pa=cap(P,tuple(a),tuple(b),.100,.085); u=(P-a)@((b-a)/np.linalg.norm(b-a)); co=np.sin(u*30+P[:,0]*14)>.72
        return [(camisa(c,P),W,3200),(ma,B,1900),(ti,B*.84,800),(pa,np.where(co[:,None],hexc('#f3d9a0'),hexc('#c98440')),1200),(bo,B*.80,700),(panuelo(c,P),hexc('#c8362c'),1700)]
    return f
def panadero_tocado(c):
    def f(P):
        q=_eje(P,-.05,.07); a=np.arctan2(q[:,0],q[:,2]); d=ell(q,(.06,1.06,-.06),(1.10,.50,1.12))+.022*np.sin(a*11)*np.clip(q[:,1]-.75,0,.4)*2.5; d=smax(d,-ell(q,(0,.40,-.02),(c.sx[0]+.02,.62,c.sx[2]+.02)),.05)
        ci=smax(np.abs(np.hypot(q[:,0]/c.sx[0],(q[:,2]+.02)/c.sx[2])-1.03)-.055,np.abs(q[:,1]-.70)-.15,.04); return [(d,hexc('#fdfaf1'),3600),(ci,hexc('#e8dfca'),1500)]
    return f,((-1.5,.2,-1.5),(1.5,1.85,1.5))

# ---- De domingo: traje azul claro, chaleco mostaza, pajarita, clavel y canotier
def domingo_ropa(c):
    A,S=hexc('#5f86a6'),hexc('#fbf7ec')
    def f(P):
        L=_traje(c,P,A,S,.80,.12,.28); ve=abierta(c,P,.08,.01,.30,.12); n=V(.62,-1.98,delante(c,.62,-1.98,.19)+.03); q=P-n; a=np.arctan2(q[:,1],q[:,0])
        cl=np.linalg.norm(q/V(1,1,.8),axis=1)-.125-.022*np.sin(a*9+np.linalg.norm(q[:,:2],axis=1)*40); z=delante(c,0,-2.52,.10)+.02; ca=tube(c.M(P),[(.44,-2.44,z-.04),(.24,-2.58,z+.01),(0,-2.54,z+.02)],.022)
        return [*L,(ve,hexc('#d9a437'),2200),(pajarita(c,P,-1.70,delante(c,0,-1.74,.09)+.10),hexc('#a8322c'),800),(cl,hexc('#d23a35'),800),(ho:=_hojas(P,(((.54,-2.14,n[2]-.01),.5),((.70,-2.14,n[2]-.02),-.5)),(.04,.10,.03)),hexc('#5f8f4a'),300),(ca,hexc('#f4cf5c'),500),botones(c,P,((0,-2.06),(0,-2.30),(0,-2.76)),'#f4cf5c',.09,.045)]
    return f
def domingo_tocado(c):
    def f(P):
        q=_eje(P,-.02,-.09); r=np.hypot(q[:,0]/c.w,q[:,2]); R=c.sx[2]+.09; al=smax(smax(np.abs(q[:,1]-.70)-.060,r-1.42,.04),R-.12-r,.03); co=smax(smax(r-R,np.abs(q[:,1]-.98)-.34,.07),-smax(r-R+.10,q[:,1]-1.22,.05),.03)
        ci=smax(np.abs(r-R-.015)-.030,np.abs(q[:,1]-.92)-.13,.02); x=V(.98,.92,.34); la=smin(ell(rot(q,tuple(x),.5,2),tuple(x+V(.05,.13,0)),(.07,.17,.10)),ell(rot(q,tuple(x),-.5,2),tuple(x+V(.05,-.13,0)),(.07,.17,.10)),.03); s=1+.09*np.sin(r*56)*(r>1)+.07*np.sin(q[:,1]*58)*(r<=1)
        return [(smin(al,co,.04),hexc('#ecd08a')[None]*np.clip(s,0,1.2)[:,None],4600),(smin(ci,la,.03),hexc('#a8322c'),1100)]
    return f,((-1.7,.2,-1.7),(1.7,1.6,1.7))

# ---- Tamborilero: chaleco azul con botones de plata, tamboril en bandolera, flauta y sombrero con un clavel
def tamborilero_ropa(c):
    N,Pl,W=hexc('#27466b'),hexc('#d3d8dc'),hexc('#fbf7ec')
    def f(P):
        Q=c.M(P); v=abierta(c,P,.11,.12,.34,.15,.84); ab=.12+(P[:,1]+2.95)*.34; ri=smax(np.abs(c.torso(P,.135))-.032,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-.05)-.035,9),.02); ri=smax(ri,P[:,1]+1.62,.04)
        x=V(-.46,-2.42,delante(c,-.46,-2.42,.16)+.15); u=rot(P,tuple(x),.18,2)-x; r=np.hypot(u[:,0],u[:,1]); ca=smax(r-.40,np.abs(u[:,2])-.17,.03); aro=np.minimum(*[smax(np.abs(r-.41)-.035,np.abs(u[:,2]-s*.15)-.045,.02) for s in (1,-1)]); pa=smax(r-.37,np.abs(u[:,2]-.175)-.02,.015)
        zz=np.abs(((np.arctan2(u[:,1],u[:,0])*8/np.pi)%2)-1)*.24-.12; cu=smax(np.abs(r-.41)-.022,np.abs(u[:,2]-zz)-.022,.015)
        a,b=V(.40,-2.78,delante(c,.40,-2.6,.16)+.05),V(.70,-1.96,delante(c,.64,-2.0,.16)+.06); fl=cap(P,tuple(a),tuple(b),.052,.040); t=(P-a)@((b-a)/np.linalg.norm(b-a)); ag=np.abs(t%.15-.075)<.022
        bt=[(s*xx,y) for s in (1,-1) for xx,y in ((.50,-1.98),(.42,-2.22))]
        return [(camisa(c,P),W,2800),(v,N,3000),(ri,Pl,1100),(banda(c,P,.19,1.,1.18,.060),hexc('#5b3a22'),900),(ca,hexc('#b4492f'),1300),(aro,hexc('#e0b04a'),1100),(pa,hexc('#f4e9cf'),500),(cu,hexc('#f4e9cf'),700),(fl,np.where(ag[:,None],hexc('#3a2416'),hexc('#a86a35')),800),(panuelo(c,P),hexc('#c8302c'),1700),botones(c,P,bt,'#d3d8dc',.12,.05)]
    return f
def tamborilero_tocado(c):
    def f(P):
        q=_eje(P,-.03,.08); d,ci=sombrero(c,q,1.46,.58,y=.68,curva=.15,boca=.08,hundido=.05); n=V(-.80,.96,.66); u=q-n; a=np.arctan2(u[:,1],u[:,0]); cl=np.linalg.norm(u/V(1,1,.8),axis=1)-.17-.028*np.sin(a*9+np.linalg.norm(u[:,:2],axis=1)*34)
        return [(d,hexc('#2a2a33'),4000),(ci,hexc('#c8302c'),900),(cl,hexc('#f6efe6'),900),(_hojas(q,((tuple(n+V(-.18,.02,-.06)),1.1),(tuple(n+V(.12,-.14,-.02)),-.8)),(.06,.15,.04)),hexc('#5f8f4a'),400)]
    return f,((-1.75,.1,-1.75),(1.75,1.65,1.75))

# ---- Herrero: camisa gris, mandil de cuero con remaches, martillo en el bolsillo y gorra con gafas de fragua
def herrero_ropa(c):
    A,B=hexc('#66727d'),hexc('#7a4a2a')
    def f(P):
        pe,ti=peto(c,P,.70,-1.98); bo=smax(np.abs(c.torso(P,.165))-.035,np.maximum(np.abs(P[:,0])-.34,np.abs(P[:,1]+2.68)-.19),.04); bo=smax(bo,-P[:,2],.03); z=delante(c,.1,-2.4,.18)+.02
        a,b=V(.04,-2.76,z-.04),V(.16,-2.16,z+.03); mg=cap(P,tuple(a),tuple(b),.042,.038); u=rot(P,tuple(b),-.2,2)-b; ma=np.maximum.reduce([np.abs(u[:,0])-.20,np.abs(u[:,1])-.085,np.abs(u[:,2])-.085])-.02
        co=smax(np.abs(c.torso(P,.145))-.02,np.maximum(np.abs(P[:,0])-.60,np.abs(P[:,1]+2.12)-.012),.01); co=smax(co,-P[:,2],.02)
        return [(camisa(c,P),A,2600),(pe,B,2200),(ti,B*.72,900),(bo,B*.80,800),(co,hexc('#e0b57a'),500),(mg,hexc('#b98a50'),400),(ma,hexc('#4b535a'),700),(panuelo(c,P),hexc('#b5432c'),1700),botones(c,P,((.54,-2.10),(-.54,-2.10),(.30,-2.53),(-.30,-2.53)),'#d9a94e',.19,.05)]
    return f
def herrero_tocado(c):
    def f(P):
        L,q=_gorra(c,P,hexc('#4d4a48')); gs,lu=[],[]
        for s in (1,-1):
            x=V(s*.30,.90,1.36); u=rot(q,tuple(x),-.45,0)-x; r=np.hypot(u[:,0],u[:,1]); gs.append(smax(smax(r-.245,np.abs(u[:,2])-.10,.03),-smax(r-.175,.03-u[:,2],.02),.02)); lu.append(smax(r-.18,np.abs(u[:,2]-.03)-.03,.02))
        co=smax(np.abs(np.hypot(q[:,0]/(c.sx[0]+.10),(q[:,2]-.02)/(c.sx[2]+.13))-1)-.045,np.abs(q[:,1]-.86-.06*q[:,2])-.07,.03)
        return [*L,(co,hexc('#7a4a2a'),900),(np.minimum(*gs),hexc('#c8923c'),1200),(np.minimum(*lu),hexc('#3d6f74'),500)]
    return f,((-1.5,.2,-1.4),(1.5,1.5,1.75))

# ---- Colmenero: guardapolvo claro, guantes al cinto, un panal y sombrero de paja con el velo recogido y abejas
def _abeja(P,n,g=0.,k=1.):
    u=(rot(P,n,g,2)-V(*n))/k; return ell(u,(0,0,0),(.085,.060,.058))*k,np.minimum(ell(u,(.02,.075,.01),(.042,.065,.018)),ell(u,(-.05,.070,.01),(.036,.055,.018)))*k,np.where((np.sin(u[:,0]*62+.6)>.1)[:,None],hexc('#33241a'),hexc('#f0b530'))
def colmenero_ropa(c):
    A,M=hexc('#f0e6cd'),hexc('#e0a22c')
    def f(P):
        cs=camisa(c,P,.09); ta=smax(np.abs(c.torso(P,.12))-.03,np.abs(P[:,0])-.13,.03); ta=smax(smax(ta,-P[:,2],.02),P[:,1]+1.70,.03); z=delante(c,.52,-2.30,.12)+.02
        bo=smax(np.abs(c.torso(P,.13))-.032,np.maximum(np.abs(P[:,0]+.52)-.21,np.abs(P[:,1]+2.30)-.17),.04); bo=smax(bo,-P[:,2],.03)
        hx=[(.52+x,-2.30+y) for x,y in ((0,0),(.145,0),(-.145,0),(.0725,.125),(-.0725,.125),(.0725,-.125),(-.0725,-.125))]; pn=np.minimum.reduce([smax(np.abs(np.hypot(P[:,0]-x,P[:,1]-y)-.060)-.016,np.abs(P[:,2]-z)-.04,.01) for x,y in hx]); mi=np.minimum.reduce([smax(np.hypot(P[:,0]-x,P[:,1]-y)-.055,np.abs(P[:,2]-z+.01)-.025,.01) for x,y in hx[::2]])
        ci=smax(np.abs(c.torso(P,.15))-.045,np.abs(P[:,1]+2.84)-.075,.03); b,w,col=_abeja(P,(-.50,-1.92,delante(c,-.50,-1.92,.12)+.05),.4,1.1)
        return [(cs,A,3200),(ta,A*.90,700),(bo,A*.86,700),(pn,M,1300),(mi,hexc('#f4c455'),400),(ci,hexc('#8a5a36'),900),(panuelo(c,P),hexc('#dca034'),1700),(b,col,500),(w,hexc('#fbf7ec'),250),botones(c,P,((0,-1.96),(0,-2.24),(0,-2.52)),'#8a5a36',.13,.045)]
    return f
def colmenero_tocado(c):
    def f(P):
        q=_eje(P,.03,-.05); r=np.hypot(q[:,0],q[:,2]); a=np.arctan2(q[:,0],q[:,2]); d,_=sombrero(c,q,1.72,.60,y=.68,curva=.05,boca=.14); s=1+.10*np.sin(r*58)*(r>1)+.08*np.sin(q[:,1]*60)*(r<=1)
        ve=np.hypot(r-1.16,(q[:,1]-.84)*1.05)-.115-.022*np.sin(a*26+q[:,1]*12); nu=np.minimum(*[cap(q,(s_*.05,.84,1.28),(s_*.22,.62,1.50),.05,.085) for s_ in (1,-1)])
        L=[(d,hexc('#e0ba66')[None]*np.clip(s,0,1.2)[:,None],4600),(smin(ve,nu,.05),hexc('#faf6ea'),3000)]
        for n,g in (((.52,1.24,.66),.5),((-.66,1.12,.70),-.4)):
            b,w,col=_abeja(q,n,g,1.5); L+=[(b,col,500),(w,hexc('#fbf7ec'),250)]
        return L
    return f,((-1.95,.2,-1.95),(1.95,1.65,1.95))

ALA=(.66,.84,1.16)
ATUENDOS={
 'vareador':dict(ropa=vareador_ropa,tocado=vareador_tocado,manga='#93402c',recoge=(.62,.84,1.02)),
 'vendimia':dict(ropa=vendimia_ropa,tocado=vendimia_tocado,manga='#f3ead4',recoge=(.66,.80,1.10),paja=1),
 'fiesta':dict(ropa=fiesta_ropa,tocado=fiesta_tocado,manga='#fbf7ec',recoge=(.66,.86,1.04)),
 'pastor':dict(ropa=pastor_ropa,tocado=pastor_tocado,manga='#5f7480',recoge=(.64,.82,1.12)),
 'alcalde':dict(ropa=alcalde_ropa,tocado=alcalde_tocado,manga='#2b3350',recoge=(.66,.86,1.45)),
 'ganster':dict(ropa=ganster_ropa,tocado=ganster_tocado,manga='#2c2c36',recoge=(.66,.78,1.10)),
 'aceite':dict(ropa=aceite_ropa,tocado=aceite_tocado,manga='#eadfc4',recoge=(.66,.80,1.10)),
 'agricultor':dict(ropa=agricultor_ropa,tocado=agricultor_tocado,manga='#b4492f',recoge=(.66,.80,1.10),paja=1),
 'panadero':dict(ropa=panadero_ropa,tocado=panadero_tocado,manga='#fbf7ec',recoge=(.60,.84,1.10)),
 'domingo':dict(ropa=domingo_ropa,tocado=domingo_tocado,manga='#5f86a6',recoge=(.68,.82,1.18),paja=1),
 'tamborilero':dict(ropa=tamborilero_ropa,tocado=tamborilero_tocado,manga='#fbf7ec',recoge=(.66,.82,1.06)),
 'herrero':dict(ropa=herrero_ropa,tocado=herrero_tocado,manga='#66727d',recoge=(.62,.84,1.02)),
 'colmenero':dict(ropa=colmenero_ropa,tocado=colmenero_tocado,manga='#f0e6cd',recoge=(.66,.80,1.10),paja=1),
 'jamon':dict(ropa=jamon_ropa,tocado=jamon_tocado,manga='#6a2030',recoge=(.66,.82,1.16)),
}
def _calvo(c): return lambda P:(c.sc(P,-.25),np.repeat(c.hair[None],len(P),0))
def viste(k):
    import jugadores as J
    a=ATUENDOS[k]; J.WHO['maniqui']=dict(skin='#c9a27c',hair='#c9a27c',age=0,fem=0,wide=1.,pelo=_calvo,ropa=a['ropa'],tocado=a['tocado'],solo=('cloth','hat')); J.IRIS['maniqui']=('#000000','#000000')
    _,_,p=J.build('maniqui'); from empaqueta import guarda
    return k,guarda(f'atuendo-{k}',dict(manga=a['manga'],recoge=a['recoge'],paja=a.get('paja',0)),p),{n:len(x['v']) for n,x in p.items()}
def cuerpos():
    """Medidas de cada personaje, para ajustarle la ropa: cráneo (ancho, alto, fondo) y hombros, respecto al maniquí. `pecas`: la pieza del tocado que son pecas."""
    import jugadores as J
    o={}
    for k,W in J.WHO.items():
        if W.get('lejos') or '-' in k or k=='maniqui': continue
        S=dict(J.BASE,**W.get('forma',{})); w=W['wide']; o[k]=dict(craneo=[round(float(x),3) for x in (S['skull'][0]*w/.87,S['skull'][1]/.99,S['skull'][2]/.88)],hombros=round(S['sh']*w/1.08,3))
        o[k]['pierna']=J.PIERNA[k]
        if W['fem']: o[k]['falda']=1
        if 'tocado' in W and W['tocado'].__qualname__.startswith('pecosa'): o[k]['pecas']=1
    r=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/escena/modelos/cuerpos.json')
    with open(r,'w') as f: f.write('{\n'+',\n'.join(f' "{k}": {json.dumps(v)}' for k,v in o.items())+'\n}\n')
if __name__=='__main__':
    cuerpos()
    with Pool(4) as p:
        for r in p.imap_unordered(viste,sys.argv[1:] or list(ATUENDOS)): print(*r,flush=True)
