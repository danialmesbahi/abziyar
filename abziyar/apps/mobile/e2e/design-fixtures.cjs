// Numeric samples in v19, not operating limits for real farms.
const day = '2026-10-28';
const at = (time) => day + 'T' + time + ':00+03:30';
const daysBefore = (count) => new Date(Date.parse(day) - count * 86_400_000).toISOString().slice(0, 10);

async function useDesignFixtures(page, persona = 'expert', { realAnimationClock = false } = {}) {
  const owner = persona.startsWith('owner');
  const fixtureDay = persona === 'expert-survival-missing' ? '2026-11-09' : day;
  const hour = owner ? '08:10' : persona === 'storekeeper' ? '10:45' : '06:10';
  const origin = new Date(fixtureDay + 'T' + hour + ':00+03:30');
  if (realAnimationClock) {
    // Shift the fixture's calendar only. The animation uses the browser's own rAF and timers.
    await page.addInitScript((date) => {
      const ActualDate = Date;
      const offset = date - Date.now();
      window.Date = new Proxy(ActualDate, {
        construct(target, args) { return Reflect.construct(target, args.length ? args : [target.now() + offset]); },
        apply() { return new ActualDate(ActualDate.now() + offset).toString(); },
        get(target, key) { return key === 'now' ? () => target.now() + offset : Reflect.get(target, key); },
      });
    }, origin.valueOf());
  } else {
    await page.clock.install({ time: origin });
  }
  await page.route('**/api/me', async (route) => {
    const response = await route.fetch();
    const me = await response.json();
    me.user.mobile = '+989123456789';
    if (persona === 'expert') me.farms[1].hasStorekeeperRole = true;
    if (owner || persona === 'storekeeper') {
      me.user.fullName = owner ? 'حسین کریمی' : 'مریم احمدی';
      me.farms.forEach(farm => { farm.role = owner ? 'owner' : 'storekeeper'; });
    }
    await route.fulfill({ json: me });
  });
  if (persona === 'expert-events') {
    await page.route('**/api/me/farms/*/records', route => route.fulfill({ json: {
      day, rows: [
        { id: 'sample-loss', kind: 'mortalities', pond: '3', at: at('10:50'), actor: 'علی رضایی', receivedAt: at('10:52'), version: 1, data: { count: 50 } },
        { id: 'sample-meal', kind: 'feedings', pond: '4', at: at('07:12'), actor: 'علی رضایی', receivedAt: at('07:15'), version: 2, data: { feedKg: 5, meal: 1 } },
      ],
    } }));
    await page.route('**/api/me/farms/*/days/*', async route => {
      const response = await route.fetch();
      const report = await response.json();
      const missing = { evening: [8], 'meal-4': [5, 6], mortality: [2, 4, 8] };
      if (report.ponds && report.rows) {
        const pond = report.ponds.find(p => p.label === '3');
        if (pond) Object.assign(pond, { previousLoss: 12, previousExchange: 10, mortality: 0 });
        for (const row of report.rows) row.missing = report.ponds.filter(p => missing[row.task]?.includes(Number(p.label))).map(p => p.id);
      }
      await route.fulfill({ json: report });
    });
  }
  if (owner) {
    const staff = [
      { id: 'sample-expert', name: 'علی رضایی', role: 'farm_expert', mobile: '+989123456789', lastReceivedAt: at('08:02'), device: 'iPhone 13', queued: 0 },
      { name: 'مریم احمدی', role: 'storekeeper', mobile: '+989157773301', lastReceivedAt: daysBefore(1) + 'T18:05:00+03:30', device: 'Galaxy A54' },
      // م۵-۱/م۵-۴: an invitation not used yet, and access revoked on ۱ آبان.
      { name: 'رضا موسوی', role: 'farm_expert', mobile: '+989352224455', signedIn: false },
      { name: 'امیر نادری', role: 'farm_expert', mobile: '+989135551020', device: 'Galaxy A12',
        lastReceivedAt: daysBefore(6) + 'T19:05:00+03:30', revokedAt: daysBefore(5) + 'T09:00:00+03:30' },
    ].map((member, i) => ({ id: 'sample-staff-' + i, mobile: null, lastReceivedAt: null, revokedAt: null, signedIn: true, ...member }));
    await page.route('**/api/me/farms/*/staff', route => route.fulfill({ json: staff }));
    // م۶-۱/م۶-۲: three records from امیر نادری's phone arrived on ۲ آبان, after his access was revoked on ۱ آبان.
    const held = [
      ['mortalities', { count: 40 }, '17:20'],
      ['feedings', { meal: 4, feedKg: 5 }, '19:05'],
      ['water_readings', { slot: 'morning', oxygenMgL: 5.1, tempC: 28 }, '06:05'],
    ].map(([entity, data, time], i) => ({ userId: 'sample-staff-3', opId: 'sample-held-' + i, name: 'امیر نادری', entity, data, pond: '2',
      occurredAt: daysBefore(6) + 'T' + time + ':00+03:30', receivedAt: daysBefore(4) + 'T09:10:00+03:30' }));
    await page.route('**/api/me/farms/*/review', route => route.fulfill({ json: held }));
    await page.route('**/api/me/farms/*/oxygen-alerts', route => route.fulfill({ json: persona === 'owner-empty' ? [] : [{
      id: 'sample-oxygen-3', authorId: 'sample-expert', pond: '3', oxygen: 2.8, threshold: 4,
      occurredAt: at('06:15'), actionAt: at('06:18'), closedAt: null,
      // م۲-۱, م۲-۲, ن۱-۳: re-measured at ۶:۴۸, still under the threshold.
      rechecks: [{ at: at('06:48'), oxygen: 3.6 }],
    }] }));
    await page.route('**/api/me/farms/*/days/*', route => route.fulfill({ json: { day, closure: null } }));
  }
  // The boards' morning has no unpaid bill, no open error report and no plan for tomorrow yet (before 19:00).
  await page.route('**/api/me/farms/*/subscription', async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    const body = await response.json();
    body.bills = body.bills.map((b) => (b.status === 'overdue' ? { ...b, status: 'paid', payment: { tracking: '772019', paidOn: b.dueOn, submittedAt: b.dueOn, confirmedAt: 'x' } } : b));
    await route.fulfill({ json: body });
  });
  // The base boards (پ-۴) predate the consultant's notes (ش۲).
  await page.route('**/api/me/farms/*/consult-notes', (route) => route.fulfill({ json: { items: [] } }));
  await page.route('**/api/me/farms/*/reports', (route) => (route.request().method() === 'GET' ? route.fulfill({ json: [] }) : route.fallback()));
  await page.route('**/api/me/farms/*/morning*', async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    const body = await response.json();
    const offset = Date.parse(fixtureDay) - Date.parse(body.day);
    const context = JSON.parse(JSON.stringify(body), (_key, value) =>
      typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(Date.parse(value) + offset).toISOString().slice(0, 10)
        : value,
    );
    // The directory boards are later in the day than the entry form. The latter uses context.ponds.
    const oxygen = { 1: 5.6, 2: 5.4, 3: 2.8, 4: null, 5: 5.0, 6: 5.3, 8: 5.7 };
    // Recorded meals displayed under the K3 field, distinct from any advisor recommendation.
    const mealHistory = { 1: [5.8, 5.5], 2: [6.3, 6.2], 3: [5.6, null], 6: [7.2, 7] };
    if (owner) {
      // م۲-۱, ن۱-۳: «۵٫۵ کیلو | دیروز ۵٫۰»; pond 3 held its first meal.
      const owned = { 1: [5, 5.5], 2: [5.4, 5.6], 3: [5.6, null], 6: [7, 7] };
      for (const pond of context.ponds) {
        const sample = owned[pond.label];
        if (!sample) continue;
        const itemId = '019bdab0-0000-7000-8000-000000000200';
        context.recentMeals.push(
          { cycleId: pond.cycleId, day: daysBefore(1), meal: 1, kg: sample[0], itemId, skipReason: null, occurredAt: daysBefore(1) + 'T07:00:00+03:30' },
          { cycleId: pond.cycleId, day, meal: 1, kg: sample[1] ?? 0, itemId: sample[1] === null ? null : itemId, skipReason: sample[1] === null ? 'نگه داشته شد' : null, occurredAt: at('07:00') },
        );
      }
    }
    if (persona === 'expert') {
      const targets = { 1: 6, 2: 6.5, 3: 5.5, 4: 5, 5: 5, 6: 7, 8: 4.5 };
      context.feedTargets = context.ponds.map((pond) => ({ cycleId: pond.cycleId, meal: 2, kg: targets[pond.label] }));
      for (const pond of context.ponds) {
        const sample = mealHistory[pond.label];
        if (!sample) continue;
        const itemId = '019bdab0-0000-7000-8000-000000000200';
        context.recentMeals.push(
          { cycleId: pond.cycleId, day: daysBefore(1), meal: 2, kg: sample[0], itemId, skipReason: null, occurredAt: daysBefore(1) + 'T11:00:00+03:30' },
          { cycleId: pond.cycleId, day, meal: 1, kg: sample[1] ?? 0, itemId: sample[1] === null ? null : itemId, skipReason: sample[1] === null ? 'نگه داشته شد' : null, occurredAt: at('07:00') },
        );
      }
    }
    context.planReady = false;
    context.province = 'بوشهر';
    context.county = 'دیلم';
    // v19 پ-۱ and ن۱-۱: «همه رسید | دیروز ۲۱:۴۰», the expert's last record of the previous evening.
    context.lastReceivedAt = new Date(Date.parse(fixtureDay) - 86_400_000).toISOString().slice(0, 10) + 'T21:40:00+03:30';
    for (const pond of context.directory ?? []) {
      if (+pond.label <= 5) Object.assign(pond, { type: 'earthen', areaM2: 2500, depthM: 1.4 });
      if (!pond.cycleId || !(pond.label in oxygen) || persona === 'owner-empty') continue;
      const n = Number(pond.label);
      // v19: ponds 1–3 stocked ۲۲ شهریور (روز ۴۵), 4–6 روز ۳۸, pond 8 ۶ مهر (روز ۳۰).
      pond.stockedOn = daysBefore(n < 4 ? 45 : n === 8 ? 30 : 38);
      pond.meals = n === 3 ? 0 : 1;
      pond.morning = {
        oxygen: oxygen[n], temp: n === 3 ? 28.4 : null, skipped: n === 4 ? 'equipment_failure' : null,
        actionAt: n === 3 ? at('06:18') : null,
        occurredAt: at(n === 3 ? '06:15' : '06:31'), receivedAt: at('06:46'),
      };
      if (n === 3) pond.sample = { day: daysBefore(3), weight: 12.4 };
      // م۲-۳: the evening round, shown on the owner's cards once the day is closed.
      if (n === 3) pond.evening = { oxygen: 5.1, temp: 28.6, skipped: null };
      if (n === 6) pond.sample = { day: daysBefore(12), weight: 9.8 };
    }
    if (persona === 'expert-survival') {
      const third = context.directory.find(pond => pond.label === '3');
      if (third) third.survival = { day: '2026-10-18', percent: 75, method: 'cast_net' };
    }
    if (persona === 'expert-survival-missing') {
      const seventh = context.directory.find(pond => pond.label === '7');
      if (seventh) {
        Object.assign(seventh, { cycleId: '019bdab0-0000-7000-8000-000000000027', stockedOn: '2026-10-29',
          sample: { day: '2026-11-07', weight: 1.9 }, survival: null });
        context.ponds.push({ id: seventh.id, cycleId: seventh.cycleId, label: seventh.label, previous: null });
      }
    }
    await route.fulfill({ json: context });
  });
  await page.route('**/api/me/farms/*/inventory', async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    const inventory = await response.json();
    inventory.day = day;
    inventory.asOf = at('10:40');
    inventory.movements.push(
      { id: 'design-feed-1', name: 'خوراک پرورش، دانه ۲', actor: 'علی رضایی', kg: -33, kind: 'consumed', day,
        at: at('07:20'), meal: 1, ponds: 6 },
      { id: 'design-receipt', name: 'خوراک پرورش، دانه ۳', actor: 'مریم احمدی', kg: 2000, kind: 'received', day: daysBefore(1) },
    );
    await route.fulfill({ json: inventory });
  });
}

module.exports = { useDesignFixtures };
