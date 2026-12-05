const ids = { A7: "24:7724", A7b: "25:8611", A8: "24:7997", A8c: "33:5820", I8: "25:9549", A8b: "25:9049", A2c: "42:10418", A6a: "32:5557", A8a: "25:8791", E4: "34:5920", A5: "24:7449", I5: "25:9412", A3: "36:7850", A2b: "36:8709" };
const out = {};
for (const [k, id] of Object.entries(ids)) { const f = await figma.getNodeByIdAsync(id); out[k] = f.findAll(n => n.type === "TEXT" && n.visible !== false).map(t => t.id + "|" + t.parent.name.slice(0, 12) + "|" + t.characters.slice(0, 50)).filter(s => !/^[^|]*\|(Status|Time|Bar)/.test(s)); }
return out;
