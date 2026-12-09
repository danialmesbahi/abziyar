const assert = require('node:assert/strict');

async function verifyAuthentication(page, wide, verify) {
  const button = name => page.getByRole('button', { name, exact: true });
  const field = name => page.getByRole('textbox', { name, exact: true });
  const phone = field('شماره موبایل'), request = button('دریافت کد'), code = field('کد تأیید');
  const requests = [];
  let mode = 'not_invited', remaining = 5;
  await page.route('**/api/auth/otp/request', async route => {
    requests.push(route.request().postDataJSON().mobile);
    if (mode === 'offline') return route.abort('internetdisconnected');
    if (mode === 'not_invited') return route.fulfill({ status: 403, json: { code: mode } });
    return route.fulfill({ json: { challengeId: 'supervision', resendIn: 60 } });
  });
  const normalize = async () => {
    for (const value of ['09123456789','۹۱۲۳۴۵۶۷۸۹','+989123456789']) {
      await phone.fill(value);
      await request.click();
      await page.getByText('این شماره به مزرعه‌ای دعوت نشده است. از صاحب مزرعه بخواهید دعوتتان کند.', { exact: true }).waitFor();
      assert.equal(requests.at(-1), '+989123456789');
    }
  };
  if (wide) await verify('ک۱-۸', 1, normalize);
  else {
    // This confirms the web telephone input; physical device keyboard appearance needs native evidence.
    assert.equal(await phone.getAttribute('autocomplete'), 'tel');
    await normalize();
    await verify('ک۱-۲', 2, async () => {
      await phone.fill('0912');
      assert.equal(await request.isDisabled(), true);
      await phone.fill('09123456789');
      const before = await phone.inputValue();
      mode = 'offline';
      await page.context().setOffline(true);
      try {
        await request.click();
        await page.getByText('برای ورود بار اول به اینترنت وصل شوید.', { exact: true }).waitFor();
        assert.equal(await phone.inputValue(), before);
      } finally { await page.context().setOffline(false); }
    });
  }
  mode = 'success';
  await phone.fill('09123456789');
  await request.click();
  await code.waitFor();
  if (!wide) {
    await verify('ک۱-۳', 2, async () => {
      assert.equal(await button('ارسال دوباره').count(), 0);
      await page.clock.fastForward(59000);
      assert.equal(await button('ارسال دوباره').count(), 0);
      await page.clock.fastForward(1000);
      await button('ارسال دوباره').click();
      await button('شماره را عوض کنید').click();
      await phone.waitFor();
      await phone.fill('09123456789');
      await request.click();
      await code.waitFor();
    });
    await verify('ک۱-۴', 1, async () => {
      let onlyOne = false;
      await page.route('**/api/me', async route => {
        const response = await route.fetch(), me = await response.json();
        me.farms[1].hasStorekeeperRole = true;
        if (onlyOne) me.farms = me.farms.slice(0, 1);
        await route.fulfill({ json: me });
      });
      await code.fill('24680');
      await page.getByText('انتخاب مزرعه', { exact: true }).waitFor();
      await page.getByRole('button').filter({ hasText: 'مزرعه نمونه' })
        .filter({ hasText: 'کارشناس مزرعه | ۸ استخر' }).waitFor();
      await page.getByRole('button').filter({ hasText: 'مزرعه دوم' })
        .filter({ hasText: 'کارشناس مزرعه، انباردار | ۴ استخر' }).waitFor();
      onlyOne = true;
      await page.reload();
      // One farm opens straight on its «امروز»: the expert's pond list.
      await page.getByRole('button', { name: /^استخر ۱ / }).waitFor();
      assert.equal(await page.getByText('انتخاب مزرعه', { exact: true }).count(), 0);
    });
  } else {
    await verify('ک۱-۸', 2, async () => {
      // Mahdi, 2026-12-09: after the code is sent the number is shown as text, no longer a field.
      assert.equal(await phone.count(), 0);
      await page.getByText(/فرستاده شد/).first().waitFor();
      await page.route('**/api/auth/otp/verify', route => {
        remaining--;
        return route.fulfill({ status: 400, json: { code: 'otp_wrong', attemptsLeft: remaining,
          ...(remaining === 0 ? { retryAfter: 600 } : {}) } });
      });
      for (let i = 0; i < 5; i++) {
        await code.fill('11111');
        const message = i === 4 ? 'بعد از ۵ کد نادرست باید ۱۰ دقیقه صبر کنید.' : 'کد درست نیست';
        await page.getByText(message, { exact: true }).waitFor();
        await page.waitForFunction(() => document.querySelector('input[autocomplete="one-time-code"]')?.value === '');
      }
      assert.equal(remaining, 0);
      await page.clock.fastForward(599000);
      assert.equal(await button('ارسال دوباره').count(), 0);
      await page.clock.fastForward(1000);
      await button('ارسال دوباره').waitFor();
    });
  }
}
module.exports = { verifyAuthentication };
