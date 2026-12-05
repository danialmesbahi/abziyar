// Run against the Expo web export built with EXPO_PUBLIC_API_URL=/api.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium, webkit } = require('playwright');
const { preview } = require('./morning-preview.cjs');

async function sampleSheet(trigger) {
  return trigger.evaluate(async (button) => {
    const samples = [];
    const start = performance.now();
    const end = start + 650;
    button.click();
    do {
      await new Promise(requestAnimationFrame);
      let node = document.querySelector('[aria-label="برگشت به الان"]');
      if (!node) continue;
      const y = node.getBoundingClientRect().top;
      let opacity = 1;
      while (node) {
        opacity *= Number(getComputedStyle(node).opacity);
        node = node.parentElement;
      }
      samples.push({ y, opacity, elapsed: performance.now() - start });
    } while (performance.now() < end);
    return samples;
  });
}

async function run(engine, base) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 860 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);
    const toggle = page.getByRole('switch');
    await toggle.waitFor();
    await toggle.evaluate((node) => document.fonts.ready);
    const steps = await toggle.evaluate(async (node) => {
      const samples = [];
      const thumb = node.firstElementChild;
      const start = performance.now();
      node.click();
      do {
        await new Promise(requestAnimationFrame);
        samples.push(thumb.getBoundingClientRect().x - node.getBoundingClientRect().x);
      } while (performance.now() - start < 230);
      return samples;
    });
    assert.ok(Math.max(...steps) - Math.min(...steps) > 6, 'switch thumb travels over intermediate frames');
    await page.setViewportSize({ width: 393, height: 798 });
    await page.getByLabel('شماره موبایل', { exact: true }).fill('09120000001');
    const button = (name) => page.getByRole('button', { name, exact: true });
    await button('دریافت کد').click();
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await page.getByText('مزرعه نمونه', { exact: true }).click();
    await button('شروع').click();
    for (const reducedMotion of ['no-preference', 'reduce']) {
      await page.emulateMedia({ reducedMotion });
      // Allow the media-query subscription to reflect the changed OS preference.
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      for (const direction of ['open', 'close']) {
        const samples = await sampleSheet(button(direction === 'open' ? 'ساعت اندازه‌گیری' : 'انصراف'));
        assert.ok(samples.length > 2, engine.name() + ' sheet must stay mounted during ' + direction);
        const ys = samples.map((s) => s.y);
        const distance = Math.max(...ys) - Math.min(...ys);
        if (reducedMotion === 'reduce') {
          assert.ok(distance < 2, 'reduced motion should not translate the sheet: ' + distance);
          assert.ok(
            samples.some((s) => s.opacity > 0.05 && s.opacity < 0.95),
            'reduced sheet should fade',
          );
        } else {
          assert.ok(distance > 8, 'default motion should translate the sheet: ' + distance);
        }
        if (direction === 'close') {
          const expected = reducedMotion === 'reduce' ? 220 : 340;
          const visibleUntil = samples.at(-1).elapsed;
          assert.ok(
            Math.abs(visibleUntil - expected) < 100,
            'exit duration measured ' + visibleUntil + 'ms',
          );
          await button('انصراف').waitFor({ state: 'hidden' });
          console.log(
            engine.name(),
            reducedMotion,
            'sheet last visible frame',
            Math.round(visibleUntil) + 'ms',
          );
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name() + ' passed normal and reduced sheet opening/closing');
  } finally {
    await browser.close();
  }
}

async function main() {
  const server = preview(process.argv[2], 0);
  await once(server, 'listening');
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    for (const engine of [chromium, webkit]) await run(engine, base);
  } finally {
    server.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
