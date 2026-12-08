// DAN-9: the morning oxygen round from the farm expert's phone to the owner's report, run against the local
// preview (e2e/morning-preview.cjs, a fake API kept in memory). It covers what morning-round.check.cjs does not:
//   1. a reading saved while offline is still there after the browser is closed and opened again;
//   2. a round whose answer is lost and is sent again lands exactly once (same opIds, one record per pond);
//   3. a pond skipped in the round shows as missing in the owner's view of today;
//   4. a second user signing in on the same browser sees none of the first user's data.
// The sign-in code is read from morning-preview.cjs so it is not repeated here.
//
//   EXPO_PUBLIC_API_URL=/api npx expo export --platform web --output-dir <web>
//   PREVIEW_TRANSFER=1 NODE_PATH=$PWD/node_modules node apps/mobile/e2e/morning-round-acceptance.check.cjs <web> <shots> [port]
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { preview } = require('./morning-preview.cjs');
const { chromium } = require('playwright');

const farm = '019bdab0-0000-7000-8000-000000000001';
const code = /body\.code === '(\d+)'/.exec(fs.readFileSync(path.join(__dirname, 'morning-preview.cjs'), 'utf8'))[1];
const phone = (ending) => '0912000000' + ending; // ending 1: farm expert, 2: owner (see morning-preview.cjs)
const fa = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
const OXYGEN = 'اکسیژن محلول، میلی‌گرم در لیتر';
const TEMP = 'دمای آب، درجه سانتی‌گراد';

function helpers(page, out, results) {
  const btn = (name) => page.getByRole('button', { name, exact: true });
  results.page = page;
  const shot = async (name) => {
    const file = path.join(out, name + '.png');
    await page.screenshot({ path: file });
    results.shots.push(path.basename(file));
  };
  const field = (name) => page.getByRole('textbox', { name, exact: true }).first();
  return { btn, shot, field };
}

async function signIn(page, ending) {
  await page.getByLabel('شماره موبایل', { exact: true }).fill(phone(ending));
  await page.getByRole('button', { name: 'دریافت کد', exact: true }).click();
  await page.locator('input[autocomplete="one-time-code"]').fill(code);
}

async function chooseSampleFarm(page) {
  await page.getByText('انتخاب مزرعه', { exact: true }).waitFor();
  await page.getByText('مزرعه نمونه', { exact: true }).click();
}

async function signOut(page) {
  const more = page.getByRole('tab', { name: 'بیشتر' });
  if (!(await more.count())) await page.getByRole('button', { name: 'امروز', exact: true }).first().click();
  await more.click();
  await page.getByRole('button', { name: 'خروج از حساب', exact: true }).first().click();
  const dialog = page.getByRole('button', { name: /^خروج/ }).last();
  await dialog.click();
  await page.getByLabel('شماره موبایل', { exact: true }).waitFor();
}

const records = async (base) => {
  const res = await fetch(base + '/api/me/farms/' + farm + '/records');
  return (await res.json()).rows.filter((r) => r.kind === 'water_readings');
};

