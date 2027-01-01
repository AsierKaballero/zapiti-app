"""Familia del Colmenar: Melitón, Gabriel, Jimena y Hugo, con Casilda. Pelirrojos, con pecas y ojos verdes."""
import numpy as np
from sdf import *
from pelo import pecosa, raya, rizos, sombrero, vetas
MUSGO=('#3d6a3c','#9cbf62')   # los ojos de Casilda

# ---- Melitón, colmenero: sombrero de paja con el velo recogido, barba rojiza con canas y blusón
def meliton_pelo(c):
    def f(P):
        d=c.sc(P,.11)+c.locks(P,18,.034); d=smax(raya(c,P,d,.50,.06,0,.12),P[:,1]-.98,.05); return smax(d,-(P[:,1]+.58),.10),vetas(c,P,26,.14,'#efe6da')
    return f
def meliton_ropa(c):
    A,B=hexc('#efe6cf'),hexc('#c98a2b')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.06)+c.fold(P)*1.3,-c.neck(P,.05),.05); ch=smax(c.torso(P,.115)+c.fold(P)*.6,np.where(P[:,2]>0,.30+(P[:,1]+2.95)*.22-Q[:,0],-1),.04); ch=smax(ch,Q[:,0]-.86*c.sh*c.w,.05); ch=smax(ch,-c.neck(P,.18),.05); pt=smax(np.abs(P[:,0])-.07,smax(t-.02,np.maximum(-P[:,2],-(P[:,1]+2.5)),.02),.015)
        bo=[(ell(P,(0,y,c.zf(0,y,lambda p:c.torso(p,.06))+.03),(.045,.045,.035)),B) for y in (-1.90,-2.14,-2.38)]; return [(t,A,3400),(pt,A*.88,300),(ch,B,3000),(*c.collar(P,A,h=.18),900),(*c.uni(bo),300)]
    return f
def meliton_tocado(c):
    S=hexc('#dcb765')
    def f(P):
        q=rot(P,(0,.75,0),-.05,0); d,ci=sombrero(c,q,1.62,.74,y=.66,curva=.03,boca=.05); r=np.hypot(q[:,0]/c.w,q[:,2]); a=np.arctan2(q[:,0],q[:,2]); k=S*(1+.10*np.sin(r*52))[:,None]
        ve=tor(q,(0,.79,0),1.13,.085,1,(c.w,1,1))+.030*np.sin(a*17+q[:,1]*9); return [(d,np.clip(k,0,1),4200),(ve,hexc('#f4f1e6'),2200),(ell(P,(.72*c.w,.90,.98),(.10,.075,.075)),hexc('#e0a020'),250),(np.minimum(ell(P,(.72*c.w,.99,.96),(.10,.03,.05)),ell(P,(.72*c.w+.03,.90,1.00),(.025,.08,.08))),hexc('#3a2a1c'),250)]
    return f,((-2.0,.2,-1.8),(2.0,1.6,1.8))

# ---- Gabriel, mielero: barba corta, coleta alta pelirroja, camisa verde y mandil con un panal
def gabriel_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.08)+c.locks(P,26,.018),.66,.34); d=smax(d,-(P[:,1]+.46),.10); mo=ell(P,(0,1.20,-.42),(.34,.30,.32))+.03*np.sin(np.arctan2(P[:,0],P[:,2]+.42)*5+P[:,1]*9); Q=c.M(P); d=smin(d,ell(Q,(c.sx[0]*c.w*.97,-.20,.26),(.09,.38,.12)),.07); return smin(d,mo,.10),vetas(c,P,28,.2)
    return f
def gabriel_ropa(c):
    A,B,M=hexc('#4f7a4a'),hexc('#e3b24a'),hexc('#8a5a1c')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.05),.05); ap=smax(np.abs(c.torso(P,.11)+c.fold(P)*.5)-.045,-P[:,2]+.05,.03); ap=smax(ap,smax(P[:,1]+1.96,Q[:,0]-.64,.05),.04); ti=smax(smax(np.abs(c.torso(P,.12))-.035,np.abs(Q[:,0]-.46+.10*(P[:,1]+2.0))-.075,.02),smax(P[:,1]+1.50,-P[:,1]-2.08,.03),.03); ti=smax(ti,-P[:,2]-.05,.03)
        ho=[]
        for x,y in ((0,-2.30),(.20,-2.42),(-.20,-2.42),(0,-2.54),(.20,-2.66)):
            z=c.zf(x,y,lambda p:c.torso(p,.155)); X,Y=np.abs(P[:,0]-x),np.abs(P[:,1]-y); h=np.maximum(X*.5+Y*.866,X); ho.append(smax(np.abs(h-.095)-.018,np.abs(P[:,2]-z)-.04,.01))
        return [(t,A,3200),(ap,B,2000),(ti,B*.82,700),(np.minimum.reduce(ho),M,1100),(*c.collar(P,A*1.1),900)]
    return f
