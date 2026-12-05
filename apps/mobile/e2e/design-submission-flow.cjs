const assert = require('node:assert/strict');

// Submit through the production form. Six application receipts succeed while one pond
// is rejected by the test server, then a new request repairs that real record.
async function captureSubmittedRound(page, shot) {
  const button = name => page.getByRole('button', { name, exact: true });
  const oxygen = page.getByRole('textbox', { name: 'اکسیژن محلول، میلی‌گرم در لیتر', exact: true });
  const temp = page.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد', exact: true });
  const clock = minute => page.clock.setSystemTime(new Date('2026-10-28T06:' + minute + ':00+03:30'));
  await button('شروع').click();
  for (const [pond, minute, value] of [
    ['۱','10','5.6'], ['۲','12','5.4'], ['۳','15','2.8'], ['۴','20',null],
    ['۵','24','5.0'], ['۶','27','5.3'], ['۸','30','5.7'],
  ]) {
    await page.getByRole('button', { name: 'استخر ' + pond + '، انتخاب استخر' }).waitFor();
    await clock(minute);
    if (value === null) {
      await button('اندازه‌گیری نشد').click();
      await page.getByText('دستگاه اندازه‌گیری خراب است', { exact: true }).click();
      await button('ثبت دلیل').click();
      continue;
    }
    await oxygen.fill(value);
    await temp.fill(pond === '۳' ? '28.4' : '28.1');
    await button(pond === '۸' ? 'ذخیره و بازبینی دور' : 'ذخیره و استخر بعدی').click();
    if (pond === '۳') {
      await clock('18');
      await button('هواده روشن شد').click();
    }
  }
  await clock('32');
  await page.getByText('آخرین فرصت اصلاح').waitFor();
  const sixth = '019bdab0-0000-7000-8000-000000000016';
  let rejectedId;
  await page.route('**/api/sync/push', async route => {
    const body = route.request().postDataJSON();
    const rejected = body.ops.find(op => op.data?.pondId === sixth);
    if (!rejected || rejectedId) return route.continue();
    rejectedId = rejected.recordId;
    const accepted = body.ops.filter(op => op !== rejected);
    const response = await route.fetch({ postData: { ...body, ops: accepted } });
    const payload = await response.json();
    payload.results.push({ opId: rejected.opId, status: 'rejected', reason: 'after_submission' });
    await route.fulfill({ json: payload });
  });
  await page.getByRole('button', { name: /^ثبت دور/ }).click();
  await button('اصلاح استخر ۶').waitFor();
  assert.ok(rejectedId);
  await shot('desktop-submission-rejected');
  await button('اصلاح استخر ۶').click();
  await button('ثبت دوباره استخر ۶').click();
  await button('اصلاح استخر ۶').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => [...document.querySelectorAll('[aria-label]')].some(node =>
    node.getAttribute('aria-label')?.startsWith('استخر ۶،') && node.getAttribute('aria-label')?.endsWith('ثبت شد')));
  await button('امروز').click();
  await shot('phone-submitted-today');
}

module.exports = { captureSubmittedRound };
