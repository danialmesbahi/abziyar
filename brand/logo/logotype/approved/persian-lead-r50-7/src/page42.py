import sys,os,re; sys.path.insert(0,'.')
from low41 import build
from lkfa import lock_fa
from lk33 import lock
import t35, cairosvg
E=t35.build((150,55,24)); en=lock(*E)
CR=0.33
def L(W,**k): return lock_fa(*W,cr=CR,valign=0.15,**k)
def vbw(s): return float(re.search(r'viewBox="0 0 ([\d.]+)',s).group(1))
REF=vbw(en)
def cls(s): return s.replace('<svg ',f'<svg class="lk" style="width:min({620*vbw(s)/REF:.0f}px,100%)" ',1)
def best_n(fn,gap,alef,target=462,**kw):
    b=None
    for n in range(1,9):
        I,Q,t=build(fn,n=n,gap=gap,alef=alef,**kw); w=(I.bounds[2]-I.bounds[0])*200*CR/t
        if b is None or abs(w-target)<abs(b[1]-target): b=(n,w)
    return b[0]
P='IBMPlexSansArabic-'
VAR=[
 ('A','500',dict(soft=None,dotround=False),1.5,462),
 ('B','400',dict(soft=None,dotround=False),1.5,462),
 ('C','500',dict(soft=None,dotround=False,sq=True),1.5,462),
 ('D','500',dict(soft=None,dotround=False),1.65,400),
 ('E','600',dict(soft=None,dotround=False),1.5,462),
 ('F','500',dict(soft=(40,18),dotround=True),1.5,462),  # R41 #2 reference
]
C=dict(soft=None,dotround=False,desc=.62,madsy=.75)
OPTS=[('۱. فاصله‌دار مثل انگلیسی','500',4,.6),('۲. همان، کمی نازک‌تر','400',4,.6),('۳. فاصله کمتر','500',4,.45),('۴. یکپارچه و جمع‌وجور','500',4,.22)]
G='#5E6778'
if __name__=='__main__':
    os.makedirs('r42',exist_ok=True); cards=''
    for i,(nm,w,n,g) in enumerate(OPTS,1):
        W=build(P+w+'.ttf',n=n,gap=g,alef=1.5,**C)
        for k,kw in {'':{},'-slate':dict(ink=G,mfill=G),'-white':dict(ink='#FFFFFF',mfill='#FFFFFF')}.items():
            s=L(W,**kw); open(f'r42/fa-{i}{k}.svg','w').write(s)
            if k=='': cairosvg.svg2png(bytestring=s.encode(),write_to=f'r42/fa-{i}.png',output_width=2400)
        cards+=f'<figure><div class="stack">{cls(L(W))}{cls(en)}</div><figcaption>{nm}</figcaption></figure>'
    tpl=open('r41/index.html').read()
    a=tpl.index('<header>'); b=tpl.index('</main>')
    body=f'''<header><h1>لوگوتایپ فارسی آبزیار، دور ۴۲</h1><p class="lead">بر پایه گزینه ۲ دور قبل (آی‌بی‌ام پلکس). هر نمونه زیرش نسخه انگلیسی را دارد.</p></header>
<section><h2>چه چیزی حالت کارتونی می‌داد و چه کردم</h2><ol>
<li><b>سرهای گرد حذف شد.</b> گردکردن سر حروف فارسی حالت نرم و بادکنکی می‌داد. حالا سرها همان برش صاف و دقیق فونت را دارند، مثل حروف رسمی.</li>
<li><b>نقطه‌ها دایره نیستند.</b> نقطه‌های دایره‌ای حس اسباب‌بازی می‌داد. حالا همان نقطه‌های استاندارد و محکم فونت‌اند. فقط نقطه «ز» آبی است.</li>
<li><b>کشیده کوتاه شد.</b> کشیده‌های بلند مثل کش لاستیکی بود و حس انیمیشنی می‌داد. حالا کوتاه است و به جایش بین گروه‌های حروف فاصله منظم گذاشتم، دقیقا مثل فاصله باز بین حروف ABZIYAR. همین فاصله منظم است که انگلیسی را رسمی و شیک کرده.</li>
<li><b>دم «ر» و «ز» و موج مد آرام‌تر.</b> دم‌ها کوتاه‌تر و صاف‌ترند و موج مد کم‌دامنه‌تر است، تا کلمه در یک نوار باریک و ساکن بماند.</li>
</ol></section>
<section><h2>چهار گزینه</h2><div class="grid">{cards}</div></section>
<p class="lead">پیشنهاد من گزینه ۱ است، چون ریتم فاصله‌هایش با انگلیسی یکی است و دو نسخه کنار هم یک خانواده دیده می‌شوند. لطفا یکی را انتخاب کن.</p>
'''
    html=tpl[:a]+body+tpl[b:]
    html=html.replace('<title>لوگوتایپ فارسی آبزیار، دور ۴۱</title>','<title>لوگوتایپ فارسی آبزیار، دور ۴۲</title>')
    open('r42/index.html','w').write(html); print(html.count('هٔ')+html.count('ۀ'))
