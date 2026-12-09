const assert = require('node:assert/strict');

// Submit through the production form. Six application receipts succeed while one pond
// is rejected by the test server, then a new request repairs that real record.
async function captureSubmittedRound(page, shot) {
  const button = name => page.getByRole('button', { name, exact: true });
  const oxygen = page.getByRole('textbox', { name: 'اکسیژن آب، میلی‌گرم در لیتر', exact: true });
  const temp = page.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد', exact: true });
  const clock = minute => page.clock.setSystemTime(new Date('2026-10-28T06:' + minute + ':00+03:30'));
  // Per-pond page (Mahdi approved it on 2026-12-09): each pond row opens its own form, «ثبت استخر N» sends that pond
  // alone after «بله، ثبت شود». The test server rejects pond 6 once; the pond is then sent again from its own page.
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
  const send = async pond => {
    if (pond) await button('ثبت استخر ' + pond).click();
    const yes = button('بله، ثبت شود');
    if (await yes.isVisible().catch(() => false) || await yes.waitFor({ timeout: 1500 }).then(() => true, () => false)) await yes.click();
  };
  for (const [pond, minute, value] of [
    ['۱','10','5.6'], ['۲','12','5.4'], ['۳','15','2.8'], ['۴','20',null],
    ['۵','24','5.0'], ['۶','27','5.3'], ['۸','30','5.7'],
  ]) {
    await page.getByRole('button', { name: new RegExp('^استخر ' + pond + '[^0-9۰-۹]') }).first().click();
    await oxygen.waitFor();
    await clock(minute);
    if (value === null) {
      await page.getByRole('button', { name: /^اندازه‌گیری نشد/ }).click();
      await page.getByText('دستگاه اندازه‌گیری خراب است', { exact: true }).click();
      await page.waitForFunction(() => document.querySelector('[aria-label="ثبت دلیل"]')?.getAttribute('aria-disabled') !== 'true');
      // «ثبت دلیل» asks «مطمئنید؟» for the pond straight away.
      await button('ثبت دلیل').click();
      await send(null);
    } else {
      await oxygen.fill(value);
      await temp.fill(pond === '۳' ? '28.4' : '28.1');
      await send(pond);
    }
    if (pond === '۳') {
      await clock('18');
      await button('هواده روشن شد').click();
    }
    await page.getByRole('button', { name: /^استخر ۱[^0-9۰-۹]/ }).first().waitFor();
  }
  await clock('32');
  // The rejected pond goes back to «ثبت نشده» with the farm-wide «۱ ثبت نیاز به اصلاح دارد» banner over the list.
  await page.getByText('۱ ثبت نیاز به اصلاح دارد', { exact: true }).waitFor();
  assert.ok(rejectedId);
  await shot('desktop-submission-rejected');
  await page.getByRole('button', { name: /^استخر ۶[^0-9۰-۹]/ }).first().click();
  await send('۶');
  await page.getByText('۱ ثبت نیاز به اصلاح دارد', { exact: true }).waitFor({ state: 'hidden' });
  await page.waitForFunction(() => [...document.querySelectorAll('[role="button"]')].some(node =>
    /^استخر ۶[^0-9۰-۹]/.test(node.textContent ?? '') && /ثبت شد/.test(node.textContent ?? '')));
  // Each send returns to «امروز» by itself.
  await shot('phone-submitted-today');
}

module.exports = { captureSubmittedRound };
