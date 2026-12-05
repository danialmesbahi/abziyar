# Build the hi-fi page of all 47 flows: wireframe boards + notes, rendered with the Abziyar design system.
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
# 1) wf.py = wireframe engine + hi-fi skin (later definitions win)
src = open(f'{HERE}/wf_base.py', encoding='utf8').read()
skin = open(f'{HERE}/skin.py', encoding='utf8').read()
open(f'{HERE}/wf.py', 'w', encoding='utf8').write(src + '\n\n' + skin)
import page, hf_css
import f_base, f_k2, f_k, f_owner, f_other, f_ai, f_common, f_samples, f_counter, f_new

P = f'{ROOT}/ds/project'
tokens = open(f'{P}/tokens.css', encoding='utf8').read()
tokens = re.sub(r'@font-face[^}]*}', '', tokens)
bundle = open(f'{P}/components/bundle.css', encoding='utf8').read()
night = re.search(r'\[data-theme="night"\]\s*{([^}]*)}', tokens).group(1)
dark_dev = f'.dev.dark {{{night} color-scheme: dark; background: var(--bg); color: var(--text); }}\n'
base = ('html, body { margin: 0; } body { background: #f5f7fa; font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }\n'
        'body:has(> .pg[data-theme="night"]) { background: #0b1220; }\n'
        '* { box-sizing: border-box; } a { color: inherit; }\n'
        '.pg { background: var(--bg); color: var(--text); min-height: 100vh; font-family: var(--font-sans); }\n'
        '.pg[data-theme="night"] { color-scheme: dark; }\n')
page.CSS = tokens + '\n' + bundle + '\n' + base + hf_css.PAGE + hf_css.DEV + dark_dev

