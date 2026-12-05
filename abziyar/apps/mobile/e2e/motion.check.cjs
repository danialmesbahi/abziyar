// Run against a local Expo web export built with EXPO_PUBLIC_API_URL=/api.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const { preview } = require('./morning-preview.cjs');
const { useDesignFixtures } = require('./design-fixtures.cjs');

const report = { version: 1, passed: false, cases: [], errors: [] };
const round = (value) => Math.round(value * 1000) / 1000;
const nextFrames = (page) => page.evaluate(() => new Promise((resolve) =>
  requestAnimationFrame(() => requestAnimationFrame(resolve))));

// The probe observes the rendered DOM in the same frames as the app. It does not override its clocks.
async function capture(page, kind, trigger) {
  await page.evaluate((kind) => {
    const frames = [];
    window.__azFrames = frames;
    window.__azSampling = true;
    let cachedRoute;
    const isSheet = kind === 'sheet' || kind.startsWith('sheet-selector:');
    const isRoute = kind.endsWith('route') || kind.startsWith('route-key:');
    const isDialog = kind.startsWith('dialog-selector:');
    function sample() {
      if (!window.__azSampling || window.__azFrames !== frames) return;
      const frame = { at: performance.now() };
      let node;
      if (kind === 'switch') node = document.querySelector('[role="switch"]');
      if (kind === 'press') node = document.querySelector('[aria-label="دریافت کد"]');
      if (kind.startsWith('sheet-selector:') || isDialog) node = document.querySelector(kind.slice(kind.indexOf(':')+1));
      if (kind.startsWith('route-key:')) node = document.querySelector('[data-abziyar-route="'+kind.slice(10)+'"]');
      if (kind === 'sheet') node = document.querySelector('[aria-label="برگشت به الان"]');
      if (kind === 'menu') node = document.querySelector('[data-testid="az-row-actions"]');
      if (kind === 'saved-row') node = document.querySelector('[data-testid="az-saved-row-feedback"]');
      if (kind === 'banner') {
        const heading = [...document.querySelectorAll('[dir="auto"]')].find((el) => el.textContent === 'آخرین فرصت اصلاح');
        node = heading;
        while (node && !node.style.opacity) node = node.parentElement;
      }
      if (kind === 'auth-route') node = document.querySelector('input[autocomplete="one-time-code"]')?.closest('[data-abziyar-route]');
      if (kind === 'workspace-route') node = document.querySelector('[data-abziyar-route="entry"]');
      if (node) {
        const css = getComputedStyle(node);
        if (kind === 'switch') frame.value = node.firstElementChild.getBoundingClientRect().x - node.getBoundingClientRect().x;
        else if (kind === 'press') frame.value = css.transform === 'none' ? 1 : new DOMMatrix(css.transform).a;
        else if (isSheet || isDialog) {
          frame.y = node.getBoundingClientRect().top;
          if (kind === 'sheet') {
            const input = document.querySelector('input[aria-label^="اکسیژن محلول"]');
            const box = input?.getBoundingClientRect();
            if (box) {
              const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
              frame.shielded = !!hit?.closest('[data-testid="az-modal-presentation"]');
            }
          }
          frame.opacity = 1;
          for (let el = node; el; el = el.parentElement) {
            const css = getComputedStyle(el);
            frame.opacity *= Number(css.opacity);
            if (el.style.transform.includes('translateY') && el.offsetHeight) {
              frame.slide = 1 - new DOMMatrix(css.transform).f / el.getBoundingClientRect().height;
            }
          }
        } else {
          frame.opacity = Number(css.opacity);
          if (isRoute) {
            frame.x = css.transform === 'none' ? 0 : new DOMMatrix(css.transform).e;
            const animation = node.getAnimations()[0];
            if (animation && !cachedRoute) cachedRoute = animation.effect.getTiming();
            frame.timing = cachedRoute;
          }
        }
      }
      frame.overflow = document.documentElement.scrollWidth > innerWidth + 1;
      frames.push(frame);
      requestAnimationFrame(sample);
    }
    sample();
  }, kind);
  await nextFrames(page);
  const start = await page.evaluate(() => performance.now());
  await trigger();
  await page.waitForTimeout(620);
  return page.evaluate((start) => {
    window.__azSampling = false;
    return window.__azFrames.map((frame) => ({ ...frame, at: frame.at - start }));
  }, start);
}

