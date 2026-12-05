# Abziyar mark master file: layered SVG (Illustrator / Figma / Inkscape / Affinity) + layered PDF (OCG)
import re, math, zlib, numpy as np, cairosvg, mark, arcs
from shapely.ops import unary_union
INK,AQ,MIST,WHITE='#0B1220','#09B7DC','#F5F7FA','#FFFFFF'
GUIDE='#09B7DC'; GREY='#8A94A6'
OUT='/mnt/project-files/abziyar/brand/logo/master/'
P=mark.P; S=mark.build(P); L=arcs.circles(S,P); LY=P['D'][1]; R=mark.R; PHI=mark.PHI; g=P['g']
parts=[('antenna','Antenna','ant'),('head','Head','head'),('segment-1','Body segment 1','seg1'),('segment-2','Body segment 2','seg2'),('tail','Tail fin','tail')]
D={k:arcs.geom_d(S[k],L,LY) for _,_,k in parts}; D['eye']=arcs.geom_d(S['eye'],L,LY)
U=unary_union([S[k] for _,_,k in parts]); bx=U.bounds; X=R(-1)
# artboard: origin shift so the sheet starts at 0,0
OX,OY=110,-80; W,H=1240,960
C=S['C']
nname={'body':'body · R(1)','bite':'bite · R(−1)','div':'divider · R(−1)','s1':'segment · R(0)','htop':'head top · R(4)','hbot':'head base · R(3)',
       'aout':'antenna out · R(4)','ain':'antenna in · R(5)','tailA':'fin · R(0)','tailB':'fin · R(−1)','tailC':'fin · R(−1)','tailD':'fin · R(0)'}
# ---------- drawing primitives (in mark coords) ----------
def circ_d(c,r):
    x,y=c; return f'M{x+r:.3f},{y:.3f} A{r:.3f},{r:.3f} 0 1 1 {x-r:.3f},{y:.3f} A{r:.3f},{r:.3f} 0 1 1 {x+r:.3f},{y:.3f}Z'
def rect_d(x,y,w,h): return f'M{x:.3f},{y:.3f} L{x+w:.3f},{y:.3f} L{x+w:.3f},{y+h:.3f} L{x:.3f},{y+h:.3f}Z'
def line_d(a,b): return f'M{a[0]:.3f},{a[1]:.3f} L{b[0]:.3f},{b[1]:.3f}'
# item: dict(kind='path'|'text', d, fill, stroke, sw, dash, op, txt, x, y, size, anchor)
def path(d,fill=None,stroke=None,sw=1,dash=None,op=1.0,name=None): return dict(kind='path',d=d,fill=fill,stroke=stroke,sw=sw,dash=dash,op=op,name=name)
def text(x,y,t,size=11,fill=GREY,anchor='start',weight='normal'): return dict(kind='text',x=x,y=y,txt=t,size=size,fill=fill,anchor=anchor,weight=weight)
# ---------- layers (top-level order = bottom to top) ----------
layers=[]
def layer(id,label,items=None,subs=None,locked=False,visible=True): 
    l=dict(id=id,label=label,items=items or [],subs=subs or [],locked=locked,visible=visible); return l
ax0,ay0=OX,OY
bg=layer('background','00 Background',[path(rect_d(ax0,ay0,W,H),fill=WHITE)],locked=True)
# construction circles
cons=[]
for k,(c,r) in C.items():
    if r<=0: continue
    cons.append(path(circ_d(c,r),stroke=GUIDE,sw=0.9,op=0.8,name=k))
    cons.append(path(circ_d(c,2.4),fill=GUIDE,name=k+'-centre'))
cons_l=layer('construction','02 Construction circles (golden radii)',cons,locked=True)
gaps=[path(circ_d(C['s1'][0],C['s1'][1]+g),stroke=INK,sw=0.7,dash=(4,4),op=0.5,name='s1+g'),
      path(circ_d(C['div'][0],C['div'][1]+g/2),stroke=INK,sw=0.7,dash=(4,4),op=0.5,name='div+g/2'),
      path(circ_d(C['div'][0],C['div'][1]-g/2),stroke=INK,sw=0.7,dash=(4,4),op=0.5,name='div-g/2'),
      path(line_d((C['div'][0][0]-160,LY),(C['div'][0][0]+40,LY)),stroke=INK,sw=0.7,dash=(4,4),op=0.5,name='divider line')]
