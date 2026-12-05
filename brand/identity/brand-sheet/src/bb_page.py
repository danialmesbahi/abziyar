import sys, os; sys.path.insert(0, '.')
from brandbook import *

cons_svg, ncirc = construction_mark()

def sec(num, fa_t, en_t, inner, dark=False, lead=''):
    c = ' dark' if dark else ''
    ld = f'<p class="lead">{lead}</p>' if lead else ''
    return (f'<section class="sec{c}"><div class="wrap"><header class="sh"><span class="num">{num}</span>'
            f'<div><h2>{fa_t}</h2><p class="en">{en_t}</p></div></header>{ld}{inner}</div></section>')

def tile(content, bg, cap='', fg=None, cls=''):
    cc = f'<figcaption style="color:{fg}">{cap}</figcaption>' if cap else ''
    return f'<figure class="tile {cls}" style="background:{bg}">{content}{cc}</figure>'

# --- cover
cover_lock = lock_svg(lock_bi, style=colors('#FFFFFF', AQ), pad=10, label='آبزیار ABZIYAR', H=200)
cover = f'''<section class="cover"><div class="wrap cv">
<div class="cvtop"><span>راهنمای هویت بصری</span><span class="en">Brand Identity Guidelines</span></div>
<div class="cvmark">{cons_svg}</div>
<div class="cvlock">{cover_lock}</div>
<div class="cvbot"><span>آبزیار · نسخه ۱</span><span>آبان ۱۴۰۵</span></div>
</div></section>'''

# --- 01 idea
idea = sec('۰۱', 'ایده', 'Concept', f'''<div class="cols2">
<div class="big-quote">یک چشم بیدار<br>برای هر استخر</div>
<div class="txt"><p><b>آبزیار</b> یعنی یار آبزی‌پرور: همراهی که هر روز کنار مزرعه‌دار است و استخرها را دقیق زیر نظر دارد.</p>
<p>نشانه، میگوی جمع‌شده‌ای است که فقط با کمان‌های دقیق دایره ساخته شده. چشم آکوای آن نماد همین نگاه همیشه بیدار است.</p>
<p>همین چشم در هر دو نوشته تکرار می‌شود: در دو حرف A انگلیسی و در نقطه «ز» فارسی. یک ایده، در نشانه و هر دو زبان.</p></div></div>''')

# --- 02 mark
mark_light = svg(MW*300, 300, u_mark(0, 0, 300), pad=40, label='نشانه آبزیار')
mark_sec = sec('۰۲', 'نشانه', 'The Mark', f'''<div class="cols2 eq">
{tile(mark_light, '#FFFFFF', 'نشانه اصلی', SL[500], 'tall')}
{tile(cons_svg, INK, f'ساختار: {fa(ncirc)} کمان دایره، با شعاع‌هایی از یک دنباله طلایی', SL[400], 'tall')}
</div>
<ul class="facts"><li><b>{fa(13)}</b><span>قطعه، همه از کمان دایره</span></li><li><b>φ</b><span>شعاع‌ها از یک خانواده با نسبت طلایی</span></li><li><b>{fa(1)}</b><span>چشم آکوا، تنها رنگ زنده نشانه</span></li></ul>''',
    lead='میگوی جمع‌شده، ساده و هندسی. هیچ خط آزادی در آن نیست؛ هر لبه یک کمان دقیق است، برای همین در اندازه آیکون تا تابلوی بزرگ تمیز می‌ماند.')

# --- 03 logotypes
lt = sec('۰۳', 'لوگوتایپ', 'Logotype', f'''
<div class="lt-row">{tile(cons_word('en'), '#FFFFFF', 'انگلیسی: حروف بزرگ هندسی با فاصله باز؛ نوک A گرد و چشم آکوا در هر دو A', SL[500])}</div>
<div class="lt-row">{tile(cons_word('fa'), '#FFFFFF', 'فارسی: ساقه‌های صاف، کمان‌های دقیق دایره، کشیده بلند؛ نقطه «ز» همان چشم آکواست', SL[500])}</div>
<ul class="facts"><li><b>یک ضخامت</b><span>ضخامت خطوط فارسی و انگلیسی برابر است</span></li><li><b>یک شعاع</b><span>گردی گوشه‌ها در هر دو زبان یکسان است</span></li><li><b>یک چشم</b><span>نقطه آکوا در هر دو هم‌اندازه است</span></li></ul>''',
    lead='دو نوشته مثل یک خانواده طراحی شده‌اند: نوار کم‌ارتفاع و کشیده، خطوط با ضخامت یکسان، و یک قاعده برای گوشه‌ها.')

