// Real routes against the local farm: receipt, balance, meal persistence and isolated water slots.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium, webkit } = require('playwright');
const { preview } = require('./morning-preview.cjs');
async function run(engine, dist) {
  const server = preview(dist, 0);
  await once(server, 'listening');
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 798 } });
    const btn = (name) => page.getByRole('button', { name, exact: true });
    const tab = (name) => page.getByRole('tab', { name, exact: true });
    // A previous meal of this cycle exists, with no advisor target for pond 1.
    await page.route('**/api/me/farms/*/morning*', async route => {
      const response = await route.fetch();
      const body = await response.json();
      if (body.ponds?.length) {
        const day = new Date(Date.parse(body.day) - 86400000).toISOString().slice(0,10);
        body.recentMeals.push({cycleId:body.ponds[0].cycleId,day,meal:1,kg:5.8,itemId:null,skipReason:null,occurredAt:day+'T07:00:00+03:30'});
        body.feedTargets=[{cycleId:body.ponds[2].cycleId,meal:1,kg:8}];
      }
      await route.fulfill({json:body});
    });
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.getByLabel('شماره موبایل', { exact: true }).fill('09120000001');
    await btn('دریافت کد').click();
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await page.getByText('مزرعه نمونه', { exact: true }).click();
    await tab('انبار').click();
    await btn('ورود خوراک').click();
    await page.getByLabel('تعداد کیسه', { exact: true }).fill('2');
    await page.getByText('جمع: ۵۰ کیلوگرم', { exact: true }).waitFor();
    await btn('ثبت ورود ۵۰ کیلوگرم').click();
    await page.getByText('۱٬۲۹۰ کیلوگرم', { exact: true }).waitFor();
    await tab('امروز').click();
    await page.getByText('وعده ۱', { exact: true }).click();
    const amount = page.getByRole('textbox', {name:/مقدار غذا/});
    await amount.waitFor();
    assert.equal(await amount.inputValue(),'۵٫۸');
    assert.equal(await page.getByText(/پیشنهاد مشاور هوشمند/).count(),0);
    await page.getByRole('button',{name:/^خوراک /}).click();
    await page.getByRole('radio',{name:/خوراک آغازین/}).click();
    await btn('انصراف').click();
    await page.getByRole('radio',{name:/خوراک آغازین/,includeHidden:true}).waitFor({state:'detached'});
    await page.getByRole('button',{name:/^خوراک .*دانه ۲/}).waitFor();
    await amount.fill('6');
    await btn('ذخیره و استخر بعدی').click();
    await page.getByText('استخر ۲', { exact: true }).waitFor();
    await btn('غذا داده نشد').click();
    await page.getByText('اکسیژن پایین است', { exact: true }).click();
    await btn('ثبت دلیل').click();
    await page.getByText('استخر ۳', { exact: true }).waitFor();
    await page.getByRole('button', {name: /، انتخاب استخر$/}).click();
    await btn('بازبینی وعده').click();
    const summary = page.getByText('۶٫۰ کیلوگرم', {exact:true}).first();
    await summary.waitFor({timeout:5000}).catch(async e => {throw Error('Unexpected partial review: '+await page.locator('body').innerText(), {cause:e});});
    await page.getByRole('button',{name:/^ثبت وعده/}).click();
    await btn('همین‌طور ثبت کن').click();
    await page.getByText('وعده ثبت شد.', { exact: true }).waitFor();
    await btn('امروز').last().click();
    await tab('انبار').click();
    await page.getByText('۱٬۲۸۴ کیلوگرم', { exact: true }).waitFor();
    await tab('امروز').click();
    await page.getByText('وعده ۱', { exact: true }).first().click();
    await btn('تکمیل استخرهای باقی‌مانده').click();
    await page.getByText('استخر ۳', { exact: true }).waitFor();
    await amount.fill('2');
    await btn('ذخیره و استخر بعدی').click();
    await page.getByText('درست است؟',{exact:true}).waitFor();
    await btn('اصلاح').click();
    assert.equal(await amount.inputValue(),'۲');
    await btn('ذخیره و استخر بعدی').click();
    await btn('درست است').click();
    await page.getByRole('button', {name: /، انتخاب استخر$/}).click();
    await btn('بازبینی وعده').click();
    await page.getByRole('button',{name:/^ثبت وعده/}).click();
    await btn('همین‌طور ثبت کن').click();
    await page.getByText('وعده ثبت شد.', { exact: true }).waitFor();
    await btn('امروز').last().click();
    await tab('انبار').click();
    await page.getByText('۱٬۲۸۲ کیلوگرم', { exact: true }).waitFor();
    await tab('امروز').click();
    await tab('استخرها').click();
    await page.getByText('استخر ۳', {exact:true}).click();
    await btn('زیست‌سنجی').click();
    await page.getByRole('textbox',{name:/تعداد نمونه/}).fill('50');
    await page.getByRole('textbox',{name:/وزن کل نمونه/}).fill('620');
    const sampleRequest=page.waitForRequest(req=>req.url().endsWith('/sync/push') && req.postDataJSON()?.ops?.some(op=>op.entity==='biometries'));
    await btn('ثبت ۵۰ نمونه | ۱۲٫۴ گرم').click();
    const sample=(await sampleRequest).postDataJSON().ops[0];
    assert.equal(sample.data.avgWeightG,12.4);
    assert.equal(sample.data.sampleCount,50);
    await page.getByText('۱۲٫۴ گرم',{exact:true}).first().waitFor();
    await tab('امروز').click();
    await page.getByText('اکسیژن و دمای عصر', { exact: true }).click();
    await page.getByRole('textbox', { name: /اکسیژن محلول/ }).fill('6.2');
    await page.getByRole('textbox', { name: /دمای آب/ }).fill('29');
    await btn('ذخیره و استخر بعدی').click();
    await page.getByText('استخر ۲', { exact: true }).waitFor();
    await btn('امروز').click();
    await btn('شروع').click();
    assert.equal(await page.getByRole('textbox', { name: /اکسیژن محلول/ }).inputValue(), '');
    console.log(engine.name() + ' passed');
  } finally {
    await browser.close();
    server.close();
  }
}
(async () => {
  for (const e of [chromium, webkit]) await run(e, process.argv[2]);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