gaps_l=layer('gaps','03 Gap offsets (g = R(−8))',gaps,locked=True)
# root / key points
pts=[]
root=C['root'][0]; pts.append(path(circ_d(root,3.2),fill=INK,name='tail root'))
pts_l=layer('keypoints','04 Key points',pts,locked=True)
# clear space
cs=[path(rect_d(bx[0]-X,bx[1]-X,bx[2]-bx[0]+2*X,bx[3]-bx[1]+2*X),stroke='#E5484D',sw=0.8,dash=(6,4),name='clear space'),
    path(rect_d(bx[0],bx[1],bx[2]-bx[0],bx[3]-bx[1]),stroke='#E5484D',sw=0.5,op=0.6,name='mark bounds'),
    text(bx[0]-X,bx[1]-X-6,'clear space = X = R(−1) (bite radius)',9,'#E5484D')]
cs_l=layer('clear-space','05 Clear space',cs,locked=True,visible=False)
# mark with sub-layers
subs=[layer(i,lab,[path(D[k],fill=INK,name=i)]) for i,lab,k in parts]
subs.append(layer('eye','Eye (aqua)',[path(D['eye'],fill=AQ,name='eye')]))
mark_l=layer('mark','01 MARK (artwork)',subs=subs)
# labels: numbered centres + tables in the side column
order_=[('htop','head top',4),('hbot','head base',3),('aout','antenna outer',4),('ain','antenna inner',5),('body','body',1),('s1','segment',0),
        ('bite','bite',-1),('div','divider',-1),('tailA','fin upper, outer',0),('tailB','fin upper, inner',-1),('tailC','fin lower, inner',-1),('tailD','fin lower, outer',0)]
offs={'htop':(-16,-4),'hbot':(6,-6),'aout':(-16,12),'ain':(6,12),'body':(6,-6),'s1':(-16,-4),'bite':(-14,-6),'div':(6,-6),
      'tailA':(6,12),'tailB':(6,-6),'tailC':(6,12),'tailD':(6,-6)}
labs=[]
for i,(k,nm,n) in enumerate(order_,1):
    c=C[k][0]; o=offs[k]; q=(c[0]+o[0]+3,c[1]+o[1]-3)
    from shapely.geometry import Point as _P
    inside=U.buffer(1).contains(_P(q)) or S['eye'].contains(_P(q))
    labs.append(text(c[0]+o[0],c[1]+o[1],str(i),8.5,WHITE if inside else '#027493',weight='bold'))
labs.append(text(root[0]-62,root[1]+46,'tail root',8,INK))
labs.append(path(line_d((root[0]-30,root[1]+38),(root[0]-3,root[1]+4)),stroke=INK,sw=0.5))
lx=ax0+W-330; ly=ay0+56
fmt=lambda n:('R(0)' if n==0 else f'R({n:+d})').replace('-','−')
leg=[text(lx,ly,'ABZIYAR · MARK MASTER',15,INK,weight='bold'),
     text(lx,ly+20,'Every edge of the mark is a circle arc.',9.5,GREY),
     text(lx,ly+34,'All radii come from one golden ladder:',9.5,GREY),
     text(lx,ly+50,'R(n) = 96 · φ^(n/2)  ·  φ = 1.6180',10,INK,weight='bold'),
     text(lx,ly+64,'2 steps = ×φ  ·  1 step = ×√φ',9.5,GREY),
     text(lx,ly+96,'GOLDEN LADDER',9,INK,weight='bold')]
yy=ly+116
for n,use in [(5,'antenna inner'),(4,'head top · antenna outer'),(3,'head base'),(1,'body'),(0,'segment · fin outer'),(-1,'bite · divider · fin inner · X'),(-7,'eye'),(-8,'gap g')]:
    leg+= [text(lx,yy,fmt(n),10,INK,weight='bold'),text(lx+46,yy,f'{R(n):.3f}',10,INK),text(lx+108,yy,use,9,GREY)]; yy+=18
yy+=18; leg.append(text(lx,yy,'CONSTRUCTION CIRCLES',9,INK,weight='bold')); yy+=20
for i,(k,nm,n) in enumerate(order_,1):
    leg+= [text(lx,yy,str(i),9.5,'#027493',weight='bold'),text(lx+22,yy,nm,9.5,INK),text(lx+150,yy,fmt(n),9.5,GREY)]; yy+=16
yy+=18; leg.append(text(lx,yy,'RULES',9,INK,weight='bold')); yy+=20
for t_ in ['All gaps equal g = R(−8) = 14.006','Tail: two mirror leaves from one root (where body meets bite)',
           'Head: overlap of head top and head base, cut by segment + g','Clear space X = R(−1) on every side',
           'Colour: ink #0B1220 · aqua #09B7DC (eye only)','Min. size 32 px / 10 mm; below that use the small version']:
    leg.append(text(lx,yy,t_,9,GREY)); yy+=15
