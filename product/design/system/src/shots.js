// render each preview locally like the design-system frame: tokens.css + font + bundle.css, data-theme set
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const P = '/work/ds/project';
const out = process.argv[2] || '/work/ds/shots';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const themes = (process.argv[4] || 'day,night').split(',');
fs.mkdirSync(out, { recursive: true });
const tokens = fs.readFileSync(P + '/tokens.css', 'utf8').replace('url("fonts/', 'url("file://' + P + '/fonts/');
const bundle = fs.readFileSync(P + '/components/bundle.css', 'utf8');
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 960, height: 800 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const comps = fs.readdirSync(P + '/components').filter(d => fs.existsSync(`${P}/components/${d}/preview.html`));
  for (const c of comps) {
    if (only && !only.includes(c)) continue;
    let html = fs.readFileSync(`${P}/components/${c}/preview.html`, 'utf8');
    const m = /height=(\d+)/.exec(html); const h = m ? +m[1] : 120;
    html = html.replace(/\/_blob\/7c7447d8fb1378c046dc8a2f06d58186/g, 'file:///work/ds/up/Logos/app-icon-aqua.svg');
    for (const t of themes) {
      const doc = html.replace('<head>', `<head><style>${tokens}\n${bundle}</style>`).replace('<html ', `<html data-theme="${t}" `);
      const f = `/tmp/prev_${c}_${t}.html`; fs.writeFileSync(f, doc);
      await page.setViewportSize({ width: 960, height: h });
      await page.goto('file://' + f); await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const sh = await page.evaluate(() => document.documentElement.scrollHeight);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      const font = await page.evaluate(() => document.fonts.check('16px Vazirmatn'));
      if (sh > h + 2 || sw > 962 || !font) console.log(`WARN ${c} ${t}: content ${sw}x${sh} vs card 960x${h} font=${font}`);
      await page.screenshot({ path: `${out}/${c}_${t}.png`, fullPage: true });
    }
  }
  if (errs.length) console.log('console errors', errs.slice(0, 5));
  await b.close();
})();
