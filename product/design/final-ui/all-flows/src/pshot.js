const { chromium } = require('playwright'); const path = require('path');
const FONT = path.join(__dirname, '..', 'ds', 'project', 'fonts', 'Vazirmatn-Variable.woff2');
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[390, ''], [390, 'k2'], [1300, '']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await p.goto('file://' + path.join(__dirname, 'out', 'final-ui-all.full.html') + (h ? '#' + h : ''));
    await p.addStyleTag({ content: `@font-face{font-family:"Vazirmatn";src:url("file://${FONT}") format("woff2");font-weight:100 900}` });
    await p.waitForTimeout(700);
    console.log(w, h, await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]));
    await p.screenshot({ path: path.join(__dirname, 'shots', `page_${w}_${h || 'home'}.png`) });
    await p.close(); }
  await b.close(); })();
