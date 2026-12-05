const log = []; const T = (name, fn) => { try { fn(); } catch (e) { log.push("ERR " + name + ": " + e.message); } };
const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name)); const code = f => f.name.split(" · ")[0];
const plat = c => c.startsWith("I") ? "i" : c.startsWith("E") ? "e" : "a";
// kit: sticky inner button 48; critical alert buttons 48; dialog buttons 40; inline question buttons 40; strip hugs; alert badge right; nav title centred; grid pond cell grows; round card inside stroke
const comp = async id => { const n = await figma.getNodeByIdAsync(id); return n.type === "COMPONENT_SET" ? n.children : [n]; };
for (const v of await comp("34:6492")) for (const b of v.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) T("sticky", () => { b.layoutSizingVertical = "FIXED"; b.resize(b.width, 48); });
for (const v of await comp("22:5209")) { for (const b of v.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) T("crit", () => { b.layoutSizingVertical = "FIXED"; b.resize(b.width, 48); }); const top = v.findOne(n => n.name === "Top"); if (top) T("top", () => { top.layoutSizingHorizontal = "FILL"; top.primaryAxisAlignItems = "MAX"; }); const st = v.findOne(n => n.name === "Steps"); if (st) T("steps", () => { st.paddingTop = st.paddingBottom = st.paddingLeft = st.paddingRight = 16; }); }
for (const v of await comp("22:5179")) for (const b of v.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) T("dlg", () => { b.layoutSizingVertical = "FIXED"; b.resize(b.width, 40); });
for (const v of await comp("21:5138")) { T("iq", () => { v.paddingTop = v.paddingBottom = v.paddingLeft = v.paddingRight = 16; }); for (const b of v.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) T("iqb", () => { b.layoutSizingVertical = "FIXED"; b.resize(b.width, 40); }); }
for (const v of await comp("20:4827")) T("strip", () => { v.counterAxisSizingMode = "AUTO"; v.paddingTop = 12; v.paddingBottom = 12; v.minHeight = 48; const t = v.findOne(n => n.type === "TEXT" && n.name === "Text"); if (t) { t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; } });
for (const v of await comp("19:4463")) { const row = v.findOne(n => n.name === "Row"); if (!row) continue; T("nav", () => { const sp = row.children.find(c => c.name === "Spacer"); if (sp) sp.remove(); const a = row.children.find(c => c.name === "Action"), b = row.children.find(c => c.name === "Back"), t = row.children.find(c => c.name === "Title"); a.layoutGrow = 1; a.layoutSizingHorizontal = "FILL"; a.primaryAxisAlignItems = "MIN"; b.layoutGrow = 1; b.layoutSizingHorizontal = "FILL"; b.primaryAxisAlignItems = "MAX"; t.layoutSizingHorizontal = "HUG"; t.textAutoResize = "WIDTH_AND_HEIGHT"; t.textAlignHorizontal = "CENTER"; row.itemSpacing = 16; }); }
for (const v of await comp("22:5308")) T("grid", () => { const cells = v.children.filter(c => c.name === "Cell"); const pond = cells[cells.length - 1]; if (pond) { pond.layoutGrow = 1; pond.layoutSizingHorizontal = "FILL"; } });
for (const v of await comp("21:5111")) T("card", () => { v.strokeAlign = "INSIDE"; });
// frames
for (const f of frames) { const c = code(f), p = plat(c); const M = c.startsWith("E") ? 32 : c.startsWith("MP") || c.startsWith("TL") ? 24 : 16;
  const fullW = f.width - 2 * M - 1;
  for (const b of f.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) T("btn " + c, () => {
    let h; const inSticky = !!(b.parent && b.parent.name === "Sticky action"); const wide = b.width >= Math.min(fullW, 300);
    if (p === "e") h = 40; else if (inSticky || (wide && !/Answers|Buttons/.test(b.parent.name))) h = p === "i" ? 50 : 48; else h = p === "i" ? 44 : 40;
    if (c === "TL1" && inSticky) { h = 48; b.layoutSizingHorizontal = "FIXED"; b.resize(320, h); b.parent.counterAxisAlignItems = "MAX"; }
    if (Math.round(b.height) !== h) { b.layoutSizingVertical = "FIXED"; b.resize(b.width, h); } });
  if (p === "i") for (const a of f.findAll(n => n.name === "Action" && n.parent && /Round card/.test(n.parent.name))) T("ioscard", () => a.resize(a.width, 44));
  // top bar without back keeps the 16 margin
  for (const tb of f.findAll(n => n.type === "INSTANCE" && n.name === "Top bar Android")) T("tb", () => { const k = keyOf(tb, "Show back"); if (tb.componentProperties[k].value === false) tb.paddingRight = 16; });
  // status rows start at the right margin
  for (const r of f.findAll(n => n.layoutMode === "HORIZONTAL" && /^(Saved|Queued|Draft status)$/.test(n.name))) T("row", () => { r.layoutSizingHorizontal = "FILL"; r.primaryAxisAlignItems = "MAX"; });
  // list rows 72
  for (const r of f.findAll(n => n.type === "INSTANCE" && n.name.startsWith("List row"))) T("lr", () => { if (Math.round(r.height) !== 72) { r.layoutSizingVertical = "FIXED"; r.resize(r.width, 72); } });
  // sheets full-bleed to the bottom, covering the gesture/home area
  const sh = f.children.find(n => n.name === "Sheet" && n.layoutPositioning === "ABSOLUTE"); if (sh) T("sheet " + c, () => { sh.paddingBottom = p === "i" ? 34 : 24; sh.y = f.height - sh.height; sh.x = 0; sh.resize(f.width, sh.height); sh.y = f.height - sh.height; });
  // snackbar 16 margins
  for (const s of f.findAll(n => n.type === "INSTANCE" && n.name.startsWith("Snackbar"))) T("snack", () => { if (s.layoutPositioning === "ABSOLUTE") { s.x = 16; s.resize(f.width - 32, s.height); } else { s.parent.paddingLeft = 16; s.parent.paddingRight = 16; } });
  // gesture/home area matches a bottom navigation above it
  const kids = f.children; for (let i = 1; i < kids.length; i++) if (/gesture|home indicator/i.test(kids[i].name) && /Bottom nav|Tab bar/.test(kids[i - 1].name)) T("ges", () => { kids[i].fills = kids[i - 1].fills; });
  // desktop: grid rows fill the table, footers sit under the table
  if (c.startsWith("E")) { for (const r of f.findAll(n => n.type === "INSTANCE" && n.name === "Grid row")) T("gr", () => { r.layoutSizingHorizontal = "FILL"; }); const inner = f.findOne(n => n.name === "Inner"); if (inner) { for (const s of inner.children.filter(k => k.name === "Spacer")) s.remove(); inner.itemSpacing = 16; } const ms = f.findOne(n => n.name === "Modal status"); if (ms) T("ms", () => { ms.paddingLeft = 24; ms.paddingRight = 24; const st = ms.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Send status")); if (st) { st.paddingLeft = 0; st.paddingRight = 0; } }); }
  // 200%: text action on the 16 margin
  if (/^A2[ae]$/.test(c)) { const ta = f.findOne(n => n.name === "Top action 200%"); if (ta) T("ta", () => { ta.paddingLeft = 4; }); }
  if (c === "A2d") { const ct = f.findOne(n => n.name === "Content"); if (ct) T("a2d", () => { ct.itemSpacing = Math.max(ct.itemSpacing, 16); }); }
}
// MP2 table: tablet column widths
const MP2 = frames.find(f => code(f) === "MP2"); for (const r of MP2.findAll(n => n.name === "Pond row" || n.name === "Head")) T("mp2", () => { const cs = r.children.filter(k => k.name === "C"); const [tm, te, ox] = cs; for (const [cc, w] of [[tm, 96], [te, 112], [ox, 128]]) if (cc) cc.resize(w, cc.height); });
return log;
