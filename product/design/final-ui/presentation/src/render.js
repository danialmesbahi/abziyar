// node render.js prev|jpg|pdf [slide numbers]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const mode = process.argv[2]; const which = process.argv.slice(3).map(Number); const H = __dirname;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: mode === 'jpg' ? 1.5 : (mode === 'prev' ? 0.5 : 1) });
  await p.goto('file://' + path.join(H, 'deck.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  if (mode === 'pdf') {
    fs.mkdirSync(path.join(H, 'out'), { recursive: true });
    await p.pdf({ path: path.join(H, 'out', 'deck.pdf'), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  } else {
    const dir = path.join(H, mode === 'jpg' ? 'slides' : 'prev'); fs.mkdirSync(dir, { recursive: true });
    const els = await p.$$('section.slide');
    for (let i = 0; i < els.length; i++) {
      if (which.length && !which.includes(i + 1)) continue;
      await els[i].screenshot({ path: path.join(dir, String(i + 1).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: mode === 'jpg' ? 88 : 80 });
    }
    const of = await p.evaluate(() => [...document.querySelectorAll('section.slide')].map((s, i) => {
      const r = s.getBoundingClientRect(); const bad = [];
      s.querySelectorAll('.pad *, .dv *, .cv-txt *').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.bottom > r.bottom - 64 + 1 || q.left < r.left - 1 || q.right > r.right + 1)) bad.push((e.className || e.tagName) + ':' + Math.round(q.bottom - r.bottom + 64)); });
      s.querySelectorAll('.fh-sub').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('sub-ellipsis'); });
      return bad.length ? (i + 1) + ' ' + bad.slice(0, 3).join(',') : null;
    }).filter(Boolean));
    console.log('overflow', JSON.stringify(of));
  }
  await b.close();
})();
