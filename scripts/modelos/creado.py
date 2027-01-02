"""El personaje que crea el jugador: un cuerpo sin rasgos marcados y los peinados, flequillos y barbas que se le ponen.
Todo va sobre el maniquí de los atuendos (cráneo y hombros de medida 1), así que la app lo ajusta a cualquier cabeza (`src/escena/rasgos.ts`).
Un peinado nuevo es su función y su fila en PELOS. `python creado.py pelo-afro` rehace solo los que se digan."""
import sys,numpy as np
from multiprocessing import Pool
from scipy.spatial import cKDTree
from sdf import *
from ropa import *
from pelo import raya

def hebras(P,u,f=24,a=.022,s=0.):   # mechones a lo largo de la dirección en que `u` no cambia: surco y su tono
    r=.62*np.sin(u*f+1.1*np.sin(P[:,1]*3.1+s)+.7*np.sin(P[:,2]*4.3))+.38*np.sin(u*f*2.2+1.5*np.sin(P[:,1]*4.7+P[:,0]*3+s)); return a*r,r
def tono(c,r,k=.36): return np.clip(c.hair[None]*(1+k*r[:,None]),0,1)
def vuelta(P): return np.arctan2(P[:,0],P[:,2]+.12)
def patilla(c,P,largo=.26): return ell(c.M(P),(c.sx[0]*c.w*.965,-.04,.30),(.045,largo,.095))
def mechones(Q,pts,sitios,r,h):   # un lado de pelo largo hecho de mechones sueltos que acaban en punta; `sitios`: desvío (x, z) y cuánto baja de más cada uno
    d=None
    for dx,dz,b in sitios:
        n=len(pts)-1; p=[(x+dx*(.4+.6*i/n),y-b*i/n,z+dz*(.5+.5*i/n)) for i,(x,y,z) in enumerate(pts)]; o=None
        for i in range(n): ra,rb=(r*(1-.80*max(0,(j/n-.55)/.45)**1.3) for j in (i,i+1)); e=cap(Q,p[i],p[i+1],ra,rb); o=e if o is None else np.minimum(o,e)
        d=o if d is None else smin(d,o,.035)
    return d+.7*h
def nuca(P,d,y=-.44,k=.5): return smax(d,-(P[:,1]-y+k*np.clip(P[:,2],0,1)),.09)
def trenza(P,x,z,y,f=7.5,r=.105,ab=.085):   # tres cabos que se cruzan bajando; `x` y `z`, el camino a cada altura
    o=[np.hypot(P[:,0]-x-ab*np.sin(P[:,1]*f+k*2.094),P[:,2]-z-ab*.62*np.sin(2*(P[:,1]*f+k*2.094)))-r for k in range(3)]
    d=np.minimum.reduce(o)*.78; return smax(d,np.abs(P[:,1]-(y[0]+y[1])/2)-abs(y[1]-y[0])/2,.06)
def camino(P,pts):   # x y z de un recorrido a cada altura, de arriba abajo
    q=np.array(pts,np.float32)[::-1]; return np.interp(P[:,1],q[:,1],q[:,0]),np.interp(P[:,1],q[:,1],q[:,2])
_RULOS={}
def rulos(P,t=.20,a=.08):   # rizos sueltos: una bola por cada punto de una rejilla desordenada; devuelve el bulto y su tono
    if t not in _RULOS:
        r=np.random.default_rng(7); g=np.stack(np.meshgrid(*[np.arange(-2.4,2.4,t)]*3,indexing='ij'),-1).reshape(-1,3); g=g+r.uniform(-.46,.46,g.shape)*t; _RULOS[t]=(cKDTree(g),r.uniform(-.5,.5,len(g)))
    k,m=_RULOS[t]; d,i=k.query(P); e=np.clip(1-(d/(t*.80))**2,0,1); giro=np.sin(d/t*17); return (a*(e+.12*giro*e)).astype(np.float32),(e*1.5-1+.25*giro+m[i]*.5).astype(np.float32)
def raja(P,x,y=.55,a=.05,r=.035): return a*np.exp(-((P[:,0]-x)/r)**2)*np.clip((P[:,1]-y)*6,0,1)   # raya del pelo: un surco que no llega a la piel

