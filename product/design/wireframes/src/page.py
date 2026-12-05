# Page shell: CSS, router, board layout script and the home (index) view.
from wf import render_flow, fa_markup

CSS = r"""
:root{--canvas:#EEEEF0;--paper:#FFFFFF;--ink:#1C1C1E;--ink-2:#636366;--ink-3:#8E8E93;--line:#C7C7CC;--line-2:#E5E5EA;--fill:#F2F2F7;--fill-2:#D1D1D6;--primary:#3A3A3C;--note:#48484A;--hl:#FFFFFF;color-scheme:light}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--canvas);color:var(--ink);font-family:"Vazirmatn",Tahoma,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}
.topbar{position:sticky;top:0;z-index:20;background:rgba(238,238,240,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line-2)}
.topbar-in{max-width:1144px;margin:0 auto;display:flex;align-items:center;gap:12px;padding-block:10px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.topbar .home-link{font-weight:700;font-size:15px;text-decoration:none;white-space:nowrap}
.topbar select{margin-inline-start:auto;font:inherit;font-size:14px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--paper);max-width:62vw;color:var(--ink)}
.page{max-width:1144px;margin:0 auto;padding-block:24px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
/* home */
.hero h1{font-size:24px;margin:0 0 6px}
.hero p{font-size:15px;line-height:1.8;color:var(--ink-2);margin:0 0 8px;max-width:72ch}
.legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin:20px 0 28px}
.legend .lg{background:var(--paper);border:1px solid var(--line-2);border-radius:12px;padding:14px 16px}
.legend h3{font-size:15px;margin:0 0 6px}
.legend p,.legend li{font-size:13px;line-height:1.8;margin:0;color:var(--ink)}
.legend ul{margin:0;padding-inline-start:18px}
.role{margin-top:28px}
.role h2{font-size:18px;margin:0 0 4px}
.role .rs{font-size:13px;color:var(--ink-2);margin:0 0 12px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.fc{display:flex;flex-direction:column;gap:4px;background:var(--paper);border:1px solid var(--line-2);border-radius:12px;padding:12px 14px;text-decoration:none;min-width:0}
.fc:hover{border-color:var(--line)}
.fc .c{font-size:12px;font-weight:700;color:var(--ink-2)}
.fc .n{font-size:15px;font-weight:700}
.fc .d{font-size:13px;color:var(--ink-2);line-height:1.6}
/* flow */
.flow-head{margin-bottom:20px}
.flow-head .code{display:inline-block;font-weight:700;font-size:14px;background:var(--paper);border:1px solid var(--line-2);border-radius:6px;padding:2px 10px}
.flow-head h2{font-size:24px;margin:8px 0 6px;text-wrap:balance}
.flow-head .intro{font-size:15px;line-height:1.8;color:var(--ink-2);margin:0 0 12px;max-width:80ch}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:0}
.facts div{background:var(--paper);border:1px solid var(--line-2);border-radius:10px;padding:10px 12px;min-width:0}
.facts dt{font-size:12px;color:var(--ink-2);margin-bottom:2px}
.facts dd{margin:0;font-size:14px;line-height:1.7}
.boards{display:flex;flex-direction:column;gap:28px}
.step{font-size:13px;color:var(--ink-2);margin:0 4px 8px;font-weight:500}
.prevnext{display:flex;justify-content:space-between;gap:12px;margin-top:32px;flex-wrap:wrap}
.pn{font-size:14px;background:var(--paper);border:1px solid var(--line-2);border-radius:10px;padding:10px 14px;text-decoration:none}
/* board */
.fit{width:100%;margin:0 auto;overflow:hidden}
.fit.k-mob{max-width:860px}
.fit.k-desk{max-width:1144px}
.fit.k-tab{max-width:1236px}
.board{background:var(--paper);border:1px solid var(--line-2);border-radius:16px;padding:24px 32px 32px;transform-origin:top right}
.board.k-mob{width:860px}
.board.k-desk{width:1144px}
.board.k-tab{width:1236px}
.phone.tablet{width:768px;height:1024px;border-radius:28px}
.t-wrap{flex:1;display:flex;min-height:0}
.t-rail{width:88px;flex:none;border-inline-start:0;border-left:1px solid var(--line-2);display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:12px}
.t-rail span{width:72px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 0;border-radius:14px;color:var(--ink-3)}
.t-rail span svg{width:24px;height:24px}
.t-rail span small{font-size:11px}
.t-rail span.on{color:var(--ink);background:var(--fill)}
.t-col{flex:1;display:flex;flex-direction:column;min-width:0;align-items:center}
.t-col > *{width:560px;max-width:100%}
.t-col > .p-content{flex:1}
.dev.dark{--paper:#1C1C1E;--ink:#F2F2F7;--ink-2:#AEAEB2;--ink-3:#8E8E93;--line:#545458;--line-2:#3A3A3C;--fill:#2C2C2E;--fill-2:#48484A;--primary:#E5E5EA;--on-primary:#1C1C1E;color:var(--ink);background:var(--paper);color-scheme:dark}
.dev.dark .p-seg span.on{background:#48484A}
.dev.dark .btn.pri{background:#E5E5EA!important;color:#1C1C1E!important}
.dev.dark .btn.sec{background:#2C2C2E!important;color:#F2F2F7!important}
.dev.dark .btn.out{border-color:#636366!important;color:#F2F2F7!important;background:transparent!important}
.dev.dark .btn.plain{color:#F2F2F7!important}
.board-head{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap;padding-bottom:16px;margin-bottom:24px;border-bottom:1px solid var(--line-2)}
.board-head .id{font-size:14px;font-weight:700;background:var(--fill);border-radius:6px;padding:2px 8px}
.board-head .name{font-size:18px;font-weight:700}
.board-head .meta{font-size:13px;color:var(--ink-2);margin-inline-start:auto}
.board-body{display:flex;align-items:flex-start;position:relative}
.board-body.desk-body{flex-direction:column;gap:24px}
.gutter{width:64px;flex:none;align-self:stretch;position:relative}
.badge{position:absolute;width:24px;height:24px;border-radius:12px;background:var(--note);color:#fff;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;z-index:5;box-shadow:0 0 0 2px #fff}
.leader{position:absolute;height:1px;background:var(--note)}
.notes{width:339px;flex:none;display:flex;flex-direction:column;gap:12px}
.notes.cols{width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:start}
.note{border:1px solid var(--line-2);border-radius:12px;padding:12px 14px}
.note h3{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;margin:0 0 6px}
.note h3 .n{width:22px;height:22px;border-radius:11px;background:var(--note);color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.note p{margin:0;font-size:13px;line-height:1.75}
.note .tag{display:inline-block;margin-top:6px;margin-inline-end:6px;font-size:12px;color:var(--ink-2);background:var(--fill);border-radius:4px;padding:1px 6px}
/* ---------------- phone ---------------- */
.phone{width:393px;height:852px;flex:none;border:1px solid var(--line);border-radius:48px;background:var(--paper);overflow:hidden;display:flex;flex-direction:column;position:relative}
.phone.grey{background:var(--fill)}
.ic{display:inline-flex;width:16px;height:16px;flex:none}
.ic svg{width:100%;height:100%}
.p-status{height:54px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 32px;font-size:15px;font-weight:500}
.p-status .icons{display:flex;gap:6px;direction:ltr}
.p-status .icons span{width:18px;height:10px;border:1.5px solid var(--ink);border-radius:3px;display:block}
.p-status .icons span:first-child{width:14px;border-radius:2px}
.p-nav{height:44px;flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 16px;gap:8px}
.p-nav .back{display:flex;align-items:center;gap:4px;font-size:17px;justify-self:start;white-space:nowrap}
.p-nav .back svg{width:11px;height:19px;flex:none}
.p-nav .title{font-size:17px;font-weight:700;white-space:nowrap}
.p-nav .action{font-size:17px;justify-self:end;white-space:nowrap}
.p-nav .action.strong{font-weight:700}
.p-nav .action.dim{color:var(--ink-3)}
.p-large{flex:none;padding:4px 16px 8px}
.p-large .top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.p-large h1{font-size:34px;line-height:41px;font-weight:700;margin:0}
.p-large .right{font-size:15px}
.p-large .sub{font-size:15px;color:var(--ink-2);margin-top:2px}
.p-content{flex:1;display:flex;flex-direction:column;padding:8px 16px 16px;min-height:0;overflow:hidden}
.p-content.nopad{padding:0}
.grow{flex:1;min-height:0}
.hs{display:flex;min-width:0}
.hs.between{justify-content:space-between}
.hs.wrap{flex-wrap:wrap}
.vs{display:flex;flex-direction:column;min-width:0}
.t-body{font-size:17px;line-height:1.55}
.t-sub{font-size:15px;line-height:1.6;color:var(--ink-2)}
.t-foot{font-size:13px;line-height:1.6;color:var(--ink-2)}
.t-cap{font-size:12px;line-height:1.5;color:var(--ink-2)}
.t-head{font-size:17px;font-weight:700;line-height:1.4}
.t-t3{font-size:20px;font-weight:700;line-height:1.35}
.t-t2{font-size:22px;font-weight:700;line-height:1.3}
.t-t1{font-size:28px;font-weight:700;line-height:1.25}
.t-num{font-size:34px;font-weight:700;line-height:1.2}
.t-center{text-align:center}
.p-sync{display:flex;align-items:center;gap:8px;min-height:36px;padding:0 12px;border-radius:10px;background:var(--fill);font-size:13px;flex:none}
.p-sync .t{flex:1}
.p-sync .link{font-weight:700;text-decoration:underline;text-underline-offset:3px}
.p-sync.err{background:var(--paper);border:1.5px solid var(--ink)}
.p-banner{display:flex;gap:10px;padding:12px;border-radius:12px;background:var(--fill);flex:none}
.p-banner .b{flex:1;min-width:0}
.p-banner .h{font-size:15px;font-weight:700;line-height:1.5}
.p-banner .t{font-size:13px;line-height:1.6;color:var(--ink-2);margin-top:2px}
.p-banner .acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.p-banner.crit{background:var(--paper);border:2px solid var(--ink)}
.p-banner.crit > .ic{color:var(--ink)}
.p-banner.warn{background:var(--paper);border:1.5px dashed var(--ink-2)}
.p-banner > .ic{margin-top:3px;width:18px;height:18px}
.p-sect{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;color:var(--ink-2);padding:0 16px;margin-bottom:-8px;flex:none}
.p-sect .r{font-size:13px}
.p-group{background:var(--paper);border:1px solid var(--line-2);border-radius:12px;overflow:hidden;flex:none}
.p-group.flat{border:none;border-radius:0}
.p-row{display:flex;align-items:center;gap:12px;min-height:44px;padding:10px 16px;position:relative}
.p-row + .p-row::before{content:"";position:absolute;top:0;left:0;right:16px;height:1px;background:var(--line-2)}
.p-row .lead{flex:none;display:flex;align-items:center;justify-content:center;min-width:28px}
.p-row .lead .ic{width:20px;height:20px}
.p-row .main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.p-row .tt{font-size:17px;line-height:1.4;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.p-row .sub{font-size:13px;line-height:1.5;color:var(--ink-2)}
.p-row .val{font-size:15px;color:var(--ink-2);text-align:left;flex:none;white-space:nowrap}
.p-row .chev{width:8px;height:14px;color:var(--ink-3);flex:none;display:flex}
.p-row .chev svg{width:8px;height:14px}
.p-row .tag{font-size:12px;border:1px solid var(--line);border-radius:4px;padding:0 6px;color:var(--ink-2);line-height:1.6}
.p-row.sel{background:var(--fill)}
.p-row.strong .tt{font-weight:700}
.p-row .radio{width:22px;height:22px;border-radius:11px;border:1.5px solid var(--line);flex:none}
.p-row .radio.on{border:7px solid var(--ink)}
.p-card{background:var(--paper);border:1px solid var(--line-2);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;flex:none}
.p-card.hero{border:2px solid var(--ink)}
.narrow{display:none;margin:12px 0 0;font-size:13px;color:var(--ink-2)}
@media (max-width:700px){.narrow{display:block}}
.p-card.soft{background:var(--fill);border-color:var(--fill)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:44px;padding:0 18px;border-radius:12px;font-size:17px;font-weight:700;white-space:nowrap;flex:none}
.btn.full{width:100%;display:flex}
.btn.lg{height:50px}
.btn.sm{height:34px;padding:0 14px;font-size:15px;border-radius:10px}
.lnk{text-decoration:underline;text-underline-offset:3px;font-weight:600;color:var(--ink)}
.btn.pri{background:var(--primary);color:var(--on-primary,#fff)}
.btn.sec{background:var(--fill);color:var(--ink)}
.btn.out{border:1.5px solid var(--line);color:var(--ink)}
.btn.plain{color:var(--ink);font-weight:500;text-decoration:underline;text-underline-offset:4px}
.btn.dest{background:var(--paper);color:var(--ink);border:1.5px solid var(--ink)}
.btn.off{background:var(--fill);color:var(--ink-3)}
.btn .ic{width:16px;height:16px}
.p-cta{flex:none;display:flex;flex-direction:column;gap:6px;padding-top:8px}
.cta-sub{font-size:13px;color:var(--ink-2);text-align:center}
.p-field{display:flex;flex-direction:column;gap:8px;flex:none}
.p-field .label{display:flex;align-items:baseline;gap:8px;font-size:15px;font-weight:700}
.p-field .label small{font-size:13px;font-weight:400;color:var(--ink-2)}
.input{height:48px;border:1px solid var(--line);border-radius:12px;display:flex;align-items:center;padding:0 14px;font-size:17px}
.input.big{height:56px;font-size:24px;font-weight:700}
.input.multi{align-items:flex-start;padding-top:12px;font-size:17px;font-weight:400;line-height:1.5}
.input.focus{border:2px solid var(--ink);padding:0 13px}
.input.multi.focus{padding-top:11px}
.input.err{border:2px solid var(--ink);border-style:dashed}
.input .caret{width:2px;height:26px;background:var(--ink);margin-inline-start:2px;flex:none}
.input .ph{color:var(--ink-3);font-weight:400;font-size:17px}
.helper{display:flex;gap:16px;font-size:13px;color:var(--ink-2);flex-wrap:wrap}
.ferr,.fwarn{display:flex;gap:6px;align-items:flex-start;font-size:13px;font-weight:700;line-height:1.6}
.ferr .ic,.fwarn .ic{margin-top:2px}
.ask{border:1.5px solid var(--ink);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px}
.ask .q{display:flex;gap:8px;font-size:15px;line-height:1.6;font-weight:500}
.ask .q .ic{margin-top:3px}
.ask .acts{display:flex;gap:8px;flex-wrap:wrap}
.p-seg{display:flex;background:var(--fill);border-radius:9px;padding:2px;flex:none}
.p-seg span{flex:1;text-align:center;font-size:13px;font-weight:500;height:32px;display:flex;align-items:center;justify-content:center;border-radius:7px;white-space:nowrap}
.p-seg span.on{background:var(--paper);box-shadow:0 1px 3px rgba(0,0,0,.12);font-weight:700}
.chip{height:34px;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border:1px solid var(--line);border-radius:17px;font-size:14px;white-space:nowrap;flex:none}
.chip.on{background:var(--primary);color:var(--on-primary,#fff);border-color:var(--primary)}
.p-prog{display:flex;flex-direction:column;gap:8px;flex:none}
.p-prog .row{display:flex;justify-content:space-between;font-size:13px;color:var(--ink-2)}
.p-prog .bar{height:4px;border-radius:2px;background:var(--line-2);overflow:hidden}
.p-prog .bar i{display:block;height:100%;background:var(--primary)}
.p-stat{border:1px solid var(--line-2);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}
.p-stat .l{font-size:13px;color:var(--ink-2)}
.p-stat .v{font-size:20px;font-weight:700;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.p-stat .s{font-size:12px;color:var(--ink-2);line-height:1.5}
.p-stat .tag{font-size:11px;font-weight:500;border:1px solid var(--line);border-radius:4px;padding:0 5px;color:var(--ink-2)}
.p-stat.na .v{font-size:15px;color:var(--ink-2)}
.p-grid{display:grid;flex:none}
.p-chart{border:1px solid var(--line-2);border-radius:12px;padding:10px 12px;flex:none}
.p-chart .cl{font-size:13px;color:var(--ink-2);margin-bottom:6px}
.p-chart svg{width:100%;display:block;border-bottom:1px solid var(--line);border-left:1px solid var(--line)}
.p-chart svg polyline{fill:none;stroke:var(--ink-2);stroke-width:2;vector-effect:non-scaling-stroke}
.p-chart svg rect{fill:var(--fill-2)}
.p-chart svg .th{stroke:var(--ink);stroke-dasharray:1 3;stroke-linecap:round;stroke-width:1;vector-effect:non-scaling-stroke}
.p-chart svg .band{fill:var(--fill-2);stroke:none}
.p-chart svg polyline.fc{stroke-dasharray:6 4}
.p-chart svg polyline.sc{stroke:var(--ink);stroke-width:2.5}
.p-chart svg .now{stroke:var(--ink-3);stroke-width:1;vector-effect:non-scaling-stroke}
.p-chart .cnote{font-size:12px;color:var(--ink-2);margin-top:6px}
.p-photo{height:84px;border:1.5px dashed var(--line);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13px;color:var(--ink-2);flex:none}
.p-photo .ic{width:22px;height:22px}
.p-table{border:1px solid var(--line-2);border-radius:12px;overflow:hidden;flex:none}
.p-table .th{display:grid;font-size:12px;color:var(--ink-2);padding:8px 12px;background:var(--fill);gap:6px}
.p-table .tr{padding:10px 12px;border-top:1px solid var(--line-2)}
.p-table .cells{display:grid;gap:6px;font-size:15px;align-items:center}
.p-table .cells span{min-width:0}
.p-table .trsub{font-size:12px;color:var(--ink-2);margin-top:4px;line-height:1.5}
.p-table .tr.sel{background:var(--fill)}
.pill{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:500;border:1px solid var(--line);border-radius:10px;padding:0 8px;line-height:20px;white-space:nowrap;color:var(--ink-2)}
.pill.crit{border:1.5px solid var(--ink);color:var(--ink);font-weight:700}
.pill.crit svg{width:12px;height:12px}
.pill.dark{background:var(--primary);color:var(--on-primary,#fff);border-color:var(--primary)}
.pill.dash{border-style:dashed}
.p-div{height:1px;background:var(--line-2);flex:none}
.p-tabs{flex:none;border-top:1px solid var(--line-2);background:var(--paper)}
.p-tabs .items{height:49px;display:grid;grid-template-columns:repeat(4,1fr)}
.p-tabs .items span{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:var(--ink-3);position:relative}
.p-tabs .items span svg{width:24px;height:24px}
.p-tabs .items span small{font-size:10px;font-weight:500}
.p-tabs .items span.on{color:var(--ink)}
.p-tabs .items span em{position:absolute;top:2px;left:calc(50% + 6px);font-style:normal;background:var(--primary);color:#fff;font-size:11px;border-radius:9px;min-width:18px;height:18px;padding:0 5px;display:flex;align-items:center;justify-content:center}
.p-tabs .hi{height:34px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px}
.p-tabs .hi i,.p-home i{width:134px;height:5px;border-radius:3px;background:var(--ink);display:block}
.p-home{height:34px;flex:none;display:flex;align-items:center;justify-content:center}
.p-home.kb{background:var(--fill-2)}
.p-kb{flex:none;background:var(--fill-2)}
.p-kb.num{height:216px;padding:6px 6px 0;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:46px;gap:6px;direction:ltr}
.p-kb.num span{background:var(--paper);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--ink-2)}
.p-kb.num span.alt{background:transparent}
.p-kb.text{height:262px;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--ink-2)}
.p-overlay{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;z-index:3}
.p-overlay.dim{background:rgba(0,0,0,.32)}
.p-overlay.center{justify-content:center;align-items:center}
.p-sheet{background:var(--paper);border-radius:16px 16px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -1px 0 var(--line-2)}
.p-sheet .grab{width:36px;height:5px;border-radius:3px;background:var(--fill-2);margin:6px auto 0;flex:none}
.p-sheet .sh-head{height:56px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 16px;flex:none}
.p-sheet .sh-head .h{font-size:17px;font-weight:700}
.p-sheet .sh-head .x{font-size:17px;justify-self:start}
.p-sheet .sh-head .d{font-size:17px;font-weight:700;justify-self:end}
.p-sheet .sh-body{flex:1;display:flex;flex-direction:column;gap:16px;padding:0 16px 16px;min-height:0;overflow:hidden}
.p-alert{width:290px;background:var(--paper);border-radius:14px;overflow:hidden;align-self:center;margin:auto}
.p-alert .ab{padding:20px 16px 16px;text-align:center}
.p-alert .h{font-size:17px;font-weight:700;margin-bottom:4px}
.p-alert .m{font-size:13px;line-height:1.6}
.p-alert .abtns{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--line-2)}
.p-alert .abtns span{height:44px;display:flex;align-items:center;justify-content:center;font-size:17px}
.p-alert .abtns span + span{border-right:1px solid var(--line-2)}
.p-alert.vert .abtns{grid-template-columns:1fr}
.p-alert.vert .abtns span + span{border-right:none;border-top:1px solid var(--line-2)}
.p-alert .abtns .b{font-weight:700}
.p-toast{margin:0 16px 8px;background:var(--primary);color:var(--on-primary,#fff);border-radius:12px;min-height:48px;display:flex;align-items:center;gap:12px;padding:0 16px;font-size:15px;flex:none}
.p-toast span:first-child{flex:1}
.p-toast .a{font-weight:700;text-decoration:underline;text-underline-offset:3px}
.fullcrit{flex:1;display:flex;flex-direction:column;padding:24px 20px 16px;gap:16px;background:var(--paper)}
.bigicon{width:64px;height:64px;border-radius:32px;border:2.5px solid var(--ink);display:flex;align-items:center;justify-content:center;flex:none}
.bigicon .ic{width:30px;height:30px}
.otp{display:flex;gap:10px;direction:ltr;justify-content:center}
.otp span{width:52px;height:60px;border:1px solid var(--line);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700}
.otp span.focus{border:2px solid var(--ink)}
.dots3{display:flex;gap:8px;justify-content:center}
.dots3 i{width:8px;height:8px;border-radius:4px;background:var(--fill-2)}
.dots3 i.on{background:var(--ink)}
.illus{border:1.5px dashed var(--line);border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--ink-3);flex:none}
.avatar{width:40px;height:40px;border-radius:20px;background:var(--fill-2);display:block}
.avatar.lg{width:64px;height:64px;border-radius:32px;flex:none}
.switch{width:51px;height:31px;border-radius:16px;background:var(--line);position:relative;flex:none;display:block}
.switch::after{content:"";position:absolute;top:2px;right:2px;width:27px;height:27px;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.switch.on{background:var(--primary)}
.switch.on::after{right:auto;left:2px}
.pill svg{width:12px;height:12px}
.p-search{height:36px;border-radius:10px;background:var(--fill);display:flex;align-items:center;gap:6px;padding:0 10px;font-size:17px;color:var(--ink-3);flex:none}
.p-search svg{width:16px;height:16px}
.hs.scrollx{overflow:hidden;flex-wrap:nowrap}
.chip.dis{border-style:dashed;color:var(--ink-3)}
.p-foot{flex:none;padding:0 16px 8px;background:var(--paper);border-top:1px solid var(--line-2)}
.vs.fill{flex:1;min-width:0}
.wheel{display:flex;justify-content:center;align-items:center;gap:8px;direction:ltr;background:var(--fill);border-radius:12px;padding:8px 0}
.wcol{display:flex;flex-direction:column;align-items:center;width:88px}
.wcol span{height:40px;display:flex;align-items:center;font-size:17px;color:var(--ink-3)}
.wcol span.on{font-size:22px;font-weight:700;color:var(--ink);background:var(--paper);border-radius:8px;width:100%;justify-content:center}
.wheel .colon{font-size:22px;font-weight:700}
.bubble{align-self:flex-start;max-width:290px;background:var(--fill);border-radius:18px;padding:10px 14px;font-size:15px;line-height:1.7}
.ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}
.input.dirltr{direction:ltr}
.p-content > .chip,.sh-body > .chip,.vs > .chip{align-self:flex-start}
.cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cmp > div{border:1px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:4px;min-width:0}
.cmp > div.on{border:2px solid var(--ink)}
/* ---------------- desktop ---------------- */
.dwrap{width:1080px;height:675px;flex:none;position:relative}
.desk{width:1440px;height:900px;transform:scale(.75);transform-origin:top right;position:absolute;top:0;right:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--paper);display:flex;flex-direction:column;font-size:15px}
.d-chrome{height:40px;flex:none;background:var(--fill);border-bottom:1px solid var(--line-2);display:flex;align-items:center;gap:16px;padding:0 16px;direction:ltr}
.d-chrome .dots{display:flex;gap:8px}
.d-chrome .dots i{width:12px;height:12px;border-radius:6px;background:var(--fill-2);display:block}
.d-chrome .url{margin:0 auto;background:var(--paper);border-radius:8px;height:26px;width:420px;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--ink-2)}
.d-body{flex:1;display:flex;min-height:0}
.d-side{width:256px;flex:none;border-left:1px solid var(--line-2);padding:20px 16px;display:flex;flex-direction:column;gap:2px;background:var(--paper)}
.d-side .brand{font-size:20px;font-weight:700;padding:0 12px 12px}
.d-side .farm{display:flex;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:10px;height:40px;padding:0 12px;font-size:15px;margin-bottom:12px}
.d-side .farm .ic{width:12px;height:12px}
.d-side .si{height:40px;display:flex;align-items:center;padding:0 12px;border-radius:8px;font-size:15px}
.d-side .si.on{background:var(--fill);font-weight:700}
.d-side .sg{font-size:12px;color:var(--ink-2);padding:14px 12px 4px}
.d-main{flex:1;min-width:0;padding:28px 32px;display:flex;flex-direction:column;gap:20px;overflow:hidden;background:var(--paper)}
.d-top{display:flex;align-items:flex-start;gap:16px}
.d-top > div:first-child{flex:1}
.d-top h1{font-size:26px;margin:0;line-height:1.3}
.d-top .s{font-size:14px;color:var(--ink-2);margin-top:4px}
.d-top .acts{display:flex;gap:8px}
.d-top .btn,.d-panel .btn,.d-modal .btn,.d-main .btn{height:40px;font-size:15px;border-radius:10px;padding:0 16px}
.d-top .btn.sm,.d-main .btn.sm{height:32px;font-size:14px;padding:0 12px}
.d-row{display:grid;align-items:start}
.d-panel{border:1px solid var(--line-2);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;min-width:0}
.d-panel .ph{display:flex;justify-content:space-between;align-items:baseline;font-size:16px;font-weight:700}
.d-panel .ph span:last-child{font-weight:400}
.d-panel.hero{border:2px solid var(--ink)}
.d-panel.soft{background:var(--fill);border-color:var(--fill)}
.d-table{border:1px solid var(--line-2);border-radius:12px;overflow:hidden}
.dth{display:grid;gap:12px;background:var(--fill);font-size:13px;color:var(--ink-2);padding:10px 16px}
.dtr{display:grid;gap:12px;padding:8px 16px;min-height:48px;align-items:center;border-top:1px solid var(--line-2);font-size:15px}
.dtr span{min-width:0}
.dtr.sel{background:var(--fill)}
.dtr.bold{font-weight:700}
.dtr.soft{color:var(--ink-3)}
.vs > .pill{align-self:flex-start}
.dcell{display:flex;align-items:center;height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-weight:500}
.dcell.focus{border:2px solid var(--ink);padding:0 9px}
.dcell.err{border:2px dashed var(--ink)}
.dcell i{width:2px;height:18px;background:var(--ink);margin-inline-start:2px}
.d-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.d-field .l{font-size:14px;font-weight:700}
.d-field .in{height:40px;border:1px solid var(--line);border-radius:10px;display:flex;align-items:center;padding:0 12px;font-size:15px}
.d-field .in.focus{border:2px solid var(--ink);padding:0 11px}
.d-field .in .ph{color:var(--ink-3)}
.d-field .h{font-size:13px;color:var(--ink-2)}
.d-overlay{position:absolute;inset:40px 0 0 0;display:flex;align-items:center;justify-content:center;z-index:4}
.d-overlay.dim{background:rgba(0,0,0,.3)}
.d-modal{background:var(--paper);border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,.18);overflow:hidden}
.d-modal .mh{font-size:20px;font-weight:700;padding:20px 24px 8px}
.d-modal .mbody{padding:8px 24px 16px;display:flex;flex-direction:column;gap:14px;font-size:15px;line-height:1.7}
.d-modal .mb{display:flex;gap:8px;justify-content:flex-start;padding:16px 24px;border-top:1px solid var(--line-2)}
.kv{display:flex;justify-content:space-between;gap:12px;font-size:15px}
.kv span:first-child{color:var(--ink-2)}
.desk .p-banner .h{font-size:15px}
.desk .p-stat .v{font-size:24px}
.desk .p-chart svg{height:150px}
"""