HERO = '''<div class="hero"><h1>طراحی نهایی آبزیار</h1>
<p>همه {FLOWS} مسیر و {TOTAL} صفحه آبزیار، برای همه نقش‌ها، با سیستم طراحی آبزیار: شیشه مایع iOS 26 برای نوارها و کنترل‌ها، محتوای جامد، دکمه‌های کپسولی، رنگ آبی عمیق و فونت وزیرمتن. هر مسیر نسخه گوشی و دسکتاپ دارد و هر صفحه در حالت روز و شب کار می‌کند (کلید بالای صفحه).</p>
<p>کنار هر صفحه یادداشت‌های شماره‌دار رفتار هر بخش را می‌گویند. داده همه صفحه‌ها همان داده نمونه رسمی است: سه‌شنبه ۶ آبان ۱۴۰۵، مزرعه نمونه حسین کریمی، مگر صفحه‌ای که روز دیگری را در عنوانش می‌گوید. دو صفحه با جزئیات بیشتر هم جدا ساخته شده‌اند: <a class="lnk" href="https://claude.ai/artifact/V3VoLir1BE6h4vfFSpVy1S" target="_blank" rel="noopener">صفحه مرجع دور صبح و صفحه استخر</a>.</p>
<details class="review" open><summary>بازبینی پیش از نمایش: چه چیزی در این نسخه عوض شد</summary><div class="rb">
<div><h4>روش</h4><ul><li>همه صفحه‌ها یک بار با چشم و ابزار اندازه‌گیری بازبینی شد، بعد بسته کامل صفحه‌ها برای GPT 6.1 sol با بیشترین دقت فرستاده شد. GPT ۱۰۳ نظر داد: ۳۷ مهم، ۶۱ متوسط و ۵ ریز.</li><li>همه ۳۷ نظر مهم و بیشتر نظرهای متوسط رفع شد. چند نظر با دلیل رد شد و چند مورد تصمیمش با شماست (پایین).</li></ul></div>
<div><h4>مهم‌ترین رفع‌ها</h4><ul>
<li><b>یک روایت برای همه صفحه‌ها:</b> زمان‌ها، عددها و شمارها در همه نقش‌ها یکی شد؛ مثلاً اکسیژن استخر ۳ ساعت ۶:۱۵ عدد ۲٫۸، هواده ۶:۱۸، اندازه‌گیری دوباره ۶:۴۸ عدد ۳٫۶، و وعده ۱ همان استخر نگه داشته شد.</li>
<li><b>هشدار بحرانی بی‌درنگ:</b> اکسیژن بحرانی همان لحظه صفحه هشدار را باز می‌کند، پیش از هر پرسش «درست است؟»؛ در دسکتاپ هم سه گام کار فوری و قاب قرمز دارد، و بعد از روشن کردن هواده کار «اندازه‌گیری دوباره» با ساعتش می‌آید.</li>
<li><b>جلوی اشتباه پیش از ثبت:</b> عددهای ناممکن پذیرفته نمی‌شوند، عدد غیرعادی پیش از ثبت پرسیده می‌شود، و دکمه‌های ثبت مقدار را تکرار می‌کنند (مثل «ثبت ورود ۲٬۰۰۰ کیلوگرم»).</li>
<li><b>بسته شدن روز جدا از کامل بودن:</b> هیچ‌جا «ثبت امروز کامل است» نمی‌آید وقتی ثبتی مانده؛ می‌گوید «روز بسته شد، ۳ ثبت ناقص» و کدام‌ها.</li>
<li><b>خروج از حساب:</b> ثبت‌های ارسال‌نشده دیگر پاک نمی‌شوند؛ روی گوشی برای همان حساب و مزرعه می‌مانند.</li>
<li><b>پول و حساب:</b> پرداخت درگاه حالت «هنوز روشن نیست» دارد تا دوبار پول کم نشود (م۷-۹، صفحه تازه)؛ مبلغ‌های تیم آبزیار و مشاور با هم جور شد؛ استخر-روز از ماه کامل حساب می‌شود.</li>
<li><b>اکسل و جابه‌جایی:</b> واحد ستون، صبح و عصر اکسیژن، تعداد ذخیره‌سازی، ردیف‌های تکراری و برگرداندن ورود همه پیش از اعمال دیده و تأیید می‌شوند؛ جابه‌جایی نرسری پیامدهایش را پیش از دکمه می‌گوید.</li>
<li><b>نمودارها:</b> همه محور عدد و تاریخ دارند و آستانه با عدد نوشته شده است.</li>
<li><b>ظاهر:</b> تراشه‌ها سفید با خط، زرد پررنگ یا قرمز پررنگ؛ آیکن اعلان‌ها دایره پررنگ؛ نام کاربر و زنگ اعلان پایین ستون کناری دسکتاپ؛ رنگ خط‌ها در حالت شب پررنگ‌تر شد.</li></ul></div>
<div><h4>نظرهایی که با دلیل رد شد</h4><ul>
<li><b>رنگ انتخاب در نوار شیشه‌ای:</b> GPT آن را رنگ ملایم ممنوع دانست؛ این همان جنس Liquid Glass تأییدشده سیستم طراحی است و ماند.</li>
<li><b>سایه دکمه‌های نوار بالا:</b> جزو جنس شیشه نوار است، نه دکمه محتوا. سایه بخش انتخاب‌شده کنترل‌های چندگزینه‌ای برداشته شد.</li>
<li><b>روز دوره استخر ۸:</b> GPT روز ۲۹ را درست دانست؛ مهر ۳۰ روز دارد، پس از ۶ مهر تا ۶ آبان ۳۰ روز است و همان ماند.</li>
<li><b>دکمه خاموش کم‌رنگ:</b> عمداً کم‌رنگ است و دلیل خاموش بودن همیشه بالای آن نوشته شده است.</li></ul></div>
<div><h4>تصمیم با شما</h4><ul>
<li>جهت زمان در نمودارها: الان امروز سمت چپ است. سمت راست باشد؟</li>
<li>کارشناس ثبتی را که سرور نپذیرفته (مثلاً ساعت آینده) خودش اصلاح کند یا فقط صاحب مزرعه (ک۸-۱، ک۲-۱۵)؟</li>
<li>خروج با ثبت‌های در صف: ثبت‌ها روی گوشی بمانند (پیشنهاد فعلی) یا خروج تا ارسال ممنوع باشد؟</li>
<li>موجودی منفی انبار زرد بماند یا قرمز شود؟ قرمز الان فقط برای خطر جان استخر است.</li>
<li>مشاور با اجازه صاحب مزرعه عدد برنامه فردا را عوض کند (د۱-۴) یا همیشه فقط بخواند؟</li>
<li>شرط بسته شدن هشدار اکسیژن (اندازه‌گیری دوباره بالای آستانه) را شرکت باید تأیید کند.</li></ul></div>
</div></details></div>'''
LEGEND = '''<div class="legend">
<div class="lg"><h3>دستگاه‌ها</h3><ul><li>گوشی ۳۹۳ در ۸۵۲ (iOS). اندروید همین چیدمان را با کنترل‌های خودش دارد.</li><li>تبلت عمودی: همان مسیر گوشی در ستونی به پهنای ۵۶۰.</li><li>دسکتاپ و تبلت افقی: ۱۴۴۰ در ۹۰۰، با ستون کناری شیشه‌ای.</li><li>جای لمس هر دکمه، تراشه و ردیف دست‌کم ۴۴ نقطه است و برای کار سر استخر ۴۸؛ اگر شکل دیده‌شده کوچک‌تر است، جای لمس دورش بزرگ‌تر است.</li></ul></div>
<div class="lg"><h3>رنگ‌ها معنی دارند</h3><ul><li>آبی: کار اصلی و انتخاب‌شده.</li><li>زرد: غیرعادی یا بی‌اینترنت؛ نگاه دوباره لازم است.</li><li>قرمز: بحرانی؛ فقط وقتی استخر در خطر است.</li><li>سبز: رسید و ذخیره شد.</li></ul></div>
<div class="lg"><h3>قاعده‌های ثابت</h3><ul><li>ثبت کارشناس بعد از «ثبت» قفل است؛ فقط صاحب مزرعه با دلیل و تا مهلت اصلاح می‌کند.</li><li>مشاور هوشمند فقط پیشنهاد می‌دهد و هیچ ثبتی را خودکار عوض نمی‌کند.</li><li>برچسب «پیشنهادی، منتظر تأیید» یعنی تصمیم با Dani است.</li></ul></div>
</div>'''

