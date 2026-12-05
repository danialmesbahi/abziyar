# ===================================================================== HI-FI SKIN
# Appended to the wireframe engine (wf.py). Same API, same boards and notes;
# the markup of the chrome changes to the Abziyar design system v2 (iOS 26 Liquid Glass),
# and every wireframe class gets real styling from hf_css.py.
import re as _re, os as _os
_PH = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'dl', 'ph', 'package', 'assets')
_CACHE = {}
def _ph(name, fill=False):
    k = (name, fill)
    if k not in _CACHE:
        p = f'{_PH}/fill/{name}-fill.svg' if fill else f'{_PH}/regular/{name}.svg'
        inner = _re.search(r'<svg[^>]*>(.*)</svg>', open(p).read(), _re.S).group(1)
        _CACHE[k] = f'<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">{inner}</svg>'
    return _CACHE[k]

_MAP = {'back': 'caret-right', 'chev': 'caret-left', 'down': 'caret-down', 'clock': 'clock', 'check': 'check',
        'warn': 'warning', 'info': 'info', 'cloud': 'cloud-arrow-up', 'phone': 'device-mobile', 'camera': 'camera',
        'plus': 'plus', 'search': 'magnifying-glass', 'more': 'dots-three', 'close': 'x', 'lock': 'lock-simple',
        'note': 'note-pencil', 't_today': 'house', 't_ponds': 'waves', 't_stock': 'package', 't_more': 'list-bullets',
        'cloud_ok': 'cloud-check', 'cloud_off': 'cloud-slash', 'err': 'warning-circle', 'signal': 'cell-signal-full',
        'wifi': 'wifi-high', 'del': 'backspace', 'globe': 'globe', 'mic': 'microphone', 'shift': 'arrow-fat-up',
        'crit': 'warning-octagon', 'ok': 'check-circle', 'bell': 'bell-ringing', 'wallet': 'hand-coins', 'people': 'users'}
IC = {k: _ph(v) for k, v in _MAP.items()}

_TAB_ICON = {'امروز': 'house', 'استخرها': 'waves', 'انبار': 'package', 'بیشتر': 'list-bullets', 'مزرعه‌ها': 'plant',
             'درخواست‌ها': 'tray', 'پروفایل': 'user-circle', 'مشتری‌ها': 'buildings', 'مشاوران': 'users', 'مشاور': 'compass'}
_SIDE_ICON = {'امروز': 'house', 'استخرها': 'waves', 'انبار': 'package', 'ثبت‌های امروز': 'list-checks',
              'وضعیت ارسال': 'cloud-arrow-up', 'تنظیم مزرعه': 'gear', 'راهنما': 'question',
              'قرض‌ها و انتقال‌ها': 'arrows-left-right', 'مزرعه‌ها و درخواست‌ها': 'tray', 'پروفایل و ظرفیت': 'user-circle',
              'دریافتی‌ها': 'hand-coins', 'یادداشت‌های من': 'note-pencil', 'مشتری‌ها': 'buildings',
              'کاربران و نقش‌ها': 'user-list', 'استخر فعال و صورتحساب': 'receipt', 'مشاوران': 'users',
              'سلامت گوشی‌ها': 'device-mobile', 'سابقه دسترسی': 'clock-counter-clockwise', 'مشاور هوشمند': 'compass',
              'هشدارها': 'bell', 'کارکنان و گوشی‌ها': 'users', 'مشاورها': 'address-book', 'در انتظار بررسی': 'tray',
              'مزرعه و استخرها': 'map-trifold', 'اشتراک آبزیار': 'credit-card', 'پرداخت به مشاوران': 'hand-coins'}
def _side_me(side):
    # account and notifications entry at the foot of every desktop sidebar (GPT review: no visible entry point)
    who = {'مشاور هوشمند': 'حسین کریمی', 'استخرها': 'علی رضایی', 'قرض‌ها و انتقال‌ها': 'مریم احمدی',
           'پروفایل و ظرفیت': 'سارا نوری', 'کاربران و نقش‌ها': 'تیم آبزیار'}.get(side[1] if len(side) > 1 else '', '')
    if not who:
        return ''
    return (f'<div class="az-side__me"><span class="me">{_ph("user-circle")}<span>{who}</span></span>'
            f'<span class="bell" aria-label="اعلان‌ها، 1 خوانده‌نشده">{_ph("bell")}<b>1</b></span></div>')
