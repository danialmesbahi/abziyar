"""Owner home dashboard (صفحه امروز صاحب مزرعه) built only from DS v2.4 classes and tokens."""
import sys, os, re, base64
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT+'/ds/gen')
from icons import icon as I

HERE = os.path.dirname(os.path.abspath(__file__))
P = ROOT+'/ds/project'
LOGO = open(ROOT+'/ds/logo.txt').read().strip()

# ---------------------------------------------------------------- data (canonical sample, base day ۶ آبان، ۸:۱۰)
# name, meta, chip, o2, o2cls, temp, feed, foot_left, foot_right, cls
CHIPS = {
    'crit': f'<span class="az-chip az-chip--crit">{I("crit")}بحرانی</span>',
    'warn': f'<span class="az-chip az-chip--warn">{I("warn")}بررسی</span>',
    'ok': f'<span class="az-chip az-chip--ok">{I("ok")}عادی</span>',
    'none': f'<span class="az-chip az-chip--neutral">{I("nodata")}نرسیده</span>',
}
def rec(ic, t, kind=''):
    return f'<span class="az-rec{" az-rec--" + kind if kind else ""}">{I(ic)}{t}</span>'

PONDS = [
    ('استخر ۳', 'روز ۴۵، ۲٬۵۰۰ متر مربع', 'crit', '۲٫۸', 'crit', '۲۸٫۶°', '۱۰٫۵', rec('crit', 'زیر آستانه ۴٫۰، ساعت ۶:۱۵', 'crit'), rec('aerator', 'هواده ۶:۱۸'), 'is-crit'),
    ('استخر ۶', 'روز ۳۸، ۳٬۰۰۰ متر مربع', 'warn', '۴٫۷', 'warn', '۲۸٫۹°', '۱۳٫۵', '<span>آستانه این استخر ۴٫۵</span>', rec('ok', 'رسید ۶:۲۲', 'ok'), ''),
    ('استخر ۴', 'روز ۳۸، ۳٬۰۰۰ متر مربع', 'warn', '—', 'na', '۲۸٫۴°', '۹٫۰', '<span>اکسیژن صبح اندازه‌گیری نشد</span>', rec('ok', 'رسید ۶:۲۵', 'ok'), ''),
    ('استخر ۸', 'روز ۳۰، ۲٬۰۰۰ متر مربع', 'none', '—', 'na', '—', '—', '<span>آخرین ثبت دیروز ۲۱:۴۰</span>', rec('offline', 'از گوشی نرسیده'), 'is-wait'),
    ('استخر ۱', 'روز ۴۵، ۲٬۵۰۰ متر مربع', 'ok', '۵٫۶', '', '۲۸٫۵°', '۱۱٫۵', '<span>دیروز ۵٫۲</span>', rec('ok', 'رسید ۶:۱۰', 'ok'), ''),
    ('استخر ۲', 'روز ۴۵، ۲٬۵۰۰ متر مربع', 'ok', '۵٫۴', '', '۲۸٫۷°', '۱۱٫۰', '<span>دیروز ۵٫۳</span>', rec('ok', 'رسید ۶:۱۲', 'ok'), ''),
    ('استخر ۵', 'روز ۳۸، ۳٬۰۰۰ متر مربع', 'ok', '۵٫۰', '', '۲۹٫۰°', '۸٫۵', '<span>دیروز ۴٫۹</span>', rec('ok', 'رسید ۶:۲۸', 'ok'), ''),
]

def pond(name, meta, chip, o2, o2c, temp, feed, fl, fr, cls):
    def v(x, c=''):
        if x == '—':
            return '<span class="az-metric__value" style="color:var(--text-3)">—</span>'
        return f'<span class="az-metric__value {c}">{x}</span>'
    feedv = v(feed) if feed == '—' else f'<span class="az-metric__value">{feed}<small> کیلو</small></span>'
    return f'''<article class="az-pond {cls}"><div class="az-pond__head"><div><h3 class="az-pond__name">{name}</h3><p class="az-pond__meta">{meta}</p></div>{CHIPS[chip]}</div>
<div class="az-pond__metrics"><div class="az-metric"><span class="az-metric__label">{I("oxygen")}اکسیژن</span>{v(o2, o2c)}</div><div class="az-metric"><span class="az-metric__label">{I("temp")}دما</span>{v(temp)}</div><div class="az-metric"><span class="az-metric__label">{I("feed")}غذا تا الان</span>{feedv}</div></div>
<div class="az-pond__foot">{fl}{fr}</div></article>'''