# --- 04 lockups
L = lambda fn, **k: lock_svg(fn, pad=26, **k)
lk = sec('۰۴', 'ترکیب‌ها', 'Lockups', f'''<div class="grid g2">
{tile(L(lock_fa, H=200), '#FFFFFF', 'افقی فارسی، نسخه اصلی', SL[500])}
{tile(L(lock_en, H=200), '#FFFFFF', 'افقی انگلیسی', SL[500])}
{tile(L(lock_bi, H=200), '#FFFFFF', 'دوزبانه', SL[500])}
{tile(svg(MW*200, 200, u_mark(0, 0, 200), pad=40), '#FFFFFF', 'نشانه تنها', SL[500])}
{tile(L(stack, kind='fa', H=200), '#FFFFFF', 'عمودی فارسی', SL[500])}
{tile(L(stack, kind='en', H=200), '#FFFFFF', 'عمودی انگلیسی', SL[500])}
</div>''', lead='نشانه همیشه سمت چپ نوشته است. فاصله نشانه تا نوشته و اندازه نوشته در همه ترکیب‌ها ثابت است.')

# --- 05 colour
def chip(hexv, name, en, dark=False, big=False):
    fg = '#FFFFFF' if dark else INK
    return f'<div class="chip{" big" if big else ""}" style="background:{hexv};color:{fg}"><b>{name}</b><span>{en}</span><code>{hexv}</code></div>'
scale = lambda S, keys: ''.join(f'<div style="background:{S[k]}" title="{S[k]}"><span style="color:{"#fff" if k>=500 else INK}">{fa(k)}</span></div>' for k in keys)
col = sec('۰۵', 'رنگ', 'Colour', f'''<div class="chips">
{chip(INK, 'سرمه‌ای شب', 'Abziyar Ink', True, True)}{chip(AQ, 'آکوا', 'Abziyar Aqua', False, True)}
{chip(DEEP, 'آبی عمیق', 'Deep Water', True)}{chip(AQT, 'آکوای متن', 'Aqua Text', True)}{chip(SL[500], 'خاکستری سرد', 'Slate', True)}{chip(SL[50], 'مه', 'Mist')}
</div>
<div class="scale">{scale(AQS, [50,100,200,300,400,500,600,700,800,900,950])}</div>
<div class="scale">{scale(SL, [0,50,100,200,300,400,500,600,700,800,900,950])}</div>
<p class="note">آکوا کم و دقیق استفاده می‌شود: چشم، نقطه، یک تأکید. بیشتر سطح‌ها سفید، مه یا سرمه‌ای‌اند. برای متن آکوا روی زمینه سفید از «آکوای متن» استفاده کنید.</p>''',
    lead='یک پایه تقریبا سیاه، سطح‌های تمیز، و یک رنگ زنده: آکوا، رنگ آب سالم و اکسیژن.')

# --- 06 backgrounds
def bgtile(bg, ink, eye, cap, fg, fn=lock_fa):
    return tile(lock_svg(fn, style=colors(ink, eye), pad=26, H=200), bg, cap, fg)
bgs = sec('۰۶', 'روی زمینه‌ها', 'On Backgrounds', f'''<div class="grid g3">
{bgtile('#FFFFFF', INK, AQ, 'سرمه‌ای روی سفید', SL[500])}
{bgtile(INK, '#FFFFFF', AQ, 'سفید روی سرمه‌ای', SL[400])}
{bgtile(DEEP, '#FFFFFF', AQ, 'سفید روی آبی عمیق', AQS[200])}
{bgtile(AQ, INK, '#FFFFFF', 'سرمه‌ای روی آکوا، چشم سفید', INK)}
{bgtile(SL[50], SL[500], SL[500], 'تک‌رنگ خاکستری', SL[500], lock_en)}
{bgtile(INK, '#FFFFFF', '#FFFFFF', 'تک‌رنگ سفید', SL[400], lock_en)}
</div>''', lead='روی هر زمینه فقط این شش حالت مجاز است. روی زمینه آکوا، چشم سفید می‌شود تا دیده شود.')

