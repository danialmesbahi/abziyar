// Numeric samples in v19, not operating limits for real farms.
const day = '2026-10-28';
const at = (time) => day + 'T' + time + ':00+03:30';
const daysBefore = (count) => new Date(Date.parse(day) - count * 86_400_000).toISOString().slice(0, 10);

async function useDesignFixtures(page, persona = 'expert') {
  const owner = persona.startsWith('owner');
  await page.clock.install({ time: new Date(at(owner ? '08:10' : persona === 'storekeeper' ? '10:45' : '06:10')) });
  await page.route('**/api/me', async (route) => {
    const response = await route.fetch();
    const me = await response.json();
    me.user.mobile = '+989123456789';
    if (persona !== 'expert') {
      me.user.fullName = owner ? 'حسین کریمی' : 'مریم احمدی';
      me.farms.forEach(farm => { farm.role = owner ? 'owner' : 'storekeeper'; });
    }
    await route.fulfill({ json: me });
  });
  if (owner) {
    const staff = [
      { name: 'علی رضایی', role: 'farm_expert', lastReceivedAt: at('06:32') },
      { name: 'مریم احمدی', role: 'storekeeper', lastReceivedAt: daysBefore(1) + 'T18:05:00+03:30' },
      { name: 'امیر نادری', role: 'farm_expert', revokedAt: daysBefore(5) },
    ].map((member, i) => ({ id: 'sample-staff-' + i, mobile: null, lastReceivedAt: null, revokedAt: null, ...member }));
    await page.route('**/api/me/farms/*/staff', route => route.fulfill({ json: staff }));
    await page.route('**/api/me/farms/*/oxygen-alerts', route => route.fulfill({ json: persona === 'owner-empty' ? [] : [{
      id: 'sample-oxygen-3', authorId: 'sample-expert', pond: '3', oxygen: 2.8, threshold: 4,
      occurredAt: at('06:15'), actionAt: at('06:18'), closedAt: null,
    }] }));
    await page.route('**/api/me/farms/*/days/*', route => route.fulfill({ json: { day, closure: null } }));
  }
  await page.route('**/api/me/farms/*/morning*', async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    const body = await response.json();
    const offset = Date.parse(day) - Date.parse(body.day);
    const context = JSON.parse(JSON.stringify(body), (_key, value) =>
      typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(Date.parse(value) + offset).toISOString().slice(0, 10)
        : value,
    );
    // The directory boards are later in the day than the entry form. The latter uses context.ponds.
    const oxygen = { 1: 5.6, 2: 5.4, 3: 2.8, 4: null, 5: 5.0, 6: 5.3, 8: 5.7 };
    context.province = 'بوشهر';
    context.county = 'دیلم';
    for (const pond of context.directory ?? []) {
      if (+pond.label <= 5) Object.assign(pond, { type: 'earthen', areaM2: 2500, depthM: 1.4 });
      if (!pond.cycleId || !(pond.label in oxygen) || persona === 'owner-empty') continue;
      const n = Number(pond.label);
      pond.stockedOn = n === 3 ? '2026-09-13' : daysBefore(n < 4 ? 44 : n === 8 ? 29 : 37);
      pond.meals = n === 3 ? 0 : 1;
      pond.morning = {
        oxygen: oxygen[n], temp: n === 3 ? 28.4 : null, skipped: n === 4 ? 'equipment_failure' : null,
        actionAt: n === 3 ? at('06:18') : null,
        occurredAt: at(n === 3 ? '06:15' : '06:31'), receivedAt: at('06:46'),
      };
      if (n === 3) pond.sample = { day: daysBefore(3), weight: 12.4 };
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
      { id: 'design-feed-1', name: 'خوراک پرورش، دانه ۲', actor: 'علی رضایی', kg: -33, kind: 'consumed', day },
      { id: 'design-receipt', name: 'خوراک پرورش، دانه ۳', actor: 'مریم احمدی', kg: 2000, kind: 'received', day: daysBefore(1) },
    );
    await route.fulfill({ json: inventory });
  });
}

module.exports = { useDesignFixtures };
