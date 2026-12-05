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
  const losses = input('تعداد میگوی مرده');
  await losses.fill('50');
  await button('ثبت ۵۰ تلفات').waitFor();
  await shot(wide ? 'desktop-mortality' : 'phone-mortality');
  if (!wide) {
    await button('ثبت ۵۰ تلفات').click();
    await button('درست است، ثبت ۵۰').waitFor();
    await shot('phone-mortality-warning');
    await button('اصلاح عدد').click();
    assert.equal(await losses.inputValue(), '۵۰');
  }
  await button('انصراف').click();
  await losses.waitFor({ state: 'hidden' });

  if (!wide) {
    await text('تعویض آب').click();
    const exchange = input('مقدار تعویض');
    await exchange.fill('15');
    assert.equal(await waitEnabled(button('ثبت ۱۵٪ تعویض آب')), true);
    await shot('phone-exchange');
    await verify('ک۴-۲', 1, async () => {
      assert.match(await exchange.getAttribute('aria-label'), /درصد حجم استخر/);
      await exchange.fill('101');
      assert.equal(await waitEnabled(button('ثبت تعویض آب')), false);
      await exchange.fill('51');
      await button('ثبت ۵۱٪ تعویض آب').click();
      const fix = button('اصلاح عدد');
      await fix.waitFor({ timeout: 3500 });
      await fix.click();
      assert.equal(await exchange.inputValue(), '۵۱');
      await exchange.fill('50');
      await button('ثبت ۵۰٪ تعویض آب').click();
      await exchange.waitFor({ state: 'hidden', timeout: 3500 });
      assert.equal(await fix.count(), 0);
    });
    if (await exchange.isVisible()) await button('انصراف').click();
  }

  await button('زیست‌سنجی').click();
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
      await button('زیست‌سنجی').click();
      await weight.fill('144');
      for (const invalid of ['0', '2.5']) {
        await count.fill(invalid);
        assert.equal(await waitEnabled(button('ثبت زیست‌سنجی')), false);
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
      ['اکسیژن و دمای عصر', wide ? /خانه فعال: اکسیژن استخر ۸/ : /^اصلاح استخر ۸$/],
      ['وعده ۴', wide ? /خانه فعال: مقدار استخر ۵/ : /^استخر ۵$/],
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
  const exchange = page.getByRole('button', { name: 'تعویض آب', exact: true });
  await exchange.waitFor();
  await page.context().setOffline(true);
  await page.route('**/api/**', route => route.abort('internetdisconnected'));
  for (let n = 1; n <= 6; n++) {
    await exchange.click();
    const input = page.getByRole('textbox', { name: /مقدار تعویض/ });
    await input.fill('1');
    await button('ثبت ۱٪ تعویض آب').click();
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
  await page.getByText(/ثبت در صف ارسال/).first().waitFor();
  await shot('phone-midday');
}

async function captureSurvival(page, wide, shot, verify, missing) {
  const button = name => page.getByRole('button', { name, exact: true });
  const text = name => page.getByText(name, { exact: true });
  const ponds = wide ? button('استخرها') : page.getByRole('tab', { name: 'استخرها', exact: true });
  const percent = page.getByRole('textbox', { name: /درصد زنده/ });
  await ponds.click();
  if (missing) {
    await text('استخر ۷').click();
    await text('برآورد بازماندگی ثبت نشده').waitFor();
    await shot('phone-survival-missing');
    await verify('ک۱۰-۲', 1, async () => {
      await text('۱٫۹ گرم').waitFor();
      await text('قابل محاسبه نیست').first().waitFor();
    });
    await verify('ک۱۰-۲', 2, async () => {
      await button('ثبت برآورد بازماندگی').click();
      await percent.waitFor();
    });
    return;
  }
  await text('استخر ۳').click();
  // Phone پ-۴ opens it from the «بازماندگی» tile; desktop keeps the button.
  await button(wide ? 'ثبت برآورد بازماندگی' : 'بازماندگی').click();
  await percent.fill('73');
  assert.equal(await page.getByRole('tab', { name: 'تور پرتابی', exact: true }).getAttribute('aria-selected'), 'true');
  assert.equal(await percent.evaluate(input => document.activeElement === input), true);
  await shot(wide ? 'desktop-survival' : 'phone-survival');
  await verify(wide ? 'ک۱۰-۳' : 'ک۱۰-۱', 1, async () => {
    const save = page.getByRole('button', { name: /^ثبت (?:برآورد|بازماندگی [۰-۹٫]+٪)$/ });
    for (const invalid of ['0', '101']) {
      await percent.fill(invalid);
      assert.equal(await save.isDisabled(), true);
    }
    for (const unusual of ['76', '59']) {
      await percent.fill(unusual);
      await save.click();
      await button('درست است').waitFor();
      await button('اصلاح').click();
      await button('درست است').waitFor({ state: 'hidden' });
    }
    await percent.fill('60');
    await save.click();
    await percent.waitFor({ state: 'hidden' });
    await page.getByText(/بازماندگی ۶۰٪/).waitFor();
  });
  if (await percent.isVisible()) await button('انصراف').click();
}

module.exports = { captureDayAndMeasurements, captureQueuedLogout, captureSurvival };
