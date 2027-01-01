"""Recuerdos de los vecinos: algo de cada uno, modelado para fotografiarlo (scripts/recuerdos.mjs). Como la baraja, no viajan en la app."""
import sys
from multiprocessing import Pool
from sdf import *
from baraja import rad,torno
from ropa import margarita
from empaqueta import guarda
MAD,MAD2,HIE,HIE2,ORO=hexc('#a8713f'),hexc('#7a4a2a'),hexc('#8d949c'),hexc('#5a6068'),hexc('#e0a92e'); VE,MOR,BAR=hexc('#6f8133'),hexc('#3f2b45'),hexc('#b8693c')
def curva(pts,n=6):   # redondea un perfil o un trazo: Catmull-Rom por sus puntos
    p=np.array(pts,float); q=np.vstack([p[:1],p,p[-1:]]); r=[p[0]]
    for i in range(len(p)-1):
        a,b,c,d=q[i:i+4]
        for t in np.linspace(0,1,n+1)[1:]: r.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return [tuple(x) for x in r]
ang=lambda P:np.arctan2(P[:,0],P[:,2])
rayas=lambda t,a,b:np.where((t>0)[:,None],a,b)
def boina(P):
    q=rot(P,(0,0,0),.10,2); d=ell(q,(.08,.05,0),(1.42,.42,1.36)); d=smin(d,ell(q,(-.35,0,.2),(.95,.32,.9)),.2)+.012*np.sin(q[:,0]*5+q[:,2]*4); d=smax(d,-ell(q,(0,-.62,0),(1.05,.62,1.02)),.05); d=smin(d,tor(q,(0,-.30,0),1.06,.075,1),.05)
    return paint([(smin(d,cap(q,(.06,.40,0),(.12,.64,0),.045),.06),hexc('#2b303a')),(tor(q,(0,-.34,0),1.05,.05,1),hexc('#5a3a26'))])
def hogaza(P):
    a=ang(P); d=ell(P,(0,0,0),(1.45,.72,1.40))+.02*np.sin(P[:,0]*5+1)*np.sin(P[:,2]*6); d=smax(d,-P[:,1]-.50,.15)
    co=np.minimum.reduce([cap(P,(x-.28,.70-.28*abs(x),-.62+.1*abs(x)),(x+.28,.70-.28*abs(x),.72-.1*abs(x)),.10) for x in (-.62,0,.62)]); m=smax(d,-co,.10)
    t=np.clip((.12-co)/.10,0,1)[:,None]; c=hexc('#b9742f')*(.9+.12*np.sin(a*7+P[:,1]*6)[:,None]); return m,c+(hexc('#f2d9a2')-c)*t
def calabaza(P):
    a=ang(P); d=ell(P,(0,-.12,0),(1.38,1.0,1.38))+.075*np.abs(np.cos(a*5)); d=smax(d,-ell(P,(0,.95,0),(.34,.28,.34)),.15); ra=cap(P,(0,.62,0),(.22,1.25,.05),.17,.11)+.02*np.cos(a*5)
    zar=tube(P,[(.1,.85,0),(.55,1.02,.35),(.85,.80,.62),(1.0,.95,.80),(1.12,.78,.90)],.04,.03); ho=ell(rot(P,(-.52,.95,.45),.35,2),(-.52,.95,.45),(.48,.05,.36)); return paint([(d,hexc('#dd7a26')),(np.minimum(ra,zar),hexc('#6e7f35')),(ho,hexc('#4f7d36'))])
def cencerro(P):
    Q=P*V(1,1,1.25); cu=torno(Q,[(0,.72),(.44,.72),(.60,.60),(.74,-.2),(.86,-1.05),(.78,-1.05),(.66,-.2),(.50,.5),(0,.55)])-.02; re=smax(np.abs(torno(Q,[(0,.72),(.44,.72),(.60,.60),(.74,-.2),(.86,-1.05),(0,-1.05)]))-.035,np.abs(Q[:,1]+.90)-.10,.02)
    asa=tor(P,(0,.86,0),.27,.07,2); co=smax(np.abs(np.hypot(P[:,0]/1.05,(P[:,1]-1.02)/.52)-.9)-.06,np.abs(P[:,2])-.17,.03); co=smax(co,.84-P[:,1],.02); ba=sph(P,(0,-1.16,0),.19)
    return paint([(cu,hexc('#b9853a')),(re,hexc('#8a5c22')),(asa,HIE2),(co,hexc('#8a3b2a')),(ba,HIE2)])
def queso(P):
    d=smax(rad(P)-1.35,np.abs(P[:,1])-.52,.14); a=ang(P)-.45; cu=smax(np.abs(a)-.38,-P[:,2]*0+.0-rad(P)+.02,.01)*np.maximum(rad(P),.3); de=smax(d,-cu,.02); co=.014*np.sin(a*46)*(np.abs(P[:,1])<.42)
    dentro=(d<-.07)[:,None]; oj=np.minimum.reduce([sph(P,(x,y,z),r) for x,y,z,r in ((.20,.1,.62,.09),(.02,-.18,.80,.07),(.95,.12,.55,.08),(.70,-.15,.30,.07),(.10,.22,.95,.06))]); return smax(de+co,-oj,.03),np.where(dentro,hexc('#f6e3a6'),hexc('#c98f3c'))
def jamon(P):
    q=rot(P,(0,0,0),-.5,2); d=smin(ell(q,(0,-.45,0),(.82,.95,.50)),cap(q,(.06,.3,0),(.10,1.15,0),.34,.17),.35); pz=smin(cap(q,(.10,1.10,0),(.14,1.45,0),.17,.15),ell(q,(.16,1.58,.05),(.15,.20,.15)),.06); cara=smax(ell(q,(-.10,-.52,.22),(.56,.68,.36)),-9+0*q[:,0],.01); gra=smax(ell(q,(-.10,-.52,.20),(.66,.78,.36)),-9+0*q[:,0],.01)
    hu=ell(q,(-.16,-.28,.56),(.13,.11,.06)); cu=tor(rot(q,(.09,1.02,0),0,0),(.09,1.02,0),.21,.045,1); return paint([(d,hexc('#a65a2c')),(gra,hexc('#f0d9a8')),(cara,hexc('#a82e2c')*(1+.12*np.sin(q[:,0]*14+q[:,1]*7)[:,None])),(hu,hexc('#f4e6c8')),(pz,hexc('#2a2226')),(cu,hexc('#e9dcc0'))])
def jarra(P):
    cu=torno(P,[(0,-1.3),*curva([(.58,-1.3),(.90,-.78),(.92,-.2),(.60,.48),(.50,.85),(.62,1.15)]),*curva([(.53,1.15),(.40,.85),(.46,.5)]),(0,.2)])-.03; asa=tube(P,curva([(.50,.85,0),(1.02,.88,0),(1.22,.45,0),(.88,-.10,0)]),.11,.04); pi=ell(P,(-.58,1.08,0),(.26,.15,.22)); pi=smax(pi,-ell(P,(-.50,1.18,0),(.24,.16,.14)),.03); vino=smax(rad(P)-.46,np.abs(P[:,1]-.92)-.03,.01)
    zig=np.abs(P[:,1]+.42-.13*np.abs(((ang(P)*9/6.2832)%1)*4-2)+.13)<.055; c=np.where((zig&(rad(P)>.7))[:,None],hexc('#f2e3c0'),BAR); return paint([(smin(smin(cu,asa,.08),pi,.10),c),(vino,hexc('#6f1626'))])
def cayado(P):
    d=tube(P,[(-.25,-1.75,0),(-.18,.1,0),(-.10,.95,0),(.10,1.42,0),(.48,1.55,0),(.80,1.28,0),(.78,.92,0),(.60,.80,0)],.125,.05)+.012*np.sin(P[:,1]*9+P[:,0]*6); ci=np.minimum.reduce([tor(rot(P,(-.17,y,0),.12*(-1)**i,2),(-.17,y,0),.14,.04,1) for i,y in enumerate((.18,.27,.36))]); fl=tube(P,[(-.06,.22,.12),(.20,-.10,.16),(.14,-.48,.16)],.045,.02)
    return paint([(d,MAD*(1+.14*np.sin(P[:,1]*7+np.sin(P[:,0]*8))[:,None])),(np.minimum(ci,fl),hexc('#b5301f')),(cap(P,(-.25,-1.80,0),(-.25,-1.66,0),.14),HIE2)])
