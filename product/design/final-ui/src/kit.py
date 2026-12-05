"""Shared kit for Abziyar final UI screens (built on DS v2.4 tokens + bundle.css).
Prefix fx- for screen-level helpers that are not DS components yet."""
import os, re
import build_home as B
import build_home2 as B2
import icons
icons.NAMES.update({'call': 'phone', 'backspace': 'backspace', 'keyboard': 'keyboard', 'flag': 'flag', 'history': 'clock-counter-clockwise',
                    'signal': 'cell-signal-full', 'wifi': 'wifi-high', 'arrow-up': 'arrow-up', 'arrow-down': 'arrow-down', 'export': 'export',
                    'route': 'path', 'tray': 'tray', 'scan': 'list-checks', 'pencil': 'pencil-simple-line'})
from icons import icon as I

P = B.P
LOGO = B.LOGO
FA = str.maketrans('0123456789.,', '۰۱۲۳۴۵۶۷۸۹٫٬')
def fa(x):
    return str(x).translate(FA)

# ------------------------------------------------------------------ phone chrome
def status(time, light=False):
    c = '#FFFFFF' if light else 'var(--text)'
    bat = (f'<span class="fx-bat" style="--c:{c}"><i></i></span>')
    return (f'<div class="fx-status" style="color:{c}"><span class="tnum">{fa(time)}</span>'
            f'<span class="fx-status__end">{I("signal", size=17)}{I("wifi", size=17)}{bat}</span></div>')

def phone(inner, time, h=852, light_status=False, bg=None, dock='', overlay='', cls=''):
    style = f'height:{h}px' if h else ''
    if bg:
        style += f';background:{bg}'
    return (f'<div class="fx-phone {cls}" style="{style}"><div class="fx-island"></div>{status(time, light_status)}'
            f'{inner}{dock}{overlay}<div class="fx-home{" is-light" if light_status else ""}"></div></div>')

def topbar(back=None, title='', end=''):
    b = f'<a class="az-back" href="#">{I("back")}{back}</a>' if back else ''
    return (f'<div class="az-topbar fx-topbar"><div class="az-topbar__start">{b}</div>'
            f'<div class="az-topbar__title">{title}</div><div class="az-topbar__end">{end}</div></div>')

def glass_text(t, icon=None):
    ic = I(icon) if icon else ''
    return f'<button class="fx-gbtn">{ic}{t}</button>'

def glass_icon(icon, label):
    return f'<button class="az-ibtn az-ibtn--glass" aria-label="{label}">{I(icon)}</button>'

def tabbar(tabs, cur, counts=None):
    counts = counts or {}
    out = []
    for i, (ic, t) in enumerate(tabs):
        b = f'<span class="az-count">{counts[i]}</span>' if i in counts else ''
        out.append(f'<a class="az-tab" href="#" {"aria-current=\"page\"" if i == cur else ""}>{I(ic, fill=(i == cur))}{b}<span>{t}</span></a>')
    return '<div class="fx-edge"></div><div class="az-dock"><nav class="az-tabbar" aria-label="زبانه‌ها">' + ''.join(out) + '</nav></div>'

EXPERT_TABS = [('home', 'امروز'), ('pond', 'استخرها'), ('package', 'انبار'), ('list', 'بیشتر')]
OWNER_TABS = [('home', 'امروز'), ('advisor', 'مشاور'), ('pond', 'استخرها'), ('list', 'بیشتر')]

def keyboard():
    """iOS decimal pad (system keyboard, drawn for the mock). Digits stay LTR like the real pad."""
    keys = ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '٫', '۰', 'del']
    k = ''.join(f'<span class="fx-key fx-key--fn" aria-label="پاک کردن">{I("backspace", size=26)}</span>' if x == 'del'
                else f'<span class="fx-key{" fx-key--fn" if x == "٫" else ""}">{x}</span>' for x in keys)
    return f'<div class="fx-kbd" dir="ltr" aria-hidden="true"><div class="fx-kbd__keys">{k}</div></div>'

def segs(states):
    return '<div class="az-segs">' + ''.join(f'<i class="{s}"></i>' for s in states) + '</div>'

def sh(icon, kind, title, sub='', action=None, small=False):
    return B2.sh(icon, kind, title, sub, action, small)

