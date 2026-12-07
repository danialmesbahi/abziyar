// From the repository root: node apps/mobile/e2e/design-reference.check.cjs <web export> <report folder> [design project root]
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { once } = require('node:events');
const { chromium } = require('playwright');
const { preview } = require('./morning-preview.cjs');
const { assessBoards, comparePixels, readVisibleValues } = require('./design-parity.cjs');
const { useDesignFixtures } = require('./design-fixtures.cjs');
const { spawnSync } = require('node:child_process');
const { assessAcceptance } = require('./design-acceptance.cjs');
const { verifyAuthentication } = require('./design-auth-behavior.cjs');
const { captureRole, captureMeal } = require('./design-role-flows.cjs');

const args = process.argv.slice(2);
const scoped = args[0] === '--scoped';
if (scoped) args.shift();
const [dist, output, projectArg = path.resolve(__dirname, '../../../..')] = args;
const project = path.resolve(projectArg);
const reference = path.join(project, 'product/design/final-ui/all-flows/final-ui-all.html');
const comparisons = [
  ['ک۱-۲', 'phone-login'],
  ['ک۱-۳', 'phone-otp'],
  ['ک۱-۴', 'phone-farms'],
  ['ک۱-۸', 'desktop-otp'],
  ['پ-۱', 'phone-today'],
  ['پ-۲', 'phone-midday'],
  ['ن۱-۱', 'tablet-today'],
  ['ن۱-۲', 'tablet-entry'],
  ['ن۱-۳', 'tablet-owner-today'],
  ['ک۹-۱', 'phone-idle-pond'],
  ['پ-۷', 'desktop-today'],
  ['ک۲-۱', 'phone-entry'],
  ['ک۲-۱۱', 'phone-submitted-today'],
  ['ک۲-۱۵', 'desktop-submission-rejected'],
  ['ک۲-۵', 'phone-skip'],
  ['ک۲-۷', 'phone-ponds'],
  ['ک۲-۸', 'phone-time'],
  ['ک۲-۹', 'phone-review'],
  ['پ-۳', 'phone-pond-list'],
  ['پ-۴', 'phone-pond-detail'],
  ['پ-۵', 'phone-stock'],
  ['پ-۶', 'phone-more'],
  ['ع۱-۱', 'phone-profile'],
  ['ع۱-۴', 'desktop-owner-profile'],
  ['ع۱-۳', 'phone-logout-pending'],
  ['ک۶-۱', 'phone-daily-records'],
  ['ک۶-۲', 'phone-record-detail'],
  ['ک۶-۵', 'desktop-daily-records'],
  ['ک۴-۱', 'phone-mortality'],
  ['ک۴-۲', 'phone-exchange'],
  ['ک۴-۴', 'phone-mortality-warning'],
  ['ک۴-۵', 'desktop-mortality'],
  ['ک۵-۱', 'phone-biometry'],
  ['ک۵-۲', 'phone-biometry-result'],
  ['ک۵-۳', 'desktop-biometry'],
  ['ک۱۰-۱', 'phone-survival'],
  ['ک۱۰-۲', 'phone-survival-missing'],
  ['ک۱۰-۳', 'desktop-survival'],
  ['ک۷-۱', 'phone-day-close'],
  ['ک۷-۲', 'phone-day-closed-offline'],
  ['ک۷-۳', 'desktop-day-close'],
  ['ک۳-۱', 'phone-meal-entry'],
  ['ک۳-۲', 'phone-meal-feed'],
  ['ک۳-۳', 'phone-meal-negative'],
  ['ک۳-۴', 'phone-meal-skip'],
  ['ک۳-۵', 'phone-meal-review'],
  ['ک۳-۶', 'desktop-meal'],
  ['ب۱-۱', 'phone-storekeeper'],
  ['ب۱-۲', 'phone-receive-bags'],
  ['ب۱-۳', 'desktop-receive-bags'],
  ['ب۲-۱', 'phone-store-count'],
  ['ب۲-۲', 'desktop-store-count'],
  ['م۱-۲', 'phone-owner-empty'],
  ['م۲-۱', 'phone-owner-today'],
  ['م۲-۲', 'desktop-owner-today'],
  ['م۲-۳', 'phone-owner-night'],
  ['م۴-۱', 'desktop-owner-stock'],
  ['م۴-۲', 'phone-owner-stock'],
  ['م۳-۱', 'phone-owner-pond'],
  ['م۳-۲', 'desktop-owner-pond'],
  ['م۵-۱', 'phone-owner-staff'],
  ['م۵-۴', 'desktop-owner-staff'],
  ['م۶-۱', 'phone-owner-review'],
  ['م۶-۲', 'desktop-owner-review'],
  ['م۹-۱', 'phone-owner-alerts'],
  ['م۹-۲', 'desktop-owner-alerts'],
  ['م۱۰-۱', 'desktop-owner-farm'],
  ['م۱۰-۳', 'phone-owner-farm'],
  ['ک۲-۲', 'phone-unusual'],
  ['ک۲-۳', 'phone-invalid'],
  ['ک۲-۴', 'phone-critical'],
  ['ک۲-۶', 'phone-other-reason'],
  ['ک۲-۱۰', 'phone-partial'],
  ['ک۲-۱۲', 'phone-edit'],
  ['ک۲-۱۳', 'phone-storage'],
  ['ک۲-۱۷', 'phone-resume'],
  ['ک۲-۱۴', 'desktop-table'],
  ['ک۲-۱۶', 'desktop-critical'],
  // ن۲ boards are the same screens in night mode on another morning: the live capture is the same screen.
  ['ن۲-۱', 'phone-entry-dawn'],
  ['ن۲-۲', 'phone-owner-alert'],
  ['ن۲-۳', 'desktop-owner-morning'],
];
// Each measurement pairs the rendered board element with the same live control.
const landmarks = {
  'phone-otp': [
    ['خانهٔ کد', '.otp span', '[data-testid="otp-cell-0"]', ['width', 'height', 'borderRadius']],
  ],
  'desktop-otp': [
    ['خانهٔ کد', '.otp span', '[data-testid="otp-cell-0"]', ['width', 'height', 'borderRadius']],
  ],
  'phone-time': [['چرخ ساعت', '.wheel', '[data-testid="time-wheel"]', ['width', 'height', 'borderRadius']]],
  'phone-entry': [
    ['دکمهٔ ذخیره', '.btn.pri.lg', '[role="button"][aria-label="ذخیره و استخر بعدی"]', ['height', 'width']],
  ],
  'phone-today': [
    ['دکمهٔ شروع', '.p-card.hero .btn.pri', '[role="button"][aria-label="شروع"]', ['height', 'width']],
  ],
  'desktop-today': [
    ['دکمهٔ شروع', '.d-panel.hero .btn.pri', '[role="button"][aria-label="شروع"]', ['height']],
  ],
  'desktop-critical': [['پنجرهٔ هشدار', '.d-modal.crit', '[data-testid="critical-desktop-dialog"]', ['width']]],
};
// Only captures produced by this run count toward acceptance.
const captures = new Map();
const behavior = new Map();
const behaviorFailures = [];
const contentBounds = new Map();
function record(scheme, name, side, png, values) {
  const key = scheme + '/' + name;
  const pair = captures.get(key) ?? {};
  if (pair[side]) throw new Error('Duplicate screenshot: ' + key + '/' + side);
  pair[side] = png.toString('base64');
  pair[side + 'Values'] = values;
  captures.set(key, pair);
}
const referenceMetrics = new Map();
const measurements = [];
async function measure(page, scheme, name, design) {
  for (const [label, refSelector, liveSelector, props] of landmarks[name] ?? []) {
    const box = page.locator(design ? '#reference-device ' + refSelector : liveSelector).first();
    const result = await box.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        borderRadius: parseFloat(getComputedStyle(node).borderTopLeftRadius),
      };
    });
    const key = [scheme, name, label].join('/');
    if (design) {
      referenceMetrics.set(key, result);
      continue;
    }
    const expected = referenceMetrics.get(key);
    for (const prop of props)
      measurements.push({ scheme, name, label, prop, expected: expected[prop], actual: result[prop] });
  }
}
const escapeHtml = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
async function readCatalog(page) {
  await page.goto('file://' + reference);
  return page.locator('.flow .board').evaluateAll((boards) =>
    boards.map((b) => ({
      flow: b.closest('.flow').id.slice(2),
      id: b.querySelector('.board-head .id').textContent.trim(),
      name: b.querySelector('.board-head .name').textContent.trim(),
      notes: [...b.querySelectorAll('.notes .note')].map((note, index) => ({
        number: index + 1, title: note.querySelector('h3')?.lastChild?.textContent.trim(),
        requirement: [...note.querySelectorAll('p')].map(p => p.innerText.trim()).join(' '),
      })),
    })),
  );
}

