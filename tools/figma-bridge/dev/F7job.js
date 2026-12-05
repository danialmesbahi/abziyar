const frames = FLOW.children.filter(n => n.type === "FRAME" && /^(A|I|E|MP|TL)[0-9]/.test(n.name));
const labels = FLOW.children.filter(n => n.type === "INSTANCE" && n.name === "Frame label"); let moved = 0; const miss = [];
for (const f of frames) { const R = f.x + f.width; const l = labels.filter(l => l.x < R && l.x > R - 900 && l.y < f.y && l.y > f.y - 200).sort((a, b) => b.y - a.y)[0]; if (l) { l.x = R - l.width; l.y = f.y - l.height - 12; moved++; } else miss.push(f.name.slice(0, 4)); }
const col = FLOW.children.find(n => n.name.startsWith("Notes · A2 · ")); const a2a = frames.find(n => n.name.startsWith("A2a · "));
const lab = labels.find(l => Math.abs(l.x + l.width - (a2a.x + a2a.width)) < 4 && l.y < a2a.y);
return { moved, miss, colBottom: Math.round(col.y + col.height), a2aLabelTop: lab && Math.round(lab.y), noteGap: col.children[0].itemSpacing, cardPad: [col.children[0].paddingTop, col.children[0].itemSpacing] };
