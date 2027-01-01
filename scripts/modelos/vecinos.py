"""Vecinos y animales del fondo. Cada uno es UNA malla con esqueleto: cada vértice dice a qué dos huesos sigue, cuánto, y de qué está hecho.
Las caras, el pelo, la ropa y las manos salen de `jugadores.py`, con menos triángulos; aquí se ponen mangas, piernas y ojos."""
from multiprocessing import Pool
from sdf import *
from empaqueta import guarda
from jugadores import build
def M(P): Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); return Q
# Huesos: 0 torso, 1-2 muslos, 3-4 brazos, 5 cabeza, 6-7 piernas, 8-9 antebrazos, 10-11 ojos, 12-13 párpados, 14-15 falda. El primero de cada par es el de x>0.
PIEL,TELA,PELO,LISO=0,1,2,3      # de qué es: decide la textura
NADA,ROPA_A,ROPA_B,SUYO=0,1,2,3  # quién pone el color: el modelo, la ropa de arriba, la de abajo, o la piel y el pelo de cada vecino
ESC,SUBE=.64,8.02                # de las medidas de un jugador a las de un vecino de pie, con los pies en el cero
A,B=V(1,0,1),V(0,1,1); MUSLO,RODILLA=-3.80,-5.85
suave=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def pinta(C,clase,base=None):
    """Separa el color de sus marcas: las telas marcadas y lo que lleva piel o pelo se guardan como brillo respecto a su color."""
    if base is not None: return np.clip(C/base/2,0,1),clase,SUYO
    c=C[0]
    if c[1]==0 and c[0]==c[2]: return np.repeat(C[:,:1]/2,3,1),clase,ROPA_A
    if c[0]==0 and c[1]==c[2]: return np.repeat(C[:,1:2]/2,3,1),clase,ROPA_B
    return C,clase,NADA
class Malla:
    def __init__(s): s.P=[];s.n=0
    def mas(s,m,clase,huesos,base=None):
        """`huesos`: función de la posición que da (hueso a, hueso b, peso de a)."""
        v,N,C,t=m['v'],m['N'],m['C'],m['t']; c,cl,ti=pinta(C[:,:3],clase,base); a,b,w=huesos(v); U=np.ones(len(v))
        x=np.stack([a*U+16*(b*U),np.round(w*U*255),cl*U+4*ti*U],1).astype(np.uint8); s.P.append((v,N,np.concatenate([c,C[:,3:4]],1),x,t+s.n)); s.n+=len(v)
    def fin(s,lleva=True):
        v,N,C,x,t=[np.concatenate(q) for q in zip(*s.P)]
        if lleva: v=v.copy(); v[:,1]+=SUBE; v=v*ESC
        return dict(v=v,N=N,C=C,x=x,t=t)
fijo=lambda h:(lambda v:(h,h,1.))
def pieza(f,lo,hi,paso,tr,ao=None):
    m=mesh(f,lo,hi,paso,tr,ao,agg=8); return dict(zip('vNCt',m))
def parpado(c,r,arriba,giro=0.,n=12):
    """Media esfera: el párpado de arriba gira en la app; el de abajo va fijo."""
    th=np.linspace(0,np.pi/2,5); ph=np.linspace(0,2*np.pi,n,endpoint=False); N=np.array([(np.sin(a)*np.sin(b),np.cos(a)*(1 if arriba else -1),np.sin(a)*np.cos(b)) for a in th for b in ph],np.float32)
    s_,k=np.sin(giro),np.cos(giro); N=np.stack([N[:,0],k*N[:,1]-s_*N[:,2],s_*N[:,1]+k*N[:,2]],1).astype(np.float32); t=[]
    for i in range(4):
        for j in range(n): p,q=i*n+j,i*n+(j+1)%n; t+=[(p,p+n,q+n),(p,q+n,q)]
    t=np.array(t); v=N*r; f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (f*N[t].sum(1)).sum()<0: t=t[:,::-1]
    return v+V(*c),N,t
