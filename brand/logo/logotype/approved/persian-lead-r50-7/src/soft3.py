import numpy as np, math
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
def _ang(P,i,n):
    p=P[i]; a=P[i-1]-p; b=P[(i+1)%n]-p
    la=np.linalg.norm(a); lb=np.linalg.norm(b)
    if la<1e-9 or lb<1e-9: return 180,None
    ua=a/la; ub=b/lb; return math.degrees(math.acos(np.clip(ua@ub,-1,1))),(ua,ub)
def fillet_ring(coords, poly, rfun, thr=150):
    P=np.asarray(coords)[:-1]; n=len(P)
    seg=np.linalg.norm(np.roll(P,-1,0)-P,axis=1); S=np.concatenate([[0],np.cumsum(seg)]); L=S[-1]
    ring=LineString(list(map(tuple,P))+[tuple(P[0])])
    cor=[]
    for i in range(n):
        deg,u=_ang(P,i,n)
        if deg>=thr: continue
        bis=u[0]+u[1]; nb=np.linalg.norm(bis)
        if nb<1e-9: continue
        bis/=nb
        if not poly.buffer(1e-6).contains(Point(*(P[i]+bis*1.5))): continue  # concave -> keep
        r=rfun(P[i],deg,True)
        if r>0: cor.append((i,deg,r))
    if not cor: return [tuple(p) for p in P]
    cs=[S[i] for i,_,_ in cor]
    win=[]
    for k,(i,deg,r) in enumerate(cor):
        d=r/math.tan(math.radians(deg)/2)
        prev=(cs[k]-cs[k-1])%L if len(cor)>1 else L; nxt=(cs[(k+1)%len(cor)]-cs[k])%L if len(cor)>1 else L
        d=min(d,0.45*prev,0.45*nxt)
        win.append((cs[k],d,P[i]))
    def inwin(s):
        for c,d,_ in win:
            dd=(s-c+L/2)%L-L/2
            if abs(dd)<d: return True
        return False
    pts=[(S[i],tuple(P[i])) for i in range(n) if not inwin(S[i])]
    for c,d,p in win:
        a=ring.interpolate((c-d)%L); b=ring.interpolate((c+d)%L)
        A=np.array(a.coords[0]); B=np.array(b.coords[0])
        for k in range(21):
            t=k/20; q=(1-t)**2*A+2*(1-t)*t*p+t*t*B
            pts.append(((c-d+2*d*t)%L,tuple(q)))
    pts.sort(key=lambda x:x[0])
    return [p for _,p in pts]
def soften(g,rfun):
    ps=list(g.geoms) if hasattr(g,'geoms') else [g]; res=[]
    for p in ps:
        ext=fillet_ring(p.exterior.coords,p,rfun); ints=[fillet_ring(r.coords,p,rfun) for r in p.interiors]
        res.append(Polygon(ext,ints).buffer(0))
    return unary_union(res)
def rf(acute,right):
    return lambda p,deg,cv: acute if deg<88 else right
