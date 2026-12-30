"""Jugadores de la mesa: cada uno sale de formas matemáticas y se guarda como mallas con color y sombra cocida."""
import sys,numpy as np
from multiprocessing import Pool
from sdf import *
from empaqueta import guarda
S=dict(k=.9,skull=(.87,.99,.88),jaw=(.60,.60,.61),jawy=-.48,eye=.235,ex=.33,ey=.07,nose=1.08,cheek=.30,sh=1.08,tri=.85,ear=1.)
WHO={
 'candela':dict(skin='#c08055',hair='#2e1c14',age=0,fem=1,wide=.96),
 'eusebio':dict(skin='#cf9068',hair='#a7a39a',age=1,fem=0,wide=1.06),
 'vitoria':dict(skin='#dda27b',hair='#e2ddd3',age=1,fem=1,wide=1.0),
 'ovidio':dict(skin='#e3ae88',hair='#3a2a20',age=0,fem=0,wide=1.12),
 'fermin':dict(skin='#c58a66',hair='#6b5442',age=0,fem=0,wide=1.0),
 'remedios':dict(skin='#e2ab87',hair='#8a4526',age=0,fem=1,wide=1.05),
}
def build(who):
    W=WHO[who]; K=S['k']; sk=hexc(W['skin']); hair=hexc(W['hair']); w=W['wide']; age,fem=W['age'],W['fem']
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
            t=np.exp(-((Q-V(*ctr))**2).sum(1)/r**2)*a; c=c+(blush-c)*t[:,None]
        if fem:
            mm=np.exp(-((P[:,0]/(.24))**4+((P[:,1]-my+.02)/(.10 if not age else .07))**4))*(P[:,2]>.5)*(.75 if not age else .4); c=c+(hexc('#a8443a')-c)*mm[:,None]
        if not fem:
            t=np.clip(1-np.abs(ell(P,(0,jy-.12,.25),(.62,.42,.62)))/.25,0,1)*(.26 if age else .34); c=c+(sk*V(.62,.62,.66)-c)*t[:,None]
        t=np.exp(-((Q-V(ex,ey,ez+er))**2).sum(1)/(er*1.25)**2)*.22; c=c*(1-t[:,None]*V(.7,1,1))
        return d,c
    parts={}
    def many(name,f,lo,hi):
        L=f(np.zeros((1,3),np.float32))
        for i,(_,c,tr) in enumerate(L):
            small=tr<=1000
            def g(P,i=i):
                d,c=f(P)[i][:2]; return d,(np.repeat(c[None],len(P),0) if np.ndim(c)==1 else c)
            if small:   # ajusta la caja a la pieza pequeña para afinar la malla
                X=np.stack(np.meshgrid(*[np.linspace(lo[k],hi[k],70,dtype=np.float32) for k in range(3)],indexing='ij'),-1).reshape(-1,3); X=X[g(X)[0]<.05]; l,h=X.min(0)-.07,X.max(0)+.07; parts[f'{name}{i}']=(g,l,h,max(.009,float((h-l).max())/75),tr)
            else: parts[f'{name}{i}']=(g,lo,hi,.032,tr)
    # ---- pelo
    def cutface(P,y0=.52,z0=.36): # deja la cara libre
        return smax(P[:,2]*-1+z0-.0, P[:,1]-y0-.0,.12)
    def locks(P,f=16,a=.022): return a*np.sin(np.arctan2(P[:,0],P[:,2]+.15)*f+np.sin(P[:,1]*3)*1.2)
    sc=lambda P,g:ell(P,(0,.20,-.03),(sx[0]*w+g,sx[1]+g,sx[2]+g))
    if who=='candela':
        def hairf(P):
            Q=M(P); cap_=sc(P,.09)+locks(P)
            line=P[:,1]-(.50+.34*np.exp(-(P[:,0]/.40)**2)-.25*np.abs(P[:,0]))   # raya y nacimiento
            cap_=smax(cap_,np.minimum(1,-(np.maximum(line,.10-P[:,2]))),.08)
            side=tube(Q,[(.80*w,.45,.22),(.98*w,-.05,.16),(.99*w,-.60,.08),(.93*w,-1.02,.14),(.80*w,-1.42,.26)],.25)*1.0+.30*np.clip((-.85-P[:,1])/.75,0,1)**1.6+locks(P,20,.034)
            back=ell(P,(0,-.45,-.40),(.95*w,1.15,.48))+locks(P,18,.03)
            d=smin(smin(cap_,side,.18),back,.25)
            c=hair[None]*(1+.35*np.sin(np.arctan2(P[:,0],P[:,2])*26+P[:,1]*4)[:,None]*.6); return d,np.clip(c,0,1)
    elif who in('eusebio','ovidio'):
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
    else:
        def hairf(P):
            Q=M(P); d=sc(P,.075)+locks(P,26,.016)
            d=smax(d,.24-P[:,2]+.0*P[:,1],.06); arch=ell(P,(0,-.02,.9),(.70*w,.68,1.2)); d=smax(d,-arch,.08); d=smax(d,-(P[:,1]+.05),.1)
            return d,np.clip(hair[None]*(1+.10*np.sin(P[:,0]*42)[:,None]),0,1)
    parts['hair']=(hairf,(-1.5,-2,-1.2),(1.5,1.95,1.35),.028,5200)
    # ---- cejas
    bt=(.044 if not age else .05) if fem else .078; by=ey+er*1.28
    for sg,nm in ((1,'browR'),(-1,'browL')):
        iy=.035 if fem else -.01; pts=[(sg*(ex-.19),by+iy,zf(ex-.19,by+iy)+.035),(sg*(ex-.02),by+.075,zf(ex-.02,by+.075)+.035),(sg*(ex+.22),by-.05,zf(ex+.22,by-.05)+.03)]
        brc=hair*(.70 if age and not fem else .62 if age else .8)
        parts[nm]=((lambda P,p=pts:(tube(P,p,bt,.05,True)*1.0+.012*np.sin(P[:,0]*60+P[:,1]*20)*(1 if not fem else .15),np.repeat(brc[None],len(P),0))),(-.9,by-.25,.2),(.9,by+.35,1.5),.016,500)
    if who in('eusebio','fermin'):
        gb=.115 if who=='eusebio' else .092
        def must(P):
            Q=M(P); pts=[(.02,my+.155,nz+.10),(.18,my+.135,zf(.18,my+.13)+.09),(.36,my+.02,zf(.36,my+.02)+.06),(.47,my-.09,zf(.47,my-.09)+.03)]
            return tube(Q,pts,gb,.06,True)+.012*np.sin(Q[:,0]*50+Q[:,1]*46),np.clip(hair[None]*(1+.16*np.sin(Q[:,0]*50+Q[:,1]*46)[:,None]),0,1)
        parts['must']=(must,(-.8,-1.2,.3),(.8,0,1.6),.018,1300)
    if who=='fermin':
        def barba(P):
            Q=M(P); d=base(P)-.075-.05*np.clip(-P[:,1]-.45,0,.6)+.018*np.sin(P[:,0]*24+P[:,1]*7)+.014*np.sin(P[:,1]*26+P[:,0]*9)
            top=P[:,1]-(my+.10+.85*np.clip(Q[:,0]-.34,0,1)**1.2); d=smax(d,top,.07); d=smax(d,-ell(P,(0,my-.02,mz),(.27,.155,.6)),.05); d=smax(d,-P[:,2]-.02,.08)
            return smin(d,ell(P,(0,jy-.50,.44),(.40,.26,.30))+.016*np.sin(P[:,0]*24+P[:,1]*7),.18),np.clip(hair[None]*(.95+.18*np.sin(Q[:,0]*30+Q[:,1]*20)[:,None]),0,1)
        def barbaL(P):
            d,c=barba(P); return smax(d,-ell(P,(0,my-.02,mz),(.25,.14,.6)),.04),c
        parts['beard']=(barbaL,(-1.2,-1.5,-.2),(1.2,.35,1.5),.024,2600)
    if who=='remedios':
        def gafas(P):
            Q=M(P); gz=ez+er*1.12; d=tor(Q,(ex,ey-.02,gz),.315,.028,2); d=np.minimum(d,tube(P,[(-.06,ey+.04,gz+.03),(0,ey+.07,gz+.05),(.06,ey+.04,gz+.03)],.026)); d=np.minimum(d,cap(Q,(ex+.31,ey+.03,gz-.01),(sx[0]*w+.09,ey+.02,.0),.024)); return d,np.repeat(hexc('#3a2b28')[None],len(P),0)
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
        return smin(d,cap(Q,(1.06*sh*w,ty-.05,-.10),(1.22*sh*w,ty-1.0,.12),.31+g,.27+g),.12)
    neck=lambda P,g:cap(P,(0,-1.0,-.10),(0,-1.9,-.2),(.40 if fem else .47)+g)
    fold=lambda P:.018*np.sin(P[:,0]*7+P[:,1]*3.2+np.sin(P[:,1]*5)*1.3)*np.clip((ty+.2-P[:,1])*2,0,1)
    btn=lambda P,ys,c,g=.05:[(ell(P,(0,y,zt(y,g)+.012),(.05,.05,.03)),hexc(c)) for y in ys]
    uni=lambda L:(np.minimum.reduce([a for a,_ in L]),L[0][1])
    def zt(y,g=.05): return zf(0,y,lambda P:torso(P,g))
    def collar(P,c,w0=.56,h=.34):   # cuello de camisa: dos hojas
        Q=M(P); pl=rot(Q,(0,-1.62,0),-.42,0); d=np.abs(np.hypot(pl[:,0],(pl[:,2]+.10)*1.02)-(.50 if not fem else .45)-.16*(-1.42-pl[:,1]))-.035
        d=smax(d,np.abs(pl[:,1]+1.62)-h*.5,.04); d=smax(d,-(Q[:,0]-.045-(-1.52-P[:,1])*.42*(P[:,2]>0)),.03); return d,c
    if who=='candela':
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
    else:
        A,B=hexc('#66793f'),hexc('#8a3b2a')
        def cloth(P):
            Q=M(P); t=smax(torso(P,.05)+fold(P),-neck(P,.02),.05)
            tq=smax(np.abs(torso(P,.13)+.02*np.sin(P[:,0]*9+P[:,1]*6))-.045,-(P[:,1]+2.55+.9*Q[:,0]*-.35),.05); tq=smax(tq,np.where(P[:,2]>0,.10+(P[:,1]+2.62)*.36-Q[:,0],-1),.05); tq=smax(tq,P[:,1]+1.58,.05)
            return [(t,A,3200),(tq,hexc('#3d3a40'),2400),(*collar(P,hexc('#eef1ec'),h=.22),700),(*uni(btn(P,(-2.2,-2.5,-2.8),'#e9dfc6')),500)]
    many('cloth',cloth,(-2.0,-3.15,-1.1),(2.0,-1.2,1.15))
    # ---- tocados
    if who=='candela':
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
    elif who in('fermin','remedios'): hat=None
    else:
        rc=hexc('#b5301f')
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
        th=smin(cap(P,(-.23,.12,.05),(-.33,.36,.06),.095,.085),cap(P,(-.33,.36,.06),(-.33,.68,.03),.082,.07),.04) if kind=='pulgar' else smin(cap(P,(-.24,.05,.08),(-.20,.20,.22),.09,.08),cap(P,(-.20,.20,.22),(.05,.23,.27),.078,.066),.04)
        return smin(d,th,.05)
    slv={'candela':'#cf6a2e','eusebio':'#e9e6da','vitoria':'#66793f','ovidio':'#7fa0b5','fermin':'#8f6c46','remedios':'#8a3f5c'}[who]
    def nails(P,kind):
        if kind=='indice': return ell(P,(-.195,.95,-.055),(.045,.06,.02))
        if kind=='menique': return ell(P,(.26,.80,-.045),(.038,.05,.02))
        return ell(P,(-.33,.68,-.03),(.05,.06,.045))
    for kd in ('pulgar','indice','menique'):
        def hf(P,kd=kd):
            Pz=P*V(1,1,1)
            sl=smax(cap(P,(0,-.95,-.06),(0,-.30,-.02),.30,.235)+.012*np.sin(P[:,1]*26),-cap(P,(0,-.36,-.02),(0,.1,-.02),.18),.03)
            d,c=paint([(hand(Pz,kd),sk),(sl,hexc(slv))],0); t=np.clip((P[:,1]-.25)/.5,0,1)*.28; c=np.where((sl>d+.01)[:,None],c+(blush-c)*t[:,None],c); return d,c
        parts['h_'+kd]=(hf,(-.6,-1.0,-.4),(.6,1.15,.5),.022,3000)
    # ---- escena para la oclusión
    solids=[skin_d]+[ (lambda P,f=parts[k][0]:f(P)[0]) for k in parts if k[:3] in ('hai','hat','clo','bea') and parts[k][4]>1000 ]+([lambda P:parts['must'][0](P)[0]] if 'must' in parts else [])
    eyes=lambda P:sph(M(P),(ex,ey,ez),er)
    def scene(P): return np.minimum.reduce([s(P) for s in solids]+[eyes(P)])
    parts['skin']=(skin,(-1.35,-1.75,-1.1),(1.35,1.3,1.6),.026,9000)
    out={}
    for nm,(f,lo,hi,stp,tr) in parts.items():
        small=nm[0]=='m' and nm!='must' or nm.startswith('brow'); hn=nm.startswith('h_')
        sc_=(lambda P,f=f:f(P)[0]) if hn else (None if small else scene)
        m=mesh(f,lo,hi,stp,int(tr*(S['tri'] if not small else 1)),sc_)
        if m is None: print('vacío',who,nm); continue
        v,N,C,t=m; out[nm]=dict(v=v,N=N,C=C,t=t)
    return who,dict(eye=[ex,ey,ez,er],mouth=[0,my,mz],skin=W['skin']),out
if __name__=='__main__':
    with Pool(4) as p:
        for who,meta,piezas in p.imap_unordered(build,sys.argv[1:] or list(WHO)): print(who,guarda(f'jugador-{who}',meta,piezas),{k:len(x['v']) for k,x in piezas.items()},flush=True)