# ------------------------------------------------------------------ desktop chrome
def sidebar(items, items2, sec2, user, role, cur_label):
    def it(ic, t, b=None, neutral=False):
        cur = t == cur_label
        cnt = f'<span class="az-count{" az-count--neutral" if neutral else ""}">{b}</span>' if b else ''
        return f'<a class="item" href="#" {"aria-current=\"page\"" if cur else ""}>{I(ic, fill=cur)}<span>{t}</span>{cnt}</a>'
    a = ''.join(it(*x) for x in items)
    b = ''.join(it(*x) for x in items2)
    return f'''<aside class="az-side"><div class="az-side__brand"><img src="{LOGO}" alt="">آبزیار</div>
<span class="az-farm" style="margin-inline:4px;margin-block-end:8px;align-self:flex-start;height:36px">مزرعه نمونه{I("down")}</span>
{a}<div class="az-side__sec">{sec2}</div>{b}
<div style="flex:1"></div>
<div class="az-row" style="gap:10px;padding:8px;flex-wrap:nowrap"><span class="az-avatar az-avatar--sm">{user[0]}</span><span class="az-col" style="gap:0;min-width:0"><b style="font-size:14px;line-height:20px">{user}</b><span class="az-mute" style="font-size:12px;line-height:18px">{role}</span></span></div>
</aside>'''

def desk(side, main, h=900):
    return f'<div class="az-desk fx-desk" style="width:1440px;min-height:{h}px">{side}<main class="fx-main">{main}</main></div>'

# ------------------------------------------------------------------ charts
def o2_chart(vals, labels, W=560, H=200, thr=4.0, ymax=8):
    L, R, T, Bt = 14, W - 34, 14, H - 26
    n = len(vals)
    x = lambda i: R - 12 - i * (R - L - 24) / (n - 1)  # RTL: oldest at right, today at left
    y = lambda v: Bt - v / ymax * (Bt - T)
    g = ''.join(f'<line class="grid" x1="{L}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text class="axis" x="{R + 8}" y="{y(v) + 4:.1f}" text-anchor="start">{fa(v)}</text>' for v in range(0, ymax + 1, 2))
    pts = ' '.join(f'{x(i):.1f},{y(v):.1f}' for i, v in enumerate(vals))
    fill = f'{x(0):.1f},{Bt} {pts} {x(n - 1):.1f},{Bt}'
    thrl = f'<line class="thr-crit" x1="{L}" x2="{R}" y1="{y(thr):.1f}" y2="{y(thr):.1f}"/><text class="thr-text" x="{L + 2}" y="{y(thr) - 7:.1f}" text-anchor="start">آستانه {fa(thr)}</text>'
    dots = ''
    for i, v in enumerate(vals):
        if v < thr:
            dots += f'<circle class="low" cx="{x(i):.1f}" cy="{y(v):.1f}" r="5"/>'
        else:
            dots += f'<circle class="o2-dot" cx="{x(i):.1f}" cy="{y(v):.1f}" r="3.5"/>'
    last = len(vals) - 1
    val = f'<text class="lbl" x="{x(last):.1f}" y="{y(vals[last]) + 22:.1f}" text-anchor="middle" style="fill:var(--crit)">{fa(vals[last])}</text>'
    xl = ''.join(f'<text class="axis" x="{x(i):.1f}" y="{Bt + 18}" text-anchor="middle">{t}</text>' for i, t in enumerate(labels))
    svg = (f'<svg class="az-chart" direction="ltr" viewBox="0 0 {W} {H}" role="img" aria-label="اکسیژن صبح استخر ۳ در ۷ روز؛ امروز ۲٫۸، زیر آستانه ۴٫۰">'
           f'{g}<polygon class="o2-fill" points="{fill}"/><polyline class="o2" points="{pts}"/>{thrl}{dots}{val}{xl}</svg>')
    return B.rtl_svg(svg)

