from icons import icon as I
from comps1 import comp, spec, cell, LOGO

STATUS = '<div class="az-status"><span class="tnum">۹:۴۱</span><span style="width:25px;height:12px;border-radius:4px;box-shadow:inset 0 0 0 1px var(--text-3);display:inline-flex;padding:2px"><span style="flex:0 0 70%;background:var(--text);border-radius:2px"></span></span></div>'

def tabbar(cur=0, badge=None):
    tabs = [('home', 'امروز'), ('pond', 'استخرها'), ('package', 'انبار'), ('list', 'بیشتر')]
    out = []
    for i, (ic, t) in enumerate(tabs):
        b = f'<span class="az-count">{badge}</span>' if badge and i == 1 else ''
        out.append(f'<a class="az-tab" href="#" {"aria-current=\"page\"" if i == cur else ""}>{I(ic, fill=(i == cur))}{b}<span>{t}</span></a>')
    return '<nav class="az-tabbar" aria-label="زبانه‌ها">' + ''.join(out) + '</nav>'

# ---------------- Navigation ----------------
BEHIND = '<div style="padding:8px 16px 0" class="az-col"><article class="az-card" style="gap:10px"><div class="az-row" style="justify-content:space-between"><b style="font-size:19px;line-height:28px">استخر ۳</b><span class="az-chip az-chip--solid az-chip--sm">{crit}بحرانی</span></div><div class="az-bento"><div class="az-tile wide"><span class="az-tile__label">اکسیژن محلول</span><span class="az-hero crit">۲٫۸<small>میلی‌گرم در لیتر</small></span></div><div class="az-tile"><span class="az-tile__label">دما</span><b class="tnum">۲۸٫۶°</b></div><div class="az-tile"><span class="az-tile__label">غذای امروز</span><b class="tnum">۴۲ کیلوگرم</b></div></div></article><article class="az-card" style="height:120px"><b style="font-size:19px;line-height:28px">استخر ۶</b></article></div>'

comp('TopBar', 'Navigation', 380, '''# TopBar

نوار بالای گوشی. خود نوار زمینه ندارد؛ فقط کنترل‌هایش شیشه مایع‌اند و محتوا زیرشان اسکرول می‌شود. دو شکل دارد:

- **عنوان بزرگ** (`large-title` ۳۲) فقط در صفحه اول هر زبانه: «امروز»، «استخرها». زیرش خلاصه یک‌خطی («سه‌شنبه ۶ آبان، ۸ استخر»). انتخاب‌گر مزرعه (`az-farm`) کپسول شیشه‌ای، فقط برای کسی که بیش از یک مزرعه دارد؛ اعلان‌ها دکمه گرد شیشه‌ای.
- **عنوان کوچک** (`headline` ۱۷ وسط) در صفحه‌های داخلی؛ برگشت کپسول شیشه‌ای در سمت راست با شورون رو به راست و نام صفحه قبل («استخرها»)؛ یک یا دو کار در سمت چپ، هر کدام دکمه گرد شیشه‌ای ۴۴ (`az-ibtn--glass`).

قاعده‌ها:
- شیشه فقط `glass` با blur شیشه و `shadow-glass`؛ نوار تمام‌عرض و خط زیر نوار در گوشی نیست.
- نام صفحه قبل روی دکمه برگشت می‌ماند (iOS 26 فقط شورون نشان می‌دهد)، چون کارشناس کنار استخر باید بداند به کجا برمی‌گردد. اگر جا نبود، فقط شورون با `aria-label` همان نام.
- عنوان بزرگ با اسکرول کوچک می‌شود و به نوار ۵۲ می‌رود (رفتار iOS؛ روی اندروید هم همین).
- بیشتر از دو کار در نوار نیست؛ بقیه در منوی «بیشتر».
- برگشت در اندروید با دکمه یا اشاره سیستم هم کار می‌کند؛ برگشت هرگز پیش‌نویس را پاک نمی‌کند.
- وب و دسکتاپ نوار تمام‌عرض `material-bar` دارند (PageHeader)، نه دکمه‌های شناور.
''', f'''
<div class="az-row top" style="gap:24px">
<div class="az-phone" style="height:340px">{STATUS}
<div class="az-largetitle"><div class="az-row" style="justify-content:space-between"><span class="az-farm">مزرعه نمونه{I("down")}</span><button class="az-ibtn az-ibtn--glass" aria-label="اعلان‌ها، ۳ تازه">{I("bell")}<span class="az-count">۳</span></button></div><h1>امروز</h1><p>سه‌شنبه ۶ آبان، ۸ استخر</p></div>
<div style="padding:8px 16px" class="az-col"><div class="az-skel" style="height:120px;border-radius:var(--radius-xl)"></div></div></div>
<div class="az-phone" style="height:340px">{STATUS}
<div style="position:relative"><div class="az-topbar" style="position:absolute;inset-inline:0;top:0;z-index:2"><div class="az-topbar__start"><a class="az-back" href="#">{I("back")}استخرها</a></div><div class="az-topbar__title">استخر ۳</div><div class="az-topbar__end"><button class="az-ibtn az-ibtn--glass" aria-label="بیشتر">{I("more")}</button></div></div>
<div style="padding-top:28px">{BEHIND.format(crit=I("crit"))}</div></div></div>
</div>
{spec('راست: صفحه اول زبانه با عنوان بزرگ. چپ: صفحه داخلی؛ کارت زیر دکمه‌های شیشه‌ای اسکرول شده است.')}
''')

