const page = figma.currentPage; const b = page.children.find(n => n.name === "A2 مرجع"); const B = b.absoluteBoundingBox;
const pad = 200; const near = page.children.filter(n => n !== b && n.x < B.x + B.width + pad && n.x + n.width > B.x - pad && n.y < B.y + B.height + pad && n.y + n.height > B.y - pad).map(n => n.type + " " + n.name);
const texts = b.findAll(n => n.type === "TEXT").map(t => t.characters.slice(0, 40) + " @" + t.fontSize);
const inter = []; const bb = n => n.absoluteBoundingBox; const hit = (a, c) => a.x < c.x + c.width - 0.5 && a.x + a.width > c.x + 0.5 && a.y < c.y + c.height - 0.5 && a.y + a.height > c.y + 0.5;
for (const p of [b, ...b.findAll(n => "children" in n)]) { const k = p.children.filter(c => c.visible !== false); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (hit(bb(k[i]), bb(k[j]))) inter.push(p.name.slice(0, 16) + ": " + k[i].name.slice(0, 18) + " × " + k[j].name.slice(0, 18)); }
const outside = b.findAll(n => n.parent && n.parent !== b && n.type !== "VECTOR").filter(n => { const a = bb(n), q = bb(n.parent); return a && q && (a.x < q.x - 0.5 || a.y < q.y - 0.5 || a.x + a.width > q.x + q.width + 0.5 || a.y + a.height > q.y + q.height + 0.5); }).map(n => n.name.slice(0, 20) + " in " + n.parent.name.slice(0, 16));
const sizes = [...new Set(b.findAll(n => n.type === "TEXT").map(t => t.fontSize))].sort((x, y) => x - y);
const sp = [...new Set(b.findAll(n => n.layoutMode && n.layoutMode !== "NONE").flatMap(n => [n.itemSpacing, n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft]))].sort((x, y) => x - y);
return { nearOnCanvas: near, textCount: texts.length, sizes, spacing: sp, intersections: inter, outside };