_LOGO = open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'ds', 'logo.txt')).read().strip()

def _gbtn(label, strong=False, dim=False, n=None):
    c = 'hf-gbtn' + (' is-strong' if strong else '') + (' is-dim' if dim else '')
    return f'<span class="{c}"{nattr(n)}>{label}</span>'

# iOS system status bar (drawn like iOS 26 on an English-language iPhone, the usual setup in Iran):
# time on the left in the system font with Latin digits, glyphs on the right. The time sits in a data
# attribute so the page's Persian-digit pass does not touch it.
_SB_CELL = ('<svg class="sb-cell" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="7.6" width="3.2" height="4.4" rx="1"/>'
            '<rect x="4.9" y="5.2" width="3.2" height="6.8" rx="1"/><rect x="9.8" y="2.7" width="3.2" height="9.3" rx="1"/>'
            '<rect x="14.7" y="0" width="3.2" height="12" rx="1"/></svg>')
_SB_WIFI = ('<svg class="sb-wifi" viewBox="0 0 16 12" aria-hidden="true">'
            '<path d="M8 2.3c2.3 0 4.4.9 6 2.4.2.2.5.2.7 0l1.1-1.1c.2-.2.2-.5 0-.7C13.8 1 11 0 8 0S2.2 1 .2 2.9c-.2.2-.2.5 0 .7l1.1 1.1c.2.2.5.2.7 0C3.6 3.2 5.7 2.3 8 2.3z"/>'
            '<path d="M8 6c1.3 0 2.4.5 3.3 1.3.2.2.5.2.7 0l1.1-1.1c.2-.2.2-.5 0-.7C11.8 4.3 10 3.6 8 3.6S4.2 4.3 2.9 5.5c-.2.2-.2.5 0 .7L4 7.3c.2.2.5.2.7 0C5.6 6.5 6.7 6 8 6z"/>'
            '<path d="M10.5 9c.2-.2.2-.5 0-.7C9.8 7.7 8.9 7.4 8 7.4s-1.8.3-2.5.9c-.2.2-.2.5 0 .7l2.1 2.1c.2.2.5.2.7 0L10.5 9z"/></svg>')
_SB_BAT = ('<svg class="sb-bat" viewBox="0 0 28 13" aria-hidden="true"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".35"/>'
           '<rect x="2" y="2" width="17.5" height="9" rx="2.5"/><path d="M26 4.4v4.2c.8-.3 1.5-1.2 1.5-2.1s-.7-1.8-1.5-2.1z" opacity=".4"/></svg>')

# iOS 26 back glyph (chevron.backward, medium), mirrored for RTL so it points right
_SB_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 4.6 16.6 12l-7.4 7.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def status(time='6:10'):
    return (f'<div class="p-status" dir="ltr"><span class="sb-ear sb-l"><span class="tm" data-t="{time}"></span></span>'
            f'<span class="sb-ear sb-r"><span class="end">{_SB_CELL}{_SB_WIFI}{_SB_BAT}</span></span></div>')

def nav(title='', back=None, action=None, n=None, action_kind='text', left_close=False):
    s = ''
    if back:
        s = _gbtn(back) if left_close else f'<span class="hf-back" aria-label="{back}" title="{back}">{_SB_CHEV}</span>'
    a = _gbtn(action, strong=action_kind == 'strong', dim=action_kind == 'dim') if action else ''
    return (f'<div class="p-nav"{nattr(n)}><span class="st">{s}</span><span class="title">{title}</span>'
            f'<span class="en">{a}</span></div>')

def sync(text, action=None, kind='', n=None):
    icon = {'ok': 'cloud_ok', 'off': 'cloud_off', 'err': 'err', '': 'cloud'}[kind]
    a = f'<span class="link">{action}</span>' if action else ''
    return f'<div class="p-sync {kind or "send"}"{nattr(n)}>{ic(icon)}<span class="t">{text}</span>{a}</div>'

