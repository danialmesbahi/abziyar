# Hi-fi styling for every wireframe class, on Abziyar DS v2 tokens.
DEV = r"""
/* aliases so inline wireframe styles (var(--fill) etc.) follow the design tokens */
.pg, .dev { --paper: var(--surface); --ink: var(--text); --ink-2: var(--text-2); --ink-3: var(--text-3);
  --line: var(--control-line); --line-2: var(--border); --fill: var(--fill-1); --canvas: var(--bg); --note: var(--accent-deep); }
.dev { font-family: var(--font-sans); color: var(--text); -webkit-font-smoothing: antialiased; font-variant-numeric: tabular-nums; text-align: start; }
.dev svg { display: block; }
/* ---------------- phone frame ---------------- */
.phone { width: 393px; height: 852px; flex: none; border-radius: 55px; overflow: hidden; display: flex; flex-direction: column; position: relative;
  background: linear-gradient(180deg, var(--bg-tint) 0, var(--bg) 300px); box-shadow: 0 0 0 1px var(--border), 0 0 0 9px #0B1220, 0 0 0 10px #2a3445, 0 30px 70px rgba(11,18,32,.22); margin: 10px; }
.phone.grey { background: var(--bg); }
.hf-island { position: absolute; top: 11px; left: 50%; transform: translateX(-50%); width: 124px; height: 36px; border-radius: 20px; background: #000; z-index: 70; }
.hf-home { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); width: 134px; height: 5px; border-radius: 3px; background: var(--text); z-index: 80; pointer-events: none; }
.p-status { height: 54px; flex: none; display: flex; align-items: center; justify-content: space-between; direction: ltr; position: relative; z-index: 65; padding-top: 3px;
  font-family: -apple-system, "SF Pro Text", "SF Pro", Inter, "Helvetica Neue", Arial, sans-serif; }
.p-status .sb-ear { width: calc(50% - 63px); display: flex; justify-content: center; align-items: center; }
.p-status .sb-l { padding-inline-start: 6px; } .p-status .sb-r { padding-inline-end: 6px; }
.p-status .tm::before { content: attr(data-t); font-size: 17px; line-height: 22px; font-weight: 600; letter-spacing: -.4px; font-variant-numeric: tabular-nums; }
.p-status .end { display: inline-flex; gap: 6px; align-items: center; }
.p-status svg { fill: currentColor; display: block; }
.p-status .sb-cell { width: 18px; height: 12px; } .p-status .sb-wifi { width: 16px; height: 12px; } .p-status .sb-bat { width: 28px; height: 13px; }
.phone.tablet .p-status .sb-ear { width: auto; padding-inline: 24px; }
.ic { display: inline-flex; width: 18px; height: 18px; flex: none; }
.ic svg { width: 100%; height: 100%; }
/* nav bar: Liquid Glass controls, title in the middle */
.p-nav { height: 52px; flex: none; display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; padding: 0 16px; gap: 8px; position: relative; z-index: 5; }
.p-nav .st { justify-self: start; display: flex; } .p-nav .en { justify-self: end; display: flex; }
.p-nav .title { font-size: 17px; line-height: 26px; font-weight: 600; white-space: nowrap; }
.hf-back { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border-radius: 999px; font-size: 17px; font-weight: 500; white-space: nowrap;
  background: var(--glass); -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%); box-shadow: var(--shadow-glass); }
.hf-back svg { width: 24px; height: 24px; }
.hf-gbtn { display: inline-flex; align-items: center; justify-content: center; height: 44px; padding-inline: 14px; border-radius: 999px; font-size: 17px; font-weight: 500; white-space: nowrap; color: var(--text);
  background: var(--glass); -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%); box-shadow: var(--shadow-glass); }
.hf-gbtn.is-strong { background: var(--primary); color: var(--on-primary); font-weight: 600; box-shadow: none; }
.hf-gbtn.is-dim { color: var(--text-disabled); }
.p-large { flex: none; padding: 2px 16px 10px; }
.p-large .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.p-large h1 { font-size: 34px; line-height: 41px; font-weight: 700; margin: 0; letter-spacing: -.2px; }
.p-large .right { font-size: 15px; color: var(--text-2); }
.p-large .sub { font-size: 15px; line-height: 22px; color: var(--text-2); margin-top: 2px; }
.p-content { flex: 1; display: flex; flex-direction: column; padding: 8px 16px 16px; min-height: 0; overflow: hidden; }
.p-content.nopad { padding: 0; }
.grow { flex: 1; min-height: 0; }
.hs { display: flex; min-width: 0; } .hs.between { justify-content: space-between; } .hs.center { justify-content: center; } .hs.wrap { flex-wrap: wrap; }
.vs { display: flex; flex-direction: column; min-width: 0; } .vs.fill { flex: 1; min-width: 0; }
.t-body { font-size: 17px; line-height: 26px; }
.t-sub { font-size: 15px; line-height: 22px; color: var(--text-2); }
.t-foot { font-size: 13px; line-height: 20px; color: var(--text-2); }
.t-cap { font-size: 12px; line-height: 18px; color: var(--text-3); }
.t-head { font-size: 17px; font-weight: 600; line-height: 26px; }
.t-t3 { font-size: 19px; font-weight: 600; line-height: 28px; }
.t-t2 { font-size: 22px; font-weight: 700; line-height: 30px; }
.t-t1 { font-size: 28px; font-weight: 700; line-height: 36px; }
.t-num { font-size: 34px; font-weight: 700; line-height: 42px; letter-spacing: -.3px; }
.t-center { text-align: center; }
/* secondary text on grey fills uses text-2 so it keeps 4.5:1 */
.p-card.soft, .d-panel.soft, .p-photo, .p-search, .p-seg, .wheel, .p-sheet, .d-modal { --text-3: var(--text-2); }
/* sync / banners */
.p-sync { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px; border-radius: 999px; font-size: 13px; line-height: 20px; flex: none; font-weight: 500; background: var(--surface); color: var(--text); box-shadow: var(--shadow-1); }
.p-sync .t { flex: 1; } .p-sync .ic { width: 18px; height: 18px; }
.p-sync .link { font-weight: 600; color: var(--accent-text); }
.p-sync.send .ic { color: var(--text-2); }
.p-sync.ok .ic { color: var(--ok); }
.p-sync.off { box-shadow: inset 0 0 0 1.5px var(--warn-solid), var(--shadow-1); } .p-sync.off .ic { color: var(--warn); }
.p-sync.err { box-shadow: inset 0 0 0 2px var(--crit-solid), var(--shadow-1); } .p-sync.err .ic { color: var(--crit); }
.p-banner { display: flex; gap: 12px; padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow-1); flex: none; align-items: flex-start; }
.p-banner > .ic { width: 36px; height: 36px; padding: 8px; border-radius: 50%; background: var(--info-solid); color: var(--on-info-solid); }
.p-banner .b { flex: 1; min-width: 0; }
.p-banner .h { font-size: 16px; font-weight: 700; line-height: 24px; }
.p-banner .t { font-size: 15px; line-height: 22px; color: var(--text); margin-top: 2px; }
.p-banner .acts { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.p-banner.warn > .ic { background: var(--warn-solid); color: var(--on-warn-solid); }
.p-banner.crit { box-shadow: inset 0 0 0 2px var(--crit-solid), var(--shadow-1); } .p-banner.crit > .ic { background: var(--crit-solid); color: var(--on-crit-solid); } .p-banner.crit .h { color: var(--crit); }
.p-banner.ok > .ic { background: var(--ok-solid); color: var(--on-ok-solid); }
.ndisc { width: 30px; height: 30px; padding: 0; border-radius: 50%; display: inline-grid; place-items: center; flex: none; background: var(--info-solid); color: var(--on-info-solid); }
.ndisc svg { width: 18px !important; height: 18px !important; display: block; margin: 0 !important; } .ndisc.warn { background: var(--warn-solid); color: var(--on-warn-solid); } .ndisc.crit { background: var(--crit-solid); color: var(--on-crit-solid); } .ndisc.check { background: var(--ok-solid); color: var(--on-ok-solid); }
.p-sect { display: flex; justify-content: space-between; align-items: baseline; font-size: 13px; line-height: 20px; font-weight: 600; color: var(--text-3); padding: 0 16px; margin-bottom: -8px; flex: none; }
.p-sect .r { font-weight: 500; color: var(--accent-text); }
/* inset grouped lists */
.p-group { background: var(--surface); border-radius: 22px; overflow: hidden; flex: none; box-shadow: var(--shadow-1); }
.p-group.flat { border-radius: 0; box-shadow: none; background: transparent; }
.p-row { display: flex; align-items: center; gap: 12px; min-height: 46px; padding: 10px 16px; position: relative; }
.p-row + .p-row::before { content: ""; position: absolute; top: 0; left: 0; right: 16px; height: 1px; background: var(--border); }
.p-row .lead { flex: none; display: flex; align-items: center; justify-content: center; min-width: 30px; color: var(--accent-text); }
.p-row .lead .ic { width: 22px; height: 22px; }
.p-row .main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.p-row .tt { font-size: 17px; line-height: 24px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.p-row .sub { font-size: 13px; line-height: 20px; color: var(--text-2); }
.p-row .val { font-size: 15px; color: var(--text-2); text-align: left; flex: none; white-space: nowrap; }
.p-row .chev { width: 16px; height: 16px; color: var(--text-3); flex: none; display: flex; }
.p-row .chev svg { width: 16px; height: 16px; }
.p-row .tag { font-size: 12px; line-height: 20px; border-radius: 999px; padding: 0 8px; color: var(--text-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--control-line); font-weight: 500; }
.p-row .tag:has(> .pill), .p-stat .tag:has(> .pill) { background: none; box-shadow: none; padding: 0; }
.p-row.sel { background: var(--accent-soft); }
.p-row.strong .tt { font-weight: 600; }
.p-row .radio { width: 24px; height: 24px; border-radius: 12px; box-shadow: inset 0 0 0 1.5px var(--control-line); flex: none; }
.p-row .radio.on { box-shadow: inset 0 0 0 7px var(--primary); }
.p-card { background: var(--surface); border-radius: 22px; padding: 16px; display: flex; flex-direction: column; gap: 10px; flex: none; box-shadow: var(--shadow-1); }
.p-card.hero { background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--primary), var(--shadow-1); }
.p-card.soft { background: var(--fill-1); box-shadow: none; }
/* buttons: capsules */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; padding: 0 24px; border-radius: 999px; font-size: 16px; font-weight: 500; white-space: nowrap; flex: none; }
.btn.full { width: 100%; display: flex; } .btn.lg { height: 50px; font-size: 17px; }
.btn.sm { height: 34px; padding: 0 16px; font-size: 14px; }
.btn .ic { width: 18px; height: 18px; }
.btn.pri { background: var(--primary); color: var(--on-primary); }
.btn.pri.crit { background: var(--danger); color: #FFFFFF; }
.btn.sec { background: var(--control); color: var(--text); box-shadow: inset 0 0 0 1px var(--control-line); }
.btn.out { background: var(--control); color: var(--text); box-shadow: inset 0 0 0 1px var(--control-line); }
.btn.plain { color: var(--accent-text); font-weight: 500; background: transparent; padding-inline: 12px; }
.btn.dest { background: var(--control); color: var(--crit); box-shadow: inset 0 0 0 1px var(--control-line); }
.btn.off { background: var(--fill-disabled); color: var(--text-disabled); box-shadow: none; }
.lnk { color: var(--accent-text); font-weight: 600; text-decoration: none; }
.p-cta { flex: none; display: flex; flex-direction: column; gap: 6px; padding-top: 8px; }
/* bottom action stays pinned above the keyboard / home bar; the content above scrolls under it */
.p-content > .p-cta:last-child { position: sticky; bottom: 0; z-index: 3; margin-top: -8px; padding-top: 16px; background: linear-gradient(180deg, transparent 0, var(--bg) 14px); }
.phone:has(.fullcrit) .p-cta, .fullcrit .p-cta { background: none; }
.cta-sub { font-size: 13px; line-height: 20px; color: var(--text-2); text-align: center; }
/* fields */
.p-field { display: flex; flex-direction: column; gap: 8px; flex: none; }
.p-field .label { display: flex; align-items: baseline; gap: 8px; font-size: 15px; font-weight: 600; }
.p-field .label small { font-size: 13px; font-weight: 400; color: var(--text-3); }
.input { height: 48px; background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); border-radius: 14px; display: flex; align-items: center; padding: 0 14px; font-size: 17px; }
.input.big { height: 56px; font-size: 24px; font-weight: 700; border-radius: 14px; }
.input.big .caret { height: 28px; }
.input.multi { align-items: flex-start; padding-top: 12px; font-size: 17px; font-weight: 400; line-height: 26px; }
.input.focus { box-shadow: inset 0 0 0 2px var(--focus); }
.input.err { box-shadow: inset 0 0 0 2px var(--crit); }
.input .caret { width: 2px; height: 22px; background: var(--focus); margin-inline-start: 2px; flex: none; border-radius: 1px; }
.input .ph { color: var(--text-3); font-weight: 400; font-size: 17px; }
.helper { display: flex; gap: 16px; font-size: 13px; line-height: 20px; color: var(--text-2); flex-wrap: wrap; }
.ferr, .fwarn { display: flex; gap: 6px; align-items: flex-start; font-size: 13px; font-weight: 600; line-height: 20px; }
.ferr { color: var(--crit); } .fwarn { color: var(--warn); }
.ferr .ic, .fwarn .ic { margin-top: 1px; width: 16px; height: 16px; }
.ask { background: var(--surface); box-shadow: inset 0 0 0 2px var(--warn-solid); border-radius: 14px; padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; }
.ask .q { display: flex; gap: 8px; font-size: 15px; line-height: 22px; font-weight: 500; }
.ask .q .ic { margin-top: 2px; color: var(--warn); }
.ask .acts { display: flex; gap: 8px; flex-wrap: wrap; }
.p-seg { --seg-track: var(--fill-2); --seg-thumb: var(--surface); display: flex; background: var(--seg-track); border-radius: 999px; padding: 3px; flex: none; gap: 2px; }
.p-seg span { flex: 1; text-align: center; font-size: 15px; font-weight: 500; height: 34px; display: flex; align-items: center; justify-content: center; gap: 5px; border-radius: 999px; white-space: nowrap; color: var(--text); padding-inline: 8px; }
.p-seg span.on { background: var(--seg-thumb); box-shadow: 0 1px 2px rgba(11,18,32,.10), 0 3px 8px rgba(11,18,32,.08); font-weight: 700; color: var(--text); }
.p-seg .cnt { font-size: 13px; font-weight: 600; color: var(--text-2); }
[data-theme="night"] .dev .p-seg, .dev.dark .p-seg { --seg-track: var(--fill-1); --seg-thumb: var(--fill-2); }
[data-theme="night"] .dev .p-seg span.on, .dev.dark .p-seg span.on { box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 1px 3px rgba(0,0,0,.35); }
.chip { height: 36px; position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); border-radius: 999px; font-size: 15px; font-weight: 500; white-space: nowrap; flex: none; }
.chip::after { content: ""; position: absolute; inset: -6px -2px; }
.chip .ic { width: 16px; height: 16px; }
.chip.on { background: var(--primary); color: var(--on-primary); box-shadow: none; font-weight: 600; }
.chip.dis { box-shadow: inset 0 0 0 1px var(--border); color: var(--text-disabled); background: transparent; }
.p-content > .chip, .sh-body > .chip, .vs > .chip { align-self: flex-start; }
.p-prog { display: flex; flex-direction: column; gap: 8px; flex: none; }
.p-prog .row { display: flex; justify-content: space-between; font-size: 13px; color: var(--text-2); }
.p-prog .bar { height: 6px; border-radius: 3px; background: var(--fill-2); overflow: hidden; }
.p-prog .bar i { display: block; height: 100%; background: var(--primary); border-radius: 3px; }
.p-stat { background: var(--surface); border-radius: 18px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; min-width: 0; box-shadow: var(--shadow-1); }
.p-stat .l { font-size: 13px; line-height: 20px; color: var(--text-2); }
.p-stat .v { font-size: 22px; line-height: 30px; font-weight: 700; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.p-stat .s { font-size: 12px; color: var(--text-3); line-height: 18px; }
.p-stat .tag { font-size: 11px; font-weight: 600; border-radius: 999px; padding: 0 7px; line-height: 18px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--control-line); color: var(--text-2); }
.p-stat.na .v { font-size: 15px; color: var(--text-3); font-weight: 500; }
.p-grid { display: grid; flex: none; }
/* charts */
.p-chart { background: var(--surface); border-radius: 20px; padding: 12px 14px; flex: none; box-shadow: var(--shadow-1); }
.p-chart .cl { font-size: 13px; color: var(--text-2); margin-bottom: 6px; font-weight: 500; }
.p-chart svg { width: 100%; display: block; background: repeating-linear-gradient(180deg, transparent 0 24px, var(--chart-grid) 24px 25px); border-radius: 6px; }
.p-chart svg polyline { fill: none; stroke: var(--accent-graphic); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.p-chart svg.down polyline { stroke: var(--metric-mortality); }
.p-chart svg rect { fill: var(--primary); opacity: .55; }
.p-chart svg .th { stroke: var(--text-2); stroke-dasharray: 0.5 5; stroke-linecap: round; stroke-width: 2.5; vector-effect: non-scaling-stroke; }
.p-chart svg .band { fill: var(--chart-band); stroke: var(--accent-graphic); stroke-width: 1; stroke-dasharray: 2 3; vector-effect: non-scaling-stroke; }
.p-chart svg polyline.fc { stroke-dasharray: 10 6; }
.p-chart svg circle { fill: var(--surface); stroke: var(--accent-graphic); stroke-width: 2; vector-effect: non-scaling-stroke; }
.p-chart svg.down circle { stroke: var(--metric-mortality); }
.p-chart svg polyline.ev { stroke: var(--text-2); stroke-width: 1.5; }
.p-chart svg { transform: scaleX(-1); }
.p-chart .cbody { display: grid; grid-template-columns: 30px minmax(0,1fr); gap: 6px; align-items: stretch; }
.p-chart .yax { display: flex; flex-direction: column; justify-content: space-between; font-size: 11px; line-height: 14px; color: var(--text-2); text-align: end; }
.p-chart .xax { display: flex; justify-content: space-between; font-size: 11px; line-height: 16px; color: var(--text-2); margin-top: 4px; padding-inline-start: 36px; }
.p-chart svg polyline.sc { stroke: var(--ok-solid); stroke-width: 2.5; }
.p-chart svg.risk polyline.fc { stroke: var(--crit); }
.p-chart svg .now { stroke: var(--text-3); stroke-width: 1; stroke-dasharray: 2 3; vector-effect: non-scaling-stroke; }
.p-chart .cnote { font-size: 12px; line-height: 18px; color: var(--text-3); margin-top: 6px; }
.p-photo { height: 84px; border-radius: 16px; background: var(--fill-1); box-shadow: inset 0 0 0 1.5px var(--control-line); border: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 13px; color: var(--text-2); flex: none; }
.p-photo .ic { width: 24px; height: 24px; color: var(--accent-text); }
.p-table { background: var(--surface); border-radius: 18px; overflow: hidden; flex: none; box-shadow: var(--shadow-1); }
.p-table .th { display: grid; font-size: 12px; font-weight: 600; color: var(--text-3); padding: 9px 14px; gap: 6px; border-bottom: 1px solid var(--border); }
.p-table .tr { padding: 10px 14px; } .p-table .tr + .tr { border-top: 1px solid var(--border); }
.p-table .cells { display: grid; gap: 6px; font-size: 15px; align-items: center; }
.p-table .cells span { min-width: 0; }
.p-table .trsub { font-size: 12px; color: var(--text-3); margin-top: 4px; line-height: 18px; }
.p-table .tr.sel { background: var(--accent-soft); }
.pill { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; border-radius: 999px; padding: 0 9px; line-height: 22px; white-space: nowrap; color: var(--text); background: var(--surface); box-shadow: inset 0 0 0 1px var(--control-line); }
.pill svg { width: 13px; height: 13px; }
.pill.crit { background: var(--crit-solid); color: var(--on-crit-solid); }
.pill.dark { background: var(--text); color: var(--bg); }
.pill.dash { background: var(--surface); box-shadow: inset 0 0 0 1px var(--control-line); }
.pill.warn { background: var(--warn-solid); color: var(--on-warn-solid); box-shadow: none; }
.pill.crit { box-shadow: none; }
.vs > .pill { align-self: flex-start; }
.p-div { height: 1px; background: var(--border); flex: none; }
/* tab bar (floating glass dock) */
.hf-tabspace { height: 84px; flex: none; }
.hf-edge { position: absolute; inset-inline: 0; bottom: 0; height: 110px; background: linear-gradient(180deg, transparent, var(--bg) 72%); pointer-events: none; z-index: 9; }
.phone .az-dock { bottom: 20px; }
.phone .az-tabbar { grid-auto-columns: minmax(0, 84px); }
.phone .az-tab svg { width: 26px; height: 26px; }
.phone .az-tab[aria-current="page"] { color: var(--accent-text); background: var(--glass-tint); }
.p-home { height: 34px; flex: none; }
/* keyboards (system, drawn) */
.p-kb { flex: none; background: #CBD3DC; border-radius: 28px 28px 0 0; color: #0B1220; }
.p-kb.num { padding: 8px 6px 42px; }
.p-kb.num .keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px 6px; }
.p-kb .k { height: 47px; border-radius: 10px; background: #fff; display: grid; place-items: center; font-size: 25px; line-height: 1; box-shadow: 0 1px 0 rgba(11,18,32,.22); }
.p-kb .k svg { width: 26px; height: 26px; }
.p-kb .k.fn { background: transparent; box-shadow: none; }
.p-kb.text { padding: 8px 3px 40px; display: flex; flex-direction: column; gap: 11px; position: relative; }
.p-kb.text .r { display: flex; gap: 5px; justify-content: center; padding-inline: 2px; }
.p-kb.text .k { height: 42px; flex: 1 1 0; max-width: 33px; font-size: 19px; border-radius: 8px; }
.p-kb.text .k.fn { background: #A8B2BF; box-shadow: 0 1px 0 rgba(11,18,32,.22); max-width: 46px; }
.p-kb.text .k.fn svg { width: 20px; height: 20px; }
.p-kb.text .k.w2 { max-width: 88px; font-size: 15px; } .p-kb.text .k.sp { max-width: none; flex: 4; font-size: 15px; color: #525d6c; }
.p-kb.text .k.go { background: var(--primary); color: var(--on-primary); }
.p-kb.text .mic { position: absolute; bottom: 8px; left: 18px; width: 26px; height: 26px; color: #525d6c; }
.p-kb.text .mic svg { width: 26px; height: 26px; }
/* night outlines reach 3:1 against fields and page (GPT review) */
[data-theme="night"] .dev, .dev.dark { --control-line: #6b788c; --line: #6b788c; }
[data-theme="night"] .p-kb, .dev.dark .p-kb { background: #1A2333; color: #E8EDF4; }
[data-theme="night"] .p-kb .k, .dev.dark .p-kb .k { background: #3A4452; color: #E8EDF4; box-shadow: 0 1px 0 rgba(0,0,0,.4); }
[data-theme="night"] .p-kb .k.fn, .dev.dark .p-kb .k.fn { background: transparent; box-shadow: none; }
[data-theme="night"] .p-kb.text .k.fn, .dev.dark .p-kb.text .k.fn { background: #263142; }
[data-theme="night"] .p-kb.text .k.sp, .dev.dark .p-kb.text .k.sp { color: #A3AEBD; }
[data-theme="night"] .p-kb.text .k.go, .dev.dark .p-kb.text .k.go { background: var(--primary); color: var(--on-primary); }
/* overlays: sheets and alerts */
.p-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-end; z-index: 60; }
.p-overlay.dim { background: var(--scrim); }
.p-overlay.center { justify-content: center; align-items: center; }
.p-sheet { background: var(--glass-thick); -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%); margin: 0 8px 8px; border-radius: 40px; display: flex; flex-direction: column; overflow: hidden; box-shadow: var(--shadow-3); position: relative; }
.p-sheet .grab { width: 36px; height: 5px; border-radius: 3px; background: var(--fill-2); margin: 7px auto 0; flex: none; }
.p-sheet .sh-head { min-height: 60px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 4px 14px; flex: none; gap: 8px; }
.p-sheet .sh-head .h { font-size: 17px; font-weight: 600; text-align: center; }
.p-sheet .sh-head .x { justify-self: start; display: flex; } .p-sheet .sh-head .d { justify-self: end; display: flex; }
.p-sheet .sh-body { flex: 1; display: flex; flex-direction: column; gap: 16px; padding: 0 16px 30px; min-height: 0; overflow: hidden; }
.p-sheet .p-group { box-shadow: none; }
.p-alert { width: 300px; background: var(--raised); border-radius: 28px; overflow: hidden; align-self: center; margin: auto; box-shadow: var(--shadow-3); padding: 24px 20px 20px; --fill-1: var(--fill-raised); }
.p-alert .ab { text-align: center; padding: 0 4px 12px; }
.p-alert .h { font-size: 17px; font-weight: 600; margin-bottom: 4px; line-height: 24px; }
.p-alert .m { font-size: 15px; line-height: 24px; color: var(--text-2); }
.p-alert .abtns { display: grid; grid-template-columns: 1fr; gap: 8px; }
.p-alert .abtns span { height: 44px; display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 500; border-radius: 999px; background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); padding-inline: 12px; text-align: center; line-height: 22px; }
.p-alert.vert .abtns { grid-template-columns: 1fr; }
.p-alert .abtns .b { font-weight: 500; background: var(--primary); color: var(--on-primary); box-shadow: none; }
.p-alert .abtns .d { color: var(--crit); }
.p-alert .abtns .b.d { background: var(--danger); color: #FFFFFF; }
.btn.danger { color: var(--crit); }
.p-toast { margin: 0 16px 8px; background: var(--glass-thick); -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%); color: var(--text); border-radius: 999px; min-height: 52px; display: flex; align-items: center; gap: 12px; padding: 0 8px 0 0; padding-inline: 20px 8px; font-size: 15px; flex: none; box-shadow: var(--shadow-glass); position: relative; z-index: 12; }
.p-toast span:first-child { flex: 1; } .p-toast .a { font-weight: 600; color: var(--accent-text); height: 36px; display: inline-flex; align-items: center; padding-inline: 16px; border-radius: 999px; background: var(--glass-tint); }
/* critical full screen */
.fullcrit { flex: 1; display: flex; flex-direction: column; padding: 24px 20px 16px; gap: 16px; background: transparent; }
.bigicon { width: 68px; height: 68px; border-radius: 34px; background: var(--crit-solid); color: var(--on-crit-solid); display: flex; align-items: center; justify-content: center; flex: none; }
/* DS CriticalAlert: solid red full screen, white text, white primary button */
.phone:has(.fullcrit) { background: #C21F3A; color: #FFFFFF; }
.phone:has(.fullcrit) .p-status, .phone:has(.fullcrit) .p-status .end { color: #FFFFFF; }
.phone:has(.fullcrit) .hf-home { background: #FFFFFF; }
.fullcrit .bigicon { width: 56px; height: 56px; background: rgba(255,255,255,0.18); color: #FFFFFF; }
.fullcrit .bigicon .ic { width: 32px; height: 32px; }
.fullcrit .t-t2 { font-size: 28px; line-height: 40px; text-wrap: balance; }
.fullcrit .t-sub, .fullcrit .t-foot, .fullcrit .cta-sub { color: rgba(255,255,255,0.92); }
.fullcrit .t-sub { font-size: 17px; line-height: 28px; }
.fullcrit .p-card, .fullcrit .p-card.soft { background: rgba(11,18,32,0.18); box-shadow: none; color: #FFFFFF; }
.fullcrit .btn.pri { background: #FFFFFF; color: #C21F3A; }
.fullcrit .btn.sec, .fullcrit .btn.out, .fullcrit .btn.plain { background: transparent; color: #FFFFFF; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.85); }
.bigicon .ic { width: 34px; height: 34px; }
.otp { display: flex; gap: 10px; direction: ltr; justify-content: center; }
.otp span { width: 52px; height: 62px; background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 700; }
.otp span.focus { box-shadow: inset 0 0 0 2px var(--focus); }
.bigicon.info { background: var(--primary); color: var(--on-primary); }
.dots3 { display: flex; gap: 8px; justify-content: center; }
.dots3 i { width: 8px; height: 8px; border-radius: 4px; background: var(--fill-2); }
.dots3 i.on { background: var(--primary); width: 22px; }
.illus { border-radius: 24px; display: flex; align-items: center; justify-content: center; font-size: 13px; color: var(--accent-text); flex: none;
  background: var(--surface); box-shadow: var(--shadow-1); }
.avatar { width: 40px; height: 40px; border-radius: 20px; background: var(--fill-2); color: var(--text-3); display: flex; align-items: flex-end; justify-content: center; overflow: hidden; flex: none; }
.avatar svg { width: 80%; height: 80%; }
.avatar.lg { width: 64px; height: 64px; border-radius: 32px; }
.switch { width: 51px; height: 31px; border-radius: 16px; background: var(--fill-2); position: relative; flex: none; display: block; }
.switch::after { content: ""; position: absolute; top: 2px; right: 2px; width: 27px; height: 27px; border-radius: 14px; background: #fff; box-shadow: var(--shadow-thumb); }
.switch.on { background: var(--switch-on); } .switch.on::after { right: auto; left: 2px; }
.p-search { height: 40px; border-radius: 999px; background: var(--fill-1); display: flex; align-items: center; gap: 6px; padding: 0 14px; font-size: 17px; color: var(--text-2); flex: none; }
.p-search .ic { width: 18px; height: 18px; }
.hs.scrollx { overflow: hidden; flex-wrap: nowrap; }
.p-foot { flex: none; padding: 10px 16px 8px; background: var(--material-bar); -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%); position: relative; z-index: 6; }
.wheel { display: flex; justify-content: center; align-items: center; gap: 8px; direction: ltr; background: var(--fill-1); border-radius: 18px; padding: 8px 0; }
.wcol { display: flex; flex-direction: column; align-items: center; width: 88px; }
.wcol span { height: 40px; display: flex; align-items: center; font-size: 17px; color: var(--text-3); }
.wcol span.on { font-size: 22px; font-weight: 700; color: var(--text); background: var(--surface); border-radius: 10px; width: 100%; justify-content: center; box-shadow: var(--shadow-1); }
.wheel .colon { font-size: 22px; font-weight: 700; }
.bubble { align-self: flex-start; max-width: 290px; background: var(--fill-1); border-radius: 20px; padding: 10px 14px; font-size: 15px; line-height: 24px; }
.ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
.input.dirltr { direction: ltr; }
.cmp { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.cmp > div { background: var(--surface); box-shadow: var(--shadow-1); border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.cmp > div.on { box-shadow: inset 0 0 0 2px var(--primary); }
/* ---------------- tablet ---------------- */
.phone.tablet { width: 768px; height: 1024px; border-radius: 36px; }
.hf-cam { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); width: 8px; height: 8px; border-radius: 4px; background: #000; z-index: 70; }
.t-wrap { flex: 1; display: flex; min-height: 0; }
.t-rail { width: 92px; flex: none; margin: 4px 12px 12px 0; border-radius: 26px; background: var(--glass-thick); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: var(--shadow-glass); display: flex; flex-direction: column; align-items: center; gap: 6px; padding-top: 12px; }
.t-rail span { width: 72px; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 0; border-radius: 18px; color: var(--text-2); }
.t-rail span svg { width: 26px; height: 26px; }
.t-rail span small { font-size: 11px; font-weight: 600; }
.t-rail span.on { color: var(--accent-text); background: var(--glass-tint); }
.t-col { flex: 1; display: flex; flex-direction: column; min-width: 0; align-items: center; }
.t-col > * { width: 560px; max-width: 100%; }
.t-col > .p-content { flex: 1; }
/* ---------------- desktop ---------------- */
.dwrap { width: 1080px; height: 675px; flex: none; position: relative; }
.desk { width: 1440px; height: 900px; transform: scale(.75); transform-origin: top right; position: absolute; top: 0; right: 0; border-radius: 14px; overflow: hidden; background: var(--bg); display: flex; flex-direction: column; font-size: 15px; box-shadow: 0 0 0 1px var(--border), 0 30px 70px rgba(11,18,32,.18); }
.d-chrome { height: 40px; flex: none; background: var(--surface-sunken); border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 16px; padding: 0 16px; direction: ltr; }
.d-chrome .dots { display: flex; gap: 8px; }
.d-chrome .dots i { width: 12px; height: 12px; border-radius: 6px; display: block; background: #FF5F57; }
.d-chrome .dots i + i { background: #FEBC2E; } .d-chrome .dots i + i + i { background: #28C840; }
.d-chrome .url { margin: 0 auto; background: var(--fill-1); border-radius: 999px; height: 28px; width: 420px; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: var(--text-2); }
.d-chrome .url svg { width: 13px; height: 13px; }
.d-body { flex: 1; display: flex; min-height: 0; background: linear-gradient(180deg, var(--bg-tint) 0, var(--bg) 260px); }
.desk .az-side { margin: 12px; margin-inline-end: 0; width: 248px; }
.desk .az-side .item { display: flex; align-items: center; gap: 10px; height: 40px; padding-inline: 12px; border-radius: 12px; font-size: 15px; color: var(--text); white-space: nowrap; }
.desk .az-side .item svg { width: 20px; height: 20px; color: var(--text-2); flex: none; }
.desk .az-side .item[aria-current="page"] { background: var(--glass-tint); color: var(--text); font-weight: 600; }
.desk .az-side .item[aria-current="page"] svg { color: var(--accent-text); }
.desk .az-side .farm { margin: 0 4px 10px; align-self: flex-start; height: 36px; font-size: 14px; }
.desk .az-side .farm svg { width: 14px; height: 14px; }
.desk .az-side__me { margin-top: auto; display: flex; align-items: center; gap: 8px; padding: 10px 4px 2px; border-top: 1px solid var(--border); }
.desk .az-side__me .me { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; height: 44px; padding-inline: 8px; border-radius: 12px; font-size: 15px; font-weight: 600; white-space: nowrap; }
.desk .az-side__me svg { width: 22px; height: 22px; color: var(--text-2); flex: none; }
.desk .az-side__me .bell { position: relative; width: 44px; height: 44px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; }
.desk .az-side__me .bell b { position: absolute; top: 5px; left: 6px; min-width: 18px; height: 18px; border-radius: 9px; background: var(--crit-solid); color: var(--on-crit-solid); font-size: 11px; line-height: 18px; text-align: center; font-weight: 700; }
.d-main { flex: 1; min-width: 0; padding: 26px 32px; display: flex; flex-direction: column; gap: 20px; overflow: hidden; }
.d-top { display: flex; align-items: flex-start; gap: 16px; }
.d-top > div:first-child { flex: 1; }
.d-top h1 { font-size: 28px; margin: 0; line-height: 36px; font-weight: 700; }
.d-top .s { font-size: 14px; color: var(--text-2); margin-top: 4px; }
.d-top .acts { display: flex; gap: 8px; }
.d-top .btn, .d-panel .btn, .d-modal .btn, .d-main .btn { height: 36px; font-size: 14px; padding: 0 16px; }
.d-top .btn.sm, .d-main .btn.sm { height: 28px; font-size: 13px; padding: 0 12px; }
.d-row { display: grid; align-items: start; }
.d-panel { background: var(--surface); border-radius: 20px; padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; min-width: 0; box-shadow: var(--shadow-1); }
.d-panel .ph { display: flex; justify-content: space-between; align-items: baseline; font-size: 16px; font-weight: 600; }
.d-panel .ph span:last-child { font-weight: 400; font-size: 14px; color: var(--text-2); }
.d-panel.hero { box-shadow: inset 0 0 0 1.5px var(--primary), var(--shadow-1); }
.d-panel.soft { background: var(--fill-1); box-shadow: none; }
.d-table { background: var(--surface); border-radius: 18px; overflow: hidden; box-shadow: var(--shadow-1); }
.dth { display: grid; gap: 12px; font-size: 13px; font-weight: 600; color: var(--text-3); padding: 11px 16px; border-bottom: 1px solid var(--border); }
.dtr { display: grid; gap: 12px; padding: 8px 16px; min-height: 50px; align-items: center; font-size: 15px; }
.dtr + .dtr { border-top: 1px solid var(--border); }
.dtr span { min-width: 0; }
.dtr.sel { background: var(--accent-soft); } .dtr.bold { font-weight: 600; } .dtr.soft { color: var(--text-3); }
.dcell { display: flex; align-items: center; height: 36px; background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); border-radius: 10px; padding: 0 10px; font-weight: 500; }
.dcell.focus { box-shadow: inset 0 0 0 2px var(--focus); }
.dcell.err { box-shadow: inset 0 0 0 2px var(--crit-dot); background: var(--crit-bg); }
.dcell i { width: 2px; height: 18px; background: var(--focus); margin-inline-start: 2px; }
.d-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.d-field .l { font-size: 14px; font-weight: 600; }
.d-field .in { height: 36px; background: var(--control); box-shadow: inset 0 0 0 1px var(--control-line); border-radius: 12px; display: flex; align-items: center; padding: 0 12px; font-size: 15px; }
.d-field .in.focus { box-shadow: inset 0 0 0 2px var(--focus); }
.d-field .in .ph { color: var(--text-3); }
.d-field .h { font-size: 13px; color: var(--text-2); }
.d-overlay { position: absolute; inset: 40px 0 0 0; display: flex; align-items: center; justify-content: center; z-index: 40; }
.d-overlay.dim { background: var(--scrim); }
.d-modal { background: var(--surface); border-radius: 28px; box-shadow: var(--shadow-3); overflow: hidden; }
.cbox { display: inline-block; width: 22px; height: 22px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px var(--control-line, var(--line)); flex: none; }
.d-modal.crit { box-shadow: inset 0 0 0 2px var(--crit-solid), var(--shadow-3); } .d-modal.crit .mh { display: flex; align-items: center; gap: 12px; color: var(--crit); }
.d-modal .mhi { flex: none; width: 36px; height: 36px; border-radius: 50%; background: var(--crit-solid); color: var(--on-crit-solid); display: inline-flex; align-items: center; justify-content: center; } .d-modal .mhi .ic { width: 20px; height: 20px; }
.d-modal .mh { font-size: 19px; font-weight: 600; padding: 22px 24px 8px; }
.d-modal .mbody { padding: 8px 24px 16px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; line-height: 1.7; }
.d-modal .mb { display: flex; gap: 8px; justify-content: flex-start; padding: 14px 24px 20px; }
.kv { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; }
.kv span:first-child { color: var(--text-2); }
.desk .p-banner .h { font-size: 15px; } .desk .p-banner .t { font-size: 14px; }
.desk .p-stat .v { font-size: 28px; line-height: 36px; }
.desk .p-chart svg { height: 150px; }
.desk .p-foot { background: transparent; backdrop-filter: none; -webkit-backdrop-filter: none; }
/* Liquid Glass, iOS 26 look (Dani 11-09: buttons must look like real iOS apps).
   Clear, neutral fill; light refraction rim brightest top-left and bottom-right; soft lift shadow; no tinted slab, no hard outline. */
.dev { --lg-fill: rgba(255,255,255,.62); --lg-rim1: rgba(255,255,255,1); --lg-rim2: rgba(255,255,255,.7); --lg-edge: rgba(15,23,42,.06);
  --lg-shadow: 0 1px 2px rgba(15,23,42,.05), 0 8px 22px rgba(15,23,42,.10); }
[data-theme="night"] .dev, .dev.dark { --lg-fill: rgba(150,162,180,.16); --lg-rim1: rgba(255,255,255,.40); --lg-rim2: rgba(255,255,255,.16); --lg-edge: rgba(255,255,255,.03);
  --lg-shadow: 0 8px 22px rgba(0,0,0,.32); }
.hf-back, .hf-gbtn:not(.is-strong), .phone .az-tabbar, .t-rail { position: relative; background: var(--lg-fill);
  -webkit-backdrop-filter: blur(14px) saturate(190%); backdrop-filter: blur(14px) saturate(190%); box-shadow: inset 0 0 0 .5px var(--lg-edge), var(--lg-shadow); }
.hf-back::after, .hf-gbtn:not(.is-strong)::after, .phone .az-tabbar::after, .t-rail::after { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(135deg, var(--lg-rim1) 0%, transparent 34%, transparent 66%, var(--lg-rim2) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
.hf-back { color: var(--text); }
.hf-back svg { width: 22px; height: 22px; }
.hf-gbtn { font-weight: 500; }
/* Tab bar, iOS 26 sizes (Dani 11-09): floating glass capsule 62 high, 25 from the screen sides, 21 above the bottom edge;
   24px icons, 11px medium labels; unselected = primary label colour, selected = accent icon + label on a neutral glass lozenge (no tint). */
.dev { --lg-sel: rgba(15,23,42,.07); }
[data-theme="night"] .dev, .dev.dark { --lg-sel: rgba(255,255,255,.12); }
.phone .az-dock { bottom: 21px; padding-inline: 25px; }
.phone .az-tabbar { flex: 1 1 auto; height: 62px; padding: 4px; grid-auto-columns: minmax(0, 1fr); }
.phone .az-tab { gap: 2px; font-size: 11px; line-height: 14px; font-weight: 500; color: var(--text); }
.phone .az-tab svg { width: 24px; height: 24px; }
.phone .az-tab[aria-current="page"] { color: var(--accent-text); background: var(--lg-sel); font-weight: 600; }
.t-rail span { color: var(--text); gap: 3px; }
.t-rail span svg { width: 24px; height: 24px; }
.t-rail span small { font-weight: 500; }
.t-rail span.on { background: var(--lg-sel); }
.t-rail span.on small { font-weight: 600; }

/* quick-action tiles (pond page «ثبت تازه»): solid accent disc + label = clearly a button, not a data card */
.qact { background: var(--surface); border-radius: 18px; box-shadow: var(--shadow-1); min-height: 88px; padding: 12px 6px 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; min-width: 0; cursor: pointer; }
.qact .qd { width: 40px; height: 40px; border-radius: 50%; background: var(--primary); color: var(--on-primary); display: inline-flex; align-items: center; justify-content: center; flex: none; }
.qact .qd svg { width: 22px; height: 22px; display: block; }
.qact .ql { font-size: 14px; line-height: 18px; font-weight: 600; color: var(--text); }

/* PRIMARY (Dani card 2026-11-12, option 4): deep aqua 700 with white label in both themes (contrast 5.4:1, readable in sun) */
.dev, [data-theme="night"] .dev, .dev.dark { --primary: #027493; --primary-hover: #0589AA; --primary-pressed: #0C5672; --on-primary: #FFFFFF; }

/* action list (iOS Settings style): solid icon square + label + chevron */
.qlist .p-row .lead .qsq { width: 30px; height: 30px; border-radius: 8px; background: var(--primary); color: var(--on-primary); display: inline-flex; align-items: center; justify-content: center; }
.qlist .p-row .lead .qsq svg { width: 18px; height: 18px; }
/* bordered buttons (iOS .bordered): neutral fill, accent icon + label */
.qb { height: 48px; border-radius: 999px; background: var(--fill-1); color: var(--accent-text); display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; font-weight: 600; min-width: 0; white-space: nowrap; }
.qb svg { width: 20px; height: 20px; flex: none; }
/* single choice = iOS checkmark at the trailing edge, no radio circles */
.p-row .radio { order: 9; width: 22px; height: 22px; box-shadow: none !important; border-radius: 0; background: transparent; }
.p-row .radio.on { background: var(--accent-text); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4.5 12.5l5 5 10-11' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4.5 12.5l5 5 10-11' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat; }
/* sheet title with a second line (iOS: title + subtitle centered) and list footer */
.p-sheet .sh-head .h small { display: block; font-size: 13px; line-height: 18px; font-weight: 400; color: var(--text-2); margin-top: 1px; }
.p-sheet .sh-foot { font-size: 13px; line-height: 19px; color: var(--text-2); padding: 0 16px; margin-top: -8px; }
/* Contacts-style action tiles (Dani 11-12, round 3) */
.qc { background: var(--surface); border-radius: 16px; box-shadow: var(--shadow-1); height: 72px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; color: var(--accent-text); min-width: 0; cursor: pointer; }
.qc svg { width: 24px; height: 24px; display: block; }
.qc span { font-size: 13px; line-height: 18px; font-weight: 600; white-space: nowrap; }
/* record sync status in lists */
.p-row .lead .sst { width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; }
.p-row .lead .sst svg { width: 24px; height: 24px; display: block; }
.p-row .lead .sst.q { color: var(--text-2); } .p-row .lead .sst.ok { color: var(--ok); } .p-row .lead .sst.err { color: var(--crit); }

/* desktop: segmented control as a labelled form field, same 36px as inputs */
.d-field .p-seg { padding: 3px; } .d-field .p-seg span { height: 30px; font-size: 14px; }
.d-cons { background: var(--fill-1); border-radius: 16px; padding: 16px 16px 12px; padding-inline-start: 38px; flex: none; }
.d-cons .h { font-size: 14px; font-weight: 700; line-height: 22px; }
.d-cons ul { margin: 4px 0 0; padding-inline-start: 18px; font-size: 14px; line-height: 24px; color: var(--text); }
/* iOS multi-select circles (Reminders / Mail edit style) */
.msel { width: 24px; height: 24px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--control-line); display: inline-block; flex: none; }
.msel.on { box-shadow: none; background: var(--primary) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6.5 12.5l3.6 3.6 7.4-8' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% no-repeat; }
/* alternative consultant rows: capacity (green) + fee on their own line */
.p-row.altc .sub { display: flex; flex-direction: column; }
.p-row.altc .alt2 { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
.p-row.altc .alt2 b { font-weight: 600; font-size: 12px; line-height: 20px; color: var(--ok); background: var(--fill-1); border-radius: 999px; padding: 0 8px; }
.p-row.altc .alt2 span { font-size: 13px; font-weight: 600; color: var(--text); }
.p-row.altc .alt2 { justify-content: space-between; margin-top: 6px; }
.p-row.altc .alt2 .altp { font-size: 12px; font-weight: 500; color: var(--text-2); white-space: nowrap; }
.p-row.altc .alt2 .altp strong { font-size: 17px; font-weight: 700; color: var(--text); margin-inline-end: 2px; }
/* engagement (m11): status, progress, facts, payment, renewal summary */
.hs.wrap { flex-wrap: wrap; }
.pill.okp { color: var(--ok); background: var(--fill-1); box-shadow: none; }
.efacts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.ef { background: var(--fill-1); border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ef .l, .epay .l, .esum .l, .espan .l { font-size: 13px; color: var(--text-2); line-height: 18px; }
.ef .v { font-size: 17px; font-weight: 700; line-height: 24px; }
.ef .v small, .epay .v small, .esum .v small { font-size: 13px; font-weight: 500; color: var(--text-2); }
.epay { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
.epay .a { display: flex; flex-direction: column; gap: 2px; }
.epay .v { font-size: 24px; font-weight: 700; line-height: 32px; }
.epay .due { display: flex; flex-direction: column; align-items: flex-end; text-align: left; }
.epay .due b { font-size: 17px; line-height: 24px; }
.esum { display: flex; flex-direction: column; gap: 2px; }
.esum .v { font-size: 28px; font-weight: 700; line-height: 36px; }
.esum .s { font-size: 13px; color: var(--text-2); }
.espan { display: flex; align-items: center; gap: 10px; background: var(--fill-1); border-radius: 14px; padding: 10px 12px; }
.espan > div { display: flex; flex-direction: column; flex: none; }
.espan b { font-size: 15px; line-height: 22px; }
.espan i { flex: 1; height: 2px; background: var(--fill-2); border-radius: 1px; position: relative; }
.espan i::after { content: ""; position: absolute; left: -2px; top: -4px; border: 5px solid transparent; border-right-color: var(--text-2); border-left: 0; }
.xfile { width: 40px; height: 40px; border-radius: 10px; background: var(--fill-1); color: var(--ok); display: grid; place-items: center; flex: none; } .xfile svg { width: 24px; height: 24px; }
.chip .ic { width: 16px; height: 16px; color: var(--accent-text); }
.p-stat.vok .v { color: var(--ok); } .p-stat.vwarn .v { color: var(--warn); } .p-stat.vcrit .v { color: var(--crit); }
/* v16 (Dani 11-13): plain coloured glyphs, inline warnings, toned fact tiles */
.nic { width: 28px; height: 28px; display: grid; place-items: center; flex: none; color: var(--accent-text); }
.nic svg { width: 24px; height: 24px; display: block; }
.nic.warn { color: var(--warn); } .nic.crit { color: var(--crit); } .nic.ok { color: var(--ok); }
.udot { width: 10px; height: 10px; border-radius: 50%; background: var(--accent-text); display: inline-block; flex: none; }
.iwarn { display: flex; gap: 8px; align-items: flex-start; font-size: 14px; line-height: 20px; color: var(--text); padding: 2px 4px; }
.iwarn svg { width: 20px; height: 20px; flex: none; color: var(--warn); }
.iwarn.ok svg { color: var(--ok); } .nic.seal { width: 20px; height: 20px; } .nic.seal svg { width: 18px; height: 18px; } .iwarn.crit svg { color: var(--crit); } .iwarn.info svg { color: var(--accent-text); } .iwarn.info { color: var(--text-2); }
.ef.warn .v { color: var(--warn); } .ef.okv .v { color: var(--ok); } .ef.crit .v { color: var(--crit); }
/* no card inside a card (Dani 11-13): a surface inside a panel or card loses its own card look */
.d-panel > .p-stat:only-child { background: none; box-shadow: none; padding: 0; border-radius: 0; }
.d-panel .p-stat, .p-card .p-stat { box-shadow: none; background: var(--fill-1); }
.d-panel > .p-stat:only-child { background: none; }
.d-panel .p-card, .p-card .p-card { box-shadow: none; background: var(--fill-1); }
.d-panel .p-group, .p-card .p-group { box-shadow: none; background: transparent; border-radius: 0; }
.d-panel .d-table, .p-card .d-table { box-shadow: none; background: transparent; border-radius: 0; }
/* banner icon: plain coloured glyph like iOS, no disc (Dani 11-13) */
.p-banner > .ic { width: 24px; height: 24px; padding: 0; border-radius: 0; background: none; color: var(--accent-text); margin-top: 0; flex: none; }
.p-banner.warn > .ic { background: none; color: var(--warn); }
.p-banner.crit > .ic { background: none; color: var(--crit); }
.p-banner.ok > .ic { background: none; color: var(--ok); }
.hs.sb { justify-content: space-between; }
.efacts.e3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ef .v small { display: block; font-size: 12px; line-height: 16px; font-weight: 500; }
.efacts.e6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.mut { color: var(--text-2); }
.dseg { width: 340px; }
.dstep { display: flex; align-items: center; gap: 10px; max-width: 760px; }
.dstep > i { flex: 1; min-width: 24px; height: 2px; border-radius: 1px; background: var(--fill-2); }
.dstep > i.done { background: var(--primary); }
.dstep .st { display: flex; align-items: center; gap: 8px; flex: none; font-size: 14px; font-weight: 600; color: var(--text-2); }
.dstep .st .n { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; box-shadow: inset 0 0 0 1.5px var(--control-line); }
.dstep .st .n .ic { width: 16px; height: 16px; }
.dstep .st.on { color: var(--text); } .dstep .st.on .n { background: var(--primary); color: var(--on-primary); box-shadow: none; }
.dstep .st.done { color: var(--text); } .dstep .st.done .n { background: var(--primary); color: var(--on-primary); box-shadow: none; }
.okd { width: 44px; height: 44px; border-radius: 50%; background: var(--ok-solid); color: var(--on-ok-solid); display: grid; place-items: center; flex: none; } .okd .ic { width: 24px; height: 24px; }
.istat { display: flex; flex-wrap: wrap; gap: 6px 20px; font-size: 14px; color: var(--text-2); } .istat b { color: var(--text); font-weight: 700; } .istat .w b { color: var(--warn); } .istat .e b { color: var(--crit); }
"""

