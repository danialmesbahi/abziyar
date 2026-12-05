"""Reference 1: expert morning oxygen + temperature round (flow ک۲). Canonical data: سه‌شنبه ۶ آبان ۱۴۰۵.
Round = 7 ponds in cycle (1-6, 8); pond 7 has no cycle until 7 آبان."""
from kit import *

ROUND_PONDS = ['۱', '۲', '۳', '۴', '۵', '۶', '۸']

def prog(idx, entered, states):
    return f'''<div class="fx-round-prog"><div class="fx-round-prog__top"><span>استخر <b>{fa(idx)}</b> از ۷</span><span>{fa(entered)} وارد شد</span></div>{segs(states)}</div>'''

def pond_head(name, sub, time):
    return f'''<div class="fx-pondhead"><div class="az-col" style="gap:0"><button class="fx-pondname" aria-label="{name}، انتخاب استخر دیگر">{name}{I("down")}</button><span class="fx-pondsub">{sub}</span></div>
<button class="fx-timechip" aria-label="ساعت اندازه‌گیری">{I("clock")}{time}</button></div>'''

def field(name, unit, box, ctx, extra=''):
    return f'''<div class="fx-field"><div class="fx-field__head"><span class="fx-field__name">{name}</span><span class="fx-field__unit">{unit}</span></div>{box}<div class="fx-ctx">{ctx}</div>{extra}</div>'''

def numbox(v=None, state='', unit=''):
    if v is None:
        return f'<div class="az-numbox is-focus is-empty"><span class="caret"></span><span class="v ph"></span><span class="u">{unit}</span></div>' if state == 'focus' else f'<div class="az-numbox is-empty"><span class="v ph"></span><span class="u">{unit}</span></div>'
    caret = '<span class="caret"></span>' if 'focus' in state else ''
    cls = {'focus': ' is-focus', 'warn': ' is-warn', 'error': ' is-error', '': ''}[state.replace('focus+', '')] if state else ''
    return f'<div class="az-numbox{cls}"><span class="v">{v}</span>{caret}<span class="u">{unit}</span></div>'

O2U, TU = 'میلی‌گرم در لیتر', 'درجه سانتی‌گراد'
NM = 'اندازه‌گیری نشد'

def entry_phone():
    """1. typing oxygen for pond 1, system decimal keyboard open."""
    states = ['now'] + [''] * 6
    inner = f'''{topbar("امروز", "دور صبح", glass_text(NM))}
{prog(1, 0, states)}
{pond_head("استخر ۱", "روز ۴۵، ۲٬۵۰۰ متر مربع", "الان، ۶:۱۰")}
<div class="fx-fields">
{field("اکسیژن محلول", "", numbox("۵٫۶", "focus", O2U), '<span>دیروز ۶:۰۵: <b>۵٫۲</b></span><span>آستانه: <b>۴٫۰</b></span>')}
{field("دمای آب", "", numbox(None, "", TU), '<span>دیروز ۶:۰۵: <b>۲۸٫۱</b></span><span>عادی: ۲۰ تا ۳۵</span>')}
</div>
<div class="fx-sticky"><button class="az-btn az-btn--primary az-btn--lg">ذخیره و استخر بعدی</button></div>
{keyboard()}'''
    return phone(inner, '۶:۱۰')

def unusual_phone():
    """2. pond 2: 9.4 typed, far from yesterday 5.3 -> must answer before saving."""
    states = ['done', 'now'] + [''] * 5
    ask = '''<div class="az-ask" role="alert"><p>''' + I("warn") + '''<span>۹٫۴ با دیروز (۵٫۳) خیلی فرق دارد. درست است؟</span></p>
<div class="az-row"><button class="az-btn az-btn--primary az-btn--sm">اصلاح می‌کنم</button><button class="az-btn az-btn--gray az-btn--sm">درست است</button></div></div>'''
    inner = f'''{topbar("امروز", "دور صبح", glass_text(NM))}
{prog(2, 1, states)}
{pond_head("استخر ۲", "روز ۴۵، ۲٬۵۰۰ متر مربع", "الان، ۶:۱۲")}
<div class="fx-fields">
{field("اکسیژن محلول", "", numbox("۹٫۴", "warn", O2U), '<span>دیروز ۶:۰۷: <b>۵٫۳</b></span><span>آستانه: <b>۴٫۰</b></span>', ask)}
{field("دمای آب", "", numbox("۲۸٫۷", "", TU), '<span>دیروز ۶:۰۷: <b>۲۸٫۳</b></span><span>عادی: ۲۰ تا ۳۵</span>')}
</div>
<div class="fx-sticky is-bottom"><button class="az-btn az-btn--primary az-btn--lg" disabled>ذخیره و استخر بعدی</button><p class="az-help" style="justify-content:center;margin:8px 0 0">اول به پرسش بالا جواب دهید</p></div>'''
    return phone(inner, '۶:۱۲')