labs_l=layer('annotations','06 Annotations',labs+leg,locked=True)
ladder_l=None
layers=[bg,mark_l,cons_l,gaps_l,pts_l,cs_l,labs_l]
# ---------------- SVG writer ----------------
def esc(s): return s.replace('&','&amp;').replace('<','&lt;')
def svg_item(it):
    if it['kind']=='path':
        a=[f'd="{it["d"]}"',f'fill="{it["fill"] or "none"}"']
        if it['stroke']: a+= [f'stroke="{it["stroke"]}"',f'stroke-width="{it["sw"]}"']
        if it['dash']: a.append(f'stroke-dasharray="{it["dash"][0]} {it["dash"][1]}"')
        if it['op']<1: a.append(f'opacity="{it["op"]}"')
        if it.get('name'): a.insert(0,f'id="{re.sub("[^A-Za-z0-9_-]","_",it["name"])}"')
        return '<path '+' '.join(a)+'/>'
    fw=' font-weight="700"' if it['weight']=='bold' else ''
    return f'<text x="{it["x"]:.2f}" y="{it["y"]:.2f}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="{it["size"]}"{fw} fill="{it["fill"]}" text-anchor="{it["anchor"]}">{esc(it["txt"])}</text>'
seen=set()
def svg_layer(l):
    st='' if l['visible'] else ' style="display:none"'
    lk=' sodipodi:insensitive="true"' if l['locked'] else ''
    inner=''.join(svg_item(i) for i in l['items'])+''.join(svg_layer(s) for s in l['subs'])
    return f'<g id="{l["id"]}" inkscape:groupmode="layer" inkscape:label="{esc(l["label"])}" data-name="{esc(l["label"])}"{lk}{st}>{inner}</g>'
def svg_doc(layers):
    body=''.join(svg_layer(l) for l in layers)
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" '
            f'xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" width="{W}" height="{H}" viewBox="{OX} {OY} {W} {H}">'
            f'<title>Abziyar mark master (construction, layered)</title>{body}</svg>')
open(OUT+'abziyar-mark-master.svg','w').write(svg_doc(layers))
cairosvg.svg2png(bytestring=svg_doc(layers).encode(),write_to=OUT+'abziyar-mark-master-preview.png',output_width=W*2)
# ---------------- PDF writer with OCG layers ----------------
def arc_to_bez(x1,y1,rx,ry,phi,fa,fs,x2,y2):
    # SVG endpoint arc -> list of cubic segments (circles only: rx==ry, phi=0)
    r=rx; dx,dy=(x1-x2)/2,(y1-y2)/2; d2=dx*dx+dy*dy
    if d2>r*r: r=math.sqrt(d2)
    co=math.sqrt(max(0,(r*r-d2)/d2)) if d2>0 else 0
    if fa==fs: co=-co
    cx=co*dy+(x1+x2)/2; cy=-co*dx+(y1+y2)/2
    t1=math.atan2(y1-cy,x1-cx); t2=math.atan2(y2-cy,x2-cx); dt=t2-t1
    if fs and dt<0: dt+=2*math.pi
    if not fs and dt>0: dt-=2*math.pi
    n=max(1,int(math.ceil(abs(dt)/(math.pi/2)-1e-9))); out=[]
    for i in range(n):
        a=t1+dt*i/n; b=t1+dt*(i+1)/n; k=4/3*math.tan((b-a)/4)
        p1=(cx+r*math.cos(a)-k*r*math.sin(a),cy+r*math.sin(a)+k*r*math.cos(a))
        p2=(cx+r*math.cos(b)+k*r*math.sin(b),cy+r*math.sin(b)-k*r*math.cos(b))
        out.append((p1,p2,(cx+r*math.cos(b),cy+r*math.sin(b))))
    return out
tok=re.compile(r'[MLAZ]|-?\d*\.?\d+(?:e-?\d+)?')
def pdf_path(d):
    T=lambda x,y:(x-OX,H-(y-OY)); s=[]; t=tok.findall(d); i=0; cur=(0,0)
    while i<len(t):
        c=t[i]; i+=1
        if c in 'ML':
            x,y=float(t[i]),float(t[i+1]); i+=2; p=T(x,y); s.append(f'{p[0]:.4f} {p[1]:.4f} {"m" if c=="M" else "l"}'); cur=(x,y)
        elif c=='A':
            rx,ry,ph,fa,fs,x,y=map(float,t[i:i+7]); i+=7
            for p1,p2,p3 in arc_to_bez(cur[0],cur[1],rx,ry,ph,int(fa),int(fs),x,y):
                a,b,e=T(*p1),T(*p2),T(*p3); s.append(f'{a[0]:.4f} {a[1]:.4f} {b[0]:.4f} {b[1]:.4f} {e[0]:.4f} {e[1]:.4f} c')
            cur=(x,y)
        elif c=='Z': s.append('h')
    return ' '.join(s)