def tamboril(P):
    q=rot(P,(0,-.1,0),.12,2); r=rad(q); a=ang(q); cu=smax(r-1.05,np.abs(q[:,1]+.25)-.72,.03); ar=np.minimum(smax(np.abs(r-1.07)-.075,np.abs(q[:,1]-.45)-.13,.03),smax(np.abs(r-1.07)-.075,np.abs(q[:,1]+.95)-.13,.03)); pi=smax(r-1.0,np.abs(q[:,1]-.52)-.05,.02)
    zz=np.abs(((a*8/6.2832)%1)*2-1); cue=smax(np.abs(r-1.09)-.035,np.abs(q[:,1]+.25-(zz-.5)*1.15)-.05,.02); pal=np.minimum(cap(P,(-.95,.74,.55),(.95,.86,-.25),.065,.05),cap(P,(.75,.80,.72),(-.70,.93,-.45),.065,.05)); bo=np.minimum(ell(P,(-1.02,.74,.58),(.15,.11,.11)),ell(P,(.82,.80,.77),(.15,.11,.11)))
    return paint([(cu,hexc('#b5301f')),(ar,MAD),(pi,hexc('#f3e6c6')),(cue,hexc('#f6efdc')),(np.minimum(pal,bo),hexc('#d6a15c'))])
def miel(P):
    a=ang(P); cu=torno(P,[(0,-1.15),(.80,-1.15),(.92,-1.0),(.92,.35),(.70,.62),(0,.62)])-.03; ta=smax(rad(P)-.90-.05*np.sin(a*12)*np.clip(.92-P[:,1],0,1),np.abs(P[:,1]-.84)-.16,.06); te=smin(ta,ell(P,(0,.98,0),(.86,.15,.86)),.1); cu2=tor(P,(0,.64,0),.76,.055,1); et=smax(np.abs(rad(P)-.95)-.035,np.maximum(np.abs(a-.25)-.55,np.abs(P[:,1]+.35)-.36),.02)
    ab=ell(P,(.25,-.35,1.0),(.20,.14,.10)); cs=rayas(np.sin(P[:,0]*34),hexc('#2a1a14'),hexc('#f0b62a')); al=np.minimum(ell(rot(P,(.18,-.16,1.0),.5,2),(.18,-.16,1.0),(.08,.14,.05)),ell(rot(P,(.34,-.16,.98),-.5,2),(.34,-.16,.98),(.08,.14,.05)))
    cd=rayas(np.sin(P[:,0]*9)*np.sin(P[:,2]*9),hexc('#d9483a'),hexc('#f7efdd')); return paint([(cu,hexc('#e8981c')),(te,cd),(cu2,hexc('#b98a4a')),(et,hexc('#f7eed6')),(ab,cs),(al,hexc('#cfe0e4'))],0,.01)
def herradura(P):
    Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); arc=curva([(0,-1.20,0),(.52,-1.08,0),(.92,-.66,0),(1.06,-.05,0),(.98,.60,0),(.74,1.16,0)],4); d=tube(Q,arc,.27,.05); d=smax(d,np.abs(P[:,2])-.15,.05); ra=smax(tube(Q,[(a*1.0,b*1.0,.17) for a,b,_ in arc],.075,.03),-9+0*P[:,0],.01); d=smax(d,-ra,.03)
    cl=np.minimum.reduce([box(rot(Q,(x,y,.12),g,2),(x,y,.12),(.055,.085,.06),.02) for x,y,g in ((.40,-1.12,-.3),(.80,-.80,-.9),(1.03,-.25,-1.5),(1.03,.32,1.45),(.86,.86,1.25))]); return paint([(d,HIE),(cl,hexc('#33373d'))])
def alcuza(P):
    cu=torno(P,[(0,-1.15),(.90,-1.15),(.92,-1.05),(.86,-.55),(.26,.55),(.24,.85),(0,.85)])-.02; ta=smin(torno(P,[(0,.82),(.32,.82),(.32,.92),(.10,1.08),(0,1.08)]),sph(P,(0,1.14,0),.10),.04); pi=cap(P,(-.60,-.55,0),(-1.22,.78,0),.13,.055); asa=smax(tube(P,curva([(.24,.68,0),(.85,.72,0),(1.12,.25,0),(.80,-.42,0)]),.085,.03),np.abs(P[:,2])-.10,.03); br=cap(P,(-.25,.35,0),(-.98,.28,0),.04)
    ar=np.minimum(tor(P,(0,-1.08,0),.92,.05,1),tor(P,(0,-.50,0),.84,.035,1)); g=ell(P,(-1.24,.60,.0),(.07,.12,.07)); return paint([(np.minimum(cu,np.minimum(pi,br)),hexc('#b9c2c6')),(np.minimum(ta,asa),hexc('#8f9aa0')),(ar,hexc('#e6ebec')),(g,hexc('#b8b02c'))])
def ramo(P):
    ej=np.array([(-.95,-1.25,0),(-.45,-.55,.05),(.05,.10,0),(.40,.75,.05),(.62,1.45,0)],float); sg=[(1,(.95,.05,.1)),(2,(-.75,.85,.1)),(1,(-1.05,.05,-.05))]; ta=tube(P,ej.tolist(),.06,.04); H,O=[],[]
    def hoja(c,an,z,s=1.): m=c+V(np.cos(an),np.sin(an),z)*.36*s; q=rot(P,tuple(m),an,2); H.append(ell(q,tuple(m),(.38*s,.12*s,.05)))
    for k,fin in sg:
        a=ej[k]; b=np.array(fin); ta=np.minimum(ta,cap(P,tuple(a),tuple(b),.045,.03)); g=np.arctan2(*(b-a)[1::-1])
        for u,lado in ((.45,1),(.7,-1),(1.,0)): hoja(a+(b-a)*u,g+lado*.75,.15*lado)
        O.append(ell(P,tuple(a+(b-a)*.55+V(.02,-.20,.16)),(.15,.20,.15)))
    for i,u in enumerate(np.linspace(.9,3.9,7)): k=min(int(u),3); c=ej[k]+(ej[k+1]-ej[k])*(u-k); hoja(c,1.05+(.8 if i%2 else -.8),.2*(-1)**i)
    hoja(ej[4]-V(.1,.2,0),1.2,0); O+= [ell(P,(.42,.35,.20),(.15,.20,.15)),ell(P,(-.28,-.62,.22),(.15,.20,.15))]
    return paint([(ta,hexc('#7a6238')),(np.minimum.reduce(H),np.where((P[:,2]>.0)[:,None],hexc('#7d9148'),hexc('#a9b88a'))),(np.minimum.reduce(O[::2]),MOR),(np.minimum.reduce(O[1::2]),VE)],0,.01)
def cata(P):   # vaso de cata: azul, para que el color del aceite no influya
    cu=torno(P,[(0,-1.0),*curva([(.52,-1.0),(.88,-.62),(.99,-.12),(.90,.40),(.62,.88)]),*curva([(.54,.88),(.80,.38),(.87,-.12),(.52,-.75)]),(0,-.78)])-.02; ac=smax(rad(P)-.84,np.abs(P[:,1]+.02)-.05,.02); br=ell(rot(P,(-.52,.10,.72),.25,2),(-.52,.10,.72),(.07,.30,.08)); t=np.clip((P[:,1]+1)/1.9,0,1)[:,None]
    return paint([(cu,hexc('#1f4f9c')+(hexc('#4f8ad0')-hexc('#1f4f9c'))*t),(ac,hexc('#c6b52e')),(br,hexc('#cfe2f7'))])
def llave(P):
    q=rot(P,(0,.9,0),.35,2); an=smax(tor(q,(0,.72,0),.36,.13,2),np.abs(q[:,2])-.10,.03); ca=smax(cap(q,(0,.35,0),(0,-1.15,0),.11),np.abs(q[:,2])-.09,.03); di=np.minimum.reduce([box(q,(.17,y,0),(.13,.07,.07),.02) for y in (-.72,-.94,-1.14)]); ar=tor(rot(P,(0,1.18,0),.9,1),(-.02,1.22,0),.26,.04,2); cad=np.minimum.reduce([tor(rot(P,(.30+.09*i,1.16-.20*i,0),(i%2)*1.5,1),(.30+.09*i,1.16-.20*i,0),.10,.03,2) for i in range(4)])
    f=rot(P,(.72,-.05,0),.15,2); pl=smax(box(f,(.72,-.05,0),(.42,.56,.07),.10),-sph(f,(.72,.36,0),.08),.03); ol=ell(rot(f,(.72,-.14,.08),.5,2),(.72,-.14,.08),(.15,.22,.07)); ho=ell(rot(f,(.86,.10,.08),.6,2),(.86,.10,.08),(.16,.055,.04)); return paint([(np.minimum(an,smin(ca,di,.03)),ORO),(np.minimum(ar,cad),HIE),(pl,hexc('#3f8a55')),(ol,MOR),(ho,hexc('#d5e08a'))])
