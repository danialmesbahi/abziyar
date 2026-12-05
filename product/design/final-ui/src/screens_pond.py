"""Reference 2: owner «استخر ۳» detail (flow م۳ + advisor د۲). Time ۸:۱۲, سه‌شنبه ۶ آبان ۱۴۰۵.
Pond 3: day 45 (from 22 شهریور), 2,500 m2, خاکی; stocked 200,000; O2 2.8 at 6:15 (thr 4.0), temp 28.6; aerator 2 on 6:18;
meal 1 held (critical procedure); plan today 22.0 kg; biometric 12.4 g (3 آبان, prev 10.8 on 26 مهر); survival 75% (26 مهر, cast net);
biomass 1,860 kg; FCR 1.32 (2,455 kg feed); forecast survival 73% in 5 d, 71% in 10 d, harvest day 95 2.8 t; with action 70%, 3.0 t."""
from kit import *
import build_home2 as B2

O2_7 = [5.0, 4.6, 4.9, 4.4, 4.1, 3.6, 2.8]
FEED_7 = [21.0, 21.5, 22.0, 22.0, 22.5, 22.0, 0.0]

def crit_card(desk=False):
    acts_cls = 'az-btn--desk' if desk else 'az-btn--sm'
    tiles = f'''<div class="fx-tiles3">
<div class="az-metric"><span class="az-metric__label">{I("temp")}دما</span><span class="az-metric__value">۲۸٫۶°</span></div>
<div class="az-metric"><span class="az-metric__label">{I("feed")}غذای امروز</span><span class="az-metric__value">۰<small> از ۲۲٫۰</small></span></div>
<div class="az-metric"><span class="az-metric__label">{I("aerator")}هواده ۲</span><span class="az-metric__value">روشن<small> از ۶:۱۸</small></span></div></div>'''
    return f'''<section class="fx-crit-card" aria-label="وضعیت امروز استخر ۳">
<div class="fx-crit-card__top"><div class="az-col" style="gap:0"><span class="lbl">{I("oxygen")}اکسیژن صبح، ۶:۱۵</span><span class="az-hero crit">۲٫۸<small>میلی‌گرم در لیتر</small></span></div></div>
<p class="msg" style="margin:0"><b>زیر آستانه ۴٫۰.</b> علی رضایی هواده ۲ را روشن کرد و وعده ۱ را نگه داشت. اندازه‌گیری بعدی ساعت ۹:۰۰.</p>
{tiles}
<div class="az-row" style="gap:8px"><button class="az-btn az-btn--gray {acts_cls}">{I("call")}تماس با علی رضایی</button><button class="az-btn az-btn--plain {acts_cls}">سابقه هشدار</button></div>
</section>'''

