import { type Entity, type SyncOp, syncFarm, type ViewRecord } from '@abziyar/sync';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { localDb } from './local-db';
import { type Refused, SqliteStore } from './sqlite-store';
import { apiTransport } from './transport';

/** While something is waiting to be sent, try again this often. */
const RETRY_MS = 60_000;

export type FarmSyncStatus = { pending: number; refused: number; syncedAt: string | null };
/** Why the last sync stopped: no internet, the app is too old for the server, or another error. */
export type SyncProblem = 'offline' | 'update_required' | 'failed' | null;

type Sync = {
  syncing: boolean;
  problem: SyncProblem;
  farms: Record<string, FarmSyncStatus>;
  /** Goes up whenever local data may have changed; screens re-read view() when it does. */
  revision: number;
  syncNow: () => void;
  /** Saves an op on the phone (from createOp/updateOp/deleteOp) and sends it when it can. */
  record: (farmId: string, op: SyncOp) => Promise<void>;
  view: (farmId: string, entity: Entity) => Promise<ViewRecord[]>;
  refused: (farmId: string) => Promise<Refused[]>;
};

const Ctx = createContext<Sync | null>(null);

let opening: Promise<SqliteStore> | null = null;
function localStore(): Promise<SqliteStore> {
  if (!opening) opening = localDb().then((db) => new SqliteStore(db));
  return opening;
}

export function SyncProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const signedIn = session.status === 'signedIn';
  const me = session.status === 'signedIn' ? session.me : null;
  const farmIds = useMemo(() => me?.farms.map((f) => f.id) ?? null, [me]);

  const [syncing, setSyncing] = useState(false);
  const [problem, setProblem] = useState<SyncProblem>(null);
  const [farms, setFarms] = useState<Record<string, FarmSyncStatus>>({});
  const [revision, setRevision] = useState(0);

  // The sync loop reads the latest session through refs, so it never restarts on a re-render.
  const authed = useRef(session.authed);
  const ids = useRef(farmIds);
  useEffect(() => {
    authed.current = session.authed;
    ids.current = farmIds;
  }, [session.authed, farmIds]);
  const running = useRef<Promise<void> | null>(null);
  const again = useRef(false);

  const refreshStatus = useCallback(async (store: SqliteStore, list: string[]) => {
    const next: Record<string, FarmSyncStatus> = {};
    for (const id of list) next[id] = await store.status(id);
    setFarms(next);
  }, []);

  const farmList = useCallback(async (store: SqliteStore) => {
    // This account's farms, plus any farm whose access was revoked while this phone still held unsent records: the
    // server keeps those for the owner's review (م۶) instead of losing them.
    const list = ids.current ?? [];
    if (!ids.current) return list;
    const left = (await store.farmsWithPending()).filter((id) => !list.includes(id));
    return [...list, ...left];
  }, []);

  const runOnce = useCallback(async () => {
    const store = await localStore();
    const list = await farmList(store);
    const transport = apiTransport((path, init) => authed.current(path, init));
    let stop: SyncProblem = null;
    let changed = 0;
    for (const farmId of list) {
      try {
        const r = await syncFarm(farmId, store, transport);
        changed += r.received + r.applied + r.rejected + r.conflicts + r.held;
      } catch (e) {
        if (e instanceof ApiError && e.status === 0) stop = 'offline';
        else if (e instanceof ApiError && e.status === 426) stop = 'update_required';
        else if (e instanceof ApiError && e.status === 401) stop = 'failed'; // the session signs out
        else if (e instanceof ApiError && e.status === 403) continue; // no longer a member of this farm
        else {
          stop = 'failed';
          continue; // one farm's error should not hold back the others
        }
        break;
      }
    }
    setProblem(stop);
    await refreshStatus(store, list);
    if (changed > 0) setRevision((n) => n + 1);
  }, [farmList, refreshStatus]);

  /** Starts a sync, or asks the running one to go once more when it ends. */
  const syncNow = useCallback(() => {
    if (running.current) {
      again.current = true;
      return;
    }
    setSyncing(true);
    running.current = (async () => {
      try {
        do {
          again.current = false;
          await runOnce().catch(() => setProblem('failed'));
        } while (again.current);
      } finally {
        running.current = null;
        setSyncing(false);
      }
    })();
  }, [runOnce]);

  const record = useCallback(
    async (farmId: string, op: SyncOp) => {
      const store = await localStore();
      await store.enqueue(farmId, op);
      setRevision((n) => n + 1);
      await refreshStatus(store, await farmList(store));
      syncNow();
    },
    [farmList, refreshStatus, syncNow],
  );

  const view = useCallback(async (farmId: string, entity: Entity) => (await localStore()).view(farmId, entity), []);
  const refused = useCallback(async (farmId: string) => (await localStore()).refused(farmId), []);

  // Sync when signed in, when the farm list arrives, and each time the app comes back to the front.
  const farmKey = farmIds?.join(',') ?? '';
  useEffect(() => {
    if (!signedIn) return;
    syncNow();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') syncNow();
    });
    return () => sub.remove();
  }, [signedIn, farmKey, syncNow]);

  // While something waits to be sent (or the last try failed), try again every minute.
  const waiting = problem !== null || Object.values(farms).some((f) => f.pending > 0);
  useEffect(() => {
    if (!signedIn || !waiting) return;
    const t = setInterval(() => {
      if (AppState.currentState === 'active') syncNow();
    }, RETRY_MS);
    return () => clearInterval(t);
  }, [signedIn, waiting, syncNow]);

  const value = useMemo(
    () => ({ syncing, problem, farms, revision, syncNow, record, view, refused }),
    [syncing, problem, farms, revision, syncNow, record, view, refused],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSync(): Sync {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSync outside SyncProvider');
  return s;
}