async function referenceBoards(page, scheme, font, catalog) {
  await page.route(/^https?:/, (r) => r.abort());
  await page.goto('file://' + reference);
  await page.addStyleTag({
    content:
      '@font-face{font-family:Vazirmatn;src:url(data:font/woff2;base64,' +
      font +
      ') format("woff2");font-weight:100 900}',
  });
  await page
    .locator('[data-t="' + scheme + '"]')
    .first()
    .click();
  for (const [id, name] of comparisons) {
    const metadata = catalog.find((board) => board.id === id);
    assert.ok(metadata, 'Missing board ' + id);
    const flow = metadata.flow;
    await page.evaluate((f) => {
      location.hash = f;
    }, flow);
    const board = page.locator('#f-' + flow + ' .board').filter({
      has: page.getByText(id, { exact: true }),
    });
    const bounds = await board.locator('.dev').evaluate((node) => {
      const copy = node.cloneNode(true);
      copy.id = 'reference-device';
      copy.style.cssText =
        'position:fixed!important;top:0!important;left:0!important;z-index:999999!important;' +
        'border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;' +
        'transform:none!important;zoom:1!important;';
      const host = document.createElement('div');
      host.dir = 'rtl';
      host.dataset.theme =
        node.closest('[data-theme]')?.dataset.theme || document.documentElement.dataset.theme;
      document.body.append(host);
      host.append(copy);
      const device = copy.getBoundingClientRect();
      const bar = copy.querySelector('.p-status,.d-chrome')?.getBoundingClientRect();
      const keyboard = copy.querySelector('.p-kb')?.getBoundingClientRect();
      const top = bar?.bottom ?? device.top;
      const bottom = keyboard && keyboard.height > 0 ? Math.min(keyboard.top, device.bottom) : device.bottom;
      const width = Math.round(device.width);
      const height = Math.round(bottom - top);
      if (width <= 0 || height <= 0) throw new Error('Empty board content viewport');
      // The web viewport begins below OS/browser chrome and ends above the system keyboard.
      // Board notes are siblings of .dev; numbered annotations and leader lines can also be inside it.
      copy.querySelectorAll('.p-kb,.p-status,.hf-island,.hf-home,.hf-cam,.d-chrome,.badge,.leader')
        .forEach((element) => element.remove());
      copy.style.setProperty('width', width + 'px', 'important');
      copy.style.setProperty('height', height + 'px', 'important');
      return { width, height };
    });
    contentBounds.set(scheme + '/' + name, bounds);
    await page.evaluate(() => document.fonts.ready);
    await measure(page, scheme, name, true);
    const png = await page.locator('#reference-device').screenshot({
      path: path.join(output, scheme + '-' + name + '-design.png'),
    });
    record(scheme, name, 'reference', png, await page.locator('#reference-device').evaluate(readVisibleValues));
    await page.locator('#reference-device').evaluate((n) => n.parentElement.remove());
  }
}