def cesta(P):
    a=ang(P); r=rad(P); t=P[:,1]; cu=torno(P,[(0,-1.0),(.78,-1.0),(1.12,.10),(1.02,.10),(.70,-.90),(0,-.90)])-.02; tr=.035*np.sin(a*16)*np.sign(np.sin(t*17)); bo=tor(P,(0,.12,0),1.08,.095,1)+.025*np.sin(a*26); asa=tor(P,(0,.10,0),1.06,.075,2)+.02*np.sin(np.arctan2(P[:,1],P[:,0])*30); asa=smax(asa,.10-P[:,1],.02); O=[]; g=np.random.default_rng(3)
    for i in range(34): u=g.uniform(0,6.283); s=np.sqrt(g.uniform(0,1))*.84; O.append(ell(P,(s*np.cos(u),.16+.22*(1-s)+g.uniform(-.04,.05),s*np.sin(u)),(.15,.17,.15)))
    c=rayas(np.sin(a*16)*np.sign(np.sin(t*17)),hexc('#cf9a55'),hexc('#a87138')); return paint([(cu+tr,c),(np.minimum(bo,asa),hexc('#b57f40')),(np.minimum.reduce(O[::2]),VE),(np.minimum.reduce(O[1::2]),MOR)],0,.01)
def rodillo(P):
    q=rot(P,(0,0,0),.72,2); cu=smax(np.hypot(q[:,0],q[:,2])-.42,np.abs(q[:,1])-.98,.08); em=np.hypot(q[:,0],q[:,2]); em=np.minimum(smax(em-.15-.05*np.cos((np.abs(q[:,1])-1.3)*5),np.abs(np.abs(q[:,1])-1.32)-.34,.08),smax(em-.24,np.abs(np.abs(q[:,1])-1.02)-.05,.03))
    ha=(noise(P,5,2)*.5+.5)*np.clip(P[:,1]*.6+.8,0,1); c=hexc('#d6a566')*(1+.06*np.sin(q[:,0]*22+np.sin(q[:,1]*3)*2)[:,None]); return paint([(cu,c+(hexc('#fbf6ea')-c)*(ha>.55)[:,None]*.75),(em,hexc('#b5301f'))])
def magdalena(P):
    a=ang(P); r=rad(P); pa=smax(r-.72-.20*(P[:,1]+.5)-.035*np.sin(a*22),np.abs(P[:,1]+.72)-.44,.05); ma=ell(P,(0,-.20,0),(1.02,.42,1.02)); cr=np.minimum.reduce([tor(P,(0,y,0),R,.24,1)+.03*np.sin(a*9+y*9) for y,R in ((.08,.58),(.40,.36))]); cr=smin(cr,ell(P,(0,.62,0),(.36,.34,.36)),.12)
    f=V(.08,1.14,.10); fr=ell(P,tuple(f),(.27,.34,.27)); q=P-f; pe=(np.sin(np.arctan2(q[:,0],q[:,2])*8)*np.sin(q[:,1]*26)>.62)[:,None]; ho=np.minimum.reduce([cap(P,f+V(0,.30,0),f+V(.26*np.cos(x),.38,.26*np.sin(x)),.06,.03) for x in np.linspace(0,5.2,6)])
    return paint([(pa,rayas(np.sin(a*22),hexc('#e79aa9'),hexc('#f7e6dc'))),(ma,hexc('#c98a45')),(cr,hexc('#fbf3e4')),(fr,np.where(pe,hexc('#f8e3a8'),hexc('#d62f2d'))),(ho,hexc('#4f8d3a'))],0,.012)
def timbre(P):
    q=rot(P,(0,0,0),.35,0); cu=smax(np.abs(ell(q,(0,-.10,0),(1.12,.86,1.12)))-.05,-.12-q[:,1],.04); ba=torno(q,[(0,-.42),(.96,-.42),(1.02,-.30),(1.02,-.16),(0,-.16)])-.02; bo=ell(q,(0,.80,0),(.20,.10,.20)); pa=smin(cap(q,(.95,-.30,.35),(1.42,-.22,.72),.09,.10),ell(q,(1.48,-.20,.78),(.22,.10,.18)),.05)
    ma=smax(np.abs(np.hypot(q[:,1]+.88,q[:,2])-.34)-.09,np.abs(q[:,0])-.26,.04); ray=smax(np.abs(ell(q,(0,-.10,0),(1.14,.88,1.14)))-.04,np.abs(q[:,1]-.16)-.05,.02); return paint([(cu,hexc('#d8452f')),(ba,HIE),(bo,HIE),(pa,HIE2),(ma,HIE2),(ray,hexc('#f6f0e2'))])
def yunque(P):
    Q=P.copy(); Q[:,2]=np.abs(Q[:,2]); cu=box(P,(.10,.42,0),(.86,.26,.42),.05); pi=smax(cap(P,(-.70,.44,0),(-1.58,.56,0),.36,.06),P[:,1]-.68,.04); cin=smax(np.maximum(np.abs(P[:,0]-.05)-.34-.42*np.clip(-P[:,1]-.25,0,1)**1.3,np.abs(P[:,2])-.26-.22*np.clip(-P[:,1]-.25,0,1)),np.abs(P[:,1]+.28)-.58,.06); ba=box(P,(.05,-.92,0),(.92,.16,.52),.06); d=smin(smin(cu,pi,.10),smin(cin,ba,.10),.10)
    d=smax(d,-box(P,(.72,.70,0),(.08,.2,.08),.01),.02); he=(P[:,1]>.62)[:,None]; ma=smin(box(rot(P,(.15,.95,.10),.5,1),(.15,.92,.10),(.36,.17,.18),.05),-9+99+0*P[:,0],.01); mg=cap(rot(P,(.15,.95,.10),.5,1),(.15,.92,.10),(.15,.98,1.35),.075,.085); return paint([(d,np.where(he,hexc('#a4acb3'),hexc('#4e555c'))),(ma,HIE2),(mg,MAD)])
def campana(P):
    cu=torno(P,[(0,.62),(.30,.62),(.48,.42),(.58,-.10),(.72,-.62),(1.02,-.98),(.94,-1.02),(.62,-.66),(.46,-.10),(.34,.36),(0,.46)])-.03; an=np.minimum(smax(np.abs(rad(P)-.63)-.04,np.abs(P[:,1]+.24)-.035,.02),smax(np.abs(rad(P)-.80)-.05,np.abs(P[:,1]+.68)-.04,.02)); ba=smin(cap(P,(0,.3,0),(0,-1.05,0),.06),sph(P,(0,-1.14,0),.17),.05)
    yu=smax(box(P,(0,1.02,0),(1.18,.24,.26),.06),-(ell(P,(0,1.52,0),(.9,.28,.6))),.05); he=np.minimum.reduce([box(P,(x,.92,0),(.07,.36,.30),.02) for x in (-.34,.34)]); ej=cap(P,(-1.38,.96,0),(1.38,.96,0),.09); cu2=tube(P,[(.02,-1.25,.02),(.10,-1.50,.06),(.02,-1.75,.10)],.045); return paint([(cu,hexc('#c08a35')),(an,hexc('#9a6a22')),(ba,HIE2),(yu,MAD2*(1+.1*np.sin(P[:,0]*9)[:,None])),(np.minimum(he,ej),HIE2),(cu2,hexc('#d8bd86'))])
def castanuelas(P):
    L=[]
    for s in (-1,1):
        c=V(.62*s,-.35+.12*s,0); q=rot(P,tuple(c),.42*s,2)-c
        for z in (.20,-.20):
            d=ell(q,(0,-.10,z),(.60,.66,.20)); d=smin(d,box(q,(0,.52,z*.9),(.30,.14,.11),.05),.12); d=smax(d,-ell(q,(0,-.10,z*.1),(.42,.46,.16)),.04); L.append((d,hexc('#5a2c1c')*(1+.16*np.sin(q[:,0]*14+np.sin(q[:,1]*4)*1.5)[:,None])))
        L.append((tube(P,[tuple(c+V(0,.56,.20)),tuple(c+V(-.12*s,.95,.10)),(.05*s,1.25,.05)],.055),hexc('#d8452f')))
    n=V(0,1.28,.06); la=smin(ell(P,tuple(n),(.16,.13,.13)),np.minimum.reduce([tube(P,[tuple(n),tuple(n+V(.42*s,.28,.02)),tuple(n+V(.50*s,.02,.04)),tuple(n)],.06,.03) for s in (-1,1)]+[cap(P,tuple(n),tuple(n+V(.20*s,-.42,.14)),.05,.08) for s in (-1,1)]),.04); return paint([*L,(la,hexc('#f0b93a'))])