POND7 = f'''<article class="az-pond is-empty"><div class="az-pond__head"><div><h3 class="az-pond__name">استخر ۷</h3><p class="az-pond__meta">بدون دوره، آخرین برداشت ۲۸ مرداد</p></div><span class="az-chip az-chip--neutral">{I("nodata")}بدون دوره</span></div>
<div class="az-pond__foot"><span>دوره تازه ۷ آبان، ۱۸۰٬۰۰۰ پست‌لارو</span><button class="az-btn az-btn--gray az-btn--sm">برنامه دوره</button></div></article>'''

def ponds_html():
    return ''.join(pond(*p) for p in PONDS) + POND7

def BANNER(sm=True):
    acts = f'<button class="az-btn az-btn--primary {"az-btn--sm" if sm else "az-btn--desk"}">دیدن استخر ۳</button><button class="az-btn az-btn--gray {"az-btn--sm" if sm else "az-btn--desk"}">تماس با علی رضایی</button>'
    body = '<span class="az-banner__title">استخر ۳: اکسیژن ۲٫۸ در ساعت ۶:۱۵</span><span class="az-banner__text">زیر آستانه ۴٫۰. علی رضایی هواده ۲ را ساعت ۶:۱۸ روشن کرد؛ اندازه‌گیری بعدی ۹:۰۰.</span>'
    if sm:
        return f'<div class="az-banner az-banner--solid" role="alert">{I("crit")}<div class="az-banner__body">{body}<div class="az-banner__actions">{acts}</div></div></div>'
    return f'<div class="az-banner az-banner--solid" role="alert" style="align-items:center">{I("crit")}<div class="az-banner__body">{body}</div><div class="az-banner__actions" style="margin:0;flex:none">{acts}</div></div>'

def spark(vals, w=96, h=28):
    mn, mx = min(vals), max(vals)
    n = len(vals)
    X = [w - 2 - i * (w - 4) / (n - 1) for i in range(n)]  # RTL: oldest right, today left
    Y = [h - 3 - (v - mn) / (mx - mn) * (h - 6) for v in vals]
    pts = ' '.join(f'{X[i]:.1f},{Y[i]:.1f}' for i in range(n))
    return f'<svg class="az-chart" style="width:{w}px;flex:none" viewBox="0 0 {w} {h}" aria-hidden="true"><polyline class="spark" points="{pts}"/><circle class="o2-dot" cx="{X[-1]:.1f}" cy="{Y[-1]:.1f}" r="3"/></svg>'

def kpis(desk=False):
    sp = (lambda v: spark(v)) if desk else (lambda v: '')
    def k(label, value, delta, cls='', chip='', vals=None):
        val = f'<span class="az-kpi__value">{value}</span>'
        if vals and desk:
            val = f'<div class="az-row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px">{val}{sp(vals)}</div>'
        return f'<div class="az-kpi"><span class="az-kpi__label">{label}{chip}</span>{val}<span class="az-kpi__delta {cls}">{delta}</span></div>'
    est = '<span class="az-chip az-chip--neutral az-chip--sm">تخمینی</span>'
    return ''.join([
        k('زی‌توده کل', '۱۰٫۶<small>تن</small>', f'{I("forecast")}{'۰٫۹ تن بیشتر از هفته پیش' if desk else '۰٫۹ تن در ۷ روز'}', 'up', est, [9.7, 9.85, 10.0, 10.1, 10.25, 10.45, 10.6]),
        k('غذای امروز تا الان', '۶۴<small>کیلوگرم</small>', 'وعده ۱ از ۴، برنامه روز ۲۸۱' if desk else 'برنامه روز ۲۸۱'),
        k('داده امروز', '۶<small>از ۷ استخر</small>', 'استخر ۸ هنوز نرسیده'),
        k('هشدار باز', '۱', f'{I("aerator")}' + ('استخر ۳، اقدام شد ۶:۱۸' if desk else 'اقدام شد ۶:۱۸')),
    ])

