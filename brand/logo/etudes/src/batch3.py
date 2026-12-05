import math, json
from et import f, poly, dpath, svg, INK, AQ
from shrimp import Shrimp, smooth
BASE=dict(R0=48,span=250,shrink=0.30,wh=0.80,wt=0.20,th0=-70)
def centred(scale=1.0, **over):
    k=dict(BASE); k.update(over); k['R0']=k['R0']*scale
    s=Shrimp(cx=0,cy=0,**k); L,R=s.outline(); pts=L+R
    x,y=s.c(1); tx,ty,nx,ny=s.frame(1); pts.append((x+tx*s.R0*0.3,y+ty*s.R0*0.3))
    x0=min(p[0] for p in pts);x1=max(p[0] for p in pts);y0=min(p[1] for p in pts);y1=max(p[1] for p in pts)
    k['cx']=100-(x0+x1)/2; k['cy']=100-(y0+y1)/2
    return Shrimp(**k)
def seg(s,col=INK,headc=None,n=6,gap=0.022,tailc=AQ,rostrum=True):
    out=s.piece(0,s.headT-gap,headc or col,rostrum=rostrum); span=(1-s.headT)/n
    for i in range(n):
        a=s.headT+span*i; out+=s.piece(a,a+span-(gap if i<n-1 else 0),col)
    return out+(s.tail(tailc) if tailc else '')
E={}
s=centred(1.25); E['سیلوئت']=(svg(s.piece(0,1,INK,rostrum=True)+s.tail(AQ)),'یک تکه، فقط دم آکوا')
s=centred(1.25); E['بندبند']=(svg(seg(s)),'شش بند شکم میگو، جدا از هم')
s=centred(1.25,wh=0.95,wt=0.26); E['درشت']=(svg(seg(s,n=4,gap=0.035)),'بندهای کمتر و پهن‌تر، محکم و ساده')
def outline():
    s=centred(1.2); L,R=s.outline(); o=f'<path d="{dpath(L+R[::-1])}Z" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    for i in range(1,7):
        t=s.headT+(1-s.headT)*(i-1)/6; x,y=s.c(t); tx,ty,nx,ny=s.frame(t); w=s.w(t)/2
        o+=f'<path d="M{f(x+nx*w)} {f(y+ny*w)} L{f(x-nx*w)} {f(y-ny*w)}" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    return svg(o+s.tail(AQ))
E['خطی']=(outline(),'فقط خط دور، سبک و ظریف')
def bars():
    s=centred(1.25); o=''; N=30
    for i in range(N):
        t=0.02+i/(N-1)*0.96; x,y=s.c(t); tx,ty,nx,ny=s.frame(t); w=s.w(t)/2-1
        o+=f'<path d="M{f(x+nx*w)} {f(y+ny*w)} L{f(x-nx*w)} {f(y-ny*w)}" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>'
    return svg(o+s.tail(AQ))
E['میله‌ها']=(bars(),'میگو از میله‌های نمودار ساخته شده؛ داده')
def ant():
    s=centred(1.0); o=seg(s); x,y=s.c(0); tx,ty,nx,ny=s.frame(0); w=s.w(0)/2
    for R,w0,d in ((84,3.2,0),(76,2.2,6)):
        pts=[(x+nx*w*0.6,y+ny*w*0.6)]
        for i in range(1,101):
            th=-80-250*i/100; rr=R*(1-0.1*i/100)
            pts.append((100+rr*math.cos(math.radians(th)),100+rr*math.sin(math.radians(th))))
        o+=f'<path d="{dpath(pts)}" fill="none" stroke="{AQ}" stroke-width="{w0}" stroke-linecap="round"/>'
    return svg(o)
E['شاخک']=(ant(),'شاخک‌ها دور میگو دایره می‌سازند؛ استخر')
s=centred(1.0); E['دایره']=(svg(f'<circle cx="100" cy="100" r="88" fill="{INK}"/>'+seg(s,col='#FFFFFF')),'میگوی سفید در دایرهٔ سرمه‌ای')
def sqc(fill):
    n=5; pts=[]
    for i in range(160):
        t=2*math.pi*i/160; c=math.cos(t); s_=math.sin(t)
        pts.append((100+96*abs(c)**(2/n)*(1 if c>=0 else -1),100+96*abs(s_)**(2/n)*(1 if s_>=0 else -1)))
    return poly(pts,fill)
s=centred(1.0); E['آیکون']=(svg(sqc(INK)+s.piece(0,1,'#FFFFFF',rostrum=True)+s.tail(AQ)),'آیکون اپ، سیلوئت روی سرمه‌ای')
s=centred(1.25); E['دورنگ']=(svg(seg(s,headc=AQ,tailc=INK)),'سر آکوا، بدن سرمه‌ای')
def dots():
    s=centred(1.25); o=''; N=9
    for i in range(N):
        t=i/(N-1)*0.97; x,y=s.c(t); h=s.w(t)*0.48
        o+=poly([(x,y-h),(x+h,y),(x,y+h),(x-h,y)],AQ if i==N-1 else INK)
    return svg(o)
E['نقطه‌ها']=(dots(),'نقطه‌های لوزی خط فارسی، از ریز تا درشت')
def minimal():
    s=centred(1.25,wh=0.62,wt=0.30); o=s.piece(0,1,INK)
    x,y=s.c(0.1); tx,ty,nx,ny=s.frame(0.1)
    o+=f'<circle cx="{f(x+nx*s.w(.1)*0.05)}" cy="{f(y+ny*s.w(.1)*0.05)}" r="6.5" fill="{AQ}"/>'
    return svg(o)
E['چشم']=(minimal(),'خیلی ساده: یک خم و یک چشم آکوا')
def geo():
    s=centred(1.25); o=''; n=7; span=1/n
    for i in range(n):
        a=i*span; t=a+span/2; x,y=s.c(t)
        L,R=s.band(a+0.012,a+span-0.012,30)
        # flatten: use constant width per segment
        w=s.w(t)
        pts=[s.c(a+0.012+(span-0.024)*k/30) for k in range(31)]
        o+=f'<path d="{dpath(pts)}" fill="none" stroke="{AQ if i==0 else INK}" stroke-width="{f(w)}"/>'
    return svg(o)
E['پله‌ای']=(geo(),'هر بند یک ضخامت ثابت؛ مثل نمودار رشد پله‌ای')
json.dump(E,open('b3.json','w'),ensure_ascii=False)
html='<meta charset="utf-8"><style>@font-face{font-family:V;src:url(vazir.ttf)}body{font-family:V;direction:rtl;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px}div{background:#fff;border:1px solid #ddd;padding:10px}svg{width:100%}</style>'+''.join(f'<div>{v}<br>{i+1}. {k}</div>' for i,(k,(v,c)) in enumerate(E.items()))
open('grid3.html','w').write(html)
