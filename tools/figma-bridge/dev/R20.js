const rc = await figma.getNodeByIdAsync("21:5111"); const out = [];
const path = (n, root) => { const p = []; for (let x = n; x && x !== root; x = x.parent) p.unshift(x.name + "#" + x.parent.children.indexOf(x)); return p.join("/"); };
for (const ios of rc.children.filter(v => v.name.includes("Platform=iOS"))) {
  const and = rc.children.find(v => v.name === ios.name.replace("Platform=iOS", "Platform=Android"));
  const refs = {}; for (const n of and.findAll(x => x.componentPropertyReferences && Object.keys(x.componentPropertyReferences).length)) refs[path(n, and)] = n.componentPropertyReferences;
  for (const n of ios.findAll(() => true)) { const r = refs[path(n, ios)]; if (r && JSON.stringify(n.componentPropertyReferences || {}) !== JSON.stringify(r)) { try { n.componentPropertyReferences = r; out.push(ios.name.slice(0, 22) + " " + n.name); } catch (e) { out.push("err " + e.message); } } }
}
const f = await figma.getNodeByIdAsync("25:9148"); const t = f.findAll(n => n.type === "INSTANCE" && n.name === "Round card v2").map(c => c.findOne(x => x.type === "TEXT" && x.name !== "Sub" && x.characters.length > 4).characters);
return { out, t };