CONF = '<span class="az-conf"><span class="bars"><i class="on"></i><i class="on"></i><i></i></span>اطمینان متوسط</span>'

def mini_forecast(W=368, H=180):
    """biomass of pond 3: recorded up to today, forecast to harvest (day 95), band, scenario. RTL time axis."""
    L, R, T, B = 26, W - 40, 18, H - 28
    d0, d1 = 30, 95
    x = lambda d: R - (d - d0) / (d1 - d0) * (R - L)
    y = lambda v: B - (v - 1000) / 2500 * (B - T)
    fa = lambda s: str(s).translate(str.maketrans('0123456789.', '۰۱۲۳۴۵۶۷۸۹٫'))
    g = ''.join(f'<line class="grid" x1="{L}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text class="axis" x="{R + 6}" y="{y(v) + 4:.1f}" text-anchor="start">{fa(v // 1000)} تن</text>' for v in (1000, 2000, 3000))
    act = [(35, 1620), (42, 1860), (45, 1930)]
    fc = [(45, 1930), (50, 2040), (55, 2160), (65, 2380), (80, 2620), (95, 2800)]
    lo = [(45, 1930), (50, 1990), (55, 2060), (65, 2220), (80, 2420), (95, 2500)]
    hi = [(45, 1930), (50, 2090), (55, 2250), (65, 2530), (80, 2830), (95, 3100)]
    alt = [(45, 1930), (55, 2210), (65, 2470), (80, 2760), (95, 3000)]
    Pp = lambda arr: ' '.join(f'{x(d):.1f},{y(v):.1f}' for d, v in arr)
    band = Pp(hi) + ' ' + Pp(list(reversed(lo)))
    xl = ''.join(f'<text class="axis" x="{x(d):.1f}" y="{B + 18}" text-anchor="middle">روز {fa(d)}</text>' for d in (30, 45, 65, 80, 95))
    today = f'<line class="today" x1="{x(45):.1f}" x2="{x(45):.1f}" y1="{T}" y2="{B}"/><text class="lbl" x="{x(45) - 4:.1f}" y="{T + 2}" text-anchor="end">امروز</text>'
    lab = (f'<text class="lbl" x="{x(95) + 4:.1f}" y="{y(2800) + 18:.1f}" text-anchor="start">۲٫۸ تن</text>'
           f'<text class="lbl" x="{x(95) + 4:.1f}" y="{y(3000) - 8:.1f}" text-anchor="start" style="fill:var(--ok)">با راهکار ۳٫۰</text>')
    dots = ''.join(f'<circle class="o2-dot" style="fill:var(--text)" cx="{x(d):.1f}" cy="{y(v):.1f}" r="3.5"/>' for d, v in act)
    return (f'<svg class="az-chart" direction="ltr" viewBox="0 0 {W} {H}" role="img" aria-label="پیش‌بینی زی‌توده استخر ۳ تا برداشت در روز ۹۵: ۲٫۸ تن، با راهکار ۳٫۰ تن">'
            f'{g}<polygon class="band" points="{band}"/>{today}<polyline class="actual" points="{Pp(act)}"/><polyline class="fc" points="{Pp(fc)}"/><polyline class="alt" points="{Pp(alt)}"/>{dots}{lab}{xl}</svg>')

def rtl_svg(svg):
    import re as _re
    sw = {'start': 'end', 'end': 'start', 'middle': 'middle'}
    return _re.sub(r'<text ([^>]*?)text-anchor="(\w+)"', lambda m: f'<text direction="rtl" {m.group(1)}text-anchor="{sw[m.group(2)]}"', svg)

