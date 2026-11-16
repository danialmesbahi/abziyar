// Check of the phone's local database on the web build, with the API mocked:
// the page is cross-origin isolated (SQLite runs on WebAssembly), the first
// sync pulls from the start, and after a reload the next pull starts from the
// saved cursor and epoch, so the local database kept its data.
//
//   EXPO_OFFLINE=1 npx expo export --platform web --output-dir dist
//   node e2e/sync.check.cjs [distDir]
//
// Uses a local playwright if installed, otherwise the global one. Exit code 1 on any failure.
const http = require('http'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
let pw;
try { pw = require('playwright'); } catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const { chromium } = pw;
const dist = path.resolve(process.argv[2] ?? path.join(__dirname, '../dist'));
const types = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  let f = path.join(dist, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html');
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cross-origin-embedder-policy': 'credentialless', 'cross-origin-opener-policy': 'same-origin' });
  fs.createReadStream(f).pipe(r);
}).listen(8098);
const fail = (m) => { console.error('FAIL', m); process.exitCode = 1; };

const farm = '019a8f6e-0000-7000-8000-0000000000f1';
const epoch = '019a8f6e-0000-7000-8000-0000000000e1';
const record = (id, seq) => ({ entity: 'feedings', seq, record: { id, farmId: farm, version: 1, seq, deletedAt: null, feedKg: 12 } });
const tokens = { accessToken: 'a', accessExpiresIn: 900, refreshToken: 'r', refreshExpiresAt: '2026-12-16T00:00:00Z' };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 } });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const pulls = [];
  await p.route('http://localhost:3000/**', async (route) => {
    const u = new URL(route.request().url());
    const json = (status, o) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(o) });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/otp/request') return json(200, { challengeId: 'c1', resendIn: 45 });
    if (u.pathname === '/auth/otp/verify' || u.pathname === '/auth/refresh') return json(200, tokens);
    if (u.pathname === '/me') return json(200, { user: { id: 'u', mobile: '09123456789', fullName: null }, farms: [{ id: farm, name: 'مزرعه نویان', role: 'farm_expert' }] });
    if (u.pathname === '/sync/pull') {
      const q = Object.fromEntries(u.searchParams);
      pulls.push(q);
      const changes = q.after === '0' ? [record('019a8f6e-0000-7000-8000-00000000000a', 1), record('019a8f6e-0000-7000-8000-00000000000b', 2)] : [];
      return json(200, { protocol: 1, epoch, epochChanged: false, changes, next: changes.at(-1)?.seq ?? Number(q.after), hasMore: false });
    }
    return json(404, { code: 'not_found' });
  });

  await p.goto('http://localhost:8098/', { waitUntil: 'networkidle' });
  if (!(await p.evaluate(() => crossOriginIsolated))) fail('page is not cross-origin isolated');
  await p.locator('input').first().fill('09123456789');
  await p.getByRole('button', { name: 'دریافت کد' }).click();
  await p.getByText('کد را وارد کنید').waitFor();
  await p.locator('input[autocomplete="one-time-code"]').focus();
  await p.keyboard.type('24680');
  await p.getByText('مزرعه نویان').waitFor({ timeout: 5000 }).catch(() => fail('home not shown'));
  await p.waitForTimeout(1500);
  if (!pulls.length) fail('no pull after sign-in');
  else if (pulls[0].after !== '0' || pulls[0].epoch !== undefined || pulls[0].farmId !== farm || pulls[0].protocol !== '1') fail('first pull: ' + JSON.stringify(pulls[0]));

  const before = pulls.length;
  await p.reload({ waitUntil: 'networkidle' });
  await p.getByText('مزرعه نویان').waitFor({ timeout: 5000 }).catch(() => fail('home not shown after reload'));
  await p.waitForTimeout(1500);
  const later = pulls.slice(before);
  if (!later.length) fail('no pull after reload');
  for (const q of later) if (q.after !== '2' || q.epoch !== epoch) fail('pull after reload did not resume from the saved cursor: ' + JSON.stringify(q));

  if (errors.length) fail('page errors: ' + errors.join(' | '));
  console.log('pulls', JSON.stringify(pulls));
  console.log(process.exitCode ? 'FAILED' : 'ok');
  await b.close(); server.close();
})();