comp('TabBar', 'Navigation', 300, '''# TabBar

ناوبری پایین گوشی: کپسول شیشه مایع که ۱۶ پیکسل بالای لبه امن پایین شناور است. زبانه‌ها از نقش‌های کاربر ساخته می‌شوند و حداکثر ۵ تا هستند.

- کارشناس: امروز، استخرها، انبار، بیشتر. انباردار: انبار، بیشتر. صاحب مزرعه: امروز، استخرها، گزارش‌ها، بیشتر. مشاور: مزرعه‌ها، توصیه‌ها، بیشتر.
- کپسول `glass` با blur شیشه و `shadow-glass`، ارتفاع `size-tabbar` ۶۲، هر زبانه حداکثر ۸۰ پهنا؛ نوار دو زبانه‌ای کوتاه‌تر و وسط است.
- زبانه فعال: قرص `glass-tint` پشت آیکن پر و برچسب `accent-text`؛ بقیه آیکن خطی و `text-2`. برچسب `caption-2` ۱۱ هرگز حذف نمی‌شود.
- دکمه شناور جدا (`az-fab`، دایره شیشه‌ای ۶۲) فقط برای کار اصلی نقش، کنار نوار در سمت چپ: برای کارشناس «ثبت دور». هر نقش حداکثر یکی.
- نشان عدد قرمز فقط برای کاری که منتظر است (مثلاً ۲ استخر با هشدار باز).
- محتوای صفحه زیر نوار ادامه دارد؛ پایین هر صفحه ۹۶ پیکسل فاصله خالی دارد تا آخرین کارت زیر نوار نماند.
- در تبلت عمودی ریل (NavRail) و در دسکتاپ نوار کناری (Sidebar) جای آن را می‌گیرد.
''', f'''
<div class="az-row top" style="gap:24px">
<div class="az-phone" style="height:280px">{BEHIND.format(crit=I("crit"))}<div class="az-dock">{tabbar(0, '۲')}<button class="az-fab" aria-label="ثبت دور">{I("plus")}</button></div></div>
<div class="az-phone" style="height:280px">{BEHIND.format(crit=I("crit"))}<div class="az-dock"><nav class="az-tabbar" aria-label="زبانه‌ها"><a class="az-tab" href="#" aria-current="page">{I("package", fill=True)}<span>انبار</span></a><a class="az-tab" href="#">{I("list")}<span>بیشتر</span></a></nav></div></div>
</div>
{spec('راست: کارشناس مزرعه با زبانه «امروز» فعال، ۲ استخر با هشدار باز و دکمه شناور «ثبت دور». چپ: انباردار.')}
''')

