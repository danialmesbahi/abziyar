// Run against the Expo web export built with EXPO_PUBLIC_API_URL=/api.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const path = require('node:path');
const { preview, pinClock } = require('./morning-preview.cjs');
const { chromium, webkit } = require('playwright');

async function run(browserType, base, out) {
  const browser = await browserType.launch();
  const engine = browserType.name();
  const context = await browser.newContext({
    viewport: { width: 393, height: 852 },
    colorScheme: engine === 'webkit' ? 'dark' : 'light',
  });
  const page = await context.newPage();
  await pinClock(page, '16:00');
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
      .or(page.getByText(/استخری با دوره.*فعال (وجود ندارد|نیست)/))
      .first()
      .waitFor();
    await page.getByRole('tab', { name: 'بیشتر' }).click();
    await page.getByText('مزرعه', { exact: true }).click();
    await page.getByText('مزرعه نمونه', { exact: true }).click();
    // The expert's «امروز» is the farm's ponds; each pond is entered and sent on its own page (Mahdi 2026-12-09).
    const pond = (n) => page.getByRole('button', { name: new RegExp('^استخر ' + n + ' ') });
    await pond('۱').waitFor();
    assert.equal(await btn('شروع').count(), 0, 'the old round card must not show on a live day');
    await shot('today');
    const oxygen = () => page.getByRole('textbox', { name: 'اکسیژن آب، میلی‌گرم در لیتر', exact: true });
    const temp = () => page.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد', exact: true });
    const open = async (n) => {
      await pond(n).click();
      await btn('اکسیژن و دمای صبح').click();
      await page.locator('[aria-label="اکسیژن و دمای صبح"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-morning').waitFor(); // the morning form itself is in
    };
    // An unusual reading asks «درست است؟» first, then every send asks «مطمئنید؟» because it locks the numbers.
    await open('۱');
    await oxygen().fill('۹٫۴');
    await temp().fill('۳۲٫۱');
    await btn('ثبت استخر ۱').click();
    await btn('درست است').click();
    await btn('درست است، ذخیره').click();
    await page.getByRole('heading', { name: /^مطمئنید؟/ }).waitFor();
    await shot('confirm');
    await btn('بله، ثبت شود').click();
    await page.getByRole('button', { name: /^استخر ۱ صبح ثبت شد: اکسیژن ۹٫۴، دما ۳۲٫۱/ }).waitFor();
    // A critical reading raises the alert; «هواده روشن شد» sends it and the alert stays on «امروز».
    await open('۲');
    await oxygen().fill('2.8');
    await temp().fill('28');
    await btn('ثبت استخر ۲').click();
    await btn('هواده روشن شد').waitFor();
    await shot('alert');
    await btn('هواده روشن شد').click();
    await page.getByRole('button', { name: /^استخر ۲ صبح ثبت شد: اکسیژن ۲٫۸/ }).waitFor();
    await page.getByText(/^استخر ۲: اکسیژن هنوز زیر حد هشدار/).waitFor();
    // Not measured, with a reason; the tick stops the question for the next ponds.
    await open('۳');
    await page.getByRole('button', { name: /^اندازه‌گیری نشد/ }).click();
    await page.getByText('دلیل دیگر', { exact: true }).click();
    await page.getByLabel('یادداشت کوتاه', { exact: true }).fill('دستگاه جایگزین موجود نبود');
    await btn('ثبت').click(); // the reason sheet's Done (9c48388)
    await page.getByRole('checkbox', { name: 'دیگر این پیام را نشان نده' }).click();
    await btn('بله، ثبت شود').click();
    await page.getByRole('button', { name: /^استخر ۳ صبح ثبت شد: اندازه‌گیری نشد/ }).waitFor();
    await open('۴');
    await oxygen().fill('5.6');
    await temp().fill('28');
    await btn('ثبت استخر ۴').click();
    await page.getByRole('button', { name: /^استخر ۴ صبح ثبت شد: اکسیژن ۵٫۶/ }).waitFor();
    // What was sent is locked: no fields, and the note says only the owner corrects it.
    await open('۱');
    await page.getByText('ثبت شد. فقط صاحب مزرعه می‌تواند این عددها را اصلاح کند.', { exact: true }).waitFor();
    assert.equal(await oxygen().count(), 0);
    await shot('locked');
    // The kept round survives a reload: the sent ponds still read as sent.
    await page.reload();
    await pond('۴').waitFor();
    assert.ok(await page.getByRole('button', { name: /^استخر ۴ صبح ثبت شد/ }).count());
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
