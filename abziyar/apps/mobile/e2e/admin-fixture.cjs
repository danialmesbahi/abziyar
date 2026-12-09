// The Abziyar team's panel (boards ت۱ to ت۵) for the web preview: a number ending in 7 signs in as staff.
const ids = (n) => '019bdab0-0000-7000-8000-' + String(n).padStart(12, '0');
const tehranDay = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(ms);
/** An instant `days` ago at Tehran's hh:mm. */
const at = (days, hm) => new Date(tehranDay(Date.now() - days * 86_400_000) + 'T' + hm + ':00+03:30').toISOString();

function seedAdmin() {
  return {
    customers: [
      { id: ids(1001), name: 'حسین کریمی', owner: 'حسین کریمی', mobile: '+989121112233', province: 'بوشهر', county: 'دیلم',
        farms: [{ id: ids(1101), name: 'مزرعه نمونه', ponds: 8, open: 7 }], ponds: 8, open: 7, lastRecordAt: at(0, '06:32'), setup: false, debtor: false },
      { id: ids(1002), name: 'شرکت ساحل', owner: 'رضا ساحلی', mobile: '+989177770011', province: 'هرمزگان', county: 'بندر خمیر',
        farms: [{ id: ids(1102), name: 'مزرعه ساحل', ponds: 10, open: 9 }, { id: ids(1103), name: 'مزرعه خمیر', ponds: 6, open: 5 }],
        ponds: 16, open: 14, lastRecordAt: at(3, '17:40'), setup: false, debtor: true },
      { id: ids(1003), name: 'احمد زارعی', owner: 'احمد زارعی', mobile: '+989161234567', province: 'خوزستان', county: 'آبادان',
        farms: [{ id: ids(1104), name: 'مزرعه اروند', ponds: 6, open: 0 }], ponds: 6, open: 0, lastRecordAt: null, setup: true, debtor: false },
    ],
    billing: {
      today: '2026-10-28',
      months: [{ month: '1405-07', from: '2026-09-23', to: '2026-10-22', issuedOn: '2026-10-23', rows: [
        { id: ids(1001), name: 'حسین کریمی', active: 7, pondDays: 205, amount: 10_250_000, issued: true, status: 'paid', paidOn: '2026-10-25', tracking: '458812',
          reported: null, farms: [] },
        { id: ids(1002), name: 'شرکت ساحل', active: 14, pondDays: 420, amount: 21_000_000, issued: true, status: 'unpaid', paidOn: null, tracking: null,
          reported: null, farms: [{ farmId: ids(1102), amount: 13_500_000 }, { farmId: ids(1103), amount: 7_500_000 }] },
        { id: ids(1003), name: 'احمد زارعی', active: 0, pondDays: 0, amount: 0, issued: false, status: 'none', paidOn: null, tracking: null, reported: null, farms: [] },
      ] }],
    },
    devices: () => ({ at: at(0, '10:05'), latest: '1.0.0', rows: [
      { id: ids(1201), userId: ids(1301), name: 'علی رضایی', mobile: '+989123456789', device: 'iPhone 13', version: '1.0.0', sentAt: at(0, '06:32'), queued: 0,
        seenAt: at(0, '06:32'), farms: [{ id: ids(1101), name: 'مزرعه نمونه' }], old: false, silent: false },
      { id: ids(1202), userId: ids(1302), name: 'کاوه رحیمی', mobile: '+989171230000', device: 'Galaxy A12', version: '0.9.2', sentAt: at(9, '08:10'), queued: 57,
        seenAt: at(9, '08:10'), farms: [{ id: ids(1102), name: 'شرکت ساحل' }], old: true, silent: true },
      { id: ids(1203), userId: ids(1303), name: 'مریم احمدی', mobile: '+989120000003', device: 'Galaxy A54', version: '1.0.0', sentAt: at(1, '18:05'), queued: null,
        seenAt: at(1, '18:05'), farms: [{ id: ids(1101), name: 'مزرعه نمونه' }], old: false, silent: false },
    ] }),
    log: [
      { id: ids(1401), at: at(0, '10:05'), staff: 'نگار امینی', farm: 'شرکت ساحل', what: 'صف گوشی کاوه رحیمی', reason: 'تماس مشتری: ثبت‌ها نرسیده' },
      { id: ids(1402), at: at(1, '16:40'), staff: 'نگار امینی', farm: 'مزرعه نمونه', what: 'ثبت‌های استخر ۳', reason: 'درخواست مالک' },
    ],
    consultants: { share: 0.15, medians: { بوشهر: 2_200_000 }, rows: [
      { id: ids(1501), name: 'لیلا احمدی', city: 'بوشهر', specialty: 'کارشناسی شیلات', topics: ['کیفیت آب', 'تغذیه'], years: 8, fee: null, feeProposed: 1_800_000,
        feeProposedAt: at(2, '11:00'), reviewNote: null, submittedAt: at(2, '11:00'), verifiedAt: null, state: 'review',
        files: [{ kind: 'id_front', mime: 'image/png', status: 'pending' }, { kind: 'degree', mime: 'image/png', status: 'pending' }] },
      { id: ids(1502), name: 'سارا نوری', city: 'بوشهر', specialty: 'کارشناسی ارشد آبزی‌پروری', topics: ['بیماری'], years: 6, fee: 2_000_000, feeProposed: 2_400_000,
        feeProposedAt: at(0, '09:20'), reviewNote: null, submittedAt: at(200, '10:00'), verifiedAt: at(190, '10:00'), state: 'fee', files: [] },
      ...['محمد صادقی', 'نرگس کاظمی'].map((name, i) => ({ id: ids(1503 + i), name, city: 'بوشهر', specialty: 'کارشناسی شیلات', topics: ['تغذیه'], years: 5,
        fee: 2_200_000, feeProposed: null, feeProposedAt: null, reviewNote: null, submittedAt: at(300, '10:00'), verifiedAt: at(290, '10:00'), state: 'verified', files: [] })),
      { id: ids(1505), name: 'بهرام شریفی', city: 'آبادان', specialty: 'دیپلم', topics: ['تغذیه'], years: 2, fee: null, feeProposed: 1_500_000, feeProposedAt: at(6, '10:00'),
        reviewNote: 'تصویر کارت ملی خوانا نیست.', submittedAt: at(6, '10:00'), verifiedAt: null, state: 'fix', files: [{ kind: 'id_front', mime: 'image/png', status: 'rejected' }] },
    ] },
    payouts: { share: 0.15, months: [{ month: '1405-08', received: 27_000_000, share: 4_050_000, due: 8_000_000, rows: [
      { id: ids(1601), name: 'محمد صادقی', farms: 2, received: 15_000_000, due: 0, share: 2_250_000, net: 12_750_000, dueNet: 0, state: 'paid',
        payoutAt: '2026-10-24T08:00:00Z', tracking: '771204', ids: [ids(1611)] },
      { id: ids(1602), name: 'سارا نوری', farms: 2, received: 12_000_000, due: 0, share: 1_800_000, net: 10_200_000, dueNet: 0, state: 'ready',
        payoutAt: null, tracking: null, ids: [ids(1612), ids(1613)] },
      { id: ids(1603), name: 'نرگس کاظمی', farms: 1, received: 0, due: 8_000_000, share: 0, net: 0, dueNet: 6_800_000, state: 'waiting',
        payoutAt: null, tracking: null, ids: [] },
    ] }] },
    users: [
      { userId: ids(1701), name: 'حسین کریمی', mobile: '+989121112233', role: 'owner', keeper: false, farm: 'مزرعه نمونه', farmId: ids(1101), revokedAt: null,
        until: null, blockedAt: null, seenAt: at(0, '08:10') },
      { userId: ids(1301), name: 'علی رضایی', mobile: '+989123456789', role: 'farm_expert', keeper: false, farm: 'مزرعه نمونه', farmId: ids(1101), revokedAt: null,
        until: null, blockedAt: null, seenAt: at(0, '06:32') },
      { userId: ids(1502), name: 'سارا نوری', mobile: '+989172224821', role: 'consultant', keeper: false, farm: 'مزرعه نمونه', farmId: ids(1101), revokedAt: null,
        until: '2026-12-27T00:00:00Z', blockedAt: null, seenAt: at(1, '21:15') },
      { userId: ids(1502), name: 'سارا نوری', mobile: '+989172224821', role: 'consultant', keeper: false, farm: 'مزرعه ساحل', farmId: ids(1102), revokedAt: null,
        until: '2026-10-30T00:00:00Z', blockedAt: null, seenAt: at(1, '21:15') },
      { userId: ids(1702), name: 'امیر نادری', mobile: '+989135551020', role: 'farm_expert', keeper: false, farm: 'مزرعه نمونه', farmId: ids(1101),
        revokedAt: '2026-10-23T06:00:00Z', until: null, blockedAt: null, seenAt: '2026-10-22T05:00:00Z' },
    ],
  };
}

