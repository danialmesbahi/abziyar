// Boards ش۱ to ش۴ in the local preview. A number ending in 4 signs in as a consultant invited by «مزرعه نمونه» who has
// no profile yet (ش۴-۱), 5 as the verified consultant سارا نوری (ش۱-۱), 6 as one whose degree needs a fix (ش۴-۵).
const ids = (n) => '019bdab0-0000-7000-8000-' + String(n).padStart(12, '0');
const D = 86_400_000;
const iso = (ms) => new Date(ms).toISOString();

function seed(kind) {
  const now = Date.now();
  const s = { kind, notes: [], requests: [], files: [] };
  if (kind === 'new') return { ...s, state: 'new', profile: null };
  const profile = {
    fullName: kind === 'fix' ? 'لیلا احمدی' : 'سارا نوری', city: 'بوشهر', topics: ['کیفیت آب', 'تغذیه و رشد'], years: kind === 'fix' ? 10 : 12, bio: null,
    fee: kind === 'fix' ? null : 2000000, feeProposed: kind === 'fix' ? 1800000 : null, feeProposedAt: null, maxPonds: 8, maxFarms: 3,
    acceptsExtra: true, listed: true, iban: 'IR** **** **** **** 4821', reviewNote: kind === 'fix' ? 'تصویر مدرک دانشگاهی خوانا نیست. لطفاً عکس روشن‌تری بفرستید.' : null,
    submittedAt: iso(now - 2 * D), verifiedAt: kind === 'fix' ? null : iso(now - 400 * D),
  };
  if (kind === 'fix')
    return { ...s, state: 'fix', profile, files: [{ kind: 'id_front', mime: 'image/jpeg', status: 'accepted' }, { kind: 'id_back', mime: 'image/jpeg', status: 'accepted' }, { kind: 'degree', mime: 'image/jpeg', status: 'fix' }] };
  const R = (o) => ({ kind: 'new', city: 'بوشهر', owner: 'حسین کریمی', months: 3, message: null, fee: 1000000, payBy: null, sentAt: iso(now - 2 * D), ...o,
    answerBy: iso(Date.parse(o.sentAt ?? iso(now - 2 * D)) + 3 * D) });
  s.requests = [
    R({ id: ids(901), status: 'pending', farmId: ids(950), farm: 'مزرعه آفتاب', owner: 'رضا امینی', pondIds: [ids(961), ids(962), ids(963), ids(964)], ponds: ['1', '2', '3', '4'],
      sections: ['water', 'feed', 'mortality'], message: 'از هفته پیش اکسیژن صبح استخر ۲ پایین است.', fee: 2000000, sentAt: iso(now - 26 * 3600e3) }),
    R({ id: ids(902), status: 'active', farmId: ids(1), farm: 'مزرعه نمونه', pondIds: [ids(13), ids(16)], ponds: ['3', '6'], sections: ['water', 'feed', 'mortality', 'biometry'],
      fee: 2000000, startsAt: iso(now - 30 * D), endsAt: iso(now + 31 * D) }),
    R({ id: ids(903), status: 'active', farmId: ids(951), farm: 'مزرعه ساحل', owner: 'مریم صالحی', pondIds: [ids(971), ids(972), ids(973), ids(974)], ponds: ['1', '2', '3', '4'],
      sections: ['water', 'biometry'], fee: 2000000, startsAt: iso(now - 58 * D), endsAt: iso(now + 2 * D) }),
  ];
  s.notes = [
    { id: ids(911), requestId: ids(902), farmId: ids(1), farm: 'مزرعه نمونه', pondId: ids(13), pond: '3', body: 'تا اکسیژن بالای ۴٫۰ نرفته غذا ندهید. از ۷ تا ۹ آبان وعده صبح را ۲۰٪ کم کنید و اکسیژن ساعت ۴ صبح هم اندازه گرفته شود.', validUntil: iso(now + 2 * D).slice(0, 10), createdAt: iso(now - 3 * 3600e3), seenAt: iso(now - 3600e3), seenBy: 'علی رضایی' },
    { id: ids(912), requestId: ids(902), farmId: ids(1), farm: 'مزرعه نمونه', pondId: ids(16), pond: '6', body: 'زیست‌سنجی هفته بعد با ۵۰ میگو انجام شود.', validUntil: null, createdAt: iso(now - 5 * D), seenAt: iso(now - 5 * D + 3600e3), seenBy: 'علی رضایی' },
    { id: ids(913), requestId: ids(903), farmId: ids(951), farm: 'مزرعه ساحل', pondId: ids(972), pond: '2', body: 'تعویض آب را تا ۲۰٪ بالا ببرید. معتبر تا ۴ آبان.', validUntil: iso(now - 2 * D).slice(0, 10), createdAt: iso(now - 6 * D), seenAt: null, seenBy: null },
  ];
  const P = (id, req, farm, amount, from, payout, tracking) => ({ id: ids(id), requestId: ids(req), farm, amount, share: amount * 0.15, net: amount * 0.85,
    from: iso(now - from * D), to: iso(now - (from - 30) * D), payoutAt: payout ? iso(now - payout * D) : null, tracking: tracking ?? null,
    state: payout ? 'paid' : from - 30 > 0 ? 'ready' : 'running' });
  s.earnings = [
    P(921, 902, 'مزرعه نمونه', 4000000, 1), P(922, 902, 'مزرعه نمونه', 4000000, 31), P(923, 903, 'مزرعه ساحل', 8000000, 33),
    P(924, 903, 'مزرعه ساحل', 8000000, 63, 29, '903114'),
  ];
  return { ...s, state: 'verified', profile };
}