def sombrero(P):
    q=rot(P,(0,0,0),.22,2); r=np.hypot(q[:,0],q[:,2]); al=smax(np.abs(q[:,1]+.38-.10*np.clip(r-.8,0,1)*np.abs(q[:,0]))-.05,r-1.48,.05); co=smax(r-.78+.10*(q[:,1]+.4),np.abs(q[:,1]-.02)-.42,.12); co=smax(co,-ell(q,(0,.52,0),(.26,.16,.56)),.10); ci=smax(r-.80+.10*(q[:,1]+.4),np.abs(q[:,1]+.20)-.12,.03); n=V(-.80,-.20,.20)
    pl=tube(q,[(.62,-.20,.50),(.86,.30,.52),(.80,.80,.40)],.10,.06,True)+.02*np.sin(q[:,1]*30); return paint([(smin(al,co,.08),hexc('#4a362c')),(ci,hexc('#b3302a')),(pl,hexc('#f0e6d0'))])
def botella(P):
    d=torno(P,[(0,-1.15),(.46,-1.15),(.52,-1.05),(.52,.10),(.44,.36),(.20,.62),(.17,1.05),(0,1.05)])-.03; et=smax(rad(P)-.565,np.abs(P[:,1]+.48)-.34,.03); et=smax(et,-P[:,2]+.05,.03); ra=np.minimum.reduce([sph(P,(x,y,.56),.065) for x,y in ((-.07,-.36),(.07,-.36),(0,-.48),(-.13,-.48),(.13,-.48),(-.06,-.60),(.06,-.60),(0,-.71))]); ca=smax(rad(P)-.215,np.abs(P[:,1]-.92)-.24,.03)
    co=smax(np.hypot(P[:,0]-.78,P[:,2]-.25)-.15,np.abs(P[:,1]+1.0)-.17,.05); return paint([(d,hexc('#2f4a34')),(et,hexc('#f3e6c8')),(ra,hexc('#7c2340')),(ca,hexc('#7c2340')),(co,hexc('#c99a62'))])
def cuchillo(P):
    q=rot(P,(0,0,0),-.80,2); an=.19-.07*np.clip((q[:,1]-.5)/1.3,0,1); ho=smax(smax(np.abs(q[:,0])-an,np.abs(q[:,2])-.045,.03),np.abs(q[:,1]-.58)-1.10,.10); ma=box(q,(0,-1.05,0),(.19,.52,.13),.10); ma=smax(ma,-ell(q,(.26,-1.0,0),(.12,.34,.3)),.06); gu=box(q,(0,-.52,0),(.22,.07,.14),.04); re=np.minimum.reduce([ell(q,(0,y,.13),(.055,.055,.03)) for y in (-.82,-1.08,-1.34)]); return paint([(ho,hexc('#cfd6da')),(ma,hexc('#3a2620')),(gu,HIE2),(re,ORO)])
def veleta(P):
    po=cap(P,(0,-1.35,0),(0,.55,0),.06); ba=smax(rad(P)-.34+.25*(P[:,1]+1.4),np.abs(P[:,1]+1.25)-.14,.05); cr=np.minimum(cap(P,(-.72,-.45,0),(.72,-.45,0),.045),cap(P,(0,-.45,-.72),(0,-.45,.72),.045)); bo=np.minimum(sph(P,(0,-.45,0),.13),np.minimum.reduce([sph(P,c,.10) for c in ((-.78,-.45,0),(.78,-.45,0),(0,-.45,.78))]))
    fl=cap(P,(-1.15,.22,0),(1.10,.22,0),.05); pu=smax(smax(np.abs(P[:,1]-.22)+(P[:,0]-1.50)*.55,1.02-P[:,0],.02),np.abs(P[:,2])-.06,.03); co=smax(smax(np.abs(P[:,1]-.22)-.26+.5*np.clip(P[:,0]+1.0,-.3,.3),np.abs(P[:,0]+1.10)-.24,.03),np.abs(P[:,2])-.06,.03)
    Z=np.abs(P[:,2])-.08; cu=ell(P,(0,.62,0),(.52,.24,.20)); ho=ell(P,(.46,.58,0),(.24,.18,.17)); oj=ell(P,(.30,.84,0),(.10,.16,.09)); pa=np.minimum.reduce([cap(P,(x,.50,0),(x+.02,.28,0),.075,.06) for x in (-.34,-.16,.16,.32)]); ra=tube(P,[(-.50,.68,0),(-.68,.78,0),(-.62,.92,0),(-.74,.96,0)],.035); ce=smin(smin(cu,ho,.10),np.minimum(oj,np.minimum(pa,ra)),.06); return paint([(np.minimum(po,np.minimum(cr,fl)),HIE2),(ba,HIE2),(bo,ORO),(np.minimum(pu,co),hexc('#b5301f')),(ce,hexc('#3a3338'))])
def ahumador(P):
    c=V(.20,-.20,0); q=P-c; r=np.hypot(q[:,0],q[:,2]); cu=smax(r-.55,np.abs(q[:,1]+.15)-.68,.05); ta=torno(q,[(0,.50),(.58,.50),(.50,.72),(.26,.98),(0,1.02)])-.02; pi=cap(P,(.26,.72,0),(-.34,1.30,0),.20,.13); pi=smax(pi,-cap(P,(-.1,1.06,0),(-.6,1.55,0),.08),.02); an=np.minimum.reduce([tor(q,(0,y,0),.56,.04,1) for y in (-.78,.46)]); re=smax(np.abs(r-.68)-.02,np.minimum.reduce([np.abs(q[:,1]-y)-.03 for y in (-.55,-.2,.15)]),.02)
    X=(P[:,0]-1.14); fu=smax(smax(np.abs(P[:,2])-.44,np.abs(P[:,1]+.28)-.60,.05),np.abs(X)-.22-.05*np.cos(P[:,1]*26),.04); tb=np.minimum(box(P,(.90,-.28,0),(.045,.68,.50),.03),box(P,(1.42,-.28,0),(.045,.68,.50),.03)); hu=np.minimum.reduce([sph(P,a,b) for a,b in (((-.66,1.42,0),.15),((-.90,1.56,.05),.20),((-1.20,1.52,0),.15))]); return paint([(smin(cu,ta,.03),hexc('#c4ccd0')),(pi,hexc('#aeb7bc')),(an,HIE),(re,HIE2),(fu,hexc('#8e3f2a')),(tb,MAD),(hu,hexc('#f4f1ea'))])
def cuchara(P):
    q=rot(P,(0,0,0),.62,2); pa=cap(q,(0,-.45,0),(0,1.55,0),.085,.065); r=rad(q); cu=smax(ell(q,(0,-.78,0),(.44,.56,.44)),-(.045-np.abs(((q[:,1]+.1)*5.2)%1-.5)/5.2)-np.clip(r-.24,-9,0)*9,.02); bo=sph(q,(0,1.56,0),.11); go=smin(ell(q,(0,-1.18,0),(.28,.20,.28)),smin(cap(P,(.68,-.95,0),(.70,-1.34,0),.07,.06),ell(P,(.70,-1.48,0),(.15,.19,.15)),.08),.12); return paint([(np.minimum(pa,bo),MAD),(cu,hexc('#c08a4e')),(go,hexc('#e8a01c'))])
def vela(P):
    a=ang(P); ve=smax(rad(P)-.34-.02*np.sin(a*5+P[:,1]*3),np.abs(P[:,1]-.10)-.72,.06); go=np.minimum.reduce([cap(P,(.34*np.cos(t),.78,.34*np.sin(t)),(.36*np.cos(t),y,.36*np.sin(t)),.06,.085) for t,y in ((.6,.20),(1.7,-.05),(2.7,.34),(4.2,.1))]); me=cap(P,(0,.80,0),(.02,1.0,0),.03); ll=smax(ell(P,(0,1.20,0),(.15,.34,.15)),-9+0*P[:,0],.01); ll=smin(ll,cap(P,(0,1.3,0),(.04,1.56,0),.07,.01),.10); pl=torno(P,[(0,-.66),(.60,-.66),(.92,-.50),(.96,-.56),(.64,-.80),(.30,-.84),(0,-.84)])-.03; as_=tor(P,(.98,-.58,.0),.22,.055,2)
    return paint([(smin(ve,go,.06),hexc('#edc66c')),(me,hexc('#3a2a22')),(ll,hexc('#ff9d2e')),(smax(ell(P,(0,1.13,.12),(.08,.17,.08)),-9+0*P[:,0],.01),hexc('#fff0a8')),(np.minimum(pl,as_),hexc('#c08a35'))])
