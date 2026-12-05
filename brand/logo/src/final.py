import math, json
from gen import wave_path, do_rel, f, INK, AQ, W
from word import contours
INKV='var(--mk-ink)'; AQV='var(--mk-aq)'
# ---------------- Route A mark (grid units) ----------------
S=13; AMP=21; GAP=8; ALW=21; ALH=89; WW=55; CUT=8
def markA(alef='currentColor', madda=AQ, ox=0, oy=0):
    cx=ox+ALW/2+0.375*WW  # place so the madda's right end sits at x=ox+WW*.375+ALW/2 ... computed below
    cx=ox+WW*0.625+S/2    # left cap at ox
    xr=cx+0.375*WW
    d,pts=wave_path(xr, WW, oy+S/2+0, AMP)
    top=oy+S+AMP+GAP
    al=f"M{f(cx-ALW/2)} {f(top+CUT)} L{f(cx+ALW/2)} {f(top)} L{f(cx+ALW/2)} {f(top+ALH)} L{f(cx-ALW/2)} {f(top+ALH)} Z"
    return f'<path d="{al}" fill="{alef}"/><path d="{d}" fill="none" stroke="{madda}" stroke-width="{S}" stroke-linecap="round"/>', (WW+S, S+AMP+GAP+ALH), cx, pts, top
MW,MH=WW+S, S+AMP+GAP+ALH   # 102 x 131
def svgwrap(inner, vb, cls='', label=''):
    return f'<svg class="{cls}" viewBox="{vb}" role="img" aria-label="{label}" xmlns="http://www.w3.org/2000/svg">{inner}</svg>'
def A_mark(alef='currentColor', madda=AQ, pad=8, label='نشان مسیر الف'):
    g,_,_,_,_=markA(alef,madda)
    return svgwrap(g, f"{-pad} {-pad} {MW+2*pad} {MH+2*pad}", 'mk', label)
def squircle(cx,cy,r,n=5,steps=160):
    pts=[]
    for i in range(steps):
        t=2*math.pi*i/steps; c=math.cos(t); s=math.sin(t)
        pts.append((cx+r*abs(c)**(2/n)*(1 if c>=0 else -1), cy+r*abs(s)**(2/n)*(1 if s>=0 else -1)))
    return "M"+" L".join(f"{f(x)} {f(y)}" for x,y in pts)+"Z"
def A_icon(bg=INK, alef=W, madda=AQ, label='آیکون اپ، مسیر الف'):
    # 200-unit icon, mark height = 62% of icon
    sc=200*0.62/MH; g,_,_,_,_=markA(alef,madda)
    tx=100-MW*sc/2; ty=100-MH*sc/2
    return svgwrap(f'<path d="{squircle(100,100,100)}" fill="{bg}"/><g transform="translate({f(tx)} {f(ty)}) scale({f(sc)})">{g}</g>', "0 0 200 200", 'ic', label)
