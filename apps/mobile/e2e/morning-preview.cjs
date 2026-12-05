// Local web preview with two sample farms. Export with EXPO_PUBLIC_API_URL=/api.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const farm = '019bdab0-0000-7000-8000-000000000001';
const second = '019bdab0-0000-7000-8000-000000000002';
const user = '019bdab0-0000-7000-8000-000000000003';
const receipts = new Map();
const ids = (n) => '019bdab0-0000-7000-8000-' + String(n).padStart(12, '0');
const json = (res, status, value) => {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(value));
};
async function fixture(req, res, url) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  const tokens = {
    accessToken: 'preview-access',
    refreshToken: 'preview-refresh',
    accessExpiresIn: 900,
    refreshExpiresAt: new Date(Date.now() + 86400000).toISOString(),
  };
  const dayAt = (ms) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tehran' }).format(ms);
  if (url === '/auth/otp/request') return json(res, 200, { challengeId: 'preview', resendIn: 45 });
  if (url === '/auth/otp/verify')
    return body.code === '24680' ? json(res, 200, tokens) : json(res, 400, { code: 'invalid_code' });
  if (url === '/auth/refresh') return json(res, 200, tokens);
  if (url === '/auth/logout') return json(res, 200, {});
  if (url === '/me')
    return json(res, 200, {
      user: { id: user, mobile: '+989120000001', fullName: 'علی رضایی' },
      farms: [
        { id: farm, name: 'مزرعه نمونه', pondCount: 8, role: 'farm_expert' },
        { id: second, name: 'مزرعه دوم', pondCount: 4, role: 'farm_expert' },
      ],
    });
  if (url.startsWith('/me/farms/')) {
    const sample = url === '/me/farms/' + farm + '/morning';
    return json(res, 200, {
      day: dayAt(Date.now()),
      timeZone: 'Asia/Tehran',
      threshold: 4,
      schedule: sample
        ? [
            { title: 'اکسیژن و دمای صبح', time: '06:00' },
            { title: 'وعده ۱', time: '07:00' },
            { title: 'وعده ۲', time: '11:00' },
            { title: 'وعده ۳', time: '15:00' },
            { title: 'اکسیژن و دمای عصر', time: '17:00' },
            { title: 'وعده ۴', time: '19:00' },
            { title: 'تلفات و تعویض آب' },
          ]
        : [],
      ponds: (sample ? [1, 2, 3, 4, 5, 6, 8] : []).map((n) => ({
        id: ids(10 + n),
        cycleId: ids(20 + n),
        label: String(n),
        previous: { day: dayAt(Date.now() - 86400000), oxygen: 5.2, temp: 28.1 },
      })),
    });
  }
  if (url === '/sync/pull')
    return json(res, 200, {
      protocol: 1,
      epoch: ids(40),
      epochChanged: false,
      changes: [],
      next: 0,
      hasMore: false,
    });
  if (url === '/sync/push') {
    const results = body.ops.map((op) => {
      if (receipts.has(op.opId)) return { ...receipts.get(op.opId), repeated: true };
      const value = { opId: op.opId, status: 'applied', seq: receipts.size + 1, version: 1 };
      receipts.set(op.opId, value);
      return value;
    });
    return json(res, 200, { protocol: 1, epoch: ids(40), results });
  }
  return json(res, 404, {});
}
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.wasm': 'application/wasm',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};
function preview(dist, port) {
  const root = path.resolve(dist);
  if (!fs.existsSync(path.join(root, 'index.html')))
    throw new Error('Export the Expo web build before starting the preview');
  const server = http.createServer(async (req, res) => {
    try {
      if (!['localhost', '127.0.0.1'].includes((req.headers.host || '').split(':')[0])) {
        res.writeHead(403);
        res.end();
        return;
      }
      const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (name.startsWith('/api/')) {
        await fixture(req, res, name.slice(4));
        return;
      }
      let file = path.resolve(root, '.' + name);
      if (file !== root && !file.startsWith(root + path.sep)) {
        res.writeHead(404);
        res.end();
        return;
      }
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) file = path.join(root, 'index.html');
      res.writeHead(200, {
        'content-type': mime[path.extname(file)] || 'application/octet-stream',
        'cross-origin-opener-policy': 'same-origin',
        'cross-origin-embedder-policy': 'credentialless',
        'cache-control': 'no-store',
      });
      fs.createReadStream(file).pipe(res);
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    }
  });
  return server.listen(port, '127.0.0.1');
}
module.exports = { preview };
if (require.main === module) {
  const server = preview(process.argv[2] || 'dist', Number(process.argv[3] || 8475));
  server.on('listening', () =>
    console.log('Local sample farm at http://127.0.0.1:' + server.address().port),
  );
}
