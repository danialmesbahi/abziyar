const sty = (await figma.getLocalTextStylesAsync()).map(s => s.name + " " + s.fontSize + "/" + (s.lineHeight.value||"a") + " " + s.fontName.style);
const ids = { numeric: "21:4975", progress: "21:5041", topA: "19:4437", inlineQ: "21:5138", button: "20:4897", grid: "22:5308", listRow: "21:5054", round: "21:5111" };
const out = { sty };
for (const [k, id] of Object.entries(ids)) { const n = await figma.getNodeByIdAsync(id); out[k] = { type: n.type, variants: n.type === "COMPONENT_SET" ? n.children.map(c => c.name).slice(0, 12) : null, props: Object.keys(n.componentPropertyDefinitions || {}).slice(0, 12) }; }
const walk = (n, d = 0) => (n.name + (n.type === "TEXT" ? "[T " + n.fontSize + " «" + n.characters.slice(0, 14) + "»]" : n.layoutMode && n.layoutMode !== "NONE" ? "[" + n.layoutMode[0] + " gap" + n.itemSpacing + " p" + [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].join(",") + " w" + Math.round(n.width) + " " + n.layoutSizingHorizontal + "]" : "") + ("children" in n && d < 4 ? " {" + n.children.map(c => walk(c, d + 1)).join("; ") + "}" : ""));
const num = (await figma.getNodeByIdAsync("21:4975")).children[0]; out.numTree = walk(num);
const pr = (await figma.getNodeByIdAsync("21:5041")).children[0]; out.progTree = walk(pr);
const ta = await figma.getNodeByIdAsync("19:4437"); out.topTree = walk(ta);
return out;
