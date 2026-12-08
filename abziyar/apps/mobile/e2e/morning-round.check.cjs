// Run against the Expo web export built with EXPO_PUBLIC_API_URL=/api.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const path = require('node:path');
const { preview } = require('./morning-preview.cjs');
const { chromium, webkit } = require('playwright');

async function run(browserType, base, out) {
  const browser = await browserType.launch();
  const engine = browserType.name();
  const context = await browser.newContext({
    viewport: { width: 393, height: 852 },
    colorScheme: engine === 'webkit' ? 'dark' : 'light',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const shot = (name) => page.screenshot({ path: path.join(out, engine + '-' + name + '.png') });
  try {
    await page.goto(base);
    await page.getByLabel('شماره موبایل', { exact: true }).fill('09120000001');
    await btn('دریافت کد').click();
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await page.getByText('انتخاب مزرعه', { exact: true }).waitFor();
    await page.getByText('مزرعه دوم', { exact: true }).click();
    await page
      .getByText('استخری با دوره فعال وجود ندارد.', { exact: false })
      .or(page.getByText(/استخری با دوره.*فعال وجود ندارد/))
      .first()
      .waitFor();
    await page.getByRole('tab', { name: 'بیشتر' }).click();
    await page.getByText('مزرعه', { exact: true }).click();
    await page.getByText('مزرعه نمونه', { exact: true }).click();
    await btn('شروع').waitFor();
    await shot('today');
    await btn('شروع').click();
    const oxygen = () =>
      page.getByRole('textbox', { name: 'اکسیژن محلول، میلی‌گرم در لیتر', exact: true }).first();
    const temp = () => page.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد', exact: true }).first();
    await oxygen().fill('۹٫۴');
    await temp().fill('۳۲٫۱');
    await btn('ذخیره و استخر بعدی').click();
    assert.equal(await btn('ذخیره و استخر بعدی').isDisabled(), true);
    await btn('درست است').click();
    await btn('درست است، ذخیره').click();
    await page.getByText('استخر ۲', { exact: true }).waitFor();
    await oxygen().fill('2.8');
    await temp().fill('28');
    await btn('ذخیره و استخر بعدی').click();
    await btn('هواده روشن شد').waitFor();
    await shot('alert');
    await btn('هواده روشن شد').click();
    await page.getByText('استخر ۳', { exact: true }).waitFor();
    await btn('اندازه‌گیری نشد').click();
    await page.getByText('دلیل دیگر', { exact: true }).click();
    await page.getByLabel('یادداشت کوتاه', { exact: true }).fill('دستگاه جایگزین موجود نبود');
    await btn('ثبت دلیل').click();
    await page.getByText('استخر ۴', { exact: true }).waitFor();
    await page.reload();
    // Reopening returns to the farm last worked in; the list shows only on a first open.
    await btn('ادامه').click();
    await page.getByText('استخر ۴', { exact: true }).waitFor();
    await btn('ساعت اندازه‌گیری').click();
    await btn('برگشت به الان').waitFor();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(120);
    assert.equal(await page.locator('input:focus').getAttribute('aria-label'), 'ساعت اندازه‌گیری');
    await shot('desktop');
    const header = page.locator('#expert-round-table-header');
    assert.equal(await header.evaluate((node) => getComputedStyle(node).position), 'sticky');
    await page.locator('input:focus').press('Alt+n');
    await btn('ورود عدد').click();
    await page.getByRole('button', { name: 'بازبینی و ثبت دور', exact: true }).last().click();
    await page
      .getByText(/اکسیژن.*با «درست است» پذیرفته شد/)
      .first()
      .waitFor();
    await shot('review');
    await page.getByRole('button', { name: /^استخر ۱،/ }).click();
    await oxygen().fill('6.1');
    await btn('انصراف').click();
    await page
      .getByText(/اکسیژن.*با «درست است» پذیرفته شد/)
      .first()
      .waitFor();
    await page.setViewportSize({ width: 393, height: 852 });
    await context.setOffline(true);
    await page.getByText(/اتصال قطع است/).waitFor();
    assert.equal(await page.getByRole('button', { name: /^ثبت دور/ }).isDisabled(), true);
    await context.setOffline(false);
    let drop = true;
    await page.route('**/api/sync/push', async (route) => {
      if (drop) {
        drop = false;
        await route.abort('internetdisconnected');
      } else await route.continue();
    });
    await page.getByRole('button', { name: /^ثبت دور/ }).click();
    await btn('همین‌طور ثبت کن').click();
    await btn('تلاش دوباره برای ارسال').waitFor();
    await context.setOffline(false);
    await btn('تلاش دوباره برای ارسال').click();
    await page.getByText(/^ثبت شد(?: \| اندازه‌گیری نشد)?$/).first().waitFor();
    assert.equal(await page.getByText(/^ثبت شد(?: \| اندازه‌گیری نشد)?$/).count(), 3);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    // Only an omitted or rejected pond can be entered after a partial submission.
    const acceptedRow = page.getByText('۱', { exact: true }).first();
    assert.equal(await acceptedRow.isVisible(), true);
    await page.getByRole('button', { name: /^استخر ۴،/ }).click();
    await oxygen().fill('5.2');
    await temp().fill('28.1');
    let rejectedRecord;
    await page.route('**/api/sync/push', async route => {
      const request = route.request().postDataJSON();
      assert.equal(request.ops.length, 1);
      const op = request.ops[0];
      rejectedRecord = op.recordId;
      await route.fulfill({ json: { protocol: 1, epoch: '019bdab0-0000-7000-8000-000000000040',
        results: [{ opId: op.opId, status: 'rejected', reason: 'after_submission' }] } });
    }, { times: 1 });
    await btn('ثبت استخر ۴').click();
    await btn('اصلاح استخر ۴').click();
    await page.route('**/api/sync/push', async route => {
      const { ops } = route.request().postDataJSON();
      assert.equal(ops.length, 1);
      assert.equal(ops[0].recordId, rejectedRecord);
      await route.continue();
    }, { times: 1 });
    await btn('ثبت دوباره استخر ۴').click();
    await btn('اصلاح استخر ۴').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-label]')].some(el =>
      el.getAttribute('aria-label')?.startsWith('استخر ۴،') && el.getAttribute('aria-label')?.endsWith('ثبت شد')));
    // A low, unusual reading must survive a restart and warn before asking for confirmation.
    const warning = await browser.newContext({ viewport: { width: 393, height: 852 } });
    try {
      const q = await warning.newPage();
      const action = (name) => q.getByRole('button', { name, exact: true });
      await q.goto(base);
      await q.evaluate(() => sessionStorage.setItem('abziyar.session', 'preview-refresh'));
      await q.reload();
      const farm = q.getByText('مزرعه نمونه', { exact: true });
      await farm.click();
      await action('شروع').click();
      await q.getByRole('textbox', { name: 'اکسیژن محلول، میلی‌گرم در لیتر' }).fill('1.5');
      await q.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد' }).fill('28.1');
      await action('ذخیره و استخر بعدی').click();
      await action('هواده روشن شد').waitFor();
      assert.equal(await action('درست است، ذخیره').count(), 0);
      await q.reload();
      // Reopening returns to the farm last worked in; the list shows only on a first open.
      await action('هواده روشن شد').click();
      await action('درست است، ذخیره').click();
      await q.getByText('استخر ۲', { exact: true }).waitFor();
      await q.getByRole('button', { name: /، انتخاب استخر$/ }).click();
      await action('بازبینی و ثبت دور').click();
      await q.getByText(/^هواده روشن شد /).waitFor();
    } finally {
      await warning.close();
    }
    // A new browser context represents an upgrade from the disposable pilot build.
    const upgrade = await browser.newContext({ viewport: { width: 393, height: 852 } });
    try {
      const q = await upgrade.newPage();
      await q.goto(base);
      await q.evaluate(async () => {
        sessionStorage.setItem('abziyar.session', 'preview-refresh');
        const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tehran' }).format(new Date());
        const id = (n) => '019bdab0-0000-7000-8000-' + String(n).padStart(12, '0');
        await new Promise((resolve, reject) => {
          const open = indexedDB.open('abziyar-pilot-drafts', 1);
          open.onupgradeneeded = () => open.result.createObjectStore('drafts');
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result,
              tx = db.transaction('drafts', 'readwrite');
            tx.objectStore('drafts').put(
              {
                current: id(22),
                entries: {
                  [id(21)]: { oxygen: '۵٫۶', temperature: '۲۸', time: '00:00', status: 'measured' },
                },
              },
              [id(3), id(1), day, 'morning'],
            );
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => reject(tx.error);
          };
        });
      });
      await q.reload();
      await q.getByText('مزرعه نمونه', { exact: true }).click();
      await q.getByRole('button', { name: 'ادامه', exact: true }).click();
      await q.getByText('استخر ۲', { exact: true }).waitFor();
      const other = await upgrade.newPage();
      await other.goto(base);
      await other.evaluate(() => sessionStorage.setItem('abziyar.session', 'preview-refresh'));
      await other.reload();
      // Reopening returns to the farm last worked in; the list shows only on a first open.
      await other.getByRole('button', { name: 'ادامه', exact: true }).click();
      const field = { name: 'اکسیژن محلول، میلی‌گرم در لیتر', exact: true };
      await q.getByRole('textbox', field).fill('5.1');
      await q.getByRole('button', { name: 'امروز', exact: true }).click();
      await q.getByText('پیش‌نویس روی این دستگاه ذخیره شده', { exact: true }).waitFor();
      await other.getByRole('textbox', field).fill('6.1');
      await other.getByText(/نسخه تازه‌تری در پنجره دیگر/).waitFor();
      assert.equal(await other.getByRole('textbox', field).inputValue(), '۶٫۱');
    } finally {
      await upgrade.close();
    }
    assert.deepEqual(errors, []);
    console.log(engine + ' passed');
  } catch (err) {
    await shot('failure');
    console.error((await page.locator('body').innerText()).slice(0, 1100), errors);
    throw err;
  } finally {
    await browser.close();
  }
}
async function main() {
  const [dist, out] = process.argv.slice(2);
  await fs.mkdir(out, { recursive: true });
  const server = preview(dist, 0);
  await once(server, 'listening');
  try {
    for (const engine of [chromium, webkit])
      await run(engine, 'http://127.0.0.1:' + server.address().port, out);
  } finally {
    server.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