groups = [
  {'title': 'پایه', 'sub': 'اسکلت مشترک اپ', 'flows': [f_base.BASE]},
  {'title': 'کارشناس مزرعه', 'sub': 'کاربر اصلی؛ بیشتر سر استخر و اغلب بی‌اینترنت', 'flows': [f_k.K1F, f_k2.K2F] + f_k.EXPERT_FLOWS[1:] + [f_new.K12F]},
  {'title': 'صاحب مزرعه', 'sub': 'بیشتر از دور و با گوشی؛ دسکتاپ برای نگاه کامل', 'flows': f_owner.OWNER_FLOWS + [f_new.M12F]},
  {'title': 'مشاور هوشمند', 'sub': 'پیشنهاد برنامه فردا، پیش‌بینی و راهکار برای هر استخر', 'flows': f_ai.AI_FLOWS},
  {'title': 'انباردار', 'sub': 'همان اپ، فقط انبار و بیشتر', 'flows': f_other.OTHER['stk'] + [f_new.A3F]},
  {'title': 'کارشناس مشاور', 'sub': 'با درخواست صاحب مزرعه، فقط خواندنی و محدود به زمان', 'flows': f_other.OTHER['con']},
  {'title': 'همه نقش‌ها', 'sub': 'حساب، اعلان‌ها، اشتراک و گزارش دوره', 'flows': f_common.COMMON_FLOWS},
  {'title': 'نمونه تبلت و حالت شب', 'sub': 'همان مسیرها در تبلت عمودی و در حالت شب', 'flows': f_samples.SAMPLE_FLOWS},
  {'title': 'تیم آبزیار', 'sub': 'پنل مدیریت، دسکتاپ و گوشی', 'flows': f_other.OTHER['team']},
]
ONLY = os.environ.get('ONLY')  # comma list of flow codes for quick builds
if ONLY:
    keep = set(ONLY.split(','))
    groups = [dict(g, flows=[f for f in g['flows'] if f.code in keep]) for g in groups]
    groups = [g for g in groups if g['flows']]

tmp = f'{HERE}/out/_raw.html'
n = page.build(groups, LEGEND, HERO, tmp)
doc = open(tmp, encoding='utf8').read()
LOGO = open(f'{ROOT}/ds/logo.txt').read().strip()
doc = doc.replace('<a class="home-link" href="#home">وایرفریم آبزیار</a>',
                  f'<a class="home-link" href="#home"><img src="{LOGO}" alt=""><span>طراحی نهایی آبزیار</span></a>')
doc = doc.replace('</select></div></header>',
                  '</select><div class="themeseg" role="group" aria-label="حالت"><button data-t="day" aria-pressed="true">روز</button>'
                  '<button data-t="night" aria-pressed="false">شب</button></div></div></header>')

