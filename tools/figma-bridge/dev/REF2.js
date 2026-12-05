try {
// A2 reference screen, built from primitives (spec: product/design/specs/layout-grid-and-type.fa.md)
const page = figma.currentPage;
const V = {}; const COLS = Object.fromEntries((await figma.variables.getLocalVariableCollectionsAsync()).map(c => [c.id, c.name])); for (const v of await figma.variables.getLocalVariablesAsync()) V[COLS[v.variableCollectionId] + "/" + v.name] = v;
const P = n => figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V["Wireframe/" + n]);
const ST = Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s => [s.name, s])); for (const s of Object.values(ST)) await figma.loadFontAsync(s.fontName);
const ORANGE = { type: "SOLID", color: { r: 0xB0 / 255, g: 0x4C / 255, b: 0x18 / 255 } };
const KIT = page.children.find(n => n.id === "19:4255"); const icon = (name, color = "wf/ink") => { const c = KIT.children.find(n => n.name === "Icon/" + name); const i = c.createInstance(); for (const v of i.findAll(n => "strokes" in n && n.strokes.length)) v.strokes = [P(color)]; i.name = "Icon/" + name; return i; };
async function T(chars, style, color = "wf/ink", o = {}) { const t = figma.createText(); await t.setTextStyleIdAsync(ST[style].id); t.characters = chars; t.fills = [o.paint || P(color)]; t.textAlignHorizontal = o.align || "RIGHT"; t.name = o.name || chars.slice(0, 24); if (o.fill) { t.textAutoResize = "HEIGHT"; } else t.textAutoResize = "WIDTH_AND_HEIGHT"; return t; }
function F(name, dir, o = {}) { const f = figma.createFrame(); f.name = name; f.fills = o.fill ? [P(o.fill)] : []; f.clipsContent = !!o.clip; if (dir) { f.layoutMode = dir; f.itemSpacing = o.gap || 0; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; const [t, r, b, l] = o.pad || [0, 0, 0, 0]; f.paddingTop = t; f.paddingRight = r; f.paddingBottom = b; f.paddingLeft = l; f.counterAxisAlignItems = o.cross || "CENTER"; if (o.main) f.primaryAxisAlignItems = o.main; } if (o.stroke) { f.strokes = [P(o.stroke)]; f.strokeWeight = o.sw || 1; f.strokeAlign = "INSIDE"; } if (o.r !== undefined) f.cornerRadius = o.r; return f; }
const add = (p, c, h, v) => { p.appendChild(c); if (h) c.layoutSizingHorizontal = h; if (v) c.layoutSizingVertical = v; return c; };
// remove an earlier attempt
for (const o of page.children.filter(n => n.name === "A2 مرجع")) o.remove();
// board
const board = F("A2 مرجع", "VERTICAL", { gap: 24, pad: [48, 48, 48, 96], fill: "wf/page", cross: "MAX" }); page.appendChild(board); board.x = 10400; board.y = 11219;
add(board, await T("قاب ۲ (مرجع): ورود اکسیژن و دما، استخر ۱ از ۸ | اندروید ۳۶۰ در ۸۰۰ | شبکهٔ ۴ ستون، حاشیهٔ ۱۶", "Body/Strong", "wf/ink", { name: "Board title" }));
const row = F("Row", "HORIZONTAL", { gap: 96, cross: "MIN" }); add(board, row);
// device
const dev = F("A2 · ورود اکسیژن (مرجع)", "VERTICAL", { fill: "wf/screen", stroke: "wf/line", r: 24, clip: true, cross: "MIN" }); add(row, dev); dev.primaryAxisSizingMode = "FIXED"; dev.counterAxisSizingMode = "FIXED"; dev.resize(360, 800); dev.strokesIncludedInLayout = false;
dev.layoutGrids = [{ pattern: "COLUMNS", alignment: "STRETCH", count: 4, gutterSize: 8, offset: 16, visible: false, color: { r: 1, g: 0, b: 0, a: 0.08 } }];
// 1 status bar 24
const sb = F("Status bar", "HORIZONTAL", { pad: [0, 16, 0, 16], main: "SPACE_BETWEEN" }); add(dev, sb, "FILL"); sb.counterAxisSizingMode = "FIXED"; sb.resize(360, 24);
const sbi = F("System icons", "HORIZONTAL", { gap: 4 }); const off = icon("offline", "wf/ink"); off.resize(16, 16); add(sbi, off); const bat = figma.createRectangle(); bat.resize(20, 10); bat.cornerRadius = 2; bat.fills = []; bat.strokes = [P("wf/ink")]; bat.strokeWeight = 1; bat.name = "Battery"; add(sbi, bat); add(sb, sbi); add(sb, await T("۶:۱۰", "Caption/Label", "wf/ink", { name: "Time" }));
// 2 top app bar 64
const tb = F("Top app bar", "HORIZONTAL", { gap: 4, pad: [0, 4, 0, 4] }); add(dev, tb, "FILL"); tb.counterAxisSizingMode = "FIXED"; tb.resize(360, 64);
const skip = F("Action: اندازه‌گیری نشد", "HORIZONTAL", { pad: [0, 12, 0, 12], r: 24 }); skip.counterAxisSizingMode = "FIXED"; skip.resize(10, 48); skip.primaryAxisSizingMode = "AUTO"; add(skip, await T("اندازه‌گیری نشد", "Button/Primary", "wf/ink")); add(tb, skip);
const ttl = await T("اکسیژن و دما", "Heading/Title", "wf/ink", { name: "Title" }); add(tb, ttl, "FILL");
const back = F("Back", "HORIZONTAL", { main: "CENTER" }); back.primaryAxisSizingMode = "FIXED"; back.counterAxisSizingMode = "FIXED"; back.resize(48, 48); add(back, icon("arrow-back")); add(tb, back);
// 3 body
const body = F("Body", "VERTICAL", { gap: 16, pad: [16, 16, 16, 16], cross: "MAX" }); add(dev, body, "FILL"); body.layoutGrow = 1;
const prog = F("Progress", "HORIZONTAL", { gap: 12 }); add(body, prog, "FILL");
const track = F("Track", "HORIZONTAL", { fill: "wf/box", r: 2 }); track.counterAxisSizingMode = "FIXED"; track.resize(100, 4); add(prog, track, "FILL"); add(prog, await T("۰ از ۸ انجام شد", "Caption/Label", "wf/ink-2", { name: "Progress label" }));
const pr = F("Pond row", "HORIZONTAL", { main: "SPACE_BETWEEN" }); add(body, pr, "FILL");
const tbtn = F("Time button", "HORIZONTAL", { gap: 8, pad: [8, 12, 8, 16], stroke: "wf/line-strong", r: 8 }); const tt = F("Time text", "VERTICAL", { cross: "MAX" }); add(tt, await T("ساعت اندازه‌گیری", "Caption/Regular", "wf/ink-2")); add(tt, await T("الان ۶:۱۰", "Body/Small strong", "wf/ink")); add(tbtn, tt); add(tbtn, icon("clock")); add(pr, tbtn);
const pn = F("Pond picker", "HORIZONTAL", { gap: 4 }); pn.counterAxisSizingMode = "FIXED"; pn.resize(10, 48); pn.primaryAxisSizingMode = "AUTO"; add(pn, icon("chevron-down", "wf/ink-2")); add(pn, await T("استخر ۱", "Heading/Display", "wf/ink", { name: "Pond name" })); add(pr, pn);
const fields = F("Fields", "HORIZONTAL", { gap: 16, cross: "MIN" }); add(body, fields, "FILL");
async function field(label, unit, val, prev, thr, focus) {
  const col = F("Field " + label, "VERTICAL", { gap: 8, cross: "MAX" });
  const head = F("Header", "VERTICAL", { cross: "MAX" }); add(head, await T(label, "Body/Strong")); add(head, await T(unit, "Caption/Regular", "wf/ink-2")); add(col, head, "FILL");
  const grp = F("Input group", "VERTICAL", { gap: 4, cross: "MAX" }); add(col, grp, "FILL");
  const box = F("Input", "HORIZONTAL", { gap: 4, pad: [0, 16, 0, 16], stroke: focus ? "wf/ink" : "wf/line-strong", sw: focus ? 2 : 1, r: 4, main: "MAX", fill: "wf/screen" }); box.counterAxisSizingMode = "FIXED"; box.resize(100, 56);
  add(box, await T(val, "Numeric/Entry", val === "—" ? "wf/ink-3" : "wf/ink", { name: "Value" })); if (focus) { const c = figma.createRectangle(); c.name = "Caret"; c.resize(2, 32); c.fills = [P("wf/ink")]; add(box, c); }
  add(grp, box, "FILL");
  const sup = F("Supporting", "VERTICAL", { cross: "MAX" }); add(sup, await T(prev, "Body/Small strong", "wf/ink-2")); add(sup, await T(thr, "Body/Small", "wf/ink-2")); add(grp, sup, "FILL");
  return col; }
