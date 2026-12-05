import math, json, sys
sys.path.insert(0,'.')
from boteh import *
from word import contours
ROT=110
def M(T=1.0,k=2,body=INK,eye=AQ,size=200,frac=0.64,rot=ROT):
    return mark(T,k,rot=rot,body=body,eye=eye,size=size,frac=frac)
def squircle(fill,r=96):
    n=5; pts=[]
    for i in range(200):
        t=2*math.pi*i/200; c=math.cos(t); s_=math.sin(t)
        pts.append((100+r*abs(c)**(2/n)*(1 if c>=0 else -1),100+r*abs(s_)**(2/n)*(1 if s_>=0 else -1)))
    return '<path d="M'+' L'.join(f"{f(x)} {f(y)}" for x,y in pts)+f'Z" fill="{fill}"/>'
def construction():
    shape,(hx,hy,hr),er,sp,th0=build(1.0,2)
    g,tp,sc=place(shape,None,200,0.46,ROT)
    o=''
    pole=tp((0,0))
    o+=f'<text x="100" y="196" font-size="7" text-anchor="middle" fill="#525D6C" style="font-family:Vazirmatn,sans-serif;direction:rtl">هر ربع دور، اندازه × φ</text>'
    # φ circles
    for n in range(0,5):
        r=100*PHI**-n*sc
        o+=f'<circle cx="{f(pole[0])}" cy="{f(pole[1])}" r="{f(r)}" fill="none" stroke="{AQ}" stroke-width=".45" stroke-opacity=".75"/>'
    for q in range(4):
        th=-q*math.pi/2; e=tp((100*math.cos(th)*1.05,100*math.sin(th)*1.05))
        o+=f'<line x1="{f(pole[0])}" y1="{f(pole[1])}" x2="{f(e[0])}" y2="{f(e[1])}" stroke="{AQ}" stroke-width=".45" stroke-opacity=".75"/>'
    o+=f'<path d="{geom_path(g)}" fill="{INK}" fill-opacity=".10" stroke="{INK}" stroke-width=".6"/>'
    # spirals (outer & inner) as thin lines, full turns for context
    for scl in (1,PHI**-2):
        pts=[tp(sp(-2.2*math.pi*(1-i/300),scl)) for i in range(301)]
        o+='<path d="M'+' L'.join(f"{f(x)} {f(y)}" for x,y in pts)+f'" fill="none" stroke="{INK}" stroke-width=".5" stroke-dasharray="1.6 1.2"/>'
    h=tp((hx,hy))
    o+=f'<circle cx="{f(h[0])}" cy="{f(h[1])}" r="{f(hr*sc)}" fill="none" stroke="#C21F3A" stroke-width=".6"/>'
    o+=f'<circle cx="{f(h[0])}" cy="{f(h[1])}" r="{f(er*sc)}" fill="{AQ}"/>'
    o+=f'<circle cx="{f(pole[0])}" cy="{f(pole[1])}" r="1.2" fill="{INK}"/>'
    return svg(o)
def lockup(dark=False):
    ink='#FFFFFF' if dark else INK
    cs,adv,upm=contours('آبزیار',800)
    X0=min(b[0] for _,b,_ in cs);X1=max(b[2] for _,b,_ in cs);Y0=min(b[1] for _,b,_ in cs);Y1=max(b[3] for _,b,_ in cs)
    # wordmark cap height (alef 0..1270) ; mark height = cap × φ
    cap=1270; mh=180; sc=(mh/PHI)/cap
    wm=''.join(f'<path d="{p}" fill="{ink}"/>' for p,_,_ in cs)
    ww=(X1-X0)*sc; gap=mh/PHI**2
    base=40+mh*0.70
    m=mark(1.0,2,rot=ROT,body=ink,eye=AQ,size=mh,frac=1.0)
    W_=20+ww+gap+mh+20
    bg=f'<rect width="100%" height="100%" fill="{INK}"/>' if dark else ''
    inner=bg+f'<g transform="translate({f(20-X0*sc)} {f(base)}) scale({f(sc)} {f(-sc)})">{wm}</g><g transform="translate({f(20+ww+gap)} {f(base-cap*sc*0.5-mh/2)})">{m}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W_)} {f(mh+80)}">{inner}</svg>'
E=[]
E.append(('mark','نشان: بته‌جقه‌ای که آبزی است',svg(M())))
E.append(('cons','ساخت با نسبت طلایی',construction()))
E.append(('dark','روی سرمه‌ای',svg(f'<rect width="200" height="200" fill="{INK}"/>'+M(body=W))))
E.append(('icon','آیکون اپ',svg(squircle(INK)+M(body=W,frac=0.56))))
E.append(('slim','نسخهٔ باریک‌تر (پهنا ÷φ¹٫⁵، یک‌وربع دور)',svg(mark(1.25,1.5,rot=ROT))))
E.append(('full','نسخهٔ پرتر (پهنا ÷φ²٫⁵، سه‌ربع دور)',svg(mark(0.75,2.5,rot=ROT))))
E.append(('lock','کنار نام؛ ارتفاع نشان = ارتفاع الف × φ',lockup()))
E.append(('lockd','کنار نام، روی سرمه‌ای',lockup(True)))
json.dump(E,open('r3.json','w'),ensure_ascii=False)
html='<meta charset="utf-8"><style>@font-face{font-family:V;src:url(vazir.ttf)}body{font-family:V;direction:rtl;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px}div{background:#fff;border:1px solid #ddd;padding:10px}svg{width:100%}</style>'+''.join(f'<div>{v}<br>{n}</div>' for k,n,v in E)
open('g.html','w').write(html)
