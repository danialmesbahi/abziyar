"""Owner home v2: each section gets its own identity (Dani 2026-11-08 02:21: sections look alike, hard to tell apart).
Tiers: alert (white + red ring) | summary (one panel, hairline dividers) | advisor (deep aqua hero, palette aqua 900/950)
| ponds (white object cards) | utility (muted small header, plain list). Every section opens with a section header."""
import os, re
import build_home as B
from build_home import I, rec, CONF, mini_forecast, rtl_svg, BANNER, ponds_html, STATUS, tabbar, sidebar, spark

def sh(icon, kind, title, sub, action=None, small=False):
    act = f'<button class="az-btn az-btn--plain az-btn--sm">{action}</button>' if action else ''
    disc = f'<span class="hp-sh__icon hp-sh__icon--{kind}">{I(icon, fill=True)}</span>' if not small else ''
    return f'<div class="hp-sh{" hp-sh--small" if small else ""}">{disc}<div class="hp-sh__text"><h2>{title}</h2>{f"<p>{sub}</p>" if sub else ""}</div>{act}</div>'

def summary(desk):
    est = '<span class="az-chip az-chip--neutral az-chip--sm">تخمینی</span>'
    cells = [
        ('زی‌توده کل', est, '۱۰٫۶<small>تن</small>', f'{I("forecast")}' + ('۰٫۹ تن بیشتر از هفته پیش' if desk else '۰٫۹ تن در ۷ روز'), 'up', [9.7, 9.85, 10.0, 10.1, 10.25, 10.45, 10.6]),
        ('غذای امروز تا الان', '', '۶۴<small>کیلوگرم</small>', 'وعده ۱ از ۴، برنامه روز ۲۸۱' if desk else 'برنامه روز ۲۸۱', '', None),
        ('داده امروز', '', '۶<small>از ۷ استخر</small>', 'استخر ۸ هنوز نرسیده', '', None),
        ('هشدار باز', '', '۱', f'{I("aerator")}' + ('استخر ۳، اقدام شد ۶:۱۸' if desk else 'اقدام شد ۶:۱۸'), '', None),
    ]
    out = []
    for label, chip, val, delta, cls, vals in cells:
        v = f'<span class="az-kpi__value">{val}</span>'
        if vals and desk:
            v = f'<div class="az-row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px">{v}{spark(vals)}</div>'
        out.append(f'<div class="hp-sum__cell"><span class="az-kpi__label">{label}{chip}</span>{v}<span class="az-kpi__delta {cls}">{delta}</span></div>')
    return f'<div class="hp-sum">{"".join(out)}</div>'

