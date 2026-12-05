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
const KBD = "34:6491", STICKY = "34:6492";
function removeBlock(code) {
  const f = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith(code + " ")); if (!f) return null;
  const pos = { right: f.x + f.width, y: f.y, name: f.name };
  for (const l of FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Frame label" && Math.abs(n.y + n.height + 12 - f.y) < 6 && Math.abs(n.x + n.width - (f.x + f.width)) < 6)) l.remove();
  const col = FLOW.children.find(n => n.name === "Notes · " + f.name); if (col) col.remove();
  for (const m of FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Annotation marker" && n.x >= f.x - 40 && n.x <= f.x + f.width && n.y >= f.y - 20 && n.y <= f.y + f.height)) m.remove();
  f.remove(); return pos;
}
async function device(platform, name, o = {}) {
  const w = o.w || (platform === "ios" ? 393 : 360), h = o.h || (platform === "ios" ? 852 : 800);
  const f = figma.createFrame(); f.name = name; f.resize(w, h); f.layoutMode = "VERTICAL"; f.primaryAxisSizingMode = "FIXED"; f.counterAxisSizingMode = "FIXED"; f.itemSpacing = 0; f.fills = [A("wf/screen")]; f.clipsContent = true;
  f.strokes = [A("wf/line")]; f.strokesIncludedInLayout = false; bindRadius(f, LY("radius/2xl")); FLOW.appendChild(f);
  const st = platform === "ios" ? await VI(C.iStatus) : await VI(C.aStatus, "Network=Offline"); add(f, st, "FILL/"); if (o.time) st.setProperties({ [keyOf(st, "Time")]: o.time }); return f;
}
async function sticky(label, state = "Default") { const s = await VI(STICKY); const b = s.exposedInstances[0]; b.setProperties({ [keyOf(b, "Label")]: label, [keyOf(b, "State")]: state }); return s; }
async function keyboard(p, w) { const k = await VI(KBD, "Platform=" + p); if (w) k.resize(w, k.height); return k; }
async function entryScreen(platform, name, o) {
  const f = await device(platform, name, { time: o.time, w: o.w, h: o.h });
  let top, nm;
  if (platform === "ios") { top = await VI(C.navI, "Style=Inline", { Previous: "امروز", Title: o.navTitle || ("استخر " + o.pondFa + " از ۸"), "Show back": true, "Show action": !o.noSecondary }); nm = top.findOne(n => n.name === "Action"); }
  else { top = await VI(C.topA, null, { Title: o.title || "اکسیژن و دمای صبح", "Show back": true, "Show action": !o.noSecondary }); nm = top.findOne(n => n.name === "Action"); }
  add(f, top, "FILL/");
  const c = body(f, { gap: o.gap ?? 10 }); c.clipsContent = true;
  const kids = [];
  if (o.before) kids.push(...o.before);
  if (!o.noProgress) kids.push(await VI(C.progress, "Value=" + (o.progress || 1)));
  const tm = await timeBtn(o.timeText || "الان ۶:۱۰");
  const pn = await tx("استخر " + o.pondFa, "Heading/Display", "wf/ink", { name: "Pond name" });
  const head = fr("Pond row", "HORIZONTAL", 8); head.counterAxisAlignItems = "CENTER"; addRTL(head, [pn, tm]); pn.layoutSizingHorizontal = "FILL"; kids.push(head);
  const ox = o.ox || await OX("Focus", "۵٫۶"), te = o.te || await TE("Empty");
  const fields = row([ox, te]); kids.push(fields);
  if (o.after) kids.push(...o.after);
  kids.push(spacer()); putIn(c, kids);
  const st = await sticky(o.primary || "ذخیره و استخر بعدی", o.primaryState || "Default"); add(f, st, "FILL/");
  let kb = null; if (!o.noKeyboard) { kb = await keyboard(o.kbd || (platform === "ios" ? "iOS" : "Android"), o.w); add(f, kb, "FILL/"); }
  if (!o.noHome) await finishPhone(f, platform);
  return { f, top, c, ox, te, fields, tm, nm, st, kb, pn };
}
const NOTE_PRIMARY = { title: "یک کار اصلی، بالای کیبورد", job: "«ذخیره و استخر بعدی» همان لحظه روی گوشی ذخیره می‌کند، «روی گوشی ذخیره شد» نشان می‌دهد و استخر بعد را باز می‌کند. در استخر آخر: «ذخیره و دیدن خلاصه».", rule: "تمام‌عرض، ۵۶، چسبیده بالای کیبورد. هیچ دکمهٔ دیگری با نام «بعدی» روی صفحه نیست. بعد از تایپ، فوکوس خودکار جلو نمی‌رود.", fail: "اگر ذخیره روی گوشی نشود: قاب ۲ت." };
const NOTE_KBD_A = { title: "کیبورد عددی سیستم", job: "کیبورد خود اندروید (decimal-pad). کلید عمل «بعدی» فقط از اکسیژن به دما می‌رود و ذخیره نمی‌کند.", rule: "رقم فارسی، عربی و لاتین و «.» یا «٫» پذیرفته و هنگام ذخیره یکی می‌شود؛ نمایش همیشه با «٫»." };
const NOTE_KBD_I = { title: "کیبورد عددی سیستم iOS", job: "decimalPad؛ کلید Return ندارد. رفتن بین فیلدها با لمس فیلد یا پیکان‌های نوار بالای کیبورد.", rule: "رقم فارسی، عربی و لاتین و «.» یا «٫» پذیرفته و هنگام ذخیره یکی می‌شود." };
for (const o of FLOW.children.filter(x => x.name.startsWith("A2f ·"))) o.remove();
const src = await figma.getNodeByIdAsync("42:10418");
const f = src.clone(); FLOW.appendChild(f); f.name = "A2f · رفتن به استخر دیگر";
const setT = async (node, val) => { await loadT(node); node.characters = val; };
// underlying entry: pond 4, oxygen typed but not saved yet
const prog = f.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Progress"));
const pset = await figma.getNodeByIdAsync("21:5041"); prog.swapComponent(pset.children.find(c => c.name === "Value=4")); await setT(prog.findOne(n => n.type === "TEXT"), "۳ از ۸ انجام شد");
await setT(f.findOne(n => n.type === "TEXT" && n.name === "Pond name" || (n.type === "TEXT" && n.characters === "استخر ۱")), "استخر ۴");
await setT(f.findOne(n => n.type === "TEXT" && n.characters === "الان ۶:۱۰"), "الان ۶:۱۶");
const st = f.findOne(n => n.type === "INSTANCE" && n.name === "Android status bar"); st.setProperties({ [keyOf(st, "Time")]: "۶:۱۶" });
const vals = f.findAll(n => n.type === "TEXT" && n.name === "Value"); for (const v of vals) await setT(v, v.characters === "۵٫۶" ? "۵٫۰" : "—");
for (const t of f.findAll(n => n.type === "TEXT" && /^دیروز صبح/.test(n.characters))) await setT(t, t.characters.includes("۲۸") ? "دیروز صبح: ۲۸٫۲" : "دیروز صبح: ۵٫۱");
// new sheet
f.children.find(n => n.name === "Sheet").remove();
const sheet = fr("Sheet", "VERTICAL", 0, { fill: "wf/screen" }); sheet.counterAxisAlignItems = "MAX"; sheet.topLeftRadius = 20; sheet.topRightRadius = 20; pad(sheet, 0, 0, 16, 0);
const hdr = (await figma.getNodeByIdAsync("22:5162")); const hi = (hdr.type === "COMPONENT_SET" ? hdr.defaultVariant : hdr).createInstance(); add(sheet, hi, "FILL/");
const ht = hi.findAll(n => n.type === "TEXT").sort((a, b) => b.characters.length - a.characters.length)[0]; await setT(ht, "رفتن به استخر دیگر");
const rows = [["استخر ۱", "ثبت شد", "۶:۱۰"], ["استخر ۲", "ثبت شد", "۶:۱۲"], ["استخر ۳", "ثبت شد | بحرانی", "۶:۱۴"], ["استخر ۴", "فعلی | اکسیژن تایپ شده، هنوز ذخیره نشده", ""], ["استخر ۵", "مانده", ""], ["استخر ۶", "مانده", ""], ["استخر ۷", "مانده", ""], ["استخر ۸", "مانده", ""]];
const rowNodes = [];
for (const [t, s, v] of rows) { const r = await VI(C.listRow, "Kind=Navigable", { Title: t, Sub: s, Value: v || " ", "Show sub": true }); add(sheet, r, "FILL/"); rowNodes.push(r); if (t === "استخر ۴") r.fills = [A("wf/box")]; }
f.appendChild(sheet); sheet.resize(f.width, sheet.height); sheet.layoutPositioning = "ABSOLUTE"; sheet.x = 0; sheet.y = f.height - sheet.height;
// place with label and notes in the free slot of the A2 family row
const NT = [
  { title: "رفتن به استخر دیگر", target: ht, job: "مسیر واقعی کارشناس همیشه ۱ تا ۸ نیست. با لمس نام استخر (یا فلش کنار آن) در صفحهٔ ورود، فهرست همهٔ استخرهای این دور با وضعیتشان باز می‌شود: ثبت شد، اندازه‌گیری نشد، مانده، فعلی.", data: "ترتیب فهرست همان ترتیب مسیر مزرعه است (در تنظیم استخرها، پیش‌فرض شمارهٔ استخر). «ذخیره و استخر بعدی» همیشه به نخستین استخرِ «مانده» بعد از استخر فعلی در همین ترتیب می‌رود و در آخر به مانده‌های قبلی برمی‌گردد.", rule: "دو لمس تا هر استخر. هر ردیف ۶۶ بلند و تمام‌عرض. با باز شدن برگه کیبورد بسته می‌شود و با انتخاب، فوکوس روی اکسیژن استخر تازه است." },
  { title: "عددهای نیمه‌کاره گم نمی‌شوند", target: rowNodes[3], job: "استخر فعلی «فعلی» است و اگر عددی تایپ شده باشد، می‌گوید هنوز ذخیره نشده.", rule: "عدد تایپ‌شده پیش‌نویس روی گوشی است، ثبت حساب نمی‌شود و در شمارش «انجام شد» نمی‌آید. با برگشتن به استخر ۴ سر جایش است. تماس، بستن برنامه و دکمهٔ برگشت هم همین را نگه می‌دارند.", fail: "اگر پیش‌نویس روی گوشی ذخیره نشود: خطای قاب ۲ت و جابه‌جایی انجام نمی‌شود." },
  { title: "استخر ثبت‌شده", target: rowNodes[0], job: "لمس استخری که «ثبت شد» دارد آن را در حالت ویرایش باز می‌کند (قاب ۷پ)، نه ورود تازه.", rule: "«بحرانی» در همین فهرست هم دیده می‌شود تا اقدام باز فراموش نشود." },
];
await block(f, 3, 3412, LBL("۲ج رفتن به استخر دیگر", "برگهٔ انتخاب استخر روی صفحهٔ ورود"), NT);
// entry screens: the pond name shows it can be tapped
let n = 0; const chev = ICONS["chevron-down"];
for (const fr0 of FLOW.children.filter(x => x.type === "FRAME" && /^(A2|A3|A4|A2a|A2c|A2d|A2e|A2f|A7c|I2|I2se|MP1) /.test(x.name + " ") || (x.type === "FRAME" && /^(A2[a-f]?|A3|A4|A7c|I2|I2se|MP1) · /.test(x.name)))) {
  for (const pn of fr0.findAll(x => x.type === "TEXT" && x.name === "Pond name" && x.parent.name === "Pond row")) {
    if (pn.parent.findOne(x => x.name === "Pond picker")) continue;
    const row0 = pn.parent; const idx = row0.children.indexOf(pn);
    const pk = fr("Pond picker", "HORIZONTAL", 4); pk.counterAxisAlignItems = "CENTER"; pk.primaryAxisAlignItems = "MAX"; pk.resize(pk.width, 48); pk.counterAxisSizingMode = "FIXED";
    row0.insertChild(idx, pk); pk.layoutSizingHorizontal = "FILL";
    const ic = await icon("chevron-down", A("wf/ink-2")); ic.resize(20, 20); pk.appendChild(ic); pk.appendChild(pn); pn.layoutSizingHorizontal = "HUG"; n++;
  }
}
return { f: f.id, n };
