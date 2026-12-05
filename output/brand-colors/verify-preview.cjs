const { chromium } = require('C:/Users/Danial/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 800, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(__dirname, 'preview-qa.html')).href);
  await page.waitForSelector('iframe');
  const frame = page.frames().find(f => f.parentFrame());
  await frame.waitForSelector('#shrimp-color-explorer');
  await frame.evaluate(() => document.fonts.ready);
  // Use the licensed project font for offline QA; the inline source uses an allowed font CDN.
  const font = fs.readFileSync(path.join(__dirname, '../catalog/fonts/vazirmatn/Vazirmatn[wght].ttf')).toString('base64');
  await frame.addStyleTag({ content: `@font-face{font-family:Vazirmatn;src:url(data:font/ttf;base64,${font}) format('truetype');font-weight:100 900}` });
  await frame.evaluate(() => document.fonts.ready);
  const palettes = JSON.parse(fs.readFileSync(path.join(__dirname, 'palette.json'), 'utf8'));
  const states = [];
  for (const route of palettes.alternatives) {
    for (const name of palettes.meta.shortlist) {
      await frame.selectOption('[data-choice="palette"]', route.id);
      await frame.selectOption('[data-choice="name"]', name);
      const actual = await frame.evaluate(() => ({
        name: document.querySelector('[data-name]').textContent,
        primary: document.querySelector('[data-code="primary"]').textContent,
        applied: getComputedStyle(document.querySelector('.brand-proof')).getPropertyValue('--proof-main').trim(),
        warning: getComputedStyle(document.querySelector('.proof-watch')).color
      }));
      if (actual.name !== name || actual.primary !== route.primary || actual.applied !== route.primary || actual.warning !== 'rgb(128, 85, 0)') {
        throw new Error('Palette state mismatch: ' + JSON.stringify(actual));
      }
      states.push({route: route.id, name, passed: true});
    }
  }
  await frame.selectOption('[data-choice="palette"]', 'water-field');
  await frame.selectOption('[data-choice="name"]', 'آبزیدار');
  const layouts = [];
  for (const width of [800, 360, 320]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.waitForTimeout(150);
    const metrics = await frame.evaluate(() => {
      const root = document.getElementById('shrimp-color-explorer');
      const r = root.getBoundingClientRect();
      const overflow = [...root.querySelectorAll('*')].filter(el => {
        if (el.classList.contains('sr-only')) return false;
        const b=el.getBoundingClientRect();
        return b.width > 0 && (b.left < r.left-1 || b.right > r.right+1);
      }).map(el => ({tag:el.tagName, class:el.className}));
      return {rootWidth:r.width,overflow,documentWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth};
    });
    if (metrics.overflow.length || metrics.scrollWidth > metrics.documentWidth+1) throw new Error('Layout overflow '+width+': '+JSON.stringify(metrics));
    layouts.push({viewportWidth:width,...metrics});
    await page.screenshot({path:path.join(__dirname, `preview-${width}.png`),fullPage:true});
  }
  // Verify the comparison can be operated with the keyboard using native selects.
  const picker=frame.locator('[data-choice="palette"]');
  await picker.focus();
  await picker.press('ArrowDown');
  await picker.press('Enter');
  const keyboardSelection=await picker.inputValue();
  if(keyboardSelection !== 'control-data') throw new Error('Keyboard selection did not update');
  if (errors.length) throw new Error('Runtime errors: '+errors.join('; '));
  const report={date:'2026-10-17',scope:'Local comparison preview only; not real-device, field, or audience validation',states,layouts,keyboardSelection,runtimeErrors:errors};
  fs.writeFileSync(path.join(__dirname,'preview-verification.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({states:states.length,widths:layouts.map(l=>l.viewportWidth),keyboardSelection,runtimeErrors:errors}));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