# ---- real logo and illustrations instead of wireframe placeholders
def _ponds():
    cells = [(28,40,'ok'),(118,40,'ok'),(208,40,'crit'),(28,120,'now'),(118,120,''),(208,120,''),(298,120,'')]
    g = ''
    for i,(x,y,k) in enumerate(cells):
        g += f'<rect x="{x}" y="{y}" width="74" height="56" rx="14" fill="url(#w)" stroke="var(--surface)" stroke-width="3"/>'
        g += f'<path d="M{x+14} {y+30} q8 -6 16 0 t16 0 t16 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>'
        if k == 'ok':
            g += f'<circle cx="{x+62}" cy="{y+4}" r="11" fill="var(--ok-solid)"/><path d="M{x+56} {y+4} l4 4 l8 -8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        if k == 'crit':
            g += f'<circle cx="{x+62}" cy="{y+4}" r="11" fill="var(--crit-solid)"/><path d="M{x+62} {y-2} v7 M{x+62} {y+10} v.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
    path = '<path d="M65 68 H155 H245 V120 M245 148 H155 H65" fill="none" stroke="var(--accent-text)" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>'
    me = '<circle cx="65" cy="148" r="13" fill="var(--primary)" stroke="var(--surface)" stroke-width="4"/><circle cx="65" cy="148" r="24" fill="none" stroke="var(--primary)" stroke-opacity=".35" stroke-width="2"/>'
    sun = '<circle cx="340" cy="52" r="22" fill="#F5A524"/><circle cx="340" cy="52" r="34" fill="#F5A524" opacity=".18"/>'
    return (f'<svg viewBox="0 0 400 210" style="width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="#3FCBEB"/><stop offset="1" stop-color="#0589AA"/></linearGradient></defs>{sun}{g}{path}{me}</svg>')
def _empty():
    return ('<svg viewBox="0 0 300 160" style="width:100%;height:100%" aria-hidden="true">'
            '<rect x="50" y="30" width="200" height="100" rx="24" fill="var(--fill-2)" stroke="var(--control-line)" stroke-width="2.5" stroke-dasharray="8 7"/>'
            '<path d="M86 96 q14 -10 28 0 t28 0 t28 0 t28 0" fill="none" stroke="var(--text-3)" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>'
            '<circle cx="150" cy="66" r="18" fill="var(--surface)" stroke="var(--control-line)" stroke-width="2"/>'
            '<path d="M150 57 v18 M141 66 h18" stroke="var(--accent-text)" stroke-width="3" stroke-linecap="round"/></svg>')
doc = re.sub(r'<div class="illus" style="([^"]*)">لوگو</div>', lambda m: f'<img src="{LOGO}" alt="آبزیار" style="{m.group(1)};display:block;box-shadow:var(--shadow-2)">', doc)
doc = doc.replace('<div class="illus" style="height:300px">تصویر: گشت صبح بین استخرها</div>', f'<div class="illus" style="height:300px;padding:18px">{_ponds()}</div>')
doc = doc.replace('<div class="illus" style="height:160px">استخر خالی</div>', f'<div class="illus" style="height:160px;background:none">{_empty()}</div>')

THEME_JS = '''
(function(){
  var pg=document.querySelector('.pg');
  function sysNight(){var r=document.documentElement.getAttribute('data-theme'); if(r==='dark')return true; if(r==='light')return false; return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;}
  var saved=null; try{saved=localStorage.getItem('hf-theme');}catch(e){}
  function setTheme(t){pg.setAttribute('data-theme',t); document.querySelectorAll('[data-t]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.t===t));});}
  setTheme(saved||(sysNight()?'night':'day'));
  document.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){setTheme(b.dataset.t); try{localStorage.setItem('hf-theme',b.dataset.t);}catch(e){}};});
})();
'''
head, rest = doc.split('<body>', 1)
body, tail = rest.split('<script>', 1)
script = tail.rsplit('</script>', 1)[0]
style = re.search(r'<style>(.*)</style>', head, re.S).group(1)
fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap" rel="stylesheet">'
inner = f'<div class="pg" data-theme="day" dir="rtl" lang="fa">{body}</div><script>{THEME_JS}{script}</script>'
art = (f'<title>طراحی نهایی آبزیار</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n{fonts}\n'
       f'<style>{style}</style>\n{inner}\n')
open(f'{HERE}/out/final-ui-all.html', 'w', encoding='utf8').write(art)
full = (f'<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<title>طراحی نهایی آبزیار</title>{fonts}<style>{style}</style></head><body>{inner}</body></html>')
open(f'{HERE}/out/final-ui-all.full.html', 'w', encoding='utf8').write(full)
print('boards', n, 'bytes', len(art))
