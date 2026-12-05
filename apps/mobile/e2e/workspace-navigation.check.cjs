// Check same-document history without exposing draft data in URLs or restoring obsolete row permissions.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium, webkit } = require('playwright');
const { preview } = require('./morning-preview.cjs');

async function run(engine, base) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 798 } });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const text = (name) => page.getByText(name, { exact: true });
    await page.goto(base);
    await page.getByLabel('شماره موبایل', { exact: true }).fill('09120000001');
    await button('دریافت کد').click();
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await text('مزرعه نمونه').click();
    await button('شروع').waitFor();
    await page.goBack();
    await text('انتخاب مزرعه').waitFor();
    await page.goForward();
    await button('شروع').click();
    const oxygen = page.getByRole('textbox', { name: /^اکسیژن محلول/ }).first();
    await oxygen.fill('۵٫۶');
    await button('ساعت اندازه‌گیری').click();
    await button('انصراف').waitFor();
    await page.goBack();
    await button('انصراف').waitFor({ state: 'hidden' });
    assert.equal(await oxygen.inputValue(), '۵٫۶');
    await page.goForward();
    await button('انصراف').waitFor();
    await button('انصراف').click();
    await button('انصراف').waitFor({ state: 'hidden' });
    await page.goBack();
    await button('ادامه').waitFor();
    await page.goForward();
    await oxygen.waitFor();
    assert.equal(await oxygen.inputValue(), '۵٫۶');
    await oxygen.fill('۲٫۸');
    await page.getByRole('textbox', { name: /^دمای آب/ }).fill('۲۸');
    await button('ذخیره و استخر بعدی').click();
    await button('هواده روشن شد').waitFor();
    await page.goBack();
    await button('هواده روشن شد').waitFor();
    await button('هواده روشن شد').click();
    await text('استخر ۲').waitFor();
    await page.getByRole('button', { name: /، انتخاب استخر$/ }).click();
    await button('بازبینی و ثبت دور').click();
    await page.getByRole('button', { name: /^ثبت دور/ }).click();
    await button('همین‌طور ثبت کن').waitFor();
    await page.goBack();
    await button('همین‌طور ثبت کن').waitFor({ state: 'hidden' });
    await page.goForward();
    await button('همین‌طور ثبت کن').click();
    await text('ثبت شد').first().waitFor();
    await page.goBack();
    await button('همین‌طور ثبت کن').waitFor({ state: 'hidden' });
    await page.goBack();
    await page.getByText('ثبت شد', { exact: true }).first().waitFor();
    assert.equal(await oxygen.count(), 0);
    await page.setViewportSize({ width: 1440, height: 860 });
    await button('وضعیت ارسال').click();
    await text('وضعیت ارسال دور صبح').waitFor();
    await button('راهنما').click();
    await text('ثبت اکسیژن و دمای صبح').waitFor();
    await page.goBack();
    await text('وضعیت ارسال دور صبح').waitFor();
    await page.goForward();
    await text('ثبت اکسیژن و دمای صبح').waitFor();
    await button('مزرعه نمونه').click();
    await text('مزرعه دوم').click();
    await text('استخری با دوره فعال وجود ندارد.').waitFor();
    await page.goBack();
    await text('انتخاب مزرعه').waitFor();
    await page.goBack();
    await text('ثبت اکسیژن و دمای صبح').waitFor();
    assert.deepEqual(errors, []);
    console.log(
      engine.name() +
        ' passed farm, draft, time sheet, critical alert, partial submit and locked row Back/Forward',
    );
  } finally {
    await browser.close();
  }
}
async function main() {
  const server = preview(process.argv[2], 0);
  await once(server, 'listening');
  try {
    for (const engine of [chromium, webkit]) await run(engine, 'http://127.0.0.1:' + server.address().port);
  } finally {
    server.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