def feed_chart(vals, labels, plan_today, W=560, H=200, ymax=30):
    L, R, T, Bt = 14, W - 34, 14, H - 26
    n = len(vals)
    step = (R - L - 24) / (n - 1)
    x = lambda i: R - 12 - i * step
    y = lambda v: Bt - v / ymax * (Bt - T)
    bw = min(28, step * 0.5)
    g = ''.join(f'<line class="grid" x1="{L}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text class="axis" x="{R + 8}" y="{y(v) + 4:.1f}" text-anchor="start">{fa(v)}</text>' for v in range(0, ymax + 1, 10))
    bars = ''
    for i, v in enumerate(vals):
        if i == n - 1:
            bars += f'<rect class="fx-plan" x="{x(i) - bw / 2:.1f}" y="{y(plan_today):.1f}" width="{bw:.1f}" height="{Bt - y(plan_today):.1f}" rx="5"/>'
            bars += f'<text class="lbl" x="{x(i):.1f}" y="{y(plan_today) - 8:.1f}" text-anchor="middle">برنامه {fa(plan_today)}</text>'
            if v > 0:
                bars += f'<rect class="fx-feed" x="{x(i) - bw / 2:.1f}" y="{y(v):.1f}" width="{bw:.1f}" height="{Bt - y(v):.1f}" rx="5"/>'
        else:
            bars += f'<rect class="fx-feed" x="{x(i) - bw / 2:.1f}" y="{y(v):.1f}" width="{bw:.1f}" height="{Bt - y(v):.1f}" rx="5"/>'
    xl = ''.join(f'<text class="axis" x="{x(i):.1f}" y="{Bt + 18}" text-anchor="middle">{t}</text>' for i, t in enumerate(labels))
    svg = (f'<svg class="az-chart" direction="ltr" viewBox="0 0 {W} {H}" role="img" aria-label="غذای روزانه استخر ۳ در ۷ روز؛ امروز تا الان ۰ از برنامه ۲۲٫۰ کیلوگرم">'
           f'{g}{bars}{xl}</svg>')
    return B.rtl_svg(svg)

DAYS7 = ['۳۰ مهر', '۱ آبان', '۲ آبان', '۳ آبان', '۴ آبان', '۵ آبان', 'امروز']
DAYS7_SHORT = ['۳۰', '۱', '۲', '۳', '۴', '۵', 'امروز']