def casquete(c,r,abre,col,an=1,hacia=None,n=14):
    """Trozo de esfera que mira al frente: con varios, uno dentro de otro, sale el ojo."""
    th=np.linspace(0,abre,an+1)[1:]; ph=np.linspace(0,2*np.pi,n,endpoint=False); N=np.array([(0,0,1)]+[(np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)) for a in th for b in ph],np.float32)
    t=[(0,1+j,1+(j+1)%n) for j in range(n)]
    for i in range(an-1):
        for j in range(n): p,q=1+i*n+j,1+i*n+(j+1)%n; t+=[(p,p+n,q+n),(p,q+n,q)]
    if hacia: u,w=hacia; N=np.stack([N[:,0]*np.cos(u)+N[:,2]*np.sin(u),N[:,1],N[:,2]*np.cos(u)-N[:,0]*np.sin(u)],1); N=np.stack([N[:,0],N[:,1]*np.cos(w)+N[:,2]*np.sin(w),N[:,2]*np.cos(w)-N[:,1]*np.sin(w)],1)
    N=N.astype(np.float32); return dict(v=N*r+V(*c),N=N,C=np.repeat(np.append(col,1.)[None],len(N),0),t=np.array(t))
def persona(k):
    d,ps=build('v'+k); fem=k in('pan','mono','melena','rizos','novia'); m=Malla(); ex,ey,ez,er=d['ojo']; sh,ca,sk,pe=d['hombro'],d['cadera'],d['piel'],d['pelo']
    cuello=lambda v:(5,0,suave(-1.75,-1.25,v[:,1]))
    for nm,p in ps.items():
        if nm=='skin': m.mas(p,PIEL,cuello,sk)
        elif nm.startswith('cloth'): m.mas(p,TELA,fijo(0))
        elif nm.startswith('hat'): m.mas(p,TELA,fijo(5))
        elif nm in('hair','must','beard') or nm.startswith('brow'): m.mas(p,PELO,fijo(5),pe)
        elif nm!='mano': m.mas(p,LISO,fijo(5))
    # ---- ojos: globo, iris, pupila y brillo, que giran juntos; párpados aparte
    iris=hexc(dict(boina='#5f7a86',gorra='#6b4a26',calvo='#55703f',pelo='#5a3a1e',pan='#4f6f7c',mono='#6f4a24',melena='#3f2818',rizos='#5d7a4a',quinto='#6a4a2a',quinta='#4f7a5a',novia='#5a3a22',traje='#4a5a66')[k])
    for s,g in ((1,0),(-1,1)):
        c=V(s*ex,ey,ez)
        for R,ab,col,an,ej in ((1,1.9,hexc('#fbf6ee'),4,None),(1.02,.645,iris*.45,1,None),(1.03,.55,iris*1.25,1,None),(1.04,.30,hexc('#120b08'),1,None),(1.055,.13,V(1,1,1),1,(.24,.30))):
            m.mas(casquete(c,er*R,ab,np.clip(col,.01,1),an,ej),LISO,fijo(10+g))
        tono=V(.93,.83,.77)*sk
        for arr,h,gi in ((True,12+g,0.),(False,5,.78)):
            v,N,t=parpado(c,er*(1.075 if arr else 1.055),arr,gi); m.mas(dict(v=v,N=N,C=np.concatenate([np.repeat(tono[None],len(v),0),np.ones((len(v),1))],1),t=t),PIEL,fijo(h),sk)
        an=np.linspace(0,np.pi,9); arco=[(c[0]+np.cos(a)*er*1.08,c[1],c[2]+np.sin(a)*er*1.08) for a in an]; m.mas(pieza(lambda P:(tube(P,arco,er*.085),np.repeat(hexc('#24140d')[None],len(P),0)),c-er*1.3,c+er*1.3,er/14,90),LISO,fijo(12+g))
    # ---- mangas y manos, con los brazos caídos
    H,O,W_=V(sh,-2.10,-.09),V(sh+.13,-3.20,-.13),V(sh+.17,-4.20,.0)
    manga={'boina':A,'pelo':hexc('#efe8d8'),'rizos':A}.get(k,A); corta=k in('calvo','melena','quinto','quinta'); fin=-3.62 if corta else -9
    arr=lambda P:.016*np.sin(P[:,1]*13+np.sin(P[:,0]*9+P[:,2]*7)*1.4)
    def brazo(P,g=0): return smin(smin(cap(P,H,O,.325+g,.27+g),cap(P,O,W_,.265+g,.215+g),.06),ell(P,H+V(-.06,.02,0),(.34+g,.32+g,.33+g)),.10)
    def tela(P): d_=brazo(P)+arr(P); return smax(d_,fin-P[:,1],.03)
    puno=lambda P:smax(np.abs(brazo(P,.02))-.045,np.abs(P[:,1]-(fin+.06 if corta else -4.02))-.09,.03)
    una=lambda f,c:(lambda P:(f(P),np.repeat(c[None],len(P),0)))
    L=[(una(tela,manga),TELA,None,560),(una(puno,manga*.84),TELA,None,170)]
    if corta: L.append((una(lambda P:smax(cap(P,O,W_,.205,.165),P[:,1]+3.35,.02),sk),PIEL,sk,240))
    roce=lambda P:brazo(P)
    for f,cl,ba,tr in L:
        p=pieza(f,H-V(.5,2.6,.6),H+V(.8,.5,.6),.03,tr,roce)
        p['C'][:,3]=np.minimum(p['C'][:,3],1-.45*suave(.28,-.02,p['v'][:,0]-sh+.10)*suave(-4.4,-2.6,p['v'][:,1]))     # sombra contra el costado
        for s,g in ((1,0),(-1,1)):
            q=p if s==1 else dict(v=p['v']*V(-1,1,1),N=p['N']*V(-1,1,1),C=p['C'],t=p['t'][:,::-1]); m.mas(q,cl,lambda v,g=g:(3+g,8+g,suave(-3.42,-2.98,v[:,1])),ba)
    h=ps['mano']; gira=lambda X:np.stack([-X[:,2],-X[:,1],-X[:,0]],1); hv,hn=gira(h['v'])*.94+W_+V(.01,-.06,.0),gira(h['N'])
    for s,g in ((1,0),(-1,1)): m.mas(dict(v=hv*V(s,1,1),N=hn*V(s,1,1),C=h['C'],t=h['t'] if s==1 else h['t'][:,::-1]),PIEL,fijo(8+g),sk)
    # ---- piernas
    muslo=lambda g:(lambda v:(1+g,6+g,suave(RODILLA-.25,RODILLA+.25,v[:,1])))
    if fem:
        largo={'pan':-7.15,'mono':-6.75,'melena':-6.35,'rizos':-6.6,'novia':-7.85}[k]; fald={'pan':hexc('#4a4038'),'melena':A,'novia':A}.get(k,B); nt={'pan':15,'mono':11,'melena':9,'rizos':18,'novia':13}[k]; vu={'pan':.20,'mono':.17,'melena':.21,'rizos':.10,'novia':.21}[k]
        def falda(P,g=0):
            y=np.clip(-3.45-P[:,1],0,5); an=np.arctan2(P[:,0],P[:,2]); r_=np.hypot(P[:,0]/ca,P[:,2]/.70)*.80; R=.84+vu*y-.10*np.clip(y-1.2,0,9)*(vu>.15)*.4+(.016+.020*y)*np.sin(an*nt+np.sin(y*1.3)*.5)
            d_=(r_-R)*.82-g; return smax(smax(d_,P[:,1]+3.36,.10),largo-P[:,1],.05)
        fw=lambda v:(np.where(v[:,1]>-4.9,0,14),np.where(v[:,1]>-4.9,14,15),np.where(v[:,1]>-4.9,suave(-4.3,-3.5,v[:,1]),suave(RODILLA-.45,RODILLA+.45,v[:,1])))
        m.mas(pieza(una(falda,fald),(-2.3,-8.0,-2.0),(2.3,-3.2,2.0),.05,1200,lambda P:falda(P)),TELA,fw)
        m.mas(pieza(una(lambda P:smax(np.abs(falda(P,.02))-.03,np.abs(P[:,1]-largo-.14)-.07,.03),fald*.78),(-2.3,-8.0,-2.0),(2.3,-5.9,2.0),.045,440),TELA,fw)
        if k in('pan','rizos'):        # delantal
            de=una(lambda P:smax(smax(np.abs(falda(P,.06))-.03,-P[:,2]+.25,.05),smax(np.abs(P[:,0])-.62-.06*(-3.4-P[:,1]),smax(P[:,1]+3.42,largo+.55-P[:,1],.03),.05),.04),hexc('#e9e2d0')); m.mas(pieza(de,(-1.5,-7.2,0),(1.5,-3.2,2),.045,420),TELA,fw)
        media=hexc('#3d3438') if k in('pan','rizos') else hexc('#f4efe6') if k=='novia' else None; zap=hexc({'novia':'#efe8da','pan':'#2b201c','mono':'#6b3a26','melena':'#8c2f2a','rizos':'#4a3550'}[k])
    else:
        pa=hexc({'boina':'#4b4038','gorra':'#4a5260','calvo':'#6a5a44','pelo':'#33343d','quinto':'#3f5878','quinta':'#4a6a8e','traje':'#2b2e38'}[k])
        pant=lambda P:smin(smin(cap(M(P),(.40,-3.95,-.05),(.44,RODILLA,.02),.42,.335),cap(M(P),(.44,RODILLA,.02),(.44,-7.45,-.04),.33,.285),.08),smax(ell(P,(0,-3.72,-.06),(ca+.02,.62,.64)),P[:,1]+3.45,.05),.14)+.018*np.sin(P[:,1]*9+np.sin(P[:,0]*8)*1.2)*np.clip(-5-P[:,1],0,1)
        pan2=lambda P:smax(pant(P),-7.62-P[:,1],.03)
        def pw(v):
            g=(v[:,0]<0).astype(int); alto=v[:,1]>-4.9; return np.where(alto,0,1+g),np.where(alto,1+g,6+g),np.where(alto,suave(-4.25,-3.65,v[:,1]),suave(RODILLA-.28,RODILLA+.28,v[:,1]))
        m.mas(pieza(una(pan2,pa),(-1.5,-7.8,-1),(1.5,-3.2,1),.045,1100,pan2),TELA,pw)
        m.mas(pieza(una(lambda P:smax(np.abs(smax(cap(M(P),(.44,RODILLA,.02),(.44,-7.45,-.04),.345,.30),-9-P[:,1],.01))-.03,np.abs(P[:,1]+7.52)-.07,.03),pa*.8),(-1,-7.8,-.6),(1,-7.3,.6),.03,240),TELA,pw); media=None; zap=hexc({'boina':'#3a2a20','gorra':'#5a3a24','calvo':'#3f2c22','pelo':'#1f1a1c','quinto':'#e8e4da','quinta':'#d8503f','traje':'#1c1718'}[k])
    for s,g in ((1,0),(-1,1)):
        if fem: m.mas(pieza(una(lambda P:smin(cap(P,(s*.34,-5.0,0),(s*.36,RODILLA-.35,-.02),.24,.225),cap(P,(s*.36,RODILLA-.35,-.02),(s*.36,-7.75,-.06),.225,.135),.06),sk if media is None else media),(s*.36-.4,-8,-.5),(s*.36+.4,-4.6,.5),.035,180),PIEL if media is None else TELA,muslo(g),sk if media is None else None)
        x=s*(.36 if fem else .44); an=.19 if fem else .235
        za=lambda P:smax(smin(ell(P,(x,-7.84,.30),(an,.17,.42)),ell(P,(x,-7.72,-.05),(an*.95,.26,.26)),.12),-8.0-P[:,1],.02); m.mas(pieza(una(za,zap),(x-.4,-8.1,-.5),(x+.4,-7.3,.9),.028,260,za),LISO,fijo(6+g))
        m.mas(pieza(una(lambda P:smax(np.hypot((P[:,0]-x)/(an*1.1),(P[:,2]-.20)/.56)*an-an,np.abs(P[:,1]+7.97)-.045,.02),zap*.55+.02),(x-.4,-8.1,-.5),(x+.4,-7.8,.9),.028,100),LISO,fijo(6+g))
    J=[(0,-3.60,-.06),(.40,MUSLO,-.03),(-.40,MUSLO,-.03),tuple(H),(-H[0],H[1],H[2]),(0,-1.45,-.12),(.44,RODILLA,.02),(-.44,RODILLA,.02),tuple(O),(-O[0],O[1],O[2]),(ex,ey,ez),(-ex,ey,ez),(ex,ey,ez),(-ex,ey,ez),(0,MUSLO,-.03),(0,RODILLA,.02)]
    piv=[[round(float(x)*ESC,4),round(float(y+SUBE)*ESC,4),round(float(z)*ESC,4)] for x,y,z in J]
    return dict(piv=piv,piel='#%02x%02x%02x'%tuple(int(q*255+.5) for q in sk),pelo='#%02x%02x%02x'%tuple(int(q*255+.5) for q in pe)),m.fin()
