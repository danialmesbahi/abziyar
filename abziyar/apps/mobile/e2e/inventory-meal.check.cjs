// Real routes against the local farm: receipt, balance, meal persistence and isolated water slots.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium, webkit } = require('playwright');
const { preview, pinClock } = require('./morning-preview.cjs');
async function run(engine, dist) {
  const server = preview(dist, 0);
  await once(server, 'listening');
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 798 } });
    await pinClock(page, '16:00');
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
    // Meals are entered on each pond's page with its readings; what is sent leaves the store.
    await page.getByRole('button', { name: /^استخر ۱ / }).click();
    await btn('اکسیژن و دمای صبح').click();
    await page.locator('[aria-label="اکسیژن و دمای صبح"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-morning').waitFor(); // the morning form itself is in
    await page.getByRole('textbox', { name: /اکسیژن آب/ }).fill('5.6');
    await page.getByRole('textbox', { name: /دمای آب/ }).fill('28');
    await page.getByRole('textbox', { name: 'وعده ۱', exact: true }).fill('6');
    // Meals have their own save (Mahdi 2026-12-09): it sends only the meal and leaves the unsent oxygen reading alone.
    const mealRequest = page.waitForRequest(req=>req.url().endsWith('/sync/push') && req.postDataJSON()?.ops?.some(op=>op.entity==='feedings'));
    await btn('ثبت وعده‌ها').click();
    await btn('بله، ثبت شود').click();
    const mealOps = (await mealRequest).postDataJSON().ops;
    const meal = mealOps.find((op) => op.entity === 'feedings').data;
    assert.equal(meal.meal, 1);
    assert.equal(meal.feedKg, 6);
    assert.ok(!mealOps.some((op) => op.entity === 'water_readings'), 'meal save carried the oxygen reading');
    assert.ok(await page.getByRole('textbox', { name: /اکسیژن آب/ }).inputValue(), 'the typed oxygen was lost');
    // The pond's own save sends the reading and no meal.
    const pondRequest = page.waitForRequest(req=>req.url().endsWith('/sync/push') && !req.postDataJSON()?.ops?.some(op=>op.entity==='feedings'));
    await btn('ثبت استخر ۱').click();
    await btn('بله، ثبت شود').click();
    await pondRequest;
    await page.getByRole('button', { name: /^استخر ۱ صبح ثبت شد: .*وعده ۱ از ۴/ }).waitFor();
    await tab('انبار').click();
    // The pond's meal went to «دانه ۳» (2,050 kg in the sample store).
    await page.getByText('۲٬۰۴۴ کیلوگرم', { exact: true }).waitFor();
    await tab('امروز').click();
    await tab('استخرها').click();
    await page.getByText('استخر ۳', {exact:true}).click();
    await btn('بیومتری').click();
    await page.getByRole('textbox',{name:/تعداد نمونه/}).fill('50');
    await page.getByRole('textbox',{name:/وزن کل نمونه/}).fill('620');
    const sampleRequest=page.waitForRequest(req=>req.url().endsWith('/sync/push') && req.postDataJSON()?.ops?.some(op=>op.entity==='biometries'));
    await btn('ثبت ۵۰ نمونه | ۱۲٫۴ گرم').click();
    const sample=(await sampleRequest).postDataJSON().ops[0];
    assert.equal(sample.data.avgWeightG,12.4);
    assert.equal(sample.data.sampleCount,50);
    await page.getByText('۱۲٫۴ گرم',{exact:true}).first().waitFor();
    await tab('امروز').click();
    // An evening reading typed on a pond never shows in its morning form.
    await page.getByRole('button', { name: /^استخر ۲ / }).click();
    await btn('اکسیژن و دمای عصر').click();
    await page.locator('[aria-label="اکسیژن و دمای عصر"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-evening').waitFor(); // the evening form itself is in
    await page.getByRole('textbox', { name: /اکسیژن آب/ }).fill('6.2');
    await page.getByRole('textbox', { name: /دمای آب/ }).fill('29');
    await btn('اکسیژن و دمای صبح').click();
    await page.locator('[aria-label="اکسیژن و دمای صبح"][aria-pressed="true"]').waitFor();
    await page.getByTestId('loaded-morning').waitFor(); // the morning form itself is in
    assert.equal(await page.getByRole('textbox', { name: /اکسیژن آب/ }).inputValue(), '');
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
