const V = {}; for (const col of await figma.variables.getLocalVariableCollectionsAsync()) for (const id of col.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); V[col.name + "/" + v.name] = v; }
const P = n => figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[n]);
const KIT = await figma.getNodeByIdAsync("19:4255"); const log = [];
for (const id of ["24:7724", "25:8611", "36:8979"]) {
  const f = await figma.getNodeByIdAsync(id); const T = f.findOne(n => n.name === "Summary table"); if (!T) { log.push("no table " + id); continue; }
  const head = T.children.find(n => n.name === "Head"); const ht = head.findAll(n => n.type === "TEXT").find(t => t.characters === "وضعیت در دور"); if (ht) { await figma.loadFontAsync(ht.fontName); ht.characters = "وضعیت"; }
  for (const r of T.children.filter(n => n.name === "Pond row" || n.name === "Head")) {
    const cells = r.children.filter(n => n.name === "C");
    // cells are in visual LTR order; columns RTL: [status, time, temp, oxygen, pond]
    for (const c of cells) { if (c.paddingLeft < 8) c.paddingLeft = 8; }
    const ox = cells[cells.length - 2]; if (ox) ox.primaryAxisAlignItems = "MAX";
  }
  // pond 5: show the reason under the row
  const rows = T.children; const p5 = rows.find(r => r.name === "Pond row" && r.findOne(t => t.type === "TEXT" && t.characters === "استخر ۵"));
  const sev = T.children.find(n => n.name === "Severity line");
  if (p5 && sev && !T.children.find(n => n.name === "Reason line")) {
    const rl = sev.clone(); rl.name = "Reason line"; T.insertChild(T.children.indexOf(p5) + 1, rl); rl.layoutSizingHorizontal = "FILL";
    rl.fills = [P("Wireframe/wf/box")]; const t = rl.findOne(n => n.type === "TEXT"); await figma.loadFontAsync(t.fontName); t.characters = "استخر ۵ اندازه‌گیری نشد. دلیل: دسترسی نشد"; t.fills = [P("Wireframe/wf/ink-2")];
    const oi = rl.findOne(n => n.name === "Icon/critical"); const ii = KIT.children.find(n => n.name === "Icon/info").createInstance(); rl.insertChild(rl.children.indexOf(oi), ii); ii.resize(oi.width, oi.height); for (const v of ii.findAll(n => "strokes" in n && n.strokes.length)) v.strokes = [P("Wireframe/wf/ink-2")]; ii.name = "Icon/info"; oi.remove();
    log.push("reason " + id);
  }
}
// A7b: version change, one wrapping statement and a short chip
const q = await figma.getNodeByIdAsync("25:8751"); const qp = q.parent; await figma.loadFontAsync(q.fontName);
q.characters = "استخر ۱، اکسیژن: ۵٫۴ تازه است و در صف ارسال است؛ ۵٫۶ قبلاً رسیده بود."; q.textAutoResize = "HEIGHT"; q.layoutSizingHorizontal = "FILL"; qp.counterAxisAlignItems = "CENTER";
const chip = qp.children.find(n => n.name === "Record status"); const ct = await figma.getNodeByIdAsync("I25:8752;20:4835"); await figma.loadFontAsync(ct.fontName); ct.characters = "در صف";
qp.layoutSizingHorizontal = "FILL";
return { log, qw: Math.round(qp.width), qh: Math.round(qp.height) };
