import os, sys, json
from kit import *
import screens_round as R
import screens_pond as PD

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'out')
os.makedirs(OUT, exist_ok=True)

FRAMES = {}
for i, (t, note, fn) in enumerate(R.PHONES, 1):
    FRAMES[f'round-{i}'] = fn()
FRAMES['round-desk'] = R.desk_round()
FRAMES['pond-phone'] = PD.pond_phone()
FRAMES['pond-desk'] = PD.pond_desk()

def standalone():
    css = all_css(inline_font=True)
    for k, body in FRAMES.items():
        for t in ('day', 'night'):
            html = f'<!doctype html><html lang="fa" dir="rtl" data-theme="{t}"><head><meta charset="utf-8"><style>{css}\nhtml,body{{margin:0;background:var(--bg)}} .wrap{{display:inline-block;padding:24px}}</style></head><body><div class="az wrap" dir="rtl" lang="fa">{body}</div></body></html>'
            open(f'{OUT}/{k}_{t}.html', 'w', encoding='utf8').write(html)

PAGE_CSS = '''
[hidden] { display: none !important; }
html, body { margin: 0; }
table { color: inherit; font: inherit; }
body { background: var(--bg); color: var(--text); }
.pg { min-height: 100vh; background: var(--bg); color: var(--text); font-family: var(--font-sans); }
.pg[data-theme="day"] { color-scheme: light; } .pg[data-theme="night"] { color-scheme: dark; }
.pg-head { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 90; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px;
  padding-block: 12px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
  background: var(--material-bar); -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%); box-shadow: 0 1px 0 var(--border); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 89; background: var(--bg); }
.pg-head h1 { margin: 0; font-size: 19px; line-height: 28px; font-weight: 700; text-wrap: balance; }
.pg-head p { margin: 0; font-size: 13px; line-height: 20px; color: var(--text-2); }
.pg-head .grow { flex: 1 1 260px; min-width: 0; }
.pg-wrap { max-width: 1560px; margin: 0 auto; padding: 32px max(16px, env(safe-area-inset-right, 0px)) 80px max(16px, env(safe-area-inset-left, 0px)); display: flex; flex-direction: column; gap: 56px; }
.pg-intro { max-width: 760px; display: flex; flex-direction: column; gap: 12px; }
.pg-intro p { margin: 0; font-size: 16px; line-height: 28px; color: var(--text-2); }
.pg-intro p b { color: var(--text); }
.pg-sec { display: flex; flex-direction: column; gap: 24px; }
.pg-sec__head { display: flex; flex-direction: column; gap: 4px; max-width: 820px; }
.pg-sec__k { font-size: 13px; line-height: 20px; font-weight: 600; color: var(--accent-text); }
.pg-sec__head h2 { margin: 0; font-size: 26px; line-height: 38px; font-weight: 700; text-wrap: balance; }
.pg-sec__head p { margin: 0; font-size: 15px; line-height: 26px; color: var(--text-2); }
.pg-phones { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr)); gap: 48px 32px; }
.pg-item { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.pg-cap { display: flex; flex-direction: column; gap: 4px; }
.pg-cap b { font-size: 16px; line-height: 24px; font-weight: 700; display: flex; gap: 8px; align-items: center; }
.pg-cap b i { font-style: normal; display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--text); color: var(--bg); font-size: 13px; }
.pg-cap span { font-size: 14px; line-height: 24px; color: var(--text-2); }
.pg-fit { position: relative; width: 100%; }
.pg-fit > .pg-inner { position: absolute; top: 0; right: 0; transform-origin: top right; }
.pg-desk { border-radius: 20px; overflow: hidden; box-shadow: 0 0 0 1px var(--border), 0 24px 60px rgba(11,18,32,.12); }
.pg-two { display: grid; grid-template-columns: minmax(300px, 420px) minmax(0, 1fr); gap: 32px; align-items: start; }
@media (max-width: 900px) { .pg-two { grid-template-columns: minmax(0, 1fr); } }
.pg-rules { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(380px, 100%), 1fr)); gap: 12px; align-content: start; }
.pg-rule { background: var(--surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-1); padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.pg-rule b { font-size: 15px; line-height: 24px; }
.pg-rule span { font-size: 14px; line-height: 22px; color: var(--text-2); }
.pg-link { color: var(--accent-text); font-weight: 600; text-decoration: none; }
'''