const te = await field("دمای آب", "درجهٔ سانتی‌گراد", "—", "دیروز صبح: ۲۸٫۱", "عادی ۲۰ تا ۳۵", false);
const ox = await field("اکسیژن محلول", "میلی‌گرم در لیتر", "۵٫۶", "دیروز صبح: ۵٫۲", "هشدار زیر ۴٫۰", true);
add(fields, te, "FILL"); add(fields, ox, "FILL");
// 4 bottom bar
const bar = F("Primary action bar", "VERTICAL", { pad: [8, 16, 8, 16], fill: "wf/screen" }); bar.strokes = [P("wf/line")]; bar.strokeTopWeight = 1; bar.strokeBottomWeight = 0; bar.strokeLeftWeight = 0; bar.strokeRightWeight = 0; bar.strokeAlign = "INSIDE"; add(dev, bar, "FILL");
const btn = F("Primary button", "HORIZONTAL", { main: "CENTER", r: 24, fill: "wf/ink" }); btn.counterAxisSizingMode = "FIXED"; btn.resize(328, 48); add(btn, await T("ذخیره و استخر بعدی", "Button/Primary", "wf/inverse", { align: "CENTER" })); add(bar, btn, "FILL");
// 5 keyboard 280 + 6 navigation 24
const kb = F("System keyboard (placeholder)", "VERTICAL", { gap: 4, fill: "wf/box", main: "CENTER" }); kb.counterAxisAlignItems = "CENTER"; kb.primaryAxisSizingMode = "FIXED"; kb.resize(360, 280); add(dev, kb, "FILL"); add(kb, await T("کیبورد عددی سیستم", "Body/Strong", "wf/ink-2", { align: "CENTER" })); add(kb, await T("اندروید decimal-pad؛ کلید عمل «بعدی» فقط از اکسیژن به دما", "Caption/Regular", "wf/ink-2", { align: "CENTER" }));
const nav = F("Navigation bar", "HORIZONTAL", { fill: "wf/box", main: "CENTER" }); nav.counterAxisSizingMode = "FIXED"; nav.resize(360, 24); const h = figma.createRectangle(); h.name = "Handle"; h.resize(108, 4); h.cornerRadius = 2; h.fills = [P("wf/ink-2")]; add(nav, h); add(dev, nav, "FILL");
// notes column
const notes = F("Notes", "VERTICAL", { gap: 16, cross: "MAX" }); add(row, notes); notes.counterAxisSizingMode = "FIXED"; notes.resize(320, 10); notes.primaryAxisSizingMode = "AUTO";
const N = [
 ["نوار بالا", "عنوان دور و دکمهٔ برگشت. «اندازه‌گیری نشد» کار فرعی همین نوار است.", "ارتفاع ۶۴. عنوان ۲۲. دکمهٔ برگشت ۴۸ در راست، «اندازه‌گیری نشد» دکمهٔ متنی ۴۸ در چپ."],
 ["پیشرفت دور", "شمار استخرهای انجام‌شده، کنار نوار.", "نوار ۴ بلند، از راست پر می‌شود. متن ۱۲."],
 ["نام استخر و ساعت", "نام استخر یک بار و درشت. لمس نام یا فلش، برگهٔ «رفتن به استخر دیگر» را باز می‌کند. لمس ساعت، انتخاب ساعت را.", "نام ۲۴. هدف لمس هر دو دست‌کم ۴۸."],
 ["اکسیژن، فیلد فعال", "فوکوس خودکار روی اکسیژن. عدد قبلی و آستانه زیر فیلد.", "کادر ۵۶ با حاشیهٔ فوکوس ۲، عدد ۳۲. متن زیر کادر ۱۴، با فاصلهٔ ۴."],
 ["دما", "همان ساختار اکسیژن، بدون فوکوس.", "کادر ۵۶ با حاشیهٔ ۱. بازهٔ عادی ۲۰ تا ۳۵ زیر کادر."],
 ["یک کار اصلی", "همان لحظه روی گوشی ذخیره می‌کند و استخر بعد را باز می‌کند. در استخر آخر: «ذخیره و دیدن خلاصه».", "دکمه ۴۸، تمام‌عرض، در نوار چسبان بالای کیبورد (۸ بالا و پایین، ۱۶ دو طرف). بعد از تایپ فوکوس خودکار جلو نمی‌رود."],
 ["کیبورد عددی سیستم", "کیبورد خود اندروید (decimal-pad).", "حدود ۲۸۰ بلند. کلید عمل «بعدی» فقط از اکسیژن به دما می‌رود و ذخیره نمی‌کند."]];