def degradado(c):       # lados muy cortos y arriba textura hacia delante
    def f(P):
        h,r=hebras(P,P[:,0]+.35*P[:,2],15,.040); lado=c.sc(P,.028); lado=nuca(P,raya(c,P,lado,.72,.44,0,.24),-.40)
        ar=ell(P,(0,.62,.00),(.80*c.w,.66,.93))+h+.022*np.sin(P[:,2]*13+P[:,0]*5); ar=smax(ar,.70+.30*np.clip(-P[:,2],0,1)*0-.05*np.cos(P[:,2]*3)-P[:,1],.08); ar=smax(ar,-np.maximum(P[:,1]-.76-.035*np.sin(P[:,0]*17),.30-P[:,2]),.05); ar=smin(ar,np.minimum.reduce([cap(P,(x,.98,.62),(x*1.05+.07,1.10+.05*np.cos(x*9),.90),.13,.05) for x in (-.48,-.24,0,.24,.48)])+.5*h,.10)
        d=smin(smin(lado,patilla(c,P,.20),.05),ar,.05); return d,tono(c,np.where(ar<lado+.02,r,-.9+.1*r))
    return f
def tupe(c):            # lados peinados y un buen tupé hacia atrás
    def f(P):
        h,r=hebras(P,P[:,0]*1.1+.10*np.sin(P[:,2]*3),17,.030); lado=c.sc(P,.050)+.4*h; lado=nuca(P,raya(c,P,lado,.62,.34,0,.22),-.42)
        ar=smin(ell(P,(0,.78,-.06),(.74,.50,.86)),tube(P,[(-.50,.98,.62),(-.16,1.20,.76),(.24,1.22,.74),(.54,.96,.58)],.25),.22)+h; ar=smax(ar,.56-P[:,1],.10)
        return smin(smin(lado,patilla(c,P),.05),ar,.08),tono(c,r)
    return f
def de_lado(c):         # raya al lado, bien peinado
    def f(P):
        q=P[:,0]-.40; h,r=hebras(P,P[:,2]*.9+.55*np.abs(q),17,.022); d=c.sc(P,.115)+h; d=smin(d,tube(P,[(.34,.90,.60),(-.10,.98,.70),(-.55,.74,.58),(-.80,.42,.38)],.17)+h,.16)
        d=raya(c,P,d,.66,.42,.10,.18); d=d+raja(P,.40); return smin(nuca(P,d,-.42),patilla(c,P),.06),tono(c,r)
    return f
def afro(c):
    def f(P):
        g,r=rulos(P,.21,.10); d=ell(P,(0,.50,-.12),(1.32*c.w,1.14,1.24))-g; d=smax(d,-np.maximum(P[:,1]-.60-.05*np.cos(P[:,0]*9),.22-P[:,2]),.12)
        return smax(d,-(P[:,1]+.52+.3*np.clip(P[:,2],0,1)),.14),tono(c,r,.30)
    return f
def rizos_largos(c):
    def f(P):
        Q=c.M(P); g,r=rulos(P,.24,.12); t=.07*np.sin(P[:,1]*7); u=.07*np.cos(P[:,1]*7); d=raya(c,P,c.sc(P,.20),.70,.52,.16,.16)
        la=tube(Q+np.stack([t,0*t,u],1),[(.86*c.w,.42,.26),(1.06*c.w,-.08,.22),(1.12*c.w,-.62,.20),(1.02*c.w,-1.18,.30)],.29); at=ell(P,(0,-.40,-.46),(1.10*c.w,1.14,.52)); return smin(smin(d,la,.18),at,.25)-g+.06,tono(c,r,.30)
    return f
def capas(c):           # largo a capas, con las puntas hacia fuera
    def f(P):
        Q=c.M(P); a=vuelta(P); h,r=hebras(P,a,15,.032); d=raya(c,P,c.sc(P,.125)+h,.74,.60,.26,.16); on=.05*np.sin(P[:,1]*4.6+.4)
        la=mechones(Q+np.stack([on,0*on,0*on],1),[(.66*c.w,.66,.40),(.94*c.w,.20,.28),(1.00*c.w,-.35,.20),(.97*c.w,-.92,.22),(1.12*c.w,-1.30,.34)],((.02,.22,-.16),(.05,.06,.10),(-.02,-.12,.02),(.08,-.28,.16)),.155,h)
        ca=tube(Q,[(.60*c.w,.74,.56),(.90*c.w,.30,.52),(1.02*c.w,-.16,.50),(1.16*c.w,-.42,.58)],.12,0,True)+.6*h; at=ell(P,(0,-.48,-.44),(1.04*c.w,1.24,.48))+h
        return smin(smin(smin(d,la,.14),ca,.07),at,.22),tono(c,r)
    return f
