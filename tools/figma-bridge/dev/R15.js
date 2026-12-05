const out = [];
async function platformize(id, variants) {
  let base = await figma.getNodeByIdAsync(id); let set;
  if (base.type === "COMPONENT_SET") set = base; else {
    const parent = base.parent; const idx = parent.children.indexOf(base); const nm = base.name; const comps = [base];
    for (const [pv, h] of variants.slice(1)) { const c = base.clone(); c.name = "Platform=" + pv; parent.appendChild(c); for (const b of c.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) { b.layoutSizingVertical = "FIXED"; b.resize(b.width, h); } c.x = base.x + base.width + 40 * comps.length; comps.push(c); }
    base.name = "Platform=" + variants[0][0];
    set = figma.combineAsVariants(comps, parent, idx); set.name = nm; set.layoutMode = "HORIZONTAL"; set.itemSpacing = 24; set.counterAxisSizingMode = "AUTO"; set.primaryAxisSizingMode = "AUTO";
  }
  out.push(set.name + " -> " + set.children.map(c => c.name).join(",")); return set;
}
const sticky = await platformize("34:6492", [["Android", 48], ["iOS", 50]]);
const crit = await platformize("22:5209", [["Android", 48], ["iOS", 50], ["Desktop", 40]]);
const S = await figma.getNodeByIdAsync("23:5954");
for (const f of S.children.filter(n => n.type === "FRAME" && /^(I|E)[0-9]/.test(n.name))) {
  const pv = f.name.startsWith("I") ? "iOS" : "Desktop";
  for (const i of f.findAll(n => n.type === "INSTANCE" && (n.name === "Sticky action" || n.name.startsWith("Critical alert")))) { const m = await i.getMainComponentAsync(); const set = m.parent && m.parent.type === "COMPONENT_SET" ? m.parent : null; if (!set) continue; const v = set.children.find(c => c.name === "Platform=" + pv); if (v && v !== m) { i.swapComponent(v); out.push(f.name.slice(0, 4) + " " + i.name + " -> " + pv); } }
}
return out;