def critical_phone():
    """3. pond 3 saved with 2.8 (under threshold 4.0) -> full-screen alert."""
    inner = f'''<div class="az-critical" style="flex:1;padding:12px 20px 34px" role="alertdialog" aria-label="هشدار بحرانی اکسیژن استخر ۳">
<span class="az-critical__icon">{I("crit")}</span><h2>اکسیژن استخر ۳ بحرانی است</h2>
<div class="big">۲٫۸<small>میلی‌گرم در لیتر</small></div><p>ساعت ۶:۱۵، زیر آستانه ۴٫۰ مزرعه. عدد ثبت شد.</p>
<p style="background:rgba(255,255,255,0.14);border-radius:var(--radius-md);padding:12px 16px;font-size:15px;line-height:24px"><b style="display:block;margin-bottom:2px">کار فوری، طبق دستورالعمل مزرعه</b>۱. همه هواده‌های استخر ۳ را روشن کنید.<br>۲. غذای وعده بعد را نگه دارید.<br>۳. بعد از ۳۰ دقیقه دوباره اندازه بگیرید.</p>
<span class="fx-crit-owner">{I("bell")}حسین کریمی، صاحب مزرعه، همین حالا خبردار می‌شود.</span>
<div class="acts"><button class="az-btn az-btn--lg fx-white">{I("aerator")}هواده روشن شد</button><button class="az-btn az-btn--lg fx-ghost">بعداً، ادامه دور</button></div></div>'''
    return phone(inner, '۶:۱۵', light_status=True, bg='var(--crit-solid)', cls='is-crit')

REVIEW_ROWS = [
    ('استخر ۱', 'وارد شد ۶:۱۰', '', '۵٫۶', '', '۲۸٫۵', ''),
    ('استخر ۲', 'وارد شد ۶:۱۲', '', '۵٫۴', '', '۲۸٫۷', ''),
    ('استخر ۳', 'بحرانی؛ هواده روشن شد ۶:۱۸', 'crit', '۲٫۸', 'crit', '۲۸٫۶', ''),
    ('استخر ۴', 'اکسیژن اندازه‌گیری نشد', 'nodata', '—', 'na', '۲۸٫۴', ''),
    ('استخر ۵', 'وارد شد ۶:۲۴', '', '۵٫۰', '', '۲۹٫۰', ''),
    ('استخر ۶', 'نزدیک آستانه این استخر (۴٫۵)', 'warn', '۴٫۷', 'warn', '۲۸٫۹', ''),
    ('استخر ۸', 'مانده؛ لمس کنید تا وارد کنید', 'left', '', 'na', '', ''),
]

def review_list():
    rows = []
    for name, sub, kind, o2, o2c, t, _ in REVIEW_ROWS:
        ic = {'crit': I('crit'), 'nodata': I('nodata'), 'warn': I('warn'), 'left': I('edit')}.get(kind, I('saved'))
        col = {'crit': 'var(--crit)', 'warn': 'var(--warn)', 'left': 'var(--accent-text)'}.get(kind, 'var(--text-2)')
        cls = ' is-left' if kind == 'left' else ''
        o2v = o2 or '—'
        tv = (t + '°') if t else '—'
        rows.append(f'<div class="fx-rv__row{cls}"><div class="az-col" style="gap:0;min-width:0"><span class="t">{name}</span><span class="s" style="color:{col}">{ic}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{sub}</span></span></div><span class="n {o2c}">{o2v}</span><span class="n{" na" if not t else ""}">{tv}</span></div>')
    return f'<div class="fx-rv"><div class="fx-rv__head"><span>استخر</span><span>اکسیژن</span><span>دما</span></div>{"".join(rows)}</div>'

