// Check same-document history without exposing draft data in URLs or restoring obsolete row permissions.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium, webkit } = require('playwright');
const { preview, pinClock } = require('./morning-preview.cjs');

async function run(engine, base) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 798 } });
    await pinClock(page, '18:00');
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
    const pond = (n) => page.getByRole('button', { name: new RegExp('^استخر ' + n + ' ') });
    await pond('۱').waitFor();
    await page.goBack();
    await text('انتخاب مزرعه').waitFor();
    await page.goForward();
    await pond('۱').click();
    await button('اکسیژن و دمای صبح').click();
    await page.locator('[aria-label="اکسیژن و دمای صبح"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-morning').waitFor(); // the morning form itself is in
    const oxygen = page.getByRole('textbox', { name: /^اکسیژن آب/ }).first();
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
    // Back first undoes the morning/evening choice, then leaves the pond for «امروز»; Forward brings the draft back.
    await page.goBack();
    await page.locator('[aria-label="اکسیژن و دمای عصر"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-evening').waitFor(); // the evening form itself is in
    await page.goBack();
    await pond('۲').waitFor();
    await page.goForward();
    await page.goForward();
    await page.locator('[aria-label="اکسیژن و دمای صبح"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-morning').waitFor(); // the morning form itself is in
    assert.equal(await oxygen.inputValue(), '۵٫۶');
    await oxygen.fill('۲٫۸');
    await page.getByRole('textbox', { name: /^دمای آب/ }).fill('۲۸');
    await button('ثبت استخر ۱').click();
    await button('هواده روشن شد').waitFor();
    await button('هواده روشن شد').click();
    await page.getByRole('button', { name: /^استخر ۱ عصر ثبت نشده/ }).waitFor();
    // «امروز» lists the evening round after 17:00 even when the pond was sent in the morning one.
    // Back after sending never reopens the sent pond for typing.
    await page.goBack();
    await page.goForward();
    await page.getByRole('button', { name: /^استخر ۱ عصر ثبت نشده/ }).waitFor();
    assert.equal(await oxygen.count(), 0);
    await page.setViewportSize({ width: 1440, height: 860 });
    await button('وضعیت ارسال').click();
    await text('آخرین ارسال موفق').waitFor();
    await button('راهنما').click();
    await text('ثبت اکسیژن و دمای صبح').waitFor();
    await page.goBack();
    await text('آخرین ارسال موفق').waitFor();
    await page.goForward();
    await text('ثبت اکسیژن و دمای صبح').waitFor();
    // «انتخاب مزرعه» opens over the page; picking the other farm is a history step Back undoes.
    await button('مزرعه نمونه').click();
    await text('مزرعه دوم').click();
    await page.getByText('استخری با دورهٔ فعال نیست', { exact: true }).waitFor();
    await page.goBack();
    await text('ثبت اکسیژن و دمای صبح').waitFor();
    assert.deepEqual(errors, []);
    console.log(
      engine.name() +
        ' passed farm, draft, time sheet, critical alert, per-pond send and locked pond Back/Forward',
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
