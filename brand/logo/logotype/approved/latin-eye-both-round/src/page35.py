from p34 import *
import t35, uq
import base64, io
from PIL import Image
def cls(s,k): return s.replace('<svg ',f'<svg class="{k}" ',1)
A0=build((70,14)); A1=t35.build((150,55,24)); AP=build(None)
LV=[('آرام‌تر: فقط گوشه‌های تیز گردتر',(110,30,0)),('متوسط: گوشه‌های قائم هم کمی گرد',(130,40,14)),('مدرن (پیشنهاد من)',(150,55,24))]
lv=''.join(f'<figure>{cls(lock(*t35.build(v)),"lk")}<figcaption>{n}</figcaption></figure>' for n,v in LV)
from see import d_of
def crop(W,x0=None,x1=None):
    I,Q,c=W; b=I.bounds; p=110
    x0=b[0]-p if x0 is None else x0; x1=b[2]+p if x1 is None else x1
    return f'<svg class="dz" viewBox="{x0:.0f} {-c-p:.0f} {x1-x0:.0f} {c+2*p:.0f}" xmlns="http://www.w3.org/2000/svg"><path d="{d_of(I)}" fill="#0B1220" fill-rule="evenodd"/><path d="{d_of(Q)}" fill="#09B7DC"/></svg>'
bx=A0[0].bounds; L=bx[2]-bx[0]
c0,c1=crop(A0),crop(A1)
z0,z1=crop(A0,bx[0]+L*0.53,bx[0]+L*0.86),crop(A1,bx[0]+L*0.53,bx[0]+L*0.86)
o0=trio(*A0); o1=trio(*A1); oP=trio(*AP)
fa=lambda n: str(n).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
sizes=''.join(f'<figure><div class="sz" style="height:{h}px">{o1[""]}</div><figcaption>{fa(h)} پیکسل</figcaption></figure>' for h in (64,40,28))
html=f'''<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>لوگوتایپ آبزیار، دور ۳۵</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap">
<style>
:root{{--bg:#F3F5F8;--card:#FFFFFF;--fg:#0B1220;--mute:#5B6676;--tag:#E3F6FB;--tagfg:#05728A}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#070C16;--fg:#E8ECF2;--mute:#9AA6B6;--tag:#0B2B35;--tagfg:#7FDDF0;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#070C16;--fg:#E8ECF2;--mute:#9AA6B6;--tag:#0B2B35;--tagfg:#7FDDF0;color-scheme:dark}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.9 Vazirmatn,Tahoma,sans-serif}}
main{{max-width:980px;margin:0 auto;padding-block:36px 72px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:grid;gap:34px}}
h1{{font-size:24px;margin:0}} h2{{font-size:17px;margin:0 0 10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}} .lead{{color:var(--mute);margin:6px 0 0;max-width:68ch}}
.tag{{font-size:12px;font-weight:700;background:var(--tag);color:var(--tagfg);border-radius:99px;padding:1px 10px}}
.card{{background:#fff;border-radius:14px;padding:44px 24px;display:flex;justify-content:center}} .dark{{background:#0B1220}} .soft{{background:#E9EDF2}}
.lk{{width:min(620px,100%);height:auto}}
.row{{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-end;background:#fff;border-radius:14px;padding:28px}}
.row figure{{margin:0;display:grid;gap:6px;justify-items:start}} .sz svg{{height:100%;width:auto}} figcaption{{font-size:12px;color:#5B6676}}
.opts{{display:grid;gap:14px}} .opts figure{{margin:0;background:#fff;border-radius:12px;padding:22px;display:grid;gap:8px;place-items:center}}
.det{{display:grid;gap:14px}} .det.two{{margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))}} .dz{{width:100%;height:auto;direction:ltr}} .det figure{{margin:0;background:#fff;border-radius:12px;padding:20px;display:grid;gap:4px;place-items:center}} .det img{{width:100%;height:auto}}
ol{{list-style:persian;margin:0;padding-inline-start:22px;display:grid;gap:10px;max-width:70ch}}
</style></head><body><main>
<header><h1>لوگوتایپ آبزیار، دور ۳۵</h1><p class="lead">گوشه‌ها گردتر شده‌اند تا حس مدرن‌تری بدهد. ساختار حروف، فاصله‌ها و چشم میگو همان است.</p></header>
<section><h2>نسخه جدید، گوشه‌های گردتر <span class="tag">پیشنهاد من</span></h2><div class="card">{cls(o1[""],"lk")}</div></section>
<section><h2>چه چیزی عوض شد و چرا</h2><ol>
<li><b>نوک «A» کاملا گرد شد.</b> در دور قبل نوک فقط کمی نرم بود. حالا قله «A» یک قوس کامل است، مثل سر میگو در نشانه. چون «A» دو بار تکرار شده، همین دو قوس بیشترین اثر را روی حس کلی نوشته دارند.</li>
<li><b>گوشه‌های تیز گردتر.</b> پاهای «A»، سرهای «Y»، نوک‌های «Z» و پای «R» انحنای بیشتری گرفته‌اند تا هیچ نقطه تیز و خشکی در نوشته نماند.</li>
<li><b>گوشه‌های قائم هم کمی گرد شدند.</b> این تغییر اصلی برای حس مدرن است. لبه‌های «B»، «I»، «Z» و «R» یک انحنای ریز دارند، مثل گوشه آیکن اپلیکیشن‌ها و دستگاه‌های امروزی. این انحنا ریز است تا نوشته محکم بماند و کارتونی نشود.</li>
<li><b>گوشه‌های داخلی تیز ماندند.</b> جایی که دو خط به هم می‌رسند (مثل داخل «B» و محل اتصال «Y») دست نخورده است. همین باعث می‌شود حروف تمیز و دقیق دیده شوند، نه پف‌کرده.</li>
<li><b>هماهنگ با نشانه.</b> نشانه میگو همه‌جا لبه‌های گرد دارد. حالا نوشته هم همان زبان را دارد و دو بخش لوگو بیشتر از یک خانواده به نظر می‌رسند.</li>
</ol></section>
<section><h2>از نزدیک، دور قبل و نسخه جدید</h2><div class="det"><figure>{c0}<figcaption>دور ۳۴، نوک‌های کمی نرم</figcaption></figure><figure>{c1}<figcaption>دور ۳۵، گوشه‌های گردتر</figcaption></figure></div>
<div class="det two"><figure>{z0}<figcaption>دور ۳۴، بزرگ‌نمایی «YA»</figcaption></figure><figure>{z1}<figcaption>دور ۳۵، بزرگ‌نمایی «YA»</figcaption></figure></div></section>
<section><h2>سه درجه گردی</h2><div class="opts">{lv}</div></section>
<section><h2>گزینه تاییدشده، برای مقایسه <span class="tag">تایید شما</span></h2><div class="card">{cls(oP[""],"lk")}</div></section>
<section><h2>رنگ‌ها</h2><div class="card soft">{cls(o1["-slate"],"lk")}</div><div class="card dark" style="margin-top:14px">{cls(o1["-white"],"lk")}</div></section>
<section><h2>اندازه‌های کوچک</h2><div class="row">{sizes}</div></section>
</main></body></html>'''
import os; os.makedirs('r35',exist_ok=True)
save('r35','abziyar-lockup-en-round',o1)
open('r35/index.html','w').write(html); print(len(html), html.count('هٔ')+html.count('ۀ'), html.count('—'))