def review_phone(dialog=False):
    """4. review before «ثبت دور»; 5. confirm dialog when a pond is left."""
    inner = f'''{topbar("دور صبح", "مرور و ثبت", "")}
<div class="fx-body"><div class="az-col" style="gap:12px;padding:6px 16px 0">
<div class="fx-note">{I("lock")}<div><b>آخرین فرصت برای اصلاح</b><span>بعد از ثبت، عددها قفل می‌شوند و فقط صاحب مزرعه با دلیل اصلاح می‌کند. هر ردیف را لمس کنید تا برگردید.</span></div></div>
{review_list()}
</div></div>
<div class="fx-sticky is-bottom"><button class="az-btn az-btn--primary az-btn--lg">ثبت دور</button><p class="az-help" style="justify-content:center;margin:8px 0 0">۶ از ۷ استخر وارد شد</p></div>'''
    ov = ''
    if dialog:
        ov = '''<div class="az-scrim" style="position:absolute;inset:0;z-index:60"></div>
<div style="position:absolute;inset:0;display:grid;place-items:center;z-index:61"><div class="az-dialog" role="alertdialog" style="width:300px"><h3>دور را با ۱ استخر مانده ثبت کنم؟</h3><p>استخر ۸ «مانده» ثبت می‌شود و بعد از ثبت، عددهای این دور قفل‌اند.</p><div class="acts"><button class="az-btn az-btn--primary">برگرد و استخر ۸ را بزن</button><button class="az-btn az-btn--gray">همین‌طور ثبت کن</button></div></div></div>'''
    return phone(inner, '۶:۳۱', overlay=ov)

def today_phone():
    """6. expert «امروز» right after the round: locked, waiting to send (offline at the pond)."""
    done_segs = segs(['done', 'done', 'crit', 'skip', 'done', 'done', 'skip'])
    rest = ''.join(f'<div class="az-li has-icon"><span class="az-li__lead">{I(ic)}</span><span class="az-li__body"><span class="az-li__title">{t}</span></span><span class="az-li__value">{tm}</span>{I("forward", cls="az-li__chev az-icon")}</div>'
                   for ic, t, tm in [('feed', 'وعده ۲', '۱۱:۰۰'), ('feed', 'وعده ۳', '۱۵:۰۰'), ('oxygen', 'اکسیژن و دمای عصر', '۱۷:۰۰'), ('feed', 'وعده ۴', '۱۹:۰۰')])
    inner = f'''<div class="fx-body" style="overflow:hidden">
<div class="az-largetitle"><div class="az-row" style="justify-content:space-between"><span class="az-farm">مزرعه نمونه{I("down")}</span><button class="az-ibtn az-ibtn--glass" aria-label="اعلان‌ها">{I("bell")}</button></div><h1>امروز</h1><p>سه‌شنبه ۶ آبان، علی رضایی</p></div>
<div class="az-col" style="gap:12px;padding:6px 16px 0">
<div class="az-sync" role="status">{I("offline")}<span class="grow">آفلاین. دور صبح روی گوشی امن است و با برگشت اینترنت خودش ارسال می‌شود.</span></div>
<div class="fx-next"><span class="fx-next__k">کار بعدی، ساعت ۷:۰۰</span><h3>وعده ۱</h3><p>۷ استخر، برنامه امروز ۷۰ کیلوگرم. استخر ۳ طبق هشدار نگه داشته می‌شود.</p>
<div class="fx-adv-hint">{I("advisor")}<span>مقدار هر استخر را مشاور هوشمند پیشنهاد داده است؛ عدد را خودتان وارد می‌کنید.</span></div>
<button class="az-btn az-btn--primary az-btn--lg">شروع وعده ۱</button></div>
<div class="az-round"><div class="az-round__head"><span class="az-round__icon">{I("oxygen")}</span><div style="flex:1;min-width:0"><h3 class="az-round__title">دور صبح ثبت شد</h3><p class="az-round__sub">۶ استخر، ۱ مانده، ۱ بحرانی</p></div><span class="fx-locked">{I("lock")}۶:۳۲</span></div>{done_segs}</div>
<div class="az-group"><div class="az-group__head" style="padding-inline:4px">بقیه کارهای امروز</div><div class="az-list">{rest}</div></div>
</div></div>'''
    return phone(inner, '۶:۳۳', dock=tabbar(EXPERT_TABS, 0))