def gabriel_tocado(c):
    def f(P):       # cuchara de miel tras la oreja y la goma de la coleta
        a,b=V(c.sx[0]*c.w+.13,.34,-.30),V(c.sx[0]*c.w+.12,.10,.66); pa=cap(P,a,b,.035); q=P-b; u=(b-a)/np.linalg.norm(b-a); h=q@u; r=np.linalg.norm(q-h[:,None]*u,axis=1); cu=smax(r-.10+.03*np.cos(h*62),np.abs(h-.02)-.15,.03); return [(smin(pa,cu,.02),hexc('#a8703a'),1000),(tor(P,(0,1.00,-.36),.20,.06,1),hexc('#4f7a4a'),500)]
    return f,((-.5,-.2,-.9),(1.5,1.3,1.0))

# ---- Jimena, cerera: trenza alrededor de la cabeza, lavanda en el pelo y toquilla lila
def jimena_pelo(c):
    def f(P):
        d=raya(c,P,c.sc(P,.085)+c.locks(P,28,.014),.66,.44); d=smax(d,-(P[:,1]+.46+.5*np.clip(P[:,2],0,1)),.1); q=rot(P,(0,.5,0),-.30,0); a=np.arctan2(q[:,0],q[:,2]); tz=np.hypot(np.hypot(q[:,0]/(c.sx[0]*c.w+.04),q[:,2]/(c.sx[2]+.04))*.9-.86,q[:,1]-.72)-.15+.045*np.abs(np.sin(a*9+(q[:,1]-.72)*5)); me=tube(c.M(P),[(.80*c.w,.30,.50),(.92*c.w,-.16,.46),(.88*c.w,-.46,.50)],.06,.03,True); return smin(smin(d,tz,.08),me,.06),vetas(c,P,30,.18)
    return f
def jimena_ropa(c):
    A,T,B=hexc('#f3ead8'),hexc('#8d78b0'),hexc('#f0c34e')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.09),.05); vo=smax(np.abs(c.neck(P,.15)+.035*np.sin(np.arctan2(P[:,0],P[:,2])*13))-.045,np.abs(P[:,1]+1.60+.10*P[:,2])-.08,.05)
        u=c.torso(P,.15)+.018*np.sin(P[:,0]*22)*np.sin(P[:,1]*22); tq=smax(np.abs(u)-.05,np.where(P[:,2]>0,.06+(P[:,1]+2.58)*.50-Q[:,0],-1),.05); tq=smax(smax(tq,-(P[:,1]+2.62),.06),P[:,1]+1.62,.05); z=c.zf(0,-2.50,lambda p:c.torso(p,.15)); n=smin(ell(P,(0,-2.50,z+.05),(.13,.11,.10)),np.minimum(cap(P,(0,-2.50,z+.05),(.16,-2.84,z+.03),.05,.09),cap(P,(0,-2.50,z+.05),(-.14,-2.86,z+.03),.05,.09)),.04); return [(t,A,3000),(vo,A*1.02,1300),(tq,T,3600),(n,T*.85,700)]
    return f
def jimena_tocado(c):
    def f(P):       # ramitos de lavanda a un lado
        E,T=[],[]
        for x,y,z,a in ((-.66,.84,.66,.5),(-.80,.70,.58,.95),(-.52,.98,.64,.1)):
            b=V(x*c.w,y,z); u=V(-np.sin(a),np.cos(a),.18); E.append(cap(P,b,b+u*.24,.022)); T+= [ell(P,tuple(b+u*(.24+.085*i)+V(.045*(-1)**i,0,.02)),(.065,.06,.06)) for i in range(5)]
        return [(np.minimum.reduce(T),hexc('#7a5fb0'),1800),(np.minimum.reduce(E),hexc('#6b8f4e'),400)]
    return f,((-1.9,.4,.2),(-.2,2.0,1.2))