def banner(title, text=None, kind='info', action=None, n=None, actions=None):
    icon = {'info': 'info', 'warn': 'warn', 'crit': 'crit', 'ok': 'ok'}[kind]
    t = f'<div class="t">{text}</div>' if text else ''
    a = ''
    if action:
        a = f'<div class="acts"><span class="btn sm {"pri crit" if kind == "crit" else "sec"}">{action}</span></div>'
    if actions:
        a = '<div class="acts">' + ''.join(f'<span class="btn sm {k}{" crit" if kind == "crit" and k == "pri" else ""}">{l}</span>' for l, k in actions) + '</div>'
    return f'<div class="p-banner {kind}"{nattr(n)}>{ic(icon)}<div class="b"><div class="h">{title}</div>{t}{a}</div></div>'

def crit(text='بحرانی'):
    return f'<span class="pill crit">{IC["crit"]}{text}</span>'

def avatar(lg=False):
    return f'<span class="avatar{" lg" if lg else ""}">{_ph("user", True)}</span>'

def tabbar(active=0, tabs=None, n=None, badges=None):
    tabs = tabs or TABS
    badges = badges or {}
    out = ''
    for i, (l, icn) in enumerate(tabs):
        on = i == active
        b = f'<span class="az-count">{badges[i]}</span>' if i in badges else ''
        out += (f'<span class="az-tab"{" aria-current=\"page\"" if on else ""}>'
                f'{_ph(_TAB_ICON.get(l, "circle"), fill=on)}{b}<span>{l}</span></span>')
    return (f'<div class="hf-tabspace"></div><div class="hf-edge"></div>'
            f'<div class="az-dock"{nattr(n)}><nav class="az-tabbar">{out}</nav></div>')

_KB_FA = ['ض ص ث ق ف غ ع ه خ ح ج', 'ش س ی ب ل ا ت ن م ک گ', 'ظ ط ز ر ذ د پ و چ']
def keyboard(kind='num', n=None):
    if kind in ('num', 'tel'):
        keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '٫' if kind == 'num' else '', '0', 'del']
        k = ''.join(f'<span class="k fn">{IC["del"]}</span>' if x == 'del' else
                    f'<span class="k{" fn" if x in ("٫", "") else ""}">{x}</span>' for x in keys)
        return f'<div class="p-kb num"{nattr(n)} dir="ltr"><div class="keys">{k}</div></div>'
    rows = ''
    for i, r in enumerate(_KB_FA):
        ks = ''.join(f'<span class="k">{c}</span>' for c in r.split())
        if i == 2:
            ks = f'<span class="k fn w">{IC["shift"]}</span>{ks}<span class="k fn w">{IC["del"]}</span>'
        rows += f'<div class="r">{ks}</div>'
    rows += (f'<div class="r"><span class="k fn w2">۱۲۳</span><span class="k fn">{IC["globe"]}</span>'
             f'<span class="k sp">فاصله</span><span class="k fn w2 go">برو</span></div>')
    return f'<div class="p-kb text"{nattr(n)}>{rows}<div class="mic">{IC["mic"]}</div></div>'

def home():
    return '<div class="p-home"></div>'

def sheet(title, *parts, n=None, height=None, close=None, done=None, grab=True):
    st = f' style="height:{height}px"' if height else ''
    c = _gbtn(close) if close else '<span></span>'
    d = _gbtn(done, strong=True) if done else '<span></span>'
    g = '<div class="grab"></div>' if grab else ''
    return (f'<div class="p-sheet"{st}{nattr(n)}>{g}<div class="sh-head"><span class="x">{c}</span><span class="h">{title}</span>'
            f'<span class="d">{d}</span></div><div class="sh-body">{"".join(parts)}</div></div>')