# --- 07 clear space & min size
b, w, h = lock_en(H=200); x = 200*.30; pad = x
cs_svg = svg(w+2*pad, h+2*pad, f'<rect x="0" y="0" width="{w+2*pad}" height="{h+2*pad}" fill="none" stroke="{AQ}" stroke-dasharray="6 6" stroke-width="1.5"/>'
             f'<rect x="{pad}" y="{pad}" width="{w}" height="{h}" fill="none" stroke="{SL[300]}" stroke-width="1"/>'
             f'<g transform="translate({pad},{pad})">{b}</g>'
             + ''.join(f'<rect x="{xx}" y="{yy}" width="{x}" height="{x}" fill="{AQ}" fill-opacity=".14"/><text x="{xx+x/2}" y="{yy+x/2+7}" class="xx" text-anchor="middle">x</text>' for xx, yy in ((0, 0), (w+pad, 0), (0, h+pad), (w+pad, h+pad))), pad=12)
ms = sec('۰۷', 'حریم و اندازه کمینه', 'Clear Space & Minimum Size', f'''<div class="cols2 eq">
{tile(cs_svg, '#FFFFFF', 'حریم: x برابر ارتفاع حروف انگلیسی، از هر چهار طرف', SL[500])}
<figure class="tile" style="background:#FFFFFF"><div class="mins">
<div><div style="width:24px">{svg(MW*200, 200, u_mark(0, 0, 200))}</div><span>نشانه<br><b>۲۴ پیکسل · ۸ میلی‌متر</b></span></div>
<div><div style="width:120px">{lock_svg(lock_fa, pad=0, H=200)}</div><span>ترکیب افقی<br><b>۱۲۰ پیکسل · ۳۰ میلی‌متر</b></span></div>
<div><div style="width:120px">{lock_svg(lock_en, pad=0, H=200)}</div><span>ترکیب انگلیسی<br><b>۱۲۰ پیکسل · ۳۰ میلی‌متر</b></span></div>
</div><figcaption style="color:{SL[500]}">کوچک‌تر از این اندازه‌ها از نشانه تنها استفاده کنید</figcaption></figure>
</div>''', lead='اطراف لوگو همیشه خالی می‌ماند تا نفس بکشد. هیچ متن، تصویر یا لبه‌ای وارد این حریم نمی‌شود.')

# --- 08 app icon
ic = sec('۰۸', 'آیکون اپ', 'App Icon', f'''<div class="icons">
<div class="ic">{icon(INK, '#FFFFFF', AQ, ring=True, rc='rgba(255,255,255,.16)')}<span>اصلی</span></div>
<div class="ic">{icon(AQ, INK, '#FFFFFF')}<span>آکوا</span></div>
<div class="ic">{icon('#FFFFFF', INK, AQ, ring=True)}<span>روشن</span></div>
<div class="sizes"><div class="ic sm s64">{icon(INK, '#FFFFFF', AQ, 64, ring=True, rc='rgba(255,255,255,.16)')}<span>۶۴</span></div><div class="ic sm s32">{icon(INK, '#FFFFFF', AQ, 32, ring=True, rc='rgba(255,255,255,.16)')}<span>۳۲</span></div><div class="ic sm s16">{icon(INK, '#FFFFFF', AQ, 16, ring=True, rc='rgba(255,255,255,.2)')}<span>۱۶</span></div></div>
</div>''', dark=True, lead='نشانه تنها، با گوشه‌های استاندارد اپل. نسخه اصلی سرمه‌ای با چشم آکواست و در صفحه گوشی بین آیکون‌های دیگر فوری دیده می‌شود.')

