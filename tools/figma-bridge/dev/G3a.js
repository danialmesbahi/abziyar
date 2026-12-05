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
const DELTA = 1300, Y = 3412; const ids = {};
for (const n of FLOW.children) if (n.y >= 3200) n.y += DELTA;
const rt = await tx("حالت‌های بیشتر (بعد از بازبینی مستقل)؛ هر قاب زیر گام خودش", "Heading/Title", "wf/ink"); FLOW.appendChild(rt); rt.x = FLOW.width - FM - rt.width; rt.y = 3232;
// A2c time picker with a future-time error (beside step 2)
let f = await phone("android", "A2c · انتخاب ساعت", { time: "۶:۱۰" }); add(f, await topA("دور اکسیژن و دمای صبح"), "FILL/");
let c = body(f); putIn(c, [await VI(C.progress, "Value=1"), await pondHead("۱"), row([await OX("Filled", "۵٫۶"), await TE("Filled", "۲۸٫۴")]), spacer()]); await finishPhone(f, "android");
const sh = fr("Sheet", "VERTICAL", 0, { fill: "wf/screen" }); sh.counterAxisSizingMode = "FIXED"; sh.resize(360, 10); sh.primaryAxisSizingMode = "AUTO"; sh.topLeftRadius = sh.topRightRadius = 20; sh.counterAxisAlignItems = "MAX";
const shh = await VI(C.sheetHeader, "Platform=Android", { Title: "ساعت اندازه‌گیری" }); add(sh, shh, "FILL/");
const picker = fr("Time picker", "HORIZONTAL", 12); picker.primaryAxisAlignItems = "CENTER"; picker.counterAxisAlignItems = "CENTER"; pad(picker, 8, 16);
const colT = async (vals, sel) => { const cl = fr("Column", "VERTICAL", 4); cl.counterAxisAlignItems = "CENTER"; for (const v of vals) { const on = v === sel; const cell = fr("Cell", "HORIZONTAL", 0, { fill: on ? "wf/box" : null, stroke: on ? "wf/ink" : null, sw: 2, radius: "radius/md", w: 88, h: 48, main: "CENTER" }); add(cell, await tx(v, on ? "Numeric/Metric" : "Body/Regular", on ? "wf/ink" : "wf/ink-2", { align: "CENTER" })); add(cl, cell); } return cl; };
const hrs = await colT(["۵", "۶", "۷"], "۶"), mins = await colT(["۳۵", "۴۰", "۴۵"], "۴۰");
add(picker, hrs); add(picker, await tx(":", "Numeric/Metric", "wf/ink", { align: "CENTER" })); add(picker, mins); // time stays LTR: hour on the left
add(sh, picker, "FILL/");
const errW = fr("Error", "HORIZONTAL", 6); pad(errW, 4, 16); errW.counterAxisAlignItems = "CENTER"; const et = await txp("ساعت نمی‌تواند بعد از الان (۶:۱۰) باشد.", "Body/Small strong", CD("color/crit")); addRTL(errW, [await icon("critical", CD("color/crit")), et]); et.layoutSizingHorizontal = "FILL"; add(sh, errW, "FILL/");
const br = fr("Buttons", "HORIZONTAL", 8); pad(br, 8, 16, 32, 16); const okb = await VI(C.button, "Kind=Primary, State=Disabled", { Label: "تأیید" }); const nowb = await VI(C.button, "Kind=Text, State=Default", { Label: "الان" }); addRTL(br, [okb, nowb]); okb.layoutSizingHorizontal = "FILL"; add(sh, br, "FILL/");
await sheetOver(f, sh);
await block(f, 1, Y, LBL("گام ۲ از ۸", "انتخاب ساعت، ساعت آینده"), [
  { target: picker, title: "انتخاب ساعت", job: "با لمس «ساعت اندازه‌گیری» باز می‌شود؛ ساعت و دقیقه، ۲۴ ساعته.", data: "مقدار اولیه: ساعت فعلی؛ تاریخ: همان روز کاری.", rule: "ساعت و دقیقه مثل هر ساعتی از چپ به راست می‌مانند و آینه نمی‌شوند." },
  { target: errW, title: "ساعت آینده", rule: "ساعت بعد از «الان» پذیرفته نمی‌شود؛ «تأیید» غیرفعال است.", fail: "«الان» ساعت فعلی را می‌گذارد؛ ضربدر بدون تغییر برمی‌گردد." }]);