def advisor(desk=False):
    li = lambda lead, lc, t, s: f'<div class="az-li is-two has-icon"><span class="az-li__lead" style="color:{lc}">{I(lead)}</span><span class="az-li__body"><span class="az-li__title strong"{" style=\"font-size:15px;line-height:24px\"" if desk else ""}>{t}</span><span class="az-li__sub"{" style=\"font-size:13px;line-height:20px\"" if desk else ""}>{s}</span></span>{I("forward", cls="az-li__chev az-icon")}</div>'
    chart = ''
    if desk:
        chart = f'''<div class="az-col" style="gap:4px"><div class="az-row" style="justify-content:space-between"><b style="font-size:15px;line-height:24px">زی‌توده استخر ۳ تا برداشت</b><span class="az-mute" style="font-size:13px;line-height:20px">روز ۹۵</span></div>{rtl_svg(mini_forecast())}
<div class="az-legend"><span><i></i>ثبت‌شده</span><span><i class="fc"></i>پیش‌بینی</span><span><i class="band"></i>بازه محتمل</span><span><i class="alt"></i>با راهکار</span></div></div>'''
    return f'''<section class="az-adv" aria-label="مشاور هوشمند"><div class="az-row" style="justify-content:space-between"><span class="az-adv__tag">{I("advisor")}مشاور هوشمند، برنامه فردا</span>{CONF}</div>
<h3 class="az-card__title">۱ استخر اقدام لازم دارد، ۱ استخر فرصت دارد</h3>
<div class="az-list" style="box-shadow:inset 0 0 0 1px var(--border)">
{li("crit", "var(--crit)", "استخر ۳: هواده ۲ امشب روشن", "بازماندگی ۵ روز ۷۳٪؛ با این کار ۷۵٪")}
{li("forecast", "var(--ok)", "استخر ۱: غذای فردا ۵٪ بیشتر", "رشد ۸٪ بالاتر از برنامه")}
</div>
<div class="az-group__head" style="padding:0;margin-block-end:-4px">پیش‌بینی استخر ۳</div><div class="az-facts"><div><b>۷۳٪</b><span>بازماندگی ۵ روز</span></div><div><b>۲٫۸ تن</b><span>برداشت روز ۹۵</span></div><div><b>۳٫۰ تن</b><span>با راهکار</span></div></div>
{chart}
<div class="az-row" style="justify-content:space-between"><span class="az-mute" style="font-size:13px;line-height:20px">پیش‌بینی ۵ روزه در ۳۰ روز گذشته به‌طور میانگین ۲ درصد خطا داشته است.</span><button class="az-btn az-btn--plain az-btn--sm">همه پیش‌بینی‌ها</button></div>
</section>'''

DEVICES = f'''<section class="az-card" aria-label="گوشی‌ها"><div class="az-card__head"><h3 class="az-card__title" style="font-size:17px;line-height:26px">گوشی‌های مزرعه</h3><button class="az-btn az-btn--plain az-btn--sm">مدیریت</button></div>
<div class="az-list az-list--desk" style="box-shadow:inset 0 0 0 1px var(--border)">
<div class="az-li is-two has-icon"><span class="az-li__lead">{I("device")}</span><span class="az-li__body"><span class="az-li__title">علی رضایی، کارشناس</span><span class="az-li__sub">iPhone 13، آخرین ارسال ۶:۳۲</span></span>{rec("ok", "همه رسید", "ok")}</div>
<div class="az-li is-two has-icon"><span class="az-li__lead">{I("device")}</span><span class="az-li__body"><span class="az-li__title">مریم احمدی، انباردار</span><span class="az-li__sub">Galaxy A54، آخرین ارسال دیروز ۱۸:۰۵</span></span>{rec("question", "نامعلوم")}</div>
</div></section>'''

# ---------------------------------------------------------------- phone
STATUS = '<div class="az-status"><span class="tnum">۸:۱۰</span><span style="width:25px;height:12px;border-radius:4px;box-shadow:inset 0 0 0 1px var(--text-3);display:inline-flex;padding:2px"><span style="flex:0 0 70%;background:var(--text);border-radius:2px"></span></span></div>'