dk=hexc('#2a1b14')
def cuadrupedo(k):
    ov=k=='oveja'; lana=hexc('#ece3cf'); c=dk if ov else hexc('#8a5a36'); Y=1.0
    n=lambda P:.05*(np.sin(P[:,0]*11+1)*np.sin(P[:,1]*11)*np.sin(P[:,2]*10)) if ov else 0
    L=[(0,lambda P:ell(P,(0,1.22,0),(.52 if ov else .38,.52 if ov else .40,.88))+n(P),lana if ov else c,900),
       (5,lambda P:smin(smin(cap(P,(0,1.45,.75),(0,1.85,1.05),.20,.17),ell(P,(0,1.86,1.22),(.20,.21,.36)),.1),ell(M(P),(.27,1.95,1.02),(.17,.06,.09)),.05),c if ov else c*1.1,420),
       (5,lambda P:ell(M(P),(.15,1.95,1.36),(.035,.05,.05)),hexc('#f3ead0') if ov else dk,90),(0,lambda P:cap(P,(0,1.45,-.8),(0,1.15,-1.05),.10,.08),lana if ov else c,120)]
    if ov: L+=[(5,lambda P:ell(P,(0,2.03,.95),(.24,.16,.22))+n(P),lana,200)]
    else: L+=[(5,lambda P:tube(M(P),[(.09,2.02,1.05),(.16,2.35,.90),(.24,2.55,.62)],.055),hexc('#d9c9a6'),200),(5,lambda P:cap(P,(0,1.70,1.38),(0,1.42,1.34),.07,.03),hexc('#e6dac2'),90)]
    for i,(x,z) in enumerate(((.24,.52),(-.24,.52),(.24,-.52),(-.24,-.52))): L+=[(i+1,lambda P,x=x,z=z:cap(P,(x,1.0,z),(x,.06,z),.12,.085),c,150)]
    return L,[[0,1.2,0],[.24,1,.52],[-.24,1,.52],[.24,1,-.52],[-.24,1,-.52],[0,1.45,.75]],((-.8,-.1,-1.4),(.8,2.8,1.9))
