const fonts = (await figma.listAvailableFontsAsync()).filter(f => f.fontName.family === "Vazirmatn").map(f => f.fontName.style);
const S = Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s => [s.name, s]));
const PX = v => ({ unit: "PIXELS", value: v });
const set = async (name, size, lh, style) => { let s = S[name]; if (!s) { s = figma.createTextStyle(); s.name = name; } const fn = { family: "Vazirmatn", style }; await figma.loadFontAsync(fn); s.fontName = fn; s.fontSize = size; s.lineHeight = PX(lh); s.letterSpacing = { unit: "PIXELS", value: 0 }; return s.id; };
const M = [["Numeric/Entry", 32, 40, "Bold"], ["Heading/Display", 24, 32, "Bold"], ["Heading/Title", 22, 28, "Bold"], ["Numeric/Metric", 22, 28, "Bold"], ["Heading/Section", 16, 24, "Bold"], ["Body/Strong", 16, 24, "Bold"], ["Body/Regular", 16, 24, "Regular"], ["Body/Small", 14, 20, "Regular"], ["Body/Small strong", 14, 20, "Bold"], ["Button/Primary", 14, 20, "Bold"], ["Button/Secondary", 14, 20, "Medium"], ["Caption/Regular", 12, 16, "Regular"], ["Caption/Label", 12, 16, "Medium"], ["Caption/Micro", 11, 16, "Medium"],
 ["iOS/Large Title", 34, 41, "Bold"], ["iOS/Title2", 22, 28, "Bold"], ["iOS/Title3", 20, 25, "Bold"], ["iOS/Headline", 17, 22, "Bold"], ["iOS/Body", 17, 22, "Regular"], ["iOS/Subheadline", 15, 20, "Regular"], ["iOS/Subheadline strong", 15, 20, "Bold"], ["iOS/Footnote", 13, 18, "Regular"], ["iOS/Caption", 12, 16, "Regular"], ["iOS/Caption2", 11, 13, "Regular"], ["iOS/Numeric", 32, 40, "Bold"]];
for (const m of M) await set(...m);
return { fonts, n: M.length };