def tabbar():
    tabs = [('home', 'امروز'), ('advisor', 'مشاور'), ('pond', 'استخرها'), ('list', 'بیشتر')]
    out = []
    for i, (ic, t) in enumerate(tabs):
        b = '<span class="az-count">۱</span>' if i == 2 else ''
        out.append(f'<a class="az-tab" href="#" {"aria-current=\"page\"" if i == 0 else ""}>{I(ic, fill=(i == 0))}{b}<span>{t}</span></a>')
    return '<nav class="az-tabbar" aria-label="زبانه‌ها">' + ''.join(out) + '</nav>'

def phone(full=False):
    h = 'auto' if full else '852px'
    return f'''<div class="az-phone hp-phone" style="width:393px;height:{h}">
<div class="hp-scroll" style="{'' if full else 'height:100%;overflow-y:auto;'}">
{STATUS}
<div class="az-largetitle"><div class="az-row" style="justify-content:space-between"><span class="az-farm">مزرعه نمونه{I("down")}</span><button class="az-ibtn az-ibtn--glass" aria-label="اعلان‌ها، ۱ تازه">{I("bell")}<span class="az-count">۱</span></button></div><h1>امروز</h1><p>سه‌شنبه ۶ آبان، ساعت ۸:۱۰</p></div>
<div class="az-col" style="padding:8px 16px 120px;gap:16px">
<div class="az-sync" role="status">{I("device")}<span class="grow">داده تا ۶:۳۲ از گوشی علی رضایی رسیده است</span></div>
{BANNER(True)}
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">{kpis(False)}</div>
{advisor(False)}
<div class="az-group__head" style="padding-inline:4px;margin-block-end:-8px"><span style="font-size:20px;line-height:28px;font-weight:700;color:var(--text)">استخرها</span><span>به ترتیب نیاز به توجه</span></div>
{ponds_html()}
</div></div>
<div class="az-dock">{tabbar()}</div>
</div>'''

# ---------------------------------------------------------------- desktop
SIDE = [('home', 'امروز', True, None), ('advisor', 'مشاور هوشمند', False, None), ('pond', 'استخرها', False, None), ('package', 'انبار', False, None), ('bell', 'هشدارها', False, '۱')]
SIDE2 = [('users', 'کارکنان و گوشی‌ها', None), ('verified', 'مشاورها', None), ('clipboard', 'در انتظار بررسی', '۲'), ('gear', 'مزرعه و استخرها', None), ('receipt', 'اشتراک آبزیار', None)]

def sidebar():
    items = ''.join(f'<a class="item" href="#" {"aria-current=\"page\"" if cur else ""}>{I(ic, fill=cur)}<span>{t}</span>{f"<span class=\"az-count\">{b}</span>" if b else ""}</a>' for ic, t, cur, b in SIDE)
    items2 = ''.join(f'<a class="item" href="#">{I(ic)}<span>{t}</span>{f"<span class=\"az-count az-count--neutral\">{b}</span>" if b else ""}</a>' for ic, t, b in SIDE2)
    return f'''<aside class="az-side"><div class="az-side__brand"><img src="{LOGO}" alt="">آبزیار</div>
<span class="az-farm" style="margin-inline:4px;margin-block-end:8px;align-self:flex-start;height:36px">مزرعه نمونه{I("down")}</span>
{items}<div class="az-side__sec">مزرعه</div>{items2}
<div style="flex:1"></div>
<div class="az-row" style="gap:10px;padding:8px;flex-wrap:nowrap"><span class="az-avatar az-avatar--sm">ح</span><span class="az-col" style="gap:0;min-width:0"><b style="font-size:14px;line-height:20px">حسین کریمی</b><span class="az-mute" style="font-size:12px;line-height:18px">صاحب مزرعه</span></span></div>
</aside>'''

