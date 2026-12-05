# Presentation of the Abziyar final UI: 16:9 slides (1920x1080) built from board screenshots.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
SH = f'{HERE}/shots'
meta = json.load(open(f'{SH}/meta.json', encoding='utf8'))
groups = json.load(open(f'{HERE}/groups.json', encoding='utf8'))
FLOW = {f['flow']: f for f in meta}
MARK = open('/mnt/project-files/abziyar/brand/logo/finals/y7-eye-back/production/abziyar-y7-icon-eye-back-mark-on-white.svg', encoding='utf8').read()
MARK = re.sub(r'<\?xml.*?\?>', '', MARK); MARK = re.sub(r'<title>.*?</title>', '', MARK, flags=re.S)
FONT = os.path.abspath(f'{HERE}/../ui/ds/project/fonts/Vazirmatn-Variable.woff2')

FA = str.maketrans('0123456789.,', '۰۱۲۳۴۵۶۷۸۹٫٬')
def fa(x): return str(x).translate(FA)
DATE = 'آبان ۱۴۰۵'
N_FLOWS = len(meta); N_BOARDS = sum(len(f['boards']) for f in meta)

SLIDES = []
def add(kind, body, cls=''):
    SLIDES.append((kind, body, cls))

def img(file):
    return f'file://{SH}/{file}'

JD = json.load(open(f'{HERE}/jshots/dims.json'))
def jimg(file, body_h):
    # jpg with baked shadow on the slide colour; negative margins keep the layout box = device body
    j = file[:-4] + '.jpg'; w, h = JD['dims'][j]; pad = JD['pad']; s = body_h / h
    return (f'<img class="j" src="file://{HERE}/jshots/{j}" style="width:{(w + 2 * pad) * s:.1f}px;height:{(h + 2 * pad) * s:.1f}px;'
            f'margin:{-pad * s:.1f}px">')

def kind_of(d):
    c = d['cls']
    return 'T' if 'tablet' in c else 'D' if 'dwrap' in c else 'P'

# ------------------------------------------------------------- cover
add('cover', f'''<div class="cv-mark">{MARK}</div>
<div class="cv-txt"><div class="kick">آبزیار</div><h1>طراحی نهایی محصول</h1>
<p class="lead">همه صفحه‌های اپ آبزیار برای همه نقش‌ها،<br>در اندروید، iOS، وب و دسکتاپ</p>
<div class="cv-stats"><div><b>{fa(N_FLOWS)}</b><span>مسیر کاربری</span></div><div><b>{fa(N_BOARDS)}</b><span>صفحه</span></div><div><b>{fa(5)}</b><span>نقش</span></div><div><b>{fa(4)}</b><span>پلتفرم</span></div></div>
<p class="date">{DATE}</p></div>''')

# ------------------------------------------------------------- contents
def gcount(g):
    fl = [FLOW[c] for c in g['flows']]
    return len(fl), sum(len(f['boards']) for f in fl)
items = ''
for i, g in enumerate(groups, 1):
    nf, nb = gcount(g)
    items += f'<li><b>{fa(i)}</b><div><h3>{g["title"]}</h3><p>{g["sub"]} | {fa(nf)} مسیر، {fa(nb)} صفحه</p></div></li>'
add('page', f'<div class="pad"><div class="eyebrow">در این ارائه</div><h2>از قاعده‌ها تا تک‌تک صفحه‌ها</h2><ul class="toc">{items}</ul></div>')

# ------------------------------------------------------------- rules
rules = [
  ('ثبت دقیق در همان لحظه', 'عدد ناممکن پذیرفته نمی‌شود، عدد غیرعادی پیش از ثبت پرسیده می‌شود، و دکمه ثبت مقدار را تکرار می‌کند؛ مثل «ثبت تلفات ۵۰».'),
  ('ثبت کارشناس قفل است', 'بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند؛ با دلیل و در مهلت مشخص. همه اصلاح‌ها در سابقه می‌ماند.'),
  ('هشدار بحرانی بی‌درنگ', 'اکسیژن زیر آستانه همان لحظه صفحه هشدار را با سه گام کار فوری باز می‌کند و اندازه‌گیری دوباره را با ساعتش یادآوری می‌کند.'),
  ('بی‌اینترنت هم کار می‌کند', 'ثبت‌ها روی گوشی می‌مانند و با برگشت اینترنت به ترتیب فرستاده می‌شوند. وضعیت ارسال همیشه دیده می‌شود.'),
  ('مشاور هوشمند فقط پیشنهاد می‌دهد', 'برنامه فردا، پیش‌بینی ۵ و ۱۰ روزه و راهکار هر استخر را با دلیل و میزان اطمینان می‌گوید و هیچ ثبتی را خودکار عوض نمی‌کند.'),
  ('رنگ معنی دارد', 'آبی برای کار اصلی و انتخاب، زرد برای غیرعادی یا بی‌اینترنت، قرمز فقط وقتی استخر در خطر است، و سبز برای رسید.'),
]
r = ''.join(f'<div class="rule"><b>{fa(i)}</b><div><h3>{t}</h3><p>{x}</p></div></div>' for i, (t, x) in enumerate(rules, 1))
add('page', f'<div class="pad"><div class="eyebrow">قاعده‌های ثابت</div><h2>شش قاعده که در همه صفحه‌ها رعایت شده است</h2><div class="rules r3">{r}</div></div>')