def cerdo():
    c=hexc('#4a3b38'); c2=c*1.25
    L=[(0,lambda P:smin(ell(P,(0,1.02,-.05),(.50,.50,.98)),ell(P,(0,1.10,.62),(.42,.44,.46)),.2),c,900),
       (5,lambda P:smin(ell(P,(0,1.05,1.05),(.33,.34,.38)),cap(P,(0,.92,1.25),(0,.80,1.62),.20,.145),.12),c,480),(5,lambda P:smax(cap(P,(0,.80,1.60),(0,.79,1.70),.155),-ell(rot(M(P),(0,0,0),0,0),(.055,.80,1.86),(.035,.045,.05)),.01),hexc('#8a6660'),160),
       (5,lambda P:ell(rot(M(P),(.24,1.30,1.02),-.5,0),(.27,1.24,1.18),(.15,.06,.25)),c2,180),(5,lambda P:ell(M(P),(.19,1.10,1.36),(.03,.045,.04)),hexc('#120c0a'),80),
       (0,lambda P:tube(P,[(0,1.20,-1.0),(.09,1.28,-1.12),(.02,1.38,-1.14),(-.07,1.30,-1.17)],.035),c2,120)]
    for i,(x,z) in enumerate(((.25,.52),(-.25,.52),(.25,-.55),(-.25,-.55))): L.append((i+1,lambda P,x=x,z=z:cap(P,(x,.80,z),(x,.06,z),.15,.085),c,150))
    return L,[[0,1.0,0],[.25,.8,.52],[-.25,.8,.52],[.25,.8,-.55],[-.25,.8,-.55],[0,1.1,.75]],((-.9,-.1,-1.5),(.9,2.0,2.1))
