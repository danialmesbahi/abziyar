# Hybrid Apple restyle of bundle.css: replace rules by their exact selector start
import re, sys
P='/work/ds/project/components/bundle.css'
css=open(P,encoding='utf8').read()
lines=css.split('\n')
R={}  # line-prefix -> new line (None deletes)
def r(prefix,new): R[prefix]=new
GLASS='background: var(--glass); -webkit-backdrop-filter: blur(var(--size-glass-blur)) saturate(180%); backdrop-filter: blur(var(--size-glass-blur)) saturate(180%); box-shadow: var(--shadow-glass);'
THICK='background: var(--glass-thick); -webkit-backdrop-filter: blur(var(--size-glass-blur)) saturate(180%); backdrop-filter: blur(var(--size-glass-blur)) saturate(180%);'
r('.az-phone {', '.az-phone { width: 360px; max-width: 100%; background: linear-gradient(180deg, var(--bg-tint) 0, var(--bg) 320px); border-radius: 40px; overflow: hidden; position: relative; box-shadow: 0 0 0 1px var(--border); }')
r('.az-desk {', '.az-desk { width: 100%; background: var(--bg); border-radius: var(--radius-lg); overflow: hidden; position: relative; box-shadow: 0 0 0 1px var(--border); }')
# buttons: capsules
r('.az-btn {', '.az-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); height: var(--size-button-md); padding-inline: var(--space-6); border-radius: var(--radius-pill); font-size: 17px; line-height: 26px; font-weight: 600; white-space: nowrap; transition: background-color var(--duration-fast) var(--ease-standard), transform var(--duration-fast) var(--ease-standard); }')
r('.az-btn--sm {', '.az-btn--sm { height: var(--size-button-sm); padding-inline: var(--space-4); font-size: 15px; line-height: 24px; }')
r('.az-btn--desk {', '.az-btn--desk { height: var(--size-d-button); padding-inline: var(--space-4); font-size: 15px; line-height: 24px; }')
r('.az-btn--desk-sm {', '.az-btn--desk-sm { height: var(--size-d-button-sm); padding-inline: var(--space-3); font-size: 13px; line-height: 20px; }')
r('.az-btn--primary:active', '.az-btn--primary:active, .az-btn--primary.is-pressed { background: var(--primary-pressed); transform: scale(0.97); }\n.az-btn--glass { ' + GLASS + ' color: var(--text); }\n.az-btn--glass.is-pressed { transform: scale(0.97); }')
r('.az-btn--plain {', '.az-btn--plain { color: var(--accent-text); padding-inline: var(--space-3); }')
r('.az-btn.is-focus', '.az-btn.is-focus { outline: 2px solid var(--focus); outline-offset: 2px; }')
# icon buttons
r('.az-ibtn--gray', '.az-ibtn--gray { background: var(--fill-1); }\n.az-ibtn--glass { width: var(--size-glass-button); height: var(--size-glass-button); ' + GLASS + ' }\n.az-ibtn--glass .az-icon { width: 22px; height: 22px; }')
r('.az-ibtn--desk {', '.az-ibtn--desk { width: 32px; height: 32px; }')
# fields
r('.az-numfield {', '.az-numfield { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); box-shadow: var(--shadow-1); }')
r('.az-ask {', '.az-ask { background: var(--warn-bg); border-radius: var(--radius-md); padding: var(--space-3) var(--space-4); display: flex; flex-direction: column; gap: var(--space-2); }')
r('.az-stepper {', '.az-stepper { display: inline-flex; align-items: center; background: var(--fill-1); border-radius: var(--radius-pill); height: var(--size-button-md); padding-inline: var(--space-1); }')
r('.az-search {', '.az-search { display: flex; align-items: center; gap: var(--space-2); height: 44px; padding-inline: var(--space-4); border-radius: var(--radius-pill); background: var(--fill-1); color: var(--text-2); font-size: 17px; }')
r('.az-search--desk', '.az-search--desk { height: var(--size-d-field); padding-inline: var(--space-3); font-size: 15px; }\n.az-search--glass { ' + GLASS + ' }')
# segmented
r('.az-seg {', '.az-seg { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; background: var(--fill-1); border-radius: var(--radius-pill); padding: 3px; height: var(--size-segmented); min-width: 0; }')
r('.az-seg button {', '.az-seg button { border-radius: var(--radius-pill); font-size: 15px; line-height: 24px; font-weight: 500; color: var(--text); padding-inline: var(--space-4); white-space: nowrap; transition: background-color var(--duration-base) var(--ease-standard); }')
r('.az-seg button[aria-pressed="true"]', '.az-seg button[aria-pressed="true"] { background: var(--thumb); font-weight: 600; box-shadow: var(--shadow-thumb); }')
r('.az-seg--desk {', '.az-seg--desk { height: 32px; padding: 2px; }\n.az-seg--glass { ' + GLASS + ' }\n.az-seg--glass button[aria-pressed="true"] { background: var(--glass-tint); color: var(--accent-text); box-shadow: none; }')
r('.az-seg--desk button', '.az-seg--desk button { font-size: 14px; padding-inline: var(--space-3); }')
# switch
r('.az-switch::after', '.az-switch::after { content: ""; position: absolute; inset-block-start: 2px; inset-inline-start: 2px; width: 28px; height: 28px; border-radius: 50%; background: var(--thumb); box-shadow: var(--shadow-thumb); transition: inset-inline-start var(--duration-base) var(--ease-standard); }')
r('.az-switch[aria-checked="true"] {', '.az-switch[aria-checked="true"] { background: var(--switch-on); box-shadow: none; }')
# list
r('.az-list {', '.az-list { background: var(--surface); border-radius: var(--radius-lg); overflow: hidden; }')
r('.az-li__lead {', '.az-li__lead { width: 30px; height: 30px; border-radius: var(--radius-sm); display: grid; place-items: center; flex: none; background: var(--fill-1); color: var(--text); }')
r('.az-chip {', '.az-chip { display: inline-flex; align-items: center; gap: var(--space-1); height: 28px; padding-inline: 8px 12px; border-radius: var(--radius-pill); font-size: 13px; line-height: 20px; font-weight: 600; white-space: nowrap; }')
# sync bar -> rounded strip
r('.az-sync {', '.az-sync { display: flex; align-items: center; gap: var(--space-2); min-height: 44px; padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg); font-size: 15px; line-height: 24px; color: var(--text); background: var(--fill-1); }')
r('.az-sync .az-btn', '.az-sync .az-btn { height: var(--size-button-sm); }')
r('.az-banner {', '.az-banner { display: flex; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--surface); box-shadow: var(--shadow-1); align-items: flex-start; }')
r('.az-toast {', '.az-toast { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4); padding-inline-start: var(--space-4); min-height: 52px; border-radius: var(--radius-pill); ' + THICK + ' color: var(--text); box-shadow: var(--shadow-glass); font-size: 15px; line-height: 24px; max-width: 420px; }')
r('.az-toast .act', '.az-toast .act { color: var(--accent-text); font-weight: 600; height: 36px; padding-inline: var(--space-4); border-radius: var(--radius-pill); background: var(--glass-tint); }')
r('.az-toast .ok', '.az-toast .ok { color: var(--ok); }')
r('.az-bar {', '.az-bar { height: 8px; border-radius: var(--radius-pill); background: var(--fill-2); overflow: hidden; display: flex; }')
r('.az-segs i {', '.az-segs i { flex: 1; height: 8px; border-radius: var(--radius-pill); background: var(--fill-2); }')
r('.az-steps i {', '.az-steps i { width: 24px; height: 6px; border-radius: var(--radius-pill); background: var(--fill-2); }')
r('.az-skel {', '.az-skel { background: var(--fill-1); border-radius: var(--radius-md); position: relative; overflow: hidden; }')
# surfaces
r('.az-card {', '.az-card { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-4); box-shadow: var(--shadow-1); display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }')
r('.az-card__title', '.az-card__title { font-size: 19px; line-height: 28px; font-weight: 700; margin: 0; }\n.az-tile { background: var(--tile); border-radius: var(--radius-md); padding: var(--space-3); display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.az-tile__label { font-size: 13px; line-height: 20px; color: var(--text-2); font-weight: 500; display: flex; align-items: center; gap: var(--space-1); }\n.az-tile__label .az-icon { width: 16px; height: 16px; }\n.az-hero { font-size: 48px; line-height: 56px; font-weight: 700; letter-spacing: -0.5px; font-variant-numeric: tabular-nums; display: flex; align-items: baseline; gap: var(--space-2); }\n.az-hero small { font-size: 15px; line-height: 24px; font-weight: 500; letter-spacing: 0; color: var(--text-2); }\n.az-hero.crit { color: var(--crit); } .az-hero.warn { color: var(--warn); }\n.az-bento { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n.az-bento .wide { grid-column: 1 / -1; }')
r('.az-pond {', '.az-pond { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); box-shadow: var(--shadow-1); min-width: 0; position: relative; }')
r('.az-pond__metrics', '.az-pond__metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }')
r('.az-metric {', '.az-metric { display: flex; flex-direction: column; gap: 0; min-width: 0; background: var(--tile); border-radius: var(--radius-md); padding: var(--space-2) var(--space-3); }')
r('.az-pond__foot', '.az-pond__foot { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); font-size: 13px; line-height: 20px; color: var(--text-2); }')
r('.az-pond.is-crit', '.az-pond.is-crit { box-shadow: inset 0 0 0 2px var(--crit-dot), var(--shadow-1); }')
r('.az-kpi {', '.az-kpi { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; box-shadow: var(--shadow-1); }')
r('.az-round {', '.az-round { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); box-shadow: var(--shadow-1); }')
r('.az-round__icon {', '.az-round__icon { width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--tile); display: grid; place-items: center; flex: none; }')
# navigation
r('.az-topbar {', '.az-topbar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: var(--size-topbar); padding-inline: var(--space-4); }')
r('.az-back {', '.az-back { display: inline-flex; align-items: center; gap: 2px; color: var(--text); font-size: 17px; line-height: 26px; font-weight: 500; height: var(--size-glass-button); padding-inline: var(--space-2) var(--space-4); border-radius: var(--radius-pill); ' + GLASS + ' }')
r('.az-largetitle {', '.az-largetitle { padding: var(--space-1) var(--space-4) var(--space-2); display: flex; flex-direction: column; gap: 2px; }')
r('.az-farm {', '.az-farm { display: inline-flex; align-items: center; gap: var(--space-1); height: var(--size-glass-button); padding-inline: var(--space-4) var(--space-3); border-radius: var(--radius-pill); ' + GLASS + ' font-size: 15px; font-weight: 600; color: var(--text); }')
r('.az-tabbar {', '.az-dock { position: absolute; inset-inline: 0; inset-block-end: var(--space-4); display: flex; justify-content: center; align-items: center; gap: var(--space-2); padding-inline: var(--space-4); z-index: var(--z-bar); }\n.az-tabbar { flex: 1; max-width: 360px; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: var(--size-tabbar); padding: var(--space-1); border-radius: var(--radius-pill); ' + GLASS + ' }\n.az-fab { flex: none; width: var(--size-tabbar); height: var(--size-tabbar); border-radius: 50%; display: grid; place-items: center; ' + GLASS + ' color: var(--accent-text); }\n.az-fab .az-icon { width: 26px; height: 26px; }')
r('.az-tab {', '.az-tab { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; border-radius: var(--radius-pill); color: var(--text-2); font-size: 11px; line-height: 16px; font-weight: 600; }')
r('.az-tab .az-icon', '.az-tab .az-icon { width: 24px; height: 24px; }')
r('.az-tab[aria-current="page"]', '.az-tab[aria-current="page"] { color: var(--accent-text); background: var(--glass-tint); }')
r('.az-tab .az-count', '.az-tab .az-count { inset-block-start: 2px; inset-inline-end: calc(50% - 24px); }')
r('.az-side {', '.az-side { width: var(--size-sidebar); flex: none; margin: var(--space-3); margin-inline-end: 0; border-radius: var(--radius-lg); ' + THICK + ' box-shadow: var(--shadow-glass); padding: var(--space-4) var(--space-3); display: flex; flex-direction: column; gap: 2px; }')
r('.az-side a, .az-side .item', '.az-side a, .az-side .item { display: flex; align-items: center; gap: var(--space-3); height: 40px; padding-inline: var(--space-3); border-radius: var(--radius-pill); color: var(--text); font-size: 15px; text-decoration: none; }')
r('.az-side .item:hover', '.az-side .item:hover { background: var(--fill-1); }')
r('.az-side .item[aria-current="page"] {', '.az-side .item[aria-current="page"] { background: var(--glass-tint); color: var(--accent-text); font-weight: 600; }')
r('.az-rail {', '.az-rail { width: var(--size-rail); margin: var(--space-3); margin-inline-end: 0; border-radius: var(--radius-pill); ' + THICK + ' box-shadow: var(--shadow-glass); display: flex; flex-direction: column; align-items: center; gap: var(--space-3); padding-block: var(--space-5); }')
r('.az-rail .item[aria-current="page"] span.pill', '.az-rail .item[aria-current="page"] span.pill { background: var(--glass-tint); }')
r('.az-dhead {', '.az-dhead { height: var(--size-d-header); display: flex; align-items: center; gap: var(--space-3); padding-inline: var(--space-8); }')
# overlays
r('.az-sheet {', '.az-sheet { ' + THICK + ' border-radius: var(--radius-2xl); margin: 0 var(--space-2) var(--space-2); box-shadow: var(--shadow-3); padding: 0 var(--space-5) var(--space-6); display: flex; flex-direction: column; gap: var(--space-4); }')
r('.az-sheet__grab', '.az-sheet__grab { width: 36px; height: 5px; border-radius: var(--radius-pill); background: var(--fill-2); margin: 8px auto 0; }')
r('.az-sheet__head', '.az-sheet__head { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 48px; }')
r('.az-dialog {', '.az-dialog { width: 300px; max-width: 100%; background: var(--raised); border-radius: var(--radius-xl); box-shadow: var(--shadow-3); padding: var(--space-6) var(--space-5) var(--space-5); display: flex; flex-direction: column; gap: var(--space-2); text-align: center; }')
r('.az-dialog--desk {', '.az-dialog--desk { width: 440px; text-align: start; padding: var(--space-6); }')
r('.az-menu {', '.az-menu { width: 248px; ' + THICK + ' border-radius: var(--radius-lg); box-shadow: var(--shadow-2); padding: 6px; display: flex; flex-direction: column; }')
r('.az-menu .mi {', '.az-menu .mi { display: flex; align-items: center; gap: var(--space-3); min-height: 44px; padding-inline: var(--space-3); border-radius: var(--radius-md); font-size: 15px; line-height: 24px; color: var(--text); text-align: start; }')
r('.az-pop {', '.az-pop { width: 300px; ' + THICK + ' border-radius: var(--radius-lg); box-shadow: var(--shadow-2); padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2); font-size: 15px; line-height: 24px; }')
r('.az-tip {', '.az-tip { display: inline-block; background: var(--text); color: var(--bg); font-size: 13px; line-height: 20px; padding: 6px 12px; border-radius: var(--radius-pill); }')
r('.az-critical {', '.az-critical { background: var(--crit-solid); color: var(--on-crit-solid); display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-6) var(--space-5); }')
r('.az-empty__icon {', '.az-empty__icon { width: 64px; height: 64px; border-radius: 50%; background: var(--fill-1); color: var(--text-2); display: grid; place-items: center; margin-block-end: var(--space-2); }')
r('.az-table-wrap', '.az-table-wrap { background: var(--surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-1); overflow: auto; }')
r('.az-table .cell {', '.az-table .cell { display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; height: 32px; min-width: 72px; padding-inline: var(--space-2); border-radius: var(--radius-sm); box-shadow: inset 0 0 0 1px var(--border); background: var(--surface); }')
r('.az-adv {', '.az-adv { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); box-shadow: var(--shadow-1); min-width: 0; }')
r('.az-adv__rec {', '.az-adv__rec { background: var(--accent-soft); border-radius: var(--radius-md); padding: var(--space-3) var(--space-4); display: grid; grid-template-columns: 1fr auto; gap: 2px var(--space-3); align-items: baseline; }')
r('.az-facts div', '.az-facts div { background: var(--tile); border-radius: var(--radius-md); padding: var(--space-2) var(--space-3); display: flex; flex-direction: column; }')
r('.az-deadline {', '.az-deadline { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding-inline: 8px 12px; border-radius: var(--radius-pill); background: var(--fill-1); color: var(--text); font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }')
r('.az-cal {', '.az-cal { background: var(--raised); border-radius: var(--radius-xl); padding: var(--space-4); width: 328px; max-width: 100%; display: flex; flex-direction: column; gap: var(--space-2); box-shadow: var(--shadow-2); }')
used=set(); out=[]
for ln in lines:
    hit=None
    for k in R:
        if ln.startswith(k): hit=k; break
    if hit:
        if hit in used: print('DUP', hit); 
        used.add(hit); out.append(R[hit])
    else: out.append(ln)
miss=[k for k in R if k not in used]
print('missing', miss)
open(P,'w',encoding='utf8').write('\n'.join(out))
