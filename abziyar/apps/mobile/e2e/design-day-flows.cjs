const assert = require('node:assert/strict');

async function captureDayAndMeasurements(page, wide, shot, verify) {
  const button = name => page.getByRole('button', { name, exact: true });
  const text = name => page.getByText(name, { exact: true });
  const input = name => page.getByRole('textbox', { name: new RegExp(name) });
  const jump = name => wide ? button(name) : page.getByRole('tab', { name, exact: true });
  const waitEnabled = locator => locator.evaluate(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true');
  await jump('استخرها').click();
  await text('استخر ۳').click();
  await text('وضعیت دوره').waitFor();

  await text('تلفات').last().click();
  const losses = input('وزن میگوی مرده');
  await losses.fill('50');
  await button('ثبت ۵۰ کیلو تلفات').waitFor();
  await shot(wide ? 'desktop-mortality' : 'phone-mortality');
  if (!wide) {
    await button('ثبت ۵۰ کیلو تلفات').click();
    await button('درست است، ثبت ۵۰').waitFor();
    await shot('phone-mortality-warning');
    await button('اصلاح عدد').click();
    assert.equal(await losses.inputValue(), '۵۰');
  }
  await button('انصراف').click();
  await losses.waitFor({ state: 'hidden' });


  await button('بیومتری').click();
  const count = input('تعداد نمونه');
  const weight = input('وزن کل نمونه‌ها');
  await count.fill('12');
  await weight.fill('144');
  if (!wide) {
    await verify('ک۵-۱', 2, async () => {
      assert.match(await weight.getAttribute('aria-label'), /گرم/);
      await text('۱۲٫۰ گرم').first().waitFor();
    });
  }
  await count.fill('50');
  await weight.fill('620');
  const submit = page.getByRole('button', { name: /ثبت ۵۰ نمونه/ });
  await submit.waitFor();
  await shot(wide ? 'desktop-biometry' : 'phone-biometry');
  await submit.click();
  await count.waitFor({ state: 'hidden' });
  if (!wide) {
    await text('۱۲٫۴ گرم').first().waitFor();
    await shot('phone-biometry-result');
    await verify('ک۵-۱', 1, async () => {
      await jump('استخرها').click();
      await text('استخر ۲').click();
      await button('بیومتری').click();
      await weight.fill('144');
      for (const invalid of ['0', '2.5']) {
        await count.fill(invalid);
        assert.equal(await waitEnabled(button('ثبت بیومتری')), false);
      }
      await count.fill('12');
      await text('نمونه کم است.').waitFor();
      await page.getByRole('button', { name: /ثبت ۱۲ نمونه/ }).click();
      await count.waitFor({ state: 'hidden' });
      await text('۱۲٫۰ گرم').first().waitFor();
    });
  }

  if (!wide) await jump('بیشتر').click();
  await (wide ? button('ثبت‌های امروز') : text('ثبت‌های امروز')).click();
  const lossRecord = text('تلفات، استخر ۳');
  await lossRecord.waitFor();
  await shot(wide ? 'desktop-daily-records' : 'phone-daily-records');
  if (!wide) {
    await lossRecord.click();
    await verify('ک۶-۲', 1, async () => {
      await text('۵۰ میگو').waitFor();
      await page.getByText(/۱۰:۵۰.*علی رضایی.*رسید/).waitFor();
      assert.equal(await page.getByRole('button', { name: /ویرایش|حذف/ }).count(), 0);
    });
    await shot('phone-record-detail');
  }

  await page.clock.setSystemTime(new Date('2026-10-28T21:30:00+03:30'));
  await jump('امروز').click();
  await button('پایان ثبت امروز').click();
  const close = button('همین درست است، روز را ببند');
  await close.waitFor();
  await shot(wide ? 'desktop-day-close' : 'phone-day-close');
  await verify(wide ? 'ک۷-۳' : 'ک۷-۱', 1, async () => {
    const routes = [
      // Per-pond page (Mahdi, 2026-12-09): a missing reading opens that pond's own page; a missing meal still opens
      // the meal round at its first pond.
      ['اکسیژن و دمای عصر', /^ثبت استخر ۸$/],
      ['وعده ۴', wide ? /خانهٔ انتخاب‌شده: مقدار استخر ۵/ : /^استخر ۵$/],
      ['تلفات', /^تلفات استخر ۲$/],
    ];
    const positions = [];
    for (const [label, destination] of routes) {
      const row = label === 'اکسیژن و دمای عصر' && !wide
        ? page.getByText(/^اکسیژن و دمای عصر(?: مانده)?$/).last() : text(label).last();
      positions.push((await row.boundingBox()).y);
      await row.click();
      await page.getByText(destination).first().waitFor();
      await page.goBack();
      await close.waitFor();
    }
    assert.deepEqual(positions, [...positions].sort((a,b) => a - b));
    if (wide) {
      assert.equal(await text('کار').count(), 1, 'desktop task column missing');
      assert.equal(await text('آنچه مانده').count(), 1, 'desktop remaining-work column missing');
    }
  });
  if (!wide) {
    await page.clock.setSystemTime(new Date('2026-10-28T21:31:00+03:30'));
    await page.context().setOffline(true);
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    await page.route('**/api/**', route => route.abort('internetdisconnected'));
    await close.click();
    await page.getByText(/روز بسته شد/).first().waitFor();
    await page.getByText(/بسته‌شدن روز هنوز به صاحب مزرعه نرسیده/).first().waitFor();
    await shot('phone-day-closed-offline');
    assert.equal(await button('پایان ثبت امروز').count(), 0);
  }
}

async function captureQueuedLogout(page, shot) {
  const tab = name => page.getByRole('tab', { name, exact: true });
  const button = name => page.getByRole('button', { name, exact: true });
  await tab('استخرها').click();
  await page.getByText('استخر ۳', { exact: true }).click();
  const loss = page.getByRole('button', { name: 'تلفات', exact: true }).last();
  await loss.waitFor();
  await page.context().setOffline(true);
  await page.route('**/api/**', route => route.abort('internetdisconnected'));
  for (let n = 1; n <= 6; n++) {
    await loss.click();
    const input = page.getByRole('textbox', { name: /وزن میگوی مرده/ });
    await input.fill('1');
    await button('ثبت ۱ کیلو تلفات').click();
    await input.waitFor({ state: 'hidden' });
  }
  await tab('بیشتر').click();
  await page.getByText('۶ در صف', { exact: true }).waitFor();
  await button('خروج از حساب').click();
  await page.getByText('۶ ثبت هنوز ارسال نشده', { exact: true }).waitFor();
  await shot('phone-logout-pending');
  await button('ماندن در حساب').click();
  await page.getByText('۶ در صف', { exact: true }).waitFor();
  // پ-۲: the same offline phone back on «امروز» mid-morning, with its queue and the open alert.
  await page.clock.setSystemTime(new Date('2026-10-28T10:52:00+03:30'));
  await tab('امروز').click();
  await page.getByText(/ثبت هنوز فرستاده نشده/).first().waitFor();
  await shot('phone-midday');
}

module.exports = { captureDayAndMeasurements, captureQueuedLogout };
