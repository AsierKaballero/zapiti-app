"""Jugadores de la mesa: cada uno sale de formas matemáticas y se guarda como mallas con color y sombra cocida."""
import sys,numpy as np
from multiprocessing import Pool
from sdf import *
from empaqueta import guarda
from types import SimpleNamespace
import olivar, queseria, fragua, dehesa, colmenar, huerta, monte, botica, corral, camposanto, sierra
FAMILIAS=(olivar,queseria,fragua,dehesa,colmenar,huerta,monte,botica,corral,camposanto,sierra)   # cada familia vive en su fichero y solo hay que sumarla aquí
BASE=dict(k=.9,skull=(.87,.99,.88),jaw=(.60,.60,.61),jawy=-.48,eye=.235,ex=.33,ey=.07,nose=1.08,cheek=.30,sh=1.08,tri=.85,ear=1.)
WHO={
 'candela':dict(skin='#c08055',hair='#2e1c14',age=0,fem=1,wide=.96),
 'eusebio':dict(skin='#cf9068',hair='#a7a39a',age=1,fem=0,wide=1.06),
 'vitoria':dict(skin='#dda27b',hair='#e2ddd3',age=1,fem=1,wide=1.0),
 'ovidio':dict(skin='#e3ae88',hair='#3a2a20',age=0,fem=0,wide=1.12),
 'fermin':dict(skin='#c58a66',hair='#6b5442',age=0,fem=0,wide=1.0),
 'remedios':dict(skin='#e2ab87',hair='#8a4526',age=0,fem=1,wide=1.05),
 'bernabe':dict(skin='#bd7d58',hair='#e4dfd4',age=1,fem=0,wide=1.08),
 'casilda':dict(skin='#dfa27a',hair='#b4592a',age=0,fem=1,wide=.98),
 'evaristo':dict(skin='#e3a680',hair='#1e191b',age=0,fem=0,wide=1.18),
 'zacarias':dict(skin='#ab6d4c',hair='#241a18',age=0,fem=0,wide=1.16),
 'saturnina':dict(skin='#e8b08d',hair='#1d1619',age=0,fem=1,wide=1.13),
 'nico':dict(skin='#cb9069',hair='#3a2216',age=0,fem=0,wide=.95),
}
# Vecinos del fondo: la misma cara y la misma mano, con menos triángulos. La app les cambia piel, pelo y ropa.
L=.21
for k,o in dict(
 vboina=dict(skin='#cf9068',hair='#c9c4ba',age=1,fem=0,wide=1.02,forma=dict(nose=1.28,jaw=(.56,.64,.60),ear=1.15)),
 vgorra=dict(skin='#c58a66',hair='#4a3527',age=0,fem=0,wide=1.10,forma=dict(nose=1.12,jaw=(.68,.58,.62),cheek=.26)),
 vcalvo=dict(skin='#dba27e',hair='#6b5140',age=0,fem=0,wide=1.12,forma=dict(nose=1.20,cheek=.34,skull=(.86,1.02,.88))),
 vpelo=dict(skin='#d79c76',hair='#3b271c',age=0,fem=0,wide=.95,forma=dict(nose=.98,jaw=(.58,.62,.60),sh=1.04)),
 vpan=dict(skin='#dda27b',hair='#d8d2c6',age=1,fem=1,wide=1.03,forma=dict(nose=1.22,cheek=.33)),
 vmono=dict(skin='#dca07a',hair='#4a2c1c',age=0,fem=1,wide=.97,forma=dict(nose=.98,sh=1.0)),
 vmelena=dict(skin='#c98f6a',hair='#241814',age=0,fem=1,wide=.95,forma=dict(nose=1.04,jaw=(.55,.62,.59),sh=.98)),
 vquinto=dict(skin='#d29a72',hair='#2f2019',age=0,fem=0,wide=.96,forma=dict(nose=.94,jaw=(.57,.60,.59),cheek=.31,sh=1.04)),
 vquinta=dict(skin='#dda57f',hair='#6a3d22',age=0,fem=1,wide=.95,forma=dict(nose=.90,jaw=(.55,.60,.59),sh=.97)),
 vnovia=dict(skin='#e2b08d',hair='#3a2317',age=0,fem=1,wide=.95,forma=dict(nose=.95,jaw=(.55,.61,.59),sh=.97)),
 vtraje=dict(skin='#d39b77',hair='#5a5048',age=0,fem=0,wide=1.07,forma=dict(nose=1.14,jaw=(.64,.60,.62),cheek=.32,sh=1.1)),
 vrizos=dict(skin='#e3ae8c',hair='#b9b2a8',age=1,fem=1,wide=1.06,forma=dict(nose=1.06,cheek=.35))).items():
    o['forma']['tri']=L; WHO[k]=dict(o,lejos=1)
# Color de los ojos (borde y centro) y material del tocado, si no es tela.
IRIS={'candela':('#5b3517','#a8702f'),'eusebio':('#4a5a3a','#8b9a5e'),'vitoria':('#3e5b6b','#86a9b5'),'ovidio':('#3b2a1c','#7d5530'),'fermin':('#46603f','#93a765'),'remedios':('#4b3a24','#9a7a3c'),
 'bernabe':('#2f5876','#8fc0d8'),'casilda':('#3d6a3c','#9cbf62'),'evaristo':('#2c1c14','#6b4426'),'zacarias':('#6b4a1c','#c99440'),'saturnina':('#2a1a16','#74462a'),'nico':('#4a2f18','#a06c36')}
TOCADO={'candela':'straw','vitoria':'scarf','casilda':'straw'}
MANGA={'candela':'#cf6a2e','eusebio':'#e9e6da','vitoria':'#66793f','ovidio':'#7fa0b5','fermin':'#8f6c46','remedios':'#8a3f5c','bernabe':'#d8cdb4','casilda':'#f1ecdd','evaristo':'#3b2c44','zacarias':'#5b6470','saturnina':'#b0263c','nico':'#e2a52c'}
PIERNA={'candela':'#4d5f45','eusebio':'#4b463f','vitoria':'#3b3740','ovidio':'#5a6470','fermin':'#5b4a38','remedios':'#4a4f63','bernabe':'#4c4a42','casilda':'#7d6b4c','evaristo':'#3b2c44','zacarias':'#3c3a3e','saturnina':'#2f2a36','nico':'#44597a'}
for fam in FAMILIAS:
    for k,o in fam.PERSONAJES.items(): WHO[k]=o; IRIS[k],MANGA[k],PIERNA[k]=o['iris'],o['manga'],o['pierna']
# Figuras de la baraja: visten los colores de su palo (ropa y capa). Solo se usan para dibujar las cartas.
TRAJE={'oros':('#e9b021','#a8232b'),'copas':('#c22a2f','#2f5f8f'),'espadas':('#3f78b8','#b52b30'),'bastos':('#5b9a35','#c9862a')}
for palo,(r_,m_) in TRAJE.items():
    for f,o in (('sota',dict(skin='#eab892',hair='#8a4a22',age=0,fem=0,wide=.94)),('caballero',dict(skin='#e2ab84',hair='#4a2a1a',age=0,fem=0,wide=.98)),('rey',dict(skin='#e6b28e',hair='#d9d4ca',age=1,fem=0,wide=1.04))):
        WHO[f'{f}-{palo}']=dict(o,ropa=r_,capa=m_); IRIS[f'{f}-{palo}']=('#3a4f6b','#8fb2cf') if f=='rey' else ('#4a2f1c','#9a6a3a'); MANGA[f'{f}-{palo}']=r_; PIERNA[f'{f}-{palo}']=m_
