const STL = await figma.getLocalTextStylesAsync(); const ST = Object.fromEntries(STL.map(s => [s.name, s])); const BYID = Object.fromEntries(STL.map(s => [s.id, s.name]));
for (const s of STL) await figma.loadFontAsync(s.fontName);
const A = [0, 4, 8, 12, 16, 24, 32, 48]; const snap = v => A.reduce((b, a) => Math.abs(a - v) < Math.abs(b - v) ? a : b, 0);
const IOS = { "Body/Regular": "iOS/Body", "Body/Strong": "iOS/Headline", "Heading/Section": "iOS/Headline", "Heading/Title": "iOS/Headline", "Heading/Display": "iOS/Title2", "Numeric/Entry": "iOS/Numeric", "Numeric/Metric": "iOS/Title3", "Body/Small": "iOS/Subheadline", "Body/Small strong": "iOS/Subheadline strong", "Button/Primary": "iOS/Headline", "Button/Secondary": "iOS/Subheadline", "Caption/Regular": "iOS/Caption", "Caption/Label": "iOS/Footnote", "Caption/Micro": "iOS/Caption2" };
const AND = ["Caption/Micro", "Caption/Regular", "Caption/Label", "Body/Small", "Body/Small strong", "Body/Regular", "Body/Strong", "Heading/Title", "Heading/Display", "Numeric/Entry"];
const IOSL = ["iOS/Caption2", "iOS/Caption", "iOS/Footnote", "iOS/Subheadline", "iOS/Subheadline strong", "iOS/Body", "iOS/Headline", "iOS/Title3", "iOS/Title2", "iOS/Numeric"];
const nearest = (list, t) => { const bold = /Bold|Black|Semi/.test(t.fontName.style || ""); let best = null; for (const n of list) { const s = ST[n]; const d = Math.abs(s.fontSize - t.fontSize) + (/Bold/.test(s.fontName.style) === bold ? 0 : 0.5); if (!best || d < best[0]) best = [d, n]; } return best[1]; };
const S = await figma.getNodeByIdAsync("23:5954"); const frames = S.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
let ios = 0, nost = 0, sp = 0, btn = 0;
for (const f of frames) {
  const code = f.name.split(" · ")[0]; const isI = code.startsWith("I"); const isE = code.startsWith("E"); const big = /^A2[ae]$/.test(code);
  if (!big) for (const t of f.findAll(n => n.type === "TEXT")) {
    const cur = typeof t.textStyleId === "string" ? BYID[t.textStyleId] : null;
    try {
      if (isI) { const tgt = cur && cur.startsWith("iOS/") ? null : cur && IOS[cur] ? IOS[cur] : nearest(IOSL, t); if (tgt) { await t.setTextStyleIdAsync(ST[tgt].id); ios++; } }
      else if (!cur || cur.startsWith("iOS/")) { await t.setTextStyleIdAsync(ST[nearest(AND, t)].id); nost++; }
    } catch (e) {}
  }
  for (const x of f.findAll(n => n.layoutMode && n.layoutMode !== "NONE")) for (const k of ["itemSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]) { const v = x[k]; if (typeof v === "number" && !A.includes(v) && !(k === "itemSpacing" && x.primaryAxisAlignItems === "SPACE_BETWEEN")) { try { x[k] = snap(v); sp++; } catch (e) {} } }
  // control heights per platform
  for (const b of f.findAll(n => n.type === "INSTANCE" && n.name === "Button v2")) { const inCard = b.parent && /Round card|Action/.test(b.parent.name); const h = isE ? 40 : isI ? (b.parent && b.parent.name === "Sticky action" ? 50 : 44) : (b.parent && b.parent.name === "Sticky action" ? 48 : 48); if (Math.round(b.height) !== h) { try { b.resize(b.width, h); btn++; } catch (e) {} } }
}
return { ios, nost, sp, btn };