def advisor_card(desk=False):
    def rec_row(kind, icon, t, s):
        return f'<div class="hp-adv__rec"><span class="hp-adv__disc hp-adv__disc--{kind}">{I(icon, fill=True)}</span><span class="az-li__body"><span class="t">{t}</span><span class="s">{s}</span></span>{I("forward", cls="az-li__chev az-icon")}</div>'
    W = 340 if desk else 321
    recs = f'''<div class="hp-adv__recs">
{rec_row("crit", "aerator", "هواده ۲ امشب روشن بماند", "بازماندگی ۵ روز: ۷۵٪ به جای ۷۳٪")}
{rec_row("ok", "feed", "غذای فردا ۱۹٫۴ کیلو، ۱۲٪ کمتر", "تا اکسیژن صبح به بالای ۴٫۰ برگردد")}
</div>'''
    conf = '<span class="az-conf"><span class="bars"><i class="on"></i><i class="on"></i><i></i></span>اطمینان متوسط</span>'
    return f'''<section class="hp-adv" aria-label="مشاور هوشمند، استخر ۳">
<h3 class="hp-adv__title">بازماندگی رو به پایین است؛ امشب هوادهی بیشتر لازم است</h3>
{recs}
<div class="hp-adv__fc"><div class="az-row" style="justify-content:space-between"><b class="hp-adv__h">پیش‌بینی تا برداشت</b>{conf}</div>
<div class="az-facts"><div><b>۷۳٪</b><span>بازماندگی ۵ روز</span></div><div><b>۲٫۸ تن</b><span>برداشت روز ۹۵</span></div><div><b>۳٫۰ تن</b><span>با راهکار</span></div></div>
{B.rtl_svg(B.mini_forecast(W=W, H=170))}
<div class="az-legend"><span><i></i>ثبت‌شده</span><span><i class="fc"></i>پیش‌بینی</span><span><i class="band"></i>بازه محتمل</span><span><i class="alt"></i>با راهکار</span></div></div>
<span class="hp-adv__note">بر پایه ثبت‌های ۱۴ روز، زیست‌سنجی ۳ آبان و پیش‌بینی هوا. پیش‌بینی ۵ روزه این مزرعه در ۳۰ روز گذشته به‌طور میانگین ۲ درصد خطا داشته است.</span>
<div class="az-row" style="gap:8px"><button class="az-btn az-btn--primary az-btn--sm">برنامه فردا</button><button class="az-btn az-btn--plain az-btn--sm">چرا این پیشنهاد</button></div>
</section>'''

def cycle_numbers(desk=False):
    est = '<span class="az-chip az-chip--neutral az-chip--sm">تخمینی</span>'
    cells = [
        ('میانگین وزن', '', '۱۲٫۴<small>گرم</small>', f'{I("forecast")}۱٫۶ گرم در ۸ روز', 'up', 'زیست‌سنجی ۳ آبان'),
        ('زی‌توده', est, '۱٬۸۶۰<small>کیلوگرم</small>', 'بازماندگی ۷۵٪ (تور پرتابی ۲۶ مهر)', '', ''),
        ('ضریب تبدیل', est, '۱٫۳۲', 'غذای کل دوره ۲٬۴۵۵ کیلوگرم', '', ''),
        ('ذخیره‌سازی', '', '۲۰۰<small>هزار</small>', 'پست‌لارو، ۲۲ شهریور', '', ''),
    ]
    out = []
    for label, chip, val, delta, cls, extra in cells:
        ex = f'<span class="az-kpi__delta">{extra}</span>' if extra else ''
        out.append(f'<div class="hp-sum__cell"><span class="az-kpi__label">{label}{chip}</span><span class="az-kpi__value">{val}</span><span class="az-kpi__delta {cls}">{delta}</span>{ex}</div>')
    return f'<div class="hp-sum">{"".join(out)}</div>'

def charts(desk=False):
    W = 302 if desk else 340
    lab = DAYS7_SHORT
    o2 = f'''<div class="fx-chartcard"><div class="az-row" style="justify-content:space-between"><h3>اکسیژن صبح</h3><span class="meta">میلی‌گرم در لیتر</span></div>{o2_chart(O2_7, lab, W=W, H=190)}<span class="meta">دو صبح پشت سر هم زیر آستانه: دیروز ۳٫۶، امروز ۲٫۸.</span></div>'''
    fd = f'''<div class="fx-chartcard"><div class="az-row" style="justify-content:space-between"><h3>غذای روزانه</h3><span class="meta">کیلوگرم</span></div>{feed_chart(FEED_7, lab, 22.0, W=W, H=190)}<span class="meta">امروز تا ۸:۱۲ صفر؛ وعده ۱ طبق هشدار نگه داشته شد.</span></div>'''
    return o2, fd

