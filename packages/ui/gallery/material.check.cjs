// Run the UI gallery, then NODE_PATH=<playwright installation> node gallery/material.check.cjs [URL].
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const gallery = process.argv[2] || 'http://127.0.0.1:5199/';

async function surfaceStyles(tablist) {
  return tablist.locator('../..').evaluate((root) =>
    [root, ...root.querySelectorAll('div')].map((node) => {
      const css = getComputedStyle(node);
      return { filter: css.backdropFilter || css.webkitBackdropFilter, color: css.backgroundColor };
    }),
  );
}

async function verifyOpaque(tablist, theme) {
  const styles = await surfaceStyles(tablist);
  assert.ok(styles.every(({ filter }) => !filter || filter === 'none'));
  const raised = theme === 'day' ? 'rgb(255, 255, 255)' : 'rgb(26, 35, 51)';
  assert.ok(
    styles.some(({ color }) => color === raised),
    'Expected the opaque raised surface',
  );
}

async function run(browserType) {
  const browser = await browserType.launch();
  try {
    for (const theme of ['day', 'night']) {
      const page = await browser.newPage();
      const url = new URL(gallery);
      url.searchParams.set('theme', theme);
      await page.goto(url.href);
      const tabs = page.getByRole('tablist').first();
      await tabs.waitFor();
      assert.ok(
        (await surfaceStyles(tabs)).some(({ filter }) =>
          ['blur(14px) saturate(1.9)', 'blur(14px) saturate(190%)'].includes(filter),
        ),
      );

      if (browserType === chromium) {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
        });
        const hasGlassFilter = (expected) => {
          const root = document.querySelector('[role=tablist]').parentElement.parentElement;
          return [root, ...root.querySelectorAll('div')].some(node => {
            const css = getComputedStyle(node);
            return (css.backdropFilter || css.webkitBackdropFilter || '').includes('blur(');
          }) === expected;
        };
        await page.waitForFunction(hasGlassFilter, false);
        await verifyOpaque(tabs, theme);
        await cdp.send('Emulation.setEmulatedMedia', { features: [] });
        await page.waitForFunction(hasGlassFilter, true);
      }

      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = (...args) => (args[0].includes('backdrop-filter') ? false : supports(...args));
      });
      await page.reload();
      await tabs.waitFor();
      await verifyOpaque(tabs, theme);
      await page.close();
      console.log(browserType.name(), theme, 'material passed');
    }
  } finally {
    await browser.close();
  }
}

(async () => {
  await run(chromium);
  await run(webkit);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
