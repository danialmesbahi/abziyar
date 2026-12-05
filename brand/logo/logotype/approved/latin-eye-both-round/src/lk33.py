import sys; sys.path.insert(0,'.')
from see import d_of
from lock import mark
import cairosvg
def lock(ink_g,aq_g,caps,Hm=200,cr=0.30,gap=0.30,ink='#0B1220',aq='#09B7DC',mfill=None,pad=40,bg=None):
    m,mw=mark(pad,pad,Hm,mfill); k=Hm*cr/caps; b=ink_g.bounds
    tx=pad+mw+gap*Hm-b[0]*k; base=pad+Hm/2+Hm*cr/2
    W=pad*2+mw+gap*Hm+(b[2]-b[0])*k; H=Hm+2*pad
    r=f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    t=f'<g transform="translate({tx:.2f},{base:.2f}) scale({k:.5f})"><path d="{d_of(ink_g)}" fill="{ink}" fill-rule="evenodd"/>'+(f'<path d="{d_of(aq_g)}" fill="{aq}"/>' if aq_g is not None else '')+'</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H:.1f}" width="{W:.0f}" height="{H:.0f}">{r}{m}{t}</svg>'
def png(s,fn,w=900): cairosvg.svg2png(bytestring=s.encode(),write_to=fn,output_width=w)
