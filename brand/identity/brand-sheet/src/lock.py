import sys, re; sys.path.insert(0,'.')
from ts import line
MARK=open('mark_inner.svg').read()
MVX,MVY,MVW,MVH=122.178,113.155,852.867,819.440
def bbox(d):
    nums=[float(v) for v in re.findall(r'-?\d+\.?\d*',d)]
    xs=nums[0::2]; ys=nums[1::2]; return min(xs),min(ys),max(xs),max(ys)
def mark(x,y,H,fill=None):
    k=H/MVH; m=MARK
    if fill: m=m.replace('#0B1220',fill)
    return f'<g transform="translate({x},{y}) scale({k}) translate({-MVX},{-MVY})">{m}</g>', MVW*k
def fit(text,fn,rtl,track,ref,target):
    """render text scaled so that the bbox height of `ref` string (top..baseline) = target. returns d at origin baseline 0, width, top"""
    d,_=line(ref,fn,1000,rtl=rtl); x0,y0,x1,y1=bbox(d); top=-y0  # height above baseline
    s=1000*target/top
    d,w=line(text,fn,s,rtl=rtl,track=track); x0,y0,x1,y1=bbox(d)
    return d,x0,x1,s
def word(text,fn,rtl,track,target):
    ref='آ' if rtl else ('H' if text.isupper() else 'b')
    return fit(text,fn,rtl,track,ref,target)
def lockup(text,fn,rtl,track,H,x,y,ratio,color='#0B1220',gap=0.30,mfill=None):
    m,mw=mark(x,y,H,mfill)
    asc=H*ratio
    d,x0,x1,s=word(text,fn,rtl,track,asc)
    tx=x+mw+gap*H-x0; base=y+H/2+asc/2
    return m+f'<path transform="translate({tx:.2f},{base:.2f})" d="{d}" fill="{color}"/>', mw+gap*H+(x1-x0)
def bilingual(fa,ffa,en,fen,entrack,H,x,y,color='#0B1220',gap=0.30,fa_ratio=0.40,en_ratio=0.22,lead=0.13,mfill=None):
    m,mw=mark(x,y,H,mfill)
    dfa,a0,a1,_=word(fa,ffa,True,0,H*fa_ratio)
    den,e0,e1,_=word(en,fen,False,entrack,H*en_ratio)
    tx=x+mw+gap*H
    blockh=H*fa_ratio+H*lead+H*en_ratio
    top=y+H/2-blockh/2
    bfa=top+H*fa_ratio; ben=bfa+H*lead+H*en_ratio
    # align both to the left edge (next to the mark)
    return m+f'<path transform="translate({tx-a0:.2f},{bfa:.2f})" d="{dfa}" fill="{color}"/><path transform="translate({tx-e0:.2f},{ben:.2f})" d="{den}" fill="{color}"/>', mw+gap*H+max(a1-a0,e1-e0)
