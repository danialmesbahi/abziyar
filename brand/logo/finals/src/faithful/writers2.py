"""Layered SVG (Inkscape/Illustrator layers) and layered PDF (OCG) writers, shared by the Abziyar masters."""
import re, math, zlib
OX=OY=0; W=H=1000
def setup(ox,oy,w,h):
    global OX,OY,W,H; OX,OY,W,H=ox,oy,w,h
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
tok=re.compile(r'[MLACZ]|-?\d*\.?\d+(?:e-?\d+)?')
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
        elif c=='C':
            v=list(map(float,t[i:i+6])); i+=6; q=[T(v[j],v[j+1]) for j in (0,2,4)]
            s.append(' '.join(f'{a:.4f} {b:.4f}' for a,b in q)+' c'); cur=(v[4],v[5])
        elif c=='Z': s.append('h')
    return ' '.join(s)
def rgb(h): h=h.lstrip('#'); return ' '.join(f'{int(h[i:i+2],16)/255:.4f}' for i in (0,2,4))
gstates={}
def gs(op):
    k=f'GS{len(gstates)}' if op not in gstates else gstates[op]
    gstates.setdefault(op,k); return gstates[op]
def pdf_text(s):
    s=s.replace('−','-').replace('·','\xb7').replace('∩','n').replace('φ','phi').replace('×','x').replace('√','sqrt ').replace('→','->').replace('π','pi').replace('₂','2').replace('½','1/2')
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
def write_pdf(layers, path, title="Abziyar mark master"):
    gstates.clear()
    objs=[]; ocg_ids={}
    def add(o): objs.append(o); return len(objs)
    flat=[]
    def walk(l):
        flat.append(l); [walk(s) for s in l['subs']]
    [walk(l) for l in layers]
    u16=lambda t:'<FEFF'+t.encode('utf-16-be').hex().upper()+'>'      # layer names may be Persian
    for l in flat: ocg_ids[l['id']]=add(f'<< /Type /OCG /Name {u16(l["label"])} >>')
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
    info=add(f'<< /Title ({pdf_text(title)}) /Author (Abziyar brand) /Creator (Abziyar golden construction) >>')
    cat=add(f'<< /Type /Catalog /Pages {pages} 0 R /PageMode /UseOC /OCProperties << /OCGs [{allr}] /D << /Name (Layers) /Order [{ordr}] /OFF [{off}] /Locked [{lock}] >> >> >>')
    buf=bytearray(b'%PDF-1.6\n%\xe2\xe3\xcf\xd3\n'); xref=[]
    for i,o in enumerate(objs,1):
        xref.append(len(buf)); b=o if isinstance(o,bytes) else o.encode('latin-1')
        buf+=f'{i} 0 obj\n'.encode()+b+b'\nendobj\n'
    xr=len(buf); buf+=f'xref\n0 {len(objs)+1}\n0000000000 65535 f \n'.encode()+''.join(f'{x:010d} 00000 n \n' for x in xref).encode()
    buf+=f'trailer\n<< /Size {len(objs)+1} /Root {cat} 0 R /Info {info} 0 R >>\nstartxref\n{xr}\n%%EOF\n'.encode()
    open(path,'wb').write(buf)
