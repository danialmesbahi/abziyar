import sys,os; sys.path.insert(0,'.')
from geo43 import word
from page42 import L,cls,en,CR
import cairosvg
G='#5E6778'
def fitK(target,**kw):
    I,_,A=word(K=0,**kw); w0=(I.bounds[2]-I.bounds[0]); need=target*A/(200*CR)
    return (need-w0)/2
OPTS=[('۱. قوس متوسط','',dict(),462),('۲. قوس سفت‌تر','',dict(r=90,Rr=180),462),('۳. قوس بازتر','',dict(r=150,Rr=240),462),('۴. قوس متوسط، کوتاه‌تر','',dict(),390)]
if __name__=='__main__':
    os.makedirs('r43',exist_ok=True); cards=''
    for i,(nm,_,kw,tg) in enumerate(OPTS,1):
        K=fitK(tg,**kw); W=word(K=K,**kw)
        for k,kk in {'':{},'-slate':dict(ink=G,mfill=G),'-white':dict(ink='#FFFFFF',mfill='#FFFFFF')}.items():
            s=L(W,**kk); open(f'r43/fa-{i}{k}.svg','w').write(s)
            if k=='': cairosvg.svg2png(bytestring=s.encode(),write_to=f'r43/fa-{i}.png',output_width=2400)
        cards+=f'<figure><div class="stack">{cls(L(W))}{cls(en)}</div><figcaption>{nm}</figcaption></figure>'
    tpl=open('r41/index.html').read(); a=tpl.index('<header>'); b=tpl.index('</main>')
    body=f'''<header><h1>لوگوتایپ فارسی آبزیار، دور ۴۳</h1><p class="lead">بر پایه گزینه ۲ دور ۴۱ (آی‌بی‌ام پلکس)، با همان اندازه و طول. فقط قوس‌ها و اتصال‌ها از نو و دقیق کشیده شده‌اند.</p></header>
<section><h2>چه کردم</h2><ol>
<li><b>همه قوس‌ها دایره دقیق‌اند.</b> قوس‌های فونت دست‌کشیده و نامنظم بودند و جایی شکم می‌دادند. حالا هر قوس یک کمان دایره دقیق است که بدون شکستگی به خط صاف وصل می‌شود، مثل قوس B و R در انگلیسی.</li>
<li><b>اتصال دندانه‌ها.</b> دندانه «ب» و «ی» و اتصال کشیده به «ا» همه با یک شعاع یکسان خم می‌شوند، پس کلمه یک‌دست و سفت دیده می‌شود.</li>
<li><b>«ر» و «ز».</b> ساقه کمی مایل و صاف پایین می‌آید و با یک کمان دقیق به دم افقی می‌رسد، با برش صاف در انتها. همان شکل استاندارد پلکس، فقط تمیز و دقیق.</li>
<li><b>ضخامت یکسان.</b> ضخامت همه خطوط یکی است و با ضخامت حروف انگلیسی برابر است.</li>
</ol></section>
<section><h2>چهار گزینه</h2><div class="grid">{cards}</div></section>
<p class="lead">پیشنهاد من گزینه ۱ است: قوس‌ها نه شل‌اند نه تیز، و طولش دقیقا برابر انگلیسی است. لطفا یکی را انتخاب کن.</p>
'''
    html=tpl[:a]+body+tpl[b:]
    html=html.replace('دور ۴۱</title>','دور ۴۳</title>')
    open('r43/index.html','w').write(html); print(html.count('هٔ')+html.count('ۀ'))
