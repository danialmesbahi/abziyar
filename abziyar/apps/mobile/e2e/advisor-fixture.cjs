/**
 * Preview data for the smart advisor (boards د۱ to د۴): the numbers of the boards for مزرعه نمونه, so every page can be
 * looked at without a database. The real numbers come from the provisional model on the server.
 */
const ids = (n) => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const pid = (n) => ids(10 + n);
const iso = (k = 0) => new Date(Date.now() + 3.5 * 3600e3 + k * 864e5).toISOString().slice(0, 10);

const plan = {
  3: { kg: 19.4, todayKg: 22, oxygenMin: 5, aeratorFrom: '22:00', extraHours: 2, confidence: 'mid', important: true,
    reasons: [{ kind: 'oxygen', today: 2.8, todayAt: '6:15', yesterday: 3.6, yesterdayAt: '6:48', threshold: 4, days: 2 }, { kind: 'temp', today: 30.1, week: 28.6 }] },
  6: { kg: 31.5, todayKg: 30, reasons: [{ kind: 'growth', weightG: 11, growth: 0.22 }] },
  1: { kg: 25, todayKg: 24, reasons: [{ kind: 'growth', weightG: 12.5, growth: 0.24 }] },
  2: { kg: 24, todayKg: 24 }, 4: { kg: 20, todayKg: 20 }, 5: { kg: 20, todayKg: 20 }, 8: { kg: 18, todayKg: 18 },
};

const over = {
  3: { status: 'action', w: 14.6, harvestDay: 95, harvestKg: 2800, riskFrom: 0, riskCount: 3 },
  1: { status: 'ahead', w: 14.9, harvestDay: 88, harvestKg: 3400, daysAhead: 4 },
  6: { w: 13.1, harvestDay: 98, harvestKg: 3600 }, 2: { w: 14.2, harvestDay: 92, harvestKg: 3200 }, 4: { w: 13.6, harvestDay: 94, harvestKg: 3000 },
  5: { w: 13.4, harvestDay: 96, harvestKg: 3100 }, 8: { w: 10.6, harvestDay: 90, harvestKg: 3000 },
};
const solutionsOf = (n) =>
  n === 3 ? [{ kind: 'aeration', survivalFrom: 0.64, survivalTo: 0.7, kwh: 90 }, { kind: 'eveningFeed', o2Gain: 0.4, slowerDays: 1, feedSavedKg: 5 }]
    : n === 1 ? [{ kind: 'partialHarvest', day: 60 }] : [];
const waiting = { pondId: pid(7), label: '7', stockedOn: iso(-2), days: 2, need: 7, bio: false };

function forecastOf(n) {
  const o = over[n];
  const day = 45, w0 = o.w - 2.2, end = o.harvestDay;
  const s0 = n === 3 ? 0.75 : 0.8, sEnd = n === 3 ? 0.64 : 0.74;
  const points = [];
  for (let d = day; d <= end; d++) {
    const t = d - day, k = t / (end - day);
    const w = n === 3 && t <= 10 ? w0 + 0.22 * t : w0 + 2.2 + ((22 - w0 - 2.2) * (t - 10)) / Math.max(1, end - day - 10);
    const spread = Math.min(0.07, 0.02 + 0.002 * t);
    const s = n === 3 && t <= 10 ? s0 - 0.004 * t : s0 - (s0 - sEnd) * k;
    const o2 = t > 3 ? null : n === 3 ? [2.8, 3.6, 3.5, 3.8][t] : 5.1;
    points.push({ day: d, w: +w.toFixed(2), wLo: +(w * (1 - spread)).toFixed(2), wHi: +(w * (1 + spread)).toFixed(2), s: +s.toFixed(3),
      b: Math.round(1860 + (o.harvestKg - 1860) * k), fcr: +(1.31 + 0.24 * k).toFixed(2), o2, o2Lo: o2 == null ? null : o2 - 0.2 - 0.1 * t, o2Hi: o2 == null ? null : o2 + 0.2 + 0.1 * t });
  }
  if (n === 3) Object.assign(points[5], { b: 1970, fcr: 1.35 }), Object.assign(points[10], { b: 2070, fcr: 1.42, w: 14.6, wLo: 14.0, wHi: 15.2 });
  const past = [{ day: 25, weightG: 7.1, o2: null }, { day: 31, weightG: 8.6, o2: null }, { day: 38, weightG: 10.4, o2: null },
    { day: 42, weightG: null, o2: 4.6 }, { day: 43, weightG: null, o2: 4.6 }, { day: 44, weightG: 11.9, o2: n === 3 ? 3.6 : 5 }];
  return {
    label: String(n), day, updatedAt: '7:30', threshold: 4, harvestDay: end, status: o.status ?? 'plan', daysAhead: o.daysAhead ?? 0,
    riskNights: n === 3 ? [0, 1, 2] : [], nextBio: 52, past, points, solutions: solutionsOf(n),
  };
}

