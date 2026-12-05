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
const Y = 3412; const ids = {};
// A7c edit mode from the summary (beside step 7)
let f = await phone("android", "A7c · ویرایش استخر از خلاصه", { time: "۶:۳۵" }); const tb = await topA("ویرایش استخر ۱"); add(f, tb, "FILL/");
let c = body(f); const cur = fr("Current", "HORIZONTAL", 6); cur.counterAxisAlignItems = "CENTER"; addRTL(cur, [await tx("ثبت فعلی ۶:۱۰:", "Caption/Regular", "wf/ink-2"), await VI(C.badge, "State=Received")]);
const ox = await OX("Focus", "۵٫۴", "ثبت فعلی: ۵٫۶");
putIn(c, [await pondHead("۱"), cur, row([ox, await TE("Filled", "۲۸٫۴", "ثبت فعلی: ۲۸٫۴")]), row([await timeBtn("۶:۱۰"), await VI(C.button, "Kind=Text, State=Default", { Label: "اندازه‌گیری نشد" })]), spacer()]);
const kp = await VI(C.keypad, null, { Next: "ذخیره" }); add(f, kp, "FILL/"); await finishPhone(f, "android");
await block(f, 6, Y, LBL("گام ۷ از ۸", "حالت ویرایش"), [
  { target: tb, title: "حالت ویرایش", job: "لمس ردیف خلاصه، همان استخر را در حالت ویرایش باز می‌کند. برگشت یعنی «انصراف» بدون تغییر.", rule: "ویرایش دور تمام‌شده را دوباره باز نمی‌کند؛ تا «پایان ثبت امروز» مجاز است." },
  { target: ox, title: "مقدار فعلی", data: "خط زیر فیلد، ثبت فعلی و وضعیتش را نشان می‌دهد (اینجا «رسید»)." },
  { target: kp, title: "ذخیره و بازگشت", job: "«ذخیره» نسخهٔ تازه می‌سازد، به خلاصه برمی‌گردد و ثبت «در صف ارسال» می‌شود (قاب ۷ب). نسخهٔ قبلی در سابقه می‌ماند.", rule: "قاعده‌های ناممکن و غیرعادی مثل ورود اول." }]);
ids.A7c = f.id;
// A8c round finished with a pond left (beside step 8)
f = await phone("android", "A8c · دور با استخر مانده تمام شد", { time: "۶:۳۰" }); add(f, await topA("امروز", false), "FILL/"); add(f, await strip("Offline", "آفلاین | ۱۴ ثبت روی گوشی، بعداً ارسال می‌شود"), "FILL/");
c = body(f); const cd = await rcard("Done", "اکسیژن و دمای صبح", "تمام شد | ۶ ثبت شد، ۱ اندازه‌گیری نشد، ۱ مانده");
putIn(c, [await tx("سه‌شنبه ۶ آبان | مزرعهٔ نمونه", "Body/Small", "wf/ink-2"), await sl("دورهای امروز"), cd, await rcard("NotStarted", "وعدهٔ ۱ غذا", "۰ از ۸ | حدود ساعت ۸")]);
await finishPhone(f, "android", await VI(C.bottomNav, "Active=1"));
await block(f, 7, Y, LBL("گام ۸ از ۸", "تمام شد با استخر مانده"), [
  { target: cd, title: "تمام شد با مانده", job: "نتیجهٔ «همین‌طور تمام کن» (قاب ۷الف). شمارش‌ها جدا می‌مانند.", rule: "لمس کارت، خلاصه را باز می‌کند؛ استخر ۷ تا «پایان ثبت امروز» قابل ثبت است. صاحب مزرعه «مانده» را می‌بیند.", data: "۱۴ ثبت: ۶ اکسیژن، ۶ دما، ۱ دلیل، ۱ کار هواده." }]);
