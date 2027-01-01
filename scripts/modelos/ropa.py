"""Prendas que comparten las familias. Cada función devuelve distancias; el color lo pone quien la viste."""
import numpy as np
from sdf import *

def camisa(c,P,g=.05,escote=.05): return smax(c.torso(P,g)+c.fold(P),-c.neck(P,escote),.05)
def abierta(c,P,g=.11,ab=.15,inc=.24,cuello=.13,sisa=None):   # chaqueta o chaleco sin abrochar; `sisa` le quita las mangas
    Q=c.M(P); d=smax(c.torso(P,g)+c.fold(P)*.7,np.where(P[:,2]>0,ab+(P[:,1]+2.95)*inc-Q[:,0],-1),.04); d=smax(d,-c.neck(P,cuello),.05)
    return d if sisa is None else smax(d,Q[:,0]-sisa*c.sh*c.w,.05)
def solapas(c,P,g=.16,ab=.15,inc=.24,alto=(-2.46,-1.60),ancho=.13):
    Q=c.M(P); d=smax(np.abs(c.torso(P,g))-.035,np.where(P[:,2]>0,np.abs(Q[:,0]-ab-(P[:,1]+2.95)*inc-ancho)-ancho,9),.04); return smax(d,np.abs(P[:,1]-sum(alto)/2)-(alto[1]-alto[0])/2,.05)
def peto(c,P,ancho=.62,alto=-1.98,g=.11):   # mandil con tirantes: paño y tirantes
    Q=c.M(P); d=smax(np.abs(c.torso(P,g)+c.fold(P)*.5)-.045,-P[:,2]+.05,.03); d=smax(d,smax(P[:,1]-alto,Q[:,0]-ancho,.05),.04)
    t=smax(smax(np.abs(c.torso(P,g+.02))-.035,np.abs(Q[:,0]-ancho+.16)-.08,.02),smax(P[:,1]+1.50,alto-.12-P[:,1],.03),.03); return d,smax(t,-P[:,2]-.05,.03)
def chal(c,P,g=.15,punta=-2.62,inc=.50):
    Q=c.M(P); d=smax(np.abs(c.torso(P,g)+.014*np.sin(P[:,0]*22)*np.sin(P[:,1]*22))-.05,np.where(P[:,2]>0,.06+(P[:,1]-punta-.04)*inc-Q[:,0],-1),.05); return smax(smax(d,punta-P[:,1],.06),P[:,1]+1.62,.05)
def volante(c,P,g=.15,ondas=13,y=-1.60): return smax(np.abs(c.neck(P,g)+.035*np.sin(np.arctan2(P[:,0],P[:,2])*ondas))-.045,np.abs(P[:,1]-y+.10*P[:,2])-.08,.05)
def panuelo(c,P,g=.12):   # al cuello, con nudo delante
    d=smax(np.abs(c.neck(P,g)+.02*np.sin(np.arctan2(P[:,0],P[:,2])*10))-.07,np.abs(P[:,1]+1.50+.12*P[:,2])-.14,.06); n=V(.05,-1.66,.60); return smin(d,smin(ell(P,n,(.11,.10,.10)),np.minimum(cap(P,n,n+V(.15,-.36,.02),.06,.12),cap(P,n,n+V(-.14,-.34,.02),.06,.12)),.04),.05)
def pajarita(c,P,y=-1.62,z=.66):
    Q=c.M(P); n=V(0,y,z); d=smin(ell(P,n,(.09,.09,.08)),ell(Q,n+V(.20,0,-.02),(.19,.13,.08)),.03); return smax(d,-ell(Q,n+V(.44,0,0),(.08,.06,.2)),.03)
def banda(c,P,g=.13,inc=1.,y=1.22,ancho=.085):   # bandolera; `inc` negativa cruza al otro lado
    return smax(np.abs(c.torso(P,g))-.035,np.abs(P[:,0]*.80*inc+P[:,1]*.60+y)-ancho,.03)
def delante(c,x,y,g=.05): return c.zf(x,y,lambda p:c.torso(p,g))
def botones(c,P,sitios,color,g=.05,r=.052): return (*c.uni([(ell(P,(x,y,delante(c,x,y,g)+.02),(r,r,r*.7)),hexc(color)) for x,y in sitios]),350)
def cuadros(c,P,d,f=2.6,grosor=.022): return smax(np.minimum(np.abs(((P[:,0]+4)*f)%1-.5),np.abs(((P[:,1]+6)*f)%1-.5))/f-grosor,d-.010,.008)
def margarita(P,c,r=.16,ang=0.,petalos=7):   # flor vista de frente: pétalos y botón
    x=V(*c); pe=np.minimum.reduce([ell(rot(P,tuple(x),ang+k*6.2832/petalos,2),tuple(x+V(0,r*.72,0)),(r*.30,r*.52,r*.28)) for k in range(petalos)]); return pe,ell(P,tuple(x+V(0,0,r*.16)),(r*.34,r*.34,r*.28))
