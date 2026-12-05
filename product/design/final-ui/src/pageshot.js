const { chromium } = require('playwright');
const path = require('path');
const P = path.join(__dirname, '..', 'ds', 'project', 'fonts', 'Vazirmatn-Variable.woff2');
(async () => {
  const b = await chromium.launch();
  for (const [w, t] of [[1440, 'day'], [1440, 'night'], [390, 'day']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await p.goto('file://' + path.join(__dirname, '..', 'out', 'final-ui-reference.html'));
    await p.addStyleTag({ content: `@font-face{font-family:"Vazirmatn";src:url("file://${P}") format("woff2");font-weight:100 900}` });
    await p.evaluate(t => { document.querySelector(`[data-t="${t}"]`).click(); }, t);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
    await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(200);
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    console.log(w, t, sw);
    await p.screenshot({ path: path.join(__dirname, '..', 'shots', `page_${w}_${t}.png`), fullPage: true });
    await p.close();
  }
  await b.close();
})();