def build(who):
    W=WHO[who]; quien=who; who=who.split('-')[0]; S=dict(BASE,**W.get('forma',{})); lejos=W.get('lejos'); K=S['k']; sk=hexc(W['skin']); hair=hexc(W['hair']); w=W['wide']; age,fem=W['age'],W['fem']
    ex,ey,er=S['ex'],S['ey'],S['eye']; jr=S['jaw']; jy=S['jawy']; sx=S['skull']
    blush=sk*V(1.06,.72,.66); dark=sk*.45
    def M(P): Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); return Q
    def base(P):
        Q=M(P)
        d=ell(P,(0,.18,0),(sx[0]*w,sx[1],sx[2]))
        d=smin(d,ell(P,(0,jy,.13),(jr[0]*w*(.9 if fem else 1.04),jr[1],jr[2])),.45)
        d=smin(d,ell(Q,(.42*w,-.24,.50),(S['cheek'],S['cheek']*.9,S['cheek'])),.26)
        d=smin(d,ell(P,(0,jy-.36,.50),(.24 if fem else .30,.17,.20)),.24)             # barbilla
        d=smin(d,tube(Q,[(.10,ey+er*1.18,.86*sx[2]/.92),(.52*w,ey+er*1.0,.66)],.10),.22*K+.05) # arco
        return d
    def zf(x,y,f=base):   # punto de la superficie visto de frente
        z=np.linspace(1.6,-.2,900,dtype=np.float32); P=np.stack([np.full(900,x,np.float32),np.full(900,y,np.float32),z],1); d=f(P)
        i=np.argmax(d<0); return float(z[i])
    ez=zf(ex,ey)-er*.66
    ny=ey-.36; nz=zf(0,ny); n=S['nose']*(1.0 if not fem else .84)*(1.12 if age and not fem else 1)
    def nose(P):
        Q=M(P)
        d=cap(P,(0,ey+.10,zf0-.05),(0,ny+.02,nz+.12*n),.085*n,.125*n)
        d=smin(d,ell(P,(0,ny,nz+.13*n),(.165*n,.14*n,.15*n)),.10*K+.02)
        return smin(d,ell(Q,(.135*n,ny-.03,nz+.05),(.09*n,.085*n,.11*n)),.07*K+.02)
    zf0=zf(0,ey+.10); my=ny-.36*(1.0 if S['nose']<1.1 else 1.08); mz=zf(0,my)
    def skin_d(P):
        Q=M(P); d=smin(base(P),nose(P),.13*K+.03)
        d=smax(d,-sph(Q,(ex,ey,ez+er*.62),er*.86),.16*K+.03)                       # cuenca
        d=smin(d,tor(rot(Q,(ex,ey,ez),.0,0),(ex,ey,ez+.02),er*1.03,.035,2),.06)     # párpados
        ea=ell(rot(Q,(sx[0]*w,-.06,-.04),-.45,1),(sx[0]*w+.05,-.06,-.04),(.10,.235*S['ear'],.17*S['ear']))
        ea=smax(ea,-ell(Q,(sx[0]*w+.17,-.05,.07),(.09,.15,.09)),.05); d=smin(d,ea,.09)
        d=smin(d,cap(P,(0,-.6,-.12),(0,-1.55,-.16),.36 if fem else .43),.20)
        d=smin(d,ell(P,(0,my-.115,mz-.05),(.17,.06,.10)),.09)                       # labio inferior
        if age:
            d=smax(d,-tube(Q,[(.20*n,ny+.0,nz+.06),(.34,ny-.18,zf(.34,ny-.18)+.02),(.38,my-.05,zf(.38,my-.05)+.02)],.028),.07)
            for i,yy in enumerate((ey+er+.33,ey+er+.45)): d=smax(d,-tube(P,[(x,yy+.03*np.cos(x*5),zf(x,yy)+.015) for x in (-.34,-.17,0,.17,.34)],.017),.05)
            d=smax(d,-tube(Q,[(ex-.12,ey-er*1.2,zf(ex-.12,ey-er*1.2)+.02),(ex+.17,ey-er*1.05,zf(ex+.17,ey-er*1.05)+.02)],.018),.05)
        return d
    def skin(P):
        d=skin_d(P); Q=M(P); c=np.repeat(sk[None],len(P),0)
        for ctr,r,a in (((.46*w,-.24,.80),.30,.55),((0,ny,nz+.2),.20,.50),((sx[0]*w+.1,-.06,0),.22,.45)):
            t=np.exp(-((Q-V(*ctr))**2).sum(1)/r**2)*a*(.45 if 'neutro' in W else 1); c=c+(blush-c)*t[:,None]
        if fem:
            mm=np.exp(-((P[:,0]/(.24))**4+((P[:,1]-my+.02)/(.10 if not age else .07))**4))*(P[:,2]>.5)*(.75 if not age else .4); c=c+(hexc('#a8443a')-c)*mm[:,None]
        if not fem and 'neutro' not in W:
            t=np.clip(1-np.abs(ell(P,(0,jy-.12,.25),(.62,.42,.62)))/.25,0,1)*(.26 if age else .34); c=c+(sk*V(.62,.62,.66)-c)*t[:,None]
        if who=='zacarias':  # tizne de la fragua
            t=np.clip(noise(P*V(1,1.3,1),5,3)*2.2-.55,0,1)*.26*(P[:,2]>.2)*(P[:,1]<.6); c=c+(hexc('#3a302e')-c)*t[:,None]
        t=np.exp(-((Q-V(ex,ey,ez+er))**2).sum(1)/(er*1.25)**2)*.22; c=c*(1-t[:,None]*V(.7,1,1))
        return d,c
    parts={}
    def many(name,f,lo,hi):
        L=f(np.zeros((1,3),np.float32))
        for i,(_,c,tr,*paso) in enumerate(L):   # cuarto valor opcional: finura de la malla
            small=tr<=1000
            def g(P,i=i):
                d,c=f(P)[i][:2]; return d,(np.repeat(c[None],len(P),0) if np.ndim(c)==1 else c)
            if small:   # ajusta la caja a la pieza pequeña para afinar la malla
                X=np.stack(np.meshgrid(*[np.linspace(lo[k],hi[k],70,dtype=np.float32) for k in range(3)],indexing='ij'),-1).reshape(-1,3); X=X[g(X)[0]<.05]; l,h=X.min(0)-.07,X.max(0)+.07; parts[f'{name}{i}']=(g,l,h,max(.009,float((h-l).max())/75),tr)
            else: parts[f'{name}{i}']=(g,lo,hi,paso[0] if paso else .032,tr)
    # ---- pelo
    def cutface(P,y0=.52,z0=.36): # deja la cara libre
        return smax(P[:,2]*-1+z0-.0, P[:,1]-y0-.0,.12)
    def locks(P,f=16,a=.022): return a*np.sin(np.arctan2(P[:,0],P[:,2]+.15)*f+np.sin(P[:,1]*3)*1.2)
    sc=lambda P,g:ell(P,(0,.20,-.03),(sx[0]*w+g,sx[1]+g,sx[2]+g))
    if 'pelo' in W: hairf=W['pelo'](SimpleNamespace(**locals()))
    elif who=='candela':
        def hairf(P):
            Q=M(P); cap_=sc(P,.09)+locks(P)
            line=P[:,1]-(.50+.34*np.exp(-(P[:,0]/.40)**2)-.25*np.abs(P[:,0]))   # raya y nacimiento
            cap_=smax(cap_,np.minimum(1,-(np.maximum(line,.10-P[:,2]))),.08)
            side=tube(Q,[(.80*w,.45,.22),(.98*w,-.05,.16),(.99*w,-.60,.08),(.93*w,-1.02,.14),(.80*w,-1.42,.26)],.25)*1.0+.30*np.clip((-.85-P[:,1])/.75,0,1)**1.6+locks(P,20,.034)
            back=ell(P,(0,-.45,-.40),(.95*w,1.15,.48))+locks(P,18,.03)
            d=smin(smin(cap_,side,.18),back,.25)
            c=hair[None]*(1+.35*np.sin(np.arctan2(P[:,0],P[:,2])*26+P[:,1]*4)[:,None]*.6); return d,np.clip(c,0,1)
    elif who=='nico':
        def hairf(P):
            rz=np.sin(P[:,0]*11)*np.sin(P[:,1]*11+.6)*np.sin(P[:,2]*11+1.1); d=ell(P,(0,.42,-.10),(1.20*w,1.02,1.10))+.085*rz+.03*np.sin(P[:,0]*21+P[:,1]*17)
            line=P[:,1]-(.52+.10*np.cos(P[:,0]*6)); d=smax(d,-np.maximum(line,.20-P[:,2]),.10); d=smax(d,-(P[:,1]+.50),.12)
            return d,np.clip(hair[None]*(1+.45*rz[:,None]),0,1)
    elif who=='saturnina':
        def hairf(P):
            d=sc(P,.10)+locks(P,26,.016); line=P[:,1]-(.60-.26*np.clip(np.abs(P[:,0]-.16)-.10,0,1)); d=smax(d,-np.maximum(line,.14-P[:,2]),.07); d=smax(d,-(P[:,1]+.42+.5*np.clip(P[:,2],0,1)),.1)
            Q=M(P); onda=tube(Q,[(.30,.92,.62),(.62,.72,.62),(.88*w,.34,.42),(.96*w,-.10,.26)],.16)+locks(P,26,.014); d=smin(d,onda,.10)
            mo=ell(P,(0,1.42,-.22),(.62,.50,.56))+.04*np.sin(np.arctan2(P[:,0],P[:,2]+.2)*6+P[:,1]*8); d=smin(d,mo,.12); return d,np.clip(hair[None]*(1+.5*np.clip(np.sin(P[:,0]*18+P[:,1]*6),0,1)[:,None]),0,1)
    elif who=='casilda':
        def hairf(P):
            d=sc(P,.085)+locks(P,30,.014); line=P[:,1]-(.56-.34*np.clip(np.abs(P[:,0])-.10,0,1)); d=smax(d,-np.maximum(line,.12-P[:,2]),.07); d=smax(d,-(P[:,1]+.50+.4*np.clip(P[:,2],0,1)),.1)
            tr=[(-.86,-.35,.02),(-.96,-.80,.12),(-.90,-1.25,.40),(-.72,-1.70,.62),(-.58,-2.15,.74)]; u=np.clip((-.35-P[:,1])/1.8,0,1); tz=tube(P,tr,.215)+.055*np.abs(np.sin(P[:,1]*9.5+np.sign(P[:,0]+.9-.3*u)*.8))-.03; d=smin(d,tz,.12)
            return d,np.clip(hair[None]*(1+.24*np.sin(P[:,0]*34+P[:,1]*20)[:,None]),0,1)
    elif who in('sota','caballero'):
        def hairf(P):
            Q=M(P); d=sc(P,.09)+locks(P,22,.020); line=P[:,1]-(.46+.05*np.cos(P[:,0]*8)); d=smax(d,-np.maximum(line,.12-P[:,2]),.08); d=smax(d,-(P[:,1]+.40),.1)
            side=tube(Q,[(.86*w,.35,.16),(.98*w,-.10,.12),(.98*w,-.50,.10),(1.04*w,-.78,.14)],.22)+locks(P,20,.03); back=ell(P,(0,-.25,-.42),(.95*w,.80,.46))+locks(P,18,.03)
            return smin(smin(d,side,.16),back,.2),np.clip(hair[None]*(1+.24*np.sin(np.arctan2(P[:,0],P[:,2])*30+P[:,1]*4)[:,None]),0,1)
    elif who in('rey','bernabe'):
        def hairf(P):
            Q=M(P); d=sc(P,.10)+locks(P,22,.022); d=smax(d,-np.maximum(P[:,1]-.55,.12-P[:,2]),.08); d=smax(d,-(P[:,1]+.42),.1)
            side=tube(Q,[(.92*w,.30,.10),(1.02*w,-.20,.08),(1.04*w,-.70,.02),(1.10*w,-1.05,.02)] if who=='rey' else [(.90*w,.30,.06),(.97*w,-.10,.02),(.95*w,-.42,-.06)],.21 if who=='rey' else .13)+locks(P,20,.03); back=ell(P,(0,-.40,-.40),(1.0*w,.95 if who=='rey' else .70,.46))+locks(P,18,.03)
            return smin(smin(d,side,.16),back,.2),np.clip(hair[None]*(1+.16*np.sin(np.arctan2(P[:,0],P[:,2])*30+P[:,1]*5)[:,None]),0,1)
    elif who=='evaristo':
        def hairf(P):
            d=sc(P,.055)+locks(P,40,.006); d=smax(d,-np.maximum(P[:,1]-(.50+.10*np.cos(P[:,0]*3)),.10-P[:,2]),.05); d=smax(d,-(P[:,1]+.35),.08)
            Q=M(P); d=smin(d,ell(Q,(sx[0]*w*.97,-.02,.30),(.06,.28,.09)),.05); return d,np.repeat(hair[None],len(P),0)
    elif who in('eusebio','ovidio','zacarias'):
        def hairf(P):
            Q=M(P); d=sc(P,.05)+locks(P,34,.012); d=smax(d,P[:,2]-.30,.08)
            d=smax(d,-(P[:,1]+.42),.10); d=smin(d,ell(Q,(sx[0]*w*.96,-.05,.30),(.07,.26,.10)),.06)
            return d,np.clip(hair[None]*(1+.18*np.sin(P[:,1]*40+P[:,0]*9)[:,None]),0,1)
    elif who=='fermin':
        def hairf(P):
            Q=M(P); d=sc(P,.12)+locks(P,15,.035)+.03*np.sin(P[:,0]*13+P[:,1]*9)*np.sin(P[:,2]*11)
            line=P[:,1]-(.60-.05*np.cos(P[:,0]*7)-.18*np.clip(np.abs(P[:,0])-.35,0,1)); d=smax(d,-np.maximum(line,.16-P[:,2]),.09)
            d=smax(d,-(P[:,1]+.45),.10); d=smin(d,ell(Q,(sx[0]*w*.97,-.08,.28),(.075,.34,.12)),.07)
            tuft=tube(P,[(-.30,1.04,.42),(-.02,1.20,.52),(.34,1.10,.46)],.15); d=smin(d,tuft+locks(P,15,.03),.16)
            return d,np.clip(hair[None]*(1+.24*np.sin(P[:,0]*30+P[:,1]*8)[:,None]),0,1)
    elif who=='remedios':
        def hairf(P):
            d=sc(P,.085)+locks(P,30,.014); line=P[:,1]-(.58-.30*np.clip(np.abs(P[:,0])-.18,0,1)); d=smax(d,-np.maximum(line,.12-P[:,2]),.07); d=smax(d,-(P[:,1]+.42+.5*np.clip(P[:,2],0,1)),.1)
            bun=sph(P,(0,1.36,-.28),.42)+.035*np.sin(np.arctan2(P[:,0],P[:,2]+.28)*7+P[:,1]*9); d=smin(d,bun,.10)
            return d,np.clip(hair[None]*(1+.20*np.sin(P[:,0]*34+P[:,1]*6)[:,None]),0,1)
    elif lejos and who!='vpan':
        def hairf(P):
            Q=M(P); veta=lambda f,a=.24:np.clip(hair[None]*(1+a*np.sin(np.arctan2(P[:,0],P[:,2])*f+P[:,1]*5)[:,None]),0,1)
            if who in('vboina','vgorra'):      # corto, con patillas
                d=sc(P,.055)+locks(P,34,.014); d=smax(d,P[:,2]-.34,.08); d=smax(d,-(P[:,1]+.46),.10); return smin(d,ell(Q,(sx[0]*w*.96,-.10,.30),(.075,.30,.11)),.06),veta(34,.18)
            if who=='vcalvo':                  # solo a los lados y en la nuca
                d=sc(P,.085)+locks(P,26,.022); d=smax(d,P[:,1]-.34-.10*P[:,2],.09); d=smax(d,P[:,2]-.26,.08); return smax(d,-(P[:,1]+.50),.10),veta(30)
            if who=='vquinto':                 # rapado a los lados y flequillo hacia arriba
                lado=sc(P,.035)+locks(P,40,.006); lado=smax(lado,P[:,2]-.26,.07); lado=smax(lado,-(P[:,1]+.36),.08)
                ar=ell(P,(0,.72,.06),(.70*w,.56,.86))+locks(P,18,.03)+.03*np.sin(P[:,0]*15+P[:,2]*6); ar=smax(ar,-(P[:,1]-.58-.10*np.cos(P[:,0]*9)),.06); tu=tube(P,[(-.42,1.02,.62),(0,1.24,.72),(.42,1.06,.60)],.17)+locks(P,18,.03); return smin(lado,smin(ar,tu,.16),.06),veta(30)
            if who=='vquinta':                 # cola alta
                d=sc(P,.085)+locks(P,34,.014); line=P[:,1]-(.70-.34*np.clip(np.abs(P[:,0])-.10,0,1)); d=smax(d,-np.maximum(line,.12-P[:,2]),.07); d=smax(d,-(P[:,1]+.40+.5*np.clip(P[:,2],0,1)),.1)
                co=tube(P,[(0,1.02,-.66),(.04,1.22,-1.12),(.10,.72,-1.48),(.06,-.05,-1.52),(-.04,-.72,-1.34)],.25,.1,True)+locks(P,12,.03); return smin(d,co,.10),veta(30,.2)
            if who=='vnovia':                  # recogido bajo
                d=sc(P,.09)+locks(P,26,.018); line=P[:,1]-(.72-.5*np.clip(np.abs(P[:,0]+.2)-.02,0,1)); d=smax(d,-np.maximum(line,.12-P[:,2]),.07); d=smax(d,-(P[:,1]+.48+.5*np.clip(P[:,2],0,1)),.1); return smin(d,sph(P,(0,.10,-.98),.32)+.03*np.sin(np.hypot(P[:,0],P[:,1]-.1)*16),.1),veta(28,.2)
            if who=='vtraje':                  # peinado con raya
                d=sc(P,.085)+.014*np.sin(P[:,0]*24+P[:,1]*8); line=P[:,1]-(.60+.14*np.clip(P[:,0]+.35,0,.6)-.22*np.clip(np.abs(P[:,0])-.42,0,1)); d=smax(d,-np.maximum(line,.14-P[:,2]),.07); d=smax(d,-tube(P,[(.40,.98,.60),(.46,1.10,.10),(.40,.95,-.4)],.03),.05); d=smax(d,-(P[:,1]+.44),.08); return smin(d,ell(Q,(sx[0]*w*.96,-.06,.30),(.065,.24,.09)),.05),veta(36,.2)
            if who=='vpelo':                   # ondulado, con tupé a un lado
                d=sc(P,.13)+locks(P,13,.038)+.03*np.sin(P[:,0]*12+P[:,2]*9+1); line=P[:,1]-(.58+.10*P[:,0]-.16*np.clip(np.abs(P[:,0])-.40,0,1)); d=smax(d,-np.maximum(line,.16-P[:,2]),.09); d=smax(d,-(P[:,1]+.42),.10)
                tu=tube(P,[(.52,.86,.60),(.18,1.10,.66),(-.28,1.08,.58),(-.60,.80,.44)],.19)+locks(P,15,.03); return smin(d,tu,.14),veta(28)
            if who=='vmono':                   # recogido en la nuca, con raya en medio
                d=sc(P,.09)+locks(P,28,.016); line=P[:,1]-(.78-.66*np.clip(np.abs(P[:,0])-.02,0,1)); d=smax(d,-np.maximum(line,.12-P[:,2]),.07); d=smax(d,-(P[:,1]+.48+.5*np.clip(P[:,2],0,1)),.1)
                mo=sph(P,(0,.92,-.86),.46)+.04*np.sin(np.arctan2(P[:,0],P[:,1]-.92)*3+np.hypot(P[:,0],P[:,1]-.92)*16); return smin(d,mo,.10),veta(32,.2)
            if who=='vmelena':                 # suelta hasta los hombros, raya al lado
                d=sc(P,.12)+locks(P,15,.030); line=P[:,1]-(.66-.55*np.clip(np.abs(P[:,0]-.30)-.02,0,1)); d=smax(d,-np.maximum(line,.14-P[:,2]),.09)
                on=.07*np.sin(P[:,1]*5.5); side=tube(Q+np.stack([on,0*on,0*on],1),[(.86*w,.45,.24),(1.02*w,-.05,.16),(1.06*w,-.62,.12),(1.02*w,-1.20,.20)],.25)+locks(P,18,.034); back=ell(P,(0,-.42,-.44),(1.02*w,1.16,.50))+locks(P,16,.034); return smin(smin(d,side,.18),back,.25),veta(24)
            ri=np.sin(P[:,0]*9.5)*np.sin(P[:,1]*9.5+.6)*np.sin(P[:,2]*9.5+1.1); d=ell(P,(0,.34,-.10),(1.08*w,.98,1.02))+.075*ri   # rizo corto
            line=P[:,1]-(.60+.06*np.cos(P[:,0]*7)-.20*np.clip(np.abs(P[:,0])-.45,0,1)); d=smax(d,-np.maximum(line,.16-P[:,2]),.09); return smax(d,-(P[:,1]+.40),.12),np.clip(hair[None]*(1+.3*ri[:,None]),0,1)
    else:
        def hairf(P):
            Q=M(P); d=sc(P,.075)+locks(P,26,.016)
            d=smax(d,.24-P[:,2]+.0*P[:,1],.06); arch=ell(P,(0,-.02,.9),(.70*w,.68,1.2)); d=smax(d,-arch,.08); d=smax(d,-(P[:,1]+.05),.1)
            return d,np.clip(hair[None]*(1+.10*np.sin(P[:,0]*42)[:,None]),0,1)
    parts['hair']=(hairf,*W.get('caja',((-1.5,-2,-1.2),(1.5,1.95,1.35))),*W.get('finura',(.028,5200)))
    # ---- cejas
    bt=W.get('ceja',.044 if not age else .05) if fem else {'zacarias':.115,'bernabe':.105,'evaristo':.058}.get(who,W.get('ceja',.078)); by=ey+er*1.28
    for sg,nm in ((1,'browR'),(-1,'browL')):
        iy=.035 if fem else -.01; pts=[(sg*(ex-.19),by+iy,zf(ex-.19,by+iy)+.035),(sg*(ex-.02),by+.075,zf(ex-.02,by+.075)+.035),(sg*(ex+.22),by-.05,zf(ex+.22,by-.05)+.03)]
        brc=hair*(.70 if age and not fem else .62 if age else .8)
        parts[nm]=((lambda P,p=pts:(tube(P,p,bt,.05,True)*1.0+.012*np.sin(P[:,0]*60+P[:,1]*20)*(1 if not fem else .15),np.repeat(brc[None],len(P),0))),(-.9,by-.25,.2),(.9,by+.35,1.5),.016,500)
    if who in('eusebio','fermin','bernabe','zacarias','rey','caballero','vboina','vcalvo') or 'bigote' in W:
        gb={'eusebio':.115,'bernabe':.12,'zacarias':.125,'rey':.10,'caballero':.066}.get(who,W.get('bigote',.092))
        def must(P):
            Q=M(P); pts=[(.02,my+.155,nz+.10),(.18,my+.135,zf(.18,my+.13)+.09),(.36,my+.02,zf(.36,my+.02)+.06),(.47,my-.09,zf(.47,my-.09)+.03)]
            return tube(Q,pts,gb,.06,True)+.012*np.sin(Q[:,0]*50+Q[:,1]*46),np.clip(hair[None]*(1+.16*np.sin(Q[:,0]*50+Q[:,1]*46)[:,None]),0,1)
        parts['must']=(must,(-.8,-1.2,.3),(.8,0,1.6),.018,1300)
    if who=='evaristo':     # bigote fino con las puntas hacia arriba
        def must(P):
            Q=M(P); pts=[(.03,my+.125,nz+.06),(.20,my+.12,zf(.20,my+.12)+.05),(.36,my+.10,zf(.36,my+.10)+.05),(.50,my+.20,zf(.48,my+.16)+.06),(.52,my+.32,zf(.50,my+.24)+.07)]
            return tube(Q,pts,.050,.04,True),np.repeat(hair[None],len(P),0)
        parts['must']=(must,(-.8,-1.2,.3),(.8,0.2,1.6),.015,900)
    if who=='caballero':
        def barba(P):
            d=ell(P,(0,jy-.42,.66),(.15,.24,.13))+.012*np.sin(P[:,0]*40); return d,np.repeat(hair[None],len(P),0)
        parts['beard']=(barba,(-.4,-1.4,.3),(.4,-.6,1.2),.018,500)
    if who in('fermin','bernabe','zacarias','rey','vcalvo') or 'barba' in W:
        largo={'vcalvo':.12,'fermin':0,'bernabe':.75,'zacarias':.32,'rey':.95}.get(who,W.get('barba'))
        def barba(P):
            Q=M(P); d=base(P)-.075-.05*np.clip(-P[:,1]-.45,0,.6)+.018*np.sin(P[:,0]*24+P[:,1]*7)+.014*np.sin(P[:,1]*26+P[:,0]*9)
            top=P[:,1]-(my+.10+.85*np.clip(Q[:,0]-.34,0,1)**1.2); d=smax(d,top,.07); d=smax(d,-ell(P,(0,my-.02,mz),(.27,.155,.6)),.05); d=smax(d,-P[:,2]-.02,.08)
            return smin(d,ell(P,(0,jy-.50-largo*.42,.44+largo*.10),(.40+largo*.12,.26+largo*.50,.30))+(.016+.02*largo)*np.sin(P[:,0]*24+np.sin(P[:,1]*7)*1.5),.18),np.clip(hair[None]*(.95+.18*np.sin(Q[:,0]*30+Q[:,1]*20)[:,None]),0,1)
        def barbaL(P):
            d,c=barba(P); return smax(d,-ell(P,(0,my-.02,mz),(.25,.14,.6)),.04),c
        parts['beard']=(barbaL,(-1.3,-1.5-largo,-.2),(1.3,.35,1.5),.024,2600)
    if 'vello' in W: parts['beard']=(W['vello'](SimpleNamespace(**locals())),(-1.2,-1.6,-.2),(1.2,.35,1.5),.020,2600)
    if who in('remedios','vrizos') or 'gafas' in W:
        montura=hexc(W.get('gafas','#3a2b28'))
        def gafas(P):
            Q=M(P); gz=ez+er*1.12; d=tor(Q,(ex,ey-.02,gz),.315,.028,2); d=np.minimum(d,tube(P,[(-.06,ey+.04,gz+.03),(0,ey+.07,gz+.05),(.06,ey+.04,gz+.03)],.026)); d=np.minimum(d,cap(Q,(ex+.31,ey+.03,gz-.01),(sx[0]*w+.09,ey+.02,.0),.024)); return d,np.repeat(montura[None],len(P),0)
        parts['glasses']=(gafas,(-1.2,-.5,-.1),(1.2,.6,1.4),.016,1500)
    # ---- bocas
    lip=sk*V(.92,.60,.56) if fem else sk*V(.86,.66,.62); dk=hexc('#4a1712')
    def smile(P,up=.05,wd=.25):
        pts=[(x,my+up*(x/wd)**2*1.0,zf(x,my+up*(x/wd)**2,skin_d)+.004) for x in np.linspace(-wd,wd,9)]
        a=tube(P,pts,.020,0,True); return a,np.repeat(dk[None],len(P),0)
    bb=((-.45,my-.4,.3),(.45,my+.3,1.7))
    parts['mNeutral']=(lambda P:smile(P),*bb,.012,420)
    parts['mGrin']=(lambda P:smile(P,.13,.30),*bb,.012,420)
    def kiss(P):
        z=mz+.09; Q=P*V(1,1,1); r=smin(ell(rot(Q,(0,my,z),0,0),(0,my+.045,z),(.115,.062,.10)),ell(Q,(0,my-.05,z-.005),(.10,.066,.10)),.02)
        r=smax(r,-ell(Q,(0,my,z+.09),(.045,.022,.08)),.02); return r,np.repeat((lip*V(1.1,.8,.8))[None],len(P),0)
    parts['mKiss']=(kiss,*bb,.013,900)
    def tongue(P):
        z=mz; o=ell(P,(0,my-.03,z-.02),(.23,.105,.075)); tg=smin(cap(P,(0,my-.05,z+.02),(0,my-.20,z+.12),.105,.10),ell(P,(0,my-.21,z+.12),(.115,.09,.06)),.05)
        tg=smax(tg,-cap(P,(0,my-.02,z+.19),(0,my-.24,z+.225),.02),.03)
        teeth=box(P,(0,my+.035,z+.035),(.14,.022,.02),.01)
        return paint([(o,dk),(tg,hexc('#d9605a')),(teeth,hexc('#f3ead9'))])
    parts['mTongue']=(tongue,*bb,.013,1300)
    # ---- ropa
    sh=S['sh']; ty=-2.02
    def torso(P,g=0):
        Q=M(P); d=ell(P,(0,ty-.55,-.12),(.98*sh*w+g,1.15+g,.62+g)); d=smin(d,cap(Q,(.35*sh,ty+.30,-.16),(.98*sh*w,ty-.02,-.14),.30+g,.33+g),.35)
        d=smin(d,ell(P,(0,ty-1.50,-.06),(.86*sh*w+g,.72+g,.62+g)),.30)                          # cadera, ya sentada
        return smin(d,cap(Q,(1.02*sh*w,ty-.05,-.10),(1.10*sh*w,ty-.20,-.08),.30+g,.29+g),.12)   # hombro: el brazo va aparte
    neck=lambda P,g:cap(P,(0,-1.0,-.10),(0,-1.9,-.2),(.40 if fem else .47)+g)
    fold=lambda P:.018*np.sin(P[:,0]*7+P[:,1]*3.2+np.sin(P[:,1]*5)*1.3)*np.clip((ty+.2-P[:,1])*2,0,1)
    btn=lambda P,ys,c,g=.05:[(ell(P,(0,y,zt(y,g)+.012),(.05,.05,.03)),hexc(c)) for y in ys]
    uni=lambda L:(np.minimum.reduce([a for a,_ in L]),L[0][1])
    def zt(y,g=.05): return zf(0,y,lambda P:torso(P,g))
    def collar(P,c,w0=.56,h=.34):   # cuello de camisa: dos hojas
        Q=M(P); pl=rot(Q,(0,-1.62,0),-.42,0); d=np.abs(np.hypot(pl[:,0],(pl[:,2]+.10)*1.02)-(.50 if not fem else .45)-.16*(-1.42-pl[:,1]))-.035
        d=smax(d,np.abs(pl[:,1]+1.62)-h*.5,.04); d=smax(d,-(Q[:,0]-.045-(-1.52-P[:,1])*.42*(P[:,2]>0)),.03); return d,c
    if 'ropa' in W: cloth=W['ropa'](SimpleNamespace(**locals()))
    elif who=='candela':
        A,B=hexc('#cf6a2e'),hexc('#f3e4c2')
        def cloth(P):
            t=torso(P,.05)+fold(P); t=smax(t,-neck(P,.03),.05); plk=smax(np.abs(P[:,0])-.09,smax(t-.02,-P[:,2],.02),.02)
            return [(t,A,4200),(plk,A*.9,700),(*collar(P,B),900),(*uni(btn(P,(-2.15,-2.5,-2.85),'#f3e4c2')),500)]
    elif who=='eusebio':
        A,B=hexc('#e9e6da'),hexc('#51382a')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.02)+fold(P),-neck(P,.03),.05)
            v=torso(P,.085)+fold(P)*.6; v=smax(v,Q[:,0]-.80*sh*w,.05); v=smax(v,np.where(P[:,2]>0,(P[:,1]+2.55)*.52-Q[:,0],-1),.03); v=smax(v,P[:,1]-(-1.62),.05)
            poc=box(rot(Q,(.48,-2.62,.5),.10,2),(.50,-2.62,zt(-2.62)-.12),(.17,.018,.2),.01); poc=smax(poc,v-.02,.01)
            return [(t,A,3000),(v,B,2200),(poc,B*.6,400),(*collar(P,A*1.04),900),(*uni(btn(P,(-2.70,-2.95),'#d6a647',.09)),400)]
    elif who in('ovidio','remedios'):
        A,B=(hexc('#7fa0b5'),hexc('#f4f1e6')) if who=='ovidio' else (hexc('#8a3f5c'),hexc('#d3ddd0'))
        def cloth(P):
            Q=M(P); t=smax(torso(P,.05)+fold(P),-neck(P,.03),.05)
            ap=smax(np.abs(torso(P,.115)+fold(P)*.7)-.035,-P[:,2]+.05,.03); ap=smax(ap,smax(P[:,1]+2.02,Q[:,0]-.62+.25*np.clip(P[:,1]+2.5,0,1),.05),.04)
            sh_=smax(smax(np.abs(torso(P,.115))-.035,np.abs(Q[:,0]-.50+.12*(P[:,1]+2.0))-.085,.02),smax(P[:,1]+1.52,-P[:,1]-2.10,.03),.03); sh_=smax(sh_,-P[:,2]-.05,.03)
            return [(t,A,3600),(ap,B,1300),(sh_,B*.97,700),(*collar(P,A*1.12 if who=='ovidio' else hexc('#f1e7d8')),900)]
    elif who=='fermin':
        A,B=hexc('#8f6c46'),hexc('#efe4cc')
        def cloth(P):
            Q=M(P); j_=torso(P,.10)+fold(P); j_=smax(j_,-neck(P,.10),.05); ab=np.where(P[:,2]>0,.06+(P[:,1]+3.0)*.40-Q[:,0],-1); j_=smax(j_,ab,.05)
            jer=smax(torso(P,.03)+.012*np.sin(P[:,0]*34),-neck(P,.0),.05); jer=smax(jer,-P[:,2]-.1,.05); cuello=smax(np.abs(neck(P,.05))-.05+.012*np.sin(np.arctan2(P[:,0],P[:,2])*30),np.abs(P[:,1]+1.52)-.15,.05)
            pts=[(.10,-2.95,zt(-2.95,.10)+.02),(.30,-2.42,zt(-2.42,.10)-.02),(.52,-1.86,.40),(.60,-1.56,.02),(.42,-1.42,-.44),(0,-1.38,-.62)]
            lana=tube(Q,pts,.155,.06)+.022*np.sin(P[:,0]*22+1)*np.sin(P[:,1]*22)*np.sin(P[:,2]*22)
            return [(j_,A,3400),(jer,hexc('#4a5d73'),1000),(cuello,hexc('#42546a'),500),(lana,B,2600)]
    elif who=='bernabe':
        A,B=hexc('#d8cdb4'),hexc('#6a3f2a')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.03)+fold(P),-neck(P,.03),.05)
            v=torso(P,.09)+fold(P)*.6; v=smax(v,Q[:,0]-.84*sh*w,.05); v=smax(v,np.where(P[:,2]>0,(P[:,1]+2.75)*.5-Q[:,0],-1),.03); v=smax(v,P[:,1]+1.62,.05)
            # manta de rayas al hombro
            u=P[:,0]*.80+P[:,1]*.60; ma=np.abs(torso(P,.19)+.03*np.sin(P[:,1]*6+P[:,0]*5))-.05; ma=smax(ma,np.abs(u+.75)-.52,.05); ma=smax(ma,-(P[:,0]+.25),.05)
            banda=lambda c,a:smax(ma-.012,np.abs(u+c)-a,.015); return [(t,A,2600),(v,B,2000),(ma,hexc('#efe0bd'),1800),(np.minimum(banda(.75,.10),np.minimum(banda(.36,.06),banda(1.14,.06))),hexc('#8a4a2c'),1500),(np.minimum(banda(.55,.035),banda(.95,.035)),hexc('#3f5a52'),1000),(*collar(P,A*1.04),900),(*uni(btn(P,(-2.90,-3.15),'#d6a647',.10)),400)]
    elif who=='casilda':
        A,B=hexc('#f1ecdd'),hexc('#e6b32e')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.06)+fold(P),-neck(P,.03),.05); cr=smax(np.abs(P[:,0])-.035,smax(t-.02,-P[:,2],.02),.02)
            pa=smax(np.abs(neck(P,.13)+.03*np.sin(np.arctan2(P[:,0],P[:,2])*7))-.07,np.abs(P[:,1]+1.52+.12*P[:,2])-.17,.07); nu=ell(P,(.20,-1.72,.56),(.15,.12,.12)); pa=smin(pa,smin(nu,smax(cap(P,(.24,-1.78,.60),(.44,-2.25,.68),.06,.13),np.abs(P[:,2]-.64)-.07,.04),.06),.05)
            bo=smax(np.abs(torso(P,.10))-.03,np.maximum(np.abs(Q[:,0]-.48)-.22,np.abs(P[:,1]+2.95)-.20),.03); bo=smax(bo,-P[:,2],.03)
            return [(t,A,4200),(cr,hexc('#c9a24a'),500),(pa,B,1500),(bo,A*.93,700)]
    elif who=='evaristo':
        A,B=hexc('#3b2c44'),hexc('#f4efe2')
        def cloth(P):
            Q=M(P); ab=np.where(P[:,2]>0,.04+(P[:,1]+2.85)*.40-Q[:,0],-1); ch=smax(smax(torso(P,.10)+fold(P)*.5,-neck(P,.10),.05),ab,.03); pa=ell(P,(.62,-2.18,zt(-2.18,.10)-.05),(.17,.10,.07))+.02*np.sin(P[:,0]*40)
            ca=smax(torso(P,.03),-neck(P,.03),.05); ca=smax(ca,-P[:,2]-.1,.05)
            so=smax(np.abs(torso(P,.16))-.035,np.abs(Q[:,0]-(.13+(P[:,1]+2.85)*.40))-.13,.03); so=smax(so,smax(-(P[:,1]+2.80),P[:,1]+1.60,.03),.03); so=smax(so,-P[:,2],.03)
            co=smin(ell(P,(0,-1.70,zt(-1.70,.03)+.06),(.12,.11,.09)),smax(box(P,(0,-2.28,zt(-2.28,.03)+.03),(.075+0*.1,.50,.05),.03),-.0*P[:,0]-9,.01),.05)
            be=smin(ell(P,(-.62,-2.05,zt(-2.05,.16)-.10),(.075,.10,.06)),ell(P,(-.62,-1.96,zt(-2.05,.16)-.10),(.085,.045,.07)),.01)   # bellota de oro en la solapa
            return [(ch,A,3600),(pa,hexc('#c8322f'),300),(ca,B,1000),(so,A*1.35,1000),(*collar(P,B),900),(co,hexc('#d9a62e'),800),(be,hexc('#f0c43c'),400)]
    elif who=='zacarias':
        A,B=hexc('#5b6470'),hexc('#6b4128')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.05)+fold(P),-neck(P,.03),.05)
            ap=smax(np.abs(torso(P,.12)+fold(P)*.5)-.045,-P[:,2]+.05,.03); ap=smax(ap,smax(P[:,1]+1.95,Q[:,0]-.70+.2*np.clip(P[:,1]+2.6,0,1),.05),.04)
            ti=smax(smax(np.abs(torso(P,.13))-.035,np.abs(Q[:,0]-.56+.10*(P[:,1]+2.0))-.10,.02),smax(P[:,1]+1.50,-P[:,1]-2.10,.03),.03); ti=smax(ti,-P[:,2]-.05,.03)
            pa=smax(np.abs(neck(P,.10)+.03*np.sin(np.arctan2(P[:,0],P[:,2])*9))-.07,np.abs(P[:,1]+1.50+.10*P[:,2])-.15,.06); pico=smax(np.abs(torso(P,.17))-.035,smax(Q[:,0]*1.0+(-1.55-P[:,1])*.85-.42,P[:,1]+1.55,.03),.03); pico=smax(pico,-P[:,2],.03)
            return [(t,A,3400),(ap,B,1600),(ti,B*.9,700),(smin(pa,pico,.05),hexc('#c4342b'),1500),(*uni([(ell(Q,(.52,-2.08,zt(-2.08,.12)-.13),(.07,.07,.05)),hexc('#d6a647'))]),300)]
    elif who=='saturnina':
        A,B=hexc('#b0263c'),hexc('#f0dfbb')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.05)+fold(P),-neck(P,.12),.05)
            mt=np.abs(torso(P,.15)+.025*np.sin(P[:,0]*8+P[:,1]*7))-.05; mt=smax(mt,np.where(P[:,2]>0,.02+(P[:,1]+2.85)*.50-Q[:,0],-1),.05); mt=smax(mt,smax(P[:,1]+1.72,-(P[:,1]+2.95),.05),.05); fl=.03*np.sin(np.arctan2(P[:,0],P[:,2])*34)*np.clip((-2.65-P[:,1])*5,0,1); mt=mt-fl
            col=np.minimum.reduce([sph(P,(np.sin(a)*.50,-1.60-.16*np.cos(a),-.10+np.cos(a)*.60),.062) for a in np.linspace(-1.25,1.25,11)])
            return [(t,A,3400),(mt,B,2600),(col,hexc('#f3e9d6'),900)]
    elif who=='nico':
        A,B=hexc('#e2a52c'),hexc('#f6f0e2')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.08)+fold(P)*1.3,-neck(P,.05),.05)
            ca=smax(tor(rot(P,(0,-1.62,-.10),-.30,0),(0,-1.60,-.12),.66,.20,1,(1.05,1,.95))+.02*np.sin(np.arctan2(P[:,0],P[:,2])*6),-9+0*P[:,0],.01)
            cj=tube(Q,[(.16,-1.74,.56),(.20,-2.10,zt(-2.10,.08)+.02),(.17,-2.42,zt(-2.42,.08)+.02)],.032); ta=ell(P,(0,-2.62,zt(-2.62,.08)-.02),(.34,.34,.05)); fr=np.hypot(P[:,0],(P[:,1]+2.62))
            return [(smin(t,ca,.08),A,4600),(cj,B,500),(ta,hexc('#a8322b'),500),(np.minimum(ell(P,(0,-2.62,zt(-2.62,.08)+.02),(.17,.17,.05)),smax(np.abs(np.abs((np.arctan2(P[:,0],P[:,1]+2.62)*8/6.2832)%1-.5)*fr)-.028,smax(fr-.28,np.abs(P[:,2]-zt(-2.62,.08)-.02)-.03,.01),.01)),hexc('#f6f0e2'),700)]
    elif lejos:
        A,B,cr=V(1,0,1),V(0,1,1),hexc('#efe8d8')
        def cloth(P):
            Q=M(P); t=smax(smax(torso(P,.05)+fold(P),-neck(P,.03),.05),-(P[:,1]+(3.46 if who!='vgorra' else 3.9)),.04); ci=smax(np.abs(torso(P,.11))-.05,np.abs(P[:,1]+3.37)-.11,.03)
            abre=lambda g,y0,m:smax(smax(torso(P,g)+fold(P)*.8,-neck(P,.09),.05),np.where(P[:,2]>0,.05+(P[:,1]-y0)*m-Q[:,0],-1),.04)
            tira=lambda g,x0,a:smax(smax(np.abs(torso(P,g))-.03,np.abs(Q[:,0]-x0+.10*(P[:,1]+2.0))-a,.02),-(P[:,1]+3.40),.03)
            if who=='vboina':  # chaqueta de pana abierta y camisa
                sol=smax(np.abs(torso(P,.15))-.035,np.abs(Q[:,0]-(.16+(P[:,1]+3.1)*.36))-.11,.03); sol=smax(smax(sol,np.abs(P[:,1]+2.25)-.68,.03),-P[:,2],.03)
                bo=smax(np.abs(torso(P,.14))-.03,np.maximum(np.abs(Q[:,0]-.56)-.20,np.abs(P[:,1]+3.15)-.13),.03); return [(smax(torso(P,.03),-neck(P,.03),.05),cr,1400),(smax(abre(.13,-3.1,.36),-(P[:,1]+4.12),.05),A,3600),(smin(sol,smax(bo,-P[:,2],.03),.01),A*.82,1300),(*collar(P,cr),800),(*uni(btn(P,(-2.2,-2.55,-2.9),'#8a6a45',.03)),300)]
            if who=='vgorra':  # jersey gordo de cuello vuelto
                j_=t+.014*np.sin(np.arctan2(P[:,0],P[:,2])*46); cu=smax(np.abs(neck(P,.10))-.085+.014*np.sin(np.arctan2(P[:,0],P[:,2])*30),np.abs(P[:,1]+1.50)-.19,.07); ba=smax(np.abs(torso(P,.09))-.06+.014*np.sin(np.arctan2(P[:,0],P[:,2])*46),np.abs(P[:,1]+3.72)-.15,.05); return [(j_,A,3800),(smin(cu,ba,.01),A*.86,1800)]
            if who=='vcalvo':  # camisa y tirantes
                return [(t,A,3600),(tira(.10,.52,.07),B,1300),(ci,hexc('#4a2f1f'),800),(*collar(P,A*.92),800),(*uni(btn(P,(-2.1,-2.45,-2.8,-3.1),'#efe3c8')),300)]
            if who=='vpelo':   # camisa blanca y chaleco abrochado
                ch=smax(smax(abre(.10,-2.75,.52),Q[:,0]-.84*sh*w,.05),-(P[:,1]+3.74-.16*np.clip(1-3*Q[:,0],0,1)),.04); return [(smax(smax(torso(P,.04)+fold(P),-neck(P,.03),.05),-(P[:,1]+3.5),.04),cr,2400),(ch,B,2600),(*collar(P,cr*1.02),800),(*uni(btn(P,(-2.9,-3.15,-3.4),'#d6a647',.11)),300)]
            if who=='vpan':    # blusa y toquilla cruzada
                u=torso(P,.15)+.022*np.sin(P[:,0]*9+P[:,1]*6); tq=smax(np.abs(u)-.05,-(P[:,1]+2.85-.45*Q[:,0]),.05); tq=smax(tq,P[:,1]+1.56,.05)
                return [(t,A,2600),(tq,hexc('#4a4350'),3400),(ci,A*.8,700)]
            if who=='vmono':   # blusa abotonada, cuello redondo
                cu=smax(np.abs(neck(P,.15)+.10*(P[:,1]+1.5))-.045,np.abs(P[:,1]+1.60+.10*P[:,2])-.10,.04); return [(t,A,3800),(cu,cr,900),(ci,B*.8,800),(*uni(btn(P,(-1.95,-2.3,-2.65,-3.0),'#f3e6cc')),300)]
            if who=='vmelena': # vestido con escote y pañuelo al cuello
                pa=smax(np.abs(neck(P,.11)+.03*np.sin(np.arctan2(P[:,0],P[:,2])*8))-.06,np.abs(P[:,1]+1.54+.14*P[:,2])-.13,.06); pi=smin(ell(P,(.22,-1.74,.52),(.13,.11,.11)),smax(cap(P,(.26,-1.80,.55),(.42,-2.20,.64),.05,.12),np.abs(P[:,2]-.60)-.07,.04),.06); return [(t,A,3800),(smin(pa,pi,.05),B,1300),(ci,hexc('#5a3422'),800)]
            if who in('vquinto','vquinta'):  # camiseta de la quinta, con una franja en el pecho, y pañuelo al cuello
                su=smax(torso(P,.07)+fold(P)*1.2,-neck(P,.04),.05); su=smax(su,-(P[:,1]+3.95),.04); fr=smax(np.abs(torso(P,.10)+fold(P)*1.2)-.05,np.abs(P[:,1]+2.62)-.17,.02)
                an=np.arctan2(P[:,0],P[:,2]); pa=smax(np.abs(neck(P,.13)+.03*np.sin(an*9))-.06,np.abs(P[:,1]+1.56+.12*P[:,2])-.11,.05); pi=smax(np.abs(torso(P,.13))-.035,smax(Q[:,0]+(-1.62-P[:,1])*.8-.52,P[:,1]+1.60,.03),.03); pi=smax(pi,-P[:,2],.03)
                return [(su,A,3600),(fr,cr,1100),(smin(pa,pi,.05),B,1700)]
            if who=='vnovia':  # vestido con encaje en el cuello
                en=smax(np.abs(torso(P,.08)+.012*np.sin(P[:,0]*36)*np.sin(P[:,1]*36))-.03,-(P[:,1]+2.35-.35*np.cos(P[:,0]*3)),.04); en=smax(smax(en,P[:,1]+1.60,.04),-neck(P,.05),.04); return [(t,A,3800),(en,A*.93,1700),(ci,A*.86,800)]
            if who=='vtraje':  # americana, camisa y corbata
                sol=smax(np.abs(torso(P,.15))-.035,np.abs(Q[:,0]-(.14+(P[:,1]+3.0)*.34))-.10,.03); sol=smax(smax(sol,np.abs(P[:,1]+2.25)-.66,.03),-P[:,2],.03)
                co=smin(ell(P,(0,-1.72,zt(-1.72,.03)+.05),(.10,.09,.07)),smax(smax(np.abs(torso(P,.075))-.035,np.abs(P[:,0])-.07-.05*np.clip(-1.8-P[:,1],0,1),.02),smax(P[:,1]+1.72,-P[:,2],.02),.02),.04); return [(smax(torso(P,.03),-neck(P,.03),.05),cr*1.03,1400),(smax(abre(.13,-3.0,.34),-(P[:,1]+4.15),.05),A,3600),(sol,A*.80,1200),(*collar(P,cr*1.04),800),(co,B,700)]
            return [(smax(torso(P,.03),-neck(P,.03),.05),cr,1400),(smax(abre(.11,-3.9,.16)+.012*np.sin(P[:,0]*40),-(P[:,1]+3.78),.05),A,3600),(*collar(P,cr),800),(*uni(btn(P,(-2.3,-2.7,-3.1),'#d9c9a6',.03)),300)]   # rebeca de punto
    elif who in('sota','caballero','rey'):
        A,B,G=hexc(W['ropa']),hexc(W['capa']),hexc('#f0c24a')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.05)+fold(P),-neck(P,.03),.05); acu=np.where((np.abs(Q[:,0]-.40)<.11)[:,None]*(P[:,2]>0)[:,None],B,A) if who!='rey' else np.repeat(A[None],len(P),0)
            cin=smax(np.abs(torso(P,.09))-.05,np.abs(P[:,1]+3.30)-.12,.04)
            capa=np.abs(torso(P,.20)+.04*np.sin(np.arctan2(P[:,0],P[:,2]+.1)*9)*np.clip(-2-P[:,1],0,1))-.05; capa=smax(capa,smax(P[:,2]-.10,P[:,1]+1.60,.05),.05)
            if who=='rey':
                an=np.arctan2(P[:,0],P[:,2]+.12); ar=np.abs(torso(P,.20))-.09; ar=smax(ar,smax(P[:,1]+1.50,-(P[:,1]+2.42+.10*np.cos(an*2)),.06),.06); man=(np.hypot((an*3.2)%1-.5,(P[:,1]*4.2+.5*(np.floor(an*3.2)%2))%1-.5)<.15)[:,None]; return [(t,A,3200),(ar,np.where(man,hexc('#33241f'),hexc('#f7f1e2')),3600),(cin,G,1000),(*uni([(ell(P,(0,-3.30,zt(-3.30,.12)),(.17,.15,.07)),G)]),300)]
            an=np.arctan2(P[:,0],P[:,2]+.12); go=smax(np.abs(neck(P,.26)+.075*np.sin(an*16))-.05,np.abs(P[:,1]+1.50)-.10,.05)
            return [(t,acu,3200),(capa,B,2400),(cin,G,900),(go,hexc('#f9f4e8'),2200),(*uni(btn(P,(-2.0,-2.35,-2.7,-3.0),'#f0c24a')),500)]
    else:
        A,B=hexc('#66793f'),hexc('#8a3b2a')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.05)+fold(P),-neck(P,.02),.05)
            tq=smax(np.abs(torso(P,.13)+.02*np.sin(P[:,0]*9+P[:,1]*6))-.045,-(P[:,1]+2.55+.9*Q[:,0]*-.35),.05); tq=smax(tq,np.where(P[:,2]>0,.10+(P[:,1]+2.62)*.36-Q[:,0],-1),.05); tq=smax(tq,P[:,1]+1.58,.05)
            return [(t,A,3200),(tq,hexc('#3d3a40'),2400),(*collar(P,hexc('#eef1ec'),h=.22),700),(*uni(btn(P,(-2.2,-2.5,-2.8),'#e9dfc6')),500)]
    many('cloth',cloth,(-1.8,-4.3,-1.1),(1.8,-1.2,1.15))
    # ---- piernas, dobladas bajo la mesa: pantalón o falda larga
    tela=PIERNA.get(quien,'#ffffff'); piernas=W['piernas'](SimpleNamespace(**locals())) if 'piernas' in W else None
    def legs(P):
        if 'piernas' in W: return piernas(P)
        Q=M(P)
        if fem: d=smin(cap(P,(0,-3.72,.05),(0,-3.78,1.05),.62,.60),cap(P,(0,-3.85,1.10),(0,-5.55,1.22),.58,.74),.3)+.03*np.sin(np.arctan2(P[:,0],P[:,2]-1.1)*9)*np.clip(-3.9-P[:,1],0,1)
        else: d=smin(cap(Q,(.36,-3.75,.0),(.44,-3.78,1.15),.40,.34),cap(Q,(.44,-3.80,1.18),(.44,-5.75,1.20),.33,.24),.12)
        if who=='rey':
            tunica=smax(cap(P,(0,-3.55,-.05),(0,-6.4,.0),.88,1.22)+.05*np.sin(np.arctan2(P[:,0],P[:,2])*13)*np.clip(-3.9-P[:,1],0,1),-(P[:,1]+6.3),.05); banda=np.abs(P[:,1]+6.05)<.20
            manto=smax(np.abs(cap(P,(0,-3.4,-.15),(0,-6.4,-.2),1.14,1.50))-.06,smax(P[:,2]-.25,-(P[:,1]+6.3),.05),.05)
            c=np.where(banda[:,None],hexc('#f0c24a'),hexc(W['ropa'])); d1,c1=paint([(tunica,c),(manto,hexc(W['capa'])),(ell(Q,(.42,-6.35,1.05),(.26,.16,.40)),hexc('#5a2a20'))]); return d1,c1
        if who=='sota':
            pan=smin(ell(Q,(.42,-4.00,.0),(.56,.55,.60))+.035*np.sin(np.arctan2(P[:,0]-.42*np.sign(P[:,0]),P[:,2])*10),ell(P,(0,-3.70,0),(.75,.45,.60)),.1); cal=cap(Q,(.42,-4.2,.0),(.46,-6.0,.02),.30,.20)
            return paint([(pan,hexc(W['ropa'])),(cal,hexc(W['capa'])),(smin(ell(Q,(.48,-6.12,.20),(.24,.20,.46)),cap(Q,(.46,-5.65,.02),(.46,-6.05,.04),.25,.24),.06),hexc('#4a2c1e'))])
        if who=='caballero':       # a horcajadas
            mu=smin(ell(P,(0,-3.70,0),(.80,.50,.62)),cap(Q,(.55,-3.85,.0),(1.22,-4.45,.42),.40,.33),.1); pi=cap(Q,(1.22,-4.50,.42),(1.30,-5.75,.10),.31,.21)
            return paint([(mu,hexc(W['ropa'])),(pi,hexc('#5a3422')),(ell(Q,(1.32,-5.85,.30),(.23,.19,.46)),hexc('#3a2218'))])
        d=smax(d,-(P[:,1]+5.8),.04)
        return paint([(d,hexc(tela)),(ell(Q,(.40,-5.98,1.42),(.23,.20,.46)),hexc('#33241c'))])
    parts['legs']=(legs,(-1.9,-6.65,-1.95),(1.9,-3.1,2.1),.045,1700 if '-' not in quien else 3600)
    # ---- tocados
    if 'tocado' in W: hat,hb=W['tocado'](SimpleNamespace(**locals()))
    elif who=='candela':
        st,bd=hexc('#e2bd69'),hexc('#a8371f')
        def hat(P):
            q=rot(P,(0,.75,0),.10,0); r=np.hypot(q[:,0],q[:,2]*1.02); wav=.05*np.sin(np.arctan2(q[:,0],q[:,2])*3+1)
            br=np.abs(q[:,1]-(.70-.10*(r-1)**2+.13*np.clip(np.abs(q[:,0])-1,0,1)+wav*np.clip(r-1,0,1)))-.030; br=smax(br*.9,r-1.72,.05); br=smax(br,.80-r,.03)
            cr=ell(q,(0,.88,-.02),(.95*w,.74,.95)); cr=smax(cr,-ell(q,(0,1.72,.0),(.30,.26,.75)),.16); cr=smax(cr,.70-q[:,1],.03)
            cr=smax(cr,-ell(q,(0,.60,-.02),(.90*w,.80,.90)),.02)
            band=smax(np.abs(ell(q,(0,.88,-.02),(.97*w,.76,.97)))-.03,np.abs(q[:,1]-.84)-.095,.03)
            s=1+.10*np.sin(r*60)*(r>1)+.08*np.sin(q[:,1]*62)*(r<=1)
            d=np.minimum(br,cr); return [(d,st[None]*np.clip(s,0,1.2)[:,None],4800),(band,bd,900)]
        hb=((-1.85,.2,-1.85),(1.85,1.75,1.85))
    elif who=='eusebio':
        bc=hexc('#23272f')
        def hat(P):
            q=rot(rot(P,(0,.75,0),-.10,0),(0,.75,0),.12,2)
            d=ell(q,(.06,.94,.0),(1.20*w,.34,1.16)); d=smin(d,ell(q,(-.35,.88,.18),(.80,.24,.75)),.2)+.012*np.sin(q[:,0]*5+q[:,2]*4)
            d=smax(d,-ell(q,(0,.42,-.02),(sx[0]*w+.02,.62,sx[2]+.02)),.05); bd=tor(q,(0,.70,-.02),.90,.055,1,(w*sx[0]/.9,1,sx[2]/.9))
            d=smin(d,bd,.05); d=smin(d,cap(q,(.06,1.2,0),(.10,1.38,-.03),.035),.05); return [(d,bc,2600)]
        hb=((-1.5,.3,-1.4),(1.5,1.6,1.4))
    elif who=='ovidio':
        bl=hexc('#f7f4ea')
        def hat(P):
            q=rot(rot(P,(0,.75,0),-.08,0),(0,.75,0),-.08,2); a=np.arctan2(q[:,0],q[:,2]); band=smax(np.abs(np.hypot(q[:,0]/(sx[0]*w+.10),q[:,2]/(sx[2]+.10))-1)*.9-.045,np.abs(q[:,1]-.74)-.17,.05)
            puff=smin(ell(q,(0,1.14,0),(1.10*w,.36,1.04)),ell(q,(.30,1.30,.05),(.66,.26,.62)),.2)+.030*np.sin(a*11)*np.clip(1.5-q[:,1],0,1); puff=smax(puff,.86-q[:,1],.05)
            return [(puff,bl,2600),(band,bl*.97,1100)]
        hb=((-1.6,.35,-1.5),(1.6,1.9,1.5))
    elif who=='vboina':
        def hat(P):
            q=rot(rot(P,(0,.75,0),.12,0),(0,.75,0),-.20,2); d=ell(q,(-.10,.92,.04),(1.16*w,.30,1.12)); d=smax(d,-ell(q,(0,.42,-.02),(sx[0]*w+.02,.62,sx[2]+.02)),.05)+.014*np.sin(q[:,0]*6+q[:,2]*5); d=smin(d,tor(q,(0,.68,-.02),.90,.055,1,(w*sx[0]/.9,1,sx[2]/.9)),.05)
            return [(smin(d,cap(q,(-.06,1.16,0),(-.10,1.33,-.03),.035),.05),hexc('#2b2a33'),2600)]
        hb=((-1.5,.2,-1.4),(1.5,1.6,1.4))
    elif who=='vgorra':
        def hat(P):          # gorra de visera
            q=rot(P,(0,.75,0),.10,0); d=ell(q,(0,.84,.10),(1.08*w,.40,1.20)); d=smax(d,-ell(q,(0,.40,-.02),(sx[0]*w+.02,.62,sx[2]+.02)),.05)+.012*np.sin(np.arctan2(q[:,0],q[:,2])*8); d=smin(d,tor(q,(0,.66,-.02),.90,.06,1,(w*sx[0]/.9,1,sx[2]/.9)),.05)
            r_=np.hypot(q[:,0]/w,q[:,2]-.10); vi=smax(smax(np.abs(q[:,1]-.66+.16*(r_-.9)+.10*q[:,0]**2)-.035,r_-1.34,.04),smax(.84-r_,.30-q[:,2],.05),.04); return [(smin(d,ell(q,(0,1.22,.08),(.08,.04,.08)),.03),V(0,1,1),2600),(vi,V(0,.8,.8),900)]
        hb=((-1.5,.2,-1.4),(1.5,1.6,1.7))
    elif who=='vnovia':
        def hat(P):          # velo hasta la espalda y flores
            y=P[:,1]; ve=np.abs(np.hypot(P[:,0]/(1.02*w+.16*np.clip(.6-y,0,3)),(P[:,2]+.12)/(1.24+.14*np.clip(.6-y,0,3)))-1+.045*np.sin(np.arctan2(P[:,0],P[:,2])*13)*np.clip(.7-y,0,1))*.9-.035; al=np.abs(sc(P,.24))-.04; ve=np.where(y>.20,al,smin(ve,al,.15)); ve=smax(ve,P[:,2]+.10+.25*np.clip(y-.2,0,1),.05); ve=smax(ve,-(y+3.1),.05)
            fl=np.minimum.reduce([sph(P,(np.sin(a)*1.0*w,1.02-.10*abs(np.sin(a)),.20+np.cos(a)*.42),.13) for a in np.linspace(-1.3,1.3,7)]); return [(ve,V(.97,.965,.95),3400),(fl,hexc('#f6dfe0'),900)]
        hb=((-1.9,-3.3,-1.9),(1.9,1.5,1.0))
    elif who in('fermin','remedios','vcalvo','vpelo','vmono','vrizos','vquinto','vquinta','vtraje'): hat=None
    elif who=='vmelena':
        def hat(P): Q=M(P); return [(ell(Q,(sx[0]*w+.16,-.44,.06),(.05,.09,.05)),hexc('#f0c040'),500)]
        hb=((-1.4,-.8,-.4),(1.4,.1,.5))
    elif who in('bernabe','evaristo','caballero'):
        fc,cc={'bernabe':(hexc('#4a3a2c'),hexc('#c9a24a')),'evaristo':(hexc('#efe4cb'),hexc('#3b2c44')),'caballero':(hexc(W.get('capa','#000000')),hexc('#f0c24a'))}[who]; ala,alto=dict(bernabe=(1.52,.70),evaristo=(1.46,.74),caballero=(1.62,.56))[who]
        def hat(P):
            q=rot(rot(P,(0,.75,0),-.02 if who!='evaristo' else .06,0),(0,.75,0),.14 if who!='bernabe' else -.05,2); r_=np.hypot(q[:,0]/w,q[:,2]); a=np.arctan2(q[:,0],q[:,2])
            dob=.30*np.clip(np.abs(np.sin(a))-.3,0,1)*np.clip(r_-1.05,0,1) if who!='bernabe' else .10*np.sin(a*2+.6)*np.clip(r_-1,0,1)-.10*np.clip(r_-1.1,0,1)
            br=smax(smax((np.abs(q[:,1]-.70-dob)-.040)*.9,r_-ala,.05),.80-r_,.03)
            cr=ell(q,(0,.80,-.02),(1.0*w,.72+alto*.35,.99)); cr=smax(cr,-ell(q,(0,.80+.72+alto*.45,.06),(.20,.34,.85)),.14); cr=smax(cr,.70-q[:,1],.03); cr=smax(cr,-ell(q,(0,.55,-.02),(.92*w,.85,.90)),.02)
            band=smax(np.abs(ell(q,(0,.80,-.02),(1.02*w,.74+alto*.35,1.01)))-.035,np.abs(q[:,1]-.86)-.10,.03); L=[(np.minimum(br,cr),fc,4200),(band,cc,900)]
            if who!='evaristo':
                pl=[(1.0*w,.85,.25),(1.20*w,1.30,.02),(1.16*w,1.72,-.42)]; d=tube(q,pl,.115,.08,True); L.append((d+.02*np.sin(q[:,1]*46+q[:,2]*20),hexc('#f4ead2' if who=='caballero' else '#8c3b2a'),700))
            return L
        hb=((-2.0,.1,-2.0),(2.0,2.2,2.0))
    elif who=='zacarias':
        def hat(P):          # gafas de fragua, subidas a la frente
            Q=M(P); d=tor(rot(Q,(.30,.66,.80),-.55,0),(.30,.66,.83),.20,.055,2); li=ell(rot(Q,(.30,.66,.80),-.55,0),(.30,.66,.83),(.18,.18,.05)); co=smax(np.abs(sc(P,.05))-.03,np.abs(P[:,1]-.62+.10*P[:,2]*-1+.08)-.055,.03)
            return [(np.minimum(d,cap(P,(-.10,.68,.90),(.10,.68,.90),.04)),hexc('#8a6a3a'),1000),(li,hexc('#4f7f86'),400),(co,hexc('#3a2a22'),1200)]
        hb=((-1.3,.1,-1.3),(1.3,1.3,1.4))
    elif who=='casilda':
        st,ve=hexc('#e2bd69'),hexc('#f6f2e6')
        def hat(P):
            q=rot(P,(0,.75,0),-.10,0); r_=np.hypot(q[:,0],q[:,2]*1.02); a=np.arctan2(q[:,0],q[:,2])
            br=smax(smax((np.abs(q[:,1]-(.74-.06*(r_-1)**2))-.030)*.9,r_-1.55,.05),.80-r_,.03); cr=smax(ell(q,(0,.88,-.02),(.95*w,.66,.95)),.70-q[:,1],.03); cr=smax(cr,-ell(q,(0,.60,-.02),(.90*w,.72,.90)),.02); s_=1+.10*np.sin(r_*60)*(r_>1)+.08*np.sin(q[:,1]*62)*(r_<=1)
            vl=tor(q,(0,.93,-.04),1.10,.17,1,(w,1.15,1))+.045*np.sin(a*15)+.02*np.sin(a*31+q[:,1]*9); vl=smin(vl,ell(q,(0,.55,-1.18),(.80,.62,.22))+.04*np.sin(q[:,0]*13),.25)    # velo recogido
            return [(np.minimum(br,cr),st[None]*np.clip(s_,0,1.2)[:,None],4200),(vl,ve,2600)]
        hb=((-1.85,-.3,-1.85),(1.85,1.75,1.85))
    elif who=='saturnina':
        def hat(P):          # clavel y aros de oro
            Q=M(P); cl=[]; c0=V(-.62,1.16,.42); q=P-c0; a=np.arctan2(q[:,1],q[:,0]); d=np.linalg.norm(q/V(1,1,.75),axis=1)-.27-.045*np.sin(a*9+np.linalg.norm(q[:,:2],axis=1)*22)
            ho=ell(P,(-.95,.98,.30),(.20,.09,.06)); aro=tor(Q,(sx[0]*w+.14,-.56,.02),.19,.036,0)
            return [(d,hexc('#e0322f')*V(1,1,1),1400),(ho,hexc('#3f7a34'),300),(aro,hexc('#f0c040'),1000)]
        hb=((-1.5,-1.0,-.6),(1.5,1.6,.9))
    elif who=='nico':
        def hat(P):          # cascos de música
            Q=M(P); d=smax(np.abs(np.hypot(P[:,0]/(1.0*w),(P[:,1]-.30)/1.0)-1.30)-.055,np.abs(P[:,2]+.06)-.11,.04); d=smax(d,-(P[:,1]-.12),.03)
            au=ell(Q,(1.16*w,-.06,.0),(.20,.36,.34)); ta=ell(Q,(1.34*w,-.06,.0),(.08,.24,.23)); return [(d,hexc('#2f3440'),1100),(au,hexc('#d8502e'),1200),(ta,hexc('#f3e4c2'),600)]
        hb=((-1.7,-.6,-.6),(1.7,1.8,.6))
    elif who=='sota':
        fc,G=hexc(W['capa']),hexc('#f0c24a')
        def hat(P):
            q=rot(rot(P,(0,.75,0),-.10,0),(0,.75,0),-.16,2); d=ell(q,(-.08,.96,.0),(1.22*w,.36,1.14)); d=smax(d,-ell(q,(0,.42,-.02),(sx[0]*w+.02,.62,sx[2]+.02)),.05)+.02*np.sin(np.arctan2(q[:,0],q[:,2])*9)
            bd=tor(q,(0,.70,-.02),.90,.075,1,(w*sx[0]/.9,1,sx[2]/.9)); pl=tube(q,[(.86*w,.86,.42),(1.25*w,1.32,.20),(1.10*w,1.78,-.10)],.13,.08,True)+.02*np.sin(q[:,1]*46); return [(d,fc,2600),(bd,G,900),(pl,hexc('#f7f0de'),900)]
        hb=((-1.7,.3,-1.4),(1.8,2.1,1.4))
    elif who=='rey':
        G=hexc('#f0bd36')
        def hat(P):
            a=np.arctan2(P[:,0],P[:,2]); r_=np.hypot(P[:,0]/w,P[:,2]*1.02); top=1.12+.42*np.abs(((a/6.2832*8)%1)-.5)*2; d=smax(np.abs(r_-(.99+.16*(P[:,1]-.6)))-.055,smax(P[:,1]-top,.52-P[:,1],.02),.04)
            an=(np.floor(a/6.2832*8)+0)/8*6.2832; bo=np.stack([P[:,0]-np.sin(an)*1.16*w,P[:,1]-1.58,P[:,2]-np.cos(an)*1.14],1); an2=(np.floor(a/6.2832*8)+1)/8*6.2832; bo2=np.stack([P[:,0]-np.sin(an2)*1.16*w,P[:,1]-1.58,P[:,2]-np.cos(an2)*1.14],1); bl=np.minimum(np.linalg.norm(bo,axis=1),np.linalg.norm(bo2,axis=1))-.10
            ar=smax(np.abs(r_-1.04)-.09,np.abs(P[:,1]-.62)-.075,.03); am=(np.floor(a/6.2832*8)+.5)/8*6.2832; ge=np.linalg.norm(np.stack([P[:,0]-np.sin(am)*1.07*w,P[:,1]-.86,P[:,2]-np.cos(am)*1.05],1)/V(1,1.25,1),axis=1)-.10
            return [(np.minimum(d,ar),G,4200),(bl,G*1.05,1200),(ge,hexc('#d0302f'),1100)]
        hb=((-1.5,.3,-1.5),(1.5,1.9,1.5))
    else:
        rc=hexc('#b5301f') if not lejos else V(0,1,1)
        def hat(P):
            Q=M(P); d=np.abs(sc(P,.15)+.012*np.sin(np.arctan2(P[:,0],P[:,1]-.3)*9)*np.clip(1-P[:,2],0,1))-.045
            face=ell(P,(0,-.10,1.0),(.80*w,.86,1.45)); d=smax(d,-face,.05); d=smax(d,-(P[:,1]+.75+.2*P[:,2]),.05)
            hem=np.abs(face-.05)-.045; hem=smax(hem,np.abs(sc(P,.15))-.055,.02)
            kn=ell(P,(0,-1.10,.66),(.15,.12,.12)); tl=cap(Q,(.05,-1.13,.68),(.30,-1.44,.70),.055,.12); tl=smax(tl,np.abs(P[:,2]-.70)-.06,.04)
            st=tube(Q,[(.84*w,-.35,.10),(.66*w,-.78,.36),(.30,-1.04,.60),(0,-1.10,.66)],.10,.05); st=st+.010*np.sin(P[:,1]*30)
            bun=np.abs(ell(P,(0,.12,-.98),(.46,.44,.36)))-.04
            return [(smin(smin(smin(d,bun,.12),st,.08),smin(kn,tl,.05),.05),rc,6500),(hem-.012,hexc('#f0d9a0'),1000)]
        hb=((-1.35,-1.75,-1.6),(1.35,1.6,1.3))
    if hat: many('hat',hat,*hb)
    # ---- manos: puño y dedo levantado (dorso hacia fuera, origen en la muñeca)
    def hand(P,kind):
        X=[-.195,-.065,.065,.19]; H=[.36,.40,.375,.30]
        d=box(P,(0,.17,0),(.265,.225,.125),.11); d=smin(d,cap(P,(0,-.4,-.02),(0,.05,-.01),.155,.18),.10)
        for i,x in enumerate(X):
            up=(kind=='indice' and i==0) or (kind=='menique' and i==3)
            if up: L=.95 if i==0 else .80; f=cap(P,(x,.30,.0),(x+(.0 if i==0 else .07),L,.01),.082 if i==0 else .072,.066 if i==0 else .056)
            else: f=smin(cap(P,(x,H[i],.02),(x,H[i]-.02,.17),.078),cap(P,(x,H[i]-.03,.19),(x,H[i]-.20,.17),.070),.04)
            d=smin(d,f,.028)
        if kind=='suelta':  # caída, con los dedos algo cerrados
            d=smin(box(P,(0,.17,0),(.255,.225,.11),.10),cap(P,(0,-.4,-.02),(0,.05,-.01),.155,.18),.10)
            for i,(x,l) in enumerate(zip(X,(.36,.42,.40,.32))): g=.10+.05*i; d=smin(d,smin(cap(P,(x,.32,0),(x*.96,.32+l*.6,g*.7),.080,.076),cap(P,(x*.96,.32+l*.6,g*.7),(x*.90,.32+l*.95,g+.20),.076,.064),.03),.03)
            return smin(d,smin(cap(P,(-.22,.08,.05),(-.33,.30,.15),.09,.08),cap(P,(-.33,.30,.15),(-.25,.52,.25),.078,.064),.04),.05)
        if kind=='plana':   # relajada, con los dedos juntos y algo doblados
            d=smin(box(P,(0,.17,0),(.255,.225,.11),.10),cap(P,(0,-.4,-.02),(0,.05,-.01),.155,.18),.10)
            for x,l in zip(X,(.40,.47,.44,.34)): d=smin(d,smin(cap(P,(x,.32,0),(x*.94,.32+l*.55,.02),.078,.074),cap(P,(x*.94,.32+l*.55,.02),(x*.86,.32+l,.12),.074,.062),.03),.03)
            return smin(d,smin(cap(P,(-.22,.08,.04),(-.36,.30,.09),.09,.08),cap(P,(-.36,.30,.09),(-.30,.52,.15),.078,.064),.04),.05)
        th=smin(cap(P,(-.23,.12,.05),(-.33,.36,.06),.095,.085),cap(P,(-.33,.36,.06),(-.33,.68,.03),.082,.07),.04) if kind=='pulgar' else smin(cap(P,(-.24,.05,.08),(-.20,.20,.22),.09,.08),cap(P,(-.20,.20,.22),(.05,.23,.27),.078,.066),.04)
        return smin(d,th,.05)
    slv=MANGA.get(quien,'#ffffff')
    def nails(P,kind):
        if kind=='indice': return ell(P,(-.195,.95,-.055),(.045,.06,.02))
        if kind=='menique': return ell(P,(.26,.80,-.045),(.038,.05,.02))
        return ell(P,(-.33,.68,-.03),(.05,.06,.045))
    for kd in ('pulgar','indice','menique','puno','plana'):
        def hf(P,kd=kd):
            d=hand(P,kd); t=np.clip((P[:,1]-.25)/.5,0,1)*.28; return d,sk+(blush-sk)*t[:,None]
        parts['h_'+kd]=(hf,(-.6,-.45,-.4),(.6,1.15,.5),.022,2000 if kd in('puno','plana') else 2400)
    # ---- brazos: cada tramo sale de su articulación; el antebrazo acaba en el puño de la manga
    sv=hexc(slv); arruga=lambda P,f:.014*np.sin(P[:,1]*f+np.sin(P[:,0]*9)*1.2)
    parts['arm_u']=(lambda P:(cap(P,(0,0,0),(0,-.95,0),.30,.245)+arruga(P,15),np.repeat(sv[None],len(P),0)),(-.45,-1.35,-.45),(.45,.45,.45),.030,900)
    def fore(P):
        m=smax(cap(P,(0,0,0),(0,.95,0),.245,.20)+arruga(P,17),P[:,1]-.86,.03); pu=smax(np.abs(np.hypot(P[:,0],P[:,2])-.20)-.035,np.abs(P[:,1]-.80)-.085,.03)
        m=smax(m,-cap(P,(0,.74,0),(0,1.2,0),.17),.02); return paint([(m,sv),(pu,hexc(W['puno']) if 'puno' in W else sv*.88)])
    parts['arm_f']=(fore,(-.4,-.4,-.4),(.4,1.0,.4),.026,1100)
    if lejos:           # el vecino no hace señas ni come: su cuerpo lo pone vecinos.py
        for k in list(parts):
            if k.startswith(('h_','arm_','legs')) or k in('mGrin','mKiss','mTongue'): del parts[k]
        parts['mano']=(lambda P:(hand(P,'suelta'),sk+(blush-sk)*(np.clip((P[:,1]-.25)/.5,0,1)*.28)[:,None]),(-.6,-.45,-.4),(.6,1.15,.6),.030,1750)
    # ---- escena para la oclusión
    solids=[skin_d]+[ (lambda P,f=parts[k][0]:f(P)[0]) for k in parts if k[:3] in ('hai','hat','clo','bea') and parts[k][4]>1000 ]+([lambda P:parts['must'][0](P)[0]] if 'must' in parts else [])
    eyes=lambda P:sph(M(P),(ex,ey,ez),er)
    def scene(P): return np.minimum.reduce([s(P) for s in solids]+[eyes(P)])
    parts['skin']=(skin,(-1.35,-1.75,-1.1),(1.35,1.3,1.6),.026,9000)
    out={}
    for nm,(f,lo,hi,stp,tr) in parts.items():
        if 'solo' in W and not nm.startswith(W['solo']): continue   # atuendos: solo lo que se pone
        small=nm[0]=='m' and nm!='must' or nm.startswith('brow'); hn=nm.startswith(('h_','arm_','mano'))
        sc_=(lambda P,f=f:f(P)[0]) if hn else (None if small else scene)
        if '-' in quien and not small: stp,tr=max(.012,stp*.62),(110000 if 'piernas' in W else 40000) if tr>1000 else tr*3
        m=mesh(f,lo,hi,stp,int(tr*(S['tri'] if not small else .4 if lejos else 1)),sc_,agg=9 if lejos else 3)
        if m is None: print('vacío',who,nm); continue
        v,N,C,t=m; out[nm]=dict(v=v,N=N,C=C,t=t)
    if lejos: return dict(ojo=(ex,ey,ez,er),hombro=1.04*S['sh']*w,cadera=.86*S['sh']*w,piel=sk,pelo=hair),out
    return quien,dict(eye=[ex,ey,ez,er],iris=IRIS[quien],tocado=TOCADO.get(quien),mouth=[0,my,mz],skin=W['skin'],hombro=[1.04*S['sh']*w,-2.10,-.09]),out
if __name__=='__main__':
    with Pool(4) as p:
        for who,meta,piezas in p.imap_unordered(build,sys.argv[1:] or [k for k in WHO if not WHO[k].get('lejos')]): print(who,guarda(f'jugador-{who}',meta,piezas,'baraja' if '-' in who else None),{k:len(x['v']) for k,x in piezas.items()},flush=True)