side_items = [('home', 'نگاه صبح', True, None), ('pond', 'استخرها', False, '۲'), ('advisor', 'مشاور هوشمند', False, None), ('package', 'انبار خوراک', False, None), ('chart', 'گزارش دوره', False, None)]
side_html = f'''<aside class="az-side"><div class="az-side__brand"><img src="{LOGO}" alt="">آبزیار</div>
<span class="az-farm" style="margin-inline:4px;margin-block-end:8px;align-self:flex-start;height:36px">مزرعه نمونه{I("down")}</span>
<div class="az-side__sec">مزرعه</div>
{''.join(f'<a class="item" href="#" {"aria-current=\"page\"" if cur else ""}>{I(ic)}<span>{t}</span>{f"<span class=\"az-count\">{b}</span>" if b else ""}</a>' for ic,t,cur,b in side_items)}
<div class="az-side__sec">مدیریت</div>
<a class="item" href="#">{I("users")}<span>کارکنان</span></a><a class="item" href="#">{I("verified")}<span>مشاوران</span></a><a class="item" href="#">{I("gear")}<span>مزرعه و استخرها</span></a>
</aside>'''

comp('Sidebar', 'Navigation', 560, '''# Sidebar

ناوبری کناری دسکتاپ و تبلت افقی (پهنای ۸۴۰ و بیشتر). در راست‌به‌چپ سمت راست صفحه است.

- پنل شیشه‌ای شناور: پهنا ۲۵۶، فاصله ۱۲ از لبه‌های پنجره، `glass-thick` با blur شیشه، `shadow-glass` و `radius-lg`. محتوای صفحه کنارش روی `bg` است، نه زیرش.
- بالای آن نشان آبزیار و انتخاب‌گر مزرعه؛ بعد گروه‌ها با سربرگ `caption` (`text-3`).
- هر مورد کپسول ۴۰ (`radius-pill`)؛ مورد فعال قرص `glass-tint` با متن و آیکن `accent-text`؛ هاور `fill-1`.
- همان مقصدهای TabBar به‌علاوه موردهایی که در گوشی زیر «بیشتر» بودند.
- با کیبورد: Tab بین موردها و Enter باز می‌کند؛ ترتیب فوکوس از راست به چپ و بالا به پایین.
''', f'''<div class="az-desk" style="display:flex;height:520px">{side_html}<div style="flex:1;display:flex;flex-direction:column;min-width:0"><div class="az-dhead"><h1>نگاه صبح</h1></div><div style="padding:0 32px 32px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px"><div class="az-skel" style="height:120px;border-radius:var(--radius-xl)"></div><div class="az-skel" style="height:120px;border-radius:var(--radius-xl)"></div><div class="az-skel" style="height:120px;border-radius:var(--radius-xl)"></div></div></div></div>''')

comp('NavRail', 'Navigation', 420, '''# NavRail

ریل ناوبری تبلت عمودی (پهنای ۶۰۰ تا ۸۳۹). مسیر گوشی در ستونی به پهنای بیشینه ۵۶۰ وسط ناحیه محتوا باز می‌شود.

- کپسول عمودی شیشه‌ای شناور: پهنا ۸۰، فاصله ۱۲ از لبه‌ها، `glass-thick` با `shadow-glass`.
- هر مورد آیکن ۲۴ در قرص ۵۶ در ۳۲ و برچسب ۱۲ زیرش. مورد فعال: قرص `glass-tint`، آیکن پر و برچسب `accent-text`.
''', f'''<div class="az-desk" style="display:flex;height:380px;max-width:520px"><nav class="az-rail">{''.join(f'<a class="item" href="#" {"aria-current=\"page\"" if i==0 else ""}><span class="pill">{I(ic, fill=(i==0))}</span>{t}</a>' for i,(ic,t) in enumerate([('home','امروز'),('pond','استخرها'),('package','انبار'),('list','بیشتر')]))}</nav><div style="flex:1;padding:24px" class="az-col"><div class="az-skel" style="height:44px;width:60%"></div><div class="az-skel" style="height:120px;border-radius:var(--radius-xl)"></div><div class="az-skel" style="height:120px;border-radius:var(--radius-xl)"></div></div></div>''')

