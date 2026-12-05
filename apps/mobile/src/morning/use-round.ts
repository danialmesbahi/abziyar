import { uuidv7 } from '@abziyar/domain';
import type { PushRequest, PushResponse } from '@abziyar/sync';
import { getRandomValues } from 'expo-crypto';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { farmClock, type Context, type Form, type Round } from './model';
import { readLegacy } from './legacy';
import { importDraft } from './import-draft';
import { needsReceipt, sendPending, withReceipts } from './delivery';
import { keys, read, write } from './storage';

export const newId = () =>
  uuidv7(Date.now(), (b) => {
    getRandomValues(b);
  });
type Loaded = { key: string; liveEpoch?: string; context: Context; round: Round };
export function useRound(user: string, farm: string, requestedDay: string | null) {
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
  const scope = 'round:' + user + ':' + farm;
  useEffect(() => {
    let alive = true;
    current.current = null;
    // Clear the previous farm's editable data while its replacement loads.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoaded(null);
    setUnsaved({});
    setProblem(null);
    async function load() {
      let context: Context;
      try {
        context = await authed<Context>('/me/farms/' + farm + '/morning');
        await write(scope + ':context', context);
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 0) || Platform.OS === 'web') throw e;
        const cached = await read<Context>(scope + ':context');
        if (!cached) throw e;
        const day = farmClock(cached.timeZone).day;
        context = { ...cached, day, schedule: cached.day === day ? cached.schedule : [] };
      }
      const liveDay = context.day;
      const liveEpoch = context.epoch;
      const dates = (await keys(scope + ':'))
        .map((k) => k.slice(scope.length + 1))
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
      const day = requestedDay && dates.includes(requestedDay) ? requestedDay : liveDay;
      const key = scope + ':' + day;
      const existing = await read<Round>(key);
      if (day !== liveDay && existing?.context) context = existing.context;
      const round: Round = existing ?? {
        id: newId(),
        day: context.day,
        current: context.ponds[0]?.id ?? null,
        rows: {},
        scratch: {},
        revision: 0,
      };
      if (!existing) {
        const prior = await readLegacy(user, farm, context.day);
        if (prior) {
          importDraft(prior, context, round);
          round.revision = 1;
          await write(key, round, 0);
        }
      }
      if (!alive) return;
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
  }, [authed, user, farm, scope, attempt, requestedDay]);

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
      if (current.current?.key === target)
        setProblem(
          e.message === 'draft_changed'
            ? {
                kind: 'conflict',
                message: 'نسخه تازه‌تری در پنجره دیگر ذخیره شده است. دور را دوباره باز کنید.',
              }
            : {
                kind: 'storage',
                message:
                  'ذخیره روی دستگاه انجام نشد. فضای دستگاه را بررسی کنید و دوباره بزنید. عددها در همین صفحه مانده‌اند.',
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
    const push = (body: PushRequest) => authed<PushResponse>('/sync/push', { body });
    try {
      await sendPending(farm, base.round, base.liveEpoch, push, async (results, epoch) => {
        if (current.current?.key !== base.key) throw new Error('scope_changed');
        await change((r) => withReceipts(r, results, epoch));
      });
      // Recover queued operations from earlier farm days after the device reconnects.
      for (const key of await keys(scope + ':')) {
        if (key === base.key || !/:[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(key)) continue;
        let old = await read<Round>(key);
        if (!old?.submitted) continue;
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
  }, [authed, change, farm, scope]);
  const waiting =
    !!loaded && Object.values(loaded.round.rows).some((r) => needsReceipt(r, loaded.liveEpoch));
  const loadedKey = loaded?.key;
  useEffect(() => {
    if (!connected || !loadedKey || (!waiting && !otherDays.length)) return;
    void send();
    const timer = setInterval(() => void send(), 60_000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void send();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [send, waiting, otherDays, loadedKey, connected]);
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