def desktop():
    return f'''<div class="az-desk hp-desk" style="display:flex;width:1440px;min-height:900px;border-radius:0;box-shadow:none">
{sidebar()}
<main style="flex:1;display:flex;flex-direction:column;min-width:0">
<div class="az-dhead" style="height:88px"><div class="az-col" style="gap:0;flex:1"><h1 style="font-size:28px;line-height:40px">امروز</h1><span class="az-mute" style="font-size:14px;line-height:22px;color:var(--text-2)">سه‌شنبه ۶ آبان ۱۴۰۵، ساعت ۸:۱۰</span></div>
<span class="az-rec">{I("device")}داده تا ۶:۳۲ رسیده است</span>
<button class="az-btn az-btn--gray az-btn--desk">{I("download")}گزارش روز</button></div>
<div style="padding:0 32px 32px;display:flex;flex-direction:column;gap:20px">
{BANNER(False)}
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px">{kpis(True)}</div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:20px;align-items:start">
<section class="az-col" style="gap:12px" aria-label="استخرها"><div class="az-row" style="justify-content:space-between"><h2 style="margin:0;font-size:20px;line-height:28px">استخرها</h2><span class="az-mute" style="font-size:13px;line-height:20px">۸ استخر، به ترتیب نیاز به توجه</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">{ponds_html()}</div></section>
<div class="az-col" style="gap:20px;padding-top:40px">{advisor(True)}{DEVICES}</div>
</div></div></main></div>'''

EXTRA_CSS = '''
.hp-phone .az-dock { position: absolute; }
.hp-phone .hp-scroll::-webkit-scrollbar { display: none; }
.az-pond.is-wait .az-pond__name { color: var(--text-2); }
.az-pond .az-metric__value small { font-size: 12px; font-weight: 400; color: var(--text-3); }
.az-side { position: sticky; top: 0; align-self: flex-start; height: calc(100vh - 24px); min-height: 876px; }
.hp-desk .az-side { height: auto; align-self: stretch; }
'''

if __name__ == '__main__':
    tokens = open(f'{P}/tokens.css', encoding='utf8').read().replace('url("fonts/', f'url("file://{P}/fonts/')
    bundle = open(f'{P}/components/bundle.css', encoding='utf8').read()
    os.makedirs(f'{HERE}/out', exist_ok=True)
    for name, body in [('phone', phone(False)), ('phone-full', phone(True)), ('desktop', desktop())]:
        for t in ('day', 'night'):
            html = f'<!doctype html><html lang="fa" dir="rtl" data-theme="{t}"><head><meta charset="utf-8"><style>{tokens}\n{bundle}\n{EXTRA_CSS}\nhtml,body{{margin:0;background:var(--bg)}} .wrap{{display:inline-block;padding:0}}</style></head><body><div class="az wrap" dir="rtl" lang="fa">{body}</div></body></html>'
            open(f'{HERE}/out/{name}_{t}.html', 'w', encoding='utf8').write(html)
    print('ok')

