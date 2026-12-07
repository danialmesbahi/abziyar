const assert = require('node:assert/strict');
const { captureSubmittedRound } = require('./design-submission-flow.cjs');
const { captureDayAndMeasurements, captureQueuedLogout, captureSurvival } = require('./design-day-flows.cjs');

async function captureRole(page, persona, wide, shot, verify) {
  const button = name => page.getByRole('button', { name, exact: true });
  const tab = name => page.getByRole('tab', { name, exact: true });
  const text = name => page.getByText(name, { exact: true });
  if (persona === 'expert-final') return captureSubmittedRound(page, shot);
  if (persona.startsWith('expert-survival')) return captureSurvival(page, wide, shot, verify, persona === 'expert-survival-missing');
  if (persona === 'expert-events') return captureDayAndMeasurements(page, wide, shot, verify);
  if (persona === 'expert-queue') return captureQueuedLogout(page, shot);
  if (persona === 'owner-empty') {
    await text('هنوز ثبتی از امروز نرسیده است').waitFor();
    await shot('phone-owner-empty');
    return;
  }
  if (persona === 'owner') {
    await text('استخر ۳').first().waitFor();
    await shot(wide ? 'desktop-owner-today' : 'phone-owner-today');
    await shot(wide ? 'desktop-owner-morning' : 'phone-owner-alert');
    if (!wide) await shot('tablet-owner-today');
    await text('استخر ۳').first().click();
    await text('غذای روزانه، کیلوگرم').waitFor();
    await shot(wide ? 'desktop-owner-pond' : 'phone-owner-pond');
    await (wide ? button('انبار') : tab('انبار')).click();
    await text('خوراک آغازین').first().waitFor();
    await shot(wide ? 'desktop-owner-stock' : 'phone-owner-stock');
    for (const [label, landmark, name] of [
      ['کارکنان و گوشی‌ها', 'امیر نادری', 'owner-staff'],
      // م۹-۱, م۹-۲: the alert history.
      ['هشدارها', wide ? 'استخر ۳: اکسیژن' : 'استخر ۳: اکسیژن زیر آستانه', 'owner-alerts'],
      ['مزرعه و استخرها', 'استخرها | ۷ فعال از ۸', 'owner-farm'],
    ]) {
      if (!wide) await tab('بیشتر').click();
      await (wide ? button(label) : text(label)).click();
      await text(landmark).first().waitFor();
      await shot((wide ? 'desktop-' : 'phone-') + name);
    }
    // م۶: the revoked colleague's row leads to the records waiting for review.
    if (!wide) await tab('بیشتر').click();
    await (wide ? button('کارکنان و گوشی‌ها') : text('کارکنان و گوشی‌ها')).click();
    await (wide ? page.getByRole('link', { name: '۳ ثبت در انتظار بررسی' }) : text('امیر نادری')).click();
    await text('تأیید همه (۳)').waitFor();
    await shot(wide ? 'desktop-owner-review' : 'phone-owner-review');
    if (!wide) {
      // م۲-۳: the expert closed the day at ۲۱:۳۱ and the phone sent it at ۲۱:۴۰; evening pond 8 and meal 4 of ponds 5 and 6 were not done.
      const pond = (n) => '019bdab0-0000-7000-8000-0000000000' + (10 + n);
      await page.route('**/api/me/farms/*/days/*', (route) => {
        const day = route.request().url().split('/').pop();
        const ponds = [1, 2, 3, 4, 5, 6, 8].map((n) => ({ id: pond(n), label: String(n), cycleId: null, liveCount: null, mortality: null, previousLoss: null, previousExchange: null }));
        return route.fulfill({ json: { day, timeZone: 'Asia/Tehran', ponds, inactive: [], mortalityThreshold: null,
          rows: [{ task: 'morning', missing: [] }, { task: 'evening', missing: [pond(8)] }, { task: 'meal-4', missing: [pond(5), pond(6)] }, { task: 'mortality', missing: [] }],
          closure: { closedAt: day + 'T21:31:00+03:30', closedBy: 'علی رضایی', receivedAt: day + 'T21:40:00+03:30', waiting: 0, rejected: 0 } } });
      });
      // By night the morning alert was handled and closed.
      await page.route('**/api/me/farms/*/oxygen-alerts', (route) => route.fulfill({ json: [] }));
      await page.getByRole('button', { name: 'کارکنان', exact: true }).click();
      await tab('امروز').click();
      await text('روز بسته شد، همه ثبت‌ها رسید').waitFor();
      await shot('phone-owner-night');
    }
    if (wide) {
      // ع۱-۴: the name at the foot of the sidebar opens «حساب من» directly.
      await button('حساب کاربری').click();
      await text('نقش‌ها').waitFor();
      await shot('desktop-owner-profile');
    }
    return;
  }
  await text('خوراک آغازین').first().waitFor();
  if (!wide) {
    assert.equal(await page.getByRole('tab').count(), 2);
    await shot('phone-storekeeper');
  }
  await button('ورود خوراک').click();
  await text('خوراک').last().click();
  await page.getByRole('radio', { name: /خوراک پرورش، دانه ۳/ }).click();
  const bags = page.getByRole('textbox', { name: /تعداد کیسه/ });
  await bags.fill('80');
  await page.getByText(/جمع: ۲٬۰۰۰ کیلوگرم/).waitFor();
  await shot(wide ? 'desktop-receive-bags' : 'phone-receive-bags');
  // v19 includes a bag board and defines kg as an alternate unit in its interaction notes.
  await tab('کیلوگرم').click();
  const kilograms = page.getByRole('textbox', { name: /مقدار خوراک/ });
  await kilograms.fill('2000');
  await page.getByText(/جمع: ۲٬۰۰۰ کیلوگرم/).waitFor();
  assert.equal(await bags.count(), 0);
  await shot(wide ? 'desktop-receive-kg' : 'phone-receive-kg');
  await button('انصراف').click();
  await button('شمارش و اصلاح موجودی').click();
  await page.getByRole('textbox', { name: /شمارش واقعی/ }).fill('1200');
  await page.getByRole('textbox', { name: 'دلیل', exact: true }).fill('کیسه پاره');
  await page.getByRole('button', { name: 'ثبت اصلاح به ۱٬۲۰۰ کیلو' }).waitFor();
  await shot(wide ? 'desktop-store-count' : 'phone-store-count');
}

