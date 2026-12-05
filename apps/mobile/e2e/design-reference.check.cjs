// From the repository root: node apps/mobile/e2e/design-reference.check.cjs <web export> <report folder> [design project root]
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { once } = require('node:events');
const { chromium } = require('playwright');
const { preview } = require('./morning-preview.cjs');

const [dist, output, project = path.resolve(__dirname, '../../../..')] = process.argv.slice(2);
const reference = path.join(project, 'product/design/final-ui/all-flows/final-ui-all.html');
const comparisons = [
  ['k1', 2, 'phone-login'],
  ['k1', 3, 'phone-otp'],
  ['k1', 4, 'phone-farms'],
  ['k1', 8, 'desktop-otp'],
  ['base', 1, 'phone-today'],
  ['base', 7, 'desktop-today'],
  ['k2', 1, 'phone-entry'],
  ['k2', 5, 'phone-skip'],
  ['k2', 7, 'phone-ponds'],
  ['k2', 8, 'phone-time'],
  ['k2', 9, 'phone-review'],
  ['base', 3, 'phone-pond-list'],
  ['base', 6, 'phone-more'],
  ['k2', 2, 'phone-unusual'],
  ['k2', 3, 'phone-invalid'],
  ['k2', 4, 'phone-critical'],
  ['k2', 6, 'phone-other-reason'],
  ['k2', 10, 'phone-partial'],
  ['k2', 12, 'phone-edit'],
  ['k2', 14, 'phone-resume'],
  ['k2', 15, 'desktop-table'],
  ['k2', 17, 'desktop-critical'],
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
async function referenceBoards(page, scheme, font) {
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
  const catalog = await page.locator('.flow .board').evaluateAll((boards) =>
    boards.map((b) => ({
      flow: b.closest('.flow').id.slice(2),
      id: b.querySelector('.board-head .id').textContent.trim(),
      name: b.querySelector('.board-head .name').textContent.trim(),
    })),
  );
  for (const [flow, index, name] of comparisons) {
    const wide = name.startsWith('desktop');
    const width = wide ? 1440 : 393,
      height = wide ? 860 : 798;
    await page.evaluate((f) => {
      location.hash = f;
    }, flow);
    const board = page.locator('#f-' + flow + ' .board').nth(index - 1);
    await board.locator('.dev').evaluate(
      (node, { width, height }) => {
        const copy = node.cloneNode(true);
        copy.id = 'reference-device';
        copy.style.cssText =
          'position:fixed!important;top:0!important;left:0!important;z-index:999999!important;border:none!important;border-radius:0!important;transform:none!important;zoom:1!important;width:' +
          width +
          'px!important;height:' +
          height +
          'px!important';
        // Desktop browsers supply their own chrome and do not draw an iOS software keyboard.
        copy
          .querySelectorAll('.p-kb,.p-status,.hf-island,.hf-home,.d-chrome,.badge,.leader')
          .forEach((x) => x.remove());
        const host = document.createElement('div');
        host.dir = 'rtl';
        host.dataset.theme =
          node.closest('[data-theme]')?.dataset.theme || document.documentElement.dataset.theme;
        document.body.append(host);
        host.append(copy);
      },
      { width, height },
    );
    await page.evaluate(() => document.fonts.ready);
    await measure(page, scheme, name, true);
    await page
      .locator('#reference-device')
      .screenshot({ path: path.join(output, scheme + '-' + name + '-design.png') });
    await page.locator('#reference-device').evaluate((n) => n.parentElement.remove());
  }
  return catalog;
}

async function appBoards(browser, base, scheme, wide) {
  const context = await browser.newContext({
    viewport: wide ? { width: 1440, height: 860 } : { width: 393, height: 798 },
    colorScheme: scheme === 'day' ? 'light' : 'dark',
  });
  try {
    const p = await context.newPage(),
      failures = [];
    p.on('pageerror', (e) => failures.push(e.message));
    const button = (name) => p.getByRole('button', { name, exact: true });
    const field = (name) => p.getByRole('textbox', { name, exact: true });
    const shot = async (name) => {
      await p.evaluate(() => document.fonts.ready);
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
      await measure(p, scheme, name, false);
      await p.screenshot({
        path: path.join(output, scheme + '-' + name + '-app.png'),
        animations: 'disabled',
      });
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        name + ' overflow',
      );
    };
    await p.goto(base);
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
    if (!wide) await shot('phone-login');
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
        assert.equal(await button(label).isVisible(), true, label);
      }
      assert.equal(await button('انبار').isDisabled(), true);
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
      await tab('استخرها').click();
      await shot('phone-pond-list');
      await tab('امروز').click();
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
      await oxygen.fill('24');
      await shot('phone-invalid');
      await oxygen.fill('9.4');
      await temp.fill('28.1');
      await save.click();
      await button('درست است').waitFor();
      await shot('phone-unusual');
      await button('درست است').click();
      await p.getByText('استخر ۲', { exact: true }).waitFor();
      await oxygen.fill('2.8');
      await temp.fill('28');
      await save.click();
      await button('هواده روشن شد').waitFor();
      await shot('phone-critical');
      await p.setViewportSize({ width: 1440, height: 860 });
      await button('هواده روشن شد').waitFor();
      await p.getByTestId('critical-desktop-dialog').waitFor();
      await shot('desktop-critical');
      await p.setViewportSize({ width: 393, height: 798 });
      await button('هواده روشن شد').click();
      await p.getByText('استخر ۳', { exact: true }).waitFor();
      await button('اندازه‌گیری نشد').click();
      await p.getByText('چرا اندازه‌گیری نشد؟', { exact: true }).waitFor();
      await shot('phone-skip');
      await p.getByText('دلیل دیگر', { exact: true }).click();
      await field('یادداشت کوتاه').fill('پمپ');
      await shot('phone-other-reason');
      await button('انصراف').click();
      await button('ساعت اندازه‌گیری').click();
      await button('برگشت به الان').waitFor();
      await shot('phone-time');
      await button('انصراف').click();
      await p.getByRole('button', { name: /، انتخاب استخر$/ }).click();
      await button('بازبینی و ثبت دور').waitFor();
      await shot('phone-ponds');
      await button('بازبینی و ثبت دور').click();
      await p.getByText('آخرین فرصت اصلاح').waitFor();
      await shot('phone-review');
      await p.getByRole('button', { name: /^ثبت دور/ }).click();
      await button('همین‌طور ثبت کن').waitFor();
      await shot('phone-partial');
      await button('برگرد و وارد کن').click();
      await p.getByRole('button', { name: /، انتخاب استخر$/ }).click();
      await button('بازبینی و ثبت دور').click();
      await p.getByRole('button', { name: /^استخر ۱،/ }).click();
      await button('ذخیره و بازگشت').waitFor();
      await shot('phone-edit');
      await button('انصراف').first().click();
      await button('امروز').click();
      await button('ادامه').waitFor();
      await shot('phone-resume');
    }
    assert.deepEqual(failures, []);
  } finally {
    await context.close();
  }
}
async function main() {
  await fs.mkdir(output, { recursive: true });
  const font = (
    await fs.readFile(path.join(project, 'product/design/system/project/fonts/Vazirmatn-Variable.woff2'))
  ).toString('base64');
  const server = preview(path.resolve(dist), 0);
  await once(server, 'listening');
  const browser = await chromium.launch();
  let catalog;
  try {
    for (const scheme of ['day', 'night']) {
      const ref = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      catalog = await referenceBoards(ref, scheme, font);
      await ref.close();
      for (const wide of [false, true])
        await appBoards(browser, 'http://127.0.0.1:' + server.address().port, scheme, wide);
    }
  } finally {
    await browser.close();
    server.close();
  }
  const sources = new Map(
    comparisons.map(([flow, i, key]) => [catalog.filter((b) => b.flow === flow)[i - 1].id, key]),
  );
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
    comparisons.length.toLocaleString('fa-IR') +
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
  await fs.writeFile(path.join(output, 'index.html'), html.replace('<aside>', figures + '<aside>'));
  await fs.writeFile(path.join(output, 'geometry.json'), JSON.stringify(measurements, null, 2));
  const differences = measurements.filter((m) => Math.abs(m.actual - m.expected) > 1);
  assert.deepEqual(differences, [], 'Board geometry differs by more than one CSS pixel');
  console.log(catalog.length + ' reference boards; ' + comparisons.length + ' screen pairs per theme');
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