JS = r"""
(function(){
  var FA='۰۱۲۳۴۵۶۷۸۹';
  function fa(n){return String(n).replace(/\d/g,function(d){return FA[d];});}
  function fit(f){
    var b=f.querySelector('.board');
    var s=Math.min(1,f.clientWidth/b.offsetWidth);
    b.style.transform=s<1?'scale('+s+')':'';
    var step=f.querySelector('.step');
    f.style.height=(b.offsetHeight*s+(step?step.offsetHeight+8:0))+'px';
    return s;
  }
  function badgesMob(b,s){
    var g=b.querySelector('.gutter'); g.innerHTML='';
    var gr=g.getBoundingClientRect();
    var items=[].map.call(b.querySelectorAll('.dev [data-note]'),function(el){
      var r=el.getBoundingClientRect();
      return {n:+el.getAttribute('data-note'),y:(r.top+r.height/2-gr.top)/s};
    }).sort(function(a,c){return a.y-c.y;});
    var last=-1e9;
    items.forEach(function(it){
      var y=Math.max(it.y,last+30); last=y;
      var d=document.createElement('div'); d.className='badge'; d.textContent=fa(it.n);
      d.style.top=(y-12)+'px'; d.style.left='8px'; d.dataset.off=Math.round(y-it.y); g.appendChild(d);
      var l=document.createElement('div'); l.className='leader'; l.style.top=y+'px'; l.style.left='32px'; l.style.width=(g.offsetWidth-32)+'px'; g.appendChild(l);
    });
  }
  function badgesDesk(b,s){
    var body=b.querySelector('.board-body');
    [].forEach.call(body.querySelectorAll(':scope > .badge'),function(x){x.remove();});
    var br=body.getBoundingClientRect();
    var placed=[];
    var all=[].slice.call(b.querySelectorAll('.dev [data-note]'));
    all.forEach(function(el){
      var r=el.getBoundingClientRect();
      var x=(br.right-r.right)/s-28, y=(r.top-br.top)/s-10;
      var hit=all.some(function(o){
        if(o===el||o.contains(el)||el.contains(o)) return false;
        var q=o.getBoundingClientRect(), qx0=(br.right-q.right)/s, qx1=(br.right-q.left)/s, qy0=(q.top-br.top)/s, qy1=(q.bottom-br.top)/s;
        return x<qx1&&x+24>qx0&&y<qy1&&y+24>qy0;
      });
      if(hit) x+=16;
      placed.forEach(function(p){ if(Math.abs(p.x-x)<26&&Math.abs(p.y-y)<26){ x=p.x+28; } });
      placed.push({x:x,y:y});
      var d=document.createElement('div'); d.className='badge'; d.textContent=fa(el.getAttribute('data-note'));
      d.style.top=y+'px'; d.style.right=x+'px'; body.appendChild(d);
    });
  }
  function layout(root){
    [].forEach.call(root.querySelectorAll('.fit'),function(f){
      var s=fit(f); var b=f.querySelector('.board');
      if(b.classList.contains('k-desk')) badgesDesk(b,s); else badgesMob(b,s);
    });
  }
  var sel=document.getElementById('flowsel');
  function route(){
    var h=(location.hash||'').slice(1)||'home';
    var target=document.getElementById('f-'+h)||document.getElementById('f-home');
    [].forEach.call(document.querySelectorAll('.flow'),function(s){s.hidden=(s!==target);});
    if(sel) sel.value=target.id.slice(2);
    window.scrollTo(0,0);
    layout(target);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){layout(target);});
  }
  if(sel) sel.addEventListener('change',function(){location.hash=sel.value;});
  window.addEventListener('hashchange',route);
  window.addEventListener('resize',function(){var t=document.querySelector('.flow:not([hidden])'); if(t) layout(t);});
  route();
})();
"""