ids.A8c = f.id;
// E4 desktop submission result
const E3 = FLOW.children.find(n => n.name.startsWith("E3 ")); const EY = E3.y;
f = figma.createFrame(); f.name = "E4 · نتیجهٔ ثبت دور دسکتاپ"; f.resize(1440, 900); f.layoutMode = "VERTICAL"; f.primaryAxisSizingMode = "FIXED"; f.counterAxisSizingMode = "FIXED"; f.fills = [A("wf/screen")]; f.clipsContent = true; f.strokes = [A("wf/line")]; FLOW.appendChild(f);
add(f, await VI(C.titleBar), "FILL/");
const bodyH = fr("Body", "HORIZONTAL", 0); bodyH.counterAxisAlignItems = "MIN"; add(f, bodyH, "FILL/"); bodyH.layoutGrow = 1;
const side = await VI(C.side, "Active=1"); const main = fr("Main", "VERTICAL", 16); main.counterAxisAlignItems = "MAX"; addRTL(bodyH, [side, main]); main.layoutSizingHorizontal = "FILL"; main.layoutSizingVertical = "FILL"; side.layoutSizingVertical = "FILL";
add(main, await VI(C.webHeader), "FILL/");
const inner = fr("Inner", "VERTICAL", 12); inner.counterAxisAlignItems = "MAX"; pad(inner, 0, 32, 24, 32); add(main, inner, "FILL/"); inner.layoutGrow = 1;
const ok = fr("Result", "HORIZONTAL", 10, { radius: "radius/lg", pad: [12, 16] }); ok.fills = [CD("color/ok-bg")]; ok.counterAxisAlignItems = "CENTER"; const okt = await txp("ثبت شد | ساعت ۶:۳۲ | ۷ ثبت رسید، ۱ ثبت پذیرفته نشد", "Body/Strong", CD("color/ok")); addRTL(ok, [await icon("sent", CD("color/ok")), okt]); okt.layoutSizingHorizontal = "FILL";
const grid = fr("Grid", "VERTICAL", 0, { stroke: "wf/line", radius: "radius/lg", fill: "wf/screen" }); grid.clipsContent = true; grid.counterAxisAlignItems = "MAX"; add(grid, await VI(C.grid, "State=Header"), "FILL/");
const data = [["استخر ۱","۵٫۶","۲۸٫۴","۶:۱۰","ثبت شد"],["استخر ۲","۷٫۹","۲۸٫۹","۶:۱۲","ثبت شد"],["استخر ۳","۲٫۸","۲۹٫۱","۶:۱۴","ثبت شد، هشدار"],["استخر ۴","۵٫۰","۲۸٫۰","۶:۱۷","ثبت شد"],["استخر ۵","—","—","—","اندازه‌گیری نشد"],["استخر ۶","۶٫۲","۲۸٫۶","۶:۲۳","پذیرفته نشد"],["استخر ۷","۵٫۸","۲۸٫۷","۶:۲۵","ثبت شد"],["استخر ۸","۶٫۰","۲۸٫۳","۶:۲۷","ثبت شد"]];
let rej = null;
for (let i = 0; i < 8; i++) { const r = await VI(C.grid, i === 5 ? "State=Error" : "State=Default"); add(grid, r, "FILL/"); const ts = r.findAll(t => t.type === "TEXT").sort((a, b) => b.absoluteBoundingBox.x - a.absoluteBoundingBox.x); for (let k = 0; k < 5; k++) { await loadT(ts[k]); ts[k].characters = data[i][k]; }
  if (i === 5) { rej = fr("Cell message", "HORIZONTAL", 10, { pad: [8, 16] }); rej.fills = [CD("color/crit-bg")]; rej.counterAxisAlignItems = "CENTER"; const t = await txp("استخر ۶ پذیرفته نشد: دورهٔ این استخر دیروز بسته شده است. عددها در پیش‌نویس ماندند.", "Body/Small strong", CD("color/crit")); const fx = await VI(C.button, "Kind=Secondary, State=Default", { Label: "اصلاح" }); fx.resize(140, 40); addRTL(rej, [await icon("not-accepted", CD("color/crit")), t, fx]); t.layoutSizingHorizontal = "FILL"; add(grid, rej, "FILL/"); } }
const ft = fr("Footer", "HORIZONTAL", 16); ft.counterAxisAlignItems = "CENTER"; const back = await VI(C.button, "Kind=Primary, State=Default", { Label: "برگشت به امروز" }); back.resize(240, 56); addRTL(ft, [back]);
putIn(inner, [ok, grid, spacer(), ft]);
await block(f, 0, EY, LBL("گام ۸ از ۸", "نتیجهٔ ثبت", "پنجرهٔ دسکتاپ ۱۴۴۰ در ۹۰۰"), [
  { target: ok, title: "نتیجهٔ ثبت", job: "بعد از «ثبت و پایان دور»: هر ثبت جدا پذیرفته می‌شود.", rule: "در حال ثبت: دکمه در حال انجام و جدول قفل. ارسال دوباره همان دور را دوبار ثبت نمی‌کند (شناسهٔ یکتای دور).", fail: "اگر درخواست کلاً شکست بخورد: بنر بحرانی و همهٔ پیش‌نویس‌ها می‌مانند." },
  { target: rej, title: "پذیرفته نشد", job: "ردیف‌های ردشده با دلیل و «اصلاح» می‌مانند؛ بقیه ثبت شده‌اند و در عددهای صاحب مزرعه حساب می‌شوند." }], { right: E3.x - 344 - 24 - 160 });