ids.A2c = f.id;
// A2d local save failed (beside step 2)
f = await phone("android", "A2d · ذخیره روی گوشی نشد", { time: "۶:۱۰" }); add(f, await topA("دور اکسیژن و دمای صبح"), "FILL/");
c = body(f); const bn = await VI(C.banner, "Tone=Critical"); await setText(bn, "Word", "ذخیره روی گوشی نشد"); await setText(bn, "Message", "حافظهٔ گوشی پر است. عددها پاک نشدند. چند عکس یا فایل را پاک کنید و «دوباره» را بزنید.");
const retry = await VI(C.button, "Kind=Secondary, State=Default", { Label: "دوباره" });
putIn(c, [bn, retry, await VI(C.progress, "Value=1"), await pondHead("۱"), row([await OX("Filled", "۵٫۶"), await TE("Filled", "۲۸٫۴")]), spacer()]);
add(f, await VI(C.keypad), "FILL/"); await finishPhone(f, "android");
await block(f, 2, Y, LBL("گام ۲ از ۸", "ذخیره روی گوشی نشد"), [
  { target: bn, title: "شکست ذخیرهٔ محلی", job: "اگر «بعدی» نتواند روی گوشی ذخیره کند، همین بنر می‌آید و به استخر بعد نمی‌رود.", rule: "عددها پاک نمی‌شوند. همین الگو برای «ثبت دلیل» و «هواده روشن شد» هم هست.", fail: "اگر «دوباره» هم نشد، بنر می‌ماند و تلفن پشتیبانی را هم نشان می‌دهد." },
  { target: retry, title: "دوباره", job: "همان ذخیره را تکرار می‌کند؛ موفق شد، «روی گوشی ذخیره شد» و استخر بعد." }]);
ids.A2d = f.id;
// A6a «دلیل دیگر» with required note (beside step 6)
f = await phone("android", "A6a · دلیل دیگر", { time: "۶:۲۰" }); add(f, await topA("دور اکسیژن و دمای صبح"), "FILL/");
c = body(f); putIn(c, [await VI(C.progress, "Value=5"), spacer()]); await finishPhone(f, "android");
const sh2 = fr("Sheet", "VERTICAL", 0, { fill: "wf/screen" }); sh2.counterAxisSizingMode = "FIXED"; sh2.resize(360, 10); sh2.primaryAxisSizingMode = "AUTO"; sh2.topLeftRadius = sh2.topRightRadius = 20; sh2.counterAxisAlignItems = "MAX";
add(sh2, await VI(C.sheetHeader, "Platform=Android", { Title: "چرا اندازه‌گیری نشد؟ استخر ۵" }), "FILL/");
for (const [t, on] of [["دسترسی نشد", false], ["دلیل دیگر", true]]) add(sh2, await VI(C.radio, "Selected=" + (on ? "Yes" : "No"), { Title: t }), "FILL/");
const nw = fr("Note", "VERTICAL", 0); pad(nw, 0, 16); 
const ti = await (async () => { const box = fr("Text field", "VERTICAL", 6); box.counterAxisAlignItems = "MAX"; add(box, await tx("یادداشت کوتاه (اجباری)", "Body/Small strong", "wf/ink"), "FILL/");
  const fld = fr("Box", "HORIZONTAL", 6, { fill: "wf/screen", stroke: "wf/ink", sw: 2, radius: "radius/lg", pad: [0, 14], h: 56 }); fld.counterAxisSizingMode = "FIXED"; fld.counterAxisAlignItems = "CENTER";
  const v = await tx("مسیر استخر آب گرفته بود", "Body/Regular", "wf/ink"); const caret = figma.createRectangle(); caret.resize(2, 24); caret.fills = [A("wf/ink")]; addRTL(fld, [v, caret]); v.layoutSizingHorizontal = "FILL"; add(box, fld, "FILL/");
  add(box, await tx("بیشتر از ۳ نویسه", "Caption/Regular", "wf/ink-2"), "FILL/"); return box; })();
add(nw, ti, "FILL/"); add(sh2, nw, "FILL/");
const bw = fr("Btn", "VERTICAL", 0); pad(bw, 12, 16, 8, 16); const save = await VI(C.button, "Kind=Primary, State=Default", { Label: "ثبت دلیل" }); add(bw, save, "FILL/"); add(sh2, bw, "FILL/");
const kb = fr("Text keyboard", "VERTICAL", 0, { fill: "wf/box-2", h: 230, main: "CENTER" }); kb.counterAxisAlignItems = "CENTER"; add(kb, await tx("صفحه‌کلید متن سیستم", "Body/Small", "wf/ink-2", { align: "CENTER" })); add(sh2, kb, "FILL/");
await sheetOver(f, sh2);
await block(f, 5, Y, LBL("گام ۶ از ۸", "دلیل دیگر"), [
  { target: ti, title: "یادداشت اجباری", job: "با انتخاب «دلیل دیگر» زیر گزینه باز می‌شود و صفحه‌کلید متن می‌آید؛ برگه بالا می‌رود تا فیلد دیده شود.", rule: "«ثبت دلیل» تا یادداشت بیشتر از ۳ نویسه نشود غیرفعال است.", fail: "متن با بستن برگه یا خطا پاک نمی‌شود." },
  { target: save, title: "ثبت دلیل", job: "اگر استخر از قبل عدد داشته باشد (از ویرایش)، اول دیالوگ «عددهای این استخر کنار گذاشته می‌شوند» می‌آید؛ عددها در سابقه می‌مانند." }]);
ids.A6a = f.id;
return ids;