# --- 09 patterns
pt = sec('۰۹', 'الگوها', 'Patterns', f'''<div class="grid g3 pats">
{tile(pat_eye(), INK, 'چشم: شبکه نقطه‌ها با تراکم آکوا', SL[500])}
{tile(pat_ripple(), DEEP, 'موج استخر: دایره‌های هم‌مرکز', SL[500])}
{tile(pat_ponds(), SL[50], 'استخرها: هر خانه یک استخر، نقطه آکوا یعنی پایش فعال', SL[500])}
{tile(pat_kashida(), '#FFFFFF', 'کشیده: خطوط هم‌ضخامت لوگوتایپ فارسی', SL[500])}
{tile(pat_marks(), AQS[900], 'نشانه‌ها: تکرار آرام نشانه، هم‌رنگ زمینه', SL[500])}
{tile(pat_wave(), AQ, 'جریان: خطوط موجی روی آکوا', SL[500])}
</div>''', lead='شش الگو از اجزای خود هویت ساخته شده‌اند: چشم، کمان، استخر، کشیده و نشانه. برای پس‌زمینه، بسته‌بندی، اسلاید و صفحه ورود.')

# --- 10 typography
ty = sec('۱۰', 'حروف‌نگاری', 'Typography', f'''<div class="cols2 eq">
<div class="type fa"><span class="tl">فارسی · وزیرمتن</span><div class="ag">آب ز</div><p class="w7">مدیریت دقیق هر استخر</p><p class="w4">اکسیژن محلول، خوراک روزانه و پیش‌بینی رشد، همه در یک نگاه.</p><p class="wts">نازک · معمولی · متوسط · پررنگ</p></div>
<div class="type en"><span class="tl">English · Inter</span><div class="ag">Aa</div><p class="w7">Every pond, precisely managed</p><p class="w4">Dissolved oxygen, daily feed and growth forecasts at a glance.</p><p class="wts">Light · Regular · Medium · Semibold</p></div>
</div>''', lead='دو قلم ساده و خوانا برای متن‌ها، در کنار لوگوتایپ. لوگوتایپ هرگز با قلم تایپ نمی‌شود؛ همیشه از فایل اصلی استفاده کنید.')

# --- 11 applications
ap = sec('۱۱', 'کاربردها', 'Applications', f'''<div class="apps">
<figure class="tile app" style="background:{SL[100]}"><div class="cards">{card_front()}{card_back()}</div><figcaption style="color:{SL[500]}">کارت ویزیت</figcaption></figure>
<figure class="tile app" style="background:{AQS[50]}"><div class="phonewrap">{phone()}</div><figcaption style="color:{SL[500]}">صفحه آغاز اپ</figcaption></figure>
<figure class="tile app" style="background:{SL[200]}">{sign()}<figcaption style="color:{SL[600]}">تابلوی استخر در مزرعه</figcaption></figure>
<figure class="tile app" style="background:{SL[100]}"><div class="letterwrap">{letter()}</div><figcaption style="color:{SL[500]}">سربرگ</figcaption></figure>
</div>''', lead='از گوشی مزرعه‌دار تا تابلوی کنار استخر، هویت همیشه یکی است: سرمه‌ای، سفید و یک نقطه آکوا.')

# --- 12 misuse
mis = [('stretch', 'کشیده یا فشرده نکنید'), ('rotate', 'نچرخانید'), ('recolor', 'رنگ چشم را عوض نکنید'), ('outline', 'دورخط نکنید'), ('shadow', 'سایه و جلوه اضافه نکنید'), ('busy', 'روی زمینه کم‌تضاد نگذارید')]
mu = sec('۱۲', 'استفاده نادرست', 'Misuse', '<div class="grid g3 mis">' + ''.join(f'<figure class="tile bad" style="background:#FFFFFF">{misuse(k)}<figcaption>{c}</figcaption></figure>' for k, c in mis) + '</div>',
         lead='لوگو همیشه از فایل اصلی و بدون تغییر استفاده می‌شود.')

end = f'''<section class="end"><div class="wrap">{lock_svg(lock_fa, style=colors('#FFFFFF', AQ), pad=10, H=200)}<p>آبزیار · راهنمای هویت بصری · نسخه ۱</p></div></section>'''