async function appBoards(browser, base, scheme, wide, persona) {
  const context = await browser.newContext({
    viewport: wide ? { width: 1440, height: 860 } : { width: 393, height: 798 },
    colorScheme: scheme === 'day' ? 'light' : 'dark',
    timezoneId: 'Asia/Tehran',
  });
  try {
    const p = await context.newPage(),
      failures = [];
    p.on('pageerror', (e) => failures.push(e.message));
    const button = (name) => p.getByRole('button', { name, exact: true });
    const field = (name) => p.getByRole('textbox', { name, exact: true });
    const shot = async (name) => {
      const originalViewport = p.viewportSize();
      const bounds = contentBounds.get(scheme + '/' + name);
      if (bounds) await p.setViewportSize(bounds);
      await p.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        // Let entrance motion (Reveal, ripples, pops) settle: inline transform/opacity unchanged for 4 frames.
        const snap = () => [...document.querySelectorAll('[style]')].map((n) => n.style.transform + n.style.opacity).join('|');
        let prior = snap(), still = 0;
        const end = performance.now() + 4000;
        while (still < 4 && performance.now() < end) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const next = snap();
          still = next === prior ? still + 1 : 0;
          prior = next;
        }
      });
      if (name === 'phone-partial') {
        await p.waitForFunction(() => {
          const modal = [...document.querySelectorAll('[role="alert"]')].find((el) => el.textContent.includes('همین‌طور ثبت کن'));
          if (!modal) return false;
          for (let n = modal; n; n = n.parentElement) {
            if (Number(getComputedStyle(n).opacity) < .99) return false;
          }
          return true;
        });
      }
      const sheetAction = {
        'phone-time': 'برگشت به الان',
        'phone-skip': 'ثبت دلیل',
        'phone-ponds': 'بازبینی و ثبت دور',
      }[name];
      if (sheetAction) {
        const el = button(sheetAction);
        await el.evaluate(async (node) => {
          let prior = -1,
            stable = 0;
          const end = performance.now() + 3000;
          while (performance.now() < end) {
            await new Promise(requestAnimationFrame);
            const rect = node.getBoundingClientRect();
            stable =
              rect.top >= 0 && rect.bottom <= innerHeight && Math.abs(rect.y - prior) < 0.1
                ? stable + 1
                : 0;
            if (stable >= 4) return;
            prior = rect.y;
          }
          throw new Error('Sheet action did not settle inside the viewport');
        });
      }
      await p.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth + 1);
      await p.waitForFunction(() => !document.getAnimations().some(animation =>
        animation.playState === 'running' && animation.effect?.getComputedTiming().endTime < Infinity),
        undefined, { timeout: 5000 });
      // The compositor may keep a layer for a paint after the finite animation ends.
      await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await measure(p, scheme, name, false);
      // Expo navigation and RN Animated can still be drawing after the target exists in the DOM.
      // Compare settled frames; a running animation cannot be used as a final-state baseline.
      // Ambient decoration (the sign-in water light) loops forever by design; Reduce Motion holds it still,
      // so the comparison sees one frame. Everything else has already settled above.
      await p.emulateMedia({ reducedMotion: 'reduce' });
      let png, previous, stable = 0;
      const deadline = Date.now() + 5000;
      while (Date.now() < deadline) {
        png = await p.screenshot({ animations: 'allow', caret: 'initial' });
        stable = previous?.equals(png) ? stable + 1 : 0;
        if (stable === 2) break;
        previous = png;
        await p.waitForTimeout(80);
      }
      await p.emulateMedia({ reducedMotion: 'no-preference' });
      assert.equal(stable, 2, 'Screen did not settle: ' + name);
      await fs.writeFile(path.join(output, scheme + '-' + name + '-app.png'), png);
      // React Native Web mounts dialogs in a sibling of #root.
      record(scheme, name, 'actual', png, await p.locator('body').evaluate(readVisibleValues));
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        name + ' overflow',
      );
      if (bounds) await p.setViewportSize(originalViewport);
    };
    await useDesignFixtures(p, persona);
    await p.goto(base);
    const verify = async (id, note, check) => {
      const key = [id, note, scheme].join('/');
      try { await check(); behavior.set(key, 'passed'); }
      catch (e) {
        behavior.set(key, 'failed');
        behaviorFailures.push({ id, note, scheme, message: e.message });
      }
    };
    if (persona === 'expert-auth') {
      await verifyAuthentication(p, wide, verify);
      assert.deepEqual(failures, []);
      return;
    }
    if (persona !== 'expert') {
      await field('شماره موبایل').fill('09123456789');
      await button('دریافت کد').click();
      await field('کد تأیید').fill('24680');
      await p.getByText('مزرعه نمونه', { exact: true }).click();
      await captureRole(p, persona, wide, shot, verify);
      assert.deepEqual(failures, []);
      return;
    }
    if (wide) {
      await p.setViewportSize({ width: 1388, height: 990 });
      await button('دریافت کد').waitFor();
      assert.equal(await field('کد تأیید').count(), 0);
      assert.equal(await button('دریافت کد').isDisabled(), true);
      await shot('desktop-number');
      await field('شماره موبایل').fill('۰۹۱۲۳۴۵۶۷۸۹');
      await button('دریافت کد').click();
      await field('کد تأیید').waitFor();
      await button('شماره را عوض کنید').click();
      assert.equal(await field('کد تأیید').count(), 0);
      assert.equal(await field('شماره موبایل').evaluate((el) => document.activeElement === el), true);
      await p.setViewportSize({ width: 1440, height: 860 });
    }
    await field('شماره موبایل').fill('09123456789');
    if (!wide) {
      await shot('phone-login');
      const phone = field('شماره موبایل');
      const marker = p.locator('.abz-phone-caret-mark');
      assert.equal(await marker.isVisible(), true);
      await phone.press('Shift+ArrowLeft');
      await marker.waitFor({ state: 'hidden' });
      assert.equal(await phone.evaluate(e => e.selectionStart < e.selectionEnd), true);
      await phone.press('End');
      await marker.waitFor({ state: 'visible' });
      await phone.dispatchEvent('compositionstart');
      await marker.waitFor({ state: 'hidden' });
      await phone.dispatchEvent('compositionend');
      await marker.waitFor({ state: 'visible' });
    }
    const route = p.url();
    await button('دریافت کد').click();
    const otp = field('کد تأیید');
    await otp.fill('48');
    assert.equal(await otp.inputValue(), '48');
    if (wide) {
      assert.equal(p.url(), route, 'desktop OTP must remain on the same form');
      assert.equal(await field('شماره موبایل').isVisible(), true);
      assert.equal(await p.getByText('این مرورگر را به خاطر بسپار', { exact: true }).isVisible(), true);
    }
    const boxes = p.locator('[data-testid^="otp-cell-"]');
    assert.equal(await boxes.count(), 5);
    for (const cell of await boxes.all()) {
      const size = await cell.evaluate((el) => [el.offsetWidth, el.offsetHeight]);
      assert.deepEqual(size, [52, 62], 'OTP cell dimensions');
    }
    await shot(wide ? 'desktop-otp' : 'phone-otp');
    await otp.fill('24680');
    const farm = p.getByText('مزرعه نمونه', { exact: true });
    await farm.waitFor();
    if (!wide) await shot('phone-farms');
    await farm.click();
    await button('شروع').waitFor();
    await shot(wide ? 'desktop-today' : 'phone-today');
    if (!wide) await shot('tablet-today');
    if (wide) {
      await button('شروع').click();
      await shot('desktop-table');
      await button('امروز').click();
      await p.setViewportSize({ width: 1728, height: 962 });
      for (const label of [
        'امروز',
        'استخرها',
        'ثبت‌های امروز',
        'وضعیت ارسال',
        'تنظیم مزرعه',
        'راهنما',
        'اعلان‌ها',
      ]) {
        // The bell carries its unread count: «اعلان‌ها، ۱ خوانده‌نشده».
        const target = label === 'اعلان‌ها' ? p.getByRole('button', { name: /^اعلان‌ها/ }) : button(label);
        assert.equal(await target.isVisible(), true, label);
      }
      assert.equal(await button('انبار').isEnabled(), true);
      await button('انبار').click();
      await button('ورود خوراک').waitFor();
      await button('امروز').click();
      assert.equal(await button('خروج از حساب').count(), 0);
      await button('شروع').click();
      const temp = p.getByRole('textbox', { name: /^دمای آب/ }).nth(1);
      await temp.fill('۲۸');
      await button('امروز').click();
      await p.getByText('ادامه از استخر ۲ | پیش‌نویس دارد').waitFor();
      await p.getByText('۰ از ۷ وارد شد', { exact: true }).waitFor();
      await shot('desktop-today-draft');
      await button('ادامه').click();
      assert.equal(await temp.evaluate((el) => document.activeElement === el), true);
      assert.match(await temp.inputValue(), /۲۸|28/);
      await button('امروز').click();
      await button('ثبت‌های امروز').click();
      await button('بازبینی دور').waitFor();
      await button('حساب کاربری').click();
      await button('خروج از حساب').waitFor();
      await button('امروز').click();
      await button('ادامه').waitFor();
    } else {
      const tab = (name) => p.getByRole('tab', { name, exact: true });
      await tab('بیشتر').click();
      await shot('phone-more');
      await p.getByText('علی رضایی', { exact: true }).click();
      await p.getByText('نقش‌ها', { exact: true }).waitFor();
      await shot('phone-profile');
      await button('بیشتر').click();
      await tab('استخرها').click();
      await p.getByText('استخر ۷', { exact: true }).waitFor();
      await shot('phone-pond-list');
      await p.getByText('استخر ۷', { exact: true }).click();
      await p.getByText('این استخر دوره باز ندارد', { exact: true }).waitFor();
      await shot('phone-idle-pond');
      await button('استخرها').click();
      await p.getByText('استخر ۳', { exact: true }).click();
      await p.getByText('وضعیت دوره', { exact: true }).waitFor();
      await shot('phone-pond-detail');
      await button('استخرها').click();
      await tab('انبار').click();
      await button('ورود خوراک').waitFor();
      await p.getByText('خوراک آغازین', { exact: true }).waitFor();
      await shot('phone-stock');
      await button('ورود خوراک').click();
      await field('تعداد کیسه').fill('۸۰');
      await p.getByText(/جمع.*۲٬۰۰۰/).waitFor();
      await button('انصراف').click();
      await field('تعداد کیسه').waitFor({state:'hidden'});
      await tab('امروز').click();
      await p.getByText('اکسیژن و دمای عصر', { exact: true }).click();
      await p.getByText(/^اکسیژن و دمای عصر \|/).waitFor();
      await field('اکسیژن محلول، میلی‌گرم در لیتر').fill('5.8');
      await field('دمای آب، درجه سانتی‌گراد').fill('28');
      await button('ذخیره و استخر بعدی').click();
      await p.getByRole('button', { name: /استخر ۲،/ }).waitFor();
      await button('امروز').click();
      await button('شروع').waitFor();
      for (const width of [599, 600, 768, 839, 840]) {
        await p.setViewportSize({ width, height: 900 });
        if (width >= 840) {
          await button('امروز').waitFor();
          continue;
        }
        const row = p.getByRole('tablist');
        await row.waitFor();
        await p.waitForFunction((compact) => {
          const box=document.querySelector('[role="tablist"]')?.getBoundingClientRect();
          return box && box.width > 0 && box.height > 0 && (compact ? box.width>box.height : box.height>box.width);
        },width<600);
      }
      await p.setViewportSize({ width: 520, height: 990 });
      await button('شروع').click();
      await p.getByRole('button', { name: /، انتخاب استخر$/ }).waitFor();
      assert.equal(await field('ساعت اندازه‌گیری').count(), 0);
      await button('ساعت اندازه‌گیری').click();
      await button('برگشت به الان').waitFor();
      await button('انصراف').click();
      await button('برگشت به الان').waitFor({ state: 'hidden' });
      await p.setViewportSize({ width: 393, height: 798 });
      await field('اکسیژن محلول، میلی‌گرم در لیتر').fill('5.6');
      await shot('phone-entry');
      const oxygen = field('اکسیژن محلول، میلی‌گرم در لیتر');
      const temp = field('دمای آب، درجه سانتی‌گراد');
      const save = button('ذخیره و استخر بعدی');
      await temp.fill('28.1');
      // v19 ک۲ boards advance the farm clock pond by pond: ۶:۱۰، ۶:۱۲، ۶:۱۵، ۶:۱۸ (aerator)، ۶:۲۰، ۶:۲۴، ۶:۲۷.
      const at = (minute) => p.clock.setSystemTime(new Date('2026-10-28T06:' + minute + ':00+03:30'));
      await at('12');
      await save.click();
      await p.getByText('استخر ۲', { exact: true }).waitFor();
      // ن۲-۱: the same entry one pond on, before dawn: ۵:۵۲, pond 2 with its field focused. Typing ۵٫۱ here
      // would stamp ۵:۵۲ on pond 2 and leak into ک۲-۲/۳/۹, so the board's typed value stays a known difference.
      await p.clock.setSystemTime(new Date('2026-10-28T05:52:00+03:30'));
      await oxygen.focus();
      await p.getByText(/۵:۵۲/).first().waitFor();
      await shot('phone-entry-dawn');
      await at('12');
      await oxygen.fill('56');
      await p.getByText('اکسیژن بیشتر از ۲۰ نمی‌شود. عدد را دوباره بزنید.').waitFor();
      await shot('phone-invalid');
      await save.click();
      assert.equal(await oxygen.evaluate(el => document.activeElement === el), true);
      await oxygen.fill('9.4');
      await temp.fill('28.3');
      await button('درست است، ذخیره').waitFor();
      assert.equal(await save.isDisabled(), true);
      await p.getByText(/این عدد با دیروز .* فرق دارد/).waitFor();
      await shot('phone-unusual');
      await at('15');
      await button('درست است، ذخیره').click();
      await p.getByText('استخر ۳', { exact: true }).waitFor();
      await oxygen.fill('2.8');
      await temp.fill('28.4');
      await save.click();
      await button('هواده روشن شد').waitFor();
      await shot('phone-critical');
      await p.setViewportSize({ width: 1440, height: 860 });
      await button('هواده روشن شد').waitFor();
      await p.getByTestId('critical-desktop-dialog').waitFor();
      await shot('desktop-critical');
      await p.setViewportSize({ width: 393, height: 798 });
      await at('18');
      await button('هواده روشن شد').click();
      await p.getByText('استخر ۴', { exact: true }).waitFor();
      await at('20');
      await button('اندازه‌گیری نشد').click();
      await p.getByText('دستگاه اندازه‌گیری خراب است', { exact: true }).click();
      await shot('phone-skip');
      await p.getByText('دلیل دیگر', { exact: true }).click();
      await field('یادداشت کوتاه').fill('پمپ');
      await shot('phone-other-reason');
      await p.getByText('دلیل دیگر', { exact: true }).click();
      await p.getByText('دستگاه اندازه‌گیری خراب است', { exact: true }).click();
      await button('ثبت دلیل').click();
      await p.getByText('استخر ۵', { exact: true }).waitFor();
      await at('24');
      await button('ساعت اندازه‌گیری').click();
      await button('برگشت به الان').waitFor();
      await shot('phone-time');
      await button('انصراف').click();
      // Board ک۲-۷ lists pond 5 as «پیش‌نویس»: its oxygen is typed before the list opens.
      await oxygen.fill('5.0');
      await p.getByRole('button', { name: /، انتخاب استخر$/ }).click();
      await button('بازبینی و ثبت دور').waitFor();
      await shot('phone-ponds');
      await button('بستن').last().click();
      await shot('tablet-entry');
      await temp.fill('28.6');
      await save.click();
      await p.getByText('استخر ۶', { exact: true }).waitFor();
      await at('27');
      await oxygen.fill('5.3');
      await temp.fill('28.2');
      await p.evaluate(() => {
        const original = IDBDatabase.prototype.transaction;
        window.restoreRoundStorage = () => { IDBDatabase.prototype.transaction = original; };
        IDBDatabase.prototype.transaction = function (...args) {
          if (this.name === 'abziyar-morning' && args[1] === 'readwrite')
            throw new DOMException('Quota exhausted by fixture', 'QuotaExceededError');
          return original.apply(this, args);
        };
      });
      await save.click();
      await button('دوباره').waitFor();
      assert.equal(await oxygen.inputValue(), '۵٫۳');
      assert.equal(await temp.inputValue(), '۲۸٫۲');
      await shot('phone-storage');
      await p.evaluate(() => window.restoreRoundStorage());
      await button('دوباره').click();
      await p.getByText('استخر ۸', { exact: true }).waitFor();
      await p.getByRole('button', { name: /، انتخاب استخر$/ }).click();
      await button('بازبینی و ثبت دور').click();
      await p.getByText('آخرین فرصت اصلاح').waitFor();
      await shot('phone-review');
      await p.getByRole('button', { name: /^ثبت دور/ }).click();
      await button('همین‌طور ثبت کن').waitFor();
      await shot('phone-partial');
      await button('برگرد و وارد کن').click();
      await p.getByRole('button', { name: /، انتخاب استخر$/ }).click();
      await button('بازبینی و ثبت دور').click();
      await p.getByRole('button', { name: /^استخر ۲،/ }).click();
      await button('ذخیره و بازگشت').waitFor();
      await oxygen.fill('5.4');
      await shot('phone-edit');
      await button('انصراف').first().click();
      await button('امروز').click();
      await button('ادامه').waitFor();
      await shot('phone-resume');
    }
    if (!wide) {
      await captureMeal(p, shot);
    }
    assert.deepEqual(failures, []);
  } catch (error) {
    // A reviewer's aid: DESIGN_FAIL_SHOTS=1 keeps the screen the flow stopped on.
    if (process.env.DESIGN_FAIL_SHOTS)
      await context.pages()[0]?.screenshot({ path: path.join(output, 'fail-' + scheme + '-' + persona + '-' + (wide ? 'desktop' : 'phone') + '.png') }).catch(() => {});
    throw error;
  } finally {
    await context.close();
  }
}
async function runMotionProbe(script, args, filename) {
  const report = path.resolve(output, filename);
  await fs.rm(report, { force: true });
  const probe = spawnSync(process.execPath, [path.join(__dirname, script), ...args, '--report', report],
    { encoding: 'utf8', timeout: 180000 });
  let result;
  try { result = JSON.parse(await fs.readFile(report, 'utf8')); } catch {}
  if (probe.status === 0 && result?.version === 1 && Array.isArray(result.cases)) return result;
  return { ...result, passed: false,
    errors: [...(result?.errors ?? []), probe.error?.message || probe.stderr || 'Invalid or missing ' + filename] };
}

