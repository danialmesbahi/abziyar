// Local web preview with two sample farms. Export with EXPO_PUBLIC_API_URL=/api.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const farm = '019bdab0-0000-7000-8000-000000000001';
const second = '019bdab0-0000-7000-8000-000000000002';
const user = '019bdab0-0000-7000-8000-000000000003';
const ids = (n) => '019bdab0-0000-7000-8000-' + String(n).padStart(12, '0');
const { consultantFixture, seedConsultant } = require('./consultant-fixture.cjs');
const { advisorFixture } = require('./advisor-fixture.cjs');
const { adminFixture, seedAdmin } = require('./admin-fixture.cjs');
const json = (res, status, value) => {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(value));
};
async function fixture(req, res, url, inventory) {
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
  const dayRoute=/^\/me\/farms\/([^/]+)\/days\/(\d{4}-\d{2}-\d{2})(\/closure)?$/.exec(url);
  if (dayRoute) {
    const [, farmId, day, closing]=dayRoute;
    if (![farm,second].includes(farmId))return json(res,403,{});
    const nums=farmId===farm?[1,2,3,4,5,6,8]:[];
    const key=farmId+':'+day;
    const entries=[...inventory.dayRecords.values()].filter(op=>op.farmId===farmId && op.data.localDate===day);
    const ponds=nums.map(n=>{
      const related=entries.filter(r=>r.data.pondId===ids(10+n));
      const loss=related.filter(r=>r.entity==='mortalities');
      const exchanges=related.filter(r=>r.entity==='water_exchanges');
      return {id:ids(10+n),label:String(n),cycleId:ids(20+n),liveCount:100000,mortality:loss.length?loss.reduce((sum,r)=>sum+r.data.count,0):null,
        previousLoss:null,previousExchange:exchanges.at(-1)?.data.percent??null};
    });
    if(closing && !inventory.closures.has(key))inventory.closures.set(key,{closedAt:body.closedAt,receivedAt:new Date().toISOString(),pendingIds:body.pendingIds});
    const close=inventory.closures.get(key), done=new Set(entries.map(r=>(r.entity==='water_readings'?r.data.slot:r.entity==='feedings'?'meal-'+r.data.meal:r.entity==='mortalities'?'mortality':'')+':'+r.data.pondId));
    const rows=['morning','meal-1','meal-2','meal-3','evening','meal-4','mortality'].map(task=>({task,missing:ponds.filter(p=>!done.has(task+':'+p.id)).map(p=>p.id)}));
    return json(res,200,{day,timeZone:'Asia/Tehran',ponds,inactive:nums.length?['۷']:[],rows,mortalityThreshold:40,
      closure:close?{closedAt:close.closedAt,receivedAt:close.receivedAt,waiting:close.pendingIds.filter(id=>!inventory.dayRecords.has(id)).length,rejected:0}:null});
  }
  if (url === '/auth/otp/request') {
    // A number ending in 2 signs in as the farm owner of the first sample farm, to see what the expert sent.
    inventory.owner = /2$/.test(String(body.mobile ?? ''));
    // A number ending in 3 signs in as the store keeper of «مزرعه نمونه» and «مزرعه بندر» (boards ب۱ to ب۳).
    inventory.keeper = /3$/.test(String(body.mobile ?? ''));
    const ending = String(body.mobile ?? '').slice(-1);
    inventory.consultant = { 4: 'new', 5: 'verified', 6: 'fix' }[ending] ? seedConsultant({ 4: 'new', 5: 'verified', 6: 'fix' }[ending]) : null;
    // A number ending in 7 signs in as the Abziyar team (boards ت۱ to ت۵).
    inventory.admin = ending === '7' ? seedAdmin() : null;
    return json(res, 200, { challengeId: 'preview', resendIn: 45 });
  }
  if (inventory.admin && !url.startsWith('/auth/')) {
    const r = adminFixture(res, url, body, inventory, json);
    if (r !== undefined) return r;
  }
  if (inventory.consultant && !url.startsWith('/auth/')) {
    const r = consultantFixture(res, url, body, inventory, json);
    if (r !== undefined) return r;
  }
  if (url.includes('/advisor/')) {
    const r = advisorFixture(res, url, body, inventory, json);
    if (r !== undefined) return r;
  }
  // ش۲-۲: the consultant's note on pond ۳ waits for the expert's «دیدم».
  const notesRoute = /^\/me\/farms\/([^/]+)\/consult-notes(?:\/([^/]+)\/seen)?$/.exec(url);
  if (notesRoute) {
    inventory.consultNotes ??= [{ id: ids(911), pondId: ids(13), consultant: 'سارا نوری', body: 'تا اکسیژن بالای ۴٫۰ نرفته غذا ندهید. از ۷ تا ۹ آبان وعده صبح را ۲۰٪ کم کنید و اکسیژن ساعت ۴ صبح هم اندازه گرفته شود.',
      validUntil: new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10), createdAt: new Date(Date.now() - 3 * 3600e3).toISOString(), seenAt: null, seenBy: null }];
    if (notesRoute[2]) {
      const n = inventory.consultNotes.find((x) => x.id === notesRoute[2]);
      if (n) Object.assign(n, { seenAt: new Date().toISOString(), seenBy: 'علی رضایی' });
      return json(res, 204, {});
    }
    return json(res, 200, { items: notesRoute[1] === farm ? inventory.consultNotes : [] });
  }
  if (inventory.keeper) {
    const r = keeperFixture(res, url, body, req, inventory, dayAt);
    if (r !== undefined) return r;
  }
  if (url === '/auth/otp/verify')
    return body.code === '24680' ? json(res, 200, tokens) : json(res, 400, { code: 'otp_wrong' });
  if (url === '/auth/refresh') return json(res, 200, tokens);
  if (url === '/auth/logout') return json(res, 200, {});
  // Boards ع۱-۱, ع۱-۴: this browser, the expert's phone and an old browser session.
  if (url === '/auth/devices') {
    const now = Date.now(), at = (ms) => new Date(now - ms).toISOString();
    inventory.devices ??= [
      { id: ids(41), label: 'وب: Chrome روی مک', current: true, createdAt: at(864e5 * 30), lastSeenAt: at(60_000) },
      { id: ids(42), label: 'Galaxy A14', current: false, createdAt: at(864e5 * 40), lastSeenAt: at(864e5 + 3_600_000) },
      { id: ids(43), label: 'وب: Safari روی آیفون', current: false, createdAt: at(864e5 * 60), lastSeenAt: at(864e5 * 6) },
    ];
    return json(res, 200, inventory.devices);
  }
  const revoke = /^\/auth\/devices\/([^/]+)\/revoke$/.exec(url);
  if (revoke) { inventory.devices = (inventory.devices ?? []).filter((d) => d.id !== revoke[1]); res.writeHead(204); return res.end(); }
  if (url === '/auth/devices/revoke-others') { inventory.devices = (inventory.devices ?? []).filter((d) => d.current); res.writeHead(204); return res.end(); }
  // Boards ع۲-۱ to ع۲-۳: the sample inbox of the boards, with read marks and settings kept per role.
  if (url.startsWith('/me/notification')) {
    const who = inventory.owner ? 'owner' : 'expert';
    const st = ((inventory.notices ??= {})[who] ??= { readBefore: 0, readIds: [], prefs: {} });
    if (url === '/me/notification-settings') {
      if (req.method === 'PUT') st.prefs = { ...st.prefs, ...body };
      return json(res, 200, st.prefs);
    }
    if (url === '/me/notifications/read') {
      if (body.ids) st.readIds.push(...body.ids); else { st.readBefore = Date.now(); st.readIds = []; }
      res.writeHead(204); return res.end();
    }
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const at = (dayOffset, h, m) => new Date(today.getTime() - dayOffset * 864e5 + (h * 60 + m) * 60_000).toISOString();
    const base = (id, kind, t, detail) => ({ id, kind, farmId: farm, farmName: 'مزرعه نمونه', at: t, receivedAt: t, detail });
    const items = (inventory.owner ? [
      base('alert:6', 'alert', at(0, 6, 20), { pond: '6', oxygen: 3.4, threshold: 4.5, actionAt: at(0, 6, 24), last: null, by: 'علی رضایی' }),
      base('day:1', 'day', at(1, 21, 31), { day: '', by: 'علی رضایی', missing: [{ task: 'evening', ponds: ['8'] }, { task: 'meal-4', ponds: ['5', '6'] }] }),
      base('report:1', 'report', at(1, 11, 26), { by: 'علی رضایی', entity: 'mortalities', pond: '3', resolution: null }),
      base('alert:3', 'alert', at(1, 6, 15), { pond: '3', oxygen: 2.8, threshold: 4, actionAt: at(1, 6, 18), last: { at: at(1, 6, 48), oxygen: 3.6 }, by: 'علی رضایی' }),
      base('day:2', 'day', at(2, 21, 45), { day: '', by: 'علی رضایی', missing: [] }),
    ] : [
      base('alert:5', 'alert', at(0, 5, 50), { pond: '5', oxygen: 3.1, threshold: 4, actionAt: at(0, 5, 53), last: null, by: 'رضا احمدی' }),
    ]).map((i) => ({ ...i, read: Date.parse(i.receivedAt) <= st.readBefore || st.readIds.includes(i.id) || (i.id !== 'alert:6' && i.id !== 'alert:5' && !st.touched) }));
    return json(res, 200, { items, unread: items.filter((i) => !i.read).length, prefs: st.prefs });
  }
  // Boards م۷ and م۱۱: verified consultants and this farm's requests, in the states the boards show. A GET of
  // /__consult/expired switches Sadeghi's accepted request to a missed payment (م۱۱-۲).
  if (url.startsWith('/__consult/')) { inventory.consult = null; inventory.consultState = url.slice(11); return json(res, 200, {}); }
  const consultRoute = /^\/me\/farms\/[^/]+\/(consultants|consult-requests|consult-payments|consult-invites)(?:\/([^/]+))?(?:\/([a-z]+))?$/.exec(url.split('?')[0]);
  if (consultRoute) {
    const [, kind, id, action] = consultRoute;
    const now = Date.now(), iso = (ms) => new Date(ms).toISOString(), day = 864e5, months = (t, m) => { const d = new Date(t); d.setMonth(d.getMonth() + m); return d.getTime(); };
    const person = (n, fullName, specialty, city, years, fee, capacity, used, acceptsExtra, extra = {}) => ({
      id: ids(60 + n), fullName, specialty, topics: [], city, years, bio: null, fee, capacity, used, free: Math.max(0, capacity - used), acceptsExtra,
      watched: false, farms: 11, activeFarms: 2, ponds: 46, since: '2025-04-10T08:00:00Z', responseHours: 9, history: [], ...extra });
    const c = inventory.consult ??= (() => {
      const people = {
        sadeghi: person(1, 'محمد صادقی', 'کیفیت آب و بیماری', 'بوشهر', 14, 2500000, 10, 6, false),
        kazemi: person(2, 'نرگس کاظمی', 'تغذیه و رشد', 'هرمزگان', 9, 2000000, 8, 8, true),
        moradi: person(3, 'حسین مرادی', 'کیفیت آب', 'خوزستان', 20, 3000000, 12, 12, false),
        nouri: person(4, 'سارا نوری', 'کیفیت آب و تغذیه', 'بوشهر', 11, 2000000, 6, 6, false),
        fallahi: person(5, 'مهدی فلاحی', 'تغذیه و رشد', 'بوشهر', 8, 2200000, 10, 4, false),
        sharifi: person(6, 'لیلا شریفی', 'تغذیه و رشد', 'دیلم', 7, 1900000, 8, 4, false),
      };
      const pond = (n) => ids(10 + n);
      const req = (n, k, ponds, status, extra) => ({
        id: ids(80 + n), consultantId: k.id, kind: 'new', renews: null, pondIds: ponds.map(pond), ponds: ponds.map(String), months: 3,
        sections: ['water', 'feed', 'mortality', 'biometry'], message: null, fee: k.fee, status, sentAt: iso(now - 2 * day), respondedAt: null,
        declineReason: null, payBy: null, startsAt: null, endsAt: null, endedAt: null,
        consultant: { fullName: k.fullName, specialty: k.specialty, city: k.city, fee: k.fee }, payments: [], suggestions: [], ...extra });
      const start = now - 40 * day, accepted = now - 3600e3, expired = inventory.consultState === 'expired';
      const nouri = req(1, people.nouri, [3, 6], 'active', { sentAt: iso(start - day), respondedAt: iso(start - 20 * 3600e3), startsAt: iso(start), endsAt: iso(months(start, 3)) });
      nouri.payments = [1, 2, 3].map((m) => ({ id: ids(90 + m), requestId: nouri.id, month: m, amount: 4000000,
        periodFrom: m < 3 ? iso(months(start, m - 1)) : null, periodTo: m < 3 ? iso(months(start, m)) : null, dueAt: iso(months(start, m - 1)),
        paidAt: m < 3 ? iso(months(start, m - 1) + (m === 1 ? 0 : -2 * 3600e3)) : null, tracking: m < 3 ? ['457902618', '458117340'][m - 1] : null, status: m < 3 ? 'paid' : 'due' }));
      const sadeghi = req(2, people.sadeghi, [1, 2, 4, 5], expired ? 'payment_expired' : 'accepted', {
        sentAt: iso(accepted - 23.5 * 3600e3), respondedAt: iso(accepted), payBy: iso(expired ? now - 3600e3 : accepted + 48 * 3600e3) });
      sadeghi.payments = [{ id: ids(95), requestId: sadeghi.id, month: 1, amount: 10000000, periodFrom: null, periodTo: null, dueAt: sadeghi.payBy, paidAt: null, tracking: null, status: expired ? 'cancelled' : 'due' }];
      const kazemi = req(3, people.kazemi, [1, 2, 4, 5], 'declined', { kind: 'extra', respondedAt: iso(now - 5 * 3600e3), declineReason: 'این ماه ظرفیت اضافه ندارم',
        suggestions: [people.fallahi, people.sharifi] });
      const moradi = req(4, people.moradi, [7], 'no_response', { months: 1, sentAt: iso(now - 4 * day), suggestions: [people.sadeghi] });
      return { people, requests: inventory.consultState === 'fresh' ? [nouri] : [nouri, sadeghi, kazemi, moradi] };
    })();
    const all = Object.values(c.people);
    if (kind === 'consult-invites') { res.writeHead(204); return res.end(); }
    if (kind === 'consultants') {
      const k = all.find((x) => x.id === id);
      if (id && action === 'watch') { if (k) k.watched = true; res.writeHead(204); return res.end(); }
      if (id) return k ? json(res, 200, k) : json(res, 404, {});
      const rank = (x) => (x.free > 0 ? 0 : x.acceptsExtra ? 1 : 2);
      return json(res, 200, { items: [c.people.sadeghi, c.people.kazemi, c.people.moradi, c.people.nouri].sort((a, b) => rank(a) - rank(b) || b.free - a.free) });
    }
    if (kind === 'consult-payments' && action === 'pay') {
      const r = c.requests.find((x) => x.payments.some((p) => p.id === id));
      const p = r?.payments.find((q) => q.id === id);
      if (!r || !p || p.status !== 'due') return json(res, 409, { code: 'not_due' });
      if (p.month === 1) { r.status = 'active'; r.startsAt = iso(now); r.endsAt = r.months ? iso(months(now, r.months)) : null; }
      const from = Date.parse(r.startsAt);
      Object.assign(p, { status: 'paid', paidAt: iso(now), tracking: '458221907', periodFrom: iso(months(from, p.month - 1)), periodTo: iso(months(from, p.month)) });
      if (!r.months || p.month < r.months) r.payments.push({ ...p, id: ids(100 + r.payments.length + c.requests.length * 10), month: p.month + 1, status: 'due', paidAt: null, tracking: null, periodFrom: null, periodTo: null, dueAt: iso(months(from, p.month)) });
      return json(res, 201, { tracking: p.tracking });
    }
    if (kind === 'consult-requests' && id && (action === 'cancel' || action === 'end')) {
      const r = c.requests.find((x) => x.id === id);
      if (r) { r.status = action === 'cancel' ? 'cancelled' : 'ended'; r.endedAt = iso(now); r.payments.forEach((p) => { if (p.status === 'due') p.status = 'cancelled'; }); }
      c.requests.filter((x) => x.renews === id && ['pending', 'accepted'].includes(x.status)).forEach((x) => { x.status = 'cancelled'; });
      res.writeHead(204); return res.end();
    }
    if (kind === 'consult-requests' && req.method === 'POST') {
      const k = all.find((x) => x.id === body.consultantId);
      const r = { id: ids(200 + c.requests.length), consultantId: k.id, kind: body.kind, renews: body.renews ?? null, pondIds: body.pondIds,
        ponds: body.pondIds.map((p) => String(Number(p.slice(-12)) - 10)), months: body.months, sections: body.sections, message: body.message ?? null,
        fee: k.fee, status: 'pending', sentAt: iso(now), respondedAt: null, declineReason: null, payBy: null, startsAt: null, endsAt: null, endedAt: null,
        consultant: { fullName: k.fullName, specialty: k.specialty, city: k.city, fee: k.fee }, payments: [], suggestions: [] };
      c.requests.unshift(r);
      return json(res, 201, { id: r.id });
    }
    if (kind === 'consult-requests') return json(res, 200, { requests: c.requests });
  }
  // Boards م۱۲-۱ to م۱۲-۵: past Excel imports and new ones. A GET of /__history/empty starts with none.
  if (url.startsWith('/__history/')) { inventory.history = url.slice(11) === 'empty' ? [] : null; return json(res, 200, {}); }
  const histRoute = /^\/me\/farms\/[^/]+\/history-imports(?:\/([^/]+))?(?:\/([a-z]+))?$/.exec(url.split('?')[0]);
  if (histRoute) {
    const [, id, action] = histRoute;
    const now = Date.now(), iso = (ms) => new Date(ms).toISOString(), day = 864e5;
    const zero = { ponds: 0, cycles: 0, feeding: 0, water: 0, biometry: 0, harvest: 0, stock: 0 };
    const problem = (n, where, value, issue, suggestion, draft) => ({ id: 'seed:' + n, sheet: 'انبار', row: n, where, value, issue, suggestion, draft });
    const stockRec = (kg) => ({ kind: 'stock', pondId: null, date: '2025-10-23', data: { item: 'خوراک ۲', kg } });
    inventory.history ??= [
      { id: ids(300), fileName: 'دفتر مزرعه ۱۴۰۴', fileKind: 'xlsx', sheets: 4, sizeBytes: 3_100_000, rowsOk: 2737, rowsWarn: 3, rowsSkipped: 52,
        createdAt: iso(now - day), revertedAt: null, years: ['1404'], records: [],
        counts: { ponds: 8, cycles: 9, feeding: 1412, water: 1086, biometry: 96, harvest: 23, stock: 117 },
        problems: [
          problem(70, 'انبار، سطر ۷۰', '۱۴۴۰/۰۸/۰۱', 'تاریخ ناممکن', '۱۴۰۴/۰۸/۰۱', { type: 'date', records: [stockRec(40)] }),
          problem(11, 'انبار، سطر ۱۱', '«۱۲۵-»', 'عدد به شکل متن', 'منفی ۱۲۵ کیلو', { type: 'number', records: [stockRec(0)], target: { rec: 0, key: 'kg' } }),
          problem(81, 'انبار، سطر ۸۱', '«دو کیسه»', 'عدد خوانده نشد', null, { type: 'number', records: [stockRec(0)], target: { rec: 0, key: 'kg' } }),
          problem(92, 'انبار، سطر ۹۲', '۱۴۰۴/۱۳/۰۲', 'تاریخ ناممکن', null, { type: 'date', records: [stockRec(35)] }),
          problem(97, 'انبار، سطر ۹۷', '—', 'تاریخ خالی', null, { type: 'date', records: [stockRec(38)] }),
          problem(103, 'انبار، سطر ۱۰۳', '«۴۰٫۵-»', 'عدد به شکل متن', 'منفی ۴۰٫۵ کیلو', { type: 'number', records: [stockRec(0)], target: { rec: 0, key: 'kg' } }),
        ] },
      { id: ids(301), fileName: 'انبار ۱۴۰۳', fileKind: 'xlsx', sheets: 1, sizeBytes: 410_000, rowsOk: 410, rowsWarn: 0, rowsSkipped: 0,
        createdAt: iso(now - 5 * day), revertedAt: iso(now - 4 * day), years: [], records: [], counts: zero, problems: [] },
    ];
    const h = inventory.history;
    const out = (x) => ({ ...x, records: undefined, undoUntil: iso(Date.parse(x.createdAt) + 7 * day),
      canUndo: !x.revertedAt && Date.parse(x.createdAt) > now - 7 * day });
    const count = (x, recs) => {
      const c = x.counts;
      const ponds = new Set(x.records.map((r) => r.pondId).filter(Boolean));
      for (const r of recs) c[r.kind === 'feeding' ? 'feeding' : r.kind === 'cycle' ? 'cycles' : r.kind] += 1;
      x.records.push(...recs);
      recs.forEach((r) => r.pondId && ponds.add(r.pondId));
      c.ponds = Math.max(c.ponds, ponds.size);
      const ys = new Set(x.records.filter((r) => r.kind === 'cycle').map((r) => new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', timeZone: 'UTC' }).format(new Date(r.data.stockedOn)).replace(/\D/g, '')));
      if (ys.size) x.years = [...ys].sort();
    };
    if (id === 'link') { res.writeHead(204); return res.end(); }
    if (!id && req.method === 'POST') {
      const x = { id: ids(310 + h.length), fileName: body.fileName, fileKind: body.fileKind, sheets: body.sheets, sizeBytes: body.sizeBytes,
        rowsOk: body.rowsOk, rowsWarn: body.rowsWarn, rowsSkipped: body.rowsSkipped, problems: body.problems, createdAt: iso(now), revertedAt: null,
        years: [], records: [], counts: { ...zero } };
      count(x, body.records);
      h.unshift(x);
      return json(res, 201, out(x));
    }
    if (!id) return json(res, 200, { items: h.map(out) });
    const x = h.find((y) => y.id === id);
    if (!x) return json(res, 404, {});
    if (action === 'revert') {
      if (x.revertedAt) return json(res, 409, { error: 'reverted' });
      x.revertedAt = iso(now); x.records = []; x.counts = { ...zero };
      return json(res, 200, out(x));
    }
    if (action === 'fix') { x.problems = body.problems; x.rowsOk += body.rowsOk; count(x, body.records); return json(res, 200, out(x)); }
    if (action === 'cycles') {
      const cycles = x.records.filter((r) => r.kind === 'cycle');
      const within = (r, c) => r.pondId === c.pondId && r.date >= c.data.stockedOn && r.date <= (c.data.endedOn ?? '9999');
      const items = cycles.length ? cycles.map((c) => ({ pondId: c.pondId, pond: String(Number(c.pondId.slice(-12)) - 10), stockedOn: c.data.stockedOn, endedOn: c.data.endedOn,
        stockedCount: c.data.stockedCount, feedKg: x.records.filter((r) => r.kind === 'feeding' && within(r, c)).reduce((a, r) => a + r.data.kg, 0),
        lastG: x.records.filter((r) => r.kind === 'biometry' && within(r, c)).map((r) => r.data.avgG).pop() ?? null,
        harvestKg: x.records.filter((r) => r.kind === 'harvest' && within(r, c)).reduce((a, r) => a + r.data.kg, 0) }))
        : [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ pondId: ids(10 + n), pond: String(n), stockedOn: '2025-04-21', endedOn: '2025-09-23', stockedCount: n === 5 ? null : 250000,
          feedKg: 4120 + n * 35, lastG: 18.5 + n / 10, harvestKg: 1250 + n * 40 }));
      return json(res, 200, { items });
    }
    return json(res, 200, out(x));
  }
  if (url === '/me/profile') { inventory[inventory.owner ? 'ownerName' : 'fullName'] = String(body.fullName ?? '').trim(); return json(res, 200, { fullName: inventory.fullName }); }
  if (url === '/auth/mobile/request') {
    if (/0000000[12]$/.test(String(body.mobile ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, ''))) return json(res, 409, { code: 'mobile_taken' });
    inventory.newMobile = '+98' + String(body.mobile ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '').replace(/^0/, '');
    return json(res, 200, { challengeId: 'mobile', resendIn: 45 });
  }
  if (url === '/auth/mobile/verify') {
    if (body.code !== '24680') return json(res, 400, { code: 'otp_wrong' });
    inventory.mobile = inventory.newMobile;
    return json(res, 200, { mobile: inventory.mobile });
  }
  if (url === '/me' && inventory.owner)
    return json(res, 200, {
      user: { id: user, mobile: '+989120000002', fullName: inventory.ownerName || 'حسین کریمی' },
      farms: [{ id: farm, name: 'مزرعه نمونه', pondCount: 8, role: 'owner', joinedAt: '2025-02-10T08:00:00Z' }],
    });
  if (url === '/me/farms/' + farm + '/staff' && req.method === 'POST') {
    if (inventory.invited.some((m) => m.mobile === body.mobile && !m.revokedAt)) return json(res, 409, { code: 'already_member' });
    const id = 'invited-' + (inventory.invited.length + 1);
    inventory.invited.push({ id, name: body.name ?? null, role: body.role, hasStorekeeperRole: !!body.storekeeper, mobile: body.mobile,
      revokedAt: null, lastReceivedAt: null, device: null, queued: null, signedIn: false });
    return json(res, 201, { id, status: 'invited', sms: true });
  }
  // م۶: three records from امیر نادری's phone reached the server two days after his access was revoked.
  if (url === '/me/farms/' + farm + '/review') return json(res, 200, inventory.held.filter((h) => !h.decision));
  if (url === '/me/farms/' + farm + '/review/approve-all') {
    const waiting = inventory.held.filter((h) => !h.decision);
    for (const h of waiting) h.decision = 'approved';
    return json(res, 201, { approved: waiting.length, failed: [] });
  }
  const reviewAct = /^\/me\/farms\/[^/]+\/review\/([^/]+)\/([^/]+)\/(approve|dismiss)$/.exec(url);
  if (reviewAct) {
    const h = inventory.held.find((x) => x.userId === reviewAct[1] && x.opId === reviewAct[2] && !x.decision);
    if (!h) return json(res, 404, { code: 'not_found' });
    h.decision = reviewAct[3];
    res.writeHead(204);
    return res.end();
  }
  const staffAct = /^\/me\/farms\/[^/]+\/staff\/([^/]+)\/(invite|revoke)$/.exec(url);
  if (staffAct) {
    const m = inventory.invited.find((x) => x.id === staffAct[1]);
    if (!m) return json(res, 404, {});
    if (staffAct[2] === 'revoke') m.revokedAt = new Date().toISOString();
    return json(res, 200, staffAct[2] === 'revoke' ? { revokedAt: m.revokedAt } : { sms: true });
  }
  if (url === '/me/farms/' + farm + '/staff')
    return json(res, 200, [{ id: user, name: 'علی رضایی', role: 'farm_expert', mobile: null, revokedAt: null, lastReceivedAt: inventory.lastPush ?? null, device: 'وب', queued: inventory.queued ?? null, signedIn: true }, ...inventory.invited]);
  const repRoute = /^\/me\/farms\/[^/]+\/cycle-reports(?:\/([^/]+)\/records)?$/.exec(url.split('?')[0]);
  if (repRoute) {
    // ع۴ sample: the four cycles closed in 1405 on board ع۴-۳, and pond 7's cycle before.
    const growth = [[15, 2.1], [30, 5.2], [45, 8.4], [60, 12], [75, 15.5], [90, 18.6]].map(([day, v]) => ({ day, v }));
    const c = (n, id, from, to, days, kgv, s, g, f, feed, year, prev, fk = null) => ({ cycleId: ids(300 + id), pondId: ids(10 + n), pond: String(n), stockedOn: from, closedOn: to, finalOn: to,
      days, year, stockedCount: 180000, harvestKg: kgv, feedKg: feed, survival: s, avgG: g, fcr: f, growth: [...growth, { day: days, v: g }],
      alive: [{ day: 1, v: 100 }, { day: 33, v: 92 }, { day: 66, v: 84 }, { day: days, v: s }], previous: prev, forecast: fk && { kg: fk, daysBefore: 10 } });
    const cycles = [
      c(7, 1, '2026-05-10', '2026-08-19', 101, 2786, 72, 21.5, 1.4, 3900, 1405, { survival: 66, fcr: 1.52 }, 2700),
      c(6, 2, '2026-05-15', '2026-08-24', 101, 2610, 68, 20.8, 1.51, 3941, 1405, null, 2740),
      c(3, 3, '2026-04-30', '2026-08-06', 98, 2240, 70, 20.1, 1.49, 3338, 1405, null, 2195),
      c(1, 4, '2026-04-30', '2026-08-09', 101, 2300, 71, 20.5, 1.47, 3381, 1405, null, 2392),
      c(7, 5, '2025-05-12', '2025-08-25', 105, 2390, 66, 20.2, 1.52, 3633, 1404, null),
    ];
    if (repRoute[1]) return json(res, 200, [{ day: '2026-05-11', at: '2026-05-11T06:10:00+03:30', kind: 'water', value: 'اکسیژن 5.2 | دما 28', by: 'علی رضایی', edited: false },
      { day: '2026-05-11', at: '2026-05-11T08:00:00+03:30', kind: 'feed', value: 'وعده 1 | 1.5 کیلو', by: 'علی رضایی', edited: true }]);
    return json(res, 200, { farm: 'مزرعه نمونه', today: new Date().toISOString().slice(0, 10), cycles, averages: { 1405: { survival: 70, fcr: 1.48 }, 1404: { survival: 66, fcr: 1.52 } } });
  }
  const subRoute = /^\/me\/farms\/[^/]+\/subscription(?:\/([0-9-]+)\/payment)?$/.exec(url.split('?')[0]);
  if (subRoute) {
    // ع۳ sample: this month so far, last month unpaid and past due, the two before paid (board numbers).
    const D = 86400000, iso = (t) => new Date(t).toISOString().slice(0, 10);
    const fa = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    const pp = (d) => Object.fromEntries(fa.formatToParts(new Date(d + 'T00:00:00Z')).map((x) => [x.type, Number(x.value)]));
    const month = (d) => { const s0 = Date.parse(d) - (pp(d).day - 1) * D; let e = s0 + 28 * D; while (pp(iso(e + D)).day !== 1) e += D; const p = pp(d); return { key: p.year + '-' + String(p.month).padStart(2, '0'), from: iso(s0), to: iso(e) }; };
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());
    const ms = [month(today)]; for (let i = 0; i < 3; i++) ms.push(month(iso(Date.parse(ms.at(-1).from) - D)));
    const sub = inventory.sub ?? (inventory.sub = { [ms[2].key]: { tracking: '772019', paidOn: iso(Date.parse(ms[2].to) + 3 * D), confirmedAt: 'x' }, [ms[3].key]: { tracking: '761554', paidOn: iso(Date.parse(ms[3].to) + 4 * D), confirmedAt: 'x' } });
    if (subRoute[1] && req.method === 'POST') {
      sub[subRoute[1]] = { tracking: body.tracking, paidOn: body.paidOn, confirmedAt: null };
    }
    const ponds = (n, partial) => Array.from({ length: n }, (_, i) => ({ pondId: ids(11 + i), label: String(i + 1), days: 30, from: null, to: null }))
      .map((p) => (partial && p.label === '7' ? { ...p, days: 24, from: iso(Date.parse(partial) + 6 * D) } : p));
    const bill = (m, n, partial, pondDays) => {
      const issuedOn = iso(Date.parse(m.to) + D), dueOn = iso(Date.parse(issuedOn) + 9 * D), current = m.to >= today, pay = sub[m.key];
      const list = n === 8 ? [...ponds(6), ...ponds(8, partial).slice(6)] : ponds(n);
      return { month: m.key, from: m.from, to: m.to, current, active: n, pondDays, amount: n * 500000, issuedOn, dueOn, ponds: list,
        status: current ? 'current' : pay?.confirmedAt ? 'paid' : pay ? 'waiting' : today > dueOn ? 'overdue' : 'due',
        payment: pay ? { tracking: pay.tracking, paidOn: pay.paidOn, submittedAt: pay.paidOn, confirmedAt: pay.confirmedAt } : null };
    };
    return json(res, 200, { price: 500000, account: { sheba: 'IR** **** **** **** 0000', holder: 'شرکت آبزیار' }, today,
      bills: [bill(ms[0], 8, ms[0].from, 154), bill(ms[1], 8, ms[1].from, 234), bill(ms[2], 7, null, 204), bill(ms[3], 6, null, 41)] });
  }
  if (url === '/me/farms/' + farm + '/alert-history' && req.method === 'GET') {
    // م۹ sample: the board's four alerts, placed on today, yesterday and a fortnight ago in farm time.
    const at = (back, hm) => new Date(Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date(Date.now() - back * 86400000)) + 'T' + hm + ':00+03:30')).toISOString();
    const row = (x) => ({ pondId: null, pond: null, value: null, threshold: null, own: false, actionAt: null, by: null, recheck: null, open: false, note: false, until: null, ...x });
    return json(res, 200, [
      row({ id: 'o1', kind: 'oxygen', pondId: ids(13), pond: '3', at: at(0, '06:15'), value: 2.8, threshold: 4, actionAt: at(0, '06:18'), by: 'علی رضایی', recheck: { at: at(0, '06:48'), oxygen: 3.6 }, open: true }),
      row({ id: 'm1', kind: 'mortality', pondId: ids(12), pond: '2', at: at(1, '17:20'), value: 120, threshold: 40, note: true }),
      row({ id: 's1', kind: 'sync', at: at(1, '09:10'), until: at(1, '14:10'), by: 'علی رضایی' }),
      row({ id: 'o2', kind: 'oxygen', pondId: ids(16), pond: '6', at: at(16, '05:50'), value: 4.2, threshold: 4.5, own: true, actionAt: at(16, '05:55'), by: 'علی رضایی' }),
    ]);
  }
  if (url === '/me/farms/' + farm + '/oxygen-alerts' && req.method === 'GET')
    return json(res, 200, [...inventory.alerts.values()].sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1)));
  if (url === '/me')
    return json(res, 200, {
      user: { id: user, mobile: inventory.mobile ?? '+989120000001', fullName: inventory.fullName || 'علی رضایی' },
      farms: [
        { id: farm, name: 'مزرعه نمونه', pondCount: 8, role: 'farm_expert', joinedAt: '2026-03-21T08:00:00Z', invitedBy: 'حسین کریمی' },
        { id: second, name: 'مزرعه دوم', pondCount: 4, role: 'farm_expert' },
      ],
    });
  // Boards م۳-۱ to م۳-۳: one pond over a span. Stocked 44 days ago, 200,000 shrimp, the sample numbers of the boards.
  const reportRoute = /^\/me\/farms\/([^/]+)\/(reports|corrections|records\/(\w+)\/([^/]+)\/history)(?:\/([^/]+)\/keep)?$/.exec(url);
  if (reportRoute) {
    if (reportRoute[1] !== farm) return json(res, 403, {});
    const [, , what, , historyId, keepId] = reportRoute;
    if (!inventory.reports.length && !inventory.reportsSeeded) {
      inventory.reportsSeeded = true;
      const sent = new Date(Date.now() - 4 * 60_000).toISOString();
      inventory.reports.push({ id: ids(96), entity: 'mortalities', recordId: ids(95), proposed: { count: 5 }, note: 'یک صفر اضافه', sentAt: sent, receivedAt: sent, resolution: null, resolvedAt: null, resolvedBy: null });
    }
    if (keepId) {
      const r = inventory.reports.find((x) => x.id === keepId && !x.resolution);
      if (!inventory.owner) return json(res, 403, {});
      if (!r) return json(res, 404, {});
      Object.assign(r, { resolution: 'kept', resolvedAt: new Date().toISOString(), resolvedBy: 'حسین کریمی' });
      return json(res, 200, { id: r.id, resolution: 'kept' });
    }
    if (historyId) {
      const r = inventory.fixed.get(historyId);
      if (!r) return json(res, 404, {});
      const first = { version: 1, values: r.history[0]?.before ?? r.values, by: r.actor, at: r.at, reason: null, kind: 'recorded' };
      return json(res, 200, { entity: r.kind, version: r.version, deadline: deadlineOf(r.receivedAt), receivedAt: r.receivedAt,
        versions: [first, ...r.history.map((h) => ({ version: h.version, values: h.after, by: 'حسین کریمی', at: h.at, reason: h.reason, kind: 'corrected' }))].reverse() });
    }
    if (what === 'corrections') {
      if (!inventory.owner) return json(res, 403, {});
      const r = inventory.fixed.get(body.recordId);
      if (!r) return json(res, 404, {});
      if (Date.now() > Date.parse(deadlineOf(r.receivedAt))) return json(res, 200, { opId: ids(99), status: 'rejected', reason: 'edit_window_passed' });
      if (body.baseVersion !== r.version) return json(res, 200, { opId: ids(99), status: 'conflict', version: r.version });
      const before = { ...r.values };
      Object.assign(r.values, body.data);
      r.version += 1;
      r.history.push({ version: r.version, before, after: { ...r.values }, reason: body.reason, at: new Date().toISOString() });
      const rep = inventory.reports.find((x) => x.id === body.reportId);
      if (rep) Object.assign(rep, { resolution: 'corrected', resolvedAt: new Date().toISOString(), resolvedBy: 'حسین کریمی' });
      return json(res, 200, { opId: ids(99), status: 'applied', version: r.version });
    }
    if (req.method === 'POST') {
      const r = inventory.fixed.get(body.recordId) ?? [...inventory.dayRecords.values()].find((x) => x.recordId === body.recordId);
      if (!r) return json(res, 404, {});
      if (!inventory.reports.some((x) => x.id === body.id))
        inventory.reports.unshift({ id: body.id, entity: body.entity, recordId: body.recordId, proposed: body.proposed ?? null, note: body.note, sentAt: body.occurredAt, receivedAt: new Date().toISOString(), resolution: null, resolvedAt: null, resolvedBy: null, mine: true });
      return json(res, 200, { id: body.id, receivedAt: new Date().toISOString() });
    }
    const snake = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase()), x]));
    return json(res, 200, inventory.reports.flatMap((x) => {
      const r = inventory.fixed.get(x.recordId);
      const own = !r && [...inventory.dayRecords.values()].find((d) => d.recordId === x.recordId);
      if (!r && !own) return [];
      const rec = r ?? { kind: own.entity, pond: String(Number(own.data.pondId.slice(-3)) - 10), at: own.occurredAt, receivedAt: own.occurredAt, version: 1, actor: 'علی رضایی', values: own.data };
      return [{ ...x, author: 'علی رضایی', mine: !inventory.owner, pond: rec.pond, version: rec.version, record: snake(rec.values), actor: rec.actor,
        recordAt: rec.at, recordReceivedAt: rec.receivedAt, deadline: deadlineOf(rec.receivedAt) }];
    }));
  }
  // ک: the workbook feed sheet (PR 7) on sample data, computed with the domain's own formulas.
  const sheetRoute = /^\/me\/farms\/([^/]+)\/cycles\/([^/]+)\/feed-sheet$/.exec(url);
  if (sheetRoute) {
    if (sheetRoute[1] !== farm) return json(res, 403, {});
    const cycleId = sheetRoute[2];
    const n = [...inventory.cycles].find(([, c]) => c.id === cycleId)?.[0];
    if (n == null) return json(res, 404, {});
    const { feedSheet, nextSuggestedKg } = require('../../../packages/domain/src/feed-sheet.ts');
    inventory.sheetInputs ??= new Map();
    const inputs = inventory.sheetInputs.get(cycleId) ?? [];
    if (req.method === 'PUT') {
      const { day, ...set } = body;
      inventory.sheetInputs.set(cycleId, [...inputs.filter((i) => i.d !== day), { d: day, by: 'مریم احمدی', ...set }].sort((a, b) => (a.d < b.d ? -1 : 1)));
      return json(res, 200, {});
    }
    const count = inventory.cycles.get(n).stockedCount ?? 100000, total = 45;
    const day0 = Date.now() - (total - 1) * 86400000, byDay = new Map(inputs.map((i) => [i.d, i]));
    const sheets = require('../../../packages/domain/src/fixtures/noyan-feed-sheet.json');
    const fed = Object.values(sheets).filter((v) => v.length >= 45 && v[0][0].biometryG != null && v[10][0].feedKg != null);
    const sample = fed[(n - 1) % fed.length];
    let feedingFcr = 1.2, fcr = 1.4, pct = null;
    const rows = [], dates = [];
    for (let i = 0; i < total; i++) {
      const d = dayAt(day0 + i * 86400000), set = byDay.get(d);
      if (set?.feedingFcr != null) feedingFcr = set.feedingFcr;
      if (set?.fcr != null) fcr = set.fcr;
      if (set?.feedingPct != null) pct = set.feedingPct;
      dates.push(d);
      // Fed amounts and biometry of a real pond (the Noyan workbook, first 45 days, scaled per pond),
      // so «انحراف» stays near 100% as a farm's does.
      const real = sample[i][0];
      rows.push({ feedKg: i === total - 1 ? 0 : Math.round((real.feedKg ?? 0) * (0.75 + 0.06 * n) * 2) / 2, feedingFcr: set?.feedingFcr ?? real.feedingFcr ?? feedingFcr,
        fcr: set?.fcr ?? real.fcr ?? null, feedingPct: pct ?? real.feedingPct ?? null, removedKgToDate: real.removedKgToDate ?? 0,
        biometryG: real.biometryG ?? null,
        nextWeightG: set?.nextWeightG ?? null, targetGainG: set?.targetGainG ?? null, targetDays: set?.targetDays ?? null });
    }
    const days = feedSheet(rows).map((r, i) => ({ ...r, date: dates[i] }));
    return json(res, 200, { cycleId, pondId: ids(10 + n), pond: String(n), stockedOn: dates[0], stockedCount: count, days,
      tomorrowKg: nextSuggestedKg(days, pct), inputs });
  }
  const summary = /^\/me\/farms\/([^/]+)\/ponds\/([^/?]+)\/summary(?:\?(.*))?$/.exec(url);
  if (summary) {
    if (summary[1] !== farm) return json(res, 403, {});
    const q = new URL(req.url, 'http://localhost').searchParams, pondId = summary[2], n = Number(pondId.slice(-3)) - 10;
    const today = dayAt(Date.now()), stockedOn = dayAt(Date.now() - 44 * 86400000);
    const shift = (d, k) => new Date(Date.parse(d) + k * 86400000).toISOString().slice(0, 10);
    const pond = { label: String(n), areaM2: 2500, threshold: 4 };
    if (n === 7 || n < 1 || n > 8) return json(res, 200, { day: today, range: '7', pond, cycle: null, biometry: null, survival: null, feedTotalKg: 0, harvestKg: 0, days: [], records: [] });
    const custom = /^\d{4}-\d{2}-\d{2}$/.test(q.get('from') ?? '') && /^\d{4}-\d{2}-\d{2}$/.test(q.get('to') ?? '') && q.get('from') <= q.get('to');
    const range = custom ? 'custom' : ['30', 'cycle'].includes(q.get('range')) ? q.get('range') : '7';
    const clamp = (d) => (d < stockedOn ? stockedOn : d > today ? today : d);
    const from = custom ? clamp(q.get('from')) : range === 'cycle' ? stockedOn : clamp(shift(today, range === '30' ? -29 : -6));
    const to = custom ? clamp(q.get('to')) : today;
    const live = [...inventory.dayRecords.values()].filter((r) => r.farmId === farm && r.data.pondId === pondId);
    const wave = (i, a, b) => Math.round((a + b * Math.sin(i * 1.7) ) * 10) / 10;
    const days = [], records = [];
    for (let d = from, i = 0; d <= to; d = shift(d, 1), i++) {
      const own = live.filter((r) => r.data.localDate === d);
      const sample = d !== today;
      const water = (slot) => own.filter((r) => r.entity === 'water_readings' && r.data.slot === slot).at(-1)?.data.oxygenMgL ?? (sample ? wave(i, slot === 'morning' ? 5.1 : 5.6, 0.2) : null);
      const fed = own.filter((r) => r.entity === 'feedings').reduce((t, r) => t + (r.data.feedKg ?? 0), 0);
      days.push({ day: d, morning: water('morning'), evening: water('evening'), feedKg: sample ? 22 + (i % 5) * 0.6 : fed });
      for (const r of own) records.push({ id: r.recordId, kind: r.entity, at: r.occurredAt, receivedAt: r.receivedAt ?? r.occurredAt, version: 1, actor: 'علی رضایی', data: r.data });
      const at = (h, m) => new Date(d + 'T' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':00+03:30').toISOString();
      // Pond 3 of the boards this morning: oxygen 2.8 at 6:15, the aerator on at 6:18 and a re-measure of 3.6 at 6:48.
      if (!sample && n === 3 && !own.length) {
        days.at(-1).morning = 2.8;
        days.at(-1).feedKg = 12;
        records.push(
          { id: 'w' + d, kind: 'water_readings', at: at(6, 15), receivedAt: at(6, 32), version: 1, actor: 'علی رضایی', data: { slot: 'morning', oxygenMgL: 2.8, tempC: 28.4 } },
          { id: 'a' + d, kind: 'aerator', at: at(6, 18), receivedAt: null, version: 1, actor: 'علی رضایی', data: {} },
          { id: 'r' + d, kind: 'recheck', at: at(6, 48), receivedAt: null, version: 1, actor: 'علی رضایی', data: { oxygenMgL: 3.6 } },
        );
      }
      if (!sample) continue;
      records.push({ id: 'w' + d, kind: 'water_readings', at: at(6, 15), receivedAt: at(6, 32), version: 1, actor: 'علی رضایی', data: { slot: 'morning', oxygenMgL: days.at(-1).morning, tempC: 28.2 } });
      [[1, 7, 4], [2, 11, 4], [3, 15, 2], [4, 19, 6]].forEach(([meal, h, m]) => {
        const late = meal === 2 && d === shift(today, -1);
        records.push({ id: 'f' + meal + d, kind: 'feedings', at: at(h, m), receivedAt: late ? new Date(today + 'T08:02:00+03:30').toISOString() : at(h, m + 3), version: 1, actor: 'علی رضایی', data: { meal, feedKg: 6 } });
      });
    }
    for (const r of inventory.fixed.values())
      if (r.pond === String(n) && dayAt(Date.parse(r.at)) >= from && dayAt(Date.parse(r.at)) <= to)
        records.push({ id: r.id, kind: r.kind, at: r.at, receivedAt: r.receivedAt, version: r.version, actor: r.actor, data: { ...r.values } });
    for (const r of records) r.deadline = r.receivedAt ? deadlineOf(r.receivedAt) : null;
    records.sort((a, b) => (a.at < b.at ? 1 : -1));
    return json(res, 200, {
      day: today, range, pond, cycle: { id: ids(20 + n), stockedOn, stockedCount: 200000 },
      biometry: { day: shift(today, -3), avgWeightG: 12.4 }, survival: { day: shift(today, -10), pct: 75, method: 'cast_net' },
      feedTotalKg: 2455, harvestKg: 0, facts: { stockedBiomassKg: 0, harvests: [], transfersIn: [], transfersOut: [] }, days, records: records.slice(0, 300),
    });
  }
  if (url==='/me/farms/'+farm+'/records') {
    const day=dayAt(Date.now());
    const rows=[...inventory.dayRecords.values()].filter(r=>r.farmId===farm && r.data.localDate===day).map(r=>({
      id:r.recordId,kind:r.entity,pond:String(Number(r.data.pondId?.slice(-3))-10),at:r.occurredAt,
      actor:'علی رضایی',receivedAt:r.occurredAt,version:1,data:r.data,
    }));
    for(const r of inventory.fixed.values()) if(dayAt(Date.parse(r.at))===day)
      rows.push({id:r.id,kind:r.kind,pond:r.pond,at:r.at,actor:r.actor,receivedAt:r.receivedAt,version:r.version,data:{...r.values}});
    for(const m of inventory.entries.values()) if(m.kind==='received'&&m.day===day)
      rows.push({id:m.id,kind:'stock',pond:null,actor:m.actor,at:m.at,receivedAt:m.at,version:1,data:{name:m.name,kg:m.kg}});
    return json(res,200,{day,rows});
  }
  const inventoryPath = '/me/farms/' + farm + '/inventory';
  if (url === inventoryPath + '/entries') {
    if (inventory.entries.has(body.id)) return json(res, 200, { id: body.id });
    const item = inventory.items.find(i => i.id === body.item.id || i.name === body.item.name);
    if (body.kind === 'counted') {
      if (!item || item.balance !== body.expectedBalance) return json(res, 409, {});
      const delta = body.quantity - item.balance;
      item.balance = body.quantity;
      inventory.entries.set(body.id, { id: body.id, day: body.localDate, kind: 'counted', at: new Date().toISOString(), name: item.name, kg: delta, reason: body.reason, actor: inventory.keeper ? 'مریم احمدی' : 'علی رضایی' });
      return json(res, 201, { id: body.id });
    }
    if (body.kind !== 'received' || !body.quantity) return json(res, 400, {});
    const target = item ?? { id: body.id, name: body.item.name, bagKg: body.item.bagKg, dailyUse: 0, balance: 0 };
    if (!item) inventory.items.push(target);
    target.balance += body.quantity;
    inventory.entries.set(body.id, { id: body.id, day: body.localDate, kind: 'received', at:new Date().toISOString(), name: target.name, kg: body.quantity, actor: inventory.keeper ? 'مریم احمدی' : 'علی رضایی' });
    return json(res, 201, { id: body.id });
  }
  if (url === inventoryPath) return json(res, 200, {
    asOf: new Date().toISOString(), day: dayAt(Date.now()), items: inventory.items, movements: Array.from(inventory.entries.values()).reverse(),
  });
  // Other farms of the sample people: an empty store, so their stock page opens instead of failing.
  if (/^\/me\/farms\/[^/]+\/inventory$/.test(url) && req.method === 'GET') return json(res, 200, { asOf: new Date().toISOString(), day: dayAt(Date.now()), items: [], movements: [] });
  if (url === '/me/farms/' + farm + '/thresholds') {
    const t = inventory.thresholds;
    if (req.method === 'PUT') {
      const { pondId, field, value } = body;
      const n = pondId ? Number(pondId.slice(-3)) - 10 : null;
      if (value != null && (field === 'oxygen' ? value < 2 || value > 8 : value < 1)) return json(res, 400, { code: 'out_of_range' });
      if (n == null) t[field] = value; else t.ponds[n] = { oxygen: null, mortality: null, ...t.ponds[n], [field]: value };
      t.changes.push({ pondId: pondId ?? null, field, by: 'علی رضایی', at: new Date().toISOString() });
      return json(res, 200, { ok: true });
    }
    const latest = (p, f) => t.changes.filter((c) => c.pondId === p && c.field === f).at(-1);
    const changes = t.changes.filter((c, i) => latest(c.pondId, c.field) === c);
    return json(res, 200, { oxygen: t.oxygen, mortality: t.mortality,
      ponds: pondNumbers(inventory).filter((n) => n <= 8).map((n) => ({ id: ids(10 + n), label: String(n), oxygen: t.ponds[n]?.oxygen ?? null, mortality: t.ponds[n]?.mortality ?? null })),
      changes, last: [...t.changes].sort((a, b) => (a.at < b.at ? 1 : -1))[0] ?? null });
  }
  // Mahdi, 2026-12-09: the owner reorders the ponds.
  if (url === '/me/farms/' + farm + '/ponds/order' && req.method === 'PUT') {
    inventory.order = (body.ids ?? []).map((id) => Number(String(id).slice(-3)) - 10);
    return json(res, 200, { ok: true });
  }
  // م۱۰-۲, م۱۰-۴: the owner adds a pond (sections become ponds «9a» to «9d»).
  const addPond = /^\/me\/farms\/([^/]+)\/ponds$/.exec(url);
  if (addPond && req.method === 'POST') {
    if (addPond[1] !== farm || !inventory.owner) return json(res, 403, {});
    const labels = body.sections ? [...'abcdefghij'.slice(0, body.sections)].map((x) => body.label + x) : [body.label];
    const taken = new Set(pondNumbers(inventory).map((n) => extraPond(inventory, n, null).label ?? String(n)));
    if (labels.some((l) => taken.has(l)) || taken.has(body.label)) return json(res, 409, { code: 'label_taken' });
    const added = labels.map((label) => ({ n: 101 + inventory.added.length, label, type: body.type, areaM2: Math.round(body.areaM2 / labels.length * 100) / 100, depthM: body.depthM }))
      .map((p) => (inventory.added.push(p), p));
    return json(res, 201, { ponds: added.map((p) => ({ id: ids(10 + p.n), label: p.label })) });
  }
  if (/^\/me\/farms\/[^/]+\/morning(?:\?|$)/.test(url)) {
    const sample = url.split('?')[0] === '/me/farms/' + farm + '/morning';
    const open = (n) => { const c = inventory.cycles.get(n); return c && !c.closedOn ? c : null; };
    return json(res, 200, {
      day: dayAt(Date.now()),
      timeZone: 'Asia/Tehran',
      lastReceivedAt: inventory.lastPush ?? null,
      phone: { label: 'iPhone 13', sentAt: (() => { const d = new Date(Date.now() - 86_400_000); d.setUTCHours(18, 10, 0, 0); return d.toISOString(); })() },
      threshold: inventory.thresholds.oxygen,
      mortalityThreshold: inventory.thresholds.mortality,
      hatcheries: sample ? ['تکثیر نمونه، بوشهر', 'میگوی جنوب، بندر عباس'] : [],
      criticalSteps: sample ? ['هواده‌های این استخر را روشن کنید.', 'غذای وعده بعد را نگه دارید.', 'بعد از ۳۰ دقیقه دوباره اندازه بگیرید.'] : [],
      schedule: sample
        ? [
            { title: 'اکسیژن و دمای صبح', time: '06:00' },
            { title: 'وعده ۱', time: '07:00' },
            { title: 'وعده ۲', time: '11:00' },
            { title: 'وعده ۳', time: '15:00' },
            { title: 'اکسیژن و دمای عصر', time: '17:00' },
            { title: 'وعده ۴', time: '19:00' },
            { title: 'تلفات' },
          ]
        : [],
      recentMeals: sample ? inventory.meals : [],
      feedTargets: sample ? pondNumbers(inventory).filter((n) => open(n)).flatMap((n) => [1, 2, 3, 4].map((meal) => ({ cycleId: open(n).id, meal, kg: Math.round(([9.5, 12, 12, 10.5][meal - 1] + n * 0.4) * 10) / 10 }))) : [],
      planReady: sample,
      activityCount:sample ? inventory.receipts.size + Array.from(inventory.entries.values()).filter(e=>e.kind==='received').length : 0,
      // What the expert has sent today, so the owner's view shows it.
      directory: (sample ? pondNumbers(inventory) : []).map(n => {
        const today = [...inventory.dayRecords.values()].filter(r => r.farmId === farm && r.data.pondId === ids(10 + n) && r.data.localDate === dayAt(Date.now()));
        const water = today.filter(r => r.entity === 'water_readings' && r.data.slot === 'morning').at(-1);
        const feeds = today.filter(r => r.entity === 'feedings'), loss = today.filter(r => r.entity === 'mortalities');
        return {
          id: ids(10 + n), label: String(n), cycleId: open(n)?.id ?? null, threshold: inventory.thresholds.ponds[n]?.oxygen ?? null,
          mortalityThreshold: inventory.thresholds.ponds[n]?.mortality ?? null, areaM2: n === 7 ? 3000 : 2500,
          lastClosedOn: n === 7 && !open(n) ? '2026-08-19' : null,
          harvest: (() => { const h = inventory.harvests.filter((x) => x.cycleId === open(n)?.id).at(-1); return h ? { day: h.localDate, kg: h.weightKg, kind: h.kind } : null; })(),
          stockedOn: open(n) ? open(n).stockedOn ?? dayAt(Date.now() - 44 * 86400000) : null, meals: feeds.length || null,
          feedKg: feeds.length ? feeds.reduce((sum, r) => sum + (r.data.feedKg ?? 0), 0) : null,
          mortalities: loss.length ? loss.reduce((sum, r) => sum + (r.data.weightKg ?? r.data.count ?? 0), 0) : null,
          sample: n === 5 && open(n)?.id === ids(25) ? { day: dayAt(Date.now() - 3 * 86400000), weight: 12.4 }
            : n === 71 && open(n) ? { day: dayAt(Date.now()), weight: 0.9 } : null,
          ...extraPond(inventory, n, open(n)),
          morning: water ? { oxygen: water.data.oxygenMgL ?? null, temp: water.data.tempC ?? null, skipped: water.data.skipReason ?? null,
            actionAt: water.data.aeratorStartedAt ?? null, occurredAt: water.occurredAt, receivedAt: water.receivedAt } : null,
        };
      }),
      ponds: (sample ? pondNumbers(inventory) : []).filter((n) => open(n)).map((n) => ({
        id: ids(10 + n),
        cycleId: open(n).id,
        label: extraPond(inventory, n, open(n)).label ?? String(n),
        // v19 ک۲ boards: yesterday morning per pond (۲: ۵٫۶ و ۲۸٫۰، ۶: ۵٫۰ و ۲۸٫۰، the rest ۵٫۲ و ۲۸٫۱).
        previous: { day: dayAt(Date.now() - 86400000), oxygen: { 2: 5.6, 6: 5.0 }[n] ?? 5.2,
          temp: { 2: 28.0, 6: 28.0 }[n] ?? 28.1, oxygenSlot: 'morning', tempSlot: 'morning',
          // ک۲-۱۴: «قبلی: ۵٫۲ دیروز ۶:۰۵».
          oxygenAt: dayAt(Date.now() - 86400000) + 'T06:05:00+03:30', tempAt: dayAt(Date.now() - 86400000) + 'T06:05:00+03:30' },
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
  const notice = /^\/me\/farms\/([^/]+)\/oxygen-alerts\/([^/]+)$/.exec(url);
  if (notice && notice[1] === farm) {
    const old = inventory.alerts.get(notice[2]);
    const receivedAt = old?.receivedAt ?? new Date().toISOString();
    inventory.alerts.set(notice[2], { id: notice[2], authorId: user, pond: String(Number(body.pondId.slice(-3)) - 10),
      oxygen: body.oxygen, threshold: body.threshold, occurredAt: body.occurredAt, receivedAt,
      actionAt: old?.actionAt ?? body.actionAt ?? null, closedAt: old?.closedAt ?? body.closedAt ?? null,
      rechecks: (body.rechecks?.length ?? 0) > (old?.rechecks?.length ?? 0) ? body.rechecks : old?.rechecks ?? [],
      resolvedAt: old?.resolvedAt ?? body.resolvedAt ?? null });
    return json(res, 200, { id: notice[2], receivedAt });
  }
  // ک۴-۳: a pond's notes and their photos.
  inventory.notes ??= new Map(); inventory.photos ??= new Map();
  const noteList = /^\/me\/farms\/([^/]+)\/ponds\/([^/]+)\/notes$/.exec(url);
  if (noteList && noteList[1] === farm)
    return json(res, 200, { notes: [...inventory.notes.values()].filter((n) => n.pondId === noteList[2]).sort((a, b) => b.at.localeCompare(a.at)) });
  const photoPut = /^\/me\/farms\/([^/]+)\/notes\/([^/]+)\/photos\/([^/]+)$/.exec(url);
  if (photoPut && req.method === 'PUT') {
    const note = inventory.notes.get(photoPut[2]);
    if (!note) return json(res, 409, { reason: 'note_pending' });
    if (!inventory.photos.has(photoPut[3])) { inventory.photos.set(photoPut[3], { mime: body.mime, data: body.data }); note.photos.push(photoPut[3]); }
    res.writeHead(204); return res.end();
  }
  const photoGet = /^\/me\/farms\/([^/]+)\/photos\/([^/]+)$/.exec(url);
  if (photoGet) return inventory.photos.has(photoGet[2]) ? json(res, 200, inventory.photos.get(photoGet[2])) : json(res, 404, {});
  if (url === '/sync/push') {
    // ک۸-۳: PREVIEW_OUTDATED=1 refuses every push the way the server refuses an old app.
    if (process.env.PREVIEW_OUTDATED) return json(res, 426, { code: 'update_required', protocol: 2 });
    if (process.env.PREVIEW_LOG_PUSH) console.log('push', JSON.stringify(body.ops.map((o) => [o.entity, o.kind, o.opId])));
    const { receipts } = inventory;
    const results = body.ops.map((op) => {
      if (receipts.has(op.opId)) return { ...receipts.get(op.opId), repeated: true };
      const value = { opId: op.opId, status: 'applied', seq: receipts.size + 1, version: 1 };
      if (body.farmId === farm && op.kind === 'create' && op.entity === 'pond_cycles') {
        const n = Number(op.data.pondId.slice(-3)) - 10, c = inventory.cycles.get(n);
        if (c && !c.closedOn) { const r = { opId: op.opId, status: 'rejected', reason: 'cycle_open' }; receipts.set(op.opId, r); return r; }
        inventory.cycles.set(n, { id: op.recordId, stockedOn: op.data.stockedOn, closedOn: null, stockedCount: op.data.stockedCount });
      }
      if (body.farmId === farm && op.kind === 'create' && op.entity === 'transfers') {
        const n = Number(op.data.pondId.slice(-3)) - 10, c = inventory.cycles.get(n);
        if (!c || c.closedOn || c.id !== op.data.cycleId) { const r = { opId: op.opId, status: 'rejected', reason: 'cycle_closed' }; receipts.set(op.opId, r); return r; }
        inventory.transfers.push({ ...op.data, at: op.occurredAt });
        if (op.data.closesSource) c.closedOn = op.data.localDate;
      }
      if (body.farmId === farm && op.kind === 'create' && op.entity === 'harvests') {
        const n = Number(op.data.pondId.slice(-3)) - 10, c = inventory.cycles.get(n);
        if (!c || c.closedOn || c.id !== op.data.cycleId) { const r = { opId: op.opId, status: 'rejected', reason: 'cycle_closed' }; receipts.set(op.opId, r); return r; }
        inventory.harvests.push(op.data);
        if (op.data.kind === 'final') c.closedOn = op.data.localDate;
      }
      if (body.farmId === farm && op.kind === 'create' && op.entity === 'pond_notes')
        inventory.notes.set(op.recordId, { id: op.recordId, pondId: op.data.pondId, body: op.data.body, at: op.occurredAt,
          receivedAt: new Date().toISOString(), actor: 'علی رضایی', mine: true, day: op.data.localDate, photos: [] });
      if (body.farmId === farm && op.entity === 'feedings' && op.kind === 'create') {
        const data = op.data;
        const item = inventory.items.find(i => i.id === data.feedItemId);
        if (item) {
          item.balance -= data.feedKg;
          inventory.entries.set(op.recordId, { id: op.recordId, day: data.localDate, kind: 'consumed',
            name: item.name, kg: -data.feedKg, actor: 'علی رضایی', at: op.occurredAt, meal: data.meal, ponds: 1 });
        }
        inventory.meals.push({ cycleId: data.cycleId, meal: data.meal, day: data.localDate, kg: data.feedKg,
          itemId: data.feedItemId ?? null, skipReason: data.skipReason ?? null, occurredAt: op.occurredAt });
      }
      receipts.set(op.opId, value);
      inventory.lastPush = new Date().toISOString();
      if (body.queued != null) inventory.queued = body.queued;
      if(op.kind==='create')inventory.dayRecords.set(op.opId,{...op,farmId:body.farmId,receivedAt:inventory.lastPush});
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
  '.svg': 'image/svg+xml', '.png': 'image/png',
  '.wasm': 'application/wasm',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};
// Boards ک۶ and م۸: records a colleague may report and the owner may correct, with their history. Times follow the clock so
// the 48 hour window reads as in the boards: a loss of 50 at pond 3 forty minutes ago, meal 1 of pond 4 four hours ago and
// a loss at pond 4 four days ago, whose window has passed.
function fixedRecords() {
  const ago = (min) => new Date(Date.now() - min * 60_000).toISOString();
  return new Map([
    [ids(95), { id: ids(95), kind: 'mortalities', pond: '3', at: ago(40), receivedAt: ago(38), values: { count: 50 } }],
    [ids(97), { id: ids(97), kind: 'feedings', pond: '4', at: ago(250), receivedAt: ago(247), values: { meal: 1, feedKg: 5 } }],
    [ids(98), { id: ids(98), kind: 'mortalities', pond: '4', at: ago(4 * 1440 + 90), receivedAt: ago(4 * 1440 + 88), values: { count: 12 } }],
  ].map(([id, r]) => [id, { ...r, version: 1, actor: 'علی رضایی', history: [] }]));
}
const deadlineOf = (receivedAt) => new Date(Date.parse(receivedAt) + 48 * 3_600_000).toISOString();
/** Pond numbers in the sample farm: 1 to 8, the ک۱۲ nursery and four empty sections (PREVIEW_TRANSFER=1), and ponds the owner added. */
function pondNumbers(inventory) {
  const all = [1, 2, 3, 4, 5, 6, 7, 8, ...(process.env.PREVIEW_TRANSFER ? [71, 72, 73, 74, 75] : []), ...inventory.added.map((p) => p.n)];
  // The owner's order (PUT …/ponds/order); a pond not in it keeps its place at the end.
  const at = (n) => (inventory.order ?? []).indexOf(n);
  return inventory.order ? [...all].sort((a, b) => (at(a) < 0 ? 1e9 : at(a)) - (at(b) < 0 ? 1e9 : at(b))) : all;
}
function extraPond(inventory, n, cycle) {
  const added = inventory.added.find((p) => p.n === n);
  if (added) return { label: added.label, type: added.type, areaM2: added.areaM2, depthM: added.depthM };
  if (n < 71 || n > 75) return {};
  const day = (k) => new Date(Date.now() - k * 86400000).toISOString().slice(0, 10);
  if (n === 71) return { label: 'نرسری 1', type: 'nursery', areaM2: 400, stockedCount: cycle?.stockedCount ?? null, cycleFeedKg: cycle ? 520 : null,
    meals: cycle ? 2 : null, survival: cycle ? { day: day(2), percent: 90, method: 'cast_net' } : null };
  const moves = inventory.transfers.filter((t) => cycle && t.toCycleId === cycle.id);
  const all = inventory.transfers.filter((t) => t.cycleId === ids(91));
  const sum = (list, k) => list.reduce((s, t) => s + (t[k] ?? 0), 0);
  return { label: '4' + 'abcd'[n - 72], type: 'lined', areaM2: 2000, stockedCount: cycle?.stockedCount ?? null, cycleFeedKg: cycle ? 0 : null,
    transferIn: moves.length ? { from: 'نرسری 1', fromType: 'nursery', day: moves[0].localDate, at: moves[0].at, by: 'علی رضایی', count: sum(moves, 'count'),
      weightKg: sum(moves, 'weightKg'), avgWeightG: moves[0].avgWeightG, sourceStockedOn: day(35), sourceHatchery: 'تکثیر نمونه، بوشهر', sourceCount: 800000,
      feedTotalKg: 520, share: sum(moves, 'count') / sum(all, 'count') } : null };
}
const bandar = ids(300);
/** Boards ب۱ to ب۳: the store keeper's two farms, their loans and the waybills. */
function keeperFixture(res, url, body, req, inventory, dayAt) {
  const D = 86_400_000, now = Date.now(), day = dayAt(now), back = (n) => dayAt(now - n * D);
  if (url === '/me') return json(res, 200, {
    user: { id: user, mobile: '+989120000003', fullName: 'مریم احمدی' },
    farms: [{ id: farm, name: 'مزرعه نمونه', pondCount: 8, role: 'storekeeper' }, { id: bandar, name: 'مزرعه بندر', pondCount: 4, role: 'storekeeper' }],
  });
  inventory.bandar ??= [
    { id: ids(310), name: 'خوراک پرورش، دانه ۲', bagKg: 25, balance: 620, dailyUse: 155 },
    { id: ids(311), name: 'خوراک پرورش، دانه ۳', bagKg: 25, balance: 380, dailyUse: 95 },
  ];
  const L = (o) => ({ peerPhone: null, arrived: null, returns: [], dueOn: null, by: 'مریم احمدی', ...o });
  inventory.loans ??= [
    L({ id: ids(320), from: farm, to: bandar, toName: 'مزرعه بندر', kind: 'loan', side: 'gave', item: 'خوراک پرورش، دانه ۳', kg: 1000, day, at: new Date(now - 10 * 60e3).toISOString(), dueOn: dayAt(now + 14 * D) }),
    L({ id: ids(321), from: farm, to: null, toName: 'مزرعه همسایه، آقای باقری', peerPhone: '09171234567', kind: 'loan', side: 'took', item: 'خوراک پرورش، دانه ۲', kg: 500, day: back(9), at: new Date(now - 9 * D).toISOString(), dueOn: dayAt(now + 4 * D), returns: [{ id: ids(330), day: back(3), kg: 200, by: 'مریم احمدی' }] }),
    L({ id: ids(322), from: farm, to: bandar, toName: 'مزرعه بندر', kind: 'transfer', side: 'gave', item: 'خوراک آغازین', kg: 250, day: back(25), at: new Date(now - 25 * D).toISOString(), arrived: { at: new Date(now - 25 * D + 3 * 3600e3).toISOString(), kg: 250, by: 'رضا موسوی', reason: null } }),
    L({ id: ids(323), from: farm, to: bandar, toName: 'مزرعه بندر', kind: 'loan', side: 'gave', item: 'خوراک پرورش، دانه ۲', kg: 400, day: back(35), at: new Date(now - 35 * D).toISOString(), dueOn: back(21), arrived: { at: new Date(now - 35 * D).toISOString(), kg: 400, by: 'رضا موسوی', reason: null }, returns: [{ id: ids(331), day: back(22), kg: 400, by: 'رضا موسوی' }] }),
  ];
  const names = { [farm]: 'مزرعه نمونه', [bandar]: 'مزرعه بندر' };
  const stock = (f) => (f === farm ? inventory.items : inventory.bandar);
  const view = (l, f) => {
    const mine = l.from === f, transit = !!l.to && !l.arrived;
    const returned = l.returns.reduce((s, r) => s + r.kg, 0);
    const remaining = l.kind === 'loan' ? Math.max(0, (l.arrived?.kg ?? l.kg) - returned) : null;
    return { id: l.id, kind: l.kind, side: mine ? l.side : 'took', incoming: !mine && transit,
      peer: mine ? { farmId: l.to, name: l.toName, phone: l.peerPhone, inAbziyar: !!l.to } : { farmId: l.from, name: names[l.from], phone: null, inAbziyar: true },
      item: l.item, bagKg: 25, kg: l.kg, day: l.day, at: l.at, dueOn: l.dueOn, by: l.by, arrived: l.arrived, returned, remaining, returns: l.returns,
      status: transit ? 'transit' : l.kind === 'loan' && remaining > 0 ? 'open' : l.kind === 'transfer' ? 'arrived' : 'closed',
      canReturn: l.kind === 'loan' && remaining > 0 && !transit && (l.to ? !mine : true) };
  };
  const state = (f) => ({ day, keeper: true, peers: [{ id: f === farm ? bandar : farm, name: names[f === farm ? bandar : farm] }],
    loans: inventory.loans.filter((l) => l.from === f || l.to === f).sort((a, b) => (a.at < b.at ? 1 : -1)).map((l) => view(l, f)) });
  const move = (f, name, kg, reason) => {
    let it = stock(f).find((i) => i.name === name);
    if (!it) stock(f).push((it = { id: ids(340 + stock(f).length), name, bagKg: 25, balance: 0, dailyUse: 0 }));
    it.balance += kg;
    (inventory.loanMoves ??= []).push({ id: 'loan:' + Math.random(), farm: f, day, kind: 'loan', at: new Date().toISOString(), name, kg, reason, actor: 'مریم احمدی' });
  };
  const route = /^\/me\/farms\/([^/]+)\/feed-loans(?:\/([^/]+)\/(arrive|returns))?$/.exec(url);
  if (route) {
    const f = route[1];
    if (req.method === 'GET') return json(res, 200, state(f));
    if (!route[2]) {
      const item = stock(f).find((i) => i.id === body.itemId);
      if (!item) return json(res, 400, {});
      const to = body.peer.farmId ?? null;
      inventory.loans.push(L({ id: body.id, from: f, to, toName: to ? names[to] : body.peer.name, peerPhone: body.peer.phone ?? null, kind: body.kind, side: body.side ?? 'gave', item: item.name, kg: body.kg, day: body.localDate, at: new Date().toISOString(), dueOn: body.dueOn ?? null }));
      move(f, item.name, body.side === 'took' ? body.kg : -body.kg, (body.side === 'took' ? 'قرض از ' : body.kind === 'loan' ? 'قرض به ' : 'انتقال به ') + (to ? names[to] : body.peer.name));
      return json(res, 201, state(f));
    }
    const l = inventory.loans.find((x) => x.id === route[2]);
    if (!l) return json(res, 404, {});
    if (route[3] === 'arrive') {
      l.arrived = { at: new Date().toISOString(), kg: body.kg, by: 'مریم احمدی', reason: body.reason ?? null };
      move(f, l.item, body.kg, (l.kind === 'loan' ? 'قرض از ' : 'انتقال از ') + names[l.from]);
    } else {
      l.returns.push({ id: body.id, day: body.localDate, kg: body.kg, by: 'مریم احمدی' });
      if (l.to) { move(l.to, l.item, -body.kg, 'برگشت قرض به ' + names[l.from]); move(l.from, l.item, body.kg, 'برگشت قرض از ' + l.toName); }
      else move(f, l.item, l.side === 'gave' ? body.kg : -body.kg, (l.side === 'gave' ? 'برگشت قرض از ' : 'برگشت قرض به ') + l.toName);
    }
    return json(res, 200, state(f));
  }
  if (/\/inventory\/entries\/[^/]+\/waybill\/[^/]+$/.test(url)) { res.writeHead(204); return res.end(); }
  if (url === '/me/farms/' + bandar + '/inventory' && req.method === 'GET')
    return json(res, 200, { asOf: new Date().toISOString(), day, items: inventory.bandar, movements: (inventory.loanMoves ?? []).filter((m) => m.farm === bandar).reverse() });
  if (url === '/me/farms/' + farm + '/inventory' && req.method === 'GET')
    return json(res, 200, { asOf: new Date().toISOString(), day, items: inventory.items, movements: [...Array.from(inventory.entries.values()), ...(inventory.loanMoves ?? []).filter((m) => m.farm === farm)].sort((a, b) => (a.at < b.at ? 1 : -1)) });
  return undefined;
}

function preview(dist, port) {
  const root = path.resolve(dist);
  const inventory = {
    closures:new Map(), dayRecords:new Map(), fixed: fixedRecords(), reports: [],
    // ک۹: pond 7 has no cycle (its last one closed by a final harvest on 28 مرداد); ک۱۱: pond 6 keeps its own oxygen.
    cycles: new Map([...[1, 2, 3, 4, 5, 6, 8].map((n) => [n, { id: ids(20 + n), stockedOn: null, closedOn: null }]),
      ...(process.env.PREVIEW_TRANSFER ? [[71, { id: ids(91), stockedOn: new Date(Date.now() - 35 * 86400000).toISOString().slice(0, 10), closedOn: null, stockedCount: 800000 }]] : [])]),
    harvests: [], transfers: [], added: [],
    thresholds: { oxygen: 4, mortality: 40, ponds: { 6: { oxygen: 4.5, mortality: null } },
      changes: [{ pondId: null, field: 'oxygen', by: 'حسین کریمی', at: '2026-10-24T09:30:00+03:30' },
        { pondId: ids(16), field: 'oxygen', by: 'حسین کریمی', at: '2026-10-24T09:32:00+03:30' }] },
    items: [
      { id: ids(200), name: 'خوراک پرورش، دانه ۲', bagKg: 25, balance: 1240, dailyUse: 205 },
      { id: ids(201), name: 'خوراک پرورش، دانه ۳', bagKg: 25, balance: 2050, dailyUse: 185 },
      { id: ids(202), name: 'خوراک آغازین', bagKg: 25, balance: -35, dailyUse: 0 },
    ], entries: new Map(), receipts: new Map(), meals: [], alerts: new Map(), owner: false, lastPush: null, invited: [{ id: ids(60), name: 'امیر نادری', role: 'farm_expert', mobile: '+989135551020', device: 'Galaxy A12', queued: null, signedIn: true,
      lastReceivedAt: new Date(Date.now() - 6 * 86_400_000).toISOString(), revokedAt: new Date(Date.now() - 5 * 86_400_000).toISOString() }],
    held: [
      ['mortalities', { pondId: ids(12), count: 40 }, 6, '17:20'],
      ['feedings', { pondId: ids(12), meal: 4, feedKg: 5 }, 6, '19:05'],
      ['water_readings', { pondId: ids(12), slot: 'morning', oxygenMgL: 5.1, tempC: 28 }, 6, '06:05'],
    ].map(([entity, data, days, time], n) => {
      const day = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
      return { userId: ids(60), opId: ids(61 + n), name: 'امیر نادری', entity, data, pond: '2', decision: null,
        occurredAt: day + 'T' + time + ':00+03:30', receivedAt: new Date(Date.now() - 4 * 86_400_000).toISOString().slice(0, 10) + 'T09:10:00+03:30' };
    }),
  };
  if (!fs.existsSync(path.join(root, 'index.html')))
    throw new Error('Export the Expo web build before starting the preview');
  const server = http.createServer(async (req, res) => {
    try {
      if (!['localhost', '127.0.0.1', ...(process.env.ALLOW_HOSTS || '').split(',').filter(Boolean)].includes((req.headers.host || '').split(':')[0])) {
        res.writeHead(403);
        res.end();
        return;
      }
      const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (name.startsWith('/api/')) {
        await fixture(req, res, name.slice(4), inventory);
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
  return server.listen(port, process.env.HOST || '127.0.0.1');
}
// «امروز» lists the round the clock is in, so each check pins the page's clock to an hour of the fixture's day:
// before 17:00 (the fixture's evening reading) the morning round, from 17:00 the evening one.
async function pinClock(page, hm) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());
  await page.clock.install({ time: Date.parse(today + 'T' + hm + ':00+03:30') });
}
module.exports = { preview, pinClock };
if (require.main === module) {
  const server = preview(process.argv[2] || 'dist', Number(process.argv[3] || 8475));
  server.on('listening', () =>
    console.log('Local sample farm at http://127.0.0.1:' + server.address().port),
  );
}