comp('PageHeader', 'Navigation', 120, '''# PageHeader

سرصفحه دسکتاپ، ۶۴ ارتفاع، روی خود `bg` و بدون خط: مسیر صفحه (breadcrumb)، عنوان `d-title-2` و کارهای صفحه در انتهای ردیف.

- هنگام اسکرول زمینه `material-bar` با blur شیشه می‌گیرد تا محتوا زیرش خوانا بماند.
- مسیر فقط وقتی صفحه بیش از یک سطح عمق دارد؛ هر بخش به جز آخری لینک است.
- دکمه‌ها کپسولی؛ حداکثر یک دکمه اصلی و بقیه خاکستری یا آیکن.
- زمان آخرین داده («آخرین ثبت رسیده ۶:۴۲») کنار عنوان، چون مالک باید بداند عددها چقدر تازه‌اند.
''', f'''<div class="az-desk"><div class="az-dhead"><div class="az-col" style="gap:0;flex:1"><div class="az-crumbs"><a href="#">استخرها</a>{I("forward")}<span>استخر ۳</span></div><h1>استخر ۳</h1></div><span class="az-mute" style="font-size:13px;line-height:20px">آخرین ثبت رسیده ۶:۴۲</span><button class="az-btn az-btn--gray az-btn--desk">{I("download")}خروجی</button><button class="az-btn az-btn--primary az-btn--desk">برنامه فردا</button></div></div>''')

# ---------------- Containers ----------------
comp('List', 'Containers', 560, '''# List

فهرست گروهی به سبک iOS (inset grouped): پایه بیشتر صفحه‌های تنظیم، جزئیات و انتخاب.

- گروه روی `bg`، ردیف‌ها روی `surface` یکدست (نه شیشه) با `radius-lg`؛ سربرگ گروه `caption` ۱۳ پررنگ `text-2`، پانویس `footnote` `text-3`.
- ردیف یک‌خطی ۵۲، دوخطی ۶۸؛ دسکتاپ ۴۴. جداکننده ۱ پیکسل `border` از شروع متن (بعد از آیکن)، نه از لبه.
- ردیف رفتنی شورون رو به چپ دارد؛ ردیف فقط‌اطلاعات شورون ندارد. شکل برگشت و رفتن هرگز یکی نیست.
- آیکن جلوی ردیف در مربع ۳۰ با `fill-1` و `radius-sm`. ردیف مخرب متن `crit` و همیشه آخر گروه.
- حالت‌ها: فشرده `fill-1`، انتخاب‌شده `accent-soft`، غیرفعال `text-disabled`.
''', f'''
<div class="az-grid">
<div class="az-group"><div class="az-group__head"><span>استخرهای فعال</span><span>۷ از ۸</span></div><div class="az-list">
<div class="az-li is-two"><span class="az-li__body"><span class="az-li__title strong">استخر ۳</span><span class="az-li__sub">روز ۴۵، اکسیژن ۲٫۸ ساعت ۶:۱۵</span></span><span class="az-chip az-chip--crit az-chip--sm">{I("crit")}بحرانی</span>{I("forward", cls="az-icon az-li__chev")}</div>
<div class="az-li is-two is-pressed"><span class="az-li__body"><span class="az-li__title strong">استخر ۶</span><span class="az-li__sub">روز ۳۸، اکسیژن ۴٫۷ ساعت ۶:۲۲</span></span><span class="az-chip az-chip--warn az-chip--sm">{I("warn")}بررسی</span>{I("forward", cls="az-icon az-li__chev")}</div>
<div class="az-li is-two"><span class="az-li__body"><span class="az-li__title strong">استخر ۸</span><span class="az-li__sub">روز ۳۰، اکسیژن ۵٫۶ ساعت ۶:۳۰</span></span><span class="az-chip az-chip--ok az-chip--sm">{I("ok")}عادی</span>{I("forward", cls="az-icon az-li__chev")}</div>
</div><p class="az-group__foot">ترتیب همان ترتیب بازدید کارشناس است.</p></div>
<div class="az-group"><div class="az-group__head"><span>حساب من</span></div><div class="az-list">
<div class="az-li has-icon"><span class="az-li__lead">{I("user")}</span><span class="az-li__body"><span class="az-li__title">علی رضایی</span></span><span class="az-li__value">کارشناس مزرعه</span></div>
<div class="az-li has-icon"><span class="az-li__lead">{I("device")}</span><span class="az-li__body"><span class="az-li__title">شماره موبایل</span></span><span class="az-li__value" dir="ltr">۰۹۱۲ ۳۴۵ ۶۷۸۹</span>{I("forward", cls="az-icon az-li__chev")}</div>
<div class="az-li has-icon is-selected"><span class="az-li__lead">{I("moon")}</span><span class="az-li__body"><span class="az-li__title">ظاهر: خودکار</span></span>{I("check", cls="az-icon az-li__chev")}</div>
<div class="az-li is-danger"><span class="az-li__body"><span class="az-li__title">خروج از حساب</span></span></div>
</div></div>
</div>
''')

