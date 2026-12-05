const KIT = await figma.getNodeByIdAsync("19:4255");
const icons = KIT.children.filter(n => n.type === "COMPONENT" && n.name.startsWith("Icon/")).map(n => n.name.slice(5));
const vars = []; for (const col of await figma.variables.getLocalVariableCollectionsAsync()) if (/Wireframe|Color Day/.test(col.name)) for (const id of col.variableIds) vars.push(col.name[0] + ":" + (await figma.variables.getVariableByIdAsync(id)).name);
const sev = await figma.getNodeByIdAsync("40:9638"); const p = sev.parent;
const res = (await figma.getNodeByIdAsync("34:5961")).parent;
const q = await figma.getNodeByIdAsync("25:8751");
return { icons, vars, sev: p.name + " " + p.type + " in " + p.parent.name + " kids:" + p.children.map(c => c.name + ":" + c.type).join(","), sevFill: p.fills.length && p.fills[0].boundVariables, res: res.name + " " + res.type + " fills=" + JSON.stringify(res.fills[0] && res.fills[0].boundVariables) + " kids:" + res.children.map(c => c.name).join(","), queued: q.parent.name + " " + q.parent.layoutMode + " kids:" + q.parent.children.map(c => c.name + ":" + c.type).join(",") };