def advisor_hero(desk):
    def rec_row(kind, icon, t, s):
        return f'<div class="hp-adv__rec"><span class="hp-adv__disc hp-adv__disc--{kind}">{I(icon, fill=True)}</span><span class="az-li__body"><span class="t">{t}</span><span class="s">{s}</span></span>{I("forward", cls="az-li__chev az-icon")}</div>'
    W = 452 if desk else 321
    recs = f'''<div class="hp-adv__recs">
{rec_row("crit", "aerator", "استخر ۳: هواده ۲ را امشب روشن نگه دارید" if desk else "استخر ۳: هواده ۲ امشب روشن", "بازماندگی ۵ روز آینده ۷۳٪؛ با این کار ۷۵٪" if desk else "بازماندگی ۵ روز ۷۳٪؛ با این کار ۷۵٪")}
{rec_row("ok", "feed", "استخر ۱: غذای فردا ۵٪ بیشتر", "رشد ۸٪ بالاتر از برنامه؛ ۴۸ کیلوگرم در ۴ وعده" if desk else "رشد ۸٪ بالاتر از برنامه")}
</div>'''
    fc = f'''<div class="hp-adv__fc"><div class="az-row" style="justify-content:space-between"><b class="hp-adv__h">پیش‌بینی استخر ۳ تا برداشت</b><span class="az-conf"><span class="bars"><i class="on"></i><i class="on"></i><i></i></span>اطمینان متوسط</span></div>
<div class="az-facts"><div><b>۷۳٪</b><span>بازماندگی ۵ روز</span></div><div><b>۲٫۸ تن</b><span>برداشت روز ۹۵</span></div><div><b>۳٫۰ تن</b><span>با راهکار</span></div></div>
{rtl_svg(mini_forecast(W=W, H=170))}
<div class="az-legend"><span><i></i>ثبت‌شده</span><span><i class="fc"></i>پیش‌بینی</span><span><i class="band"></i>بازه محتمل</span><span><i class="alt"></i>با راهکار</span></div></div>'''
    acts = '<div class="az-row" style="gap:8px"><button class="az-btn az-btn--primary az-btn--sm">برنامه فردا</button><button class="az-btn az-btn--plain az-btn--sm">همه پیش‌بینی‌ها</button></div>'
    head = f'<h3 class="hp-adv__title">فردا ۱ استخر اقدام لازم دارد و ۱ استخر فرصت دارد</h3>'
    note = '<span class="hp-adv__note">پیش‌بینی ۵ روزه در ۳۰ روز گذشته به‌طور میانگین ۲ درصد خطا داشته است.</span>'
    if desk:
        return f'<section class="hp-adv hp-adv--desk" aria-label="مشاور هوشمند"><div class="hp-adv__main">{head}{recs}{note}{acts}</div>{fc}</section>'
    return f'<section class="hp-adv" aria-label="مشاور هوشمند">{head}{recs}{fc}{note}{acts}</section>'

def devices(desk):
    return f'''<div class="az-list{" az-list--desk" if desk else ""} hp-plain">
<div class="az-li is-two has-icon"><span class="az-li__lead">{I("device")}</span><span class="az-li__body"><span class="az-li__title">علی رضایی، کارشناس</span><span class="az-li__sub">iPhone 13، آخرین ارسال ۶:۳۲</span></span>{rec("ok", "همه رسید", "ok")}</div>
<div class="az-li is-two has-icon"><span class="az-li__lead">{I("device")}</span><span class="az-li__body"><span class="az-li__title">مریم احمدی، انباردار</span><span class="az-li__sub">Galaxy A54، دیروز ۱۸:۰۵</span></span>{rec("question", "نامعلوم")}</div>
</div>'''

def phone(full=False):
    h = 'auto' if full else '852px'
    return f'''<div class="az-phone hp-phone" style="width:393px;height:{h}">
<div class="hp-scroll" style="{'' if full else 'height:100%;overflow-y:auto;'}">
{STATUS}
<div class="az-largetitle"><div class="az-row" style="justify-content:space-between"><span class="az-farm">مزرعه نمونه{I("down")}</span><button class="az-ibtn az-ibtn--glass" aria-label="اعلان‌ها، ۱ تازه">{I("bell")}<span class="az-count">۱</span></button></div><h1>امروز</h1><p>سه‌شنبه ۶ آبان، ساعت ۸:۱۰ | داده تا ۶:۳۲ رسیده</p></div>
<div class="hp-sections" style="padding:8px 16px 120px">
{BANNER(True)}
<section>{sh("chart", "sum", "خلاصه مزرعه", "۷ استخر در دوره")}{summary(False)}</section>
<section>{sh("advisor", "adv", "مشاور هوشمند", "برنامه فردا و پیش‌بینی")}{advisor_hero(False)}</section>
<section>{sh("pond", "pond", "استخرها", "به ترتیب نیاز به توجه", "همه")}<div class="az-col" style="gap:12px">{ponds_html()}</div></section>
<section>{sh("device", "", "گوشی‌های مزرعه", "", "مدیریت", small=True)}{devices(False)}</section>
</div></div>
<div class="az-dock">{tabbar()}</div>
</div>'''

