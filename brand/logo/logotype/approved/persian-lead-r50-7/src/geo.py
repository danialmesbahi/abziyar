import uharfbuzz as hb, os
from shapely.geometry import Polygon, MultiPolygon, Point, box, LineString
from shapely.ops import unary_union
from shapely import affinity
FD=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fonts')
_c={}
def face(fn):
    if fn not in _c: _c[fn]=hb.Face(hb.Blob.from_file_path(os.path.join(FD,fn)))
    return _c[fn]
class FlatPen:
    def __init__(s,ox,oy,k,steps=24): s.ox,s.oy,s.k,s.cs,s.cur,s.st,s.steps=ox,oy,k,[],None,None,steps
    def P(s,p): return (s.ox+p[0]*s.k, s.oy-p[1]*s.k)
    def moveTo(s,p): s.cur=[s.P(p)]; s.last=p
    def lineTo(s,p): s.cur.append(s.P(p)); s.last=p
    def curveTo(s,a,b,c):
        p0=s.last
        for i in range(1,s.steps+1):
            t=i/s.steps; u=1-t
            x=u**3*p0[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0]; y=u**3*p0[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]
            s.cur.append(s.P((x,y)))
        s.last=c
    def qCurveTo(s,*pts):
        pts=list(pts); on=pts[-1]; offs=pts[:-1]
        for i,q in enumerate(offs):
            e=on if i==len(offs)-1 else ((q[0]+offs[i+1][0])/2,(q[1]+offs[i+1][1])/2)
            p0=s.last
            for j in range(1,s.steps+1):
                t=j/s.steps; u=1-t
                s.cur.append(s.P((u*u*p0[0]+2*u*t*q[0]+t*t*e[0], u*u*p0[1]+2*u*t*q[1]+t*t*e[1])))
            s.last=e
    def closePath(s):
        if s.cur and len(s.cur)>2: s.cs.append(s.cur)
        s.cur=None
    def endPath(s): s.closePath()
def glyph_geom(cs):
    """nonzero fill from contours (font y-up outer = clockwise -> in our y-down coords outer = counter-clockwise? decide by area sign)"""
    polys=[(Polygon(c).buffer(0),Polygon(c).exterior.is_ccw) for c in cs if len(c)>2]
    if not polys: return Polygon()
    # majority orientation by area = outer
    import collections
    area=collections.Counter()
    for p,ccw in polys: area[ccw]+=p.area
    outer_ccw=max(area,key=area.get)
    outs=unary_union([p for p,ccw in polys if ccw==outer_ccw]); holes=unary_union([p for p,ccw in polys if ccw!=outer_ccw] or [Polygon()])
    return outs.difference(holes)
def shape(text,fn,size,x=0,y=0,track=0,rtl=False):
    """returns list of (glyph geom, cluster index, advance x) and full union; y=baseline (y down)"""
    fc=face(fn); font=hb.Font(fc); buf=hb.Buffer(); buf.add_str(text)
    if rtl: buf.direction='rtl'; buf.script='Arab'; buf.language='fa'
    else: buf.direction='ltr'; buf.script='Latn'; buf.language='en'
    hb.shape(font,buf,{'kern':True,'liga':True})
    k=size/fc.upem; tr=track*size/1000; cx=x; out=[]
    for inf,p in zip(buf.glyph_infos,buf.glyph_positions):
        pen=FlatPen(cx+p.x_offset*k, y-p.y_offset*k, k); font.draw_glyph_with_pen(inf.codepoint,pen)
        out.append(dict(g=glyph_geom(pen.cs),cl=inf.cluster,x=cx,adv=p.x_advance*k))
        cx+=p.x_advance*k+tr
    return out
def to_d(geom,prec=2):
    if geom.is_empty: return ''
    gs=geom.geoms if hasattr(geom,'geoms') else [geom]
    o=[]
    for g in gs:
        if g.geom_type!='Polygon': continue
        for ring in [g.exterior,*g.interiors]:
            cs=list(ring.coords)[:-1]
            o.append('M'+' L'.join(f'{x:.{prec}f},{y:.{prec}f}' for x,y in cs)+'Z')
    return ' '.join(o)
def comps(geom):
    return list(geom.geoms) if hasattr(geom,'geoms') else [geom]
