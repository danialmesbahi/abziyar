import math, json
from et import f, poly, dpath, svg, INK, AQ
W='#FFFFFF'
def ss(a,b,t):
    t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
class Curl:
    def __init__(s,cx=100,cy=100,R0=40,th0=-80,span=280,shrink=0.35,wh=0.85,wt=0.04,p=1.0):
        s.__dict__.update(locals()); del s.__dict__['s']
    def c(s,t):
        th=math.radians(s.th0+s.span*t); r=s.R0*(1-s.shrink*t); return (s.cx+r*math.cos(th), s.cy+r*math.sin(th))
    def w(s,t): return s.R0*(s.wt+(s.wh-s.wt)*(1-ss(0.0,1.0,t))**s.p)
    def fr(s,t,e=1e-3):
        x0,y0=s.c(max(t-e,0));x1,y1=s.c(min(t+e,1)); dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy); tx,ty=dx/L,dy/L; return tx,ty,-ty,tx
    def body(s,fill,t1=1.0,n=240):
        L=[];R=[]
        for i in range(n+1):
            t=t1*i/n; x,y=s.c(t); tx,ty,nx,ny=s.fr(t); w=s.w(t)/2
            L.append((x+nx*w,y+ny*w)); R.append((x-nx*w,y-ny*w))
        x,y=s.c(0); r=s.w(0)/2
        return poly(L+R[::-1],fill)+f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}"/>'
    def eye(s,fill,k=0.30,off=0.15):
        x,y=s.c(0.02); tx,ty,nx,ny=s.fr(0.02); w=s.w(0)
        return f'<circle cx="{f(x+nx*w*off - tx*w*0.05)}" cy="{f(y+ny*w*off - ty*w*0.05)}" r="{f(w*k/2)}" fill="{fill}"/>'
    def bbox(s):
        pts=[]
        for i in range(101):
            t=i/100; x,y=s.c(t); w=s.w(t)/2; pts+=[(x-w,y-w),(x+w,y+w)]
        return min(p[0] for p in pts),min(p[1] for p in pts),max(p[0] for p in pts),max(p[1] for p in pts)
def centred(scale=1,**k):
    c=Curl(cx=0,cy=0,**k); c.R0*=scale; x0,y0,x1,y1=c.bbox(); c.cx=100-(x0+x1)/2; c.cy=100-(y0+y1)/2; return c
def fork(c,fill,L=0.42,Wd=0.34):
    x,y=c.c(1); tx,ty,nx,ny=c.fr(1); R=c.R0; p=lambda a,b:(x+tx*a*R+nx*b*R,y+ty*a*R+ny*b*R)
    return poly([p(-0.05,0.03),p(L,Wd),p(L*0.62,0),p(L,-Wd),p(-0.05,-0.03)],fill)
def squircle(fill,r=96):
    n=5; pts=[]
    for i in range(160):
        t=2*math.pi*i/160; cc=math.cos(t); s_=math.sin(t)
        pts.append((100+r*abs(cc)**(2/n)*(1 if cc>=0 else -1),100+r*abs(s_)**(2/n)*(1 if s_>=0 else -1)))
    return poly(pts,fill)
E={}
# 1 لارو در دایره (7+11): circle pond, white larva negative, aqua eye
c=centred(1.0,R0=42,span=290,shrink=0.42,wh=0.95,wt=0.05)
E['لارو']=(svg(f'<circle cx="100" cy="100" r="90" fill="{INK}"/>'+c.body(W)+c.eye(AQ)),'هر آبزی زندگی را لاروِ خمیده شروع می‌کند؛ دایره = استخر')
# 2 icon squircle + larva (8+11)
c=centred(1.0,R0=42,span=290,shrink=0.42,wh=0.95,wt=0.05)
E['آیکون لارو']=(svg(squircle(INK)+c.body(W)+c.eye(AQ)),'همان، در قاب آیکون اپ')
# 3 خم و چشم پایه (11 refined)
c=centred(1.35,R0=40,span=255,shrink=0.25,wh=0.80,wt=0.10,p=1.3)
E['خم و چشم']=(svg(c.body(INK)+c.eye(AQ,k=0.32,off=0.2)),'نسخهٔ تمیزتر ۱۱: نه میگو، نه ماهی؛ فقط یک جاندار آبی')
# 4 fish-tail curl
c=centred(1.25,R0=40,span=240,shrink=0.2,wh=0.78,wt=0.10,p=1.2)
E['دم ماهی']=(svg(c.body(INK)+fork(c,INK)+c.eye(AQ,k=0.3,off=0.2)),'خم میگو با دم ماهی؛ هر دو را می‌گوید')
# 5 in circle, positive creature, aqua circle bg
c=centred(0.95,R0=40,span=255,shrink=0.25,wh=0.80,wt=0.10,p=1.3)
E['دایرهٔ آکوا']=(svg(f'<circle cx="100" cy="100" r="90" fill="{AQ}"/>'+c.body(INK)+c.eye(W,k=0.32,off=0.2)),'جاندار سرمه‌ای در آب آکوا')
# 6 circle outline that curls inward into creature (continuous)
def ring():
    o=''; pts=[]
    R=86; 
    for i in range(201):
        t=i/200; th=-90+330*t*1.0
        r=R if t<0.55 else R*(1-0.62*ss(0.55,1,t))
        pts.append((100+r*math.cos(math.radians(th)),100+r*math.sin(math.radians(th))))
    ws=[16*(1 if t<0.55 else 1+1.6*ss(0.55,1,t)) for t in [i/200 for i in range(201)]]
    from et import taper
    o+=taper(pts,ws,INK)
    x,y=pts[-1]; o+=f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(ws[-1]/2)}" fill="{INK}"/><circle cx="{f(x)}" cy="{f(y)}" r="7" fill="{AQ}"/>'
    return svg(o)
E['استخر زنده']=(ring(),'لبهٔ استخر خودش به جاندار تبدیل می‌شود')
# 7 two creatures yin-like (shrimp+fish = many species)
def pair():
    a=centred(0.8,R0=40,span=200,shrink=0.15,wh=0.8,wt=0.08,p=1.2)
    o=f'<g>{a.body(INK)}{a.eye(AQ,0.3,0.2)}</g>'
    o+=f'<g transform="rotate(180 100 100)">{a.body(AQ)}{a.eye(INK,0.3,0.2)}</g>'
    return svg(o)
E['دوتا']=(pair(),'دو جاندار، دو رنگ؛ یعنی بیش از یک گونه')
# 8 larva + water line in squircle aqua
c=centred(0.95,R0=42,span=290,shrink=0.42,wh=0.95,wt=0.05)
E['آیکون آکوا']=(svg(squircle(AQ)+c.body(INK)+c.eye(W)),'آیکون آکوا، جاندار سرمه‌ای')
# 9 open curl, thin tail long (seahorse-ish / tadpole)
c=centred(1.25,R0=42,span=320,shrink=0.55,wh=0.9,wt=0.03,p=0.8)
E['پیچ']=(svg(c.body(INK)+c.eye(AQ,0.3,0.15)),'پیچ کامل؛ رشد از مرکز به بیرون')
json.dump(E,open('r2.json','w'),ensure_ascii=False)
html='<meta charset="utf-8"><style>@font-face{font-family:V;src:url(vazir.ttf)}body{font-family:V;direction:rtl;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:10px}div{background:#fff;border:1px solid #ddd;padding:10px}svg{width:100%}</style>'+''.join(f'<div>{v}<br>{i+1}. {k}</div>' for i,(k,(v,c)) in enumerate(E.items()))
open('g4.html','w').write(html)
