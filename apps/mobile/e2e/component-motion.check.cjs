// Run independently of the Expo app: this Vite gallery renders the actual shared component sources.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium, webkit } = require('playwright');

async function measure(browser, url, preference) {
  const page = await browser.newPage({ reducedMotion: preference });
  try {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    const toggle = page.locator('#toggle');
    await toggle.waitFor();
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    const measured = await toggle.evaluate(async (button) => {
      const delay = (ms) => new Promise((done) => setTimeout(done, ms));
      const opacity = (selector) => {
        const el = document.querySelector(selector);
        return el ? Number(getComputedStyle(el).opacity) : null;
      };
      const results = { immediateCriticalOpacity: null, shortLoadVisible: false, firstSkeletonMs: null,
        minPulseOpacity: 1, rotatingFrames: 0, toastGoneMs: null, undoGoneMs: null };
      button.click();
      const short = performance.now();
      do {
        await new Promise(requestAnimationFrame);
        if (opacity('#skeleton > *') > 0) results.shortLoadVisible = true;
      } while (performance.now() < short + 150);
      button.click();
      await delay(250);
      if (document.querySelector('#skeleton')) throw new Error('short load did not unmount');
      const t = performance.now();
      button.click();
      let sawToast = false, sawUndo = false;
      do {
        await new Promise(requestAnimationFrame);
        const elapsed = Math.round(performance.now() - t);
        const pulse = opacity('#skeleton > *');
        if (pulse > 0) {
          results.firstSkeletonMs ??= elapsed;
          results.minPulseOpacity = Math.min(results.minPulseOpacity, pulse);
        }
        results.immediateCriticalOpacity ??= opacity('#critical > *');
        if (document.querySelector('#loading')?.getAnimations({ subtree: true })
          .some((a) => a.playState === 'running' && a.effect.getTiming().iterations === Infinity)) results.rotatingFrames++;
        const toast = !!document.querySelector('#notice > *');
        const undo = !!document.querySelector('#undo > *');
        if (sawToast && !toast) results.toastGoneMs ??= elapsed;
        if (sawUndo && !undo) results.undoGoneMs ??= elapsed;
        sawToast ||= toast; sawUndo ||= undo;
      } while (performance.now() < t + 6500);
      return results;
    });
    assert.equal(measured.shortLoadVisible, false);
    assert.equal(measured.immediateCriticalOpacity, 1);
    assert.ok(measured.firstSkeletonMs >= 300 && measured.firstSkeletonMs <= 360);
    assert.ok(preference === 'reduce' ? measured.minPulseOpacity === 1 : measured.minPulseOpacity < 0.68);
    assert.ok(preference === 'reduce' ? measured.rotatingFrames === 0 : measured.rotatingFrames > 0);
    // 4s/6s dwell followed by the 220ms exit, with the unmount visible at the next paint.
    assert.ok(Math.abs(measured.toastGoneMs - 4220) < 60);
    assert.ok(Math.abs(measured.undoGoneMs - 6220) < 60);
    assert.deepEqual(errors, []);
    return measured;
  } finally { await page.close(); }
}

async function main() {
  const gallery = path.resolve(__dirname, '../../../packages/ui/gallery');
  const { createServer } = await import(pathToFileURL(require.resolve('vite', { paths: [gallery] })).href);
  const server = await createServer({ configFile: path.join(gallery, 'vite.config.ts'),
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false }, logLevel: 'error' });
  await server.listen();
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/motion.html';
  const report = { version: 1, scope: 'shared-component-gallery', cases: [], passed: false };
  try {
    for (const type of [chromium, webkit]) {
      const browser = await type.launch();
      try {
        for (const preference of ['no-preference', 'reduce']) {
          const test = { engine: type.name(), preference, passed: false };
          report.cases.push(test);
          try { test.measurement = await measure(browser, url, preference); test.passed = true; }
          catch (e) { test.error = e.message; }
        }
      } finally { await browser.close(); }
    }
    report.passed = report.cases.length === 4 && report.cases.every((c) => c.passed);
  } finally {
    await server.close();
    const [flag, output] = process.argv.slice(2);
    if (flag === '--report' && output) {
      await fs.mkdir(path.dirname(output), {recursive:true});
      await fs.writeFile(output, JSON.stringify(report, null, 2) + '\n');
    }
  }
  if (!report.passed) throw new Error(JSON.stringify(report.cases));
  console.log('Component motion passed both engines and motion preferences.');
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