PAGE = r"""
.topbar { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; background: var(--material-bar); -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%); border-bottom: 1px solid var(--border); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 21; background: var(--bg); }
.topbar-in { max-width: 1144px; margin: 0 auto; display: flex; align-items: center; gap: 12px; padding-block: 10px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.topbar .home-link { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; text-decoration: none; white-space: nowrap; }
.topbar .home-link img { width: 26px; height: 26px; border-radius: 7px; }
.topbar select { flex: 1 1 auto; min-width: 0; margin-inline-start: auto; font: inherit; font-size: 14px; height: 36px; padding: 0 12px; border: none; border-radius: 999px; background: var(--fill-1); max-width: 420px; color: var(--text); }
.themeseg { display: flex; background: var(--fill-1); border-radius: 999px; padding: 3px; flex: none; }
.themeseg button { font: inherit; font-size: 13px; border: 0; background: transparent; color: var(--text-2); height: 30px; padding: 0 12px; border-radius: 999px; cursor: pointer; }
.themeseg button[aria-pressed="true"] { background: var(--thumb); color: var(--text); box-shadow: var(--shadow-thumb); font-weight: 600; }
@media (max-width: 560px) { .topbar .home-link span { display: none; } }
.page { max-width: 1144px; margin: 0 auto; padding-block: 24px 64px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.hero h1 { font-size: 28px; margin: 0 0 8px; text-wrap: balance; }
.hero p { font-size: 15px; line-height: 1.85; color: var(--text-2); margin: 0 0 8px; max-width: 72ch; }
.review { margin: 16px 0 4px; max-width: 900px; border-radius: 16px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
.review summary { cursor: pointer; padding: 14px 18px; font-size: 16px; font-weight: 700; list-style-position: inside; }
.review .rb { padding: 0 18px 16px; display: grid; gap: 14px; }
.review h4 { margin: 0 0 4px; font-size: 14px; color: var(--text); }
.review ul { margin: 0; padding-inline-start: 20px; font-size: 14px; line-height: 1.9; color: var(--text-2); }
.review li b { color: var(--text); font-weight: 600; }
.legend { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin: 20px 0 28px; }
.legend .lg { background: var(--surface); border-radius: 20px; padding: 16px 18px; box-shadow: var(--shadow-1); }
.legend h3 { font-size: 15px; margin: 0 0 6px; }
.legend p, .legend li { font-size: 13px; line-height: 1.8; margin: 0; }
.legend ul { margin: 0; padding-inline-start: 18px; }
.role { margin-top: 30px; }
.role h2 { font-size: 19px; margin: 0 0 4px; }
.role .rs { font-size: 13px; color: var(--text-2); margin: 0 0 12px; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.fc { display: flex; flex-direction: column; gap: 4px; background: var(--surface); border-radius: 20px; padding: 14px 16px; text-decoration: none; min-width: 0; box-shadow: var(--shadow-1); transition: box-shadow .15s; }
.fc:hover { box-shadow: inset 0 0 0 1.5px var(--primary), var(--shadow-1); }
.fc .c { font-size: 12px; font-weight: 600; color: var(--accent-text); }
.fc .n { font-size: 15px; font-weight: 700; }
.fc .d { font-size: 13px; color: var(--text-2); line-height: 1.6; }
.flow-head { margin-bottom: 20px; }
.flow-head .code { display: inline-block; font-weight: 700; font-size: 13px; background: var(--glass-tint); color: var(--accent-text); border-radius: 999px; padding: 3px 12px; }
.flow-head h2 { font-size: 26px; margin: 10px 0 6px; text-wrap: balance; }
.flow-head .intro { font-size: 15px; line-height: 1.85; color: var(--text-2); margin: 0 0 12px; max-width: 80ch; }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin: 0; }
.facts div { background: var(--surface); border-radius: 16px; padding: 10px 14px; min-width: 0; box-shadow: var(--shadow-1); }
.facts dt { font-size: 12px; color: var(--text-3); margin-bottom: 2px; font-weight: 600; }
.facts dd { margin: 0; font-size: 14px; line-height: 1.7; }
.boards { display: flex; flex-direction: column; gap: 28px; }
.step { font-size: 13px; color: var(--text-2); margin: 0 4px 8px; font-weight: 500; }
.prevnext { display: flex; justify-content: space-between; gap: 12px; margin-top: 32px; flex-wrap: wrap; }
.pn { font-size: 14px; background: var(--surface); border-radius: 999px; padding: 10px 16px; text-decoration: none; box-shadow: var(--shadow-1); }
.fit { width: 100%; margin: 0 auto; overflow: hidden; }
.fit.k-mob { max-width: 880px; } .fit.k-desk { max-width: 1144px; } .fit.k-tab { max-width: 1256px; }
.board { background: var(--surface); border-radius: 24px; padding: 24px 32px 32px; transform-origin: top right; box-shadow: var(--shadow-1); }
.board.k-mob { width: 880px; } .board.k-desk { width: 1144px; } .board.k-tab { width: 1256px; }
.board-head { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; padding-bottom: 16px; margin-bottom: 24px; border-bottom: 1px solid var(--border); }
.board-head .id { font-size: 13px; font-weight: 700; background: var(--fill-1); border-radius: 999px; padding: 2px 10px; }
.board-head .name { font-size: 18px; font-weight: 700; }
.board-head .meta { font-size: 13px; color: var(--text-2); margin-inline-start: auto; }
.board-body { display: flex; align-items: flex-start; position: relative; }
.board-body.desk-body { flex-direction: column; gap: 24px; }
.gutter { width: 64px; flex: none; align-self: stretch; position: relative; }
.badge { position: absolute; width: 24px; height: 24px; border-radius: 12px; background: var(--accent-deep); color: #fff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; z-index: 90; box-shadow: 0 0 0 2px var(--surface); }
.leader { position: absolute; height: 1px; background: var(--accent-deep); opacity: .5; }
.notes { width: 339px; flex: none; display: flex; flex-direction: column; gap: 12px; }
.notes.cols { width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; }
.note { background: var(--bg); border-radius: 16px; padding: 12px 14px; }
.note h3 { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; margin: 0 0 6px; }
.note h3 .n { width: 22px; height: 22px; border-radius: 11px; background: var(--accent-deep); color: #fff; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.note p { margin: 0; font-size: 13px; line-height: 1.75; }
.note .tag { display: inline-block; margin-top: 6px; margin-inline-end: 6px; font-size: 12px; font-weight: 600; color: var(--warn); background: var(--warn-bg); border-radius: 999px; padding: 1px 9px; }
.narrow { display: none; margin: 12px 0 0; font-size: 13px; color: var(--text-2); }
@media (max-width: 700px) { .narrow { display: block; } }

"""