RECS = [
    # icon, title, sub, trailing
    ('feed', 'وعده ۱ نگه داشته شد', 'امروز ۷:۰۰، علی رضایی، طبق دستورالعمل اکسیژن', 'رسید ۷:۰۲'),
    ('aerator', 'هواده ۲ روشن شد', 'امروز ۶:۱۸، علی رضایی', 'رسید ۶:۳۲'),
    ('oxygen', 'اکسیژن ۲٫۸، دما ۲۸٫۶°', 'امروز ۶:۱۵، علی رضایی، دور صبح', 'رسید ۶:۳۲'),
    ('feed', 'وعده ۴: ۵٫۵ کیلوگرم', 'دیروز ۱۹:۰۰، علی رضایی', 'دیر رسید، امروز ۶:۳۲'),
]

def records_phone():
    rows = ''.join(f'<div class="az-li is-two has-icon"><span class="az-li__lead">{I(ic)}</span><span class="az-li__body"><span class="az-li__title" style="font-size:16px;line-height:24px;font-weight:600">{t}</span><span class="az-li__sub" style="font-size:13px;line-height:20px">{s}</span></span><span class="fx-locked">{I("lock")}</span>{I("forward", cls="az-li__chev az-icon")}</div>' for ic, t, s, tr in RECS)
    return f'<div class="az-list">{rows}</div><p class="az-group__foot" style="padding-inline:4px">ثبت‌های کارشناس قفل‌اند. شما تا ۴۸ ساعت بعد از هر ثبت می‌توانید با نوشتن دلیل اصلاحش کنید.</p>'

def records_table():
    rows = [
        ('امروز ۷:۰۰', 'وعده ۱ نگه داشته شد', '—', 'علی رضایی', '<span class="az-rec az-rec--ok">{ok}رسید ۷:۰۲</span>', '<span class="az-deadline">{c}تا ۴۶ ساعت دیگر</span>'),
        ('امروز ۶:۱۸', 'هواده ۲ روشن شد', '—', 'علی رضایی', '<span class="az-rec az-rec--ok">{ok}رسید ۶:۳۲</span>', '<span class="az-deadline">{c}تا ۴۶ ساعت دیگر</span>'),
        ('امروز ۶:۱۵', 'اکسیژن و دما، دور صبح', '<span style="color:var(--crit);font-weight:600">۲٫۸</span> | ۲۸٫۶', 'علی رضایی', '<span class="az-rec az-rec--ok">{ok}رسید ۶:۳۲</span>', '<span class="az-deadline">{c}تا ۴۶ ساعت دیگر</span>'),
        ('دیروز ۱۹:۰۰', 'وعده ۴', '۵٫۵ کیلوگرم', 'علی رضایی', '<span class="az-rec">{ok}دیر رسید، امروز ۶:۳۲</span>', '<span class="az-deadline">{c}تا ۳۴ ساعت دیگر</span>'),
        ('دیروز ۱۷:۱۰', 'اکسیژن و دما، دور عصر', '۴٫۵ | ۲۹٫۲', 'علی رضایی', '<span class="az-rec az-rec--ok">{ok}رسید ۱۷:۱۵</span>', '<span class="az-deadline">{c}تا ۳۳ ساعت دیگر</span>'),
    ]
    trs = ''.join(f'<tr><td class="az-2">{a}</td><td><b style="font-weight:600">{b}</b></td><td class="num">{c}</td><td>{d}</td><td>{e.format(ok=I("check"))}</td><td>{f.format(c=I("clock"))}</td><td style="width:40px"><button class="az-ibtn az-ibtn--desk" aria-label="بیشتر">{I("more")}</button></td></tr>' for a, b, c, d, e, f in rows)
    return f'<div class="az-table-wrap"><table class="az-table"><thead><tr><th>زمان وقوع</th><th>ثبت</th><th class="num">مقدار</th><th>ثبت‌کننده</th><th>وضعیت</th><th>مهلت اصلاح شما</th><th></th></tr></thead><tbody>{trs}</tbody></table></div>'

RANGE_SEG = '<div class="az-seg az-seg--block" role="group" aria-label="بازه"><button aria-pressed="true">۷ روز</button><button aria-pressed="false">۳۰ روز</button><button aria-pressed="false">کل دوره</button></div>'