const fa = n => String(n).replace(/[0-9]/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
async function badge(n) { const b = F("Badge " + n, "HORIZONTAL", { main: "CENTER", r: 12 }); b.fills = [ORANGE]; b.primaryAxisSizingMode = "FIXED"; b.counterAxisSizingMode = "FIXED"; b.resize(24, 24); add(b, await T(fa(n), "Caption/Label", "wf/inverse", { align: "CENTER", name: "N" })); return b; }
for (const [i, [title, job, rule]] of N.entries()) {
  const card = F("Note " + fa(i + 1), "VERTICAL", { gap: 8, pad: [16, 16, 16, 16], fill: "wf/screen", stroke: "wf/line", r: 12, cross: "MAX" }); add(notes, card, "FILL");
  const hd = F("Header", "HORIZONTAL", { gap: 8 }); add(card, hd, "FILL"); add(hd, await T(title, "Body/Strong"), "FILL"); add(hd, await badge(i + 1));
  for (const [lab, txt] of [["کار", job], ["قاعده", rule]]) { const g = F(lab, "VERTICAL", { cross: "MAX" }); add(card, g, "FILL"); add(g, await T(lab, "Caption/Label", "wf/ink-2")); const t = await T(txt, "Body/Small", "wf/ink", { fill: true }); add(g, t, "FILL"); }
}
// badges + leaders outside the device (absolute in the board; board is not a screen)
const bb = n => n.absoluteBoundingBox; const B = bb(board), D = bb(dev);
const targets = [[tb, "right"], [prog, "right"], [pn, "right"], [ox.findOne(n => n.name === "Input"), "right"], [te.findOne(n => n.name === "Input"), "left"], [btn, "right"], [kb, "right"]];
for (const [i, [t, side]] of targets.entries()) {
  const tbb = bb(t); const cy = Math.round(tbb.y + tbb.height / 2 - B.y);
  const bdg = await badge(i + 1); board.appendChild(bdg); bdg.layoutPositioning = "ABSOLUTE";
  const ln = figma.createLine(); ln.name = "Leader " + fa(i + 1); ln.strokes = [ORANGE]; ln.strokeWeight = 1; board.appendChild(ln); ln.layoutPositioning = "ABSOLUTE";
  if (side === "right") { const bx = Math.round(D.x + D.width - B.x + 36); bdg.x = bx; bdg.y = cy - 12; const x1 = Math.round(Math.min(tbb.x + tbb.width, D.x + D.width) - B.x); ln.x = x1; ln.y = cy; ln.resize(bx - x1, 0); }
  else { const bx = Math.round(D.x - B.x - 60); bdg.x = bx; bdg.y = cy - 12; const x0 = bx + 24; ln.x = x0; ln.y = cy; ln.resize(Math.round(tbb.x - B.x) - x0, 0); }
}
return { board: board.id, device: dev.id, size: [Math.round(board.width), Math.round(board.height)] };
} catch (e) { return "FAIL: " + e.message; }
