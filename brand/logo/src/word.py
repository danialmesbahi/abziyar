import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
import io
def load(wght):
    f=TTFont('vazir.ttf'); inst=instantiateVariableFont(f,{'wght':wght})
    buf=io.BytesIO(); inst.save(buf); data=buf.getvalue()
    return TTFont(io.BytesIO(data)), data
def contours(text, wght=800):
    tt,data=load(wght)
    face=hb.Face(data); font=hb.Font(face)
    b=hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(font,b,{})
    gs=tt.getGlyphSet(); order=tt.getGlyphOrder()
    x=0; out=[]  # list of (svgpath, bounds) per contour, in font units, y-up
    for info,pos in zip(b.glyph_infos,b.glyph_positions):
        name=order[info.codepoint]
        rp=DecomposingRecordingPen(gs); gs[name].draw(rp)
        # split into contours
        cur=[]
        for op,args in rp.value:
            cur.append((op,args))
            if op in('closePath','endPath'):
                sp=SVGPathPen(None); bp=BoundsPen(None)
                for o,a in cur:
                    a2=[(p[0]+x+pos.x_offset,p[1]+pos.y_offset) for p in a]
                    getattr(sp,o)(*a2); getattr(bp,o)(*a2)
                out.append((sp.getCommands(),bp.bounds,name)); cur=[]
        x+=pos.x_advance
    return out, x, tt['head'].unitsPerEm
if __name__=='__main__':
    cs,adv,upm=contours('آبزیار')
    for p,bd,n in cs: print(n,[round(v) for v in bd])
    print(adv,upm)