PAGE_JS = '''
(function(){
  var pg = document.querySelector('.pg');
  function sysNight(){ var r = document.documentElement.getAttribute('data-theme'); if (r === 'dark') return true; if (r === 'light') return false; return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches; }
  var saved = null; try { saved = localStorage.getItem('fx-theme'); } catch(e) {}
  function setTheme(t){ pg.setAttribute('data-theme', t); document.querySelectorAll('[data-t]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.t === t)); }); }
  setTheme(saved || (sysNight() ? 'night' : 'day'));
  document.querySelectorAll('[data-t]').forEach(function(b){ b.onclick = function(){ setTheme(b.dataset.t); try { localStorage.setItem('fx-theme', b.dataset.t); } catch(e) {} }; });
  function fit(){ document.querySelectorAll('.pg-fit').forEach(function(f){ var inner = f.firstElementChild; var w = inner.offsetWidth, h = inner.offsetHeight; var avail = f.clientWidth;
      var s = Math.min(1, avail / w); inner.style.transform = 'scale(' + s + ')'; f.style.height = (h * s) + 'px'; }); }
  window.addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit); fit(); setTimeout(fit, 400);
})();
'''

def fitbox(html, extra=''):
    return f'<div class="pg-fit"><div class="pg-inner {extra}">{html}</div></div>'

PEND = '<span class="fx-pend">پیشنهادی، منتظر تأیید</span>'

