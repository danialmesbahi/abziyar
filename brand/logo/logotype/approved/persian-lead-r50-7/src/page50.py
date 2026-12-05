import sys,os; sys.path.insert(0,'.')
from geo43 import word
from page43 import fitK
from page42 import L,cls,en
import cairosvg
from see import d_of
def big(W):
    I,Q,A=W; b=I.union(Q).bounds; p=50
    return f'<svg class="big" viewBox="{b[0]-p:.0f} {b[1]-p:.0f} {b[2]-b[0]+2*p:.0f} {b[3]-b[1]+2*p:.0f}" xmlns="http://www.w3.org/2000/svg"><path d="{d_of(I)}" fill="#0B1220"/><path d="{d_of(Q)}" fill="#09B7DC"/></svg>'
G='#5E6778'
K_=(60/727.5)/(66/597); SX=(55*K_,24*K_)
B=dict(lean=0,dstyle='pill',pl=2.1,softx=SX,dbot=True)
K0=fitK(462,**B); MID=(120+K0/2)/120
SH=1.0  # shift left, in join radii (120u)
F1=(2.1*119/2-46)/120; F2=(3*119/2-46)/120
P1=dict(dax=0,yflush=True); P2=dict(dax=0,yflush=True,ph=.77,pl=3)
HT=[(398,'فعلی'),(360,'کمی پایین‌تر'),(330,'پایین‌تر'),(304,'هم‌قد «ز» و «ر»')]
FA='۰۱۲۳۴۵۶۷۸۹'
def fa(n): return ''.join(FA[int(c)] for c in str(n))
OPTS=[]
for j,(t,lab) in enumerate(HT):
    OPTS.append((f'کپسول «ی»، دندانه {lab}',dict(P1,T=t)))
    OPTS.append((f'خط باریک «ی»، دندانه {lab}',dict(P2,T=t)))
OPTS=[(f'{fa(i+1)}. '+n,k) for i,(n,k) in enumerate(OPTS)]
if __name__=='__main__':
    os.makedirs('r50',exist_ok=True); cards=''
    W1=word(K=K0,**{**B,**OPTS[1][1]})
    for i,(nm,kw) in enumerate(OPTS,1):
        k={**B,**kw}; W=word(K=K0,**k)
        for sfx,kk in {'':{},'-slate':dict(ink=G,mfill=G),'-white':dict(ink='#FFFFFF',mfill='#FFFFFF')}.items():
            s=L(W,**kk); open(f'r50/fa-{i}{sfx}.svg','w').write(s)
            if sfx=='': cairosvg.svg2png(bytestring=s.encode(),write_to=f'r50/fa-{i}.png',output_width=2400)
        cards+=f'<figure>{big(W)}<div class="stack">{cls(L(W))}{cls(en)}</div><figcaption>{nm}</figcaption></figure>'
    tpl=open('r41/index.html').read(); a=tpl.index('<header>'); b=tpl.index('</main>')
    body=f'''<header><h1>لوگوتایپ فارسی آبزیار، دور ۵۰</h1><p class="lead">دندانه «ب» و «ی» در چهار ارتفاع: فعلی، کمی پایین‌تر، پایین‌تر، و هم‌قد سر «ز» و «ر». هر ارتفاع هم با کپسول «ی» و هم با خط باریک «ی» آمده. هر نمونه یک بار بزرگ آمده تا ارتفاع دندانه‌ها خوب دیده شود، و زیرش کنار میگو و انگلیسی.</p></header>
<section><h2>هشت نسخه</h2><div class="grid">{cards}</div></section>
<p class="lead">به نظر من «پایین‌تر» (۵ و ۶) بهترین تعادل را دارد: دندانه‌ها کوتاه‌تر و آرام‌تر شده‌اند ولی هنوز از «ز» و «ر» کمی بلندترند و «ب» و «ی» خوب خوانده می‌شوند. لطفا شماره را بگو.</p>
'''
    html=tpl[:a]+body+tpl[b:]
    html=html.replace('دور ۴۱</title>','دور ۵۰</title>').replace('</style>','.big{width:100%;height:auto;display:block} .two{grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))} figure+ol{margin-top:16px}</style>')
    open('r50/index.html','w').write(html); print(html.count('هٔ')+html.count('ۀ'))
