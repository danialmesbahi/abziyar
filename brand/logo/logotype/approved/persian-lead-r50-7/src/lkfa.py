import sys; sys.path.insert(0,'.')
from see import d_of
from lock import mark
from shapely.ops import unary_union
def lock_fa(ink_g,aq_g,caps,Hm=200,cr=0.33,gap=0.30,ink='#0B1220',aq='#09B7DC',mfill=None,pad=40,bg=None,valign=0.5):
    m,mw=mark(pad,pad,Hm,mfill); k=Hm*cr/caps
    allg=unary_union([ink_g]+([aq_g] if aq_g is not None else [])); b=allg.bounds
    tx=pad+mw+gap*Hm-b[0]*k
    # vertical: blend between alef-centre (valign=0) and bbox-centre (valign=1)
    cy_alef=-caps/2; cy_box=(b[1]+b[3])/2; cy=cy_alef*(1-valign)+cy_box*valign
    ty=pad+Hm/2-cy*k
    W=pad*2+mw+gap*Hm+(b[2]-b[0])*k; H=Hm+2*pad
    r=f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    t=f'<g transform="translate({tx:.2f},{ty:.2f}) scale({k:.5f})"><path d="{d_of(ink_g)}" fill="{ink}" fill-rule="evenodd"/>'+(f'<path d="{d_of(aq_g)}" fill="{aq}"/>' if aq_g is not None else '')+'</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H:.1f}" width="{W:.0f}" height="{H:.0f}">{r}{m}{t}</svg>'