comp('Card', 'Containers', 520, '''# Card

سطح جدا برای یک واحد محتوا. همیشه یکدست و مات (`surface`)؛ شیشه فقط برای ناوبری و کنترل است، نه محتوا.

- `surface`، `radius-xl` ۲۸، padding ۱۶ (دسکتاپ ۲۴)، `shadow-1` نرم و پخش روی `bg`. در شب سایه به خط نازک تبدیل می‌شود.
- عنوان `title-3` پررنگ (دسکتاپ `d-title-3`) و یک کار متنی در سرکارت.
- **کارت بنتو**: عددهای مهم داخل کاشی‌های `az-tile` (`tile`، `radius-md` ۱۴) روی شبکه دوستونی `az-bento`. ۱۴ همان ۲۸ منهای padding ۱۶ است، پس گوشه کاشی با گوشه کارت هم‌مرکز می‌ماند. یک عدد قهرمان (`num-hero` ۴۸) در هر کارت، در کاشی پهن.
- `az-card--flat` بدون سایه برای کارت داخل برگه یا پنجره.
- کارت داخل کارت ممنوع؛ داخل کارت فقط کاشی، جداکننده `border` یا فاصله.
''', f'''<div class="az-grid">
<article class="az-card"><div class="az-card__head"><div><h3 class="az-card__title">استخر ۳، روز ۴۵</h3><p class="az-card__sub">۲٬۵۰۰ متر مربع</p></div><span class="az-chip az-chip--solid">{I("crit")}بحرانی</span></div>
<div class="az-bento"><div class="az-tile wide"><span class="az-tile__label">{I("oxygen")}اکسیژن محلول</span><span class="az-hero crit">۲٫۸<small>میلی‌گرم در لیتر</small></span><span class="az-help is-error" style="font-weight:500">زیر آستانه ۴٫۰، ساعت ۶:۱۵</span></div>
<div class="az-tile"><span class="az-tile__label">{I("temp")}دما</span><b class="tnum" style="font-size:22px;line-height:32px">۲۸٫۶°</b></div><div class="az-tile"><span class="az-tile__label">{I("feed")}غذای امروز</span><b class="tnum" style="font-size:22px;line-height:32px">۴۲ <small class="az-mute" style="font-size:13px;font-weight:400">کیلوگرم</small></b></div></div>
<div class="az-row" style="flex-wrap:nowrap"><button class="az-btn az-btn--primary" style="flex:1">ثبت اقدام</button><button class="az-btn az-btn--gray" style="flex:1">جزئیات</button></div></article>
<div class="az-card"><div class="az-card__head"><h3 class="az-card__title">زیست‌سنجی آخر</h3><button class="az-btn az-btn--plain az-btn--sm">همه</button></div><p class="az-card__sub">۳ آبان، ۵۰ نمونه با تور پرتابی</p><hr class="az-divider"><div class="az-row" style="justify-content:space-between"><span>میانگین وزن</span><b class="tnum">۱۲٫۴ گرم</b></div><div class="az-row" style="justify-content:space-between"><span class="az-2">قبلی، ۲۶ مهر</span><span class="tnum az-2">۱۰٫۸ گرم</span></div></div>
</div>
{spec('راست: کارت بنتو با یک عدد قهرمان و دو کاشی. چپ: کارت ساده.')}''')

