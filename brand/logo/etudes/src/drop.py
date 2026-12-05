import math
PHI=(1+5**.5)/2
INK='#0B1220'; AQ='#09B7DC'; W='#FFFFFF'
def f(v): return f"{v:.3f}".rstrip('0').rstrip('.')
def circ_inter(c1,r1,c2,r2):
    dx,dy=c2[0]-c1[0],c2[1]-c1[1]; d=math.hypot(dx,dy)
    a=(r1*r1-r2*r2+d*d)/(2*d); h=math.sqrt(max(r1*r1-a*a,0))
    mx,my=c1[0]+a*dx/d,c1[1]+a*dy/d
    return [(mx+h*dy/d,my-h*dx/d),(mx-h*dy/d,my+h*dx/d)]
def ang(c,p): return math.atan2(p[1]-c[1],p[0]-c[0])
def boteh(ro=PHI, ri=1/PHI, qdeg=135, pdeg=0):
    """3 tangent circles: head C1 r=1 at origin; back edge Co (r=ro) internally tangent to C1 at angle pdeg;
    front edge Ci (r=ri) externally tangent to C1 at angle qdeg; tip = Co∩Ci. y up is negative (SVG)."""
    p=math.radians(pdeg); q=math.radians(qdeg)
    co=((1-ro)*math.cos(p),-(1-ro)*math.sin(p))            # internal tangency
    ci=((1+ri)*math.cos(q),-(1+ri)*math.sin(q))             # external tangency
    P0=(math.cos(p),-math.sin(p)); Q=(math.cos(q),-math.sin(q))
    pts=circ_inter(co,ro,ci,ri); T=min(pts,key=lambda t:t[1])   # upper intersection
    # SVG arcs: P0 -> T along Co (counter-clockwise on screen = sweep 0), T -> Q along Ci (concave, sweep 1), Q -> P0 along C1 (sweep 0, large)
    d=(f"M{f(P0[0])} {f(P0[1])} A{f(ro)} {f(ro)} 0 0 0 {f(T[0])} {f(T[1])} "
       f"A{f(ri)} {f(ri)} 0 0 1 {f(Q[0])} {f(Q[1])} "
       f"A1 1 0 1 0 {f(P0[0])} {f(P0[1])} Z")
    return d,dict(co=co,ci=ci,T=T,P0=P0,Q=Q,ro=ro,ri=ri)
def svg(inner,vb): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{inner}</svg>'
if __name__=='__main__':
    cells=[]
    for ro,ri,q in ((PHI,1/PHI,135),(PHI,1/PHI,120),(PHI,1/PHI,150),(PHI**2,1/PHI,135),(PHI,1,135),(PHI**2,1,140),(PHI,1/PHI**2,130),(PHI**2,1/PHI,150)):
        d,g=boteh(ro,ri,q)
        e=f'<circle cx="0" cy="0" r="{f(1/PHI**2)}" fill="{AQ}"/>'
        cells.append((f"ro{ro:.2f} ri{ri:.2f} q{q}",svg(f'<path d="{d}" fill="{INK}"/>{e}',"-2.6 -3.2 4.2 4.4")))
    open('t.html','w').write('<body style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:11px sans-serif">'+''.join(f'<div style="border:1px solid #ccc">{v}{n}</div>' for n,v in cells))