def page():
    tokens = tokens_css(False)
    night = re.search(r'\[data-theme="night"\]\s*{([^}]*)}', tokens).group(1)
    theme_css = (f'@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{{night} color-scheme: dark; }} }}\n'
                 f':root[data-theme="dark"] {{{night} color-scheme: dark; }}\n')
    css = tokens + '\n' + theme_css + bundle_css() + '\n' + B.EXTRA_CSS + '\n' + CSS + '\n' + PAGE_CSS
    phones = ''
    for i, (t, note, fn) in enumerate(R.PHONES, 1):
        tag = f' {PEND}' if i == 2 else ''
        phones += f'<div class="pg-item"><div class="pg-cap"><b><i>{fa(i)}</i>{t}{tag}</b><span>{note}</span></div>{fitbox(FRAMES[f"round-{i}"])}</div>'
    rules = [
        ('کیبورد خود گوشی', 'دکمه‌ای اختراع نکردیم؛ کیبورد عددی iOS و اندروید با ممیز. همان تصمیمی که در وایرفریم ک۲ گرفتی.'),
        ('هیچ عددی بی‌صدا رد نمی‌شود', 'غیرعادی پرسیده می‌شود، ناممکن ذخیره نمی‌شود و عدد پاک نمی‌شود، زیر آستانه کار فوری می‌آورد.'),
        ('یک دکمه اصلی', 'در هر صفحه فقط یک کار اصلی، پایین و در دسترس شست؛ دو کنترل هم‌نام هرگز کنار هم نیستند.'),
        ('قفل بعد از ثبت', 'کارشناس پیش از ثبت همه را یک‌جا می‌بیند؛ بعد از ثبت فقط «گزارش اشتباه به مالک» دارد.'),
        ('بدون اینترنت', 'هر ثبت اول روی گوشی ذخیره می‌شود و مسیرش همیشه پیداست: روی گوشی، در صف ارسال، رسید.'),
        ('دسکتاپ با صفحه‌کلید', 'در دسکتاپ و تبلت افقی کل دور یک جدول است با Tab و Enter؛ ثبت فقط با دکمه.'),
    ]
    prules = [
        ('۱. الان چه شده و چه کردند؟', 'کارت سفید با حلقه قرمز: عدد بزرگ، کاری که کارشناس انجام داده و اندازه‌گیری بعدی. تماس با کارشناس یک لمس است.'),
        ('۲. مشاور چه می‌گوید؟', 'کارت آکوای عمیق، تنها بخش پررنگ صفحه. هر پیشنهاد اثرش را با عدد می‌گوید و «چرا این پیشنهاد» دارد. هیچ عددی خودکار جایی ثبت نمی‌شود.'),
        ('۳. دوره تا اینجا', 'چهار عدد در یک پنل. عدد محاسبه‌شده برچسب «تخمینی» دارد و مبنایش زیر خودش نوشته شده است.'),
        ('۴. روندها', f'زمان راست‌به‌چپ، امروز سمت چپ، آستانه خط‌چین قرمز. {PEND}'),
        ('۵. ثبت‌ها', f'ثبت‌های کارشناس قفل‌اند؛ صاحب مزرعه با دلیل و تا ۴۸ ساعت اصلاح می‌کند. {PEND}'),
    ]
    pond_rules = ''.join(f'<div class="pg-rule"><b>{a}</b><span>{b}</span></div>' for a, b in prules)
    rules_html = ''.join(f'<div class="pg-rule"><b>{a}</b><span>{b}</span></div>' for a, b in rules)
    body = f'''<div class="pg az" dir="rtl" lang="fa" data-theme="day">
<header class="pg-head"><div class="grow"><h1>طراحی نهایی آبزیار، صفحه‌های مرجع</h1><p>دروازه اول: پیش از ساخت همه ۴۷ مسیر | داده نمونه: سه‌شنبه ۶ آبان ۱۴۰۵</p></div>
<div class="az-seg" role="group" aria-label="حالت رنگ"><button data-t="day" aria-pressed="true">روز</button><button data-t="night" aria-pressed="false">شب</button></div></header>
<div class="pg-wrap">
<div class="pg-intro"><p>این دو صفحه با <b>سیستم دیزاین ۲٫۴</b> (iOS 26، شیشه مایع برای ناوبری، محتوای یکدست) ساخته شده‌اند و از روی وایرفریم‌های ک۲ و م۳. هر صفحه در گوشی و دسکتاپ، و با دکمه بالا در روز و شب دیده می‌شود. وقتی این دو را تأیید کنی، همین زبان روی همه ۴۷ مسیر می‌رود.</p>
<p>صفحه سوم مرجع، <a class="pg-link" href="https://claude.ai/artifact/HLM4NRmcRY3RNxbAUF4Zbz">داشبورد صاحب مزرعه</a>، قبلاً ساخته شده است و همین قاعده‌ها را دارد. برچسب «پیشنهادی، منتظر تأیید» یعنی آن جزء تصمیم تو را لازم دارد.</p></div>

<section class="pg-sec"><div class="pg-sec__head"><span class="pg-sec__k">مرجع ۱، کارشناس مزرعه، مسیر ک۲</span><h2>دور اکسیژن و دمای صبح</h2><p>مهم‌ترین ثبت روزانه و حساس‌ترین صفحه اپ: ثبت کارشناس بعداً قابل اصلاح نیست، پس دقت باید در لحظه ورود ساخته شود. شش حالت گوشی به ترتیب کار کنار استخر.</p></div>
<div class="pg-phones">{phones}</div>
<div class="pg-item"><div class="pg-cap"><b><i>۷</i>همان دور در دسکتاپ و تبلت افقی</b><span>یک جدول برای همه استخرها، با عدد دیروز در هر ردیف و پنل خانه فعال که مرزها و میانبرها را نشان می‌دهد.</span></div>{fitbox(FRAMES["round-desk"], "pg-desk")}</div>
<div class="pg-rules">{rules_html}</div>
</section>

<section class="pg-sec"><div class="pg-sec__head"><span class="pg-sec__k">مرجع ۲، صاحب مزرعه، مسیرهای م۳ و د۲</span><h2>جزئیات استخر ۳</h2><p>صاحب مزرعه از هشدار صبح به این صفحه می‌آید. ترتیب صفحه همان ترتیب سؤال‌های اوست: الان چه شده و چه کردند؟ مشاور چه می‌گوید و آخرش چه می‌شود؟ دوره تا اینجا چطور بوده؟ و چه کسی چه چیزی ثبت کرده است؟</p></div>
<div class="pg-two"><div class="pg-item"><div class="pg-cap"><b><i>۸</i>گوشی</b><span>هر بخش هویت خودش را دارد تا در یک نگاه از هم جدا شوند.</span></div>{fitbox(FRAMES["pond-phone"])}</div>
<div class="pg-rules" style="grid-template-columns:minmax(0,1fr);max-width:520px">{pond_rules}</div></div>
<div class="pg-item"><div class="pg-cap"><b><i>۹</i>دسکتاپ</b><span>مشاور هوشمند ستون کنار صفحه است و جدول ثبت‌ها تمام‌عرض. ستون آخر مهلت اصلاح صاحب مزرعه را برای هر ثبت نشان می‌دهد.</span></div>{fitbox(FRAMES["pond-desk"], "pg-desk")}</div>
</section>
</div></div>'''
    head = ('<title>طراحی نهایی آبزیار</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
            '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&display=swap">\n')
    return f'{head}<style>{css}</style>\n{body}\n<script>{PAGE_JS}</script>\n'

if __name__ == '__main__':
    standalone()
    open(f'{OUT}/final-ui-reference.html', 'w', encoding='utf8').write(page())
    print('ok', len(FRAMES))