async function roundToOwner(base, out, results) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abziyar-dan9-'));
  const launch = () => chromium.launchPersistentContext(profile, { viewport: { width: 393, height: 852 } });
  const errors = [];
  // ---- 1. offline reading, browser closed ----
  let context = await launch();
  results.cleanup = () => context.close();
  let page = context.pages()[0] ?? (await context.newPage());
  page.setDefaultTimeout(10000);
  page.on('pageerror', (e) => errors.push(e.message));
  let h = helpers(page, out, results);
  await page.goto(base);
  await signIn(page, 1);
  await chooseSampleFarm(page);
  await h.btn('شروع').click();
  await context.setOffline(true);
  await h.field(OXYGEN).fill('5.7');
  await h.field(TEMP).fill('28.4');
  await h.btn('ذخیره و استخر بعدی').click();
  await page.getByText('استخر ۲', { exact: true }).waitFor();
  await h.shot('1-offline-saved');
  assert.equal((await records(base)).length, 0, 'nothing reaches the server while offline');
  await context.close(); // closes the whole browser, like closing the app
  // ---- reopen: the reading must come back from this browser's storage ----
  context = await launch();
  results.cleanup = () => context.close();
  page = context.pages()[0] ?? (await context.newPage());
  page.setDefaultTimeout(10000);
  page.on('pageerror', (e) => errors.push(e.message));
  h = helpers(page, out, results);
  await page.goto(base);
  await signIn(page, 1);
  await chooseSampleFarm(page);
  await h.btn('ادامه').click();
  await page.getByText('استخر ۲', { exact: true }).waitFor();
  await page.waitForTimeout(600);
  await h.shot('1-reopened-at-pond-2');
  // ---- pond 2 measured, pond 3 skipped, the rest left empty ----
  await h.field(OXYGEN).fill('6');
  await h.field(TEMP).fill('28');
  await h.btn('ذخیره و استخر بعدی').click();
  await page.getByText('استخر ۳', { exact: true }).waitFor();
  await h.btn('اندازه‌گیری نشد').click();
  await page.getByText('دلیل دیگر', { exact: true }).click();
  await page.getByLabel('یادداشت کوتاه', { exact: true }).fill('دستگاه خراب بود');
  await h.btn('ثبت دلیل').click();
  await page.getByText('استخر ۴', { exact: true }).waitFor();
  await page.getByRole('button', { name: /، انتخاب استخر$/ }).click();
  await h.btn('بازبینی و ثبت دور').click();
  await page.getByText(fa('5.7'), { exact: true }).first().waitFor();
  await page.waitForTimeout(800);
  await h.shot('1-review-after-reopen');
  results.pass.push(1);
  // ---- 2. the server stores the round but its answer is lost; the phone sends again ----
  const pushes = [];
  page.on('request', (r) => r.url().endsWith('/api/sync/push') && pushes.push(r.postDataJSON()));
  await page.route('**/api/sync/push', async (route) => {
    await route.fetch(); // reaches the server and is stored
    await route.abort('connectionreset'); // the answer never reaches the phone
  }, { times: 1 });
  await page.getByRole('button', { name: /^ثبت دور/ }).click();
  await h.btn('همین‌طور ثبت کن').click();
  await h.btn('تلاش دوباره برای ارسال').waitFor();
  const afterFirst = await records(base);
  await h.btn('تلاش دوباره برای ارسال').dblclick();
  await page.getByText(/^ثبت شد(?: \| اندازه‌گیری نشد)?$/).first().waitFor();
  await page.waitForTimeout(800);
  await h.shot('2-sent-once');
  const stored = await records(base);
  const ops = (p) => p.ops.map((o) => o.opId).sort().join(',');
  assert.ok(pushes.length >= 2, 'the round was sent at least twice: ' + pushes.length);
  assert.ok(pushes.every((p) => ops(p) === ops(pushes[0])), 'every send repeats the same opIds');
  assert.equal(afterFirst.length, 3, 'the first, unanswered send stored ponds 1, 2 and 3');
  assert.equal(stored.length, 3, 'still one record per pond after the second send');
  assert.deepEqual(stored.map((r) => r.pond).sort(), ['1', '2', '3']);
  results.notes.push('sends: ' + pushes.length + ', ops per send: ' + pushes[0].ops.length + ', records on the server: ' + stored.length);
  results.pass.push(2);
  // ---- 3. the owner sees the skipped pond and the ponds not entered ----
  await signOut(page);
  await signIn(page, 2);
  await page.getByText('حسین کریمی', { exact: false }).or(page.getByText(/استخر ۱/)).first().waitFor();
  const owner = page.getByText('اندازه‌گیری نشد', { exact: false });
  await owner.first().waitFor();
  const lines = (await page.locator('body').innerText()).split('\n').map((l) => l.trim());
  // A pond card reads «استخر n», its state, then for a pond with something today «اکسیژن صبح» and the value.
  const card = (pond) => {
    const at = lines.indexOf(pond);
    assert.ok(at >= 0, pond + ' is on the owner page');
    return lines.slice(at + 1, at + 5);
  };
  const seen = Object.fromEntries(['استخر ۱', 'استخر ۲', 'استخر ۳', 'استخر ۴', 'استخر ۵', 'استخر ۶', 'استخر ۸'].map((p) => [p, card(p).join(' / ')]));
  results.notes.push('owner today per pond: ' + JSON.stringify(seen));
  assert.match(seen['استخر ۱'], /اکسیژن صبح \/ ۵٫۷/, 'pond 1 reading reaches the owner');
  assert.match(seen['استخر ۲'], /اکسیژن صبح \/ ۶٫۰/, 'pond 2 reading reaches the owner');
  assert.match(seen['استخر ۳'], /اکسیژن صبح \/ اندازه‌گیری نشد/, 'the skipped pond 3 shows as not measured');
  for (const p of ['استخر ۴', 'استخر ۵', 'استخر ۶', 'استخر ۸']) assert.match(seen[p], /^نرسیده \//, p + ' left empty shows as not received');
  await h.shot('3-owner-today');
  await page.getByText('استخر ۳', { exact: true }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await h.shot('3-owner-pond-3-and-4');
  // Not part of the criterion: whether the owner can read the expert's reason on the pond page.
  await page.getByText('استخر ۳', { exact: true }).click();
  await page.waitForTimeout(1200);
  const reason = (await page.locator('body').innerText()).includes('دستگاه خراب بود');
  results.notes.push('skip reason «دستگاه خراب بود» on the owner pond 3 page: ' + (reason ? 'shown' : 'not shown'));
  await h.shot('3-owner-pond-3-page');
  results.pass.push(3);
  assert.deepEqual(errors, []);
  await context.close();
  fs.rmSync(profile, { recursive: true, force: true });
}

async function secondUser(base, out, results) {
  const browser = await chromium.launch();
  results.cleanup = () => browser.close();
  const context = await browser.newContext({ viewport: { width: 393, height: 852 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const h = helpers(page, out, results);
  {
    await page.goto(base);
    await signIn(page, 1);
    await chooseSampleFarm(page);
    await h.btn('شروع').click();
    await h.field(OXYGEN).fill('7.3');
    await h.field(TEMP).fill('29.6');
    await h.btn('ذخیره و استخر بعدی').click();
    await page.getByText('استخر ۲', { exact: true }).waitFor();
    await signOut(page);
    // The owner on the same browser: no expert name, phone, second farm or unsent reading.
    await signIn(page, 2);
    await page.getByText(/حسین کریمی|استخر ۱/).first().waitFor();
    await page.waitForTimeout(800);
    // Today may name the expert as the author of what the farm received (a colleague's report); that is farm data.
    // What must not carry over is the expert's own session: identity, farms, and the reading never sent.
    const today = await page.locator('body').innerText();
    for (const leak of ['مزرعه دوم', '۷٫۳', '۲۹٫۶']) assert.ok(!today.includes(leak), 'owner sees ' + leak + ' on today');
    await page.getByRole('tab', { name: 'بیشتر' }).click();
    await page.getByText('حسین کریمی', { exact: true }).first().waitFor();
    await page.waitForTimeout(400);
    const more = (await page.locator('body').innerText()).replace(/[\s\u2066-\u2069]/g, '');
    assert.ok(more.includes('۰۹۱۲۰۰۰۰۰۰۲'), 'the owner account shows the owner phone');
    for (const leak of ['علیرضایی', 'مزرعهدوم', '۰۹۱۲۰۰۰۰۰۰۱', '09120000001'])
      assert.ok(!more.includes(leak), 'owner account shows ' + leak);
    await h.shot('4-owner-after-expert');
    await signOut(page);
    // Another farm expert of the same farm (a different user id) on the same browser.
    await page.route('**/api/me', async (route) => {
      const res = await route.fetch();
      const me = await res.json();
      me.user = { ...me.user, id: '019bdab0-0000-7000-8000-000000000009', fullName: 'رضا موسوی' };
      await route.fulfill({ response: res, json: me });
    });
    await signIn(page, 1);
    await chooseSampleFarm(page);
    await h.btn('شروع').waitFor();
    assert.equal(await h.btn('ادامه').count(), 0, 'no round to continue from the first user');
    await h.btn('شروع').click();
    assert.equal(await h.field(OXYGEN).inputValue(), '', 'pond 1 is empty for the second user');
    assert.ok(!(await page.locator('body').innerText()).includes('۷٫۳'), 'second expert sees the unsent reading');
    await page.waitForTimeout(800);
    await h.shot('4-second-expert-round');
    await page.getByRole('button', { name: 'امروز', exact: true }).first().click();
    await page.getByRole('tab', { name: 'بیشتر' }).click();
    await page.getByText('رضا موسوی', { exact: true }).first().waitFor();
    assert.ok(!(await page.locator('body').innerText()).includes('علی رضایی'), 'second expert account shows the first');
    await page.waitForTimeout(400);
    await h.shot('4-second-expert-account');
    assert.deepEqual(errors, []);
    results.pass.push(4);
  }
}

async function main() {
  const [dist, out, port] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const results = { pass: [], shots: [], notes: [] };
  for (const [name, run] of [['round', roundToOwner], ['second user', secondUser]]) {
    const server = preview(dist, Number(port || 0));
    await once(server, 'listening');
    try {
      await run('http://127.0.0.1:' + server.address().port, out, results);
    } catch (error) {
      console.error(name + ' failed:', error.message);
      try {
        await results.page.screenshot({ path: path.join(out, 'failure-' + name.replace(' ', '-') + '.png') });
        console.error((await results.page.locator('body').innerText()).slice(0, 1500));
      } catch (e) { console.error('no failure capture:', e.message); }
      process.exitCode = 1;
    } finally {
      await results.cleanup?.().catch(() => {});
      server.close();
    }
  }
  delete results.page;
  delete results.cleanup;
  console.log(JSON.stringify(results, null, 2));
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
