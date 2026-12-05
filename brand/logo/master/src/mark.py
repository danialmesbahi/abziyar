import numpy as np
from shapely.geometry import Point, box
from shapely.ops import unary_union
PHI=(1+5**.5)/2
Q=720
U=96.0
def R(n): return U*PHI**(n/2)       # golden series: every 2 steps = x phi
def disc(c,r): return Point(c).buffer(r,quad_segs=Q)
def center_through(p1,p2,r,side):
    p1=np.array(p1,float);p2=np.array(p2,float);m=(p1+p2)/2;d=p2-p1;L=np.hypot(*d)
    n=np.array([-d[1],d[0]])/L; h=np.sqrt(r*r-(L/2)**2); return tuple(m+side*h*n)
def biggest(g): return max(g.geoms,key=lambda q:q.area) if g.geom_type=='MultiPolygon' else g
def build(P):
    g=P['g']; C={}  # circles registry name->(center,r)
    C['body']=(P['Ob'],R(1)); C['bite']=(P['bite'],R(-1)); C['div']=(P['D'],R(-1)); C['s1']=(P['S1'],R(0))
    C['htop']=(P['Ht'],R(4))
    hx=P['backx']; back=(hx,P['Ht'][1]-np.sqrt(R(4)**2-(hx-P['Ht'][0])**2))
    nx=P['nosex']; nose=(nx,P['Ht'][1]-np.sqrt(R(4)**2-(nx-P['Ht'][0])**2))
    C['hbot']=(center_through(nose,back,P['rhb'],1),P['rhb'])
    import math
    a=P['aang']; Ao=np.array(P['Ao']); Ai=Ao+(P['at']+R(P['ani'])-R(P['ano']))*np.array([math.sin(a),math.cos(a)])
    C['aout']=(tuple(Ao),R(P['ano'])); C['ain']=(tuple(Ai),R(P['ani']))
    body=disc(*C['body']).difference(disc(*C['bite']))
    below=lambda r: disc(C['div'][0],r).union(box(-1e3,C['div'][0][1],2e3,2e3))
    seg2=body.intersection(below(C['div'][1]-g/2))
    seg1=disc(*C['s1']).difference(disc(*C['bite'])).difference(below(C['div'][1]+g/2))
    head=disc(*C['htop']).intersection(disc(*C['hbot'])).difference(disc(C['s1'][0],C['s1'][1]+g))
    head=biggest(head)
    ant=biggest(disc(*C['aout']).difference(disc(*C['ain'])).intersection(box(-1e3,-1e3,2e3,P['antcut'])))
    # tail root = lower tip of the body crescent (body circle x bite circle)
    c1=np.array(C['body'][0]);c2=np.array(C['bite'][0]);r1=C['body'][1];r2=C['bite'][1]
    dd=np.linalg.norm(c2-c1);aa=(r1*r1-r2*r2+dd*dd)/(2*dd);hh=np.sqrt(r1*r1-aa*aa);m=c1+aa*(c2-c1)/dd;nn=np.array([-(c2-c1)[1],(c2-c1)[0]])/dd
    root=tuple(max([m+hh*nn,m-hh*nn],key=lambda p:p[1])); P=dict(P); P['upT']=(root,P['upT'][1]); P['loT']=(root,P['loT'][1]); C['root']=(root,0)
    import math
    ax=math.radians(P['tax']); sp=math.radians(P['tsp']); L=P['tlen']; r0=np.array(root)
    ut=tuple(r0+L*np.array([math.cos(ax-sp),math.sin(ax-sp)])); lt=tuple(r0+L*np.array([math.cos(ax+sp),math.sin(ax+sp)]))
    ra,rb=R(P['tra']),R(P['trb'])
    up=disc(center_through(root,ut,ra,1),ra).intersection(disc(center_through(root,ut,rb,-1),rb))
    lo=disc(center_through(root,lt,rb,1),rb).intersection(disc(center_through(root,lt,ra,-1),ra))
    C['tailA']=(center_through(root,ut,ra,1),ra); C['tailB']=(center_through(root,ut,rb,-1),rb)
    C['tailC']=(center_through(root,lt,rb,1),rb); C['tailD']=(center_through(root,lt,ra,-1),ra)
    tail=up.union(lo)
    eye=disc(P['eye'],P['reye'])
    return dict(ant=ant,head=head.difference(eye),seg1=seg1,seg2=seg2,tail=tail,eye=eye,C=C)
P=dict(g=R(-8),Ob=(337.1,420),bite=(407,434),D=(280,458),S1=(311,397),
  Ht=(424,501),backx=285,nosex=578,rhb=R(3),
  Ao=(436.6,446.8),aang=0.3490658503988659,at=18,ano=4,ani=5,antcut=400,
  upT=((403,516),(517,456)),loT=((404,522),(504,591)),tax=8.3,tsp=40,tlen=125,tra=0,trb=-1,eye=(510.3,303.6),reye=R(-7))
