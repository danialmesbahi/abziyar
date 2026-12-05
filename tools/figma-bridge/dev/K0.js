const KIT = await figma.getNodeByIdAsync("19:4255"); const out = [];
const comps = KIT.findAll(n => n.type === "COMPONENT" && !(n.parent && n.parent.type === "COMPONENT_SET")).concat(KIT.findAll(n => n.type === "COMPONENT_SET"));
for (const c of comps) {
  const v = c.type === "COMPONENT_SET" ? c.children[0] : c;
  const fs = [...new Set(v.findAll(t => t.type === "TEXT").map(t => t.fontSize))].join(",");
  const sp = [...new Set(v.findAll(n => n.layoutMode && n.layoutMode !== "NONE").concat(v.layoutMode && v.layoutMode !== "NONE" ? [v] : []).flatMap(n => [n.itemSpacing, n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft]))].sort((a, b) => a - b).join(",");
  const abs = v.findAll(n => n.layoutPositioning === "ABSOLUTE").length;
  out.push(c.id + "|" + c.name.slice(0, 28) + "|" + (c.type === "COMPONENT_SET" ? c.children.length + "v" : "") + "|" + Math.round(v.width) + "x" + Math.round(v.height) + "|fs " + fs + "|sp " + sp + (abs ? "|abs " + abs : "") + (v.layoutMode === "NONE" ? "|NOAL" : ""));
}
return out;