def ciguena():
    b=hexc('#f7f3ea'); n=hexc('#2b2624'); r=hexc('#d0482a')
    L=[(0,lambda P:ell(rot(P,(0,1.75,0),.35,0),(0,1.75,-.05),(.36,.38,.72)),b,520),(0,lambda P:ell(rot(M(P),(.30,1.72,-.35),.45,0),(.29,1.70,-.42),(.12,.24,.66)),n,300),
       (5,lambda P:smin(tube(P,[(0,1.95,.45),(0,2.35,.62),(0,2.75,.52),(0,3.05,.58)],.115,.05),ell(P,(0,3.10,.64),(.17,.17,.22)),.08),b,420),
       (5,lambda P:cap(P,(0,3.12,.82),(0,3.06,1.62),.060,.018),r,140),(1,lambda P:cap(P,(0,3.05,.80),(0,2.98,1.56),.050,.016),r*.9,140),(5,lambda P:ell(M(P),(.135,3.15,.72),(.03,.04,.045)),n,60)]
    L+=[(0,lambda P:tube(M(P),[(.13,1.45,0),(.15,.75,-.10),(.15,.04,.02)],.040),r,160),(0,lambda P:cap(M(P),(.15,.04,-.06),(.17,.04,.22),.035),r,90)]
    return L,[[0,1.7,0],[0,3.08,.80],[0,0,0],[0,0,0],[0,0,0],[0,1.95,.40]],((-.6,-.1,-1.3),(.6,3.5,1.8))
