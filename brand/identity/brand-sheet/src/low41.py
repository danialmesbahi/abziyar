import sys; sys.path.insert(0,'.')
import numpy as np
from geo import shape
from shapely.ops import unary_union, transform
from shapely import affinity
from shapely.geometry import Point
from fontTools.ttLib import TTFont
import soft3, math
def comps(g): return list(g.geoms) if hasattr(g,'geoms') else [g]
def yeh(fn):
    cm=TTFont('fonts/'+fn).getBestCmap(); return 'ی' if 0x06CC in cm else 'ي'
def raw(text,fn):
    gs=shape(text,fn,1000,rtl=True); return unary_union([x['g'] for x in gs])
def tooth_h(fn):
    g=raw('بـ',fn); parts=sorted(comps(g),key=lambda p:-p.area); return -parts[0].bounds[1]
def alef_h(fn): return -raw('ا',fn).bounds[1]
def stroke(fn):
    b=raw('ا',fn).bounds; return b[2]-b[0]
def build(fn,n=2,gap=0.35,alef=1.55,desc=0.75,aq=True,dotround=True,soft=(40,18),sq=False,madsy=1.0):
    """returns ink,aq,alefheight ; units font-em; word laid out RTL from groups"""
    y=yeh(fn); k='ـ'*n
    groups=['آ','ب'+k+'ز',y+k+'ا','ر']
    th=tooth_h(fn); ah=alef_h(fn); target=alef*th
    kk=(target-th)/(ah-th)   # compression factor above tooth line
    def ymap(x,y_,z=None):
        y_=np.asarray(y_,dtype=float)
        out=np.where(y_<-th, -th+(y_+th)*kk, y_)
        out=np.where(out>0, out*desc, out)
        return (x,out)
    def mapy(yv):
        return float(ymap(0,np.array([yv]))[1][0])
    I=[];Q=[]; x=0; st=stroke(fn)
    for gi,t in enumerate(groups):
        g=raw(t,fn); parts=comps(g); big=max(p.area for p in parts)
        isdot=lambda p:(p.bounds[2]-p.bounds[0])<3.2*st and (p.bounds[3]-p.bounds[1])<3.2*st and p.area<0.5*big
        body=[p for p in parts if not isdot(p)]; dots=[p for p in parts if isdot(p)]
        body=transform(ymap,unary_union(body))
        if soft:
            f=target/727.5; body=soft3.soften(body,soft3.rf(soft[0]*f,soft[1]*f))
        ink=[body]; aqs=[]
        top=min(dots,key=lambda p:p.bounds[1]) if dots else None
        for d in dots:
            c=d.centroid; dy=mapy(c.y)-c.y
            dd=affinity.translate(d,0,dy)
            if dotround and gi!=0:  # gi0 = madda of آ, keep its shape
                D=math.sqrt(d.area*4/math.pi)*1.02; cc=dd.centroid; dd=Point(cc.x,cc.y).buffer(D/2,resolution=64)
            elif gi==0 and madsy!=1.0:
                dd=affinity.scale(dd,1.0,madsy,origin=dd.centroid)
            elif sq and gi!=0:
                D=math.sqrt(d.area)*1.0; cc=dd.centroid; from shapely.geometry import box as _b; dd=_b(cc.x-D/2,cc.y-D/2,cc.x+D/2,cc.y+D/2)
            if aq and gi==1 and d is top: aqs.append(dd)
            else: ink.append(dd)
        ink=unary_union(ink); al=unary_union([ink]+aqs); b=al.bounds
        dx=x-b[2]
        I.append(affinity.translate(ink,dx,0)); Q+=[affinity.translate(a,dx,0) for a in aqs]
        x=x-(b[2]-b[0])-gap*target
    I=unary_union(I); Qg=unary_union(Q) if Q else None
    b=I.bounds; I=affinity.translate(I,-b[0],0); Qg=affinity.translate(Qg,-b[0],0) if Qg is not None else None
    return I,Qg,target
def fit(fn,width_px=462,cr=0.315,Hm=200,ns=(1,2,3),gmin=0.25,gmax=0.75,**kw):
    best=None
    for n in ns:
        for g in np.linspace(gmin,gmax,11):
            I,Q,t=build(fn,n=n,gap=g,**kw); w=(I.bounds[2]-I.bounds[0])*Hm*cr/t
            sc=abs(w-width_px)+ (0 if n==2 else 8)
            if best is None or sc<best[0]: best=(sc,n,g,w)
    return best