def pond(name, meta, chip, o2, o2c, temp, feed, foot, cls=''):
    return f'''<article class="az-pond {cls}"><div class="az-pond__head"><div><h3 class="az-pond__name">{name}</h3><p class="az-pond__meta">{meta}</p></div>{chip}</div>
<div class="az-pond__metrics"><div class="az-metric"><span class="az-metric__label">{I("oxygen")}اکسیژن</span><span class="az-metric__value {o2c}">{o2}</span></div><div class="az-metric"><span class="az-metric__label">{I("temp")}دما</span><span class="az-metric__value">{temp}</span></div><div class="az-metric"><span class="az-metric__label">{I("feed")}غذای امروز</span><span class="az-metric__value">{feed}</span></div></div>
<div class="az-pond__foot">{foot}</div></article>'''

comp('PondCard', 'Containers', 640, '''# PondCard

کارت هر استخر در «امروز» و «استخرها»: وضعیت در یک نگاه، بعد سه عدد اصلی، بعد آخرین ثبت.

- سرکارت: نام `title-3` پررنگ، روز دوره و مساحت `footnote`، برچسب وضعیت (StatusChip) در انتها.
- سه عدد اصلی هر کدام در کاشی `tile` با `radius-md` (هم‌مرکز با کارت ۲۸)؛ عدد `num-row` با رقم tabular؛ عدد بحرانی `crit` و عدد غیرعادی `warn`، همیشه با برچسب وضعیت کنار نام.
- پاکارت: زمان آخرین ثبت و وضعیت ارسال (RecordStatus)، یا کار بعدی.
- برچسب بحرانی در این کارت پررنگ است (`az-chip--solid`). استخر بحرانی لبه ۲ پیکسل `crit-dot` هم می‌گیرد تا در فهرست ۸ استخری با چشم پیدا شود؛ این تنها جایی است که کارت لبه رنگی دارد.
- استخر بدون دوره: عددها «ندارد» نیستند؛ کارت کوچک‌تر با «شروع دوره» است.
- لمس کل کارت صفحه استخر را باز می‌کند؛ کارت دکمه دیگری جز کار بعدی ندارد.
''', f'''<div class="az-grid">
{pond('استخر ۳', 'روز ۴۵، ۲٬۵۰۰ متر مربع', f'<span class="az-chip az-chip--solid">{I("crit")}بحرانی</span>', '۲٫۸', 'crit', '۲۸٫۶°', '۴۲ <small>کیلوگرم</small>', f'<span class="az-rec az-rec--crit">{I("crit")}زیر آستانه ۴٫۰، ساعت ۶:۱۵</span><span class="az-rec">{I("saved")}روی گوشی</span>', 'is-crit')}
{pond('استخر ۶', 'روز ۳۸، ۳٬۰۰۰ متر مربع', f'<span class="az-chip az-chip--warn">{I("warn")}بررسی</span>', '۴٫۷', 'warn', '۲۸٫۹°', '۳۸ <small>کیلوگرم</small>', f'<span>آستانه این استخر ۴٫۵</span><span class="az-rec az-rec--ok">{I("ok")}رسید ۶:۲۲</span>')}
{pond('استخر ۸', 'روز ۳۰، ۲٬۰۰۰ متر مربع', f'<span class="az-chip az-chip--ok">{I("ok")}عادی</span>', '۵٫۶', '', '۲۹٫۱°', '۲۶ <small>کیلوگرم</small>', f'<span>آخرین ثبت ۶:۳۰</span><span class="az-rec">{I("sending")}در صف ارسال</span>')}
<article class="az-pond is-empty"><div class="az-pond__head"><div><h3 class="az-pond__name">استخر ۷</h3><p class="az-pond__meta">بدون دوره، آخرین برداشت ۲۸ مرداد</p></div><span class="az-chip az-chip--neutral">{I("nodata")}بدون دوره</span></div><button class="az-btn az-btn--tinted az-btn--sm" style="align-self:flex-start">{I("plus")}شروع دوره</button></article>
</div>''')

