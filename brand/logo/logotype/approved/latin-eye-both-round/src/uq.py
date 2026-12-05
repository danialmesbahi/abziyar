import sys, math; sys.path.insert(0,'.')
import numpy as np
from geo import shape
from shapely.ops import unary_union
from shapely import affinity
from shapely.geometry import box, Point, LineString
from lat import OPEN
FN='InterDisplay-500.ttf'
SOFT=None
SOFT2=None
def glyph(ch,fn=FN):
    g=shape(ch,fn,1000,rtl=False)[0]['g']
    if SOFT2:
        import soft2
        g=soft2.soften(g,SOFT2(ch))
    elif SOFT:
        from soft import soften
        g=soften(g,SOFT)
    return g
def A_parts(fn=FN):
    A=glyph('A',fn); L=glyph('Λ',fn); cx=(A.bounds[0]+A.bounds[2])/2
    segs=A.intersection(LineString([(cx,-2000),(cx,100)]))
    y0,y1=sorted([s.bounds[1] for s in segs.geoms])[-1], max(s.bounds[3] for s in segs.geoms)
    bar=box(A.bounds[0],y0,A.bounds[2],y1).intersection(A)
    return A,L,bar
def A_eye(fn=FN,r=1.0,dy=0,R=None,Y=None):
    A,L,bar=A_parts(fn); b=bar.bounds; th=b[3]-b[1]; cx=(A.bounds[0]+A.bounds[2])/2; cy=(b[1]+b[3])/2+dy*th
    if R: return L, Point(cx,-Y*727.5).buffer(R*727.5,resolution=64)
    return L, Point(cx,cy).buffer(th*0.62*r,resolution=64)
def A_wave(fn=FN,amp=0.55,thk=0.85,ext=0.0):
    A,L,bar=A_parts(fn); b=bar.bounds; th=b[3]-b[1]; cy=(b[1]+b[3])/2
    x0,x1=b[0]+th*0.2,b[2]-th*0.2
    xs=np.linspace(x0,x1,160); ys=cy+amp*th*np.sin(2*np.pi*(xs-x0)/(x1-x0))
    w=LineString(list(zip(xs,ys))).buffer(th*thk/2,cap_style=2)
    # keep only inside the Λ's outer hull, union with legs
    hull=A.convex_hull
    return unary_union([L,w.intersection(hull)]), None
def word(sub=None,text='ABZIYAR',fn=FN,track=0.55,of=0.5,which=(0,5)):
    caps=727.5; out=[]; aq=[]; x=0; prev=None
    for i,ch in enumerate(text):
        p=glyph(ch,fn); a=None
        if ch=='A' and sub and i in which: p,a=sub()
        b=p.bounds
        if prev is None: dx=-b[0]
        else: dx=x+track*caps-of*(OPEN.get(prev,(0,0))[1]+OPEN.get(ch,(0,0))[0])*caps-b[0]
        out.append(affinity.translate(p,dx,0))
        if a is not None: aq.append(affinity.translate(a,dx,0))
        x=out[-1].bounds[2]; prev=ch
    return unary_union(out), (unary_union(aq) if aq else None), caps