// A 1×1 grey PNG stands in for an uploaded document.
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

function adminFixture(res, url, body, state, json) {
  const s = state.admin;
  const path = url.split('?')[0];
  if (path === '/me') return json(res, 200, { user: { id: ids(1700), mobile: '+989120000007', fullName: 'نگار امینی' }, farms: [], consultant: null, staff: true });
  if (path === '/me/notifications') return json(res, 200, { items: [], unread: 0 });
  if (path === '/admin/customers') {
    if (body.farm) {
      const id = ids(1010 + s.customers.length);
      s.customers.push({ id, name: body.owner || body.farm, owner: body.owner || null, mobile: body.mobile, province: body.province || null,
        county: body.county || null, farms: [{ id, name: body.farm, ponds: body.ponds.length, open: 0 }], ponds: body.ponds.length, open: 0,
        lastRecordAt: null, setup: true, debtor: false });
      return json(res, 200, { farmId: id, sent: !!body.sms });
    }
    return json(res, 200, s.customers);
  }
  if (path === '/admin/billing') return json(res, 200, s.billing);
  const bill = /^\/admin\/billing\/([^/]+)\/([^/]+)$/.exec(path);
  if (bill) {
    for (const r of s.billing.months[0].rows) {
      r.farms = r.farms.filter((f) => f.farmId !== bill[1]);
      if (r.status === 'unpaid' && !r.farms.length) Object.assign(r, { status: 'paid', paidOn: body.paidOn, tracking: body.tracking });
    }
    return json(res, 204, {});
  }
  if (path === '/admin/devices') return json(res, 200, s.devices());
  if (/^\/admin\/devices\/[^/]+\/look$/.test(path)) {
    s.log.unshift({ id: ids(1450 + s.log.length), at: new Date().toISOString(), staff: 'نگار امینی', farm: 'شرکت ساحل', what: 'صف گوشی کاوه رحیمی', reason: body.reason });
    return json(res, 200, { device: { label: 'Galaxy A12', version: '0.9.2', queued: 57, sentAt: at(9, '08:10'), seenAt: at(9, '08:10') }, held: 3,
      ops: [{ entity: 'water_readings', kind: 'insert', status: 'applied', reason: null, at: at(9, '08:10') },
        { entity: 'feedings', kind: 'insert', status: 'held', reason: 'نسخه قدیمی', at: at(9, '08:09') },
        { entity: 'mortalities', kind: 'insert', status: 'rejected', reason: 'دوره بسته شده', at: at(10, '18:30') }] });
  }
  if (path === '/admin/access-log') return json(res, 200, s.log);
  if (path === '/admin/consultants') return json(res, 200, s.consultants);
  if (/^\/admin\/consultants\/[^/]+\/files\/\w+$/.test(path)) return json(res, 200, { mime: 'image/png', data: PNG });
  const decide = /^\/admin\/consultants\/([^/]+)\/decision$/.exec(path);
  if (decide) {
    const k = s.consultants.rows.find((x) => x.id === decide[1]);
    if (body.approve) Object.assign(k, { state: 'verified', fee: k.feeProposed ?? k.fee, feeProposed: null, verifiedAt: new Date().toISOString() });
    else Object.assign(k, k.state === 'fee' ? { state: 'verified', feeProposed: null, reviewNote: body.note } : { state: 'fix', reviewNote: body.note });
    return json(res, 204, {});
  }
  if (path === '/admin/payouts') {
    if (body.ids) {
      const p = s.payouts.months[0].rows.find((x) => x.ids.join() === body.ids.join());
      Object.assign(p, { state: 'paid', payoutAt: new Date().toISOString(), tracking: body.tracking });
      return json(res, 204, {});
    }
    return json(res, 200, s.payouts);
  }
  if (path === '/admin/users') return json(res, 200, s.users);
  const act = /^\/admin\/users\/([^/]+)\/(sign-out|block)$/.exec(path);
  if (act) {
    if (act[2] === 'block') for (const u of s.users) if (u.userId === act[1]) u.blockedAt = new Date().toISOString();
    return json(res, 204, {});
  }
  return undefined;
}

module.exports = { adminFixture, seedAdmin };
