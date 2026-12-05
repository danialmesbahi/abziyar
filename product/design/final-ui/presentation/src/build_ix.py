# Interactive presentation of the Abziyar final UI (clickable PDF, day and night).
# Index -> group -> flow -> one slide per screen; every slide has a day/night switch to the same slide in the other theme.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
FLOWMETA = {f['flow']: f for f in json.load(open(f'{HERE}/shots/meta.json', encoding='utf8'))}
B = {t: json.load(open(f'{HERE}/b_{t}/meta.json', encoding='utf8')) for t in ('day', 'night')}
groups = json.load(open(f'{HERE}/groups.json', encoding='utf8'))
MARK = open('/mnt/project-files/abziyar/brand/logo/finals/y7-eye-back/production/abziyar-y7-icon-eye-back-mark-on-white.svg', encoding='utf8').read()
MARK = re.sub(r'<\?xml.*?\?>', '', MARK); MARK = re.sub(r'<title>.*?</title>', '', MARK, flags=re.S)
FONT = os.path.abspath(f'{HERE}/../ui/ds/project/fonts/Vazirmatn-Variable.woff2')
FA = str.maketrans('0123456789.,', '۰۱۲۳۴۵۶۷۸۹٫٬')
def fa(x): return str(x).translate(FA)
def rid(x): return x.replace('-', '‏-‏')
DATE = 'آبان ۱۴۰۵'
TH = {'day': 'd', 'night': 'n'}
OTHER = {'day': 'night', 'night': 'day'}
N_FLOWS = len(FLOWMETA); N_BOARDS = sum(len(v) for v in B['day'].values())

SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>'
MOON = '<svg viewBox="0 0 24 24"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z" fill="currentColor"/></svg>'
CH_R = '<svg viewBox="0 0 24 24"><path d="M9.2 4.6 16.6 12l-7.4 7.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CH_L = '<svg viewBox="0 0 24 24"><path d="M14.8 4.6 7.4 12l7.4 7.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def clean(h):
    return h.replace('اگر Dani بخواهد', 'اگر تصمیم این باشد که').replace('Dani', 'مدیر محصول')

# ---------------------------------------------------------------- plan: list of (id, theme or None, html-maker)
SLIDES = []   # dicts: id, theme, kind, make(n) -> inner html
def add(sid, theme, kind, make, cls=''):
    SLIDES.append(dict(id=sid, theme=theme, kind=kind, make=make, cls=cls))

def seg(theme, target_base):
    """iOS-style segmented switch; target_base is the slide id without the theme letter, e.g. 'b-{}-k2-1'."""
    d = 'on' if theme == 'day' else ''
    n = 'on' if theme == 'night' else ''
    hd = '' if theme == 'day' else f' href="#{target_base.format("d")}"'
    hn = '' if theme == 'night' else f' href="#{target_base.format("n")}"'
    return f'<span class="seg"><a class="{d}"{hd}>{SUN}<span>روز</span></a><a class="{n}"{hn}>{MOON}<span>شب</span></a></span>'

# ------------------------------------------------ intro (day only)
def s_cover(n):
    return f'''<div class="cv-mark">{MARK}</div>
<div class="cv-txt"><div class="kick">آبزیار</div><h1>طراحی نهایی محصول</h1>
<p class="lead">همه صفحه‌های اپ آبزیار برای همه نقش‌ها،<br>در اندروید، iOS، وب و دسکتاپ</p>
<div class="cv-stats"><div><b>{fa(N_FLOWS)}</b><span>مسیر کاربری</span></div><div><b>{fa(N_BOARDS)}</b><span>صفحه</span></div><div><b>{fa(5)}</b><span>نقش</span></div><div><b>{fa(4)}</b><span>پلتفرم</span></div></div>
<div class="cv-go"><a class="btn" href="#idx-d">{SUN}<span>دیدن صفحه‌ها در حالت روز</span></a><a class="btn alt" href="#idx-n">{MOON}<span>حالت شب</span></a></div>
<p class="date">{DATE}</p></div>'''
add('cover', None, 'cover', s_cover)