ids.E4 = f.id;
// extra notes on existing frames
const byCode = code => FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " "));
const a3 = byCode("A3"); await addNote(a3, { target: a3.findAll(n => n.type === "INSTANCE" && n.name === "Numeric field v2")[0], title: "ترتیب اعتبارسنجی", rule: "ناممکن اول و جلوی ذخیره را می‌گیرد؛ سپس پرسش غیرعادی، یکی برای هر فیلد (اکسیژن بعد دما). اگر عدد زیر آستانه هم باشد، بعد از «درست است» هشدار بحرانی باز می‌شود." });
const a7 = byCode("A7"); await addNote(a7, { target: a7.findOne(n => n.name === "Units"), title: "واحدها و وضعیت", rule: "واحدها زیر عنوان جدول. ستون «وضعیت در دور» فقط ثبت شد، اندازه‌گیری نشد یا مانده است؛ هشدار در خانهٔ همان عدد؛ وضعیت ارسال جدا (قاب ۷ب)." });
const a1 = byCode("A1"); await addNote(a1, { target: a1.findAll(n => n.type === "INSTANCE" && n.name === "Round card v2")[0], title: "یک کار اصلی", rule: "کارت دورِ بعدی پررنگ است و «شروع» آن کار اصلی صفحه است؛ کارت‌های دیگر ظاهر فرعی دارند." });
const m1 = byCode("M1"); await addNote(m1, { target: m1.findOne(n => n.name === "Detail"), title: "هشدار و برگه در تبلت", job: "هشدار بحرانی هر دو پنل را می‌پوشاند (مودال تمام‌صفحه). برگهٔ دلیل دیالوگ وسط صفحه است.", rule: "بعد از بستن، فوکوس به همان استخر در فهرست برمی‌گردد." });
const e1 = byCode("E1"); await addNote(e1, { target: e1.findOne(n => n.name === "Cell details"), title: "جزئیات خانهٔ فعال", data: "مقدار قبلی با ساعتش، آستانه و بازه‌های ممکن و غیرعادی همان خانه." });
await addNote(e1, { target: e1.findOne(n => n.name === "Grid").children[1], title: "ساعت و اندازه‌گیری نشد", job: "ساعت هر ردیف قابل ویرایش است (hh:mm). دکمهٔ «بیشتر» هر ردیف «اندازه‌گیری نشد» را دارد (Alt+N) و پنجرهٔ دلیل را باز می‌کند؛ فوکوس به همان ردیف برمی‌گردد." });
const e2 = byCode("E2"); await addNote(e2, { target: e2.findOne(n => n.name === "Modal"), title: "ماندگاری کار هواده", rule: "«هواده روشن شد» همان لحظه جدا به سرور فرستاده می‌شود؛ اگر نرسد، با ساعتش در پیش‌نویس می‌ماند و با ثبت دور می‌رود." });
const e3 = byCode("E3"); await addNote(e3, { target: e3.findAll(n => n.type === "INSTANCE" && n.name === "Banner")[0], title: "برگشت اتصال", job: "نوار به «اتصال برگشت» عوض می‌شود و ۵ ثانیه می‌ماند؛ دکمه فعال می‌شود.", rule: "ثبت همچنان با زدن دکمه است، خودکار نیست." });
// fit section and check overlaps
let maxY = 0; for (const n of FLOW.children) maxY = Math.max(maxY, n.y + n.height); FLOW.resizeWithoutConstraints(FLOW.width, maxY + 160);
const tops = FLOW.children.filter(n => n.type === "FRAME" || n.name === "Frame label" || n.name.startsWith("Notes · ")); const ov = [];
for (let i = 0; i < tops.length; i++) for (let j = i + 1; j < tops.length; j++) { const a = tops[i], b = tops[j]; if (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) ov.push(a.name.slice(0, 22) + " × " + b.name.slice(0, 22)); }
const out = FLOW.children.filter(n => n.x < 0 || n.x + n.width > FLOW.width).map(n => n.name.slice(0, 30));
return { ids, h: FLOW.height, ov, out };
