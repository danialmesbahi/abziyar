const r4 = v => v % 4 === 0 ? v : v % 4 === 2 ? (v >= 10 ? v - 2 : v + 2) : v % 4 === 1 ? v - 1 : v + 1;
const K = ["itemSpacing", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]; const log = {}; let n = 0;
const fix = node => { for (const k of K) { const v = node[k]; if (typeof v === "number" && v % 4) { try { node[k] = r4(v); n++; log[node.name.slice(0, 14) + ":" + v] = r4(v); } catch (e) {} } } };
const roots = [await figma.getNodeByIdAsync("19:4255"), await figma.getNodeByIdAsync("34:6491"), await figma.getNodeByIdAsync("34:6492")];
for (const r of roots) { if (r.layoutMode) fix(r); for (const x of r.findAll(x => (x.type === "FRAME" || x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.layoutMode && x.layoutMode !== "NONE")) fix(x); }
const kitN = n;
const FLOW = await figma.getNodeByIdAsync("23:5954");
for (const f of FLOW.children.filter(x => x.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(x.name))) for (const x of f.findAll(x => (x.type === "FRAME" || x.type === "INSTANCE") && x.layoutMode && x.layoutMode !== "NONE")) fix(x);
return { kitN, total: n, log };
