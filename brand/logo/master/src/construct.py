import mark,arcs,numpy as np,cairosvg,math,json
from export import D,parts,vb,INK,AQ,OUT,S,P,bx
C=S['C']
names={'htop':'n4','aout':'n4','ain':'n5','hbot':'n3','body':'n1','s1':'n0','bite':'n−1','div':'n−1','tailA':'n0','tailB':'n−1','tailC':'n−1','tailD':'n0'}
pad=150
V=(bx[0]-pad-40,bx[1]-pad,bx[2]-bx[0]+2*pad+80,bx[3]-bx[1]+2*pad)
lines=''
for k,(c,r) in C.items():
    if r<=0: continue
    lines+=f'<circle cx="{c[0]:.2f}" cy="{c[1]:.2f}" r="{r:.2f}" fill="none" stroke="{AQ}" stroke-width="1.1" stroke-opacity="0.75"/>'
    lines+=f'<circle cx="{c[0]:.2f}" cy="{c[1]:.2f}" r="2.6" fill="{AQ}"/>'
# offsets (gap circles) dashed
g=P['g']
for c,r in [(C['s1'][0],C['s1'][1]+g),(C['div'][0],C['div'][1]+g/2),(C['div'][0],C['div'][1]-g/2)]:
    lines+=f'<circle cx="{c[0]:.2f}" cy="{c[1]:.2f}" r="{r:.2f}" fill="none" stroke="{INK}" stroke-width="0.8" stroke-dasharray="4 4" stroke-opacity="0.45"/>'
mk=''.join(f'<path d="{D[k]}" fill="{INK}" fill-opacity="0.10" stroke="{INK}" stroke-width="1.2"/>' for k in parts)+f'<path d="{D["eye"]}" fill="{AQ}"/>'
doc=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{V[0]:.1f} {V[1]:.1f} {V[2]:.1f} {V[3]:.1f}" width="{V[2]*2:.0f}" height="{V[3]*2:.0f}"><title>Abziyar mark, construction</title><rect x="{V[0]}" y="{V[1]}" width="{V[2]}" height="{V[3]}" fill="#fff"/>{lines}{mk}</svg>'
open(OUT+'abziyar-mark-construction.svg','w').write(doc)
cairosvg.svg2png(bytestring=doc.encode(),write_to=OUT+'abziyar-mark-construction.png',output_width=1400)
# golden ladder strip: circles n=-8..6 used
used=[-8,-7,-1,0,1,3,4,5]
x=20;items=''
for n in used:
    r=mark.R(n); 