def s_how(n):
    pts = [('فهرست', 'روی هر مسیر در فهرست بزنید تا صفحه‌های همان مسیر باز شود. از پایین هر اسلاید هم با «فهرست» برمی‌گردید.'),
           ('مسیر', 'هر مسیر یک اسلاید معرفی دارد: نقش، هدف و همه صفحه‌هایش. روی هر صفحه بزنید تا بزرگ باز شود.'),
           ('صفحه', 'هر صفحه یک اسلاید کامل دارد، با یادداشت‌های شماره‌دار کنارش. با «قبلی» و «بعدی» در همان مسیر جلو و عقب بروید.'),
           ('روز و شب', 'کلید روز و شب بالای هر اسلاید، همان صفحه را در حالت دیگر باز می‌کند و همه پیوندها در همان حالت می‌مانند.')]
    c = ''.join(f'<li><b>{fa(i)}</b><div><h3>{a}</h3><p>{b}</p></div></li>' for i, (a, b) in enumerate(pts, 1))
    return f'<div class="pad"><div class="eyebrow">راهنما</div><h2>این ارائه چطور کار می‌کند</h2><ul class="toc">{c}</ul></div>'
add('how', None, 'page', s_how)

rules = [
  ('ثبت دقیق در همان لحظه', 'عدد ناممکن پذیرفته نمی‌شود، عدد غیرعادی پیش از ثبت پرسیده می‌شود، و دکمه ثبت مقدار را تکرار می‌کند؛ مثل «ثبت تلفات ۵۰».'),
  ('ثبت کارشناس قفل است', 'بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند؛ با دلیل و در مهلت مشخص. همه اصلاح‌ها در سابقه می‌ماند.'),
  ('هشدار بحرانی بی‌درنگ', 'اکسیژن زیر آستانه همان لحظه صفحه هشدار را با سه گام کار فوری باز می‌کند و اندازه‌گیری دوباره را با ساعتش یادآوری می‌کند.'),
  ('بی‌اینترنت هم کار می‌کند', 'ثبت‌ها روی گوشی می‌مانند و با برگشت اینترنت به ترتیب فرستاده می‌شوند. وضعیت ارسال همیشه دیده می‌شود.'),
  ('مشاور هوشمند فقط پیشنهاد می‌دهد', 'برنامه فردا، پیش‌بینی ۵ و ۱۰ روزه و راهکار هر استخر را با دلیل و میزان اطمینان می‌گوید و هیچ ثبتی را خودکار عوض نمی‌کند.'),
  ('رنگ معنی دارد', 'آبی برای کار اصلی و انتخاب، زرد برای غیرعادی یا بی‌اینترنت، قرمز فقط وقتی استخر در خطر است، و سبز برای رسید.'),
]
def s_rules(n):
    r = ''.join(f'<div class="rule"><b>{fa(i)}</b><div><h3>{t}</h3><p>{x}</p></div></div>' for i, (t, x) in enumerate(rules, 1))
    return f'<div class="pad"><div class="eyebrow">قاعده‌های ثابت</div><h2>شش قاعده که در همه صفحه‌ها رعایت شده است</h2><div class="rules r3">{r}</div></div>'
add('rules', None, 'page', s_rules)

look = [
  ('استاندارد iOS 26', 'نوار بالا، نوار پایین و دکمه‌های کنترل از جنس شیشه مایع اپل‌اند، با همان اندازه‌ها: دکمه ۴۴، نوار پایین ۶۲.'),
  ('محتوای جامد و خوانا', 'کارت‌ها، جدول‌ها و عددها روی سطح جامد می‌نشینند تا زیر آفتاب هم خوانا باشند.'),
  ('عدد ثبت کنار استخر درشت‌تر', 'فیلد عدد ثبت روزانه کارشناس ۵۶ با عدد ۲۴ است؛ بقیه فیلدها ۴۸ با متن ۱۷، مثل فرم‌های iOS.'),
  ('فونت وزیرمتن و رقم فارسی', 'همه متن‌ها و عددهای اپ فارسی است. فقط نوار وضعیت گوشی مال خود iOS است.'),
  ('روز و شب', 'همه صفحه‌ها در هر دو حالت طراحی شده‌اند و در این ارائه هر دو را می‌بینید.'),
  ('رنگ‌های آبزیار', 'فقط رنگ‌های سیستم رنگ آبزیار: آبی عمیق، خاکستری آبی، سبز، زرد و قرمز. بی هیچ رنگ ملایم پس‌زمینه‌ای.'),
]
def s_look(n):
    lk = ''.join(f'<li><h3>{t}</h3><p>{x}</p></li>' for t, x in look)
    return f'''<div class="pad look"><div class="eyebrow">ظاهر</div><h2>استاندارد iOS 26، با رنگ‌ها و فونت آبزیار</h2>
<div class="look-row"><ul class="look-list">{lk}</ul>
<div class="look-shots"><a href="#b-d-k2-1"><img src="file://{HERE}/b_day/k2_1.jpg"></a><a href="#b-n-k2-1"><img src="file://{HERE}/b_night/k2_1.jpg"></a></div></div></div>'''
add('look', None, 'page', s_look)