def pond_phone():
    o2, fd = charts(False)
    end = glass_icon('more', 'بیشتر')
    inner = f'''{topbar("امروز", "", end)}
<div class="az-largetitle" style="padding-top:0"><div class="az-row" style="gap:10px"><h1>استخر ۳</h1><span class="az-chip az-chip--crit az-chip--sm">{I("crit")}بحرانی</span></div><p>روز ۴۵ دوره، ۲٬۵۰۰ متر مربع، خاکی</p></div>
<div class="hp-sections" style="padding:8px 16px 120px;gap:28px">
{crit_card(False)}
<section>{sh("advisor", "adv", "مشاور هوشمند", "پیشنهاد و پیش‌بینی همین استخر")}{advisor_card(False)}</section>
<section>{sh("chart", "sum", "عددهای دوره", "از ۲۲ شهریور")}{cycle_numbers(False)}</section>
<section>{sh("oxygen", "pond", "روند", "اکسیژن و غذا")}{RANGE_SEG}{o2}{fd}</section>
<section>{sh("clipboard", "", "ثبت‌ها", "", "همه", small=True)}{records_phone()}</section>
</div>'''
    return phone(inner, '۸:۱۲', h=None, dock=tabbar(OWNER_TABS, 2, {2: '۱'}), cls='is-full')

def pond_desk():
    o2, fd = charts(True)
    side = sidebar([('home', 'امروز'), ('advisor', 'مشاور هوشمند'), ('pond', 'استخرها'), ('package', 'انبار'), ('bell', 'هشدارها', '۱')],
                   [('users', 'کارکنان و گوشی‌ها'), ('verified', 'مشاورها'), ('clipboard', 'در انتظار بررسی', '۲', True), ('gear', 'مزرعه و استخرها'), ('receipt', 'اشتراک آبزیار')],
                   'مزرعه', 'حسین کریمی', 'صاحب مزرعه', 'استخرها')
    seg = '<div class="az-seg az-seg--desk" role="group" aria-label="بازه"><button aria-pressed="true">۷ روز</button><button aria-pressed="false">۳۰ روز</button><button aria-pressed="false">کل دوره</button></div>'
    main = f'''<div class="fx-dhead"><div class="az-col" style="gap:0;flex:1"><a class="fx-crumb" href="#">{I("back")}استخرها</a><div class="az-row" style="gap:12px"><h1>استخر ۳</h1><span class="az-chip az-chip--crit">{I("crit")}بحرانی</span></div><span class="sub">روز ۴۵ دوره، از ۲۲ شهریور؛ ۲٬۵۰۰ متر مربع، خاکی، عمق ۱٫۴ متر</span></div>
{seg}<button class="az-btn az-btn--gray az-btn--desk">{I("download")}خروجی اکسل</button></div>
<div style="padding:0 32px 40px;display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:24px;align-items:start">
<div class="hp-sections hp-sections--desk" style="gap:32px">
{crit_card(True)}
<section>{sh("chart", "sum", "عددهای دوره", "از ۲۲ شهریور، ۲۰۰٬۰۰۰ پست‌لارو")}{cycle_numbers(True)}</section>
<section>{sh("oxygen", "pond", "روند ۷ روز", "اکسیژن صبح و غذای روزانه")}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">{o2}{fd}</div></section>
</div>
<div class="az-col" style="gap:12px">{sh("advisor", "adv", "مشاور هوشمند", "پیشنهاد و پیش‌بینی همین استخر")}{advisor_card(True)}</div>
</div>
<div class="hp-sections hp-sections--desk" style="padding:0 32px 40px"><section>{sh("clipboard", "", "ثبت‌ها", "", "همه ثبت‌ها", small=True)}{records_table()}</section></div>'''
    return desk(side, main, 900)