def page():
    tokens = open(f'{P}/tokens.css', encoding='utf8').read()
    tokens = re.sub(r'@font-face[^}]*}', '', tokens)
    night = re.search(r'\[data-theme="night"\]\s*{([^}]*)}', tokens).group(1)
    bundle = open(f'{P}/components/bundle.css', encoding='utf8').read()
    theme_css = (f'@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{{night} color-scheme: dark; }} }}\n'
                 f':root[data-theme="dark"] {{{night} color-scheme: dark; }}\n'
                 '.hp-page[data-theme="day"] { color-scheme: light; } .hp-page[data-theme="night"] { color-scheme: dark; }\n')
    css = '''
[hidden] { display: none !important; }
body { background: var(--bg); color: var(--text); }
.hp-page { min-height: 100vh; background: var(--bg); color: var(--text); font-family: var(--font-sans); }
.hp-head { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px;
  padding-block: 12px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
  background: var(--material-bar); -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%); box-shadow: 0 1px 0 var(--border); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.hp-head h1 { margin: 0; font-size: 19px; line-height: 28px; font-weight: 700; text-wrap: balance; }
.hp-head p { margin: 0; font-size: 13px; line-height: 20px; color: var(--text-2); }
.hp-head .grow { flex: 1 1 260px; min-width: 0; }
.hp-stage { padding-block: 24px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: flex; justify-content: center; }
.hp-fit { position: relative; max-width: 100%; }
.hp-fit > .hp-inner { transform-origin: top right; position: absolute; top: 0; right: 0; }
.hp-desk-frame { border-radius: 20px; overflow: hidden; box-shadow: 0 0 0 1px var(--border), 0 24px 60px rgba(11,18,32,.12); }
.hp-phone { box-shadow: 0 0 0 1px var(--border), 0 24px 60px rgba(11,18,32,.14) !important; }
'''
    js = '''
(function(){
  var pg = document.querySelector('.hp-page');
  function sysNight(){ var r = document.documentElement.getAttribute('data-theme'); if (r === 'dark') return true; if (r === 'light') return false; return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches; }
  var theme = null; try { theme = localStorage.getItem('hp-theme'); } catch(e) {}
  function setTheme(t){ pg.setAttribute('data-theme', t); document.querySelectorAll('[data-t]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.t === t); }); }
  setTheme(theme || (sysNight() ? 'night' : 'day'));
  document.querySelectorAll('[data-t]').forEach(function(b){ b.onclick = function(){ setTheme(b.dataset.t); try { localStorage.setItem('hp-theme', b.dataset.t); } catch(e) {} }; });
  function view(v){ document.querySelectorAll('[data-v]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.v === v); });
    document.getElementById('v-phone').hidden = v !== 'phone'; document.getElementById('v-desktop').hidden = v !== 'desktop'; fit(); }
  function fit(){ document.querySelectorAll('.hp-fit').forEach(function(f){ if (f.offsetParent === null && f.closest('[hidden]')) return;
      var inner = f.firstElementChild; var w = inner.offsetWidth, h = inner.offsetHeight; var avail = f.parentElement.clientWidth - 32;
      var s = Math.min(1, avail / w); inner.style.transform = 'scale(' + s + ')'; f.style.width = (w * s) + 'px'; f.style.height = (h * s) + 'px'; }); }
  document.querySelectorAll('[data-v]').forEach(function(b){ b.onclick = function(){ view(b.dataset.v); location.hash = b.dataset.v; }; });
  view(location.hash === '#desktop' ? 'desktop' : 'phone');
  window.addEventListener('resize', fit); window.addEventListener('hashchange', function(){ view(location.hash === '#desktop' ? 'desktop' : 'phone'); });
  if (document.fonts) document.fonts.ready.then(fit);
})();
'''
    return f'''<title>داشبورد صاحب مزرعه</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&display=swap">
<style>{tokens}
{theme_css}
{bundle}
{EXTRA_CSS}
{css}</style>
<div class="hp-page az" dir="rtl" lang="fa">
<header class="hp-head"><div class="grow"><h1>صفحه اصلی صاحب مزرعه</h1><p>با سیستم دیزاین آبزیار ۲٫۴ | داده نمونه: سه‌شنبه ۶ آبان، ساعت ۸:۱۰</p></div>
<div class="az-seg" role="group" aria-label="دستگاه"><button data-v="phone" aria-pressed="true">گوشی</button><button data-v="desktop" aria-pressed="false">دسکتاپ</button></div>
<div class="az-seg" role="group" aria-label="حالت رنگ"><button data-t="day" aria-pressed="true">روز</button><button data-t="night" aria-pressed="false">شب</button></div></header>
<div class="hp-stage" id="v-phone"><div class="hp-fit"><div class="hp-inner">{phone(False)}</div></div></div>
<div class="hp-stage" id="v-desktop" hidden><div class="hp-fit"><div class="hp-inner hp-desk-frame">{desktop()}</div></div></div>
</div>
<script>{js}</script>
'''

if __name__ == '__main__':
    open(f'{HERE}/owner-home.html', 'w', encoding='utf8').write(page())
    print('page ok')