# ---------------- Route A construction drawing ----------------
def A_construction():
    pad=34; g,_,cx,pts,top=markA('currentColor', AQ)
    L=[]
    vb=f"{-pad-22} {-pad-12} {MW+2*pad+58} {MH+2*pad+22}"
    # unit grid
    for x in range(0,MW+1,1):
        pass
    grid=''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="{MH}" class="g{ " gm" if x%13==0 else ""}"/>' for x in range(0,MW+1,1))
    grid+=''.join(f'<line x1="0" y1="{y}" x2="{MW}" y2="{y}" class="g{ " gm" if y%13==0 else ""}"/>' for y in range(0,MH+1,1))
    # key horizontals
    keys=[(S/2,'قلهٔ عصر'),(S/2+AMP,'کف سپیده‌دم'),(S+AMP,''),(top,''),(MH,'')]
    kl=''.join(f'<line x1="-6" y1="{f(y)}" x2="{MW+6}" y2="{f(y)}" class="k"/>' for y,_ in keys)
    # valley / peak markers
    vy=min(pts,key=lambda p:-p[1]); py=min(pts,key=lambda p:p[1])
    mk=f'<circle cx="{f(vy[0])}" cy="{f(vy[1])}" r="2.2" class="pt"/><circle cx="{f(py[0])}" cy="{f(py[1])}" r="2.2" class="pt"/>'
    mk+=f'<circle cx="{f(pts[0][0])}" cy="{f(pts[0][1])}" r="1.6" class="pt2"/><circle cx="{f(pts[-1][0])}" cy="{f(pts[-1][1])}" r="1.6" class="pt2"/>'
    # time labels
    tl=f'<text x="{f(pts[0][0]+2)}" y="{f(pts[0][1]-8)}" class="t" text-anchor="middle">۲۱:۰۰</text>'
    tl+=f'<text x="{f(vy[0]+17)}" y="{f(vy[1]+11)}" class="t" text-anchor="start">۰۶:۰۰</text>'
    tl+=f'<text x="{f(py[0])}" y="{f(py[1]-9)}" class="t" text-anchor="middle">۱۵:۰۰</text>'
    tl+=f'<text x="{f(pts[-1][0]-2)}" y="{f(pts[-1][1]+12)}" class="t" text-anchor="middle">۲۱:۰۰</text>'
    # dimensions (right side, x = MW+14)
    def vdim(x,y1,y2,lab,side=1):
        return (f'<line x1="{x}" y1="{f(y1)}" x2="{x}" y2="{f(y2)}" class="dm"/><line x1="{x-2}" y1="{f(y1)}" x2="{x+2}" y2="{f(y1)}" class="dm"/><line x1="{x-2}" y1="{f(y2)}" x2="{x+2}" y2="{f(y2)}" class="dm"/>'
                f'<text x="{x+side*4}" y="{f((y1+y2)/2+2.6)}" class="d" text-anchor="{"start" if side>0 else "end"}">{lab}</text>')
    def hdim(y,x1,x2,lab):
        return (f'<line x1="{f(x1)}" y1="{y}" x2="{f(x2)}" y2="{y}" class="dm"/><line x1="{f(x1)}" y1="{y-2}" x2="{f(x1)}" y2="{y+2}" class="dm"/><line x1="{f(x2)}" y1="{y-2}" x2="{f(x2)}" y2="{y+2}" class="dm"/>'
                f'<text x="{f((x1+x2)/2)}" y="{y+8}" class="d" text-anchor="middle">{lab}</text>')
    dims=vdim(MW+12,0,S,'۱۳')+vdim(MW+24,S/2,S/2+AMP,'۲۱')+vdim(MW+36,0,S+AMP,'۳۴')+vdim(MW+12,S+AMP,top,'۸')+vdim(MW+12,top,MH,'۸۹')
    dims+=vdim(-12,top,top+CUT,'۸',-1)
    dims+=hdim(MH+10,cx-ALW/2,cx+ALW/2,'۲۱')+hdim(-30,S/2,S/2+WW,'۵۵ واحد = ۲۴ ساعت')
    # safety gap highlight
    gapr=f'<rect x="{f(cx-ALW/2)}" y="{f(S+AMP)}" width="{ALW}" height="{GAP}" class="safe"/>'
    inner=f'<g>{grid}{kl}{gapr}{g}{mk}{tl}{dims}</g>'
    return svgwrap(inner, vb, 'cons', 'گرید ساخت نشان مسیر الف با اندازه‌ها')
# ---------------- Route B: shrimp curl = cycle ring ----------------
def shrimp_paths(col='currentColor', acc=AQ, n=6, sweep=280, gap=6, r0=46, decay=0.003, t0=26, q=0.84, start=-20, today=None):
    P=lambda r,a:(r*math.cos(math.radians(a)),r*math.sin(math.radians(a)))
    rc=lambda a:r0*math.exp(-decay*(a-start))
    seg=(sweep-gap*(n-1))/n; a=start; out=[]; allp=[]
    for i in range(n):
        t0i=t0*q**i; t1i=t0*q**(i+1)
        m=24; outer=[];inner=[]
        for j in range(m+1):
            aa=a+seg*j/m; tt=t0i+(t1i-t0i)*j/m
            outer.append(P(rc(aa)+tt/2,aa)); inner.append(P(rc(aa)-tt/2,aa))
        pl=outer+inner[::-1]; allp+=pl
        c=acc if i==today else col
        out.append(('poly',pl,c)); lastt=t1i; a+=seg+gap
    aa=a-gap+6; r=rc(aa)
    for s in (-1,1):
        cx,cy=P(r+s*lastt*0.78,aa+4); h=lastt*0.58
        pl=[(cx,cy-h),(cx+h,cy),(cx,cy+h),(cx-h,cy)]; allp+=pl
        out.append(('poly',pl,acc))
    xs=[p[0] for p in allp]; ys=[p[1] for p in allp]
    bx=(min(xs),min(ys),max(xs),max(ys))
    s=''.join(f'<path d="M'+' L'.join(f"{f(x)} {f(y)}" for x,y in pl)+f'Z" fill="{c}"/>' for _,pl,c in out)
    return s,bx
def B_mark(col='currentColor', acc=AQ, pad=8, label='نشان مسیر ب'):
    s,(x0,y0,x1,y1)=shrimp_paths(col,acc)
    return svgwrap(s, f"{f(x0-pad)} {f(y0-pad)} {f(x1-x0+2*pad)} {f(y1-y0+2*pad)}", 'mk', label)