def build(groups, legend_html, hero_html, out):
    flows = [f for g in groups for f in g['flows']]
    secs = ''
    for i, f in enumerate(flows):
        secs += render_flow(f, flows[i - 1] if i else None, flows[i + 1] if i + 1 < len(flows) else None)
    # home
    roles = ''
    for g in groups:
        cards = ''.join(f'<a class="fc" href="#{f.code}"><span class="c">{f.label} | {len(f.boards)} صفحه</span><span class="n">{f.name}</span><span class="d">{f.goal}</span></a>' for f in g['flows'])
        roles += f'<div class="role"><h2>{g["title"]}</h2><p class="rs">{g["sub"]}</p><div class="cards">{cards}</div></div>'
    total = sum(len(f.boards) for f in flows)
    home = f'<section class="flow" id="f-home" hidden>{hero_html.replace("{TOTAL}", str(total)).replace("{FLOWS}", str(len(flows)))}{legend_html}{roles}</section>'
    opts = '<option value="home">فهرست همه مسیرها</option>' + ''.join(
        f'<optgroup label="{g["title"]}">' + ''.join(f'<option value="{f.code}">{f.label}: {f.name}</option>' for f in g['flows']) + '</optgroup>' for g in groups)
    body = (f'<header class="topbar"><div class="topbar-in"><a class="home-link" href="#home">وایرفریم آبزیار</a>'
            f'<select id="flowsel" aria-label="مسیر">{opts}</select></div></header><div class="page">{home}{secs}</div>')
    body = fa_markup(body)
    doc = ('<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">'
           '<meta name="viewport" content="width=device-width, initial-scale=1"><title>وایرفریم آبزیار</title>'
           '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
           '<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700&display=swap" rel="stylesheet">'
           f'<style>{CSS}</style></head><body>{body}<script>{JS}</script></body></html>')
    open(out, 'w', encoding='utf-8').write(doc)
    return total
