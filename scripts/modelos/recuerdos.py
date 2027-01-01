"""Recuerdos de los vecinos: algo de cada uno, modelado para fotografiarlo (scripts/recuerdos.mjs). Como la baraja, no viajan en la app."""
import sys
from multiprocessing import Pool
from sdf import *
from baraja import rad,torno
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
M=dict(vitoria=cesta,eusebio=boina,ovidio=hogaza,candela=calabaza,fermin=cencerro,remedios=queso,evaristo=jamon,saturnina=jarra,bernabe=cayado,nico=tamboril,casilda=miel,zacarias=herradura,amparo=alcuza,julian=ramo,ines=cata,tome=llave)
def haz(n):
    f=M[n]; v,N,C,t=mesh(f,(-1.75,-2.0,-1.6),(1.75,2.0,1.6),.025,50000,lambda P:f(P)[0]); return n,guarda('baraja-recuerdo-'+n,{},{'todo':dict(v=v,N=N,C=C,t=t)},'baraja'),len(v)
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(haz,sys.argv[1:] or list(M)): print(*r,flush=True)
