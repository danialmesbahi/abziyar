const s = await figma.getNodeByIdAsync("23:5954"); const f = await figma.getNodeByIdAsync("52:10646"); const R = f.x + f.width;
const l = s.children.find(n => n.type === "INSTANCE" && n.name === "Frame label" && Math.abs(n.x + n.width - R) < 4 && n.y < f.y && n.y > f.y - 200);
const k = Object.keys(l.componentProperties).find(x => x.startsWith("State"));
l.setProperties({ [k]: "برگهٔ انتخاب استخر | پیش‌نویس، منتظر تأیید Dani" }); l.x = R - l.width; l.y = f.y - l.height - 12;
return l.componentProperties[k].value;