def phone(*parts, time='6:10', tab=None, kb=None, overlay=None, dim=False, home_ind=True, tabs=None, tab_n=None, kb_n=None, tab_badges=None, bg=''):
    body = '<div class="hf-island"></div>' + status(time) + ''.join(parts)
    if tab is not None:
        body += tabbar(tab, tabs, n=tab_n, badges=tab_badges)
    elif kb:
        body += keyboard(kb, n=kb_n)
    elif home_ind:
        body += home()
    ov = ''
    if overlay:
        cen = ' center' if 'p-alert' in overlay else ''
        ov = f'<div class="p-overlay{" dim" if dim else ""}{cen}">{overlay}</div>'
    return f'<div class="phone dev {bg}">{body}{ov}<div class="hf-home"></div></div>'

def tablet(*parts, active=0, time='6:10', kb=None, overlay=None, dim=False, tabs=None, rail_n=None, bg=''):
    tabs = tabs or TABS
    rail = ''.join(f'<span class="{"on" if i == active else ""}">{_ph(_TAB_ICON.get(l, "circle"), fill=i == active)}<small>{l}</small></span>'
                   for i, (l, icn) in enumerate(tabs))
    body = ('<div class="hf-cam"></div>' + status(time) +
            f'<div class="t-wrap"><div class="t-rail"{nattr(rail_n)}>{rail}</div><div class="t-col">{"".join(parts)}</div></div>')
    body += keyboard(kb) if kb else home()
    ov = ''
    if overlay:
        cen = ' center' if 'p-alert' in overlay else ''
        ov = f'<div class="p-overlay{" dim" if dim else ""}{cen}">{overlay}</div>'
    return f'<div class="phone dev tablet {bg}">{body}{ov}<div class="hf-home"></div></div>'

def desktop(*parts, side=None, active=None, top=None, overlay=None, dim=False, url='app.abziyar.ir', bg=''):
    main = ''.join(parts)
    s = ''
    if side is not None:
        items = ''
        for it in side:
            if it.startswith('--'):
                items += f'<div class="az-side__sec">{it[2:]}</div>'
            else:
                on = it == active
                items += (f'<span class="item"{" aria-current=\"page\"" if on else ""}>'
                          f'{_ph(_SIDE_ICON.get(it, "circle"), fill=on)}<span>{it}</span></span>')
        me = _side_me(side)
        s = (f'<aside class="az-side d-side"><div class="az-side__brand"><img src="{_LOGO}" alt="">آبزیار</div>'
             f'{s_farm(side)}{items}{me}</aside>')
    t = top or ''
    ov = f'<div class="d-overlay{" dim" if dim else ""}">{overlay}</div>' if overlay else ''
    lock = _ph('lock-simple')
    return (f'<div class="dwrap"><div class="desk dev {bg}"><div class="d-chrome"><span class="dots"><i></i><i></i><i></i></span>'
            f'<span class="url">{lock}{url}</span></div>'
            f'<div class="d-body">{s}<main class="d-main">{t}{main}</main></div>{ov}</div></div>')

def s_farm(side):
    return f'<span class="az-farm farm">{_farm_label["v"]}{IC["down"]}</span>'

def dtop(title, sub=None, actions=None, n=None, right=None):
    s = f'<div class="s">{sub}</div>' if sub else ''
    a = ''
    if actions:
        a = '<div class="acts">' + ''.join(f'<span class="btn {k}">{l}</span>' for l, k in actions) + '</div>'
    r = right or ''
    return f'<div class="d-top"{nattr(n)}><div><h1>{title}</h1>{s}</div>{r}{a}</div>'

_DESTRUCTIVE = ('خروج و پاک کردن', 'لغو دسترسی', 'پایان همکاری', 'خروج از حساب', 'حذف')
def _is_destr(label):
    return any(str(label).startswith(d) for d in _DESTRUCTIVE)

def alert(title, msg, buttons, n=None, vertical=False):
    b = ''.join(f'<span class="{k}{" d" if _is_destr(l) else ""}">{l}</span>' for l, k in buttons)
    return (f'<div class="p-alert{" vert" if vertical or len(buttons) > 2 else ""}"{nattr(n)}><div class="ab"><div class="h">{title}</div>'
            f'<div class="m">{msg}</div></div><div class="abtns">{b}</div></div>')

