import { uuidv7 } from '@abziyar/domain';
import type { PushRequest, PushResponse } from '@abziyar/sync';
import { getRandomValues } from 'expo-crypto';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { farmClock, offlineContext, type Context, type Form, type Round } from './model';
import { readLegacy } from './legacy';
import { importDraft } from './import-draft';
import { needsReceipt, sendPending, withReceipts } from './delivery';
import { applyNoticeReceipt, pendingNotices, type CriticalNotice } from './critical-delivery';
import { keys, read, write } from './storage';
import { queuedAfter } from './account';

export const newId = () =>
  uuidv7(Date.now(), (b) => {
    getRandomValues(b);
  });
type Loaded = { key: string; liveEpoch?: string; context: Context; round: Round };
export function useRound(user: string, farm: string, requestedDay: string | null, slot: 'morning' | 'evening' = 'morning') {
  const { authed } = useSession();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [problem, setProblem] = useState<{
    kind: 'load' | 'send' | 'storage' | 'conflict';
    message: string;
  } | null>(null);
  const [attempt, retry] = useState(0);
  const current = useRef<Loaded | null>(null);
  const queue = useRef(Promise.resolve());
  const sending = useRef(false);
  const [connected, setConnected] = useState(() => Platform.OS !== 'web' || navigator.onLine);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const update = () => setConnected(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  const [busy, setBusy] = useState(false);
  const [otherDays, setOtherDays] = useState<string[]>([]);
  const [today, setToday] = useState('');
  const [unsaved, setUnsaved] = useState<Record<string, Form>>({});
  const farmScope = 'round:' + user + ':' + farm;
  const scope = slot === 'morning' ? farmScope : farmScope + ':evening';
  const [otherSlotSaved, setOtherSlotSaved] = useState(false);
  const shown = useRef('');
  useEffect(() => {
    let alive = true;
    current.current = null;
    // Clear the previous farm's editable data while its replacement loads. Switching only between the morning and the
    // evening round of the same farm keeps the page on screen (Mahdi 2026-12-09: the app jumped to an empty page);
    // nothing can be saved until the other round is in, since `change` needs `current`.
    const where = user + ':' + farm + ':' + (requestedDay ?? '');
    if (shown.current !== where) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoaded(null);
      setUnsaved({});
    }
    shown.current = where;
    setProblem(null);
    // Today's plan this phone already has draws at once (a slot switch or a reopened farm never waits on the
    // network); the fresh one replaces it in place a moment later (Mahdi 2026-12-09: every tap felt like a lag).
    async function load() {
      const kept = requestedDay ? null : await read<Context>(scope + ':context').catch(() => null);
      if (!alive) return;
      if (kept && farmClock(kept.timeZone).day === kept.day) await build({ ...kept, slot }).catch(() => {});
      if (!alive) return;
      let context: Context;
      try {
        const response = await authed<Context>('/me/farms/' + farm + '/morning' + (slot === 'evening' ? '?slot=evening' : ''));
        context = { ...response, slot };
        await write(scope + ':context', context);
      } catch (e) {
        if (current.current && (!(e instanceof ApiError && e.status === 0) || Platform.OS === 'web')) return;
        if (!(e instanceof ApiError && e.status === 0) || Platform.OS === 'web') throw e;
        const cached = await read<Context>(scope + ':context') ?? await read<Context>(farmScope + ':context');
        if (!cached) throw e;
        context = offlineContext(cached, slot);
      }
      if (!alive) return;
      // The other slot's plan is fetched behind this one, so switching morning/evening draws at once the first time too.
      if (!requestedDay) {
        const other = slot === 'morning' ? 'evening' : 'morning';
        void authed<Context>('/me/farms/' + farm + '/morning' + (other === 'evening' ? '?slot=evening' : ''))
          .then((r) => write((other === 'morning' ? farmScope : farmScope + ':evening') + ':context', { ...r, slot: other }))
          .catch(() => {});
      }
      const shownRound = current.current;
      // Drawn from the kept plan: only the plan is refreshed, so nothing typed meanwhile is lost.
      if (shownRound && shownRound.context.day === context.day && shownRound.round.revision > 0) {
        current.current = { ...shownRound, context: shownRound.key.endsWith(':' + context.day) ? context : shownRound.context, liveEpoch: context.epoch };
        setToday(context.day);
        setLoaded(current.current);
        return;
      }
      await build(context);
    }
    async function build(context: Context) {
      const liveDay = context.day;
      const liveEpoch = context.epoch;
      const storedKeys = await keys(farmScope + ':');
      const dates = storedKeys
        .filter(k => k.startsWith(scope + ':'))
        .map((k) => k.slice(scope.length + 1))
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
      const day = requestedDay && dates.includes(requestedDay) ? requestedDay : liveDay;
      const key = scope + ':' + day;
      const existing = await read<Round>(key);
      if (day !== liveDay && existing?.context) context = existing.context;
      const round: Round = existing ?? {
        slot,
        id: newId(),
        day: context.day,
        current: context.ponds[0]?.id ?? null,
        rows: {},
        scratch: {},
        revision: 0,
      };
      // A round sent from another phone or browser: every pond's reading is already on the server, so it shows as done.
      const fromServer = context.ponds.length > 0 && context.ponds.every((p) => p.today);
      if (!existing && day === liveDay && fromServer) {
        for (const p of context.ponds) {
          const t = p.today!;
          round.rows[p.id] = {
            form: {
              oxygen: t.oxygen == null ? '' : String(t.oxygen), temp: t.temp == null ? '' : String(t.temp),
              time: farmClock(context.timeZone, new Date(t.occurredAt)).time, note: '', confirmed: {},
              ...(t.skipped && { reason: t.skipped as Form['reason'] }),
            },
            occurredAt: t.occurredAt,
            critical: false,
            receipt: { opId: 'server', status: 'applied', seq: 0, version: 1 },
          };
        }
        round.submitted = true;
        round.submittedAt = context.ponds.map((p) => p.today!.occurredAt).sort().at(-1);
      }
      if (!existing && !fromServer && slot === 'morning') {
        const prior = await readLegacy(user, farm, context.day);
        if (prior) {
          importDraft(prior, context, round);
          round.revision = 1;
          await write(key, round, 0);
        }
      }
      if (!alive) return;
      setOtherSlotSaved(storedKeys.some(k => /:\d{4}-\d{2}-\d{2}$/.test(k) && k !== key));
      setToday(liveDay);
      setOtherDays(dates.filter((d) => d !== liveDay));
      current.current = { key, context, liveEpoch, round };
      setLoaded(current.current);
    }
    load().catch(() => {
      if (alive)
        setProblem({
          kind: 'load',
          message: 'اطلاعات دور دریافت نشد. اتصال را بررسی کنید و دوباره تلاش کنید.',
        });
    });
    return () => {
      alive = false;
      current.current = null;
    };
  }, [authed, user, farm, scope, farmScope, slot, attempt, requestedDay]);

  const timeZone = loaded?.context.timeZone;
  useEffect(() => {
    if (!timeZone || requestedDay) return;
    const check = () => {
      if (farmClock(timeZone).day !== today)
        void queue.current.then(() => retry((n) => n + 1));
    };
    const timer = setInterval(check, 60000);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [timeZone, requestedDay, today]);

  const change = useCallback((update: (round: Round) => Round) => {
    const target = current.current?.key;
    const task = queue.current.then(async () => {
      const base = current.current;
      if (!target || base?.key !== target) throw new Error('scope_changed');
      const revision = base.round.revision;
      const updated = update(base.round);
      if (updated === base.round) return;
      const next = { ...updated, context: base.context, revision: revision + 1 };
      await write(base.key, next, revision);
      if (current.current?.key !== target) return;
      current.current = { ...base, round: next };
      setLoaded(current.current);
      setProblem(null);
    });
    queue.current = task.catch((e) => {
      // A slot or day switch while a keystroke was queued is not a storage fault: that draft belongs to the round left.
      if (e?.message === 'scope_changed') return;
      if (current.current?.key === target)
        setProblem(
          e?.message === 'draft_changed'
            ? {
                kind: 'conflict',
                message: 'نسخه تازه‌تری در پنجره دیگر ذخیره شده است. دور را دوباره باز کنید.',
              }
            : {
                kind: 'storage',
                message: e?.name === 'QuotaExceededError' || /SQLITE_FULL|database or disk is full/i.test(String(e?.message))
                  ? 'حافظه گوشی پر است. چند عکس یا فایل را پاک کنید و دوباره بزنید. عددها پاک نمی‌شوند.'
                  : 'فضای دستگاه را بررسی کنید و دوباره بزنید. عددها در همین صفحه مانده‌اند.',
              },
        );
    });
    return task;
  }, []);
  const saveScratch = (pond: string, form: Form) => {
    setUnsaved((old) => ({ ...old, [pond]: form }));
    const committed = change((r) => ({ ...r, current: pond, scratch: { ...r.scratch, [pond]: form } }));
    committed
      .then(() =>
        setUnsaved((old) => {
          if (old[pond] !== form) return old;
          const next = { ...old };
          delete next[pond];
          return next;
        }),
      )
      .catch(() => {
        /* Keep failed input available for retry and review. */
      });
  };
  const send = useCallback(async () => {
    if (sending.current) return;
    await queue.current;
    const base = current.current;
    if (!base || sending.current) return;
    sending.current = true;
    setBusy(true);
    const push = async (body: PushRequest) =>
      authed<PushResponse>('/sync/push', { body: { ...body, queued: await queuedAfter(user, farm, body.ops.length) } });
    try {
      const sendNotices = async (round: Round, update: (fn: (round: Round) => Round) => Promise<void>) => {
        for (const notice of pendingNotices(round, base.liveEpoch)) {
          const { id, pondId, occurredAt, oxygen, threshold, actionAt, closedAt, rechecks, resolvedAt }: CriticalNotice = notice;
          const receipt = await authed<{ id: string; receivedAt: string }>('/me/farms/' + farm + '/oxygen-alerts/' + id,
            { method: 'PUT', body: { pondId, occurredAt, oxygen, threshold, actionAt, closedAt, rechecks, resolvedAt } });
          if (receipt.id !== id || !Number.isFinite(Date.parse(receipt.receivedAt))) throw new Error('missing_alert_receipt');
          if (current.current?.key !== base.key) throw new Error('scope_changed');
          await update(r => applyNoticeReceipt(r, notice, receipt.receivedAt, base.liveEpoch));
        }
      };
      // An action may be persisted while its initial alert is in flight.
      while (current.current?.key === base.key && pendingNotices(current.current.round, base.liveEpoch).length)
        await sendNotices(current.current.round, change);
      await sendPending(farm, base.round, base.liveEpoch, push, async (results, epoch) => {
        if (current.current?.key !== base.key) throw new Error('scope_changed');
        await change((r) => withReceipts(r, results, epoch));
      });
      // Recover queued operations from earlier farm days after the device reconnects.
      for (const key of await keys(farmScope + ':')) {
        if (key === base.key || !/:[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(key)) continue;
        let old = await read<Round>(key);
        if (!old) continue;
        await sendNotices(old, async (apply) => {
          const next = { ...apply(old!), revision: old!.revision + 1 };
          await write(key, next, old!.revision);
          old = next;
        });
        if (!old.submitted) continue;
        await sendPending(farm, old, base.liveEpoch, push, async (results, epoch) => {
          const next = { ...withReceipts(old!, results, epoch), revision: old!.revision + 1 };
          await write(key, next, old!.revision);
          old = next;
        });
      }
    } catch {
      if (current.current?.key === base.key)
        setProblem({
          kind: 'send',
          message: 'ارسال کامل نشد. ثبت‌های بدون رسید برای تلاش دوباره نگه داشته شدند.',
        });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }, [authed, change, farm, farmScope]);
  const waiting =
    !!loaded && (pendingNotices(loaded.round, loaded.liveEpoch).length > 0 || Object.values(loaded.round.rows).some((r) => needsReceipt(r, loaded.liveEpoch)));
  const loadedKey = loaded?.key;
  useEffect(() => {
    if (!connected || !loadedKey || (!waiting && !otherSlotSaved)) return;
    void send();
    const timer = setInterval(() => void send(), 60_000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void send();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [send, waiting, otherSlotSaved, loadedKey, connected]);
  return {
    loaded,
    error: problem?.message,
    errorKind: problem?.kind,
    unsaved,
    saveScratch,
    change,
    send,
    busy,
    connected,
    today,
    otherDays,
    reload: () => retry((n) => n + 1),
  };
}
