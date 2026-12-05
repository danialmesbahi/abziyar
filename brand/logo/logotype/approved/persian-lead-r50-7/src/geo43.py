# R43: IBM Plex skeleton, rebuilt as monoline strokes with exact circular joins (taut, precise curves)
import sys, math; sys.path.insert(0,'.')
import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapely import affinity
from low41 import raw, comps
import soft3
FN='IBMPlexSansArabic-500.ttf'
def arc(cx,cy,R,a0,a1,n=90):
    a=np.radians(np.linspace(a0,a1,n)); return list(zip(cx+R*np.cos(a),cy+R*np.sin(a)))
def stroke(pts,s): return LineString(pts).buffer(s/2,cap_style=2,join_style=2,mitre_limit=5,quad_segs=64)
def madda():
    g=raw('آ',FN); parts=sorted(comps(g),key=lambda p:p.bounds[1]); m=parts[0]
    return m
def word(s=92,A=597,T=398,Rt=304,D=180,r=120,Rr=210,lean=7,K=520,gap=130,dotD=None,soft=(40,18),tail=40,rtop=None,gmadda=False,mt=0.62,mw=300,ma=34,dstyle=None,dD=119,dg=0.85,dax=0.0,pl=2.25,rr=0.3,bh=1.0,dyx=None,bsq=None,dbot=False,softx=None,zdx=0.0,ph=1.0,yflush=False):
    """y-down, baseline (bottom of kashida) y=0. returns ink, aq(ز dot), A"""
    h=s; yk=-h/2                       # kashida centreline
    dotD=dotD or s*1.32
    ink=[]; dots=[]
    def reh(x0,joined):
        # stem top centre at (x0,-Rt); leans right going down by `lean` deg, then arc to horizontal-left tail
        L=math.radians(lean); cy=D-s/2-Rr
        # arc: direction at start = down-right (angle 90-lean in y-down maths: dir=(sin L, cos L))
        # circle centre is left of the stem, perpendicular to direction
        # tangent point P on stem; centre C = P + Rr*(-cos L, sin L)
        # bottom of arc at C+(0,Rr) must be y=D-s/2 -> P.y = cy - Rr*sin L
        Py=cy-Rr*math.sin(L); Px=x0+(Py+Rt)*math.tan(L)
        Cx=Px-Rr*math.cos(L); Cy=Py+Rr*math.sin(L)
        a0=-math.degrees(L)            # angle of P from C
        pts=[(x0,-Rt),(Px,Py)]+arc(Cx,Cy,Rr,a0,90)[1:]+[(Cx-tail,Cy+Rr)]
        g=stroke(pts,s)
        return g,(Cx-tail-s*0.0, Px)
    from shapely.geometry import box
    cyd=(D-dD/2) if dbot else dg*s+dD/2   # dot centre below baseline
    gapd_=cyd-dD/2
    def circ(x,y,d): return Point(x,y).buffer(d/2,quad_segs=64)
    def rsq(x,y,d,k): q=d*k; return box(x-d/2+q,y-d/2+q,x+d/2-q,y+d/2-q).buffer(q,quad_segs=32)
    def beh_dot(xt):
        x=xt-dax*r
        if dstyle in ('circle','pill','pillc'): return circ(x,cyd,dD)
        if dstyle in ('rsq','barsq'): d=dD*(bsq or 0.92); return box(x-d/2,cyd-d/2,x+d/2,cyd+d/2) if dstyle=='barsq' else rsq(x,cyd,d,rr)
        if dstyle=='bar': return circ(x,cyd,dD)
    def yeh_dots(xt):
        x=xt-(dax if dyx is None else dyx)*r; gapd=s*0.22
        if dstyle=='circle': return [circ(x+k*(dD/2+gapd/2),cyd,dD) for k in (-1,1)]
        if dstyle=='rsq': d=dD*0.92; return [rsq(x+k*(d/2+gapd/2),cyd,d,rr) for k in (-1,1)]
        if dstyle in ('pill','pillc'):
            L=dD*pl; h=dD*ph
            if yflush: x=xt+s/2-L/2
            cy=(D-h/2) if dbot else cyd
            return [LineString([(x-L/2+h/2,cy),(x+L/2-h/2,cy)]).buffer(h/2,quad_segs=64)]
        if dstyle in ('bar','barsq'):
            L=dD*pl; h=dD*bh; return [box(x-L/2,cyd-h/2,x+L/2,cyd+h/2)]
    x=0; parts=[]
    # --- group 4 (leftmost): isolated ر
    g,_=reh(x+tail+Rr+s/2, False); b=g.bounds; g=affinity.translate(g,-b[0],0); ink.append(g); x=g.bounds[2]+gap
    # --- group 3: final alef + kashida + initial ی
    xa=x+s/2
    p=[(xa,-A),(xa,yk-r)]+arc(xa+r,yk-r,r,180,90)[1:]
    xt=xa+r+K+r                       # tooth stem centre
    p+=[(xt-r,yk)]+arc(xt-r,yk-r,r,90,0)[1:]+[(xt,-T)]
    ink.append(stroke(p,s))
    if dstyle: dots+=yeh_dots(xt)
    else:
        for k in (-1,1): dots.append(Point(xt-r*0.45+k*(dotD/2+s*0.16),150+0).buffer(dotD/2,quad_segs=64))
    x=xt+s/2+gap
    # --- group 2: final ز + kashida + initial ب
    xr=x+tail+Rr+s/2
    g,_=reh(xr,True); b=g.bounds; dxr=x-b[0]; g=affinity.translate(g,dxr,0); xr+=dxr; ink.append(g)
    xt=xr+K+r
    p=[(xr,yk),(xt-r,yk)]+arc(xt-r,yk-r,r,90,0)[1:]+[(xt,-T)]
    ink.append(stroke(p,s))
    if dstyle: dots.append(beh_dot(xt))
    else: dots.append(Point(xt-r*0.45,150).buffer(dotD/2,quad_segs=64))
    if dstyle:
        zdot=Point(xr-zdx*s,-Rt-gapd_-dD/2).buffer(dD/2,quad_segs=64)
    else: zdot=Point(xr-s*0.25*math.sin(math.radians(lean))*4,-Rt-s*1.05-dotD/2).buffer(dotD/2,quad_segs=64)
    x=xt+s/2+gap
    # --- group 1: آ
    xa=x+s/2; al=stroke([(xa,-A),(xa,0)],s); ink.append(al)
    if gmadda:
        # precise monoline wave: two equal arcs (S), thickness mt*s, flat vertical cuts
        t=s*mt; R=(mw/4)/math.sin(math.radians(ma))*1.0
        cx1=xa-mw/4; cx2=xa+mw/4; h=R*(1-math.cos(math.radians(ma)))
        # left arc bulges up, right arc bulges down (y-down)
        p1=arc(cx1, -R+0, R, 90+ma, 90-ma)  # lower arc of circle above? -> bulge down
        p1=[(x,y) for x,y in arc(cx1, R, R, 270-ma, 270+ma)]   # top of circle below: bulge up
        p2=[(x,y) for x,y in arc(cx2, -R+2*h, R, 90+ma, 90-ma)] # bottom of circle above: bulge down
        pts=p1+p2[1:]
        m=LineString(pts).buffer(t/2,cap_style=2,join_style=1,quad_segs=64)
        mb=m.bounds; m=affinity.translate(m,0,-A-s*0.6-mb[3])
    else:
        m=madda(); mb=m.bounds; m=affinity.translate(m,xa-(mb[0]+mb[2])/2,-A-s*0.55-mb[3])
    body=unary_union(ink)
    if softx:
        body=soft3.soften(body,soft3.rf(*softx)); m=soft3.soften(m,soft3.rf(*softx))
    elif soft:
        f=A/727.5; body=soft3.soften(body,soft3.rf(soft[0]*f,soft[1]*f))
    if soft and dstyle in ('bar','barsq','rsq'):
        f=A/727.5; dots=[soft3.soften(d,soft3.rf(soft[0]*f,soft[1]*f)) if d.exterior.coords.__len__()<12 else d for d in dots]
    I=unary_union([body,m]+dots)
    return I,zdot,A