def B_icon(bg=INK,col=W,acc=AQ):
    s,(x0,y0,x1,y1)=shrimp_paths(col,acc); w=x1-x0;h=y1-y0; sc=200*0.64/max(w,h)
    return svgwrap(f'<path d="{squircle(100,100,100)}" fill="{bg}"/><g transform="translate({f(100-(x0+w/2)*sc)} {f(100-(y0+h/2)*sc)}) scale({f(sc)})">{s}</g>', "0 0 200 200",'ic','آیکون اپ، مسیر ب')
# ---------------- Wordmarks (font units, y flipped) ----------------
def wordmark(mode, ink='currentColor', acc=AQ, wght=800):
    cs,adv,upm=contours('آبزیار', wght)
    parts=[]; X0=Y0=1e9; X1=Y1=-1e9
    for p,bd,n in cs:
        x0,y0,x1,y1=bd; area=(x1-x0)*(y1-y0)
        isdot = n!='uni0622' and area<200000 and (x1-x0)>250
        ismadda = n=='uni0622' and y0>1300
        if mode=='A' and ismadda: continue
        col = acc if (mode=='C' and isdot) else ink
        parts.append(f'<path d="{p}" fill="{col}"/>')
        X0=min(X0,x0);Y0=min(Y0,y0);X1=max(X1,x1);Y1=max(Y1,y1)
    g=f'<g transform="scale(1 -1)">{"".join(parts)}</g>'
    if mode=='A':
        s=150; a=200; Wd=680; cx=3703
        d,_=wave_path(cx+0.375*Wd, Wd, -1638, a)
        g+=f'<path d="{d}" fill="none" stroke="{acc}" stroke-width="{s}" stroke-linecap="round"/>'
        Y1=max(Y1,1638+s/2); X1=max(X1,cx+0.375*Wd+s/2)
    return g,(X0,-Y1,X1-X0,Y1-Y0)
def latin(ink='currentColor', wght=600):
    cs,adv,upm=contours('Abziyar', wght)
    X0=min(b[0] for _,b,_ in cs);X1=max(b[2] for _,b,_ in cs);Y0=min(b[1] for _,b,_ in cs);Y1=max(b[3] for _,b,_ in cs)
    return f'<g transform="scale(1 -1)">'+''.join(f'<path d="{p}" fill="{ink}"/>' for p,_,_ in cs)+'</g>',(X0,-Y1,X1-X0,Y1-Y0)
def W_svg(mode, label, ink='currentColor', acc=AQ):
    g,(x,y,w,h)=wordmark(mode,ink,acc); pad=120
    return svgwrap(g, f"{f(x-pad)} {f(y-pad)} {f(w+2*pad)} {f(h+2*pad)}",'wm',label)
def lockupA(ink='currentColor', acc=AQ):
    # RTL: mark on right, Persian wordmark left of it, Latin under Persian
    g,(x,y,w,h)=wordmark('A',ink,acc); lg,(lx,ly,lw,lh)=latin(ink)
    mg,_,_,_,_=markA(ink,acc)
    # scale mark so its height = wordmark cap (alef) height ~1270+...; use h*1.05
    msc=(h*1.0)/MH
    gap=330
    mx=x+w+gap
    lsc=0.42; latin_y=y+h+260
    inner=(f'{g}<g transform="translate({f(mx)} {f(y)}) scale({f(msc)})">{mg}</g>'
           f'<g transform="translate({f(x+w-lw*lsc - lx*lsc)} {f(latin_y - ly*lsc)}) scale({lsc})">{lg}</g>')
    W_=w+gap+MW*msc; H_=h+260+lh*lsc
    pad=150
    return svgwrap(inner, f"{f(x-pad)} {f(y-pad)} {f(W_+2*pad)} {f(H_+2*pad)}",'lk','لوگوی کامل افقی مسیر الف')
out={
 'A_mark':A_mark(), 'A_mark_mono':A_mark(madda='currentColor'), 'A_icon':A_icon(), 'A_icon_light':A_icon(bg='#FFFFFF',alef=INK),
 'A_icon_aq':A_icon(bg=AQ,alef=INK,madda=W), 'A_cons':A_construction(),
 'B_mark':B_mark(), 'B_mark_mono':B_mark(acc='currentColor'), 'B_icon':B_icon(),
 'W_A':W_svg('A','لوگوتایپ مسیر الف'), 'W_C':W_svg('C','لوگوتایپ مسیر ج'), 'W_plain':W_svg('plain','لوگوتایپ ساده'),
 'W_C_mono':W_svg('C','لوگوتایپ تک‌رنگ',acc='currentColor'),
 'L_A':lockupA(),
}
json.dump(out,open('svgs.json','w'),ensure_ascii=False)
for k,v in out.items(): print(k,len(v))
