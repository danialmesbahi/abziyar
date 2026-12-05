const K = await figma.getNodeByIdAsync("19:4255");
const comps = K.children.filter(n => (n.type === "COMPONENT" || n.type === "COMPONENT_SET") && !n.name.startsWith("Icon/"));
const caps = Object.fromEntries(K.children.filter(n => n.name.startsWith("Caption · ")).map(n => [n.name.slice(10), n]));
const icons = K.children.filter(n => n.name.startsWith("Icon/") || n.name.startsWith("Caption · Icon/"));
const others = K.children.filter(n => !comps.includes(n) && !icons.includes(n) && !Object.values(caps).includes(n));
const top = Math.max(...icons.concat(others.filter(o => o.y < Math.min(...comps.map(c => c.y)))).map(n => n.y + n.height)) + 80;
comps.sort((a, b) => (a.y - b.y) || (a.x - b.x));
let x = 80, y = top, rowH = 0; const W = K.width - 80; const placed = [];
for (const c of comps) { const cap = caps[c.name]; const ch = cap ? cap.height + 8 : 0; const w = Math.max(c.width, cap ? cap.width : 0);
  if (x + w > W) { x = 80; y += rowH + 64; rowH = 0; }
  c.x = x; c.y = y + ch; if (cap) { cap.x = x; cap.y = y; } x += w + 64; rowH = Math.max(rowH, c.height + ch); placed.push(c.name.slice(0, 12)); }
const bottom = y + rowH + 80; if (bottom > K.height) K.resizeWithoutConstraints(K.width, bottom);
const kids = K.children; const ov = []; for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { const a = kids[i], b = kids[j]; if (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) ov.push(a.name.slice(0, 14) + "×" + b.name.slice(0, 14)); }
const secs = figma.currentPage.children.filter(n => n.type === "SECTION").map(s => s.name.slice(0, 8) + " y" + Math.round(s.y) + ".." + Math.round(s.y + s.height) + " x" + Math.round(s.x) + ".." + Math.round(s.x + s.width));
return { n: placed.length, top, bottom, kh: K.height, ov: ov.slice(0, 10), others: others.map(o => o.name.slice(0, 20)), secs };