def desktop():
    return f'''<div class="az-desk hp-desk" style="display:flex;width:1440px;min-height:900px;border-radius:0;box-shadow:none">
{sidebar()}
<main style="flex:1;display:flex;flex-direction:column;min-width:0">
<div class="az-dhead" style="height:88px"><div class="az-col" style="gap:0;flex:1"><h1 style="font-size:28px;line-height:40px">امروز</h1><span style="font-size:14px;line-height:22px;color:var(--text-2)">سه‌شنبه ۶ آبان ۱۴۰۵، ساعت ۸:۱۰</span></div>
<span class="az-rec">{I("device")}داده تا ۶:۳۲ رسیده است</span>
<button class="az-btn az-btn--gray az-btn--desk">{I("download")}گزارش روز</button></div>
<div class="hp-sections hp-sections--desk" style="padding:0 32px 40px">
{BANNER(False)}
<section>{sh("chart", "sum", "خلاصه مزرعه", "۷ استخر در دوره، ۱ استخر بدون دوره")}{summary(True)}</section>
<section>{sh("advisor", "adv", "مشاور هوشمند", "برنامه فردا و پیش‌بینی استخرها", "صفحه مشاور")}{advisor_hero(True)}</section>
<section>{sh("pond", "pond", "استخرها", "۸ استخر، به ترتیب نیاز به توجه", "همه استخرها")}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px">{ponds_html()}</div></section>
<section style="max-width:560px">{sh("device", "", "گوشی‌های مزرعه", "", "مدیریت", small=True)}{devices(True)}</section>
</div></main></div>'''

