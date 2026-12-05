const A8 = await figma.getNodeByIdAsync("24:7997"); const A1 = await figma.getNodeByIdAsync("24:6694");
const t = A1.findAll(n => n.name === "Time").map(n => n.type + " " + n.parent.name + " " + Math.round(n.width) + "x" + Math.round(n.height));
const a = A8.findAll(n => n.name === "Action").map(n => n.type + " " + n.parent.name + " " + Math.round(n.width) + "x" + Math.round(n.height) + " lm" + n.layoutMode + " p" + [n.paddingTop, n.paddingBottom] + " cas" + n.counterAxisSizingMode + " pas" + n.primaryAxisSizingMode);
const sb = await figma.getNodeByIdAsync("22:5199"); const sbt = (sb.type === "COMPONENT_SET" ? sb.defaultVariant : sb); const sa = sbt.findOne(n => n.name === "Action");
return { t, a, mainAction: sa && (sa.type + " " + Math.round(sa.width) + "x" + Math.round(sa.height) + " p" + [sa.paddingTop, sa.paddingBottom] + " minH" + sa.minHeight) };