def molinillo(P):
    pa=cap(P,(0,-1.55,-.12),(0,.42,-.12),.06); L=[(pa,MAD)]; c=V(0,.42,0); K=('#d8452f','#f0b93a','#2f8f7f','#3f78b8')
    for i in range(4):
        q=rot(P,tuple(c),i*np.pi/2+.25,2)-c; d=smax(smax(-q[:,0],-(q[:,1]-.0),.02),q[:,0]+q[:,1]*.72-1.02,.03); d=smax(d,q[:,0]-q[:,1]*1.02,.03); z=.02+.30*np.clip(q[:,1]-q[:,0]*.9,0,1)*np.clip(q[:,1],0,1); L.append((smax(d,np.abs(q[:,2]-z)-.045,.03),hexc(K[i])))
        pu=smax(ell(q,(.12,.22,.20),(.15,.30,.05)),-9+0*q[:,0],.01); L.append((pu,hexc(K[i])*1.12))
    L.append((ell(P,(0,.42,.26),(.13,.13,.10)),ORO)); return paint(L)
def regadera(P):
    c=V(.15,-.25,0); q=P-c; cu=smax(np.hypot(q[:,0],q[:,2])-.72+.06*q[:,1],np.abs(q[:,1])-.72,.06); an=np.minimum.reduce([tor(q,(0,y,0),.72-.06*y,.05,1) for y in (-.66,.66)]); pi=cap(P,(-.45,-.70,0),(-1.35,.62,0),.17,.11); ro=smax(cap(P,(-1.32,.58,0),(-1.52,.86,0),.16,.34),np.linalg.norm(P-V(-1.32,.58,0),axis=1)-.36,.02); a1=tube(P,curva([(.55,.42,0),(.62,1.15,0),(0,1.30,0),(-.38,.44,0)]),.075); a2=tube(P,curva([(.80,.35,0),(1.38,.20,0),(1.22,-.45,0),(.86,-.72,0)]),.075)
    ta=smax(np.hypot(q[:,0],q[:,2])-.66,np.abs(q[:,1]-.70)-.05,.02); ta=smax(ta,q[:,0]+.02,.02); go=np.minimum.reduce([ell(P,(-1.62-.06*i,.62-.26*i,.1*(-1)**i),(.05,.09,.05)) for i in range(4)]); return paint([(smin(cu,pi,.06),hexc('#5f8f7b')),(np.minimum(an,np.minimum(a1,a2)),hexc('#3f6658')),(ro,hexc('#c9a050')),(ta,hexc('#3f6658')),(go,hexc('#9fd0e4'))])
def zanahorias(P):
    L=[]; H=[]; n=V(0,.52,0)
    for i,(x,z,g) in enumerate(((-.62,.05,.42),(-.22,.34,.14),(.24,.30,-.16),(.64,.02,-.42),(.0,-.25,0))):
        a=V(x*.45,.38,z); b=V(x*1.25+np.sin(-g)*.2,-1.35+.12*(i%2),z*1.1); d=cap(P,a,b,.27,.05); t=(P-a)@(b-a)/((b-a)@(b-a)); L.append(d+.016*np.abs(np.sin(t*17+i))); 
        for k in (-1,0,1): H.append(tube(P,curva([tuple(a+V(0,.1,0)),tuple(V(x*.35+k*.1,.95,z*.5)),tuple(V(x*1.0+k*.28,1.45+.1*(k==0),z+.08*k))]),.05,.03)); H.append(ell(P,tuple(V(x*1.0+k*.28,1.50+.1*(k==0),z+.08*k)),(.15,.20,.13))+.02*np.sin(P[:,0]*25)*np.sin(P[:,1]*25))
    cu=tor(P,(0,.66,0),.36,.07,1); return paint([(np.minimum.reduce(L),hexc('#e57a22')),(np.minimum.reduce(H),hexc('#5d9440')),(cu,hexc('#d8bd86'))])
def cerezas(P):
    c=[V(-.62,-.72,.1),V(.58,-.95,0)]; t=V(.18,1.15,0); fr=np.minimum.reduce([smax(sph(P,tuple(x),.62),-sph(P,tuple(x+V(.02,.68,0)),.20),.12) for x in c]); ra=np.minimum.reduce([tube(P,curva([tuple(x+V(0,.50,0)),tuple(x*.5+t*.42+V(-.10,.1,0)),tuple(t)]),.055) for x in c]); ho=lambda d,g,l:smax(ell(rot(P,tuple(d),g,2),tuple(d),(l,.30,.09)),-9+0*P[:,0],.01)
    br=np.minimum.reduce([ell(rot(P,tuple(x+V(-.22,.22,.50)),.6,2),tuple(x+V(-.22,.22,.50)),(.08,.17,.06)) for x in c]); return paint([(fr,hexc('#c11f33')),(br,hexc('#f2a3a8')),(smin(ra,sph(P,tuple(t),.10),.05),hexc('#7a5a2c')),(np.minimum(ho(V(.72,1.12,.02),-.15,.58),ho(V(-.28,1.34,-.02),.35,.48)),hexc('#4f8a3c'))])
def seta(P):
    pi=torno(P,[(0,-1.35),*curva([(.40,-1.35),(.58,-1.0),(.46,-.4),(.34,.25)]),(0,.3)])-.03; so=smax(ell(P,(0,.20,0),(1.28,.98,1.28)),-(P[:,1]-.18+.10*np.clip(rad(P)-.5,0,1)),.14); po=smax(rad(P)-1.10,np.abs(P[:,1]-.16)-.07,.05); q=P-V(.98,0,.45); p2=torno(q,[(0,-1.35),(.20,-1.35),(.26,-1.1),(.16,-.62),(0,-.6)])-.02; s2=smax(ell(q,(0,-.68,0),(.46,.42,.46)),-(q[:,1]+.68),.06); ho=ell(rot(P,(-.38,.98,.62),.5,2),(-.38,.98,.62),(.30,.06,.17)); he=np.minimum.reduce([cap(P,(x,-1.38,z),(x*1.18,-1.38+h,z*1.18),.05,.015) for x,z,h in ((-.62,.35,.55),(-.75,.1,.40),(-.50,.55,.42),(.35,.75,.45),(.55,.82,.34))])
    return paint([(pi,hexc('#efe0c0')),(so,hexc('#a8612c')*(1+.05*np.sin(P[:,0]*6)*np.sin(P[:,2]*6))[:,None]),(po,hexc('#dcc48a')),(p2,hexc('#efe0c0')),(s2,hexc('#a8612c')),(ho,hexc('#8a9a3c')),(he,hexc('#6f8f3c'))])
def esquila(P):
    q=P*V(1,1,1.15); cu=torno(q,[(0,.45),(.40,.45),(.62,.15),(.72,-.45),(.82,-1.0),(.72,-1.0),(.60,-.4),(.48,.12),(0,.28)])-.03; an=smax(np.abs(rad(q)-.755)-.04,np.abs(P[:,1]+.62)-.05,.02); ba=smin(cap(P,(0,.2,0),(0,-1.05,0),.06),sph(P,(0,-1.15,0),.18),.04); co=smax(np.abs(np.hypot(P[:,0]/1.28,(P[:,1]-.95)/.78)-.95)-.07,np.abs(P[:,2])-.24,.04); he=box(P,(1.10,.72,0),(.20,.16,.29),.04); ta=np.minimum.reduce([ell(P,(x,y,.25),(.07,.07,.04)) for x,y in ((-.95,1.35),(-.5,1.58),(0,1.67),(.5,1.58),(.95,1.35))]); return paint([(cu,hexc('#d19a35')),(an,hexc('#9a6a22')),(ba,HIE2),(co,hexc('#7a3f26')),(he,HIE),(ta,ORO)])
def prismaticos(P):
    Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); q=rot(P,(0,0,0),0,2); e=V(.62,0,0); r=np.hypot(Q[:,0]-.62,P[:,2]); tu=smax(r-.50+.14*np.clip(P[:,1]+.2,0,.9),np.abs(P[:,1]+.05)-.98,.06); oc=smax(r-.40,np.abs(P[:,1]-1.05)-.17,.05); ob=smax(np.abs(r-.50)-.07,np.abs(P[:,1]+.98)-.13,.03); le=smax(r-.42,np.abs(P[:,1]+.98)-.05,.02); lo=smax(r-.28,np.abs(P[:,1]-1.20)-.04,.02); pu=box(P,(0,.10,0),(.30,.42,.16),.08); ru=smax(np.hypot(P[:,0],P[:,2])-.20+.02*np.cos(np.arctan2(P[:,0],P[:,2])*12),np.abs(P[:,1]-.52)-.20,.03)
    f=lambda P:P; cu=np.minimum(smax(np.abs(r-.505+.14*np.clip(P[:,1]+.2,0,.9))-.022,np.abs(P[:,1]+.45)-.05,.02),smax(np.abs(r-.505+.14*np.clip(P[:,1]+.2,0,.9))-.022,np.abs(P[:,1]-.35)-.05,.02)); return paint([(tu,hexc('#4f5f3c')),(np.minimum(oc,ob),hexc('#2f3330')),(np.minimum(le,lo),hexc('#8fb8cf')),(smin(pu,ru,.03),hexc('#3a4136')),(cu,ORO)])