function advisorFixture(res, url, body, state, json) {
  const m = /^\/me\/(farms|consultant\/requests)\/([^/]+)\/advisor\/(plan|overview|ponds|accuracy)(?:\/([^/?]+))?(?:\/(scenario|actions))?(?:\?(.*))?$/.exec(url);
  if (!m) return undefined;
  const [, scope, , kind, id, sub, query] = m;
  // ش۱-۴ note 3: the consultant of مزرعه نمونه sees ponds 3 and 6, without solutions or changes.
  const consult = scope !== 'farms';
  const mine = (n) => !consult || n === 3 || n === 6;
  if (consult && (kind === 'accuracy' || sub || (kind === 'plan' && id))) return json(res, 403, { message: 'Forbidden' });
  state.advisor ??= { changes: {}, actions: {} };
  const a = state.advisor;
  const num = (pondId) => Number(Object.keys(over).find((n) => pid(Number(n)) === pondId) ?? 0);
  if (kind === 'plan' && !id) {
    const rows = [3, 6, 1, 2, 4, 5, 8].filter(mine).map((n) => {
      const p = plan[n], ch = a.changes[n];
      return {
        pondId: pid(n), label: String(n), cycleId: ids(500 + n), kg: p.kg, meals: 4, todayKg: p.todayKg, oxygenMin: p.oxygenMin ?? 4.5,
        aeratorFrom: p.aeratorFrom ?? '0:00', aeratorTo: '6:00', extraHours: p.extraHours ?? 0, confidence: p.confidence ?? 'high',
        basisDays: 14, basisBio: iso(-4), reasons: p.reasons ?? [], important: !!p.important, ownerKg: ch?.kg ?? null, ownerReason: ch?.reason ?? null,
        changedBy: ch ? 'حسین کریمی' : null, started: false, actions: (a.actions[n] ?? []).map((title) => ({ title, by: 'حسین کریمی' })),
      };
    });
    return json(res, 200, { day: iso(1), tomorrow: true, readyAt: '19:00', role: consult ? 'consultant' : state.owner ? 'owner' : 'farm_expert', rows, waiting: consult ? [] : [waiting], idle: [] });
  }
  if (kind === 'plan' && id) {
    a.changes[num(id)] = { kg: Number(body.kg), reason: String(body.reason ?? '') };
    return json(res, 200, { ok: true });
  }
  if (kind === 'overview') {
    const h = /h=(\w+)/.exec(query ?? '')?.[1] ?? '10';
    const rows = [3, 1, 6, 2, 4, 5, 8].filter(mine).map((n) => {
      const o = over[n];
      const shift = h === '5' ? -1.1 : h === 'harvest' ? 22 - o.w : 0;
      return {
        pondId: pid(n), label: String(n), status: o.status ?? 'plan', day: 45, survivalNow: n === 3 ? 0.75 : 0.8,
        survivalAt: n === 3 ? (h === '5' ? 0.73 : h === 'harvest' ? 0.64 : 0.71) : 0.78, weightAt: +(o.w + shift).toFixed(1), daysAhead: o.daysAhead ?? 0,
        riskFrom: o.riskFrom ?? null, riskCount: o.riskCount ?? 0, harvestDay: o.harvestDay, harvestKg: o.harvestKg, solutions: consult ? [] : solutionsOf(n),
      };
    });
    return json(res, 200, consult ? { updatedAt: '7:30', rows, productKg: 6400, productLo: 5900, productHi: 6800, fcr: 1.5, open: ['3'], waiting: [], idle: [] }
      : { updatedAt: '7:30', rows, productKg: 22100, productLo: 20600, productHi: 23200, fcr: 1.48, open: ['3', '1'], waiting: [waiting], idle: [] });
  }
  if (kind === 'ponds' && !sub) {
    if (consult && !mine(num(id))) return json(res, 404, { message: 'Not Found' });
    return json(res, 200, num(id) ? { ...forecastOf(num(id)), ...(consult && { solutions: [] }) } : { label: '7', waiting });
  }
  if (kind === 'ponds' && sub === 'actions') {
    const title = body.kind === 'aeration' ? 'هوادهی شبانه ۲ ساعت بیشتر' : 'غذای عصر ۱۵٪ کمتر تا ۳ روز';
    (a.actions[num(id)] ??= []).push(title);
    return json(res, 200, { title });
  }
  if (kind === 'ponds' && sub === 'scenario') {
    const f = forecastOf(num(id) || 3);
    const air = Math.min(2, body.aerationHours ?? 0), water = body.waterPct ?? 0, cut = Math.max(0, -(body.feedPct ?? 0));
    const sNow = 0.64, sWith = +(sNow + 0.03 * (air / 2) + 0.02 * (water / 20) + 0.01 * (cut / 10)).toFixed(3);
    const wNow = 22, wWith = +(wNow - 0.04 * Math.abs(body.feedPct ?? 0)).toFixed(1);
    const pNow = 2800, pWith = Math.round((pNow * (sWith / sNow) * wWith) / wNow);
    const fNow = 4400, fWith = fNow - 10 * cut;
    if (body.apply) (a.actions[num(id)] ??= []).push('سناریو');
    return json(res, 200, {
      today: 45, id: body.save || body.apply ? ids(990) : null, title: 'غذای روزانه ۱۰٪ کمتر تا ۳ روز | هوادهی شبانه ۲ ساعت بیشتر | تعویض آب ۲۰٪ در روز',
      now: { survival: sNow, weightG: wNow, productKg: pNow, feedKg: fNow, fcr: 1.55, biomass: f.points.map((p) => ({ day: p.day, kg: p.b })) },
      with: { survival: sWith, weightG: wWith, productKg: pWith, feedKg: fWith, fcr: +(fWith / pWith).toFixed(2),
        biomass: f.points.map((p, i) => ({ day: p.day, kg: Math.round(p.b * (1 + ((pWith / pNow - 1) * i) / (f.points.length - 1))) })) },
    });
  }
  if (kind === 'accuracy') {
    const r = (n, f, act, ok, changed = 0) => ({ pondId: pid(n), label: String(n), forecast: f, actual: act, error: Math.abs(f - act) / act, follow: { ok, total: 10, changed } });
    return json(res, 200, {
      error: 0.03, checks: 28, ponds: 7, follow: { ok: 59, total: 70 }, scenarios: { applied: 3, running: 1 }, since: 30,
      rows: [r(1, 12.5, 12.1, 9), r(3, 12.6, 12.4, 7, 3), r(6, 11.0, 10.1, 10), r(2, 12.9, 12.6, 10), r(4, 12.2, 12.0, 8), r(5, 12.0, 11.7, 9), r(8, 8.4, 8.3, 6, 4)],
      idle: ['7'],
    });
  }
  return undefined;
}

module.exports = { advisorFixture };
