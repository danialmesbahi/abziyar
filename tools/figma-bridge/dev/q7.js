const w = (n, d) => n.name.slice(0, 18) + (n.type === "TEXT" ? "«" + n.characters.slice(0, 40) + "»" : "") + "[" + Math.round(n.y) + "+" + Math.round(n.height) + (n.layoutMode && n.layoutMode !== "NONE" ? " " + n.layoutMode[0] + " g" + n.itemSpacing : "") + "]" + (d < 3 && (n.type === "FRAME") ? "{" + n.children.map(c => w(c, d + 1)).join(", ") + "}" : "");
const A2a = await figma.getNodeByIdAsync("41:10225"), A2e = await figma.getNodeByIdAsync("41:10321");
const E2 = await figma.getNodeByIdAsync("25:10479");
const s = await figma.getNodeByIdAsync("23:5954"); const nA8b = s.children.find(n => n.name.startsWith("Notes · A8b")); const nE4 = s.children.find(n => n.name.startsWith("Notes · E4"));
const notes = c => c.children.map((k, i) => i + ":" + Object.entries(k.componentProperties).filter(([a, v]) => v.type === "TEXT").map(([a, v]) => a.split("#")[0][0] + "=" + v.value.slice(0, 160)).join(" / "));
const tab = await figma.getNodeByIdAsync("20:4630"); const tv = tab.type === "COMPONENT_SET" ? tab.children[0] : tab;
const ban = await figma.getNodeByIdAsync("22:5198");
return { A2a: w(A2a, 0), A2e: w(A2e, 0), E2: E2.findAll(t => t.type === "TEXT" && t.absoluteBoundingBox.width > 0).filter(t => !/Cell|Input/.test(t.parent.name)).map(t => t.id + "|" + t.parent.name.slice(0, 12) + "|" + t.characters.slice(0, 90)), A8b: notes(nA8b), E4n: notes(nE4), tab: w(tv, 0), ban: ban.type + " " + (ban.children ? ban.children.map(c => c.name).join(",") : "") + " props:" + Object.keys(ban.componentPropertyDefinitions || {}).join(",") };