CSS = f'''
:root{{--ink:{INK};--aq:{AQ};--bg:{SL[50]};--fg:{INK};--mute:{SL[500]};color-scheme:light}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--fg);font:16px/1.9 Vazirmatn,Tahoma,sans-serif;-webkit-font-smoothing:antialiased}}
.wrap{{max-width:1120px;margin:0 auto;padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))}}
svg{{display:block;width:100%;height:auto}}
.en,.num,code,.pt,.lt{{font-family:Inter,system-ui,sans-serif}}
.cover{{background:{INK};color:#fff;padding-block:28px 40px;min-height:100svh;display:flex}}
.cv{{display:grid;grid-template-rows:auto 1fr auto auto;gap:24px;width:100%}}
.cvtop,.cvbot{{display:flex;justify-content:space-between;gap:16px;font-size:14px;color:{SL[400]};flex-wrap:wrap}}
.cvtop .en{{letter-spacing:.18em;text-transform:uppercase;font-size:12px}}
.cvmark{{display:grid;place-items:center;min-height:0}}
.cvmark svg{{max-width:min(520px,80vw);max-height:56svh}}
.cvlock svg{{max-width:min(560px,100%);margin-inline:auto}}
.cvlock{{direction:ltr}}
.cons .cg{{stroke:{AQ};stroke-opacity:.22;stroke-width:1;vector-effect:non-scaling-stroke}}
.cons .cc{{fill:none;stroke:{AQ};stroke-opacity:.45;stroke-width:1;vector-effect:non-scaling-stroke}}
.cons .cp{{fill:{AQ}}}
.cons .co{{fill:none;stroke:#fff;stroke-width:1.6;vector-effect:non-scaling-stroke}}
.consw .ln{{stroke:{AQ};stroke-opacity:.6;stroke-width:1;vector-effect:non-scaling-stroke}}
.consw .lt{{fill:{SL[500]};font-size:44px;letter-spacing:.04em}}
.consw .wf{{fill:{INK}}} .consw .wd{{fill:{AQ}}}
.sec{{padding-block:88px}}
.sec.dark{{background:{INK};color:#fff}}
.sec.dark .lead{{color:{SL[400]}}}
.sh{{display:flex;align-items:baseline;gap:18px;margin-bottom:10px}}
.num{{font-size:15px;font-weight:600;color:{AQ};letter-spacing:.08em}}
h2{{margin:0;font-size:clamp(28px,4vw,40px);line-height:1.25;font-weight:700;letter-spacing:-.01em}}
.sh .en{{margin:2px 0 0;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:{SL[400]}}}
.lead{{max-width:62ch;color:{SL[600]};margin:6px 0 34px;font-size:17px}}
.tile{{margin:0;border-radius:22px;padding:clamp(18px,3vw,36px);display:grid;gap:14px;align-content:center;min-width:0}}
.tile figcaption{{font-size:13px;text-align:center}}
.tile.tall{{min-height:420px}}
.tile.tall svg{{max-height:340px;max-width:100%}}
.cols2{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px;align-items:center}}
.cols2.eq{{align-items:stretch}}
.grid{{display:grid;gap:20px}}
.g2{{grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))}}
.g3{{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}}
.g2 .tile svg,.g3 .tile svg{{max-height:220px}}
.big-quote{{font-size:clamp(34px,5.4vw,60px);line-height:1.3;font-weight:700;letter-spacing:-.01em}}
.txt p{{margin:0 0 14px;color:{SL[600]};max-width:58ch}} .txt b{{color:{INK}}}
.facts{{list-style:none;padding:0;margin:26px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}}
.facts li{{background:#fff;border-radius:16px;padding:16px 20px;display:grid;gap:2px}}
.facts b{{font-size:22px;color:{INK}}} .facts span{{font-size:14px;color:{SL[500]}}}
.lt-row{{margin-bottom:20px}} .lt-row .tile{{padding:clamp(14px,2.4vw,30px)}}
.lt-row svg{{direction:ltr}}
.chips{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}}
.chip{{border-radius:18px;padding:18px;min-height:140px;display:grid;align-content:end;gap:0;box-shadow:inset 0 0 0 1px rgba(11,18,32,.06)}}
.chip.big{{grid-column:span 2;min-height:220px}}
@media (max-width:640px){{.chips{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
.chip b{{font-size:17px}} .chip span{{font-size:12px;opacity:.75;font-family:Inter,sans-serif}} .chip code{{font-size:13px;opacity:.85;direction:ltr;text-align:right}}
.scale{{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border-radius:14px;overflow:hidden;margin-top:14px;direction:ltr}}
.scale div{{height:58px;display:grid;place-items:end start;padding:6px 8px}} .scale span{{font-size:12.5px;font-weight:500}}
.note{{color:{SL[600]};font-size:14px;margin-top:18px;max-width:70ch}}
.mins{{display:grid;gap:26px;justify-items:center;padding-block:20px}}
.mins>div{{display:grid;justify-items:center;gap:8px;text-align:center;font-size:13px;color:{SL[500]}}}
.mins b{{color:{INK};font-weight:500}}
.xx{{font:italic 600 28px Inter,sans-serif;fill:{AQT}}}
.icons{{display:flex;flex-wrap:wrap;gap:34px;align-items:end}}
.sizes{{display:flex;gap:22px;align-items:end}} .ic{{display:grid;gap:10px;justify-items:center;color:{SL[400]};font-size:13px}}
.ic svg{{width:150px}} .ic.s64 svg{{width:64px}} .ic.s32 svg{{width:32px}} .ic.s16 svg{{width:16px}}
.pats .tile{{padding:0;overflow:hidden;gap:0}} .pats .tile svg{{max-height:none}} .pats figcaption{{padding:12px;background:#fff}}
.apps{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:20px}}
.app{{min-height:460px}}
.cards{{display:grid;gap:18px;justify-items:center}} .card{{max-width:340px;filter:drop-shadow(0 18px 30px rgba(11,18,32,.18))}}
.phonewrap{{display:grid;place-items:center}} .phone{{max-width:240px;filter:drop-shadow(0 24px 40px rgba(11,18,32,.25))}}
.sign{{max-width:440px;margin-inline:auto}}
.letterwrap{{display:grid;place-items:center}} .letter{{max-width:300px;filter:drop-shadow(0 18px 34px rgba(11,18,32,.16))}}
.card .cn{{font:700 13px Vazirmatn,sans-serif;fill:{INK}}} .card .cr{{font:400 10.5px Vazirmatn,sans-serif;fill:{SL[500]}}}
.phone .pt{{font-size:11px;letter-spacing:.42em;fill:{SL[400]}}}
.sign .sg{{font:700 52px Vazirmatn,sans-serif;fill:#fff}} .sign .sgs{{font:500 17px Vazirmatn,sans-serif;fill:{SL[300]}}}
.type{{background:#fff;border-radius:22px;padding:30px;display:grid;gap:6px}}
.type .tl{{font-size:13px;color:{SL[500]}}} .type .ag{{font-size:110px;line-height:1.1;font-weight:700;color:{INK}}}
.type .w7{{font-size:24px;font-weight:700;margin:0}} .type .w4{{margin:0;color:{SL[600]}}} .type .wts{{margin:6px 0 0;font-size:13px;color:{SL[500]}}}
.type.en{{font-family:Inter,sans-serif;direction:ltr;text-align:left}} .type.en .ag{{font-weight:600}}
.mis .tile{{position:relative}} .bad::after{{content:"";position:absolute;top:16px;left:16px;width:26px;height:26px;border-radius:50%;background:#C21F3A url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'%3E%3Cpath d='M8 8l10 10M18 8L8 18' stroke='white' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E")}}
.mis figcaption{{color:#C21F3A !important;font-weight:500}}
.end{{background:{INK};padding-block:90px;color:{SL[400]};text-align:center}}
.end svg{{max-width:min(420px,100%);margin:0 auto 18px}}
'''

html = f'''<title>هویت بصری آبزیار</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Vazirmatn:wght@300;400;500;700&display=swap">
<style>{CSS}</style>
<div dir="rtl" lang="fa">
{DEFS}
{cover}{idea}{mark_sec}{lt}{lk}{col}{bgs}{ms}{ic}{pt}{ty}{ap}{mu}{end}
</div>'''
os.makedirs('bb', exist_ok=True)
open('bb/index.html', 'w').write(html)
print(len(html), html.count('هٔ') + html.count('ۀ'), html.count('—'))
