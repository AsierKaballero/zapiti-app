"""Lo que comparten los peinados de las familias."""
import numpy as np
from sdf import *

def raya(c,P,d,y0,caida,centro=0.,z0=.12):   # despeja la cara desde el nacimiento del pelo
    return smax(d,-np.maximum(P[:,1]-(y0-caida*np.clip(np.abs(P[:,0]-centro)-.06,0,1)),z0-P[:,2]),.08)
def vetas(c,P,f=28,a=.2,canas=None):
    o=np.sin(np.arctan2(P[:,0],P[:,2])*f+P[:,1]*5); k=c.hair[None]*(1+a*o[:,None])
    if canas is not None: k=k+(hexc(canas)-k)*(np.clip(o*np.sin(P[:,1]*3+1.3)*1.1-.3,0,.45))[:,None]
    return np.clip(k,0,1)
