// Screenshot every gallery phone in day and night: node gallery/shots.mjs [outDir]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = process.argv[2] ?? fileURLToPath(new URL('./shots/', import.meta.url));
mkdirSync(out, { recursive: true });
// local playwright if installed, otherwise the global one
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const { chromium } = pw;
const server = await createServer({ configFile: fileURLToPath(new URL('./vite.config.ts', import.meta.url)), logLevel: 'warn' });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: Number(process.env.DPR ?? 1) });
page.on('pageerror', (e) => console.error('pageerror', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.error('console', m.text()); });
const names = process.env.SCREENS?.split(',') ?? ['Today', 'Pond', 'Round', 'RoundAsk', 'SkipSheet', 'ReviewDialog'];
// one phone per page load: element shots of side-by-side RTL phones come out shifted
for (const theme of ['day', 'night']) {
  for (const name of names) {
    await page.goto(`${url}?theme=${theme}&screen=${name}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const el = await page.$('[data-shot]');
    if (!el) { console.error('missing', name); continue; }
    const id = await el.getAttribute('data-shot');
    await el.screenshot({ path: `${out}/${id}_${theme}.png` });
    console.log(`${id}_${theme}.png`);
  }
}
await browser.close();
await server.close();
