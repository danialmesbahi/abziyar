// strict layout lint for section 23:5954 (see product/design/specs/layout-grid-and-type.fa.md)
const S = await figma.getNodeByIdAsync("23:5954");
const frames = S.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const SPACE = new Set([0, 4, 8, 12, 16, 24, 32, 48]);
const FONTS = { android: new Set([11, 12, 14, 16, 22, 24, 32]), ios: new Set([11, 12, 13, 15, 17, 20, 22, 28, 32, 34]), desktop: new Set([11, 12, 14, 16, 20, 22, 24, 32]), tablet: new Set([11, 12, 14, 16, 22, 24, 32]) };
const MARGIN = { android: 16, ios: 16, tablet: 24, desktop: 32 };
const CHROME = /^(Android status bar|iOS status bar|Top bar|Nav bar iOS|Bottom nav|Tab bar iOS|Navigation rail|Side nav|Desktop title bar|Web header|Android gesture bar|iOS home indicator|System keyboard|Sticky action|Snackbar|In-page banner|Send status|Sheet header|Scrim|Critical alert|Banner|Dialog|Grid row|List row|Radio row|Checkbox row|Switch row|Round card|Severity line|Reason line|Head|Pond row$|Summary table)/;
const OVERLAY = /^(Scrim|Sheet|Snackbar|Modal|Critical alert|Dialog|Scroll position|In-page banner|Title)$|^(Scrim|Sheet|Snackbar|Modal|Critical alert|Dialog|Scroll position|In-page banner)/;
const plat = code => code.startsWith("I") ? "ios" : code.startsWith("E") ? "desktop" : (code.startsWith("MP") || code.startsWith("TL")) ? "tablet" : "android";
const res = {}; const tot = { font: 0, space: 0, margin: 0, abs: 0, outside: 0, overlap: 0, wrap: 0, align: 0, size: 0 };
const compSizes = {};
const bb = n => n.absoluteBoundingBox;
const inChrome = n => { let p = n.parent; while (p && p.type !== "SECTION") { if (CHROME.test(p.name)) return true; p = p.parent; } return false; };
for (const f of frames) {
  const code = f.name.split(" · ")[0]; const P = plat(code); const r = { font: [], space: [], margin: [], abs: [], outside: [], overlap: [], wrap: [], align: [] };
  const big200 = /^A2[ae]$/.test(code); const fb = bb(f); const M = MARGIN[P];
  const all = f.findAll(n => n.visible !== false);
  for (const n of all) {
    // hidden ancestors
    let hid = false; for (let p = n.parent; p && p !== f; p = p.parent) if (p.visible === false) { hid = true; break; } if (hid) continue;
    if (n.type === "TEXT") {
      if (!big200 && typeof n.fontSize === "number" && !FONTS[P].has(n.fontSize)) r.font.push(n.fontSize + "«" + n.characters.slice(0, 14) + "»");
      const lh = n.lineHeight && n.lineHeight.unit === "PIXELS" ? n.lineHeight.value : n.fontSize * 1.5;
      if (n.characters.length <= 22 && !n.characters.includes("\n") && n.height > lh * 1.5) r.wrap.push("«" + n.characters + "» h" + Math.round(n.height));
      const b = bb(n); if (b && !inChrome(n) && b.width > 0) { if (b.x - fb.x < M - 0.5 || fb.x + fb.width - (b.x + b.width) < M - 0.5) r.margin.push("«" + n.characters.slice(0, 16) + "» L" + Math.round(b.x - fb.x) + " R" + Math.round(fb.x + fb.width - b.x - b.width)); }
    }
    if ((n.type === "FRAME" || n.type === "INSTANCE" || n.type === "COMPONENT") && n.layoutMode && n.layoutMode !== "NONE") {
      for (const k of ["itemSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]) if (!SPACE.has(n[k]) && !(k === "itemSpacing" && n.primaryAxisAlignItems === "SPACE_BETWEEN")) r.space.push(n.name.slice(0, 16) + "." + k.replace("padding", "p") + "=" + n[k]);
      if (n.layoutMode === "HORIZONTAL") { const tk = n.children.filter(c => c.type === "TEXT" && c.visible !== false); if (tk.length >= 2 && !["CENTER", "BASELINE"].includes(n.counterAxisAlignItems)) r.align.push(n.name.slice(0, 16) + " " + n.counterAxisAlignItems); }
    }
    if (n.layoutPositioning === "ABSOLUTE" && !OVERLAY.test(n.name)) r.abs.push(n.name.slice(0, 20));
    if (n.parent && n.parent !== f && n.parent.type !== "SECTION") { const b = bb(n), pb = bb(n.parent); if (b && pb && b.width > 0 && b.height > 0 && !/scroll/i.test(n.parent.name + n.name) && n.type !== "VECTOR" && n.type !== "BOOLEAN_OPERATION" && (b.x < pb.x - 0.5 || b.y < pb.y - 0.5 || b.x + b.width > pb.x + pb.width + 0.5 || b.y + b.height > pb.y + pb.height + 0.5)) r.outside.push(n.name.slice(0, 18) + " in " + n.parent.name.slice(0, 14)); }
    if (n.type === "INSTANCE" && n.name === "Button v2") { const ok = { android: [40, 48], tablet: [40, 48], ios: [44, 50], desktop: [40] }[P]; if (!ok.includes(Math.round(n.height))) r.space.push("Button height " + Math.round(n.height) + " in " + n.parent.name.slice(0, 14)); }
    if (n.type === "INSTANCE" && n.parent && n.parent.type !== "INSTANCE") { const mc = await n.getMainComponentAsync(); if (mc) { const setName = mc.parent && mc.parent.type === "COMPONENT_SET" ? mc.parent.name : mc.name; if (/^(Icon\/|Android status bar|iOS status bar|System keyboard|Navigation rail|Banner|Send status|Critical alert|Arrow)/.test(setName)) continue; if (code === "A2b" && setName === "Numeric field v2") continue; if (setName === "Button v2") { const ok = { android: [40, 48], tablet: [40, 48], ios: [44, 50], desktop: [40] }[P]; if (!ok.includes(Math.round(n.height))) r.space.push("Button height " + Math.round(n.height)); continue; } const key = setName + " / " + mc.name + "@" + P; (compSizes[key] = compSizes[key] || {}); const h = Math.round(n.height); compSizes[key][h] = (compSizes[key][h] || []).concat(code); } }
  }
  // top-level / non-autolayout overlaps (ignoring overlays)
  for (const p of [f, ...f.findAll(n => (n.type === "FRAME") && (!n.layoutMode || n.layoutMode === "NONE"))]) { const kids = p.children.filter(c => c.visible !== false && !OVERLAY.test(c.name) && c.layoutPositioning !== "ABSOLUTE" ? (p.layoutMode === "NONE" || !p.layoutMode) : false); for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { const a = bb(kids[i]), b = bb(kids[j]); if (a && b && a.x < b.x + b.width - 1 && a.x + a.width > b.x + 1 && a.y < b.y + b.height - 1 && a.y + a.height > b.y + 1) r.overlap.push(kids[i].name.slice(0, 12) + "×" + kids[j].name.slice(0, 12)); } }
  for (const k of Object.keys(r)) { r[k] = [...new Set(r[k])]; tot[k] += r[k].length; if (!r[k].length) delete r[k]; }
  res[code] = r;
}
const sizeIssues = Object.entries(compSizes).filter(([k, v]) => Object.keys(v).length > 1 && !/^(Notes|Frame label)/.test(k)).map(([k, v]) => k + ": " + Object.entries(v).map(([h, c]) => h + "[" + [...new Set(c)].slice(0, 5).join(",") + "]").join(" "));
tot.size = sizeIssues.length;
return { frames: frames.length, totals: tot, sum: Object.values(tot).reduce((a, b) => a + b, 0), res, sizeIssues };
