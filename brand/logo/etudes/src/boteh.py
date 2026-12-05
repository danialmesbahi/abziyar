import math
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
from shapely import affinity
PHI=(1+5**.5)/2
INK='#0B1220'; AQ='#09B7DC'; W='#FFFFFF'
def f(v): return f"{v:.2f}".rstrip('0').rstrip('.')
def geom_path(g):
    polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
    d=''
    for p in polys:
        for ring in [p.exterior]+list(p.interiors):
            c=list(ring.coords); d+='M'+' L'.join(f"{f(x)} {f(y)}" for x,y in c[:-1])+'Z'
    return d
def build(turns=1.0,k=2.0,R=100,eye_k=2,head_scale=1.0,tail_round=True):
    """outer edge: golden spiral r=R·φ^(2θ/π), θ∈[-2πT,0]; inner edge: same spiral × φ^-k.
    head: circle tangent to both edges at θ=0 (×head_scale); eye radius = head r / φ^eye_k."""
    s=PHI**-k; n=2400; th0=-2*math.pi*turns
    sp=lambda th,sc=1:(R*sc*PHI**(2*th/math.pi)*math.cos(th),R*sc*PHI**(2*th/math.pi)*math.sin(th))
    outer=[sp(th0*(1-i/n)) for i in range(n+1)]         # tail -> head
    inner=[sp(th0*(1-i/n),s) for i in range(n+1)]
    band=Polygon(outer+inner[::-1]).buffer(0)
    oc=LineString(outer); ic=LineString(inner)
    # head circle: centre on the mid-spiral at θ=0, radius = distance to the nearer edge (tangent)
    O=sp(0); I=sp(0,s); lo,hi=0.0,1.0
    for _ in range(60):
        t=(lo+hi)/2; c=Point(O[0]+t*(I[0]-O[0]),O[1]+t*(I[1]-O[1]))
        if c.distance(oc)<c.distance(ic): lo=t
        else: hi=t
    hc=c; hr0=(c.distance(oc)+c.distance(ic))/2
    # tangent points -> cut the band there, so the band ends inside the circle with no step
    po=oc.interpolate(oc.project(hc)); pi_=ic.interpolate(ic.project(hc))
    no=min(range(len(outer)),key=lambda i:(outer[i][0]-po.x)**2+(outer[i][1]-po.y)**2)
    ni=min(range(len(inner)),key=lambda i:(inner[i][0]-pi_.x)**2+(inner[i][1]-pi_.y)**2)
    band=Polygon(outer[:no+1]+inner[:ni+1][::-1]).buffer(0)
    head=hc.buffer(hr0*head_scale,resolution=256)
    best=(hc,hr0)
    shape=unary_union([band,head])
    if tail_round:
        T=Point(sp(th0,(1+s)/2)); tr=min(T.distance(oc),T.distance(ic))
        shape=unary_union([shape,T.buffer(tr,resolution=48)])
    shape=shape.buffer(0.0)
    hc=best[0]; er=best[1]*head_scale/PHI**eye_k
    return shape,(hc.x,hc.y,best[1]*head_scale),er,sp,th0
def place(shape,extras,size=200,frac=0.64,rot=0,mirror=False):
    g=affinity.rotate(shape,rot,origin=(0,0))
    if mirror: g=affinity.scale(g,-1,1,origin=(0,0))
    x0,y0,x1,y1=g.bounds; sc=size*frac/max(x1-x0,y1-y0)
    cx,cy=(x0+x1)/2,(y0+y1)/2
    tf=lambda gg: affinity.translate(affinity.scale(affinity.translate(gg,-cx,-cy),sc,sc,origin=(0,0)),size/2,size/2)
    def tp(p):
        pt=affinity.rotate(Point(p),rot,origin=(0,0))
        if mirror: pt=affinity.scale(pt,-1,1,origin=(0,0))
        pt=tf(pt); return pt.x,pt.y
    return tf(g),tp,sc
def mark(turns=1.0,k=2.0,rot=0,mirror=False,body=INK,eye=AQ,size=200,frac=0.64,eye_k=2,head_scale=1.0):
    shape,(hx,hy,hr),er,sp,th0=build(turns,k,eye_k=eye_k,head_scale=head_scale)
    g,tp,sc=place(shape,None,size,frac,rot,mirror)
    ex,ey=tp((hx,hy))
    return f'<path d="{geom_path(g)}" fill="{body}"/><circle cx="{f(ex)}" cy="{f(ey)}" r="{f(er*sc)}" fill="{eye}"/>'
def svg(inner,vb="0 0 200 200"): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{inner}</svg>'
if __name__=='__main__':
    cells=[]
    for k in (1.5,2,2.5):
        for T in (0.75,1.0,1.25):
            cells.append((f"k{k} T{T}",svg(mark(T,k,rot=110))))
    html='<body style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font:11px sans-serif;width:760px">'+''.join(f'<div style="border:1px solid #ccc">{v}{n}</div>' for n,v in cells)
    open('t2.html','w').write(html)