async function captureMeal(page, shot) {
  const text = name => page.getByText(name, { exact: true });
  const button = name => page.getByRole('button', { name, exact: true });
  const amount = page.getByRole('textbox', { name: /مقدار غذا/ });
  const save = button('ذخیره و استخر بعدی');
  const setTime = (minute) => page.clock.setSystemTime(new Date('2026-10-28T11:' + minute + ':00+03:30'));
  const feed = () => page.getByRole('button', { name: /^خوراک / }).click();
  await setTime('04');
  await text('وعده ۲').click();
  await amount.waitFor();
  assert.equal(await amount.inputValue(), '۶٫۰');
  await text('پیشنهاد مشاور هوشمند: ۶٫۰').waitFor();
  await text('دیروز ۵٫۸ | وعده ۱ امروز ۵٫۵').waitFor();
  await shot('phone-meal-entry');
  await save.click();
  await text('استخر ۲').waitFor();
  await setTime('06');
  assert.equal(await amount.inputValue(), '۶٫۵');
  await feed();
  await shot('phone-meal-feed');
  await page.getByRole('radio', { name: /خوراک پرورش، دانه ۳/ }).click();
  await button('تأیید').click();
  await save.click();
  await text('استخر ۳').waitFor();
  await setTime('08');
  assert.equal(await amount.inputValue(), '۵٫۵');
  await button('غذا داده نشد').click();
  await text('اکسیژن پایین است').waitFor();
  await page.getByRole('radio', { name: 'اکسیژن پایین است', exact: true }).click();
  await shot('phone-meal-skip');
  await button('ثبت دلیل').click();
  for (const pond of ['۴', '۵']) {
    await text('استخر ' + pond).waitFor();
    await amount.fill('5');
    await save.click();
  }
  await text('استخر ۶').waitFor();
  await setTime('15');
  await feed();
  await page.getByRole('radio', { name: /خوراک آغازین/ }).click();
  await button('تأیید').click();
  await amount.fill('7.5');
  await shot('phone-meal-negative');
  await page.setViewportSize({ width: 1440, height: 860 });
  await page.getByRole('textbox', { name: /مقدار استخر ۶/ }).focus();
  await shot('desktop-meal');
  await page.setViewportSize({ width: 393, height: 798 });
  await save.click();
  await text('استخر ۸').waitFor();
  await amount.fill('4.5');
  await button('ذخیره و بازبینی').click();
  await setTime('22');
  await text('جمع این وعده').waitFor();
  await page.getByText(/۳۴٫۵ کیلوگرم/).first().waitFor();
  await shot('phone-meal-review');
}

module.exports = { captureRole, captureMeal };