async function main() {
  await fs.mkdir(output, { recursive: true });
  const resultFile = path.join(output, scoped ? 'scoped-parity.json' : 'parity.json');
  await fs.writeFile(resultFile, JSON.stringify({ status: 'incomplete' }));
  const font = (
    await fs.readFile(path.join(project, 'product/design/system/project/fonts/Vazirmatn-Variable.woff2'))
  ).toString('base64');
  const browser = await chromium.launch();
  let catalog, parity;
  const runtimeFailures = [];
  try {
    const ref = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    catalog = await readCatalog(ref);
    // Narrow runs for reviewers: DESIGN_SCHEMES=day DESIGN_SIZES=phone DESIGN_PERSONAS=expert,owner
    const only = (name) => process.env[name]?.split(',').map((v) => v.trim()).filter(Boolean);
    const schemes = only('DESIGN_SCHEMES') ?? ['day', 'night'];
    const sizes = only('DESIGN_SIZES') ?? ['phone', 'desktop'];
    const personas = only('DESIGN_PERSONAS');
    for (const scheme of schemes) {
      try {
        await referenceBoards(ref, scheme, font, catalog);
      } catch (error) {
        runtimeFailures.push({ scheme, scope: 'reference', message: error.message });
      }
      for (const wide of [false, true].filter((w) => sizes.includes(w ? 'desktop' : 'phone'))) {
        for (const persona of (wide ? ['expert', 'storekeeper', 'owner', 'expert-events', 'expert-survival', 'expert-auth'] : ['expert', 'storekeeper', 'owner', 'owner-empty', 'expert-events', 'expert-queue', 'expert-survival', 'expert-survival-missing', 'expert-final', 'expert-auth']).filter((p) => !personas || personas.includes(p))) {
          const server = preview(path.resolve(dist), 0);
          await once(server, 'listening');
          try {
            await appBoards(browser, 'http://127.0.0.1:' + server.address().port, scheme, wide, persona);
          } catch (error) {
            runtimeFailures.push({ scheme, scope: persona + '-' + (wide ? 'desktop' : 'phone'), message: error.message });
          } finally {
            server.close();
          }
        }
      }
    }
    await ref.close();
    const decoder = await browser.newPage();
    const visual = await assessBoards(catalog, comparisons, captures, (pair) => decoder.evaluate(comparePixels, pair), measurements);
    let motion, components;
    if (!scoped) {
      motion = await runMotionProbe('motion.check.cjs', [path.resolve(dist)], 'motion.json');
      components = await runMotionProbe('component-motion.check.cjs', [], 'component-motion.json');
    }
    parity = assessAcceptance(visual, behavior, motion, runtimeFailures, undefined, components);
    parity.behaviorFailures = behaviorFailures;
    parity.mode = scoped ? 'scoped' : 'full';
  } finally {
    await browser.close();
  }
  const sources = new Map(comparisons.filter(([, key]) =>
    ['day', 'night'].every((scheme) => {
      const shot = captures.get(scheme + '/' + key);
      return shot?.actual && shot?.reference;
    }),
  ));
  const rel = path.relative(path.resolve(output), reference);
  const article = (b, key) =>
    '<article id="' +
    key +
    '"><h2>' +
    escapeHtml(b.id + ' · ' + b.name) +
    '</h2>' +
    ['day', 'night']
      .map(
        (theme) =>
          '<details ' +
          (theme === 'day' ? 'open' : '') +
          '><summary>' +
          (theme === 'day' ? 'روز' : 'شب') +
          '</summary><div class="pair">' +
          ['design', 'app']
            .map(
              (t) =>
                '<figure><figcaption>' +
                (t === 'design' ? 'طرح مرجع' : 'اجرای برنامه') +
                '</figcaption><a href="' +
                theme +
                '-' +
                key +
                '-' +
                t +
                '.png"><img loading="lazy" src="' +
                theme +
                '-' +
                key +
                '-' +
                t +
                '.png"></a></figure>',
            )
            .join('') +
          '</div></details>',
      )
      .join('') +
    '</article>';
  const html =
    '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تطبیق طراحی آبزیار</title><style>body{font:16px/1.8 Tahoma,sans-serif;background:#f5f7fa;color:#101827;margin:auto;max-width:1280px;padding:16px}article,aside{background:white;padding:16px;border-radius:16px;margin-block:16px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0}img{display:block;max-width:100%;max-height:660px;margin:auto}summary,a{cursor:pointer;color:#005978}h1,h2{line-height:1.5}li{margin:5px 0}figcaption{text-align:center}</style><h1>تطبیق طراحی آبزیار</h1><p>' +
    sources.size.toLocaleString('fa-IR') +
    ' قاب در دو حالت روز و شب کنار اجرای واقعی مرورگر آمده است. نوار سیستم و صفحه‌کلید گوشی از تصویر مرجع کنار گذاشته شده‌اند. تاریخ و داده‌های اجرا متعلق به مزرعه آزمایشی‌اند. وجود تصویر، تأیید تطابق کامل نیست.</p><aside><details><summary>فهرست ' +
    catalog.length.toLocaleString('fa-IR') +
    ' قاب سند</summary><ul>' +
    catalog
      .map(
        (b) =>
          '<li>' +
          escapeHtml(b.id + ' · ' + b.name) +
          ' · <a href="' +
          escapeHtml(rel) +
          '#' +
          encodeURIComponent(b.flow) +
          '">سند مسیر</a> · ' +
          (sources.has(b.id) ? '<a href="#' + sources.get(b.id) + '">مقایسه</a>' : 'مقایسه ثبت نشده') +
          '</li>',
      )
      .join('') +
    '</ul></details></aside>' +
    catalog
      .filter((b) => sources.has(b.id))
      .map((b) => article(b, sources.get(b.id)))
      .join('') +
    '</html>';
  const rows = measurements
    .map(
      (m) =>
        '<tr><td>' +
        escapeHtml(m.name + ' / ' + m.scheme) +
        '</td><td>' +
        m.label +
        '</td><td>' +
        m.prop +
        '</td><td>' +
        m.expected.toFixed(1) +
        '</td><td>' +
        m.actual.toFixed(1) +
        '</td></tr>',
    )
    .join('');
  const figures =
    '<aside id="measurements"><h2>اندازه‌گیری از طرح و اجرا</h2><table><thead><tr><th>قاب</th><th>جزء</th><th>ویژگی</th><th>طرح (px)</th><th>اجرا (px)</th></tr></thead><tbody>' +
    rows +
    '</tbody></table></aside>';
  const statusText = scoped
    ? 'دامنهٔ اجرا محدود به آزمون توسعه است.'
    : parity.status === 'passed' ? 'آزمون تطابق وب پذیرفته شد.' : 'آزمون تطابق وب مسدود است.';
  const summary =
    '<p><strong>' + statusText + '</strong> ' + parity.matched.toLocaleString('fa-IR') +
    ' از ' + parity.total.toLocaleString('fa-IR') + ' قاب در هر دو تم تطابق دارند. ' +
    parity.missing.toLocaleString('fa-IR') + ' قاب تصویر کامل ندارند. ' +
    parity.behaviorVerified.toLocaleString('fa-IR') + ' قاب تمام یادداشت‌های رفتاری را در هر دو تم گذراندند. ' +
    parity.motionVerified.toLocaleString('fa-IR') + ' قاب برای حرکت‌های مشخص خود در هر دو مرورگر و هر دو تنظیم حرکت شواهد دارند. ' +
    '<a href="' + path.basename(resultFile) + '">نتیجهٔ هر قاب</a></p>';
  await fs.writeFile(path.join(output, 'index.html'), html.replace('<aside>', summary + figures + '<aside>'));
  await fs.writeFile(path.join(output, 'geometry.json'), JSON.stringify(measurements, null, 2));
  await fs.writeFile(resultFile, JSON.stringify(parity, null, 2));
  console.log(parity.matched + '/' + parity.total + ' boards match both themes; ' + parity.missing + ' lack complete captures');
  assert.deepEqual(runtimeFailures, [], 'An interaction or reference capture failed');
  assert.deepEqual(behaviorFailures, [], 'A tested design-note requirement failed');
  assert.deepEqual(parity.geometryDifferences, [], 'Board geometry differs by more than one CSS pixel');
  if (!scoped) assert.equal(parity.status, 'passed', 'Design acceptance blocked. See ' + resultFile);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
