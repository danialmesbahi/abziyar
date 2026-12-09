// Each page has its own address: a link opens «ورود» first and comes back to it, refresh keeps the page, Back/Forward
// follow the addresses, and an unknown address shows «صفحه پیدا نشد». Run against an export with EXPO_PUBLIC_API_URL=/api.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium } = require('playwright');
const { preview, pinClock } = require('./morning-preview.cjs');

async function run(base) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    await pinClock(page, '10:00');
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const text = (name) => page.getByText(name, { exact: true });
    const path = () => new URL(page.url()).pathname;
    const notFound = page.getByRole('heading', { name: 'صفحه‌ای که دنبالش بودید پیدا نشد!' });

    // An unknown address: «صفحه پیدا نشد» before signing in, with one way back.
    await page.goto(base + '/no-such-page');
    await notFound.waitFor();
    // A page's address while signed out: «ورود», then that page.
    await page.goto(base + '/alerts');
    await page.getByLabel('شماره موبایل', { exact: true }).waitFor();
    assert.equal(path(), '/sign-in');
    await page.getByLabel('شماره موبایل', { exact: true }).fill('09120000001');
    await button('دریافت کد').click();
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await text('مزرعه نمونه').click();
    await page.waitForURL((u) => u.pathname === '/alerts' && !u.search);
    const farm = '';

    // Each section writes its own address; refresh opens the same page.
    for (const [label, url] of [['استخرها', '/ponds'], ['انبار', '/stock'], ['ثبت‌های امروز', '/records'], ['امروز', '/']]) {
      await page.locator('#expert-desktop-menu').getByText(label, { exact: true }).click();
      await page.waitForURL((u) => u.pathname === url);
    }
    await page.goBack();
    await page.waitForURL((u) => u.pathname === '/records');
    await page.goBack();
    await page.waitForURL((u) => u.pathname === '/stock');
    await page.goForward();
    await page.waitForURL((u) => u.pathname === '/records');
    await page.goto(base + '/ponds');
    const pond = page.getByRole('button', { name: /^استخر ۲ / }).first();
    await pond.click();
    // The pond is named as people say it, not by an id.
    await page.waitForURL((u) => u.pathname === '/ponds/2' && !u.search);
    const pondUrl = page.url();
    await page.reload();
    assert.equal(page.url(), pondUrl);
    await page.getByRole('heading', { name: /استخر ۲/ }).first().waitFor();
    // Back after a reload still follows the addresses.
    await page.goBack();
    await page.waitForURL((u) => u.pathname === '/ponds');
    await pond.waitFor();

    // A page outside the role: «صفحه پیدا نشد», whose link goes home.
    await page.goto(base + '/billing');
    await notFound.waitFor();
    await page.getByRole('link', { name: 'صفحهٔ اصلی' }).click();
    await notFound.waitFor({ state: 'hidden' });
    // Signed in, an unknown address shows «پیدا نشد» inside the app: the menu stays, the address stays as typed,
    // and choosing a page from the menu leaves it.
    await page.goto(base + '/no-such-page/at/all');
    await notFound.waitFor();
    await page.locator('#expert-desktop-menu').getByText('انبار', { exact: true }).waitFor();
    assert.equal(path(), '/no-such-page/at/all');
    await page.locator('#expert-desktop-menu').getByText('انبار', { exact: true }).click();
    await page.waitForURL((u) => u.pathname === '/stock');
    await notFound.waitFor({ state: 'hidden' });
    await page.goBack();
    await notFound.waitFor();
    // A pond this farm does not have.
    await page.goto(base + '/ponds/99');
    await notFound.waitFor();
    await page.locator('#expert-desktop-menu').getByText('انبار', { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    await page.context().close();

    // The other roles: owner (…2), store keeper (…3), consultant (…5) and the Abziyar team (…7), on desktop and phone.
    for (const [mobile, first, next, outside, width] of [
      ['09120000002', '/alerts', '/advisor', '/loans', 1280],
      ['09120000003', '/loans', '/notifications', '/alerts', 393],
      ['09120000005', '/earnings', '/capacity', '/stock', 1280],
      ['09120000005', '/requests', '/more', '/alerts', 393],
      ['09120000007', '/billing', '/devices', '/ponds', 1280],
      ['09120000007', '/users', '/access', '/today', 393],
    ]) {
      const tab = await browser.newPage({ viewport: { width, height: 860 } });
      await pinClock(tab, '10:00');
      tab.setDefaultTimeout(8000);
      tab.on('pageerror', (error) => errors.push(mobile + ' ' + error.message));
      const at = (url) => tab.waitForURL((u) => u.pathname === url);
      await tab.goto(base + first);
      await tab.getByLabel('شماره موبایل', { exact: true }).fill(mobile);
      await tab.getByRole('button', { name: 'دریافت کد', exact: true }).click();
      await tab.locator('input[autocomplete="one-time-code"]').fill('24680');
      const chooser = tab.getByText('مزرعه نمونه', { exact: true });
      // The store keeper works in two farms and picks one first; the link's page opens in it.
      await Promise.race([at(first), chooser.waitFor().then(() => chooser.click())]).catch(() => {});
      await at(first).catch((e) => { throw new Error(mobile + ' ' + width + ' stayed at ' + tab.url() + '\n' + e.message); });
      assert.equal(new URL(tab.url()).search, '');
      const farmQuery = '';
      await tab.goto(base + next + farmQuery);
      await tab.reload();
      await at(next);
      await tab.getByRole('heading', { name: 'صفحه‌ای که دنبالش بودید پیدا نشد!' }).waitFor({ state: 'detached', timeout: 1500 });
      await tab.goto(base + first + farmQuery);
      await tab.goBack();
      await at(next);
      await tab.goto(base + outside + farmQuery);
      await tab.getByRole('heading', { name: 'صفحه‌ای که دنبالش بودید پیدا نشد!' }).waitFor();
      await tab.close();
    }
    assert.deepEqual(errors, []);
    console.log('passed sign-in return, section addresses, refresh, Back/Forward, pond address and 404 in all five roles');
  } finally {
    await browser.close();
  }
}
async function main() {
  const server = preview(process.argv[2], 0);
  await once(server, 'listening');
  try {
    await run('http://127.0.0.1:' + server.address().port);
  } finally {
    server.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
