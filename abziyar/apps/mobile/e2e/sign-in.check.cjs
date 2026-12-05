// Regression check of sign-in on the web build, day and night, with the API mocked:
// the phone field has no browser outline, the code boxes read left to right,
// a wrong code turns all five boxes red with «کد درست نیست», the right code opens «امروز».
//
//   EXPO_OFFLINE=1 npx expo export --platform web --output-dir dist
//   node e2e/sign-in.check.cjs [distDir] [screenshotDir]
//
// Uses a local playwright if installed, otherwise the global one. Exit code 1 on any failure.
const http = require('http'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
let pw;
try { pw = require('playwright'); } catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const { chromium } = pw;
const dist = path.resolve(process.argv[2] ?? path.join(__dirname, '../dist'));
const out = path.resolve(process.argv[3] ?? path.join(__dirname, 'shots'));
fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  let f = path.join(dist, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html');
  // Same headers as production: the local database (SQLite on WebAssembly) needs cross-origin isolation.
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cross-origin-embedder-policy': 'credentialless', 'cross-origin-opener-policy': 'same-origin' }); fs.createReadStream(f).pipe(r);
}).listen(8099);
const fail = (m) => { console.error('FAIL', m); process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, colorScheme: scheme, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    const errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/localhost:3000|status of 400/.test(m.text()) && errors.push(m.text()));
    await p.route(url => url.origin === 'http://localhost:3000' || url.pathname.startsWith('/api/'), async (route) => {
      const u = new URL(route.request().url()); u.pathname = u.pathname.replace(/^\/api\//, '/'); const body = route.request().postDataJSON?.() ?? {};
      const json = (status, o) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(o) });
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      if (u.pathname === '/auth/otp/request') return json(200, { challengeId: 'c1', resendIn: 45 });
      if (u.pathname === '/auth/otp/verify') return body.code === '24680' ? json(200, { accessToken: 'a', accessExpiresIn: 900, refreshToken: 'r', refreshExpiresAt: new Date(Date.now()+14*86400000).toISOString() }) : json(400, { code: 'otp_wrong' });
      if (u.pathname === '/me') return json(200, { user: { id: 'u', mobile: '09123456789', fullName: null }, farms: [{ id: '019a8f6e-0000-7000-8000-0000000000f1', name: 'مزرعه نویان', role: 'farm_expert' }] });
      if (u.pathname === '/me/farms/019a8f6e-0000-7000-8000-0000000000f1/days/2026-12-05') return json(200, { day:'2026-12-05',timeZone:'Asia/Tehran',ponds:[],inactive:[],rows:[],mortalityThreshold:null,closure:null });
      if (u.pathname.endsWith('/morning')) return json(200,{day:'2026-12-05',timeZone:'Asia/Tehran',threshold:4,ponds:[]});
      if (u.pathname === '/sync/pull') return json(200, { protocol: 1, epoch: '019a8f6e-0000-7000-8000-0000000000e1', epochChanged: false, changes: [], next: 0, hasMore: false });
      return json(404, {});
    });
    const tag = scheme === 'light' ? 'day' : 'night';
    await p.goto('http://localhost:8099/', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    if (!(await p.getByText('ورود به آبزیار').isVisible())) fail('sign-in not shown');
    const field = p.locator('input').first();
    await field.fill('09123456789');
    // the browser focus outline must stay hidden (the field draws its own ring)
    const outline = await field.evaluate((el) => getComputedStyle(el).outlineStyle);
    if (outline !== 'none') fail('browser outline on the phone field: ' + outline);
    await p.screenshot({ path: `${out}/sign-in_${tag}.png` });
    await p.getByRole('button', { name: 'دریافت کد' }).click();
    await p.getByText('کد را وارد کنید').waitFor();
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/code_${tag}.png` });
    // boxes read left to right like the SMS
    const otp = p.locator('input[autocomplete="one-time-code"]');
    await otp.focus(); await p.keyboard.type('1357');
    const order = await p.evaluate(() => { const t = [...document.querySelectorAll('div')].filter((d) => /^[۱۳۵۷]$/.test(d.textContent) && d.children.length === 0); return t.map((d) => [d.textContent, d.getBoundingClientRect().x]); });
    const xs = order.sort((a, b) => a[1] - b[1]).map((x) => x[0]).join('');
    if (xs !== '۱۳۵۷') fail('boxes not left to right: ' + xs);
    await p.keyboard.type('9');
    await p.getByText('کد درست نیست').waitFor({ timeout: 4000 }).catch(() => fail('no «کد درست نیست»'));
    const reds = await p.evaluate(() => [...document.querySelectorAll('div')].filter((d) => /0px 0px 0px 2px inset/.test(getComputedStyle(d).boxShadow) && d.getBoundingClientRect().width === 52).map((d) => getComputedStyle(d).boxShadow));
    if (reds.length !== 5 || new Set(reds).size !== 1) fail('wrong code: expected 5 red boxes, got ' + reds.length);
    await p.screenshot({ path: `${out}/code-wrong_${tag}.png` });
    await otp.focus(); await p.keyboard.type('24680');
    await p.getByText('مزرعه نویان').waitFor({ timeout: 5000 }).catch(() => fail('home not shown after the right code'));
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/home_${tag}.png` });
    if (errors.length) fail('page errors: ' + errors.join(' | '));
    console.log(tag, process.exitCode ? 'FAILED' : 'ok');
    await ctx.close();
  }
  await b.close(); server.close();
})();