def castanas(P):
    a=ang(P); co=smax(rad(P)-.16-.58*np.clip((P[:,1]+1.5)/2.0,0,1),smax(P[:,1]-.45-.10*np.cos(a*2+1),-P[:,1]-1.5,.02),.04); le=np.sin(P[:,1]*26+np.sin(a*1.0))*(np.sin(a*9+P[:,1]*3)>-.5); col=rayas(le-.55,hexc('#9a8f80'),hexc('#f0e4cc')); C=[]; B=[]; g=np.random.default_rng(5)
    for x,y,z in ((-.36,.52,.24),(.32,.50,.30),(0,.56,-.34),(.02,.88,.10),(-.42,.62,-.22),(.46,.60,-.16),(.80,-1.28,.55)): t=g.uniform(-.5,.5); q=rot(P,(x,y,z),t,2)-V(x,y,z); d=smin(ell(q,(0,0,0),(.30,.26,.23)),cap(q,(0,.15,0),(0,.34,0),.10,.02),.10); C.append(smax(d,-box(q,(0,.02,.25),(.15,.016,.08),.01),.02)); B.append(ell(q,(0,-.17,0),(.20,.12,.17)))
    return paint([(co,col),(np.minimum.reduce(C),hexc('#6a2f18')),(np.minimum.reduce(B),hexc('#c99a66'))])
def cepillo(P):   # garlopín de carpintero, con su viruta
    q=rot(P,(0,0,0),.14,2); cu=box(q,(0,-.35,0),(1.45,.32,.38),.07); bo=rot(q,(.05,-.05,0),-.55,2)-V(.05,-.05,0); hu=box(bo,(0,.22,0),(.17,.52,.25),.03); cu=smax(cu,-hu,.02); ho=box(bo,(.07,.38,0),(.035,.78,.22),.015); cn=box(bo,(-.05,.34,0),(.07,.58,.20),.03); pu=smin(ell(q,(-1.02,.22,0),(.22,.26,.22)),cap(q,(-1.02,-.1,0),(-1.02,.1,0),.12),.08); ma=tube(q,curva([(.86,-.10,0),(.92,.52,0),(1.22,.58,0),(1.30,.10,0),(1.20,-.10,0)]),.11,.04)
    s=(P[:,0]+.55); a=np.arctan2(P[:,1]-.95,P[:,0]+.45); r=np.hypot(P[:,0]+.45,P[:,1]-.95); es=np.minimum.reduce([np.abs(r-(.14+.17*(a+np.pi)/6.2832+.17*k))-.028 for k in range(3)]); vi=smax(smax(es,r-.52,.02),np.abs(P[:,2])-.20,.02); return paint([(cu,hexc('#b9793c')*(1+.08*np.sin(q[:,1]*26+np.sin(q[:,0]*3)*2)[:,None])),(np.minimum(pu,ma),hexc('#7a3f22')),(ho,hexc('#b8c0c6')),(cn,hexc('#7a3f22')),(vi,hexc('#eccb92'))])
def mortero(P):
    cu=torno(P,[(0,-1.2),(.62,-1.2),(.66,-1.05),(.40,-.88),*curva([(.42,-.82),(.82,-.40),(1.0,.25)]),(1.08,.30),(1.08,.42),(.88,.42),*curva([(.86,.25),(.68,-.25),(.3,-.5)]),(0,-.52)])-.02; an=smax(np.abs(rad(P)-.93)-.06,np.abs(P[:,1]-.02)-.04,.02); q=rot(P,(0,0,0),-.48,2); ma=smin(cap(q,(0,-.15,0),(0,1.35,0),.10,.12),smin(ell(q,(0,-.22,0),(.24,.32,.24)),sph(q,(0,1.42,0),.19),.05),.10); po=smax(rad(P)-.80,np.abs(P[:,1]+.02)-.10,.05)+.02*noise(P,7); return paint([(cu,hexc('#d3a23a')),(an,hexc('#a87722')),(ma,hexc('#e6bd58')),(po,hexc('#5f8a5a'))])
def hierbas(P):
    T,H,F=[],[],[]; g=np.random.default_rng(4)
    for i in range(13):
        a=(i-6)*.13; z=g.uniform(-.25,.25); b=V(np.sin(a)*1.5,1.15-abs(a)*.5+g.uniform(-.1,.1),z); k=V(-a*.10,-.35,z*.2); T+=[cap(P,tuple(V(-a*.9,-1.45,-z*.6)),tuple(k),.045),cap(P,tuple(k),tuple(b),.045,.03)]
        if i%3==1: F+=[sph(P,tuple(b+V(x,y,zz)),.10) for x,y,zz in ((0,.08,0),(.10,0,.06),(-.10,.02,.05),(0,-.06,.12))]
        for u in np.linspace(.45,1.,4):
            c=k+(b-k)*u
            for s in (-1,1): H.append(ell(rot(P,tuple(c),-a+s*.9,2),tuple(c+V(0,.13,.03)),(.07,.16,.045)))
    la=tor(P,(0,-.38,0),.24,.09,1,(1,1,1)); n=np.minimum.reduce([tube(P,[(0,-.40,.30),(.34*s,-.24,.36),(.42*s,-.46,.38),(0,-.40,.32)],.05,.03) for s in (-1,1)]+[cap(P,(0,-.42,.32),(.18*s,-.86,.36),.045,.06) for s in (-1,1)]); return paint([(np.minimum.reduce(T),hexc('#8a9a5a')),(np.minimum.reduce(H),hexc('#6f9a5c')),(np.minimum.reduce(F),hexc('#8d78b0')),(np.minimum(la,n),hexc('#d8b07a'))])
def maletin(P):
    cu=smax(box(P,(0,-.35,0),(1.25,.72,.50),.14),P[:,1]*1.0-.62+.55*np.clip(np.abs(P[:,0])-.55,0,1),.10); ta=smax(np.abs(box(P,(0,-.35,0),(1.28,.75,.53),.14))-.035,np.abs(np.abs(P[:,0])-.80)-.10,.02); bo=smax(np.abs(P[:,2])-.10,smax(np.abs(P[:,0])-.72,np.abs(P[:,1]-.36)-.09,.03),.03); ci=box(P,(0,.28,.40),(.17,.13,.09),.03); as_=tube(P,curva([(-.42,.38,0),(-.38,.86,0),(.38,.86,0),(.42,.38,0)]),.085,.03); z=.515; co=ell(P,(0,-.48,z),(.34,.34,.05)); cz=np.minimum(box(P,(0,-.48,z+.04),(.21,.065,.04),.02),box(P,(0,-.48,z+.04),(.065,.21,.04),.02)); return paint([(cu,hexc('#8a5230')),(ta,hexc('#6a3c22')),(np.minimum(bo,ci),hexc('#d9a93a')),(as_,hexc('#6a3c22')),(co,hexc('#f6f0e2')),(cz,hexc('#4f9a6a'))])
def balanza(P):
    ba=torno(P,[(0,-1.45),(.72,-1.45),(.72,-1.32),(.34,-1.16),(.12,-1.0),(.09,.7),(0,.9)])-.03; br=tube(P,curva([(-1.15,.78,0),(-.5,.86,0),(0,.70,0),(.5,.62,0),(1.15,.46,0)]),.065); pu=sph(P,(0,.92,0),.16); L=[(smin(ba,smin(br,pu,.05),.05),ORO)]; K=[]
    for x,y in ((-1.15,.78),(1.15,.46)):
        K+=[cap(P,(x,y-.02,0),(x+.46*np.sin(a),y-.98,.46*np.cos(a)),.022) for a in (0,2.1,4.2)]; q=P-V(x,y-1.02,0); L.append((smax(smax(np.abs(np.linalg.norm(q-V(0,.34,0),axis=1)-.62)-.035,q[:,1]+.02,.02),-9+0*q[:,0],.01),hexc('#e6bd58')))
    L.append((np.minimum.reduce(K),hexc('#a87722'))); L.append((np.minimum.reduce([ell(P,(-1.15+x,-.42+y,z),(.15,.11,.13)) for x,y,z in ((-.12,0,.05),(.12,0,-.04),(0,.12,0))]),hexc('#7d9a58'))); q=P-V(1.15,-.60,0); L.append((smin(smax(rad(q)-.17,np.abs(q[:,1]-.10)-.14,.04),sph(q,(0,.28,0),.08),.05),hexc('#8d949c'))); return paint(L)
