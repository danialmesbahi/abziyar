const STY = Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s => [s.name, s]));
for (const s of Object.values(STY)) await figma.loadFontAsync(s.fontName);
const fa = n => String(n).replace(/[0-9]/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
const log = [];
// 1) numeric field: comparison text larger, 4pt spacing
const num = await figma.getNodeByIdAsync("21:4975");
for (const v of num.children) {
  v.itemSpacing = 8;
  const meta = v.findOne(n => n.name === "Meta"); meta.itemSpacing = 4;
  const prev = meta.findOne(n => n.type === "TEXT" && n.name === "Prev"), thr = meta.findOne(n => n.type === "TEXT" && n.name === "Thr");
  if (prev) await prev.setTextStyleIdAsync(STY["Body/Regular"].id);
  if (thr) await thr.setTextStyleIdAsync(STY["Body/Small"].id);
  for (const n of v.findAll(x => x.layoutMode && x.layoutMode !== "NONE")) for (const k of ["itemSpacing", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]) if (n[k] % 4) { log.push(v.name + ":" + n.name + ":" + k + "=" + n[k]); n[k] = Math.round(n[k] / 4) * 4; }
}
// 2) progress: completion count, not pond identity
const pr = await figma.getNodeByIdAsync("21:5041");
for (const v of pr.children) { v.itemSpacing = 8; const k = Number(v.name.split("=")[1]); const t = v.findOne(n => n.type === "TEXT"); await figma.loadFontAsync(t.fontName); t.characters = fa(k - 1) + " از ۸ انجام شد"; }
// 3) top bar Android: action hugs its label
const ta = await figma.getNodeByIdAsync("19:4437"); const act = ta.findOne(n => n.name === "Action"); const al = act.findOne(n => n.type === "TEXT");
al.textAutoResize = "WIDTH_AND_HEIGHT"; act.layoutSizingHorizontal = "HUG"; act.counterAxisSizingMode = "FIXED"; act.resize(act.width, 48);
const title = ta.findOne(n => n.name === "Title"); title.layoutSizingHorizontal = "FILL"; if (title.textAutoResize === "WIDTH_AND_HEIGHT") title.textAutoResize = "HEIGHT"; title.textTruncation = "ENDING";
// instances in the flow: clear overrides that pin Action width; progress text overrides
const FLOW = await figma.getNodeByIdAsync("23:5954");
let fixedTop = 0, prog = 0;
for (const i of FLOW.findAll(n => n.type === "INSTANCE" && n.mainComponent && n.mainComponent.id === "19:4437")) { const a = i.findOne(n => n.name === "Action"); if (a && a.layoutSizingHorizontal !== "HUG") { a.layoutSizingHorizontal = "HUG"; fixedTop++; } const t = a && a.findOne(n => n.type === "TEXT"); if (t && t.textAutoResize !== "WIDTH_AND_HEIGHT") t.textAutoResize = "WIDTH_AND_HEIGHT"; }
for (const i of FLOW.findAll(n => n.type === "INSTANCE" && n.mainComponent && n.mainComponent.parent && n.mainComponent.parent.id === "21:5041")) { const k = Number(i.mainComponent.name.split("=")[1]); const t = i.findOne(n => n.type === "TEXT"); await figma.loadFontAsync(t.fontName); t.characters = fa(k - 1) + " از ۸ انجام شد"; prog++; }
return { log, fixedTop, prog, actW: act.width };