function consultantFixture(res, url, body, state, json) {
  const s = state.consultant;
  const user = { id: ids(900), mobile: '+98912000000' + { new: 4, verified: 5, fix: 6 }[s.kind], fullName: s.profile?.fullName ?? null };
  if (url === '/me') return json(res, 200, { user, farms: [], consultant: s.state });
  if (url === '/me/notifications') return json(res, 200, { items: [], unread: 0 });
  const load = () => {
    const live = s.requests.filter((r) => r.status === 'active' || r.status === 'accepted');
    return { ponds: live.reduce((n, r) => n + r.ponds.length, 0), farms: new Set(live.map((r) => r.farmId)).size };
  };
  if (url === '/me/consultant')
    return json(res, 200, { state: s.state, share: 0.15, profile: s.profile, files: s.files, invitedBy: [{ owner: 'حسین کریمی', farm: 'مزرعه نمونه' }],
      ...(s.state === 'verified' && { load: load(), history: { farms: 9, ponds: 41, since: '2025-04-01T00:00:00Z' }, requests: s.requests }) });
  const file = /^\/me\/consultant\/files\/(\w+)$/.exec(url);
  if (file) {
    // A DELETE (no body) takes the photo away; a PUT replaces the file.
    s.files = [...s.files.filter((f) => f.kind !== file[1]), ...(body?.mime ? [{ kind: file[1], mime: body.mime, status: 'pending' }] : [])];
    return json(res, 204, {});
  }
  if (url === '/me/consultant/submit') {
    s.state = 'review';
    s.profile = { ...body, fee: null, feeProposed: body.fee, feeProposedAt: new Date().toISOString(), acceptsExtra: false, listed: true,
      iban: 'IR** **** **** **** ' + body.iban.slice(-4), reviewNote: null, submittedAt: new Date().toISOString(), verifiedAt: null };
    return json(res, 204, {});
  }
  if (url === '/me/consultant/resubmit') return (s.state = 'review'), json(res, 204, {});
  if (url === '/me/consultant/settings') {
    const l = load();
    if (body.maxPonds < l.ponds || body.maxFarms < l.farms) return json(res, 400, {});
    Object.assign(s.profile, body);
    return json(res, 204, {});
  }
  if (url === '/me/consultant/fee')
    return Object.assign(s.profile, { feeProposed: body.fee, feeProposedAt: body.fee ? new Date().toISOString() : null }), json(res, 204, {});
  const answer = /^\/me\/consult\/requests\/([^/]+)\/(accept|decline)$/.exec(url);
  if (answer) {
    const r = s.requests.find((x) => x.id === answer[1]);
    if (answer[2] === 'decline') return (r.status = 'declined'), json(res, 204, {});
    const l = load();
    if (l.ponds + r.ponds.length > s.profile.maxPonds && !body.raise) return json(res, 409, { code: 'over_capacity' });
    if (body.raise) s.profile.maxPonds = Math.max(s.profile.maxPonds, l.ponds + r.ponds.length);
    r.status = 'accepted';
    r.payBy = new Date(Date.now() + 2 * D).toISOString();
    return json(res, 204, {});
  }
  const today = /^\/me\/consultant\/requests\/([^/]+)\/today$/.exec(url);
  if (today) {
    const r = s.requests.find((x) => x.id === today[1]);
    const now = Date.now(), at = (h, m) => { const d = new Date(now); d.setHours(h, m, 0, 0); return d.toISOString(); };
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tehran' }).format(now);
    const ponds = r.ponds.map((label, i) => i === 0
      ? { id: r.pondIds[i], label, threshold: 4, oxygen: { value: 2.8, at: at(6, 15) }, yesterday: 4.6, recheck: { at: at(6, 48), oxygen: 3.6 },
        feed: r.sections.includes('feed') ? { kg: 0, meals: 1, held: 1 } : null, mortality: null }
      : { id: r.pondIds[i], label, threshold: 4, oxygen: { value: 5.3, at: at(6, 20) }, yesterday: 5.1, recheck: null,
        feed: r.sections.includes('feed') ? { kg: 7, meals: 2, held: null } : null, mortality: r.sections.includes('mortality') ? 0 : null });
    return json(res, 200, { day, closed: false, lastAt: at(8, 2), ponds });
  }
  if (url === '/me/consultant/notes' && body && Object.keys(body).length) {
    const r = s.requests.find((x) => x.id === body.requestId);
    if (!s.notes.some((n) => n.id === body.id))
      s.notes.unshift({ ...body, farmId: r.farmId, farm: r.farm, pond: r.ponds[r.pondIds.indexOf(body.pondId)], validUntil: body.validUntil ?? null,
        createdAt: new Date().toISOString(), seenAt: null, seenBy: null });
    return json(res, 204, {});
  }
  if (url === '/me/consultant/notes') return json(res, 200, { items: s.notes });
  if (url === '/me/consultant/earnings') return json(res, 200, { share: 0.15, iban: s.profile.iban, name: s.profile.fullName, items: s.earnings });
  return undefined;
}

module.exports = { consultantFixture, seedConsultant: seed };