def perfume(P):
    q=rot(P,(0,0,0),.5,1); cu=smax(box(q,(0,-.50,0),(.86,.66,.52),.14),(np.abs(q[:,0])+np.abs(q[:,1]+.5))-1.34,.05); cl=smax(rad(P)-.22,np.abs(P[:,1]-.28)-.17,.03); an=smax(rad(P)-.30,np.abs(P[:,1]-.20)-.06,.02); ta=smax(smax(np.abs(q[:,0])+np.abs(q[:,1]-.78)-.52,np.abs(q[:,2])-.32,.06),np.abs(q[:,0])+np.abs(q[:,2])-.60,.04); z=.52; et=smax(smax(np.abs(q[:,2]-z)-.03,np.abs(q[:,0])-.40,.02),np.abs(q[:,1]+.52)-.28,.02); pe,bo=margarita(q,(0,-.52,z+.04),.19,0,6); K=rayas(-.12-q[:,1]-.0,hexc('#c98ac0'),hexc('#ead3ec')); return paint([(cu,K),(np.minimum(cl,an),ORO),(ta,hexc('#8f6ab0')),(et,hexc('#f8f0dc')),(pe,hexc('#8f6ab0')),(bo,ORO)])
def gallina(P):
    Q=P.copy(); Q[:,2]=np.abs(Q[:,2]); cu=smin(ell(P,(.10,-.35,0),(1.0,.72,.70)),ell(rot(P,(-.52,.25,0),.35,2),(-.52,.25,0),(.42,.72,.40)),.25); co=smin(cu,ell(rot(P,(.92,.25,0),-.55,2),(.92,.28,0),(.34,.70,.34)),.25); pl=.022*np.abs(np.sin(P[:,0]*9+np.floor(P[:,1]*6)*1.57))*(P[:,1]<.2); al=ell(rot(Q,(.20,-.28,.62),.25,2),(.20,-.28,.60),(.60,.40,.16))+.02*np.sin(P[:,0]*16); cr=np.minimum.reduce([sph(P,(x,y,0),.15) for x,y in ((-.72,.98),(-.52,1.08),(-.32,1.02))]); pi=cap(P,(-.86,.58,0),(-1.18,.50,0),.13,.02); ba=ell(P,(-.90,.28,0),(.10,.18,.09)); oj=sph(Q,(-.70,.66,.31),.065); pa=np.minimum.reduce([cap(Q,(.10,-.95,.28),(.06,-1.42,.30),.055)]+[cap(Q,(.06,-1.42,.30),(.06+x,-1.46,.30+z),.05,.03) for x,z in ((-.28,0),(-.20,.17),(-.20,-.15),(.18,0))]); return paint([(co-pl,hexc('#b5622e')*(1+.16*np.sin(P[:,0]*9+np.floor(P[:,1]*6)*1.57))[:,None]),(al,hexc('#8a4522')),(np.minimum(cr,ba),hexc('#d8352a')),(np.minimum(pi,pa),hexc('#e9a92e')),(oj,hexc('#241612'))])
def pollito(P):
    Q=P.copy(); Q[:,2]=np.abs(Q[:,2]); pe=.02*noise(P,12); cu=smin(ell(P,(.05,-.10,0),(.72,.60,.60)),ell(P,(-.10,.58,0),(.52,.50,.50)),.15)+pe; al=ell(rot(Q,(.20,-.05,.56),.3,2),(.20,-.05,.55),(.36,.24,.12)); co=smin(cap(P,(.62,.02,0),(.92,.26,0),.16,.05),cu,.1); pi=cap(P,(-.56,.56,0),(-.82,.50,0),.11,.02); oj=sph(Q,(-.42,.72,.34),.075); br=sph(Q,(-.47,.75,.39),.026); mech=np.minimum(cap(P,(-.1,1.05,0),(-.22,1.30,0),.05,.02),cap(P,(-.06,1.05,0),(.06,1.28,0),.05,.02)); a=ang(P); ca=smax(np.abs(ell(P,(0,-.55,0),(1.0,.92,.95)))-.05,P[:,1]+.42+.11*np.sign(np.sin(a*7))*np.abs(np.sin(a*7))**.5,.03); return paint([(np.minimum(co,mech),hexc('#f4c93a')),(al,hexc('#e0a826')),(pi,hexc('#e57a22')),(oj,hexc('#241612')),(br,hexc('#ffffff')),(ca,hexc('#f6ecda'))])
def huevera(P):
    a=ang(P); cu=torno(P,[(0,-1.3),(.62,-1.3),(.66,-1.18),(.24,-.95),(.20,-.72),*curva([(.34,-.55),(.74,-.15),(.80,.18)]),(.72,.20),*curva([(.62,-.05),(.3,-.35)]),(0,-.38)])-.025; fr=smax(np.abs(rad(P)-.795)-.03,np.abs(P[:,1]-.02-.05*np.sin(a*9))-.035,.02); hu=ell(P,(0,.42,0),(.66,.86+.0,.66)); hu=smin(hu,ell(P,(0,.22,0),(.69,.64,.69)),.1); pe=np.minimum.reduce([sph(P,(.66*np.sin(t)*np.cos(h),.42+.84*np.sin(h),.66*np.cos(t)*np.cos(h)),.035) for t,h in ((.2,.5),(-.5,.8),(.9,.3),(-.9,.2),(.5,1.1),(-.1,.15),(-1.3,.6),(1.4,.8))]); return paint([(cu,hexc('#f4f0e4')),(fr,hexc('#3f78b8')),(hu,hexc('#dfa673')),(pe,hexc('#a8683a'))])
def sarten(P):
    q=rot(P,(0,0,0),.62,0); cu=torno(q,[(0,-.22),(.92,-.22),(1.14,.16),(1.06,.16),(.88,-.12),(0,-.12)])-.03; ma=cap(rot(q,(0,0,0),-.75,1),(0,.08,1.05),(0,.24,2.1),.12,.15); ma=smax(ma,-cap(rot(q,(0,0,0),-.75,1),(0,-.2,2.05),(0,.6,2.05),.06),.02); a=np.arctan2(q[:,0]+.05,q[:,2]); cl=ell(q,(-.05,-.05,0),(.80+.0,.10,.74))+.05*np.sin(a*5+1); ye=ell(q,(.06,.02,-.04),(.30,.24,.30)); br=ell(q,(-.03,.22,.05),(.08,.04,.07)); pu=np.minimum.reduce([ell(q,(.95*np.sin(t),-.02,.62*np.cos(t)),(.10,.05,.06)) for t in (1.2,2.2,4.1)]); return paint([(cu,hexc('#4a5058')),(ma,hexc('#7a4a2a')),(cl,hexc('#fdf8ec')),(ye,hexc('#f2a81c')),(br,hexc('#ffe6a0')),(pu,hexc('#c8452f'))])
def jaula(P):
    r=rad(P); a=ang(P); dom=np.sqrt(r**2+np.clip(P[:,1]-.30,0,9)**2); b=(a*14/6.2832)%1-.5; ba=smax(smax(np.abs(dom-.92)-.030,np.abs(b)*6.2832/14*np.maximum(r,.12)-.030,.01),-P[:,1]-1.02,.02); an=np.minimum.reduce([tor(P,(0,y,0),.92,.045,1) for y in (-.35,.30)]); su=smax(rad(P)-1.06,np.abs(P[:,1]+1.10)-.11,.04); as_=tor(P,(0,1.42,0),.18,.045,2); pa=sph(P,(0,1.22,0),.10); pj=smin(ell(P,(.02,-.50,0),(.42,.30,.28)),sph(P,(-.26,-.16,0),.24),.12); co=cap(P,(.34,-.48,0),(.72,-.30,0),.13,.05); pi=cap(P,(-.46,-.16,0),(-.64,-.20,0),.07,.01); Q=P.copy(); Q[:,2]=np.abs(Q[:,2]); oj=sph(Q,(-.34,-.09,.19),.045); al=ell(Q,(.10,-.46,.26),(.26,.16,.07)); pt=cap(P,(0,-.78,-.9),(0,-.78,.9),.05); return paint([(np.minimum(ba,np.minimum(an,np.minimum(as_,pa))),hexc('#d3a23a')),(su,hexc('#7a4a2a')),(np.minimum(pj,co),hexc('#4f9ab0')),(al,hexc('#2f6f88')),(pi,hexc('#e9a92e')),(oj,hexc('#1f1614')),(pt,MAD)])
