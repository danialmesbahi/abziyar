const log = []; const T = async (nm, fn) => { try { await fn(); } catch (e) { log.push("ERR " + nm + ": " + e.message); } };
const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name)); const F = c => frames.find(f => f.name.startsWith(c + " · "));
// A2b: 48 primary, 8 gap under the header
await T("a2b", () => { const f = F("A2b"); const main = f.findOne(n => n.name === "Main"); main.paddingTop = 8; main.paddingBottom = 0; const b = main.findOne(n => n.type === "INSTANCE" && n.name === "Button v2"); b.layoutSizingVertical = "FIXED"; b.resize(b.width, 48); log.push("a2b total " + f.children.reduce((s, c) => s + c.height, 0)); });
// A7c current row from the right margin
await T("a7c", () => { const r = F("A7c").findOne(n => n.name === "Current" && n.layoutMode === "HORIZONTAL"); r.layoutSizingHorizontal = "FILL"; r.primaryAxisAlignItems = "MAX"; });
// iOS nav: title centred absolutely, sides keep their content
const nav = await figma.getNodeByIdAsync("19:4463");
for (const v of nav.children) await T("nav", () => { const row = v.findOne(n => n.name === "Row"); const t = row.children.find(c => c.name === "Title"); const a = row.children.find(c => c.name === "Action"), b = row.children.find(c => c.name === "Back");
  a.layoutGrow = 0; a.layoutSizingHorizontal = "HUG"; b.layoutGrow = 0; b.layoutSizingHorizontal = "HUG"; row.primaryAxisAlignItems = "SPACE_BETWEEN";
  if (v.name.includes("Inline")) { t.layoutPositioning = "ABSOLUTE"; t.textAutoResize = "NONE"; t.resize(180, 22); t.textAlignHorizontal = "CENTER"; t.textTruncation = "ENDING"; t.constraints = { horizontal: "CENTER", vertical: "CENTER" }; t.x = (row.width - 180) / 2; t.y = (row.height - 22) / 2; } else { t.visible = false; } });
// round card: iOS variants with 44 action; stroke never shifts content
const rc = await figma.getNodeByIdAsync("21:5111");
if (!rc.children.some(c => c.name.includes("Platform="))) { const base = rc.children.slice(); for (const v of base) { const c = v.clone(); rc.appendChild(c); c.name = v.name + ", Platform=iOS"; v.name = v.name + ", Platform=Android"; const a = c.findOne(n => n.name === "Action"); if (a) a.resize(a.width, 44); } }
for (const v of rc.children) { v.strokeAlign = "INSIDE"; v.strokesIncludedInLayout = false; }
for (const c of ["I1", "I8"]) for (const i of F(c).findAll(n => n.type === "INSTANCE" && n.name === "Round card v2")) await T("rcswap", async () => { const m = await i.getMainComponentAsync(); const want = m.name.replace("Platform=Android", "Platform=iOS"); const v = rc.children.find(x => x.name === want); if (v && v !== m) { i.swapComponent(v); i.resize(i.width, 80); } });
// desktop grid: pond column 200, status column takes the rest
const g = await figma.getNodeByIdAsync("22:5308"); for (const v of g.children) await T("grid", () => { const cells = v.children.filter(c => c.name === "Cell"); const pond = cells[cells.length - 1], st = cells[0]; pond.layoutGrow = 0; pond.layoutSizingHorizontal = "FIXED"; pond.resize(200, pond.height); st.layoutGrow = 1; st.layoutSizingHorizontal = "FILL"; });
// sheets: one bottom inset
for (const f of frames) { const sh = f.children.find(n => n.name === "Sheet" && n.layoutPositioning === "ABSOLUTE"); if (!sh) continue; await T("sheet", () => { const last = sh.children[sh.children.length - 1]; if (last && last.layoutMode && last.layoutMode !== "NONE") last.paddingBottom = 0; sh.paddingBottom = f.name.startsWith("I") ? 32 : 24; sh.y = f.height - sh.height; }); }
// E2 modal status uses the alert's own inset
await T("e2", () => { const f = F("E2"); const cr = f.findOne(n => n.type === "INSTANCE" && n.name.startsWith("Critical")); const ms = f.findOne(n => n.name === "Modal status"); const inset = cr.paddingLeft || 24; ms.paddingLeft = inset; ms.paddingRight = inset; log.push("e2 inset " + inset); });
// A7a sticky at the same y as A7
await T("a7a", () => { const a = F("A7"), b = F("A7a"); const sa = a.findOne(n => n.type === "INSTANCE" && n.name === "Sticky action"); const sb = b.findAll(n => n.type === "INSTANCE" && n.name === "Button v2").find(x => x.findOne(t => t.type === "TEXT" && t.characters === "پایان دور")); log.push("a7 sticky y " + (sa && Math.round(sa.absoluteBoundingBox.y - a.y)) + " a7a btn y " + (sb && Math.round(sb.absoluteBoundingBox.y - b.y)) + " parent " + (sb && sb.parent.name)); });
return log;
