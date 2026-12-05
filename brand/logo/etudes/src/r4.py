import math, json, sys
sys.path.insert(0,'.')
from drop import *
def scaled(d_fn, s, cx, cy):  # helper not used
    pass
def shape(q=150, ro=PHI, ri=1/PHI):
    d,g=boteh(ro,ri,q); return d,g
def bbox(g):
    import math
    pts=[]
    def arc(c,r,p1,p2,ccw):
        a1=math.atan2(p1[1]-c[1],p1[0]-c[0]); a2=math.atan2(p2[1]-c[1],p2[0]-c[0])
        if ccw:  # screen counter-clockwise = decreasing angle in y-down coords
            while a2>a1: a2-=2*math.pi
        else:
            while a2<a1: a2+=2*math.pi
        for i in range(201):
            a=a1+(a2-a1)*i/200; pts.append((c[0]+r*math.cos(a),c[1]+r*math.sin(a)))
    arc(g['co'],g['ro'],g['P0'],g['T'],True); arc(g['ci'],g['ri'],g['T'],g['Q'],False); arc((0,0),1,g['Q'],g['P0'],True)
    return min(p[0] for p in pts),min(p[1] for p in pts),max(p[0] for p in pts),max(p[1] for p in pts)
def _old_bbox(g):
    # approx bbox: head circle + tip + Co arc top
    xs=[-1,1,g['T'][0]]; ys=[1,g['T'][1]]
    co=g['co']; ro=g['ro']
    # top of Co if within arc
    ys.append(min(g['T'][1], co[1]-ro if co[0]>g['T'][0] else g['T'][1]))
    return min(xs),min(ys),max(xs),max(ys)
def place(q=150,size=200,frac=0.66):
    d,g=shape(q); x0,y0,x1,y1=bbox(g); sc=size*frac/max(x1-x0,y1-y0)
    tx=size/2-(x0+x1)/2*sc; ty=size/2-(y0+y1)/2*sc
    return d,g,f'translate({f(tx)} {f(ty)}) scale({f(sc)})',sc
def mark(q=150,body=INK,eye=AQ,eyemode='center',inner=False,size=200,frac=0.66,bg=None):
    d,g,tr,sc=place(q,size,frac)
    o=f'<g transform="{tr}"><path d="{d}" fill="{body}"/>'
    if inner:
        # inner echo: same paisley scaled by 1/φ about head centre, as a line in eye colour
        o+=f'<path d="{d}" transform="scale({f(1/PHI)})" fill="none" stroke="{eye}" stroke-width="{f(0.09)}"/>'
    if eyemode=='center': o+=f'<circle cx="0" cy="0" r="{f(PHI**-2)}" fill="{eye}"/>'
    elif eyemode=='front':
        r=PHI**-3; a=math.radians(200); dd=PHI**-2
        o+=f'<circle cx="{f(dd*math.cos(a))}" cy="{f(-dd*math.sin(a))}" r="{f(r)}" fill="{eye}"/>'
    elif eyemode=='ring':
        o+=f'<circle cx="0" cy="0" r="{f(PHI**-2)}" fill="none" stroke="{eye}" stroke-width="{f(PHI**-4)}"/>'
    o+='</g>'
    b=f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ''
    return b+o
def cons(q=150):
    d,g,tr,sc=place(q,200,0.50)
    sw=1/sc
    o=f'<g transform="{tr}">'
    for c,r,lab in (((0,0),1,'1'),(g['co'],g['ro'],'φ'),(g['ci'],g['ri'],'1/φ')):
        o+=f'<circle cx="{f(c[0])}" cy="{f(c[1])}" r="{f(r)}" fill="none" stroke="{AQ}" stroke-width="{f(sw*0.8)}"/>'
        o+=f'<circle cx="{f(c[0])}" cy="{f(c[1])}" r="{f(sw*1.6)}" fill="{AQ}"/>'
        o+=f'<text text-anchor="middle" x="{f(c[0])}" y="{f(c[1]+r+sw*11)}" font-size="{f(sw*9)}" fill="#027493" style="font-family:Vazirmatn,sans-serif;direction:ltr;unicode-bidi:isolate">r = {lab}</text>'
    o+=f'<path d="{d}" fill="{INK}" fill-opacity=".12" stroke="{INK}" stroke-width="{f(sw*1.1)}"/>'
    o+=f'<circle cx="0" cy="0" r="{f(PHI**-2)}" fill="none" stroke="{INK}" stroke-width="{f(sw*0.8)}" stroke-dasharray="{f(sw*2)} {f(sw*2)}"/>'
    for p in (g['P0'],g['Q'],g['T']):
        o+=f'<circle cx="{f(p[0])}" cy="{f(p[1])}" r="{f(sw*2.4)}" fill="#fff" stroke="{INK}" stroke-width="{f(sw*0.9)}"/>'
    o+='</g>'
    return o
def squircle(fill,r=96):
    n=5; pts=[]
    for i in range(200):
        t=2*math.pi*i/200; c=math.cos(t); s_=math.sin(t)
        pts.append((100+r*abs(c)**(2/n)*(1 if c>=0 else -1),100+r*abs(s_)**(2/n)*(1 if s_>=0 else -1)))
    return '<path d="M'+' L'.join(f"{f(x)} {f(y)}" for x,y in pts)+f'Z" fill="{fill}"/>'
V="0 0 200 200"
E=[]
E.append(('a','چشم وسط',svg(mark(),V)))
E.append(('b','چشم کوچک جلو',svg(mark(eyemode='front'),V)))
E.append(('c','چشم حلقه‌ای',svg(mark(eyemode='ring'),V)))
E.append(('e','نوک کم‌خم‌تر',svg(mark(q=135),V)))
E.append(('cons','ساخت: سه دایرهٔ مماس با شعاع ۱، φ و ۱/φ',svg(cons(),V)))
E.append(('dark','روی سرمه‌ای',svg(mark(body=W,bg=INK),V)))
E.append(('icon','آیکون اپ',svg(squircle(INK)+mark(body=W,frac=0.56),V)))
json.dump(E,open('r4.json','w'),ensure_ascii=False)
open('g.html','w').write('<meta charset="utf-8"><style>@font-face{font-family:Vazirmatn;src:url(vazir.ttf)}body{font-family:Vazirmatn;direction:rtl;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px}div{background:#fff;border:1px solid #ddd;padding:10px}svg{width:100%}</style>'+''.join(f'<div>{v}<br>{n}</div>' for k,n,v in E))
