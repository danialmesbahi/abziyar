// ---- variables, styles, paints
const varByName = {};
for (const col of await figma.variables.getLocalVariableCollectionsAsync()) for (const id of col.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); varByName[col.name + "/" + v.name] = v; }
const vb = (col, name) => { const v = varByName[col + "/" + name]; if (!v) throw new Error("no variable " + col + "/" + name); return v; };
const paintV = v => figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", v);
const W = n => paintV(vb("Wireframe", n)); const A = W; const CD = n => paintV(vb("Color Day", n)); const D = CD;
const LY = n => vb("Layout", n);
const STY = Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s => [s.name, s]));
for (const s of Object.values(STY)) await figma.loadFontAsync(s.fontName);
const bindRadius = (n, v) => { for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) n.setBoundVariable(k, v); };
const loadT = async t => { for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); };
const fa = n => String(n).replace(/[0-9]/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
// ---- nodes
async function tx(text, style, color, o = {}) { const t = figma.createText(); await t.setTextStyleIdAsync(STY[style].id); t.characters = text; t.textAlignHorizontal = o.align || "RIGHT"; t.fills = [W(color)]; if (o.name) t.name = o.name; t.textAutoResize = o.width ? "HEIGHT" : "WIDTH_AND_HEIGHT"; if (o.width) t.resize(o.width, t.height); return t; }
async function txp(text, style, paint, o = {}) { const t = await tx(text, style, "wf/ink", o); t.fills = [paint]; return t; }
function fr(name, dir, gap, o = {}) {
  const f = figma.createFrame(); f.name = name; f.fills = o.fill ? [W(o.fill)] : [];
  if (dir) { f.layoutMode = dir; f.itemSpacing = gap || 0; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; }
  if (o.stroke) { f.strokes = [W(o.stroke)]; f.strokeWeight = o.sw || 1; if (o.dash) f.dashPattern = o.dash; }
  if (o.radius) bindRadius(f, LY(o.radius));
  if (o.pad) { const [t, r, b, l] = o.pad.length === 2 ? [o.pad[0], o.pad[1], o.pad[0], o.pad[1]] : o.pad; f.paddingTop = t; f.paddingRight = r; f.paddingBottom = b; f.paddingLeft = l; }
  if (o.w || o.h) { f.resize(o.w || f.width, o.h || f.height); if (o.w && dir) { if (dir === "HORIZONTAL") f.primaryAxisSizingMode = "FIXED"; else f.counterAxisSizingMode = "FIXED"; } if (o.h && dir) { if (dir === "VERTICAL") f.primaryAxisSizingMode = "FIXED"; else f.counterAxisSizingMode = "FIXED"; } }
  if (dir === "VERTICAL") f.counterAxisAlignItems = o.cross || "MAX"; else if (dir) f.counterAxisAlignItems = o.cross || "CENTER";
  if (o.main) f.primaryAxisAlignItems = o.main; f.clipsContent = false; return f;
}
const pad = (n, t, r, b, l) => { n.paddingTop = t; n.paddingRight = r ?? t; n.paddingBottom = b ?? t; n.paddingLeft = l ?? r ?? t; };
const add = (parent, child, sizing) => { parent.appendChild(child); if (sizing) { const [h, v] = sizing.split("/"); if (h) child.layoutSizingHorizontal = h; if (v) child.layoutSizingVertical = v; } return child; };
const addRTL = (row, kids, sizing) => { for (const k of kids.slice().reverse()) add(row, k, sizing); return row; };
const keyOf = (node, prefix) => Object.keys(node.componentProperties || node.componentPropertyDefinitions).find(k => k === prefix || k.startsWith(prefix + "#"));
async function inst(id, variant, props) { let n = await figma.getNodeByIdAsync(id); if (n.type === "COMPONENT_SET") n = variant ? n.children.find(c => c.name === variant) : n.defaultVariant; if (!n) throw new Error("no variant " + variant + " in " + id); const i = n.createInstance();
  if (props) { const upd = {}; for (const [p, v] of Object.entries(props)) { const k = keyOf(i, p); if (!k) throw new Error("no prop " + p + " on " + n.name); upd[k] = v; } i.setProperties(upd); } return i; }
const VI = inst;
async function setText(node, name, value) { const t = node.findOne(n => n.type === "TEXT" && n.name === name); if (!t) throw new Error("no text " + name + " in " + node.name); await loadT(t); t.characters = value; return t; }
// ---- kit ids
const KIT = await figma.getNodeByIdAsync("19:4255");
const ICONS = Object.fromEntries(KIT.children.filter(n => n.type === "COMPONENT" && n.name.startsWith("Icon/")).map(n => [n.name.slice(5), n.id]));
async function icon(name, paint) { const c = await figma.getNodeByIdAsync(ICONS[name]); const i = c.createInstance(); if (paint) for (const v of i.findAll(n => "strokes" in n && n.strokes.length)) v.strokes = [paint]; i.name = "Icon/" + name; return i; }
const C = { label: "19:4371", marker: "19:4382", note: "19:4384", arrow: "19:4405", aStatus: "19:4418", gesture: "19:4419", iStatus: "19:4421", iHome: "19:4427", titleBar: "19:4429", topA: "19:4437", navI: "19:4463", webHeader: "19:4464",
  bottomNav: "20:4561", tabI: "20:4630", rail: "20:4715", side: "20:4808", strip: "20:4827", badge: "20:4852", button: "20:4897",
  numeric: "21:4975", keypad: "21:4976", progress: "21:5041", listRow: "21:5054", round: "21:5111", radio: "21:5119", checkbox: "21:5128", sw: "21:5137", inlineQ: "21:5138",
  sheetHeader: "22:5162", dialog: "22:5179", banner: "22:5198", snackbar: "22:5199", iosBanner: "22:5203", critical: "22:5209", stateBlock: "22:5240", grid: "22:5308" };
// ---- flow layout
const FLOW = await figma.getNodeByIdAsync("23:5954");
const COLW = 760, GAPX = 140, FM = 120;
const colRight = i => FLOW.width - FM - i * (COLW + GAPX);
async function phone(platform, name, o = {}) {
  const w = platform === "ios" ? 393 : 360, h = o.h || (platform === "ios" ? 852 : 800);
  const f = figma.createFrame(); f.name = name; f.resize(w, h); f.layoutMode = "VERTICAL"; f.primaryAxisSizingMode = "FIXED"; f.counterAxisSizingMode = "FIXED"; f.itemSpacing = 0; f.fills = [A("wf/screen")]; f.clipsContent = true;
  f.strokes = [A("wf/line")]; f.strokeWeight = 1; f.strokesIncludedInLayout = false; bindRadius(f, LY("radius/2xl")); FLOW.appendChild(f);
  const st = platform === "ios" ? await VI(C.iStatus) : await VI(C.aStatus, "Network=" + (o.online ? "Online" : "Offline")); add(f, st, "FILL/");
  if (o.time) st.setProperties({ [keyOf(st, "Time")]: o.time });
  return f;
}
function body(f, o = {}) { const c = fr("Content", "VERTICAL", o.gap ?? 12); c.counterAxisAlignItems = "MAX"; pad(c, o.pt ?? 12, 16, o.pb ?? 12, 16); c.fills = o.fill ? [A(o.fill)] : []; add(f, c, "FILL/"); c.layoutGrow = o.grow === false ? 0 : 1; return c; }
async function finishPhone(f, platform, nav) { if (nav) add(f, nav, "FILL/"); add(f, platform === "ios" ? await VI(C.iHome) : await VI(C.gesture), "FILL/"); }
const spacer = () => { const s = figma.createFrame(); s.name = "Spacer"; s.fills = []; s.resize(10, 1); return s; };
const putIn = (c, kids) => { for (const k of kids) { c.appendChild(k); k.layoutSizingHorizontal = "FILL"; if (k.name === "Spacer") k.layoutGrow = 1; } };
async function noteCard(nt, num) {
  const card = await VI(C.note); const cp = { Title: nt.title, Job: nt.job || "", Data: nt.data || "", Rule: nt.rule || "", Fail: nt.fail || "", "Show data": !!nt.data, "Show rule": !!nt.rule, "Show fail": !!nt.fail }; const up = {}; for (const [k, v] of Object.entries(cp)) up[keyOf(card, k)] = v; card.setProperties(up);
  for (const [p, ln] of [["job", "Line Job"], ["data", "Line Data"], ["rule", "Line Rule"], ["fail", "Line Fail"]]) if (!nt[p]) { const l = card.findOne(n => n.name === ln); if (l) l.visible = false; }
  const mk = card.exposedInstances[0]; mk.setProperties({ [keyOf(mk, "N")]: num }); return card; }
async function placeMarker(f, target, num, nt = {}) { const m = await VI(C.marker, null, { N: num }); FLOW.appendChild(m); const tb = target.absoluteBoundingBox, fb = FLOW.absoluteBoundingBox; const fx = f.absoluteBoundingBox.x - fb.x; m.x = Math.max(fx - 30, tb.x - fb.x - 28) + (nt.dx || 0); m.y = tb.y - fb.y + Math.min(8, tb.height / 2 - 12) + (nt.dy || 0); return m; }
async function block(f, colIdx, y, label, notes, o = {}) {
  const right = o.right ?? colRight(colIdx); f.x = right - f.width; f.y = y;
  const lab = await VI(C.label); const lp = {}; for (const [k, v] of Object.entries(label)) lp[keyOf(lab, k)] = v; lab.setProperties(lp); FLOW.appendChild(lab); lab.x = right - lab.width; lab.y = y - lab.height - 12;
  const col = fr("Notes · " + f.name, "VERTICAL", 12); col.counterAxisAlignItems = "MAX"; FLOW.appendChild(col);
  for (const [i, nt] of notes.entries()) { const num = fa(i + 1); add(col, await noteCard(nt, num)); if (nt.target) await placeMarker(f, nt.target, num, nt); }
  col.x = f.x - 24 - col.width; col.y = y; return { label: lab, notes: col };
}
async function addNote(f, nt) { const col = FLOW.children.find(n => n.name === "Notes · " + f.name); const num = fa(col.children.length + 1); add(col, await noteCard(nt, num)); if (nt.target) await placeMarker(f, nt.target, num, nt); return num; }
async function arrowBetween(fromFrame, toFrame) { const a = await VI(C.arrow, "Direction=Left"); FLOW.appendChild(a); const L = toFrame.x + toFrame.width + 20, Rr = fromFrame.x - 344 - 20; a.resize(Math.max(40, Rr - L), 24); a.x = L; a.y = fromFrame.y + 380; return a; }
// ---- flow content helpers
const LBL = (step, state, device = "اندروید ۳۶۰ در ۸۰۰") => ({ Role: "کارشناس مزرعه", Flow: "ک۲ دور اکسیژن و دمای صبح", Step: step, Device: device, State: state });
async function numField(state, o) { const n = await VI(C.numeric, "State=" + state, { Label: o.label, Unit: o.unit, Prev: o.prev, Thr: o.thr }); if (o.value !== undefined) await setText(n, "Value", o.value); if (o.hideMsg) { const m = n.findOne(x => x.type === "TEXT" && x.name === "Message"); if (m) m.visible = false; } return n; }
const OX = (state, value, prev = "دیروز صبح: ۵٫۲") => numField(state, { label: "اکسیژن محلول", unit: "میلی‌گرم در لیتر", prev, thr: "هشدار زیر ۴٫۰", value });
const TE = (state, value, prev = "دیروز صبح: ۲۸٫۱") => numField(state, { label: "دمای آب", unit: "درجهٔ سانتی‌گراد", prev, thr: "عادی ۲۰ تا ۳۵", value });
function row(kids, gap = 8) { const r = fr("Row", "HORIZONTAL", gap); r.counterAxisAlignItems = "MIN"; addRTL(r, kids); for (const k of kids) k.layoutSizingHorizontal = "FILL"; return r; }
async function timeBtn(t = "الان ۶:۱۰") { const b = fr("Time", "HORIZONTAL", 8, { stroke: "wf/line-strong", radius: "radius/xl", pad: [0, 12], h: 48 }); b.counterAxisSizingMode = "FIXED"; b.counterAxisAlignItems = "CENTER";
  const tt = fr("T", "VERTICAL", 0); tt.counterAxisAlignItems = "MAX"; add(tt, await tx("ساعت اندازه‌گیری", "Caption/Regular", "wf/ink-2")); add(tt, await tx(t, "Body/Small strong", "wf/ink", { name: "Time value" })); addRTL(b, [await icon("clock"), tt]); return b; }
async function pondHead(n, sub = "روز ۴۲ پرورش | ۱٫۲ هکتار") { const g = fr("Pond", "VERTICAL", 0); g.counterAxisAlignItems = "MAX"; add(g, await tx("استخر " + n, "Heading/Display", "wf/ink", { name: "Pond name" })); add(g, await tx(sub, "Caption/Regular", "wf/ink-2")); return g; }
async function topA(title, back = true) { return VI(C.topA, null, { Title: title, "Show back": back }); }
async function strip(state, text) { const s = await VI(C.strip, "State=" + state); if (text) await setText(s, "Text", text); return s; }
async function rcard(state, title, sub) { const c = await VI(C.round, "State=" + state, { Title: title }); if (sub) await setText(c, "Sub", sub); return c; }
async function sl(t) { return tx(t, "Caption/Label", "wf/ink-2"); }
async function sheetOver(f, sheet, o = {}) { const scrim = figma.createRectangle(); scrim.name = "Scrim"; scrim.resize(f.width, f.height); scrim.fills = [A("wf/ink")]; scrim.opacity = 0.4; f.appendChild(scrim); scrim.layoutPositioning = "ABSOLUTE"; scrim.x = 0; scrim.y = 0;
  f.appendChild(sheet); sheet.layoutPositioning = "ABSOLUTE"; sheet.x = 0; sheet.y = f.height - sheet.height - (o.bottom ?? 0); return scrim; }
async function summaryTable2(rows) {
  const wrap = fr("Summary", "VERTICAL", 6); wrap.counterAxisAlignItems = "MAX";
  add(wrap, await tx("اکسیژن به میلی‌گرم در لیتر، دما به درجهٔ سانتی‌گراد", "Caption/Regular", "wf/ink-2", { name: "Units" }), "FILL/");
  const T = fr("Summary table", "VERTICAL", 0, { stroke: "wf/line", radius: "radius/lg", fill: "wf/screen" }); T.clipsContent = true; T.counterAxisAlignItems = "MAX";
  const cols = [["استخر", 76], ["اکسیژن", 62], ["دما", 46], ["ساعت", 42], ["وضعیت در دور", 80]];
  const mk = async (vals, head, alert, queued) => { const r = fr(head ? "Head" : "Pond row", "HORIZONTAL", 0, { fill: head ? "wf/box" : null, h: head ? 32 : 48 }); r.counterAxisSizingMode = "FIXED"; r.counterAxisAlignItems = "CENTER"; pad(r, 0, 8, 0, 4);
    r.strokes = [A("wf/line")]; r.strokeTopWeight = 0; r.strokeLeftWeight = 0; r.strokeRightWeight = 0; r.strokeBottomWeight = 1; const cells = [];
    for (const [i, v] of vals.entries()) { const cl = fr("C", "HORIZONTAL", 3, { w: cols[i][1] }); cl.counterAxisAlignItems = "CENTER";
      if (head) add(cl, await tx(v, "Caption/Label", "wf/ink-2"), "FILL/");
      else if (i === 1 && alert) { const wi = await icon("warning", CD("color/warn")); wi.resize(16, 16); addRTL(cl, [wi, await txp(v, "Body/Small strong", CD("color/warn"))]); }
      else if (i === 0 && queued) { const qi = await icon("queued", A("wf/ink-2")); qi.resize(16, 16); addRTL(cl, [await tx(v, "Body/Small strong", "wf/ink"), qi]); }
      else add(cl, await tx(v, i === 0 ? "Body/Small strong" : "Body/Small", (v === "—" || v.startsWith("اندازه") || v === "مانده") ? "wf/ink-2" : "wf/ink"), "FILL/");
      cells.push(cl); }
    if (!head) cells.push(await icon("forward", A("wf/ink-2"))); else { const sp = figma.createFrame(); sp.fills = []; sp.resize(24, 10); cells.push(sp); }
    addRTL(r, cells); cells[4].layoutSizingHorizontal = "FILL"; return r; };
  add(T, await mk(cols.map(c => c[0]), true), "FILL/"); for (const r of rows) add(T, await mk(r.slice(0, 5), false, r[5], r[6]), "FILL/"); add(wrap, T, "FILL/"); return wrap;
}
const ROUND2 = [["استخر ۱", "۵٫۶", "۲۸٫۴", "۶:۱۰", "ثبت شد"], ["استخر ۲", "۷٫۹", "۲۸٫۹", "۶:۱۲", "ثبت شد"], ["استخر ۳", "۲٫۸", "۲۹٫۱", "۶:۱۴", "ثبت شد", true], ["استخر ۴", "۵٫۰", "۲۸٫۰", "۶:۱۷", "ثبت شد"], ["استخر ۵", "—", "—", "—", "اندازه‌گیری نشد"], ["استخر ۶", "۶٫۲", "۲۸٫۶", "۶:۲۳", "ثبت شد"], ["استخر ۷", "۵٫۸", "۲۸٫۷", "۶:۲۵", "ثبت شد"], ["استخر ۸", "۶٫۰", "۲۸٫۳", "۶:۲۷", "ثبت شد"]];
async function replaceTable(frameId, rows) { const f = await figma.getNodeByIdAsync(frameId); const old = f.findOne(n => n.name === "Summary table" && n.parent.name !== "Summary") || f.findOne(n => n.name === "Summary"); const parent = old.parent; const idx = parent.children.indexOf(old); const nt = await summaryTable2(rows); parent.insertChild(idx, nt); nt.layoutSizingHorizontal = "FILL"; old.remove(); return nt; }
async function gridTexts(frameId, data) { const f = await figma.getNodeByIdAsync(frameId); const g = f.findOne(n => n.name === "Grid");
  const rows = g.children.filter(n => n.type === "INSTANCE" && n.height > 50); let i = 0;
  for (const r of rows) { const ts = r.findAll(t => t.type === "TEXT").sort((a, b) => b.absoluteBoundingBox.x - a.absoluteBoundingBox.x); for (let k = 0; k < 5 && k < ts.length; k++) { await loadT(ts[k]); ts[k].characters = data[i][k]; } i++; }
  const hd = g.children.find(n => n.type === "INSTANCE" && n.height <= 50); const hts = hd.findAll(t => t.type === "TEXT").sort((a, b) => b.absoluteBoundingBox.x - a.absoluteBoundingBox.x); const H = ["استخر", "اکسیژن (میلی‌گرم در لیتر)", "دما (درجه)", "ساعت", "وضعیت در دور"]; for (let k = 0; k < 5; k++) { await loadT(hts[k]); hts[k].characters = H[k]; }
  return i; }
async function makeSet(name, variants, textProps) { const comps = []; for (const [vname, build] of variants) { const c = figma.createComponent(); c.name = vname; await build(c); comps.push(c); }
  const set = comps.length > 1 ? figma.combineAsVariants(comps, figma.currentPage) : comps[0]; set.name = name;
  if (comps.length > 1) { set.layoutMode = "HORIZONTAL"; set.itemSpacing = 24; pad(set, 16); set.primaryAxisSizingMode = "AUTO"; set.counterAxisSizingMode = "AUTO"; set.counterAxisAlignItems = "MIN"; set.fills = []; set.strokes = [W("wf/line")]; set.dashPattern = [6, 4]; bindRadius(set, LY("radius/md")); }
  for (const [p, def] of Object.entries(textProps || {})) { const key = set.addComponentProperty(p, "TEXT", def); for (const c of comps) for (const t of c.findAll(n => n.type === "TEXT" && n.name === p)) t.componentPropertyReferences = { characters: key }; }
  return set; }
const out = {};
// deprecate the custom keypad (kept, not deleted)
const kp = await figma.getNodeByIdAsync("21:4976"); kp.name = "Keypad v2 (منسوخ)"; kp.description = "DEPRECATED 2026-10-28 (Dani): use the system numeric keyboard. The custom keypad duplicated «بعدی» with the primary action and bypassed the user's own keyboard, language and accessibility settings.";
const kcap = KIT.children.find(n => n.type === "TEXT" && n.name === "Caption · Keypad v2"); if (kcap) { await loadT(kcap); kcap.characters = "منسوخ (۷ آبان ۱۴۰۵، تصمیم Dani): به جای این، کیبورد عددی سیستم. دلیل: دو کنترل هم‌نام «بعدی» می‌ساخت و تنظیمات کیبورد، زبان و دسترس‌پذیری کاربر را دور می‌زد."; kcap.fills = [CD("color/crit")]; }
// system keyboard placeholder
const KB = [["Android", 360, 260, "کیبورد عددی گوشی (سیستم)", "اندروید decimal-pad؛ کلید عمل «بعدی» فقط از اکسیژن به دما"], ["iOS", 393, 291, "کیبورد عددی گوشی (سیستم)", "iOS decimalPad با نوار بالا؛ کلید Return ندارد"], ["AndroidLandscape", 800, 180, "کیبورد عددی گوشی (سیستم)، افقی", "اندروید decimal-pad"], ["Tablet", 768, 320, "کیبورد عددی تبلت (سیستم)", "decimal-pad / decimalPad"], ["TabletLandscape", 1024, 300, "کیبورد عددی تبلت (سیستم)، افقی", "decimal-pad / decimalPad"]];
const kb = await makeSet("System keyboard", KB.map(([p, w, h, t1, t2]) => ["Platform=" + p, async c => {
  c.resize(w, h); c.layoutMode = "VERTICAL"; c.primaryAxisSizingMode = "FIXED"; c.counterAxisSizingMode = "FIXED"; c.itemSpacing = 0; c.fills = [W("wf/box-2")]; c.counterAxisAlignItems = "CENTER";
  if (p === "iOS") { const acc = fr("Accessory bar", "HORIZONTAL", 16, { fill: "wf/box", pad: [0, 16], h: 44 }); acc.counterAxisSizingMode = "FIXED"; acc.counterAxisAlignItems = "CENTER";
    const up = fr("Prev field", "HORIZONTAL", 0, { w: 44, h: 44, main: "CENTER" }); const ui = await icon("chevron-down"); ui.rotation = 180; add(up, ui); const dn = fr("Next field", "HORIZONTAL", 0, { w: 44, h: 44, main: "CENTER" }); add(dn, await icon("chevron-down"));
    const lab = await tx("رفتن بین فیلدها", "Caption/Regular", "wf/ink-2"); addRTL(acc, [up, dn, lab]); add(c, acc, "FILL/"); }
  const mid = fr("Label", "VERTICAL", 4); mid.counterAxisAlignItems = "CENTER"; mid.primaryAxisAlignItems = "CENTER"; add(c, mid, "FILL/"); mid.layoutGrow = 1;
  add(mid, await tx(t1, "Body/Strong", "wf/ink-2", { align: "CENTER" })); add(mid, await tx(t2, "Caption/Regular", "wf/ink-2", { align: "CENTER" }));
}]));
kb.description = "Placeholder for the OS numeric keyboard at realistic height. Not a designed component."; out.keyboard = kb.id;
// sticky primary action bar
const sa = figma.createComponent(); sa.name = "Sticky action"; sa.layoutMode = "VERTICAL"; sa.counterAxisSizingMode = "FIXED"; sa.resize(360, 10); sa.primaryAxisSizingMode = "AUTO"; pad(sa, 8, 16); sa.fills = [W("wf/screen")];
sa.strokes = [W("wf/line")]; sa.strokeTopWeight = 1; sa.strokeBottomWeight = 0; sa.strokeLeftWeight = 0; sa.strokeRightWeight = 0;
const pb = await VI(C.button, "Kind=Primary, State=Default", { Label: "ذخیره و استخر بعدی" }); add(sa, pb, "FILL/"); pb.isExposedInstance = true;
sa.description = "The one primary action, pinned just above the keyboard, full width, 56 high. «ذخیره و استخر بعدی»; on the last pond «ذخیره و دیدن خلاصه»."; out.sticky = sa.id;
// place at the bottom of the kit with captions
const startY = KIT.height; const KW = KIT.width, M = 80;
const gt = await tx("کیبورد سیستم و نوار کار اصلی (۷ آبان ۱۴۰۵)", "Heading/Title", "wf/ink"); KIT.appendChild(gt); gt.x = KW - M - gt.width; gt.y = startY;
KIT.appendChild(sa); sa.x = KW - M - sa.width; sa.y = startY + 56;
const c1 = await tx("نوار کار اصلی چسبان: یک دکمهٔ اصلی ۵۶ درست بالای کیبورد.", "Caption/Regular", "wf/ink-2", { width: 360 }); KIT.appendChild(c1); c1.name = "Caption · Sticky action"; c1.x = sa.x; c1.y = sa.y + sa.height + 8;
KIT.appendChild(kb); kb.x = sa.x - 56 - kb.width; kb.y = startY + 56; if (kb.x < M) { kb.x = KW - M - kb.width; kb.y = c1.y + 60; }
const c2 = await tx("جای کیبورد عددی سیستم با ارتفاع واقعی؛ فقط بلوک خاکستری، نه طراحی.", "Caption/Regular", "wf/ink-2", { width: 420 }); KIT.appendChild(c2); c2.name = "Caption · System keyboard"; c2.x = kb.x + kb.width - 420; c2.y = kb.y + kb.height + 8;
const grow = (c2.y + 80) - KIT.height; KIT.resizeWithoutConstraints(KW, KIT.height + Math.max(0, grow));
if (FLOW.y < KIT.y + KIT.height + 200) FLOW.y = KIT.y + KIT.height + 200;
out.kitH = KIT.height; out.flowY = FLOW.y;
return out;