def gato():
    c=hexc('#c77f3c')
    L=[(0,lambda P:smin(ell(P,(0,.42,-.12),(.30,.42,.36)),ell(P,(0,.75,.08),(.20,.34,.20)),.15),c,500),(0,lambda P:ell(P,(0,.68,.22),(.12,.24,.10)),hexc('#f3e6cf'),160),
       (5,lambda P:smin(ell(P,(0,1.22,.14),(.27,.23,.24)),cap(M(P),(.16,1.38,.12),(.20,1.56,.10),.08,.02),.04),c,360),(5,lambda P:ell(M(P),(.11,1.25,.35),(.035,.05,.03)),dk,80),(5,lambda P:ell(P,(0,1.15,.36),(.08,.06,.05)),hexc('#f3e6cf'),80),
       (1,lambda P:tube(P,[(0,.12,-.40),(.25,.10,-.68),(.55,.16,-.66),(.70,.34,-.52)],.075),c,240)]
    L+=[(0,lambda P:cap(M(P),(.13,.55,.22),(.13,.06,.30),.085,.08),c,240)]
    return L,[[0,.4,0],[0,.12,-.4],[0,0,0],[0,0,0],[0,0,0],[0,1.0,.1]],((-.8,-.1,-1.0),(1.0,1.8,.7))
PERSONAS=('boina','gorra','calvo','pelo','pan','mono','melena','rizos','quinto','quinta','novia','traje')
def hacer(k):
    if k in PERSONAS: return k,*persona(k)
    L,piv,(lo,hi)=gato() if k=='gato' else cerdo() if k=='cerdo' else ciguena() if k=='ciguena' else cuadrupedo(k); m=Malla()
    X=np.stack(np.meshgrid(*[np.linspace(lo[i],hi[i],46,dtype=np.float32) for i in range(3)],indexing='ij'),-1).reshape(-1,3); todo=lambda P:np.minimum.reduce([f(P) for _,f,_,_ in L])
    for li,f,c,n in L:
        d=f(X); sel=X[d<max(.10,d.min()+.05)]; l,h=sel.min(0)-.12,sel.max(0)+.12; ojo=n<=90
        m.mas(pieza(lambda P:(f(P),np.repeat(np.clip(c,.01,1)[None],len(P),0)),l,h,max(.012,float((h-l).max())/75),n if ojo else int(n*1.8),None if ojo else todo),LISO if ojo else PELO if k in('cabra','gato') else PIEL if k!='oveja' else TELA,fijo(li))
    return k,dict(piv=piv),m.fin(False)
if __name__=='__main__':
    with Pool(4) as p: r=p.map(hacer,[*PERSONAS,'oveja','cabra','cerdo','gato','ciguena'],1)
    print(guarda('vecinos',{k:meta for k,meta,_ in r},{k:m for k,_,m in r}),{k:(len(m['v']),len(m['t'])) for k,_,m in r})