def btn(label, kind='pri', n=None, full=False, size='', icon=None):
    i = ic(icon) if icon else ''
    k = kind + (' danger' if _is_destr(label) and kind in ('plain', 'sec', 'out') else '')
    return f'<span class="btn {k} {size}{" full" if full else ""}"{nattr(n)}>{i}{label}</span>'

def s_farm(side):
    if 'مشتری‌ها' in side:
        return f'<span class="az-farm farm">پنل مدیریت آبزیار</span>'
    if any(x.startswith('مزرعه‌ها و درخواست‌ها') for x in side):
        return ''
    return f'<span class="az-farm farm">{_farm_label["v"]}{IC["down"]}</span>'


# ---- charts with axes (GPT review): time runs right to left, today on the left (open decision);
# every chart has value ticks and date ticks, oxygen charts mark the threshold value and real points.
_XDEF = {'dip': ['30 مهر', '2 آبان', '4 آبان', 'امروز'], 'dip2': ['30 مهر', '2 آبان', '4 آبان', 'امروز'], 'bars': ['30 مهر', '2 آبان', '4 آبان', 'امروز'],
         'line': ['روز 1', 'روز 15', 'روز 30', 'روز 45'], 'down': ['روز 1', 'روز 33', 'روز 66', 'روز 98'],
         'forecast': ['روز 35', 'امروز، روز 45', 'روز 55'], 'risk': ['4 شب پیش', 'امشب', '4 شب بعد'], 'scenario': ['روز 35', 'امروز', 'روز 55']}
_YDEF = {'dip': ['6', '4', '2'], 'dip2': ['6', '4', '2'], 'bars': ['30', '20', '10'], 'line': ['12', '8', '4'], 'down': ['100', '85', '70'],
         'forecast': ['16', '12', '8'], 'risk': ['6', '4', '2'], 'scenario': ['2,400', '2,000', '1,600']}
def _pts(ps):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="2.6" />' for x, y in ps)
def chart(label, h=120, n=None, kind='line', note=None, x=None, y=None):
    dip = [(0, 30), (53, 32), (107, 28), (160, 34), (213, 30), (267, 35), (320, 80)]
    line = [(0, 84), (80, 70), (160, 52), (240, 36), (320, 22)]
    pl = lambda ps, c='': f'<polyline{" class=%s" % chr(34) + c + chr(34) if c else ""} points="{" ".join(f"{a},{b}" for a, b in ps)}" />'
    paths = {
      'line': pl(line) + _pts(line),
      'down': '<polyline points="0,0 80,10 160,20 240,32 320,38" />' + _pts([(0, 0), (80, 10), (160, 20), (240, 32), (320, 38)]),
      'bars': ''.join(f'<rect x="{i*46+6}" y="{100-v}" width="30" height="{v}" />' for i, v in enumerate([62, 64, 66, 64, 68, 70, 36])),
      'dip': pl(dip) + _pts(dip) + '<line x1="0" y1="50" x2="320" y2="50" class="th"/>',
      'dip2': pl(dip) + _pts(dip) + pl([(0, 20), (53, 22), (107, 18), (160, 24), (213, 20), (267, 22)], 'ev') + '<line x1="0" y1="50" x2="320" y2="50" class="th"/>',
      'forecast': '<polygon class="band" points="160,50 200,40 240,32 280,24 320,16 320,40 280,44 240,48 200,52" /><polyline points="0,82 40,76 80,71 120,63 160,50" /><polyline class="fc" points="160,50 200,46 240,40 280,34 320,28" /><line class="now" x1="160" y1="0" x2="160" y2="100" />',
      'risk': '<polygon class="band" points="160,44 200,50 240,56 280,54 320,44 320,66 280,76 240,82 200,66" /><polyline points="0,38 40,40 80,36 120,42 160,44" /><polyline class="fc" points="160,44 200,58 240,70 280,66 320,54" /><line x1="0" y1="50" x2="320" y2="50" class="th"/><line class="now" x1="160" y1="0" x2="160" y2="100" />',
      'scenario': '<polyline points="0,82 40,76 80,71 120,63 160,56" /><polyline class="fc" points="160,56 200,50 240,46 280,42 320,40" /><polyline class="sc" points="160,56 200,46 240,38 280,30 320,24" /><line class="now" x1="160" y1="0" x2="160" y2="100" />',
    }[kind]
    xs = x or _XDEF[kind]; ys = y or _YDEF[kind]
    yax = '<div class="yax">' + ''.join(f'<span>{v}</span>' for v in ys) + '</div>'
    xax = '<div class="xax">' + ''.join(f'<span>{v}</span>' for v in xs) + '</div>'
    nt = f'<div class="cnote">{note}</div>' if note else ''
    return (f'<div class="p-chart"{nattr(n)}><div class="cl">{label}</div><div class="cbody">{yax}'
            f'<svg viewBox="0 0 320 100" preserveAspectRatio="none" style="height:{h}px" class="{kind}">{paths}</svg></div>{xax}{nt}</div>')