def duende(c):          # corto y desfilado, con las puntas hacia la cara
    def f(P):
        Q=c.M(P); a=vuelta(P); h,r=hebras(P,a+.35*P[:,1],15,.034); d=c.sc(P,.115)+h; d=raya(c,P,d,.60+.07*np.sin(P[:,0]*15),.20,.3,.20)
        pu=np.minimum.reduce([cap(Q,(.86*c.w,.40,z0),(x*c.w,y,z),.10,.012) for z0,x,y,z in ((.34,.89,-.26,.42),(.20,.93,-.42,.24))]); d=nuca(P,d,-.34,.3); nu=np.minimum.reduce([cap(P,(x,-.10,-.74),(x*1.25,-.62,-.66),.15,.03) for x in (-.45,-.15,.15,.45)]); return smin(smin(d,pu,.08),nu,.10),tono(c,r)
    return f
def trenzas(c):         # dos trenzas y raya en medio
    def f(P):
        Q=c.M(P); h,r=hebras(P,P[:,2]*.8+.5*P[:,1],17,.018); d=raya(c,P,c.sc(P,.085)+h,.76,.60,0,.12); d=nuca(P,d,-.46,.4); d=d+raja(P,0.)
        x,z=camino(Q,[(.88,-.20,.10),(.97,-.60,.16),(.93,-1.20,.42),(.76,-1.74,.66)]); t=trenza(Q,x,z,(-.18,-1.72)); co=ell(Q,(.735,-1.90,.70),(.125,.24,.115))+.5*h; go=tor(Q,(.765,-1.72,.655),.085,.045)
        o=np.sin(P[:,1]*7.5*1.5+P[:,0]*18); e=np.minimum(t,co); return smin(d,np.minimum(e,go),.05),np.where((go<np.minimum(d,e))[:,None],hexc('#b5301f'),tono(c,np.where(e<d,o,r)))
    return f
def corona(c):          # trenza que da la vuelta a la cabeza
    def f(P):
        h,r=hebras(P,vuelta(P),17,.016); d=nuca(P,raya(c,P,c.sc(P,.075)+h,.72,.40,0,.12),-.46,.5)
        q=rot(P,(0,.50,0),-.30,0); a=np.arctan2(q[:,0]/c.w,q[:,2]+.03); R=np.hypot(q[:,0]/c.w,q[:,2]+.03); k=[np.hypot(R-.90-.060*np.sin(2*(a*7+i*2.094)+.6),q[:,1]-.74-.105*np.sin(a*7+i*2.094))-.098 for i in range(3)]; t=np.minimum.reduce(k)*.72
        return smin(d,t,.03),tono(c,np.where(t<d,np.sin(a*34+q[:,1]*26),r))
    return f
def recogido(c):        # moño bajo, flojo, con dos mechones sueltos
    def f(P):
        Q=c.M(P); h,r=hebras(P,P[:,1]*.9-.35*P[:,2],15,.026); d=nuca(P,raya(c,P,c.sc(P,.115)+h,.74,.56,-.18,.14),-.46,.5); q=P-V(0,-.12,-1.02); a=np.arctan2(q[:,1],q[:,0]); R=np.linalg.norm(q,axis=1); e=np.sin(R*19+a*2); mo=ell(P,(0,-.12,-1.02),(.46,.40,.34))+.035*e
        me=tube(Q,[(.78*c.w,.44,.50),(.91*c.w,.05,.46),(.90*c.w,-.38,.44),(.82*c.w,-.72,.52)],.062,0,True)+.3*h; return smin(smin(d,mo,.06),me,.05),tono(c,np.where(mo<d,e,r))
    return f
def media_coleta(c):    # recogido arriba y suelto por detrás
    def f(P):
        Q=c.M(P); a=vuelta(P); h,r=hebras(P,np.where(P[:,1]>.35,P[:,0]*1.2,a),15,.028); d=raya(c,P,c.sc(P,.095)+h,.78,.50,0,.12); mo=ell(P,(0,1.24,-.42),(.36,.32,.34))+.035*np.sin(np.arctan2(P[:,0],P[:,2]+.42)*5+P[:,1]*13); go=tor(rot(P,(0,1.03,-.36),-.35,0),(0,1.03,-.36),.25,.05)
        la=mechones(Q,[(.86*c.w,.20,.0),(.97*c.w,-.30,.0),(.98*c.w,-.90,.06),(.88*c.w,-1.50,.20)],((.0,.20,-.10),(.05,.04,.14),(.0,-.14,.0),(.05,-.30,.18)),.150,h); at=ell(P,(0,-.55,-.42),(1.02*c.w,1.34,.46))+h; s=smin(smin(smin(d,la,.14),at,.22),mo,.05)
        return np.minimum(s,go),np.where((go<s)[:,None],hexc('#d9a437'),tono(c,r))
    return f