function movement(frames, key, start, end) {
  const visible = frames.filter((f) => typeof f[key] === 'number');
  const delta = end - start;
  const mid = visible.filter((f) => {
    const ratio = (f[key] - start) / delta;
    return ratio > 0.001 && ratio < 0.999;
  });
  const finish = visible.find((f) => f.at >= (mid.at(-1)?.at ?? 0) && Math.abs((f[key] - end) / delta) < 0.001);
  return { startValue: round(start), endValue: round(end), intermediateFrames: mid.length,
    firstIntermediateMs: mid.length ? round(mid[0].at) : null, reachedEndMs: finish ? round(finish.at) : null };
}

// Fit a measured trajectory to the guide’s cubic rather than counting IPC, network or React mounting time.
// Invert x(t) by bisection; y(t) is the expected painted progress at that fraction of elapsed time.
function bezierAt(x, curve) {
  let low = 0, high = 1;
  for (let i = 0; i < 18; i++) {
    const t = (low + high) / 2, u = 1 - t;
    if (3 * u * u * t * curve[0] + 3 * u * t * t * curve[2] + t ** 3 < x) low = t;
    else high = t;
  }
  const t = (low + high) / 2, u = 1 - t;
  return 3 * u * u * t * curve[1] + 3 * u * t * t * curve[3] + t ** 3;
}
function trajectory(frames, key, start, end, expected, exiting = false) {
  const curve = exiting ? [0.3, 0, 1, 1] : [0.2, 0, 0, 1];
  const samples = frames.filter((f) => Number.isFinite(f[key])).map((f) => ({ at:f.at, v:(f[key]-start)/(end-start) }))
    .filter((f) => f.v > 0.025 && f.v < 0.975);
  assert.ok(samples.length >= 3, 'insufficient intermediate frames for ' + key + ' curve');
  // The time fraction for each observed distance. Fit duration and start using linear regression.
  const pairs = samples.map((s) => {
    let l=0, h=1;
    for(let i=0;i<15;i++){const x=(l+h)/2; if(bezierAt(x,curve)<s.v)l=x;else h=x;}
    return {x:(l+h)/2, y:s.at};
  });
  const avgX=pairs.reduce((v,p)=>v+p.x,0)/pairs.length;
  const avgY=pairs.reduce((v,p)=>v+p.y,0)/pairs.length;
  const slope=pairs.reduce((v,p)=>v+(p.x-avgX)*(p.y-avgY),0)/pairs.reduce((v,p)=>v+(p.x-avgX)**2,0);
  const offset=avgY-slope*avgX;
  const residual=Math.sqrt(pairs.reduce((v,p)=>v+(p.y-(slope*p.x+offset))**2,0)/pairs.length);
  return {expectedMs:expected, fittedMs:round(slope), fitErrorMs:round(residual), onsetMs:round(offset), samples:pairs.length};
}
function verifyCurve(fit) {
  assert.ok(Math.abs(fit.fittedMs-fit.expectedMs)<=Math.max(13,fit.expectedMs*0.08),
    'rendered curve duration: '+JSON.stringify(fit));
  assert.ok(fit.fitErrorMs<12, 'rendered easing: '+JSON.stringify(fit));
}
function assertDuration(actual, expected, label) {
  // A frame can straddle each end. Allow up to two 60Hz paints plus 1ms scheduling jitter.
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= 35, label + ': ' + actual + ' vs ' + expected + 'ms');
}