# main pond-side number (expert daily record): the only "big" field. Dani 2026-11-09: 56px, numerals 24.
def nfield(*a, **k):
    k['big'] = True
    return field(*a, **k)

# ---- quick actions (Dani 2026-11-12: outline capsules in a grid read as empty data cards, not as buttons).
# iOS pattern: a tappable tile with a solid accent icon disc and a short label, like Wallet/Control Center actions.
def _phb(name):
    k = (name, 'bold')
    if k not in _CACHE:
        inner = _re.search(r'<svg[^>]*>(.*)</svg>', open(f'{_PH}/bold/{name}-bold.svg').read(), _re.S).group(1)
        _CACHE[k] = f'<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">{inner}</svg>'
    return _CACHE[k]
def qact(label, icon, n=None):
    return (f'<span class="qact" role="button"{nattr(n)}><span class="qd">{_phb(icon)}</span>'
            f'<span class="ql">{label}</span></span>')

QMODE = {'v': _os.environ.get('QMODE', 'contacts')}
def _qc(l, i):
    return f'<span class="qc" role="button">{_phb(i)}<span>{l}</span></span>'
def _qrow(it):
    l, i, sub = (tuple(it) + (None,))[:3]
    return row(l, sub=sub, lead=f'<span class="qsq">{_phb(i)}</span>', chev=True)
def qactions(items, n=None, split=3):
    """items = [(label, phosphor icon, last-record sub)]; one design for every grid of actions (Dani 11-12)."""
    m = QMODE['v']
    if m == 'list':
        return group(*[_qrow(it) for it in items], n=n, cls='qlist')
    if m == 'smart':
        return vstack(group(*[_qrow(it) for it in items[:split]], cls='qlist'),
                      group(*[_qrow(it) for it in items[split:]], cls='qlist'), gap=12, n=n)
    if m == 'contacts':
        return grid(*[_qc(it[0], it[1]) for it in items], cols=3, n=n)
    if m == 'hybrid':
        return vstack(grid(*[_qc(it[0], it[1]) for it in items[:split]], cols=3),
                      group(*[_qrow(it) for it in items[split:]], cls='qlist'), gap=12, n=n)
    if m == 'bordered':
        return grid(*[f'<span class="qb" role="button">{_phb(it[1])}<span>{it[0]}</span></span>' for it in items], cols=2, n=n)
    return grid(*[qact(it[0], it[1]) for it in items], cols=3, n=n)


def efact(l, v, u='', tone=''):
    return f'<div class="ef {tone}"><span class="l">{l}</span><span class="v">{v}<small>{u}</small></span></div>'

def iwarn(text, kind='warn'):
    ico = {'warn': 'warning', 'crit': 'warning-octagon', 'info': 'info', 'ok': 'check-circle'}[kind]
    return f'<div class="iwarn {kind}">{_ph(ico, True)}<span>{text}</span></div>'

def nic(icon, tone=''):
    return f'<span class="nic {tone}">{_ph(icon, True)}</span>'

def efacts(*items, cols=2):
    return f'<div class="efacts e{cols}">' + ''.join(efact(*i) for i in items) + '</div>'