def rastas(c):
    def f(P):
        h,r=hebras(P,vuelta(P),12,.020); d=nuca(P,raya(c,P,c.sc(P,.10)+h,.76,.46,0,.12),-.40,.5); L=[]
        for k,a in enumerate(np.linspace(.78,np.pi,9)):
            b=.06*np.sin(k*2.3); x,z=np.sin(a),np.cos(a)
            for s in (1,-1): L.append(tube(P,[(s*x*.80,.62,z*.80),(s*x*1.0,.10,z*.98-.02),(s*x*1.07,-.55,z*1.0+b),(s*x*1.02,-1.18-.10*np.cos(k*1.7),z*.92+.06+b)],.118))
        t=np.minimum.reduce(L)+.020*np.sin(P[:,1]*23+P[:,0]*5); return smin(d,t,.05),tono(c,np.where(t<d,np.sin(P[:,1]*23+P[:,0]*5),r))
    return f

# ---- flequillos: se suman a cualquier peinado
def _tira(c,P,borde,h,gr=.06,sale=.165,x=.95):   # por arriba y por los lados se hunde en el peinado, para que no se vea dónde empieza
    hunde=.17*np.clip((P[:,1]-.60)/.42,0,1)**1.3+.20*np.clip((np.abs(P[:,0])-x+.28)/.28,0,1)**2; return smax(smax(np.abs(c.sc(P,0.)-sale+hunde+h)-gr,borde-P[:,1],.05),.20-P[:,2],.06)
def _puntas(u,f=23.,a=.045): return a*np.abs(np.sin(u*f*.5))
def recto(c):
    def f(P): a=vuelta(P); h,r=hebras(P,a,17,.022); return _tira(c,P,.40+_puntas(a)+.06*P[:,0]**2,h),tono(c,r)
    return f
def ladeado(c):
    def f(P): h,r=hebras(P,P[:,1]-.62*P[:,0]-.35*P[:,0]**2,15,.024); return _tira(c,P,.50+.30*P[:,0]+_puntas(P[:,0]+P[:,1],19.)+.55*np.clip(P[:,0]-.35,0,1),h),tono(c,r)
    return f
def cortina(c):
    def f(P): Q=c.M(P); h,r=hebras(P,Q[:,0]*.75+.55*Q[:,1],17,.024); return _tira(c,P,.86-1.0*Q[:,0]**1.1+_puntas(Q[:,0]-Q[:,1],21.,.03),h+.05*np.exp(-(P[:,0]/.03)**2),x=1.08),tono(c,r)
    return f
def rizado(c):
    def f(P): g,r=rulos(P,.19,.10); return _tira(c,P,.50+.05*np.sin(P[:,0]*13),-g+.03,.09,.17),tono(c,r,.30)
    return f

# ---- barbas
def _vello(c,P): Q=c.M(P); r=np.sin(P[:,0]*30+np.sin(P[:,1]*9)*1.6)*.6+.4*np.sin(Q[:,0]*47+P[:,1]*31); return Q,r,c.base(P)-.050+.012*r
def _boca(c,P,d,a=.25,b=.135): return smax(d,-ell(P,(0,c.my-.02,c.mz),(a,b,.6)),.04)
def _bigote(c,P,r): Q=c.M(P); z=c.zf; return tube(Q,[(.02,c.my+.150,c.nz+.09),(.18,c.my+.135,z(.18,c.my+.13)+.06),(.33,c.my+.04,z(.33,c.my+.04)+.04)],.066,.05,True)+.008*r
def perilla(c):
    def f(P): Q,r,_=_vello(c,P); d=ell(P,(0,c.jy-.44,.60),(.235,.30,.22))+.012*r; return _boca(c,P,d,.26,.150),tono(c,r,.18)
    return f