# ------------------------------------------------------------- look
look = [
  ('استاندارد iOS 26', 'نوار بالا، نوار پایین و دکمه‌های کنترل از جنس شیشه مایع اپل‌اند، با همان اندازه‌ها: دکمه ۴۴، نوار پایین ۶۲.'),
  ('محتوای جامد و خوانا', 'کارت‌ها، جدول‌ها و عددها روی سطح جامد می‌نشینند تا زیر آفتاب هم خوانا باشند.'),
  ('عدد ثبت کنار استخر درشت‌تر', 'فیلد عدد ثبت روزانه کارشناس ۵۶ با عدد ۲۴ است؛ بقیه فیلدها ۴۸ با متن ۱۷، مثل فرم‌های iOS.'),
  ('فونت وزیرمتن و رقم فارسی', 'همه متن‌ها و عددهای اپ فارسی است. فقط نوار وضعیت گوشی مال خود iOS است.'),
  ('روز و شب', 'هر صفحه در حالت روز و شب کار می‌کند؛ دور صبح پیش از سپیده با حالت شب نمونه آمده است.'),
  ('رنگ‌های آبزیار', 'فقط رنگ‌های سیستم رنگ آبزیار: آبی عمیق، خاکستری آبی، سبز، زرد و قرمز. بی هیچ رنگ ملایم پس‌زمینه‌ای.'),
]
lk = ''.join(f'<li><h3>{t}</h3><p>{x}</p></li>' for t, x in look)
add('page', f'''<div class="pad look"><div class="eyebrow">ظاهر</div><h2>استاندارد iOS 26، با رنگ‌ها و فونت آبزیار</h2>
<div class="look-row"><ul class="look-list">{lk}</ul>
<div class="look-shots"><img src="{img('k2_1_0.png')}"><img src="{img('n2_1_0.png')}"></div></div></div>''')

# ------------------------------------------------------------- sample day
day = [
  ('۶:۱۵', 'اکسیژن بحرانی', 'استخر ۳ عدد ۲٫۸؛ صفحه هشدار همان لحظه باز می‌شود.'),
  ('۶:۱۸', 'هواده روشن شد', 'کار فوری ثبت می‌شود و اندازه‌گیری دوباره ۳۰ دقیقه بعد یادآوری می‌شود.'),
  ('۶:۴۸', 'اندازه‌گیری دوباره', 'عدد ۳٫۶؛ هشدار باز می‌ماند و وعده ۱ استخر ۳ نگه داشته می‌شود.'),
  ('۹:۰۵', 'بی‌اینترنت', 'تا ۱۱:۲۵ ثبت‌ها روی گوشی در صف می‌مانند و بعد فرستاده می‌شوند.'),
  ('۱۱:۲۶', 'گزارش اشتباه', 'کارشناس اشتباه ثبت تلفات را گزارش می‌دهد؛ خودش نمی‌تواند عوضش کند.'),
  ('۱۱:۴۰', 'اصلاح صاحب مزرعه', 'صاحب مزرعه با دلیل اصلاح می‌کند و سابقه هر دو عدد می‌ماند.'),
  ('۲۱:۳۱', 'بستن روز', 'روز با ۳ ثبت ناقص بسته می‌شود؛ بسته شدن روز یعنی کامل بودن نیست.'),
]
tl = ''.join(f'<div class="st"><div class="t">{t}</div><div class="dot"></div><h3>{h}</h3><p>{x}</p></div>' for t, h, x in day)
add('page', f'''<div class="pad"><div class="eyebrow">داده نمونه</div><h2>یک روز نمونه: سه‌شنبه ۶ آبان، مزرعه نمونه</h2>
<div class="timeline">{tl}</div>
<p class="note">همه صفحه‌های این ارائه داده همین روز را نشان می‌دهند: ۸ استخر که ۷ تای آن‌ها دوره دارند، کارشناس علی رضایی و صاحب مزرعه حسین کریمی. هر صفحه‌ای که روز دیگری را نشان می‌دهد، در عنوانش گفته است.</p></div>''')

# ------------------------------------------------------------- flows
def head(f, cont):
    role = f['facts'].get('نقش', '')
    goal = f['facts'].get('هدف', '')
    sub = f'<p class="fh-sub">ادامه</p>' if cont else f'<p class="fh-sub"><b>{role}</b>{" | " + goal if goal else ""}</p>'
    return f'<div class="fh"><span class="code">{f["code"]}</span><div><h2>{f["name"]}</h2>{sub}</div></div>'

def rid(x):
    # keep «ک۲-۱» in reading order inside RTL text (digits around a hyphen otherwise flip)
    return x.replace('-', '\u200f-\u200f')

