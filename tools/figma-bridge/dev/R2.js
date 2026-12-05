const ST = Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s => [s.name, s]));
for (const s of Object.values(ST)) await figma.loadFontAsync(s.fontName);
const A = [0, 4, 8, 12, 16, 24, 32, 48]; const snap = v => A.reduce((b, a) => Math.abs(a - v) < Math.abs(b - v) ? a : b, 0);
const K = ["itemSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]; const log = [];
const vars = async id => { const n = await figma.getNodeByIdAsync(id); return n.type === "COMPONENT_SET" ? n.children : [n]; };
const sty = async (t, name) => { if (t) await t.setTextStyleIdAsync(ST[name].id); };
// Button: 48 default, 24 side padding
for (const v of await vars("20:4897")) { v.paddingLeft = 24; v.paddingRight = 24; v.resize(v.width, 48); }
// Round card: 16 padding, fixed 80, inner action 40
for (const v of await vars("21:5111")) { v.paddingTop = 16; v.paddingBottom = 16; v.paddingLeft = 16; v.paddingRight = 16; v.counterAxisSizingMode = "FIXED"; v.resize(v.width, 80); v.counterAxisAlignItems = "CENTER"; const a = v.findOne(n => n.name === "Action"); if (a) { a.resize(a.width, 40); } }
// List row: two-line 72
for (const v of await vars("21:5054")) { v.counterAxisSizingMode = "FIXED"; v.resize(v.width, 72); v.paddingTop = 8; v.paddingBottom = 8; v.counterAxisAlignItems = "CENTER"; }
// Sheet header: 64 / 60
for (const v of await vars("22:5162")) { v.paddingTop = 8; v.paddingBottom = 0; v.itemSpacing = 4; const h = v.findOne(n => n.name === "Handle"); if (h) h.resize(h.width, 4); const t = v.findOne(n => n.type === "TEXT" && n.name === "Title"); if (v.name.includes("iOS")) { await sty(t, "iOS/Headline"); const c = v.findOne(n => n.type === "TEXT" && n.parent.name === "Close"); await sty(c, "iOS/Body"); } }
// Sticky: 8 + 48 + 8
for (const v of await vars("34:6492")) { v.paddingTop = 8; v.paddingBottom = 8; v.paddingLeft = 16; v.paddingRight = 16; }
// iOS tab bar 49, iOS type
for (const v of await vars("20:4630")) { v.counterAxisSizingMode = "FIXED"; v.paddingTop = 4; v.paddingBottom = 0; v.resize(v.width, 49); for (const t of v.findAll(n => n.type === "TEXT")) await sty(t, "iOS/Caption2"); }
// iOS nav bar type
for (const v of await vars("19:4463")) { for (const t of v.findAll(n => n.type === "TEXT")) { if (t.name === "Title") await sty(t, "iOS/Headline"); else if (t.name === "Large title") await sty(t, "iOS/Large Title"); else await sty(t, "iOS/Body"); } const lt = v.findOne(n => n.name === "Large title" && n.type === "FRAME"); if (lt) { lt.paddingTop = 0; lt.paddingBottom = 8; } }
// iOS in-page banner and status bar type
for (const v of await vars("22:5203")) for (const t of v.findAll(n => n.type === "TEXT")) await sty(t, t.fontName.style === "Bold" || /Action/.test(t.name) ? "iOS/Subheadline strong" : "iOS/Subheadline");
// Grid rows 48 on desktop
for (const v of await vars("22:5308")) if (!v.name.includes("Header")) { v.resize(v.width, 48); for (const c of v.children) if (c.layoutMode) { c.counterAxisSizingMode = c.counterAxisSizingMode; } }
// Numeric field: box 56, meta 14
for (const v of await vars("21:4975")) { const b = v.findOne(n => n.name === "Box"); if (b) b.resize(b.width, 56); await sty(v.findOne(n => n.type === "TEXT" && n.name === "Prev"), "Body/Small strong"); await sty(v.findOne(n => n.type === "TEXT" && n.name === "Thr"), "Body/Small"); }
// snap every spacing in the kit and keyboard/sticky to the scale
const roots = [await figma.getNodeByIdAsync("19:4255"), await figma.getNodeByIdAsync("34:6491"), await figma.getNodeByIdAsync("34:6492")];
let n = 0; for (const r of roots) for (const x of [r, ...r.findAll(x => x.layoutMode && x.layoutMode !== "NONE")]) { if (!x.layoutMode || x.layoutMode === "NONE") continue; for (const k of K) { const v = x[k]; if (typeof v === "number" && !A.includes(v)) { try { x[k] = snap(v); n++; log.push(x.name.slice(0, 12) + "." + k + " " + v + "→" + snap(v)); } catch (e) {} } } }
// texts in the kit with sizes off every scale -> nearest style
const off = []; for (const r of roots) for (const t of r.findAll(x => x.type === "TEXT")) if (![11, 12, 13, 14, 15, 16, 17, 20, 22, 24, 28, 32, 34].includes(t.fontSize)) off.push(t.parent.name.slice(0, 12) + ":" + t.fontSize + "«" + t.characters.slice(0, 10) + "»");
return { n, log: log.slice(0, 60), off: off.slice(0, 40) };