def rgb(h): h=h.lstrip('#'); return ' '.join(f'{int(h[i:i+2],16)/255:.4f}' for i in (0,2,4))
gstates={}
def gs(op):
    k=f'GS{len(gstates)}' if op not in gstates else gstates[op]
    gstates.setdefault(op,k); return gstates[op]
def pdf_text(s):
    s=s.replace('−','-').replace('·','\xb7').replace('∩','n').replace('φ','phi').replace('×','x').replace('√','sqrt ').replace('→','->')
    return s.replace('\\','\\\\').replace('(','\\(').replace(')','\\)')
def pdf_item(it):
    if it['kind']=='path':
        o=['q']
        if it['op']<1: o.append(f'/{gs(it["op"])} gs')
        if it['fill']: o.append(f'{rgb(it["fill"])} rg')
        if it['stroke']: o+= [f'{rgb(it["stroke"])} RG',f'{it["sw"]} w']
        if it['dash']: o.append(f'[{it["dash"][0]} {it["dash"][1]}] 0 d')
        op='B' if it['fill'] and it['stroke'] else ('f' if it['fill'] else 'S')
        o+= [pdf_path(it['d']),op,'Q']; return '\n'.join(o)
    f='/F2' if it['weight']=='bold' else '/F1'
    x,y=it['x']-OX,H-(it['y']-OY)
    return f'q {rgb(it["fill"])} rg BT {f} {it["size"]} Tf {x:.2f} {y:.2f} Td ({pdf_text(it["txt"])}) Tj ET Q'
objs=[]; ocg_ids={}
def add(o): objs.append(o); return len(objs)
flat=[]
def walk(l):
    flat.append(l); [walk(s) for s in l['subs']]
[walk(l) for l in layers]
for l in flat: ocg_ids[l['id']]=add(f'<< /Type /OCG /Name ({pdf_text(l["label"])}) >>')
def pdf_layer(l):
    return f'/OC /{l["id"].replace("-","")} BDC\n'+'\n'.join(pdf_item(i) for i in l['items'])+'\n'+''.join(pdf_layer(s) for s in l['subs'])+'EMC\n'
content=''.join(pdf_layer(l) for l in layers).encode('latin-1')
cz=zlib.compress(content)
cont=add(None); objs[cont-1]=f'<< /Length {len(cz)} /Filter /FlateDecode >>\nstream\n'.encode('latin-1')+cz+b'\nendstream'
f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
gsd=' '.join(f'/{k} << /Type /ExtGState /ca {op} /CA {op} >>' for op,k in gstates.items())
props=' '.join(f'/{l["id"].replace("-","")} {ocg_ids[l["id"]]} 0 R' for l in flat)
pages=add(None); page=add(f'<< /Type /Page /Parent {pages} 0 R /MediaBox [0 0 {W} {H}] /Contents {cont} 0 R /Resources << /Font << /F1 {f1} 0 R /F2 {f2} 0 R >> /ExtGState << {gsd} >> /Properties << {props} >> >> >>')
objs[pages-1]=f'<< /Type /Pages /Kids [{page} 0 R] /Count 1 >>'
def order(l):
    s=f'{ocg_ids[l["id"]]} 0 R'
    if l['subs']: s+=' ['+' '.join(order(x) for x in l['subs'])+']'
    return s
ordr=' '.join(order(l) for l in reversed(layers))
allr=' '.join(f'{ocg_ids[l["id"]]} 0 R' for l in flat)
off=' '.join(f'{ocg_ids[l["id"]]} 0 R' for l in flat if not l['visible'])
lock=' '.join(f'{ocg_ids[l["id"]]} 0 R' for l in flat if l['locked'])
info=add('<< /Title (Abziyar mark master) /Author (Abziyar brand) /Creator (Abziyar golden construction) >>')
cat=add(f'<< /Type /Catalog /Pages {pages} 0 R /PageMode /UseOC /OCProperties << /OCGs [{allr}] /D << /Name (Layers) /Order [{ordr}] /OFF [{off}] /Locked [{lock}] >> >> >>')
buf=bytearray(b'%PDF-1.6\n%\xe2\xe3\xcf\xd3\n'); xref=[]
for i,o in enumerate(objs,1):
    xref.append(len(buf)); b=o if isinstance(o,bytes) else o.encode('latin-1')
    buf+=f'{i} 0 obj\n'.encode()+b+b'\nendobj\n'
xr=len(buf); buf+=f'xref\n0 {len(objs)+1}\n0000000000 65535 f \n'.encode()+''.join(f'{x:010d} 00000 n \n' for x in xref).encode()
buf+=f'trailer\n<< /Size {len(objs)+1} /Root {cat} 0 R /Info {info} 0 R >>\nstartxref\n{xr}\n%%EOF\n'.encode()
open(OUT+'abziyar-mark-master.pdf','wb').write(buf)
print('ok',len(flat),'layers')