# ------------------------------------------------------------------ desktop
DESK_ROWS = [
    # name, o2 (val, cls), temp, time, yesterday, status html, row cls
    ('استخر ۱', ('۵٫۶', ''), ('۲۸٫۵', ''), '۶:۱۰', '۵٫۲ | ۲۸٫۱', '<span class="az-rec az-rec--accent">{s}وارد شد</span>', ''),
    ('استخر ۲', ('۵٫۴', ''), ('۲۸٫۷', ''), '۶:۱۲', '۵٫۳ | ۲۸٫۳', '<span class="az-rec az-rec--accent">{s}وارد شد</span>', ''),
    ('استخر ۳', ('۲٫۸', 'crit'), ('۲۸٫۶', ''), '۶:۱۵', '۳٫۶ | ۲۸٫۴', '<span class="az-chip az-chip--crit az-chip--sm">{c}بحرانی</span><span class="az-rec" style="margin-inline-start:8px">{a}هواده ۶:۱۸</span>', ''),
    ('استخر ۴', ('—', 'ro'), ('۲۸٫۴', ''), '۶:۲۰', '۵٫۰ | ۲۸٫۲', '<span class="az-rec">{n}اکسیژن: دستگاه خراب</span>', ''),
    ('استخر ۵', ('۵٫۰', 'focus'), ('', 'empty'), '۶:۲۴', '۴٫۹ | ۲۸٫۸', '<span class="az-rec">{e}پیش‌نویس</span>', 'is-active'),
    ('استخر ۶', ('', 'empty'), ('', 'empty'), '', '۴٫۸ | ۲۸٫۷', '<span class="az-rec az-mute">مانده</span>', ''),
    ('استخر ۸', ('', 'empty'), ('', 'empty'), '', '۵٫۱ | ۲۸٫۵', '<span class="az-rec az-mute">مانده</span>', ''),
]

def gin(v, cls):
    if cls == 'focus':
        return f'<div class="fx-grid-in is-focus">{v}<span class="caret"></span></div>'
    if cls == 'crit':
        return f'<div class="fx-grid-in is-crit">{I("crit")}{v}</div>'
    if cls == 'ro':
        return f'<div class="fx-grid-in is-ro">{v}</div>'
    if cls == 'empty':
        return '<div class="fx-grid-in is-empty"></div>'
    return f'<div class="fx-grid-in">{v}</div>'

