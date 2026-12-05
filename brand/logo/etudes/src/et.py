import math
INK='#0B1220'; AQ='#09B7DC'
def f(v): return f"{v:.2f}".rstrip('0').rstrip('.')
def poly(pts,fill): return f'<path d="M'+' L'.join(f"{f(x)} {f(y)}" for x,y in pts)+f'Z" fill="{fill}"/>'
def dpath(pts): return 'M'+' L'.join(f"{f(x)} {f(y)}" for x,y in pts)
def curve(fn,t0,t1,n=200): return [fn(t0+(t1-t0)*i/n) for i in range(n+1)]
def normals(pts):
    out=[]
    for i in range(len(pts)):
        a=pts[max(i-1,0)];b=pts[min(i+1,len(pts)-1)]
        dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy) or 1
        out.append((-dy/L,dx/L,dx/L,dy/L))
    return out
def taper(pts,ws,fill,head_tip=0,tail_tip=0):
    ns=normals(pts); L=[];R=[]
    for (x,y),w,(nx,ny,tx,ty) in zip(pts,ws,ns):
        L.append((x+nx*w/2,y+ny*w/2)); R.append((x-nx*w/2,y-ny*w/2))
    seq=L[:]
    if tail_tip:
        x,y=pts[-1];_,_,tx,ty=ns[-1]; seq.append((x+tx*tail_tip,y+ty*tail_tip))
    seq+=R[::-1]
    if head_tip:
        x,y=pts[0];_,_,tx,ty=ns[0]; seq.append((x-tx*head_tip,y-ty*head_tip))
    return poly(seq,fill)
# log spiral: theta in degrees; head at th0 (outer), going clockwise inward
def spiral(cx,cy,r0,b,th0):
    return lambda th:(cx+r0*math.exp(-b*math.radians(th-th0))*math.cos(math.radians(th)), cy+r0*math.exp(-b*math.radians(th-th0))*math.sin(math.radians(th)))
def rad(r0,b,th0): return lambda th:r0*math.exp(-b*math.radians(th-th0))
def svg(inner,vb="0 0 200 200"): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{inner}</svg>'
E={}
# 1 قلم: one calligraphic stroke
def e1():
    th0,th1=-40,265; sp=spiral(100,104,66,0.30,th0); r=rad(66,0.30,th0)
    pts=curve(sp,th0,th1); ws=[30*(r(th0+(th1-th0)*i/200)/66)**1.5 for i in range(201)]
    s=taper(pts,ws,INK,head_tip=14,tail_tip=3)
    # tail fan
    x,y=pts[-1]; ns=normals(pts)[-1]; tx,ty=ns[2],ns[3]
    for a in (-38,38):
        c,s_=math.cos(math.radians(a)),math.sin(math.radians(a)); dx,dy=tx*c-ty*s_,tx*s_+ty*c
        seg=[(x+dx*k,y+dy*k) for k in range(0,15)]
        s+=taper(seg,[5-0.3*k for k in range(15)],AQ,tail_tip=2)
    return svg(s)
E['قلم']=e1()
# 2 بندبند: segmented refined
def seg_spiral(n=6,gap=5,th0=-40,th1=250,r0=66,b=0.3,w0=34,p=1.4,col=INK,acc=None,cx=100,cy=104,head=True,tail=True):
    sp=spiral(cx,cy,r0,b,th0); r=rad(r0,b,th0); out=''
    span=(th1-th0-gap*(n-1))/n; a=th0
    for i in range(n):
        pts=curve(sp,a,a+span,60); ws=[w0*(r(a+span*j/60)/r0)**p for j in range(61)]
        out+=taper(pts,ws,acc if (acc and i==0) else col,head_tip=(12 if (head and i==0) else 0))
        a+=span+gap
    if tail:
        x,y=sp(th1); x0,y0=sp(th1-2); tx,ty=x-x0,y-y0; L=math.hypot(tx,ty); tx,ty=tx/L,ty/L
        for ang in (-35,35):
            c,s_=math.cos(math.radians(ang)),math.sin(math.radians(ang)); dx,dy=tx*c-ty*s_,tx*s_+ty*c
            seg=[(x+dx*(k+4),y+dy*(k+4)) for k in range(13)]
            out+=taper(seg,[6-0.4*k for k in range(13)],AQ if not acc else col,tail_tip=2)
    return out
E['بندبند']=svg(seg_spiral())
# 3 شاخک: segmented body + antennae closing the circle
def e3():
    s=seg_spiral(n=5,gap=6,r0=56,w0=30,cx=100,cy=108)
    sp=spiral(100,108,56,0.3,-40); hx,hy=sp(-40)
    # antennae: arcs from head sweeping counter-clockwise around top
    for R,w in ((84,3.2),(76,2.2)):
        pts=[]
        for i in range(121):
            th=-48-250*i/120
            rr=R*(1-0.08*i/120)
            pts.append((100+rr*math.cos(math.radians(th)),108+rr*math.sin(math.radians(th))))
        pts=[(hx+4,hy-6)]+pts
        s+=taper(pts,[w*(1-0.75*i/len(pts)) for i in range(len(pts))],AQ,tail_tip=1)
    return svg(s)