CSS2 = '''
/* ---- section identity ---- */
.hp-sections { display: flex; flex-direction: column; gap: 32px; }
.hp-sections--desk { gap: 40px; }
.hp-sections > section { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.hp-sh { display: flex; align-items: center; gap: 12px; min-width: 0; }
.hp-sh__icon { width: 32px; height: 32px; border-radius: var(--radius-sm); display: grid; place-items: center; flex: none; }
.hp-sh__icon .az-icon { width: 18px; height: 18px; }
.hp-sh__icon--sum { background: var(--text); color: var(--surface); }
.hp-sh__icon--adv { background: #09B7DC; color: #0B1220; }
.hp-sh__icon--pond { background: var(--text-2); color: var(--surface); }
.hp-sh__text { flex: 1; min-width: 0; }
.hp-sh h2 { margin: 0; font-size: 20px; line-height: 28px; font-weight: 700; }
.hp-sh p { margin: 0; font-size: 13px; line-height: 20px; color: var(--text-2); }
.hp-sh--small h2 { font-size: 15px; line-height: 24px; font-weight: 600; color: var(--text-2); }
.hp-sh--small { padding-inline: 4px; }
/* summary: one panel, cells split by hairlines */
.hp-sum { background: var(--surface); border-radius: var(--radius-xl); box-shadow: var(--shadow-1); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); overflow: hidden; }
.hp-sum__cell { padding: 14px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.hp-sum__cell:nth-child(odd) { border-inline-end: 1px solid var(--border); }
.hp-sum__cell:nth-child(-n+2) { border-block-end: 1px solid var(--border); }
.hp-sum .az-kpi__value { font-size: 26px; line-height: 34px; }
.hp-sections--desk .hp-sum { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.hp-sections--desk .hp-sum__cell { padding: 18px 24px; border-block-end: 0; border-inline-end: 0; }
.hp-sections--desk .hp-sum__cell + .hp-sum__cell { border-inline-start: 1px solid var(--border); }
.hp-sections--desk .hp-sum .az-kpi__value { font-size: 30px; line-height: 40px; }
/* advisor hero: deep aqua (palette aqua 900 / 950), its own local tokens */
.hp-adv { --text: #FFFFFF; --text-2: #CCF5FF; --text-3: #A0ECFF; --surface: #0A3A52; --tile: rgba(255,255,255,0.08); --border: rgba(255,255,255,0.14);
  --accent-text: #5ADAFA; --accent-graphic: #5ADAFA; --chart-grid: rgba(255,255,255,0.12); --chart-band: rgba(9,183,220,0.30); --ok: #89DEA1; --fill-2: rgba(255,255,255,0.22);
  --primary: #09B7DC; --primary-hover: #5ADAFA; --primary-pressed: #08A0C4; --on-primary: #0B1220; --primary-text: #5ADAFA;
  background: #0A3A52; color: var(--text); border-radius: var(--radius-xl); padding: 20px; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.hp-page[data-theme="night"] .hp-adv, [data-theme="night"] .hp-adv { --surface: #0A2435; background: #0A2435; box-shadow: inset 0 0 0 1px #0C5672; }
.hp-adv .az-conf .bars i.on { background: #FFFFFF; }
.hp-adv__title { margin: 0; font-size: 20px; line-height: 30px; font-weight: 700; }
.hp-adv__h { font-size: 15px; line-height: 24px; font-weight: 600; }
.hp-adv__recs { background: var(--tile); border-radius: var(--radius-lg); overflow: hidden; }
.hp-adv__rec { display: flex; align-items: center; gap: 12px; padding: 12px 16px; position: relative; }
.hp-adv__rec + .hp-adv__rec::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 60px 0; height: 1px; background: var(--border); }
.hp-adv__rec .t { font-size: 16px; line-height: 24px; font-weight: 600; }
.hp-adv__rec .s { font-size: 14px; line-height: 22px; color: var(--text-2); }
.hp-adv__rec .az-li__chev { color: var(--text-3); }
.hp-adv__disc { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; flex: none; }
.hp-adv__disc .az-icon { width: 18px; height: 18px; }
.hp-adv__disc--crit { background: #F03E5A; color: #FFFFFF; }
.hp-adv__disc--ok { background: #2BD47A; color: #0B1220; }
.hp-adv__fc { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.hp-adv__note { font-size: 13px; line-height: 20px; color: var(--text-2); }
.hp-adv .az-chart .o2-dot { stroke: var(--surface); }
.hp-adv--desk { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; padding: 24px 28px; }
.hp-adv__main { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.hp-adv--desk .hp-adv__main .az-row:last-child { margin-top: auto; }
.hp-adv--desk .hp-adv__fc { padding-inline-start: 32px; border-inline-start: 1px solid var(--border); }
/* utility: plain list, no card head */
.hp-plain { box-shadow: var(--shadow-1); border-radius: var(--radius-lg); }
'''

B.phone, B.desktop = phone, desktop
B.EXTRA_CSS = B.EXTRA_CSS + CSS2

if __name__ == '__main__':
    P = B.P; HERE = B.HERE
    tokens = open(f'{P}/tokens.css', encoding='utf8').read().replace('url("fonts/', f'url("file://{P}/fonts/')
    bundle = open(f'{P}/components/bundle.css', encoding='utf8').read()
    os.makedirs(f'{HERE}/out', exist_ok=True)
    for name, body in [('phone', phone(False)), ('phone-full', phone(True)), ('desktop', desktop())]:
        for t in ('day', 'night'):
            html = f'<!doctype html><html lang="fa" dir="rtl" data-theme="{t}"><head><meta charset="utf-8"><style>{tokens}\n{bundle}\n{B.EXTRA_CSS}\nhtml,body{{margin:0;background:var(--bg)}} .wrap{{display:inline-block;padding:0}}</style></head><body><div class="az wrap" dir="rtl" lang="fa">{body}</div></body></html>'
            open(f'{HERE}/out/{name}_{t}.html', 'w', encoding='utf8').write(html)
    open(f'{HERE}/owner-home.html', 'w', encoding='utf8').write(B.page())
    print('ok')
