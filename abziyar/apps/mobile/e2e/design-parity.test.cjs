const assert = require('node:assert/strict');
const test = require('node:test');
const { assessBoards, comparePixels, readVisibleValues } = require('./design-parity.cjs');
const { assessAcceptance } = require('./design-acceptance.cjs');

test('exact screenshots cannot approve unexercised design notes or motion paths', () => {
  const make = () => ({ total: 1, status: 'passed', boards: [{ id: 'a', scenario: 'screen',
    notes: [{ number: 1, title: 'A complete observable requirement' }] }] });
  const behavior = new Map([['a/1/day','passed'], ['a/1/night','passed']]);
  const mapping = { screen: ['sheet'] };
  const motion = { passed: true, cases: ['chromium','webkit'].flatMap(engine =>
    ['reduce','no-preference'].map(preference => ({ id:'sheet', engine, preference, passed:true, measurement:{ duration:220 } }))) };
  const components = { ...motion, scope: 'shared-component-gallery' };
  const run = (b, m, errors = [], map = mapping, probes = components) => assessAcceptance(make(), b, m, errors, map, probes);
  assert.equal(run(behavior, motion, [], mapping, null).status, 'blocked');
  assert.equal(run(behavior, motion, [], mapping, { ...components, cases: [] }).status, 'blocked');
  assert.equal(run(behavior, motion).status, 'passed');
  assert.equal(run(new Map(), motion).status, 'blocked');
  assert.equal(run(behavior, null).status, 'blocked');
  assert.equal(run(behavior, motion, ['interaction failed']).status, 'blocked');
  assert.equal(run(behavior, motion, [], {}).motionVerified, 0);
  const incomplete = { ...motion, cases: motion.cases.slice(1) };
  assert.equal(run(behavior, incomplete).status, 'blocked');
  assert.equal(run(behavior, { ...motion, errors: ['an observation failed'] }).status, 'blocked');
  assert.equal(run(behavior, { ...motion, cases: [...motion.cases, motion.cases[0]] }).status, 'blocked');
  assert.equal(run(behavior, { ...motion, passed:false }).status, 'blocked');
});

test('coverage cannot pass on a missing theme, board, value, pixel or landmark', async () => {
  const catalog = Array.from({ length: 200 }, (_, i) => ({
    id: 'board-' + i, flow: 'flow-' + (i % 47), name: String(i),
  }));
  const cases = catalog.map(({ id }) => [id, 'live-' + id]);
  const captures = new Map();
  const pair = { reference: 'one', actual: 'one', referenceValues: ['5.6'], actualValues: ['5.6'] };
  for (const [, name] of cases)
    for (const theme of ['day', 'night']) captures.set(theme + '/' + name, pair);
  const compare = ({ reference, actual }) => ({ status: reference === actual ? 'match' : 'different-pixels' });
  const run = (metrics = []) => assessBoards(catalog, cases, captures, compare, metrics);
  assert.equal((await run()).status, 'passed');
  const first = 'night/' + cases[0][1];
  captures.delete(first);
  assert.equal((await run()).missing, 1);
  assert.equal((await run()).status, 'blocked');
  captures.set(first, { ...pair, actualValues: ['6.5'] });
  assert.equal((await run()).boards[0].themes.night.status, 'different-displayed-values');
  captures.set(first, { ...pair, actual: 'another' });
  assert.equal((await run()).matched, 199);
  captures.set(first, pair);
  assert.equal((await run([{ expected: 10, actual: 12 }])).status, 'blocked');
  await assert.rejects(assessBoards(catalog.slice(1), cases, captures, compare, []), /200 unique boards/);
  await assert.rejects(assessBoards(catalog, [...cases, cases[0]], captures, compare, []), /more than once/);
});

test('actual Chromium PNG decoding detects a single changed channel or mismatched dimensions', async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<main id="root">۲۵</main><dialog open><input value="۸۰"></dialog>' +
      '<div style="position:fixed;top:200vh">۴۲</div><div style="height:1px;overflow:hidden"><div style="margin-top:100px">۴۴</div></div>');
    assert.deepEqual(await page.locator('body').evaluate(readVisibleValues), ['25', '80']);
    await page.setContent('<div>۵٫۲</div><div id="overlay" style="position:fixed;inset:0;background:white"><span>۷۳</span></div>');
    assert.deepEqual(await page.locator('body').evaluate(readVisibleValues), ['73']);
    await page.locator('#overlay').evaluate(el => el.style.backgroundColor = 'rgba(8,10,12,.45)');
    assert.deepEqual(await page.locator('body').evaluate(readVisibleValues), ['5.2', '73']);
    const png = (shade, width) => page.evaluate(([red, w]) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgb(' + red + ',0,0)';
      ctx.fillRect(0, 0, 1, 1);
      return canvas.toDataURL().split(',')[1];
    }, [shade, width]);
    const reference = await png(10, 2);
    assert.equal((await page.evaluate(comparePixels, { reference, actual: reference })).status, 'match');
    const changed = await page.evaluate(comparePixels, { reference, actual: await png(11, 2) });
    assert.deepEqual([changed.status, changed.differingPixels, changed.totalPixels], ['different-pixels', 1, 4]);
    const resized = await page.evaluate(comparePixels, { reference, actual: await png(10, 3) });
    assert.equal(resized.status, 'different-size');
  } finally {
    await browser.close();
  }
});
