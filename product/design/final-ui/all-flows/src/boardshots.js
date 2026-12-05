const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  for (const arg of process.argv.slice(2)) {
    const [f, list] = arg.split(':'); const want = list ? list.split(',').map(Number) : null;
    await p.goto('file:///home/claude/wf/out/index.html#' + f, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.addStyleTag({ content: '.topbar{display:none!important}' });
    await p.waitForTimeout(200);
    const els = await p.$$('#f-' + f + ' .board');
    for (let i = 0; i < els.length; i++) if (!want || want.includes(i + 1)) await els[i].screenshot({ path: `shots/b_${f}_${i + 1}.png` });
  }
  await b.close();
})();