# ---- Hugo, feriante: rizos pelirrojos, canotier, chaleco de rayas y pajarita
def hugo_pelo(c):
    def f(P):
        d=rizos(c,P,.24,8,.10); d=raya(c,P,d,.52,.10,0,.06); d=smax(smax(d,-(P[:,1]+.52),.10),P[:,1]-.98,.05); return d,vetas(c,P,24,.22)
    return f
def hugo_ropa(c):
    A,R=hexc('#f6efe0'),hexc('#c8382c')
    def f(P):
        Q=c.M(P); t=smax(c.torso(P,.05)+c.fold(P),-c.neck(P,.05),.05); ch=smax(c.torso(P,.105)+c.fold(P)*.6,np.where(P[:,2]>0,(P[:,1]+2.66)*.50-Q[:,0],-1),.04); ch=smax(ch,Q[:,0]-.86*c.sh*c.w,.05); ch=smax(ch,-c.neck(P,.18),.05); ra=smax(ch-.014,(np.abs((P[:,0]*3.1+.25)%1-.5)-.25)/3.1,.012)
        n=V(0,-1.62,.66); pj=smin(ell(P,n,(.09,.09,.08)),ell(Q,n+V(.20,0,-.02),(.19,.13+.0,.08)),.03); pj=smax(pj,-ell(Q,n+V(.44,0,0),(.08,.06,.2)),.03); bo=[(ell(P,(0,y,c.zf(0,y,lambda p:c.torso(p,.105))+.02),(.055,.055,.04)),hexc('#e0ac3c')) for y in (-2.74,-2.92)]
        return [(t,A,3200),(ch,hexc('#f3e0b4'),2200),(ra,R,3200),(*c.collar(P,A*1.02),900),(pj,hexc('#2f7f6b'),800),(*c.uni(bo),300)]
    return f
def hugo_tocado(c):
    S=hexc('#ecd08a')
    def f(P):
        q=rot(rot(P,(0,.8,0),-.14,0),(0,.8,0),-.10,2); d,ci=sombrero(c,q,1.44,.44,y=.84,curva=0,copa=.10,boca=0); r=np.hypot(q[:,0]/c.w,q[:,2]); return [(d,np.clip(S*(1+.07*np.sin(r*46))[:,None],0,1),3600),(smin(ci,ci-.02,.01),hexc('#c8382c'),1200)]
    return f,((-1.8,.2,-1.7),(1.8,1.7,1.7))

PERSONAJES={
 'meliton':dict(skin='#dd9f78',hair='#c08a5e',age=1,fem=0,wide=1.06,iris=MUSGO,manga='#efe6cf',pierna='#6d5c42',ceja=.095,bigote=.12,barba=.45,forma=dict(nose=1.20,jaw=(.60,.62,.61),cheek=.32,ear=1.15),pelo=meliton_pelo,ropa=meliton_ropa,tocado=pecosa(meliton_tocado)),
 'gabriel':dict(skin='#e0a27b',hair='#b4552a',age=0,fem=0,wide=1.04,iris=MUSGO,manga='#4f7a4a',pierna='#5b4a38',ceja=.085,bigote=.09,barba=.06,forma=dict(nose=1.10,jaw=(.62,.60,.61),cheek=.29,sh=1.08),pelo=gabriel_pelo,ropa=gabriel_ropa,tocado=pecosa(gabriel_tocado)),
 'jimena':dict(skin='#e6ad88',hair='#bd5f2c',age=0,fem=1,wide=.98,iris=MUSGO,manga='#f3ead8',pierna='#6a5a86',forma=dict(cheek=.32,jaw=(.58,.60,.60),nose=.98,sh=.99),pelo=jimena_pelo,ropa=jimena_ropa,tocado=pecosa(jimena_tocado)),
 'hugo':dict(skin='#e4a982',hair='#c2602b',age=0,fem=0,wide=.99,iris=MUSGO,manga='#f6efe0',pierna='#3f5a55',ceja=.078,forma=dict(cheek=.32,jaw=(.58,.60,.60),nose=1.04,ear=1.25,sh=1.0),pelo=hugo_pelo,ropa=hugo_ropa,tocado=pecosa(hugo_tocado)),
}
