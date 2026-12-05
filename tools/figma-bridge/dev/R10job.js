const log = []; const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const fcode = f => f.name.split(" · ")[0]; const F = c => frames.find(f => fcode(f) === c);
// 1 round title on Android/tablet entry screens fits the top bar
for (const f of frames) for (const tb of f.findAll(n => n.type === "INSTANCE" && n.name === "Top bar Android")) { const k = keyOf(tb, "Title"); const v = tb.componentProperties[k].value; if (/^(دور )?اکسیژن و دمای صبح$/.test(v)) { tb.setProperties({ [k]: "اکسیژن و دما" }); log.push("title " + fcode(f)); } }
// 2 sheet frames use the same pond row as the entry screen
const srcRow = F("A2").findOne(n => n.name === "Pond row" && n.findOne(x => x.name === "Pond picker"));
for (const [c, pond, tm] of [["A6", "استخر ۵", "الان ۶:۲۰"], ["A6a", "استخر ۵", "الان ۶:۲۰"], ["I6", "استخر ۵", "الان ۶:۲۰"]]) {
  const f = F(c); const head = f.findOne(n => n.name === "Pond" && n.type === "FRAME" && n.findOne(t => t.type === "TEXT" && t.characters === pond)); if (!head) { log.push("no head " + c); continue; }
  const row = srcRow.clone(); const p = head.parent; p.insertChild(p.children.indexOf(head), row); row.layoutSizingHorizontal = "FILL"; head.remove();
  const pn = row.findOne(t => t.type === "TEXT" && t.name === "Pond name"); await loadT(pn); pn.characters = pond;
  const tt = row.findOne(t => t.type === "TEXT" && t.characters.startsWith("الان")); await loadT(tt); tt.characters = tm;
  if (c === "I6") { const STL = await figma.getLocalTextStylesAsync(); const by = Object.fromEntries(STL.map(s => [s.name, s])); for (const t of row.findAll(t => t.type === "TEXT")) await t.setTextStyleIdAsync(by[t.fontSize >= 22 ? "iOS/Title2" : t.fontName.style === "Bold" ? "iOS/Footnote" : "iOS/Caption"].id); }
  log.push("row " + c);
}
// 3 tablet portrait: one 560 column, content and action share its edges
for (const c of ["MP1", "MP2"]) { const f = F(c); const st = f.findOne(n => n.type === "INSTANCE" && n.name === "Sticky action"); if (st) { st.paddingLeft = 0; st.paddingRight = 0; const col = st.parent; for (const k of col.children) if (k !== st && k.layoutMode && k.layoutMode !== "NONE") { k.paddingLeft = 0; k.paddingRight = 0; } log.push(c + " col " + col.name + " " + Math.round(col.width)); } }
// 4 tablet landscape: action aligns with the table
{ const f = F("TL1"); const st = f.findOne(n => n.type === "INSTANCE" && n.name === "Sticky action"); if (st) { st.paddingLeft = 0; st.paddingRight = 0; } }
// 5 desktop footer: primary at the start (right), shortcuts at the end
for (const c of ["E1", "E2", "E3", "E4"]) { const ft = F(c).findOne(n => n.name === "Footer"); if (ft) { ft.layoutSizingHorizontal = "FILL"; ft.primaryAxisAlignItems = "SPACE_BETWEEN"; ft.counterAxisAlignItems = "CENTER"; const b = ft.children.find(k => k.type === "INSTANCE" && k.name === "Button v2"); if (b && ft.children.indexOf(b) !== ft.children.length - 1) ft.appendChild(b); log.push(c + " footer " + ft.children.map(k => k.name.slice(0, 8)).join("|")); } }
// 6 200%: viewport grows, frames clearly labelled as an accessibility test
for (const c of ["A2a", "A2e"]) { const f = F(c); const vp = f.children.find(n => n.name.startsWith("Viewport")); if (vp) { vp.layoutGrow = 1; }
  const R = f.x + f.width; const lab = FLOW.children.find(n => n.type === "INSTANCE" && n.name === "Frame label" && Math.abs(n.x + n.width - R) < 6 && n.y < f.y && n.y > f.y - 200); if (lab) { const k = keyOf(lab, "State"); const v = lab.componentProperties[k].value; if (!v.startsWith("آزمون دسترس‌پذیری")) lab.setProperties({ [k]: "آزمون دسترس‌پذیری: فونت سیستم ۲۰۰٪ | " + v }); lab.x = R - lab.width; lab.y = f.y - lab.height - 12; } }
// 7 layout grids per size class
const grid = (count, margin, gutter) => [{ pattern: "COLUMNS", alignment: "STRETCH", count, gutterSize: gutter, offset: margin, visible: false, color: { r: 0.9, g: 0.2, b: 0.2, a: 0.08 } }];
for (const f of frames) { const c = fcode(f); f.layoutGrids = c.startsWith("E") ? grid(12, 32, 24) : c.startsWith("TL") ? grid(12, 24, 16) : c.startsWith("MP") ? grid(8, 24, 16) : grid(4, 16, 8); }
return log;