async function run(browser, engine, base, preference) {
  const reduced = preference === 'reduce';
  const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, reducedMotion: preference });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const click = (locator) => locator.evaluate((el) => el.click());
  const record = async (id, read, verify) => {
    const result = { id, engine, preference, passed: false, measurement: {} };
    report.cases.push(result);
    result.measurement = await read();
    verify(result.measurement);
    result.passed = true;
  };
  async function route(id, trigger) {
    await record(id, async () => {
      const frames = await capture(page, id, trigger);
      const visible = frames.filter((f) => 'opacity' in f);
      const timing = visible.find((f) => f.timing)?.timing;
      return { ...movement(visible, 'opacity', 0, 1), fit:trajectory(visible,'opacity',0,1,reduced?220:340), configuredMs: timing?.duration, easing: timing?.easing,
        horizontalPx: round(Math.max(0, ...visible.map((f) => Math.abs(f.x)))),
        overflow: frames.some((f) => f.overflow) };
    }, (m) => {
      assert.equal(m.configuredMs, reduced ? 220 : 340);
      verifyCurve(m.fit);
      assert.equal(m.easing.replaceAll(' ', ''), 'cubic-bezier(0.2,0,0,1)');
      assert.ok(m.intermediateFrames >= 3);
      assert.ok(reduced ? m.horizontalPx === 0 : m.horizontalPx > 4);
      assert.equal(m.overflow, false);
    });
  }
  try {
    await page.goto(base);
    const sw = page.getByRole('switch');
    await sw.waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await record('switch', async () => {
      const frames = await capture(page, 'switch', () => click(sw));
      const from=frames[0].value, to=frames.at(-1).value;
      return {...movement(frames, 'value', from, to), fit:reduced?null:trajectory(frames,'value',from,to,120)};
    }, (m) => {
      assert.equal(Math.abs(m.startValue - m.endValue), 20);
      if (reduced) assert.equal(m.intermediateFrames, 0);
      else { assert.ok(m.intermediateFrames >= 2); verifyCurve(m.fit); }
    });
    await page.getByLabel('شماره موبایل', { exact: true }).fill('09120000001');
    const request = btn('دریافت کد');
    const rect = await request.boundingBox();
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await record('press', async () => {
      const frames = await capture(page, 'press', () => page.mouse.down());
      return { ...movement(frames, 'value', 1, 0.97), minScale: Math.min(...frames.map((f) => f.value)), fit:reduced?null:trajectory(frames,'value',1,0.97,120) };
    }, (m) => {
      if (reduced) { assert.equal(m.minScale, 1); assert.equal(m.intermediateFrames, 0); }
      else { assert.ok(m.intermediateFrames >= 2); assert.ok(Math.abs(m.minScale - 0.97) < 0.001); verifyCurve(m.fit); }
    });
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await page.setViewportSize({ width: 393, height: 798 });
    await route('auth-route', () => click(btn('دریافت کد')));
    await page.locator('input[autocomplete="one-time-code"]').fill('24680');
    await page.getByText('مزرعه نمونه', { exact: true }).click();
    await btn('شروع').waitFor();
    await page.waitForTimeout(400);
    await route('workspace-route', () => click(btn('شروع')));
    await page.setViewportSize({ width: 1440, height: 860 });
    const menu = page.getByRole('button', { name: /^بیشتر، استخر/ }).first();
    for (const direction of ['open', 'close']) {
      const open = direction === 'open';
      await record('menu-' + direction, async () => {
        const frames = await capture(page, 'menu', () => click(menu));
        const samples = frames.filter((f) => typeof f.opacity === 'number');
        assert.ok(samples.length > 2);
        const fit=trajectory(samples,'opacity',open?0:1,open?1:0,220,!open);
        if (open) return {...movement(samples, 'opacity', 0, 1), fit};
        const gone = frames.find((f) => f.at > samples.at(-1).at);
        return { ...movement(samples, 'opacity', 1, 0), fit, unmountedMs: gone?.at };
      }, (m) => {
        assert.ok(m.intermediateFrames >= 2);
        verifyCurve(m.fit);
        if (!open) assertDuration(m.unmountedMs-m.fit.onsetMs,220,'row menu removal');
      });
    }
    const oxygen = page.getByRole('textbox', { name: /^اکسیژن محلول/ }).first();
    const temperature = page.getByRole('textbox', { name: /^دمای آب/ }).first();
    await oxygen.fill('5.6');
    await temperature.fill('28.1');
    await record('row-saved', async () => {
      const frames = await capture(page, 'saved-row', () => temperature.press('Enter'));
      const start = frames.findIndex((f) => f.opacity > 0.5);
      assert.ok(start >= 0, 'saved row must give local acknowledgement');
      return {...movement(frames.slice(start), 'opacity', 1, 0), fit:trajectory(frames.slice(start),'opacity',1,0,220,true)};
    }, (m) => {
      assert.ok(m.intermediateFrames >= 2);
      verifyCurve(m.fit);
    });
    await page.setViewportSize({ width: 393, height: 798 });
    for (const direction of ['open', 'close']) {
      const open = direction === 'open';
      await record('sheet-' + direction, async () => {
        const frames = await capture(page, 'sheet', () => click(btn(open ? 'ساعت اندازه‌گیری' : 'انصراف')));
        const samples = frames.filter((f) => 'y' in f);
        assert.ok(samples.length > 2, 'sheet geometry must be observable');
        const distance = Math.max(...samples.map((f) => f.y)) - Math.min(...samples.map((f) => f.y));
        const gone = frames.find((f) => f.at > samples.at(-1).at && !('y' in f));
        return { movementPx: round(distance), fit:trajectory(samples,reduced?'opacity':'slide',open?0:1,open?1:0,reduced?220:340,!open), fadeFrames: samples.filter((f) => f.opacity > 0.01 && f.opacity < 0.99).length,
          lastVisibleMs: round(samples.at(-1).at), goneMs: gone ? round(gone.at) : null,
          shieldedFrames:samples.filter(f=>f.shielded).length, exposedFrames:samples.filter(f=>f.shielded===false).length,
          overflow: frames.some((f) => f.overflow) };
      }, (m) => {
        assert.equal(m.overflow, false);
        assert.ok(reduced ? m.movementPx < 2 && m.fadeFrames >= 2 : m.movementPx > 100);
        verifyCurve(m.fit);
        if (!open) {
          assertDuration((m.lastVisibleMs+m.goneMs)/2-m.fit.onsetMs, reduced ? 220 : 340, 'sheet exit');
          assert.ok(m.shieldedFrames>0);
          assert.equal(m.exposedFrames,0,'background must not receive pointers while the closing portal traps focus');
        }
      });
    }
    await page.getByTestId('az-modal-presentation').waitFor({state:'hidden'});
    const nextInput=page.getByRole('textbox',{name:/اکسیژن محلول/}).first();
    await nextInput.click();
    await nextInput.press('5');
    assert.match(await nextInput.inputValue(), /۵|5/, 'first physical key after sheet exit must be retained');
    await nextInput.fill('');
    await page.emulateMedia({reducedMotion: reduced ? 'no-preference' : 'reduce'});
    await nextFrames(page);
    await record('live-preference', async () => {
      const frames = await capture(page, 'sheet', () => click(btn('ساعت اندازه‌گیری')));
      const ys = frames.filter((f) => typeof f.y === 'number').map((f) => f.y);
      return { changedTo: reduced ? 'no-preference' : 'reduce', movementPx: round(Math.max(...ys) - Math.min(...ys)),
        fadeFrames: frames.filter((f) => f.opacity > 0.01 && f.opacity < 0.99).length };
    }, (m) => assert.ok(reduced ? m.movementPx > 100 : m.movementPx < 2 && m.fadeFrames >= 2));
    await btn('انصراف').click();
    await btn('انصراف').waitFor({state:'hidden'});
    await page.emulateMedia({reducedMotion:preference});
    await nextFrames(page);
    await page.getByRole('button', { name: /انتخاب استخر/ }).first().click();
    await record('review-banner', async () => {
      const frames = await capture(page, 'banner', () => click(btn('بازبینی و ثبت دور')));
      return {...movement(frames,'opacity',0,1),fit:trajectory(frames,'opacity',0,1,220)};
    }, (m) => { assert.ok(m.intermediateFrames >= 2); verifyCurve(m.fit); });
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function additionalFlows(browser, engine, base, preference) {
  const reduced = preference === 'reduce';
  for (const persona of ['expert','expert-events','expert-survival']) {
    const page = await browser.newPage({ viewport:{width:393,height:798}, reducedMotion:preference });
    page.setDefaultTimeout(7000);
    const button=(name)=>page.getByRole('button',{name,exact:true});
    const text=(name)=>page.getByText(name,{exact:true});
    const click=(node)=>node.evaluate((el)=>el.click());
    async function opening(id, kind, action) {
      const result={id, engine, preference, passed:false, measurement:{}};
      report.cases.push(result);
      const frames=await capture(page,kind,()=>click(action));
      const route=kind.startsWith('route-key:');
      const dialog=kind.startsWith('dialog-selector:');
      const key=(reduced || route || dialog) ? 'opacity' : 'slide';
      const duration=(reduced || dialog)?220:340;
      const visible=frames.filter(f=>typeof f[key]==='number');
      result.measurement={renderedFrames:visible.length,
        min:visible.length?Math.min(...visible.map(f=>f[key])):null,
        max:visible.length?Math.max(...visible.map(f=>f[key])):null};
      const fit=trajectory(frames,key,0,1,duration);
      result.measurement={fit,overflow:frames.some(f=>f.overflow)};
      verifyCurve(fit);
      assert.equal(result.measurement.overflow,false);
      if(route){
        const timed=frames.find(f=>f.timing)?.timing;
        assert.equal(timed?.duration,duration);
        assert.equal(timed.easing.replaceAll(' ',''),'cubic-bezier(0.2,0,0,1)');
        result.measurement.configuredMs=timed.duration;
      }
      if(reduced && !dialog) {
        const offsets=frames.filter(f=>Number.isFinite(route?f.x:f.y)).map(f=>route?f.x:f.y);
        assert.ok(offsets.length>2);
        result.measurement.translationPx=round(Math.max(...offsets)-Math.min(...offsets));
        assert.ok(result.measurement.translationPx<2);
      }
      result.passed=true;
    }
    try {
      await useDesignFixtures(page,persona,{realAnimationClock:true});
      await page.goto(base);
      await page.getByLabel('شماره موبایل',{exact:true}).fill('09123456789');
      await button('دریافت کد').click();
      await page.getByLabel('کد تأیید',{exact:true}).fill('24680');
      await text('مزرعه نمونه').click();
      if(persona==='expert'){
        await text('وعده ۲').waitFor();
        await opening('meal-entry','route-key:meal-2',text('وعده ۲'));
        const feed=page.getByRole('button',{name:/^خوراک /}).first();
        await opening('meal-feed-sheet','sheet-selector:[role="radio"]',feed);
      }else{
        await page.getByRole('tab',{name:'استخرها',exact:true}).click();
        await text('استخر ۳').click();
        if(persona==='expert-events'){
          const onset=(name)=>'sheet-selector:input[aria-label^="'+name+'"]';
          await opening('mortality-sheet',onset('تعداد میگوی مرده'),text('تلفات').last());
          await page.getByRole('textbox',{name:/تعداد میگوی مرده/}).fill('50');
          await opening('mortality-confirm','dialog-selector:[data-testid="az-modal-presentation"] [role="alert"]',button('ثبت ۵۰ تلفات'));
          await button('اصلاح عدد').click();
          await button('انصراف').click();
          await page.getByTestId('az-modal-presentation').waitFor({state:'hidden'});
          await opening('exchange-sheet',onset('مقدار تعویض'),text('تعویض آب'));
          await button('انصراف').click();
          await page.getByTestId('az-modal-presentation').waitFor({state:'hidden'});
          await opening('biometry-page','route-key:biometry',button('زیست‌سنجی'));
        }else{
          await opening('survival-page','route-key:pond-survival',button('ثبت برآورد بازماندگی').or(button('بازماندگی')));
        }
      }
    }catch(error){report.errors.push({engine,preference,persona,message:error.message});}
    finally{await page.close();}
  }
}

async function main() {
  const [dist, flag, output] = process.argv.slice(2);
  if (!dist || flag && (flag !== '--report' || !output)) throw new Error('Usage: motion.check.cjs DIST [--report FILE]');
  const server = preview(dist, 0);
  await once(server, 'listening');
  try {
    for (const type of [chromium, webkit]) {
      const browser = await type.launch();
      try {
        for (const preference of ['no-preference', 'reduce']) {
          try { await run(browser, type.name(), 'http://127.0.0.1:' + server.address().port, preference); }
          catch (e) { report.errors.push({ engine: type.name(), preference, message: e.message }); }
          await additionalFlows(browser, type.name(), 'http://127.0.0.1:' + server.address().port, preference);
        }
      } finally { await browser.close(); }
    }
    report.passed = !report.errors.length && report.cases.length === 72 && report.cases.every((c) => c.passed);
  } finally {
    server.close();
    if (output) {
      await fs.mkdir(path.dirname(output), { recursive: true });
      await fs.writeFile(output, JSON.stringify(report, null, 2) + '\n');
    }
  }
  if (!report.passed) throw new Error(JSON.stringify(report.errors));
  console.log('Motion checks passed (' + report.cases.length + ' measured cases).');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
