import math
from et import f, poly, dpath, svg, INK, AQ
W='#FFFFFF'
def smooth(a,b,t):
    t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
class Shrimp:
    def __init__(s,cx=100,cy=100,R0=58,th0=-62,span=282,shrink=0.22,wh=0.50,wt=0.15,headT=0.30):
        s.__dict__.update(locals()); del s.__dict__['s']
    def R(s,t): return s.R0*(1-s.shrink*t)
    def c(s,t):
        th=math.radians(s.th0+s.span*t); r=s.R(t); return (s.cx+r*math.cos(th), s.cy+r*math.sin(th))
    def w(s,t):
        # head bulge then taper
        base=s.wt+(s.wh-s.wt)*(1-smooth(0.18,0.95,t))
        bulge=0.06*math.sin(math.pi*min(t/s.headT,1))
        nose=smooth(0,0.06,t)*0.25+0.75
        return s.R0*(base+bulge)*nose
    def frame(s,t,e=1e-3):
        x0,y0=s.c(max(t-e,0));x1,y1=s.c(min(t+e,1)); dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy)
        tx,ty=dx/L,dy/L; return tx,ty,-ty,tx   # tangent, normal(left = outward? check)
    def band(s,t0,t1,n=60):
        L=[];Rr=[]
        for i in range(n+1):
            t=t0+(t1-t0)*i/n; x,y=s.c(t); tx,ty,nx,ny=s.frame(t); w=s.w(t)/2
            L.append((x+nx*w,y+ny*w)); Rr.append((x-nx*w,y-ny*w))
        return L,Rr
    def piece(s,t0,t1,fill,rostrum=False):
        L,Rr=s.band(t0,t1)
        pts=L+Rr[::-1]
        if rostrum:
            # rostrum: spike from the outer edge near head, pointing back along -tangent
            x,y=s.c(t0); tx,ty,nx,ny=s.frame(t0); w=s.w(t0)/2
            tip=(x-tx*s.R0*0.34+nx*w*0.9, y-ty*s.R0*0.34+ny*w*0.9)
            pts=[tip]+pts+[ (x+nx*w*0.2,y+ny*w*0.2) ]
        return poly(pts,fill)
    def tail(s,fill,scale=1.0):
        x,y=s.c(1); tx,ty,nx,ny=s.frame(1); wn=s.w(1)/2; Lf=s.R0*0.30*scale; Wf=s.R0*0.24*scale
        p=lambda a,b:(x+tx*a+nx*b,y+ty*a+ny*b)
        pts=[p(0,wn),p(Lf*0.95,Wf),p(Lf*0.62,Wf*0.25),p(Lf*0.7,0),p(Lf*0.62,-Wf*0.25),p(Lf*0.95,-Wf),p(0,-wn)]
        return poly(pts,fill)
    def outline(s):
        L,Rr=s.band(0,1,240); return L,Rr
def S_solid(col=INK,tailc=AQ,**k):
    s=Shrimp(**k); return s.piece(0,1,col,rostrum=True)+s.tail(tailc)
def S_seg(col=INK,tailc=AQ,headc=None,n=6,gap=0.012,**k):
    s=Shrimp(**k); out=s.piece(0,s.headT-gap,headc or col,rostrum=True)
    span=(1-s.headT)/n
    for i in range(n):
        a=s.headT+span*i; out+=s.piece(a,a+span-(gap if i<n-1 else 0),col)
    return out+s.tail(tailc)
