import math, json
INK='#0B1220'; AQ='#09B7DC'; W='#FFFFFF'; DEEP='#0A3A52'
def do_rel(h):
    # relative dissolved oxygen 0..1: min at 06:00, max at 15:00; 15h decline, 9h rise
    h%=24
    if 6<=h<=15: return 0.5-0.5*math.cos(math.pi*(h-6)/9)
    d=(h-15)%24
    return 0.5+0.5*math.cos(math.pi*d/15)
def f(x): return f"{x:.2f}".rstrip('0').rstrip('.')
def wave_path(x_right, width, y_top, amp, start_h=21, n=97):
    # RTL: time runs right->left over 24h; sample and build smooth cubic path (Catmull-Rom)
    pts=[]
    for i in range(n):
        t=i/(n-1); h=start_h+24*t
        pts.append((x_right-width*t, y_top+amp*(1-do_rel(h))))
    d=f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(len(pts)-1):
        p0=pts[max(i-1,0)];p1=pts[i];p2=pts[i+1];p3=pts[min(i+2,len(pts)-1)]
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f" C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d, pts
# ---------- Concept A: آ = staff gauge + 24h oxygen curve ----------
def conceptA(alef='#0B1220', madda='#09B7DC', W_=89, guides=False, cut=True):
    S=13; A=34; gap=8; alefW=21; alefH=89
    # valley at 37.5% from right sits over alef centre
    cx=72; xr=cx+0.375*W_
    d,pts=wave_path(xr, W_, S/2, A)
    top=S+A+gap  # 55
    if cut:  # nib-cut head: slanted top, 8 units drop (=gap)
        al=f"M{f(cx-alefW/2)} {f(top+gap)} L{f(cx+alefW/2)} {f(top)} L{f(cx+alefW/2)} 144 L{f(cx-alefW/2)} 144 Z"
    else:
        al=f"M{f(cx-alefW/2)} {f(top)} h{alefW} V144 h{-alefW} Z"
    g=f'<path d="{al}" fill="{alef}"/><path d="{d}" fill="none" stroke="{madda}" stroke-width="{S}" stroke-linecap="round"/>'
    return g
# ---------- Concept B: polar oxygen drop ----------
def conceptB(fill='#09B7DC', core='#0B1220', R0=30, k=34, rot=0):
    pts=[]
    n=240
    for i in range(n):
        h=24*i/n
        th=math.radians(h/24*360 - 90 + rot)  # 00:00 at top, clockwise
        r=R0+k*do_rel(h)
        pts.append((72+r*math.cos(th),72+r*math.sin(th)))
    d="M"+" L".join(f"{f(x)} {f(y)}" for x,y in pts)+"Z"
    return d
# ---------- Concept C: shrimp-curl made of growing segments = cycle progress ring ----------
def conceptC(col='#0B1220', acc='#09B7DC', nseg=6, gapdeg=7, sweep=300, start=-60, r_in0=30, g=1.10, t0=10, tg=1.16, acc_last=True):
    out=[]
    ang=start
    segsw=(sweep-gapdeg*(nseg-1))/nseg
    for i in range(nseg):
        a0=math.radians(ang); a1=math.radians(ang+segsw)
        t=t0*tg**i; ri=r_in0*(1.0+0.0*i); ro=ri+t
        # annular sector
        def P(r,a): return (72+r*math.cos(a),72+r*math.sin(a))
        p1=P(ro,a0);p2=P(ro,a1);p3=P(ri,a1);p4=P(ri,a0)
        large=1 if segsw>180 else 0
        dd=f"M{f(p1[0])} {f(p1[1])} A{f(ro)} {f(ro)} 0 {large} 1 {f(p2[0])} {f(p2[1])} L{f(p3[0])} {f(p3[1])} A{f(ri)} {f(ri)} 0 {large} 0 {f(p4[0])} {f(p4[1])} Z"
        c = acc if (acc_last and i==nseg-1) else col
        out.append(f'<path d="{dd}" fill="{c}"/>')
        ang+=segsw+gapdeg
    return ''.join(out)
def svg(inner, vb="0 0 144 144", bg=None, size=240):
    b=f'<rect x="-1000" y="-1000" width="3000" height="3000" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{size}" height="{size}">{b}{inner}</svg>'
if __name__=='__main__':
    cells=[]
    for W_ in (55,89):
        for cut in (True,False):
            cells.append((f"A W{W_} cut{cut}", svg(conceptA(W_=W_,cut=cut),vb="0 -8 144 160")))
    for R0,k in ((26,38),(34,30),(20,46)):
        cells.append((f"B R0{R0} k{k}", svg(f'<path d="{conceptB(R0=R0,k=k)}" fill="{AQ}"/><circle cx="72" cy="72" r="8" fill="{INK}"/>')))
    cells.append(("C base", svg(conceptC())))
    cells.append(("C grow", svg(conceptC(t0=7,tg=1.32))))
    html='<body style="margin:10px;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:12px">'+''.join(f'<div style="border:1px solid #ccc;padding:6px">{s}<br>{n}</div>' for n,s in cells)
    open('sk1.html','w').write(html)
