import numpy as np, math
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
def fillet_ring(c, poly, rfun, concave=False):
    c=np.asarray(c)[:-1]; n=len(c); out=[]
    for i in range(n):
        p=c[i]; pa=c[i-1]; pb=c[(i+1)%n]
        a=pa-p; b=pb-p; la=np.linalg.norm(a); lb=np.linalg.norm(b)
        if la<1e-6 or lb<1e-6: out.append(p); continue
        ua=a/la; ub=b/lb; ang=math.acos(np.clip(ua@ub,-1,1)); deg=math.degrees(ang)
        if deg>=150: out.append(p); continue
        bis=ua+ub; bis/=np.linalg.norm(bis)
        convex=poly.contains(Point(*(p+bis*2.0)))
        if not convex and not concave: out.append(p); continue
        r=rfun(p,deg,convex)
        if r<=0: out.append(p); continue
        d=r/math.tan(ang/2); d=min(d,0.48*la,0.48*lb); r=d*math.tan(ang/2)
        t1=p+ua*d; t2=p+ub*d; ctr=p+bis*(r/math.sin(ang/2))
        a1=math.atan2(*(t1-ctr)[::-1]); a2=math.atan2(*(t2-ctr)[::-1])
        da=(a2-a1+math.pi)%(2*math.pi)-math.pi
        for k in range(25):
            t=a1+da*k/24; out.append(ctr+r*np.array([math.cos(t),math.sin(t)]))
    return out
def soften(g,rfun):
    ps=list(g.geoms) if hasattr(g,'geoms') else [g]; res=[]
    for p in ps:
        ext=fillet_ring(p.exterior.coords,p,rfun); ints=[fillet_ring(r.coords,p,rfun) for r in p.interiors]
        res.append(Polygon(ext,ints).buffer(0))
    return unary_union(res)
def rf(apex,acute,right):
    def f(p,deg,convex):
        if p[1]<-600 and deg<60: return apex
        if abs(deg-90)<2: return right
        return acute if deg<90 else right
    return f
def per(apex,acute,right):
    # apex: A/Λ top corners; acute: convex corners <90; right: convex 90-120 corners (terminals)
    def get(ch):
        def f(p,deg,convex):
            if ch in 'AΛ' and p[1]<-600: return apex
            if deg<88: return acute
            return right
        return f
    return get