# ------------------------------------------------------------------ CSS
CSS = '''
.fx-phone { width: 393px; position: relative; overflow: hidden; border-radius: 55px; background: linear-gradient(180deg, var(--bg-tint) 0, var(--bg) 320px);
  box-shadow: 0 0 0 1px var(--border), 0 30px 70px rgba(11,18,32,0.12); display: flex; flex-direction: column; color: var(--text); font-family: var(--font-sans); }
[data-theme="night"] .fx-phone { box-shadow: 0 0 0 1px var(--border), 0 30px 70px rgba(0,0,0,0.5); }
.fx-island { position: absolute; top: 11px; left: 50%; transform: translateX(-50%); width: 124px; height: 36px; border-radius: 20px; background: #000; z-index: 70; }
.fx-status { height: 54px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 4px 34px 0 32px; font-size: 17px; line-height: 22px; font-weight: 600; position: relative; z-index: 65; }
.fx-status__end { display: inline-flex; gap: 6px; align-items: center; direction: ltr; }
.fx-status__end .az-icon { width: 17px; height: 17px; }
.fx-bat { width: 26px; height: 13px; border-radius: 4px; box-shadow: inset 0 0 0 1px var(--c); opacity: .9; display: inline-flex; padding: 2px; position: relative; }
.fx-bat i { flex: 0 0 72%; background: var(--c); border-radius: 2px; }
.fx-home { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); width: 134px; height: 5px; border-radius: 3px; background: var(--text); z-index: 80; }
.fx-home.is-light { background: #FFFFFF; }
.fx-topbar { flex: none; position: relative; z-index: 5; }
.fx-gbtn { display: inline-flex; align-items: center; gap: 6px; height: var(--size-glass-button); padding-inline: 16px; border-radius: var(--radius-pill); font-size: 15px; line-height: 24px; font-weight: 500; color: var(--text);
  background: var(--glass); -webkit-backdrop-filter: blur(var(--size-glass-blur)) saturate(180%); backdrop-filter: blur(var(--size-glass-blur)) saturate(180%); box-shadow: var(--shadow-glass); white-space: nowrap; }
.fx-gbtn .az-icon { width: 18px; height: 18px; }
.fx-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.fx-pad { padding-inline: 16px; }
/* keyboard (system, drawn) */
.fx-kbd { flex: none; background: #CBD3DC; padding: 8px 6px 42px; border-radius: 28px 28px 0 0; }
[data-theme="night"] .fx-kbd { background: #1A2333; }
.fx-kbd__keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px 6px; }
.fx-key { height: 47px; border-radius: 10px; background: #FFFFFF; color: #0B1220; display: grid; place-items: center; font-size: 25px; line-height: 1; font-weight: 400; box-shadow: 0 1px 0 rgba(11,18,32,0.22); }
.fx-key--fn { background: transparent; box-shadow: none; }
[data-theme="night"] .fx-key { background: #3A4452; color: #E8EDF4; box-shadow: 0 1px 0 rgba(0,0,0,0.4); }
[data-theme="night"] .fx-key--fn { background: transparent; box-shadow: none; }
.fx-key .az-icon { width: 26px; height: 26px; }
/* round entry */
.fx-round-prog { display: flex; flex-direction: column; gap: 8px; padding: 4px 16px 0; }
.fx-round-prog__top { display: flex; justify-content: space-between; font-size: 13px; line-height: 20px; color: var(--text-2); font-variant-numeric: tabular-nums; }
.fx-round-prog__top b { color: var(--text); font-weight: 600; }
.fx-pondhead { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px 6px; }
.fx-pondname { display: inline-flex; align-items: center; gap: 4px; font-size: 28px; line-height: 36px; font-weight: 700; color: var(--text); }
.fx-pondname .az-icon { width: 20px; height: 20px; color: var(--text-2); margin-block-start: 4px; }
.fx-pondsub { font-size: 13px; line-height: 20px; color: var(--text-2); }
.fx-timechip { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding-inline: 10px 14px; border-radius: var(--radius-pill); background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); font-size: 14px; line-height: 22px; font-weight: 500; font-variant-numeric: tabular-nums; white-space: nowrap; }
.fx-timechip .az-icon { width: 18px; height: 18px; color: var(--text-2); }
.fx-field { display: flex; flex-direction: column; gap: 6px; }
.fx-field__head { display: flex; justify-content: space-between; align-items: baseline; }
.fx-field__name { font-size: 17px; line-height: 26px; font-weight: 600; }
.fx-field__unit { font-size: 13px; line-height: 20px; color: var(--text-3); }
.fx-field .az-numbox { height: 64px; }
.fx-field .az-numbox .v { padding-block-start: 8px; }
.fx-ctx { display: flex; flex-wrap: wrap; gap: 2px 14px; font-size: 13px; line-height: 20px; color: var(--text-2); font-variant-numeric: tabular-nums; }
.fx-ctx b { color: var(--text); font-weight: 600; }
.fx-ctx .sep { width: 1px; background: var(--border); align-self: stretch; }
.fx-sticky { flex: none; padding: 10px 16px 12px; }
.fx-sticky.is-bottom { padding-bottom: 34px; }
.fx-fields { display: flex; flex-direction: column; gap: 18px; padding: 8px 16px 0; flex: 1; min-height: 0; }
/* review list */
.fx-rv { background: var(--surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-1); overflow: hidden; }
.fx-rv__head, .fx-rv__row { display: grid; grid-template-columns: minmax(0, 1fr) 54px 54px; align-items: center; column-gap: 8px; padding-inline: 16px; }
.fx-rv__head { height: 36px; font-size: 12px; line-height: 18px; font-weight: 600; color: var(--text-3); border-block-end: 1px solid var(--border); }
.fx-rv__head span:not(:first-child), .fx-rv__row .n { text-align: end; }
.fx-rv__row { min-height: 58px; padding-block: 8px; position: relative; }
.fx-rv__row + .fx-rv__row::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 16px 0; height: 1px; background: var(--border); }
.fx-rv__row .t { font-size: 16px; line-height: 24px; font-weight: 600; }
.fx-rv__row .s { font-size: 13px; line-height: 20px; color: var(--text-2); display: flex; align-items: center; gap: 4px; }
.fx-rv__row .s .az-icon { width: 14px; height: 14px; flex: none; }
.fx-rv__row .n { font-size: 17px; line-height: 26px; font-weight: 600; font-variant-numeric: tabular-nums; }
.fx-rv__row .n.crit { color: var(--crit); } .fx-rv__row .n.warn { color: var(--warn); } .fx-rv__row .n.na { color: var(--text-3); font-weight: 400; }
.fx-rv__row.is-left { box-shadow: inset -3px 0 0 var(--warn-dot); }
.hp-sum .az-kpi__value { white-space: nowrap; }
.az-segs i.crit { background: var(--crit-dot); }
.fx-desk .az-side { height: auto; min-height: 0; align-self: stretch; position: static; }
.fx-edge { position: absolute; inset-inline: 0; bottom: 0; height: 120px; background: linear-gradient(180deg, transparent, var(--bg) 70%); pointer-events: none; z-index: 9; }
.fx-rv__row.is-left .t { color: var(--text); }
.fx-note { display: flex; gap: 12px; align-items: flex-start; background: var(--surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-1); padding: 14px 16px; }
.fx-note > .az-icon { width: 32px; height: 32px; padding: 7px; border-radius: 50%; flex: none; background: var(--info-solid); color: var(--on-info-solid); }
.fx-note b { display: block; font-size: 15px; line-height: 24px; font-weight: 600; }
.fx-note span { display: block; font-size: 14px; line-height: 22px; color: var(--text-2); }
/* critical alert extras */
.fx-crit-owner { display: flex; gap: 8px; align-items: center; font-size: 14px; line-height: 22px; opacity: .92; }
.fx-crit-owner .az-icon { width: 18px; height: 18px; flex: none; }
.az-critical .az-btn--lg.fx-white { background: #FFFFFF; color: var(--crit-solid); }
.az-critical .az-btn--lg.fx-ghost { background: transparent; color: #FFFFFF; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.7); }
/* expert today */
.fx-next { background: var(--surface); border-radius: var(--radius-xl); box-shadow: var(--shadow-1); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.fx-next__k { font-size: 13px; line-height: 20px; font-weight: 600; color: var(--accent-text); }
.fx-next h3 { margin: 0; font-size: 22px; line-height: 32px; font-weight: 700; }
.fx-next p { margin: 0; font-size: 15px; line-height: 24px; color: var(--text-2); }
.fx-adv-hint { display: flex; gap: 8px; align-items: flex-start; font-size: 14px; line-height: 22px; color: var(--text); background: var(--tile); border-radius: var(--radius-md); padding: 10px 12px; }
.fx-adv-hint .az-icon { width: 18px; height: 18px; color: var(--accent-text); flex: none; margin-block-start: 2px; }
.fx-locked { display: inline-flex; gap: 4px; align-items: center; font-size: 13px; line-height: 20px; color: var(--text-2); font-weight: 500; white-space: nowrap; }
.fx-locked .az-icon { width: 15px; height: 15px; }
/* desktop */
.fx-desk { display: flex; border-radius: 0; box-shadow: none; }
.fx-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.fx-dhead { display: flex; align-items: center; gap: 12px; padding: 22px 32px 18px; }
.fx-dhead h1 { margin: 0; font-size: 28px; line-height: 40px; font-weight: 700; }
.fx-dhead .sub { font-size: 14px; line-height: 22px; color: var(--text-2); }
.fx-crumb { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; line-height: 20px; color: var(--accent-text); font-weight: 500; }
.fx-crumb .az-icon { width: 14px; height: 14px; }
.fx-grid-in { width: 100%; height: 36px; border-radius: var(--radius-sm); background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); display: flex; align-items: center; justify-content: flex-end; padding-inline: 10px; font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; gap: 6px; }
.fx-grid-in.is-focus { box-shadow: inset 0 0 0 2px var(--focus); }
.fx-grid-in.is-crit { box-shadow: inset 0 0 0 1.5px var(--crit); color: var(--crit); }
.fx-grid-in.is-ro { background: transparent; box-shadow: none; color: var(--text-3); font-weight: 400; }
.fx-grid-in.is-empty { color: var(--text-3); font-weight: 400; }
.fx-grid-in .caret { width: 2px; height: 20px; background: var(--focus); animation: az-blink 1.1s steps(1) infinite; }
.fx-grid-in .az-icon { width: 16px; height: 16px; }
.fx-tbl td.in { width: 128px; padding-inline: 6px; }
.fx-tbl td.in-time { width: 92px; padding-inline: 6px; }
.fx-tbl tr.is-active td { background: var(--accent-soft); }
.fx-tbl tr.is-left td:first-child { box-shadow: inset -3px 0 0 var(--warn-dot); }
.fx-tbl td .prev { color: var(--text-2); font-size: 13px; }
.fx-panel { background: var(--surface); border-radius: var(--radius-xl); box-shadow: var(--shadow-1); padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.fx-panel h3 { margin: 0; font-size: 17px; line-height: 26px; font-weight: 600; }
.fx-kv { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; line-height: 22px; padding-block: 8px; border-block-end: 1px solid var(--border); font-variant-numeric: tabular-nums; }
.fx-kv:last-child { border-block-end: 0; }
.fx-kv span { color: var(--text-2); }
.fx-kv b { font-weight: 600; }
kbd.fx-k { display: inline-grid; place-items: center; min-width: 26px; height: 24px; padding-inline: 6px; border-radius: 6px; background: var(--fill-1); box-shadow: inset 0 -1px 0 var(--fill-2); font-family: var(--font-sans); font-size: 12px; font-weight: 600; color: var(--text); direction: ltr; }
.fx-keys { display: flex; flex-direction: column; gap: 8px; font-size: 13px; line-height: 20px; color: var(--text-2); }
.fx-keys div { display: flex; align-items: center; gap: 8px; }
.fx-foot { position: sticky; bottom: 0; margin-top: auto; display: flex; align-items: center; gap: 16px; padding: 14px 32px; background: var(--material-bar); -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%); box-shadow: 0 -1px 0 var(--border); }
.fx-foot .grow { flex: 1; font-size: 14px; line-height: 22px; color: var(--text-2); }
.fx-foot .grow b { color: var(--text); }
/* pond page */
.fx-crit-card { background: var(--surface); border-radius: var(--radius-xl); box-shadow: inset 0 0 0 2px var(--crit-solid), var(--shadow-1); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.fx-crit-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.fx-crit-card .lbl { font-size: 13px; line-height: 20px; font-weight: 600; color: var(--text-2); display: flex; align-items: center; gap: 4px; }
.fx-crit-card .lbl .az-icon { width: 16px; height: 16px; }
.fx-crit-card .msg { font-size: 15px; line-height: 24px; }
.fx-crit-card .msg b { color: var(--crit); font-weight: 700; }
.fx-tiles3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.fx-tiles3 .az-metric { padding: 8px 10px; }
.fx-tiles3 .az-metric__value { font-size: 16px; }
.fx-chartcard { background: var(--surface); border-radius: var(--radius-xl); box-shadow: var(--shadow-1); padding: 16px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.fx-chartcard h3 { margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; }
.fx-chartcard .meta { font-size: 13px; line-height: 20px; color: var(--text-2); }
.az-chart .fx-feed { fill: var(--metric-feed); }
.az-chart .fx-plan { fill: none; stroke: var(--metric-feed); stroke-width: 1.5; stroke-dasharray: 4 3; }
.az-chart .low { fill: var(--crit-dot); stroke: var(--surface); stroke-width: 2; }
.az-chart .thr-text { fill: var(--crit); font-size: 11px; font-weight: 600; font-family: var(--font-sans); }
.fx-lead-ok { color: var(--ok) !important; }
.fx-li-n { font-size: 15px; line-height: 24px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.fx-tag { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding-inline: 8px; border-radius: var(--radius-pill); font-size: 12px; line-height: 18px; font-weight: 600; background: var(--surface); box-shadow: inset 0 0 0 1px var(--border-control); color: var(--text-2); white-space: nowrap; }
.fx-pend { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding-inline: 8px; border-radius: var(--radius-pill); font-size: 11px; line-height: 16px; font-weight: 600; color: var(--text-2); box-shadow: inset 0 0 0 1px var(--border-control); background: var(--surface); white-space: nowrap; }
.fx-pend::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--warn-dot); }
'''

def tokens_css(inline_font=False):
    t = open(f'{P}/tokens.css', encoding='utf8').read()
    if inline_font:
        t = t.replace('url("fonts/', f'url("file://{P}/fonts/')
    else:
        t = re.sub(r'@font-face[^}]*}', '', t)
    return t

def bundle_css():
    return open(f'{P}/components/bundle.css', encoding='utf8').read()

def all_css(inline_font=False):
    return tokens_css(inline_font) + '\n' + bundle_css() + '\n' + B.EXTRA_CSS + '\n' + CSS