def cap(b):
    return f'<figcaption><b>{rid(b["id"])}</b><span>{b["name"]}</span></figcaption>'

for gi, g in enumerate(groups, 1):
    nf, nb = gcount(g)
    add('div', f'<div class="dv"><b>{fa(gi)}</b><h2>{g["title"]}</h2><p>{g["sub"]}</p><p class="cnt">{fa(nf)} مسیر | {fa(nb)} صفحه</p></div>')
    for code in g['flows']:
        f = FLOW[code]
        items = [(b, d) for b in f['boards'] for d in b['devs']]
        # group by device: phones in order (up to 4 a slide), then tablets (2), then desktops (1).
        # a single leftover phone shares the slide with the first desktop of the flow.
        P = [x for x in items if kind_of(x[1]) == 'P']; T = [x for x in items if kind_of(x[1]) == 'T']; D = [x for x in items if kind_of(x[1]) == 'D']
        chunks = []
        n = len(P)
        sizes = [] if n == 0 else ([4] * (n // 4) + ([n % 4] if n % 4 else []))
        if len(sizes) > 1 and sizes[-1] == 1:  # avoid a lonely last phone when another phone slide exists: 4+1 -> 3+2
            sizes[-2] -= 1; sizes[-1] += 1
        i = 0
        for sz in sizes:
            chunks.append(('P', P[i:i + sz])); i += sz
        if chunks and len(chunks[-1][1]) == 1 and D and len(chunks) == 1:
            chunks[-1] = ('M', [D.pop(0), chunks[-1][1][0]])
        for j in range(0, len(T), 2):
            chunks.append(('T', T[j:j + 2]))
        for d in D:
            chunks.append(('D', [d]))
        for ci, (k, ch) in enumerate(chunks):
            BH = {'P': 736, 'T': 736, 'D': 752}
            figs = ''.join(f'<figure class="fig-{kind_of(d)}">{jimg(d["file"], 700 if k == "M" else BH[kind_of(d)])}{cap(b)}</figure>' for b, d in ch)
            add('page', f'<div class="pad scr">{head(f, ci > 0)}<div class="row row-{k} n{len(ch)}">{figs}</div></div>', cls='screens')

# ------------------------------------------------------------- open decisions + end
dec = [
  ('جهت زمان در نمودارها', 'الان امروز سمت چپ است، مثل بیشتر اپ‌های جهانی. سمت راست، هم‌جهت با خواندن فارسی، باشد؟'),
  ('ثبتی که سرور نپذیرفته', 'مثلاً ثبتی با ساعت آینده. کارشناس خودش اصلاح کند یا فقط صاحب مزرعه؟'),
  ('خروج از حساب با ثبت‌های در صف', 'ثبت‌ها روی گوشی بمانند (پیشنهاد فعلی) یا خروج تا ارسال کامل ممنوع باشد؟'),
  ('موجودی منفی انبار', 'زرد بماند یا قرمز شود؟ قرمز الان فقط برای خطر جان استخر است.'),
  ('مشاور و برنامه فردا', 'مشاور با اجازه صاحب مزرعه عدد برنامه فردا را عوض کند، یا همیشه فقط بخواند؟'),
  ('بسته شدن هشدار اکسیژن', 'هشدار با اندازه‌گیری دوباره بالای آستانه بسته می‌شود. این شرط را شرکت تأیید کند.'),
]
r = ''.join(f'<div class="rule"><b>{fa(i)}</b><div><h3>{t}</h3><p>{x}</p></div></div>' for i, (t, x) in enumerate(dec, 1))
add('page', f'<div class="pad"><div class="eyebrow">برای گفت‌وگو</div><h2>شش تصمیم که هنوز باز است</h2><div class="rules r3">{r}</div></div>')
add('end', f'<div class="cv-mark sm">{MARK}</div><div class="cv-txt"><div class="kick">آبزیار</div><h1>طراحی نهایی محصول</h1><p class="lead">قدم بعد: نظر شما روی صفحه‌ها، بعد انتقال به فیگما و شروع ساخت</p></div>')

TOTAL = len(SLIDES)
out = []
for n, (kind, body, cls) in enumerate(SLIDES, 1):
    dark = kind == 'div'
    foot = '' if kind in ('cover', 'end') else f'<div class="foot{" dk" if dark else ""}"><span>طراحی نهایی آبزیار | {DATE}</span><span class="pg">{fa(n)} / {fa(TOTAL)}</span></div>'
    c = {'cover': 'cover', 'end': 'cover end', 'div': 'divider', 'page': ''}[kind]
    out.append(f'<section class="slide {c} {cls}" id="p{n}">{body}{foot}</section>')
css = open(f'{HERE}/deck.css', encoding='utf8').read()
doc = f'''<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>طراحی نهایی آبزیار</title>
<style>@font-face{{font-family:Vazirmatn;src:url("file://{FONT}") format("woff2");font-weight:100 900}}
{css}</style></head><body>{"".join(out)}</body></html>'''
open(f'{HERE}/deck.html', 'w', encoding='utf8').write(doc)
print(TOTAL, 'slides')