comp('MetricTile', 'Containers', 300, '''# MetricTile

کارت شاخص (KPI) برای صاحب مزرعه و مشاور: یک عدد، یک واحد، یک مقایسه. کاشی بنتو مستقل روی `bg`، با `radius-xl` و `shadow-1`؛ در شبکه داشبورد کنار هم می‌نشیند.

- برچسب `footnote` `text-2`، عدد `num-metric` ۲۸ (دسکتاپ ۳۲)، واحد کوچک `text-3`.
- عدد تخمینی برچسب «تخمینی» (StatusChip خنثی) دارد و با لمس «این عدد چطور حساب شد» باز می‌شود.
- تغییر با پیکان و رنگ معنی‌دار: بهتر `ok`، بدتر `crit`؛ جهت «بهتر» به شاخص بستگی دارد (FCR کمتر بهتر است).
- داده نیست: «قابل محاسبه نیست» با `text-3` و دلیل در یک خط، هرگز صفر یا خط تیره.
''', f'''<div class="az-grid">
<div class="az-kpi"><span class="az-kpi__label">زی‌توده<span class="az-chip az-chip--neutral az-chip--sm">تخمینی</span></span><span class="az-kpi__value">۱٬۸۶۰<small>کیلوگرم</small></span><span class="az-kpi__delta up">{I("forecast")}۲۱۰ بیشتر از ۲۶ مهر</span></div>
<div class="az-kpi"><span class="az-kpi__label">بازماندگی</span><span class="az-kpi__value">۷۵٪</span><span class="az-kpi__delta down">{I("down-trend")}پیش‌بینی ۷۳٪ در ۵ روز</span></div>
<div class="az-kpi"><span class="az-kpi__label">ضریب تبدیل غذا (FCR)</span><span class="na">قابل محاسبه نیست</span><span class="az-kpi__delta">زیست‌سنجی دوره ثبت نشده است</span></div>
</div>''')

comp('RoundCard', 'Containers', 520, '''# RoundCard

کارت هر «دور» در صفحه امروز کارشناس: اکسیژن و دمای صبح، وعده‌ها، دور عصر.

- آیکن دور در مربع ۴۴ با `tile` و `radius-md`، عنوان `headline`، خط دوم وضعیت با عدد.
- پنج حالت: شروع نشده (دکمه «شروع»)، در حال انجام «۳ از ۸» با نوار تکه‌ای، تمام شد، تمام شد با هشدار، نیمه‌کاره «ادامه دور».
- نوار تکه‌ای: هر استخر یک تکه؛ ثبت‌شده `accent-graphic`، «اندازه‌گیری نشد» `warn-dot`، مانده `fill-2`. از راست پر می‌شود.
''', f'''<div class="az-grid">
<div class="az-round"><div class="az-round__head"><span class="az-round__icon">{I("oxygen")}</span><div style="flex:1"><h3 class="az-round__title">اکسیژن و دمای صبح</h3><p class="az-round__sub">۳ از ۸ وارد شد</p></div><button class="az-btn az-btn--primary az-btn--sm">ادامه دور</button></div><div class="az-segs" aria-label="۳ از ۸">{'<i class="done"></i>'*3}<i class="now"></i>{'<i></i>'*4}</div></div>
<div class="az-round"><div class="az-round__head"><span class="az-round__icon">{I("feed")}</span><div style="flex:1"><h3 class="az-round__title">وعده ۲</h3><p class="az-round__sub">شروع نشده، ساعت ۱۰:۰۰</p></div><button class="az-btn az-btn--gray az-btn--sm">شروع</button></div></div>
<div class="az-round"><div class="az-round__head"><span class="az-round__icon">{I("oxygen")}</span><div style="flex:1"><h3 class="az-round__title">اکسیژن و دمای صبح</h3><p class="az-round__sub">۷ استخر ثبت شد، ۱ اندازه‌گیری نشد، ساعت ۷:۰۵</p></div><span class="az-chip az-chip--crit az-chip--sm">{I("crit")}۱ هشدار</span></div><div class="az-segs">{'<i class="done"></i>'*5}<i class="skip"></i>{'<i class="done"></i>'*2}</div></div>
<div class="az-round"><div class="az-round__head"><span class="az-round__icon">{I("feed")}</span><div style="flex:1"><h3 class="az-round__title">وعده ۱</h3><p class="az-round__sub">ثبت شد ۷:۴۰، ۲۴۶ کیلوگرم</p></div><span class="az-chip az-chip--ok az-chip--sm">{I("ok")}تمام شد</span></div></div>
</div>''')
