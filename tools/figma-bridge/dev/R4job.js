const log = [];
const wh = await figma.getNodeByIdAsync("19:4464"); const act = wh.findOne(n => n.name === "Actions"); if (act && act.children.length === 0) { act.visible = false; log.push("web actions hidden"); }
// inline question: confirm fills, correct hugs
const iq = await figma.getNodeByIdAsync("21:5138"); const ans = iq.findOne(n => n.name === "Answers"); if (ans) { const bs = ans.children; if (bs.length === 2) { bs[0].layoutSizingHorizontal = "HUG"; bs[1].layoutSizingHorizontal = "FILL"; } }
const S = FLOW; const frames = S.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
for (const f of frames) {
  for (const q of f.findAll(n => n.type === "INSTANCE" && n.name === "Inline question")) { const a = q.findOne(n => n.name === "Answers"); if (a && a.children.length === 2) { a.children[0].layoutSizingHorizontal = "HUG"; a.children[1].layoutSizingHorizontal = "FILL"; } }
  for (const c of f.findAll(n => n.type === "INSTANCE" && n.name === "Round card v2")) if (Math.round(c.height) !== 80) { c.resize(c.width, 80); log.push("card " + f.name.slice(0, 4)); }
  for (const r of f.findAll(n => n.type === "INSTANCE" && n.name === "Grid row")) { const mc = await r.getMainComponentAsync(); const want = mc.name.includes("Header") ? 40 : 48; if (Math.round(r.height) !== want) r.resize(r.width, want); }
  for (const cl of f.findAll(n => n.name === "Close" && n.layoutMode && n.findOne(t => t.type === "TEXT"))) { cl.layoutSizingHorizontal = "HUG"; cl.paddingLeft = 8; cl.paddingRight = 8; }
  for (const t of f.findAll(n => n.type === "TEXT" && n.name === "Sub" && n.parent.name === "Sub row")) { t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; }
  for (const t of f.findAll(n => n.type === "TEXT" && n.characters === "وضعیت در دور" && n.parent.name === "C")) { await loadT(t); t.characters = "وضعیت"; }
}
// phone summary tables: size columns to their content, status takes the rest
for (const f of frames) for (const T of f.findAll(n => n.name === "Summary table")) {
  const rows = T.children.filter(r => r.name === "Pond row" || r.name === "Head"); if (!rows.length) continue;
  const ncol = rows[0].children.filter(c => c.name === "C").length; const need = new Array(ncol).fill(0);
  for (const r of rows) { const cs = r.children.filter(c => c.name === "C"); cs.forEach((c, i) => { let w = 0; for (const k of c.children) if (k.visible !== false) w += (k.type === "TEXT" ? (k.textAutoResize = "WIDTH_AND_HEIGHT", k.width) : k.width) + c.itemSpacing; need[i] = Math.max(need[i], Math.ceil(w - c.itemSpacing + c.paddingLeft + c.paddingRight)); }); }
  // visual order is LTR: [status, time, temp, oxygen, pond]; status index 0 fills
  for (const r of rows) { const cs = r.children.filter(c => c.name === "C"); cs.forEach((c, i) => { if (i === 0) { c.layoutSizingHorizontal = "FILL"; } else { c.layoutSizingHorizontal = "FIXED"; c.resize(need[i] + 4, c.height); } const t = c.findOne(k => k.type === "TEXT"); if (t && i !== 0) { t.layoutSizingHorizontal = "FILL"; } if (t && i === 0) { t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; } }); }
  const st = rows[0].children.filter(c => c.name === "C")[0]; log.push(f.name.slice(0, 4) + " need " + need.join(",") + " status " + Math.round(st.width));
}
return log;