E['شاخک']=e3()
# 4 موج‌ها: nested arcs
def e4():
    s=''
    for i,(R,w,a0,a1) in enumerate(((70,14,-30,200),(52,12,-20,170),(36,10,-5,140),(22,8,20,110))):
        pts=[(100+R*math.cos(math.radians(t)),110+R*math.sin(math.radians(t))) for t in [a0+(a1-a0)*k/80 for k in range(81)]]
        s+=f'<path d="{dpath(pts)}" fill="none" stroke="{AQ if i==3 else INK}" stroke-width="{w}" stroke-linecap="round"/>'
    return svg(s)
E['موج‌ها']=e4()
# 5 نقطه‌ها: rhombic dots along spiral
def e5():
    th0,th1=-40,300; sp=spiral(100,104,68,0.28,th0); r=rad(68,0.28,th0); s=''
    n=13
    for i in range(n):
        th=th0+(th1-th0)*i/(n-1); x,y=sp(th); h=13*(r(th)/68)**1.2
        col=AQ if i==0 else INK
        s+=poly([(x,y-h),(x+h,y),(x,y+h),(x-h,y)],col)
    return svg(s)
E['نقطه‌ها']=e5()
# 6 ماه: negative space in a circle
def e6():
    body=seg_spiral(n=6,gap=6,r0=50,w0=26,col='#FFFFFF',cx=100,cy=102)
    return svg(f'<circle cx="100" cy="100" r="82" fill="{INK}"/>{body.replace(AQ,AQ)}')
E['ماه']=e6()
# 7 فیبوناچی: quarter arcs, square cuts
def e7():
    s=''; fib=[8,13,21,34,55]; cx,cy=100,100
    # golden-like spiral of quarter arcs: build arcs with decreasing radius, rotating 90 each
    x,y=150,100; ang=-90; Rs=[60,38,24,15]; ws=[26,18,12,8]
    ox,oy=100,100
    pts_all=[]
    centers=[(100,100)]
    cxp,cyp=96,104
    a=-60
    for i,(R,w) in enumerate(zip(Rs,ws)):
        a0=a; a1=a+86
        pts=[(cxp+R*math.cos(math.radians(t)),cyp+R*math.sin(math.radians(t))) for t in [a0+(a1-a0)*k/40 for k in range(41)]]
        s+=f'<path d="{dpath(pts)}" fill="none" stroke="{AQ if i==0 else INK}" stroke-width="{w}" stroke-linecap="butt"/>'
        # next centre shifts toward so arcs connect
        ex,ey=pts[-1]; nR=Rs[i+1] if i+1<len(Rs) else 0
        a=a1+4
        cxp=ex-nR*math.cos(math.radians(a)); cyp=ey-nR*math.sin(math.radians(a))
    return svg(s)
E['فیبوناچی']=e7()
# 8 تک‌خط: monoline continuous
def e8():
    th0,th1=-40,330; sp=spiral(100,106,62,0.25,th0)
    pts=curve(sp,th0,th1)
    s=f'<path d="{dpath(pts)}" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    hx,hy=sp(th0)
    ant=[(hx-2+ k*1.2, hy-4 - 60*math.sin(math.radians(k*1.6))) for k in range(0,60)]
    ant=[(hx+ (60*math.sin(math.radians(k*3)))*-1, hy - k*1.3) for k in range(0,1)]
    # antenna: a gentle arc up-left from head
    a=[(hx+ R*math.cos(math.radians(t))-R*math.cos(math.radians(-20)), hy+R*math.sin(math.radians(t))-R*math.sin(math.radians(-20))) for R in [90] for t in [-20-1.1*k for k in range(60)]]
    s+=f'<path d="{dpath(a)}" fill="none" stroke="{AQ}" stroke-width="4" stroke-linecap="round"/>'
    return svg(s)
E['تک‌خط']=e8()
# 9 پولک: overlapping crescent plates
def e9():
    s=''; n=6; th0=-40; step=48; sp=spiral(100,104,62,0.30,th0); r=rad(62,0.30,th0)
    for i in reversed(range(n)):
        th=th0+step*i; x,y=sp(th); R=26*(r(th)/62)**1.1
        col=AQ if i==0 else INK
        s+=f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R+2.4)}" fill="#FFFFFF"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(R)}" fill="{col}"/>'
    return svg(s)
E['پولک']=e9()
# 10 قطره: drop with shrimp negative space
def e10():
    drop='M100 18 C 128 60 166 92 166 128 A66 66 0 1 1 34 128 C34 92 72 60 100 18Z'
    body=seg_spiral(n=5,gap=7,r0=40,w0=20,col='#FFFFFF',cx=100,cy=130,tail=False)
    return svg(f'<path d="{drop}" fill="{AQ}"/>{body}')
E['قطره']=e10()
open('names.txt','w').write('\n'.join(E))
html='<meta charset="utf-8"><style>@font-face{font-family:V;src:url(vazir.ttf)}body{font-family:V;direction:rtl;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:10px}div{background:#fff;border:1px solid #ddd;padding:10px}svg{width:100%}</style>'+''.join(f'<div>{v}<br>{i+1}. {k}</div>' for i,(k,v) in enumerate(E.items()))
open('grid.html','w').write(html)