def candado(c):
    def f(P): Q,r,d=_vello(c,P); an=ell(P,(0,c.my-.16,c.mz),(.40,.40,.8)); d=_boca(c,P,smax(d,an,.05)); return smin(smin(d,_bigote(c,P,r),.05),smax(ell(P,(0,c.jy-.42,.58),(.25,.22,.20)),-(P[:,1]*-1-.80),.05)+.012*r,.06),tono(c,r,.18)
    return f
def corta(c):
    def f(P): Q,r,d=_vello(c,P); d=smax(d,P[:,1]-(c.my+.02+.95*np.clip(Q[:,0]-.30,0,1)**1.1),.05); d=smax(_boca(c,P,d),-P[:,2]-.02,.08); return smin(d,_bigote(c,P,r),.05),tono(c,r,.18)
    return f

# ---- el cuerpo: jersey de ochos y camisa
def _ropa(c):
    A,B=hexc('#3f6f66'),hexc('#f1ead9')
    def f(P):
        Q=c.M(P); y=np.clip((c.ty+.45-P[:,1])*3,0,1); oc=lambda x:np.minimum(np.abs(P[:,0]-x-.075*np.sin(P[:,1]*9)),np.abs(P[:,0]-x+.075*np.sin(P[:,1]*9)))-.040
        j=c.torso(P,.07)+c.fold(P)+.006*np.sin(P[:,0]*58); t=np.minimum.reduce([oc(x) for x in (-.46,0,.46)]); j=j-.030*np.clip(1-t/.03,0,1)*y*(P[:,2]>0); j=smax(j,-c.neck(P,.07),.05); cu=smax(np.abs(c.neck(P,.11))-.060+.010*np.sin(np.arctan2(P[:,0],P[:,2]+.15)*40),np.abs(P[:,1]+1.70+.16*P[:,2])-.075,.05)
        return [(j,A,6500,.024),(cu,A*.88,900),(*c.collar(P,B),900)]
    return f
CALVO=lambda c:(lambda P:(c.sc(P,-.25),np.repeat(c.hair[None],len(P),0)))
BASE=dict(skin='#dca27c',hair='#6b4a34',age=0,fem=0,wide=1.,neutro=1,iris=('#4b3018','#94632f'),manga='#3f6f66',puno='#37625a',pierna='#4a4f5c',ceja=.062,forma=dict(nose=.98,jaw=(.585,.60,.60),cheek=.30,tri=1.15),ropa=_ropa,tocado=lambda c:(None,None))
PELO=((-1.5,-2.1,-1.5),(1.5,1.95,1.40)); GRANDE=((-1.75,-2.1,-1.7),(1.75,2.0,1.55))
PELOS={'degradado':(degradado,PELO),'tupe':(tupe,PELO),'de-lado':(de_lado,PELO),'afro':(afro,GRANDE),'rizos-largos':(rizos_largos,GRANDE),'capas':(capas,PELO),'duende':(duende,PELO),'trenzas':(trenzas,((-1.5,-2.3,-1.3),(1.5,1.6,1.4))),
 'corona':(corona,PELO),'recogido':(recogido,PELO),'media-coleta':(media_coleta,PELO),'rastas':(rastas,PELO)}
FLEQUILLOS={'recto':recto,'ladeado':ladeado,'cortina':cortina,'rizado':rizado}
BARBAS={'perilla':perilla,'candado':candado,'corta':corta}
FICHAS={'jugador-propio':dict(BASE,pelo=CALVO)}
for k,(f,caja) in PELOS.items(): FICHAS[f'pelo-{k}']=dict(BASE,pelo=f,caja=caja,finura=(.020,11500),solo='hair')
for k,f in FLEQUILLOS.items(): FICHAS[f'flequillo-{k}']=dict(BASE,pelo=f,caja=((-1.25,-.1,.0),(1.25,1.3,1.4)),finura=(.019,3000),solo='hair')
for k,f in BARBAS.items(): FICHAS[f'barba-{k}']=dict(BASE,pelo=CALVO,vello=f,solo='beard')
def hace(k):
    import jugadores as J; from empaqueta import guarda
    W=FICHAS[k]; J.WHO['creado']=W; J.IRIS['creado'],J.MANGA['creado'],J.PIERNA['creado']=W['iris'],W['manga'],W['pierna']
    _,meta,p=J.build('creado')
    if k=='jugador-propio': p.pop('hair',None)
    return k,guarda(k,meta,p),{n:len(x['v']) for n,x in p.items()}
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(hace,sys.argv[1:] or list(FICHAS),chunksize=1): print(*r,flush=True)