day = [
  ('۶:۱۵', 'اکسیژن بحرانی', 'استخر ۳ عدد ۲٫۸؛ صفحه هشدار همان لحظه باز می‌شود.', 'k2'),
  ('۶:۱۸', 'هواده روشن شد', 'کار فوری ثبت می‌شود و اندازه‌گیری دوباره ۳۰ دقیقه بعد یادآوری می‌شود.', 'k2'),
  ('۶:۴۸', 'اندازه‌گیری دوباره', 'عدد ۳٫۶؛ هشدار باز می‌ماند و وعده ۱ استخر ۳ نگه داشته می‌شود.', 'k3'),
  ('۹:۰۵', 'بی‌اینترنت', 'تا ۱۱:۲۵ ثبت‌ها روی گوشی در صف می‌مانند و بعد فرستاده می‌شوند.', 'k8'),
  ('۱۱:۲۶', 'گزارش اشتباه', 'کارشناس اشتباه ثبت تلفات را گزارش می‌دهد؛ خودش نمی‌تواند عوضش کند.', 'k6'),
  ('۱۱:۴۰', 'اصلاح صاحب مزرعه', 'صاحب مزرعه با دلیل اصلاح می‌کند و سابقه هر دو عدد می‌ماند.', 'm3'),
  ('۲۱:۳۱', 'بستن روز', 'روز با ۳ ثبت ناقص بسته می‌شود؛ بسته شدن روز یعنی کامل بودن نیست.', 'k7'),
]
def s_day(n):
    tl = ''.join(f'<a class="st" href="#f-d-{c}"><div class="t">{t}</div><div class="dot"></div><h3>{h}</h3><p>{x}</p><span class="ref">{FLOWMETA[c]["code"]}</span></a>' for t, h, x, c in day)
    return f'''<div class="pad"><div class="eyebrow">داده نمونه</div><h2>یک روز نمونه: سه‌شنبه ۶ آبان، مزرعه نمونه</h2>
<div class="timeline">{tl}</div>
<p class="note">همه صفحه‌ها داده همین روز را نشان می‌دهند: ۸ استخر که ۷ تای آن‌ها دوره دارند، کارشناس علی رضایی و صاحب مزرعه حسین کریمی. روی هر لحظه بزنید تا مسیرش باز شود.</p></div>'''
add('day', None, 'page', s_day)

# ------------------------------------------------ themed sections
def gcount(g):
    return len(g['flows']), sum(len(B['day'][c]) for c in g['flows'])

def flow_title(code):
    return f'{FLOWMETA[code]["code"]} {FLOWMETA[code]["name"]}'

for theme in ('day', 'night'):
    t = TH[theme]
    add(f'idx-{t}', theme, 'agenda', lambda n, theme=theme: s_agenda(theme))
    for gi, g in enumerate(groups, 1):
        add(f'g-{t}-{gi}', theme, 'group', lambda n, theme=theme, gi=gi: s_group(theme, gi))
        for code in g['flows']:
            add(f'f-{t}-{code}', theme, 'flow', lambda n, theme=theme, gi=gi, code=code: s_flow(theme, gi, code))
            for bi in range(1, len(B[theme][code]) + 1):
                add(f'b-{t}-{code}-{bi}', theme, 'board', lambda n, theme=theme, gi=gi, code=code, bi=bi: s_board(theme, gi, code, bi))