def desk_round():
    rows = []
    for name, (o2, oc), (t, tc), tm, prev, st, rc in DESK_ROWS:
        st = st.format(s=I('check'), c=I('crit'), a=I('aerator'), n=I('nodata'), e=I('edit'))
        tmc = '<div class="fx-grid-in is-empty"></div>' if not tm else f'<div class="fx-grid-in" style="font-weight:500">{tm}</div>'
        rows.append(f'<tr class="{rc}"><td><b style="font-weight:600">{name}</b></td><td class="in">{gin(o2, oc)}</td><td class="in">{gin(t, tc)}</td><td class="in-time">{tmc}</td><td class="num"><span class="prev">{prev}</span></td><td>{st}</td><td style="width:44px"><button class="az-ibtn az-ibtn--desk" aria-label="بیشتر، {name}">{I("more")}</button></td></tr>')
    table = f'''<div class="az-table-wrap"><table class="az-table fx-tbl"><thead><tr><th>استخر</th><th class="num">اکسیژن (میلی‌گرم در لیتر)</th><th class="num">دما (درجه سانتی‌گراد)</th><th class="num">ساعت</th><th class="num">دیروز</th><th>وضعیت</th><th></th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>'''
    panel = f'''<div class="az-col" style="gap:16px;width:340px;flex:none">
<div class="fx-panel"><div class="az-col" style="gap:2px"><span class="az-mute" style="font-size:13px;line-height:20px">خانه فعال</span><h3 style="font-size:22px;line-height:32px;font-weight:700">استخر ۵، اکسیژن</h3></div>
<div><div class="fx-kv"><span>دیروز ۶:۰۵</span><b>۴٫۹</b></div><div class="fx-kv"><span>میانگین ۷ روز</span><b>۵٫۱</b></div><div class="fx-kv"><span>آستانه مزرعه</span><b>۴٫۰</b></div><div class="fx-kv"><span>پرسش «درست است؟»</span><b>فاصله بیشتر از ۳ با دیروز</b></div><div class="fx-kv"><span>ذخیره نمی‌شود</span><b>کمتر از ۰ یا بیشتر از ۲۰</b></div></div></div>
<div class="fx-panel"><h3>میانبرها</h3><div class="fx-keys"><div><kbd class="fx-k">Tab</kbd>خانه بعدی در همین ردیف</div><div><kbd class="fx-k">Enter</kbd>اکسیژن استخر بعدی</div><div><kbd class="fx-k">Alt</kbd><kbd class="fx-k">N</kbd>اندازه‌گیری نشد</div><div><kbd class="fx-k">Esc</kbd>برگرداندن عدد این خانه</div></div></div>
</div>'''
    side = sidebar([('home', 'امروز'), ('pond', 'استخرها'), ('package', 'انبار')],
                   [('clipboard', 'ثبت‌های امروز'), ('sending', 'وضعیت ارسال'), ('question', 'راهنما')], 'کار من', 'علی رضایی', 'کارشناس مزرعه', 'امروز')
    main = f'''<div class="fx-dhead"><div class="az-col" style="gap:0;flex:1"><a class="fx-crumb" href="#">{I("back")}امروز</a><h1>دور اکسیژن و دمای صبح</h1><span class="sub">سه‌شنبه ۶ آبان ۱۴۰۵، ۷ استخر در دوره</span></div>
<span class="az-rec">{I("check")}پیش‌نویس روی همین دستگاه نگه داشته می‌شود</span></div>
<div style="padding:0 32px 24px;display:flex;gap:20px;align-items:flex-start">
<div class="az-col" style="flex:1;min-width:0;gap:14px">
<div class="fx-round-prog" style="padding:0"><div class="fx-round-prog__top"><span>استخر <b>۵</b> از ۷</span><span>۴ وارد شد، ۳ مانده</span></div>{segs(['done', 'done', 'crit', 'skip', 'now', '', ''])}</div>
{table}</div>{panel}</div>
<div class="fx-foot"><span class="grow"><b>۴ از ۷ استخر</b> وارد شده است. عددها فقط با «ثبت و پایان دور» ثبت و قفل می‌شوند.</span><button class="az-btn az-btn--gray az-btn--desk">مرور پیش از ثبت</button><button class="az-btn az-btn--primary az-btn--desk">ثبت و پایان دور</button></div>'''
    return desk(side, main, 900)

PHONES = [
    ('ورود عدد', 'کیبورد عددی خود گوشی با ممیز. عدد دیروز و آستانه زیر هر فیلد است تا چشم خودش مقایسه کند. فیلد هرگز از پیش پر نمی‌شود و فوکوس خودکار جلو نمی‌رود.', entry_phone),
    ('عدد غیرعادی', '۹٫۴ با دیروز خیلی فرق دارد. ذخیره تا جواب این پرسش قفل است و دکمه پیش‌فرض «اصلاح می‌کنم» است، چون اشتباه تایپ رایج‌تر از تغییر واقعی است.', unusual_phone),
    ('اکسیژن زیر آستانه', 'عدد درست است و ثبت شده، ولی کار فوری دارد. صفحه کامل قرمز تنها جایی است که رنگ پر به کار می‌رود. صاحب مزرعه هم‌زمان خبردار می‌شود.', critical_phone),
    ('مرور پیش از ثبت', 'همه استخرها یک‌جا، با هشدارها و استخر مانده. پیام بالا روشن می‌گوید بعد از ثبت چه می‌شود؛ ثبت کارشناس قابل اصلاح نیست.', lambda: review_phone(False)),
    ('استخر مانده', 'پنجره تأیید فقط وقتی می‌آید که استخری مانده باشد. گزینه امن‌تر، یعنی برگشتن، دکمه اصلی است.', lambda: review_phone(True)),
    ('امروز، بعد از ثبت', 'دور قفل است و وضعیت ارسال همیشه پیداست: بدون اینترنت هم هیچ ثبتی گم نمی‌شود. کار بعدی بزرگ و یک‌لمسی است.', today_phone),
]
