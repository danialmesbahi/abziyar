const log = [];
const set = async (frameId, titles) => { const f = await figma.getNodeByIdAsync(frameId); const cards = f.findAll(n => n.type === "INSTANCE" && n.name === "Round card v2").sort((a, b) => a.absoluteBoundingBox.y - b.absoluteBoundingBox.y); cards.forEach((c, i) => { if (titles[i]) c.setProperties({ [keyOf(c, "Title")]: titles[i] }); }); return cards.map(c => c.componentProperties[keyOf(c, "Title")].value + " | " + (c.findOne(t => t.type === "TEXT" && t.name === "Sub") || {}).characters); };
log.push(await set("25:9148", ["اکسیژن و دمای صبح", "وعدهٔ ۱ غذا", "وعدهٔ ۲ غذا"]));
log.push(await set("25:9549", ["اکسیژن و دمای صبح", "وعدهٔ ۱ غذا", "وعدهٔ ۲ غذا"]));
const nav = await figma.getNodeByIdAsync("19:4463"); for (const v of nav.children) { const row = v.findOne(n => n.name === "Row"); const a = row.children.find(c => c.name === "Action"); row.primaryAxisAlignItems = "MAX"; a.layoutGrow = 1; a.layoutSizingHorizontal = "FILL"; a.primaryAxisAlignItems = "MIN"; }
return log;