dec = [
  ('جهت زمان در نمودارها', 'الان امروز سمت چپ است، مثل بیشتر اپ‌های جهانی. سمت راست، هم‌جهت با خواندن فارسی، باشد؟'),
  ('ثبتی که سرور نپذیرفته', 'مثلاً ثبتی با ساعت آینده. کارشناس خودش اصلاح کند یا فقط صاحب مزرعه؟'),
  ('خروج از حساب با ثبت‌های در صف', 'ثبت‌ها روی گوشی بمانند (پیشنهاد فعلی) یا خروج تا ارسال کامل ممنوع باشد؟'),
  ('موجودی منفی انبار', 'زرد بماند یا قرمز شود؟ قرمز الان فقط برای خطر جان استخر است.'),
  ('مشاور و برنامه فردا', 'مشاور با اجازه صاحب مزرعه عدد برنامه فردا را عوض کند، یا همیشه فقط بخواند؟'),
  ('بسته شدن هشدار اکسیژن', 'هشدار با اندازه‌گیری دوباره بالای آستانه بسته می‌شود. این شرط را شرکت تأیید کند.'),
]
def s_dec(n):
    r = ''.join(f'<div class="rule"><b>{fa(i)}</b><div><h3>{t}</h3><p>{x}</p></div></div>' for i, (t, x) in enumerate(dec, 1))
    return f'<div class="pad"><div class="eyebrow">برای گفت‌وگو</div><h2>شش تصمیم که هنوز باز است</h2><div class="rules r3">{r}</div></div>'
add('decide', None, 'page', s_dec)
add('end', None, 'cover', lambda n: f'<div class="cv-mark sm">{MARK}</div><div class="cv-txt"><div class="kick">آبزیار</div><h1>طراحی نهایی محصول</h1><p class="lead">قدم بعد: نظر شما روی صفحه‌ها، بعد انتقال به فیگما و شروع ساخت</p><div class="cv-go"><a class="btn" href="#idx-d">{SUN}<span>برگشت به فهرست</span></a></div></div>', cls='end')

PAGE = {s['id']: i for i, s in enumerate(SLIDES, 1)}
TOTAL = len(SLIDES)

# ------------------------------------------------ makers
def s_agenda(theme):
    t = TH[theme]
    def blk(gi, g):
        fl = ''.join(f'<a href="#f-{t}-{c}"><span class="c">{FLOWMETA[c]["code"]}</span><span class="nm">{FLOWMETA[c]["name"]}</span><span class="pg">{fa(PAGE[f"f-{t}-{c}"])}</span></a>' for c in g['flows'])
        return f'<div class="ag"><a class="gh" href="#g-{t}-{gi}"><span>{fa(gi)}. {g["title"]}</span><span class="pg">{fa(PAGE[f"g-{t}-{gi}"])}</span></a>{fl}</div>'
    bl = [blk(gi, g) for gi, g in enumerate(groups, 1)]
    split = [[0, 1], [2], [3, 4, 5], [6, 7, 8]]
    cols = ''.join('<div class="agc">' + ''.join(bl[i] for i in c) + '</div>' for c in split)
    return f'''<div class="pad"><div class="toprow"><div><div class="eyebrow">فهرست مسیرها{" | حالت شب" if theme == "night" else ""}</div><h2>{fa(N_FLOWS)} مسیر در ۹ بخش <small>روی هر مسیر بزنید تا باز شود</small></h2></div>{seg(theme, "idx-{}")}</div>
<div class="agenda">{cols}</div></div>'''

def s_group(theme, gi):
    t = TH[theme]; g = groups[gi - 1]; nf, nb = gcount(g)
    fl = ''.join(f'<a href="#f-{t}-{c}"><span class="c">{FLOWMETA[c]["code"]}</span><span class="nm">{FLOWMETA[c]["name"]}</span><span class="pg">{fa(len(B[theme][c]))} صفحه</span></a>' for c in g['flows'])
    return f'''<div class="dv"><div class="dvtop">{seg(theme, "g-{}-" + str(gi))}</div><b>{fa(gi)}</b><h2>{g["title"]}</h2><p>{g["sub"]}</p><p class="cnt">{fa(nf)} مسیر | {fa(nb)} صفحه</p>
<div class="glist">{fl}</div></div>'''