def farol(P):
    Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); Q[:,2]=np.abs(Q[:,2]); W=lambda y:.58+.10*(y+.8); ba=box(P,(0,-1.16,0),(.74,.10,.74),.04); p4=np.maximum(np.abs(Q[:,0]-W(P[:,1])),np.abs(Q[:,2]-W(P[:,1])))-.055; p4=smax(p4,np.abs(P[:,1]+.35)-.76,.02); te=smax(np.maximum(Q[:,0],Q[:,2])-.86+1.05*np.clip(P[:,1]-.42,0,2),np.abs(P[:,1]-.74)-.34,.04); ch=smax(rad(P)-.20,np.abs(P[:,1]-1.16)-.12,.03); as_=tor(P,(0,1.46,0),.27,.05,2); vi=smax(np.maximum(Q[:,0],Q[:,2])-W(P[:,1])+.045,np.abs(P[:,1]+.35)-.74,.01); ll=smin(ell(P,(0,-.42,.62),(.17,.30,.05)),cap(P,(0,-.3,.62),(.03,.06,.62),.08,.01),.1); ve=box(P,(0,-.88,.60),(.14,.20,.05),.03); t=np.clip(1-np.hypot(P[:,0],P[:,1]+.4)/.8,0,1)[:,None]; return paint([(np.minimum(ba,np.minimum(p4,np.minimum(te,np.minimum(ch,as_)))),hexc('#3f444c')),(vi,hexc('#f3c766')+(hexc('#fff3c4')-hexc('#f3c766'))*t),(ll,hexc('#ff8a1f')),(ve,hexc('#f6efdc'))])
def ramillete(P):
    L=[]; co=smax(rad(P)-.16-.62*np.clip((P[:,1]+1.5)/1.7,0,1)-.04*np.sin(ang(P)*9),np.abs(P[:,1]+.62)-.88,.05); K=('#e0607a','#f6f0e0','#f0b93a','#9a7ac0','#f09a5a'); G=[]
    for i,(x,y,z) in enumerate(((0,.95,.35),(-.55,.72,.42),(.55,.74,.40),(-.30,.34,.62),(.32,.36,.62),(-.82,.28,.25),(.84,.30,.22),(0,1.32,-.05),(-.60,1.16,0),(.60,1.16,0))): pe,bo=margarita(P,(x,y,z),.34,i*.5,7); L+=[(pe,hexc(K[i%5])),(bo,hexc('#f7d774') if i%5!=2 else hexc('#a8683a'))]; G.append(cap(P,(0,-.3,0),(x,y,z-.08),.05))
    H=[ell(rot(P,(x,y,z),g,2),(x,y,z),(.36,.15,.06)) for x,y,z,g in ((-1.05,.72,0,-.6),(1.05,.74,0,.6),(-.35,1.55,-.15,-1.2),(.36,1.55,-.15,1.2),(-.95,-.02,.1,.3),(.95,0,.1,-.3))]; la=tor(P,(0,-.62,0),.50,.075,1); n=np.minimum.reduce([tube(P,[(0,-.62,.56),(.34*s,-.46,.58),(.38*s,-.74,.58),(0,-.62,.56)],.06,.03) for s in (-1,1)]); return paint([(co,hexc('#f2e6cf')),(np.minimum.reduce(G+H),hexc('#5f8f4a')),(np.minimum(la,n),hexc('#8f7ab0')),*L])
def maza(P):   # maceta de cantero y cincel sobre un sillar a medio labrar
    bl=box(P,(0,-.95,0),(1.15,.42,.62),.06)+.035*noise(P,4)*(P[:,0]>.1); ma=cap(rot(P,(0,0,0),-.75,2),(-.35,-.35,.25),(-.35,1.05,.25),.095,.11); q=rot(P,(0,0,0),-.75,2); ca=box(q,(-.35,1.12,.25),(.52,.27,.27),.06); cq=rot(P,(0,0,0),.55,2); ci=smin(smax(np.hypot(cq[:,0]-.42,cq[:,2]-.30)-.10,np.abs(cq[:,1]-.18)-.72,.03),smax(box(cq,(.42,-.52,.30),(.20,.22,.05),.02),-9+0*P[:,0],.01),.06); pe,bo=margarita(P,(-.55,-.95,.62),.24,0,6); return paint([(bl,hexc('#b9b3a6')),(ma,MAD),(ca,hexc('#7d858d')),(ci,hexc('#aeb7bd')),(np.minimum(pe,bo),hexc('#8f897c'))])
def campanilla(P):
    q=rot(P,(0,0,0),.30,2); cu=torno(q,[(0,.10),(.24,.10),(.44,-.06),(.54,-.50),(.72,-.95),(.96,-1.18),(.88,-1.24),(.60,-1.0),(.42,-.5),(.30,-.15),(0,-.08)])-.03; an=np.minimum(smax(np.abs(rad(q)-.60)-.04,np.abs(q[:,1]+.60)-.03,.02),smax(np.abs(rad(q)-.80)-.04,np.abs(q[:,1]+.98)-.03,.02)); ba=smin(cap(q,(0,-.1,0),(0,-1.28,0),.05),sph(q,(0,-1.34,0),.15),.04); ma=torno(q,[(0,.10),(.13,.10),*curva([(.12,.25),(.22,.62),(.16,1.02),(.12,1.15)]),(.20,1.22),(.18,1.42),(0,1.48)])-.02; la=np.minimum.reduce([tube(q,[(0,.16,.18),(.34*s,.34,.24),(.40*s,.06,.24),(0,.16,.18)],.05,.03) for s in (-1,1)]+[cap(q,(0,.14,.20),(.20*s,-.30,.52),.045,.06) for s in (-1,1)]); return paint([(cu,hexc('#dba93a')),(an,hexc('#a87722')),(ba,HIE2),(ma,hexc('#5a3a2c')),(la,hexc('#31486b'))])
def maceta(P):
    cu=torno(P,[(0,-1.35),(.52,-1.35),(.76,-.45),(.90,-.45),(.94,-.12),(.80,-.12),(.72,-.38),(0,-.38)])-.02; ti=smax(rad(P)-.76,np.abs(P[:,1]+.30)-.09,.04)+.02*noise(P,8); T=[]; H=[]; L=[]
    for i,(x,y,z,g,k) in enumerate(((0,1.05,.1,.0,'#e0607a'),(-.62,.72,.15,.3,'#f0b93a'),(.64,.68,.15,-.3,'#9a7ac0'))): T.append(tube(P,curva([(x*.15,-.3,0),(x*.45,y*.4,z*.5),(x,y,z-.05)]),.055)); pe,bo=margarita(P,(x,y,z),.40,i*.4,8); L+=[(pe,hexc(k)),(bo,hexc('#f7d774') if i!=1 else hexc('#a8683a'))]
    for x,y,z,g in ((-.34,.10,.2,.7),(.36,.14,.2,-.7),(-.70,.02,.1,.2),(.72,.0,.1,-.2),(.16,.44,.1,-1.0)): H.append(ell(rot(P,(x,y,z),-g,2),(x,y,z),(.32,.13,.05)))
    an=smax(np.abs(rad(P)-.74)-.05,np.abs(P[:,1]+.82+.06*np.sin(ang(P)*8))-.04,.02); return paint([(cu,hexc('#c4683c')),(an,hexc('#f4e6cc')),(ti,hexc('#5a3a26')),(np.minimum.reduce(T+H),hexc('#5f8f4a')),*L])
M=dict(vitoria=cesta,eusebio=boina,ovidio=hogaza,candela=calabaza,fermin=cencerro,remedios=queso,evaristo=jamon,saturnina=jarra,bernabe=cayado,nico=tamboril,casilda=miel,zacarias=herradura,amparo=alcuza,julian=ramo,ines=cata,tome=llave,justa=rodillo,marina=magdalena,mateo=timbre,fulgencio=yunque,damian=campana,rocio=castanuelas,leonor=sombrero,adela=botella,alvaro=cuchillo,diego=veleta,meliton=ahumador,gabriel=cuchara,jimena=vela,hugo=molinillo,
 basilisa=regadera,lorenzo=zanahorias,elvira=cerezas,bruno=seta,ramona=esquila,silvestre=prismaticos,vera=castanas,martin=cepillo,
 hipolito=mortero,aurelia=hierbas,celso=maletin,blanca=balanza,simon=perfume,petra=gallina,gervasio=pollito,pilar=huevera,quica=sarten,ramiro=jaula,
 severo=farol,engracia=ramillete,librado=maza,telmo=campanilla,agueda=maceta)
def haz(n):
    f=M[n]; v,N,C,t=mesh(f,(-1.75,-2.0,-1.6),(1.75,2.0,1.6),.025,50000,lambda P:f(P)[0]); return n,guarda('baraja-recuerdo-'+n,{},{'todo':dict(v=v,N=N,C=C,t=t)},'baraja'),len(v)
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(haz,sys.argv[1:] or list(M)): print(*r,flush=True)
