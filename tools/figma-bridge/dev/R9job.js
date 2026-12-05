const f = FLOW.children.find(n => n.type === "FRAME" && n.name.startsWith("A7a · "));
const b = f.findAll(n => n.type === "INSTANCE" && n.name === "Button v2").find(b => Math.round(b.height) === 56);
let anc = []; for (let p = b.parent; p && p !== f; p = p.parent) anc.push(p.name + ":" + p.type);
const isInInst = anc.some(a => a.endsWith("INSTANCE"));
if (!isInInst) { const lab = b.findOne(n => n.type === "TEXT").characters; const nb = await VI(C.button, "Kind=Primary, State=Default", { Label: lab }); const p = b.parent; p.insertChild(p.children.indexOf(b), nb); nb.layoutSizingHorizontal = "FILL"; b.remove(); return ["replaced", Math.round(nb.height), anc]; }
return ["in instance", anc];