def s_flow(theme, gi, code):
    t = TH[theme]; g = groups[gi - 1]; f = FLOWMETA[code]; bs = B[theme][code]
    facts = [(k, f['facts'].get(k, '')) for k in ('نقش', 'شروع', 'هدف', 'معیار موفقیت', 'دستگاه‌ها') if f['facts'].get(k)]
    fx = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in facts)
    intro = f'<p class="intro">{f["intro"]}</p>' if f['intro'] else ''
    th = ''.join(f'<a class="th" href="#b-{t}-{code}-{i}"><img src="file://{HERE}/th_{theme}/{b["file"]}" data-ar="{b["clip"]["width"] / b["clip"]["height"]:.4f}"><span><b>{rid(b["id"])}</b>{b["name"]}</span></a>' for i, b in enumerate(bs, 1))
    return f'''<div class="pad fl"><div class="toprow"><div class="crumb"><a href="#idx-{t}">فهرست</a><i>/</i><a href="#g-{t}-{gi}">{g["title"]}</a></div>{seg(theme, "f-{}-" + code)}</div>
<div class="fh"><span class="code">{f["code"]}</span><h2>{f["name"]}</h2><span class="cnt">{fa(len(bs))} صفحه</span></div>{intro}<dl class="facts">{fx}</dl><div class="thumbs"><div class="tw">{th}</div></div></div>'''

def s_board(theme, gi, code, bi):
    t = TH[theme]; g = groups[gi - 1]; f = FLOWMETA[code]; bs = B[theme][code]; b = bs[bi - 1]
    prev = f'#b-{t}-{code}-{bi - 1}' if bi > 1 else f'#f-{t}-{code}'
    # last screen of a flow: next goes to the next flow's intro slide (or the index after the last flow)
    order = [c for gg in groups for c in gg['flows']]
    k = order.index(code)
    nxt = f'#b-{t}-{code}-{bi + 1}' if bi < len(bs) else (f'#f-{t}-{order[k + 1]}' if k + 1 < len(order) else f'#idx-{t}')
    notes = ''
    for nt in b['notes']:
        tags = ''.join(f'<span class="tag">{x}</span>' for x in nt['tags'])
        notes += f'<div class="nt"><h3><span class="n">{nt["n"]}</span>{nt["title"]}</h3><p>{clean(nt["html"])}</p>{tags}</div>'
    kind = 'desk' if 'desk' in b['kind'] else 'tab' if 'tab' in b['kind'] else 'mob'
    w, h = b['clip']['width'], b['clip']['height']
    return f'''<div class="btop"><div class="bt-r"><div class="crumb"><a href="#idx-{t}">فهرست</a><i>/</i><a href="#g-{t}-{gi}">{g["title"]}</a><i>/</i><a href="#f-{t}-{code}">{flow_title(code)}</a></div>
<div class="bt-t"><span class="code">{rid(b["id"])}</span><h2>{b["name"]}</h2></div><p class="meta">{b["meta"]}</p></div>
<div class="bt-l">{seg(theme, "b-{}-" + code + "-" + str(bi))}<span class="pager"><a href="{prev}" class="pv">{CH_L}<span>قبلی</span></a><span class="of">{fa(bi)} از {fa(len(bs))}</span><a href="{nxt}" class="nx"><span>بعدی</span>{CH_R}</a></span></div></div>
<div class="bbody k-{kind}"><div class="shot"><img src="file://{HERE}/b_{theme}/{b["file"]}" data-w="{w:.1f}" data-h="{h:.1f}"></div><div class="bnotes">{notes}</div></div>'''

out = []
for n, s in enumerate(SLIDES, 1):
    theme = s['theme'] or 'day'; t = TH[theme]
    inner = s['make'](n)
    kind = s['kind']
    foot = '' if kind == 'cover' else f'<div class="foot"><span>طراحی نهایی آبزیار | {DATE}</span><a href="#idx-{t}">فهرست</a><span class="pg">{fa(n)} / {fa(TOTAL)}</span></div>'
    out.append(f'<section class="slide {kind} th-{theme} {s["cls"]}" data-id="{s["id"]}"><a class="anc" id="{s["id"]}"></a>{inner}{foot}</section>')
css = open(f'{HERE}/ix.css', encoding='utf8').read()
JS = open(f'{HERE}/ix_fit.js', encoding='utf8').read()
doc = f'''<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>طراحی نهایی آبزیار</title>
<style>@font-face{{font-family:Vazirmatn;src:url("file://{FONT}") format("woff2");font-weight:100 900}}
{css}</style></head><body>{"".join(out)}<script>{JS}</script></body></html>'''
open(f'{HERE}/ix.html', 'w', encoding='utf8').write(doc)
print(TOTAL, 'slides')
