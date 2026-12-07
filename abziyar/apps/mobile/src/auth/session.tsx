import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createServerReads } from '@/utils/server-reads';
import { api, ApiError } from '@/utils/api';
import { clearSession, loadProfile, saveProfile, loadSession, saveSession } from '@/utils/token-store';

type Tokens = {
  accessToken: string;
  accessExpiresIn: number;
  refreshToken: string;
  refreshExpiresAt: string;
};
export type Me = {
  user: { id: string; mobile: string; fullName: string | null };
  farms: { id: string; name: string; joinedAt?: string; pondCount?: number; hasStorekeeperRole?: boolean; role: 'owner' | 'farm_expert' | 'storekeeper' }[];
  /** ش۴, ش۱: someone with no farm may be a consultant, or invited to become one. */
  consultant?: 'new' | 'review' | 'fix' | 'verified' | null;
  /** ت۱ to ت۵: a member of the Abziyar team. */
  staff?: boolean;
};

type State = { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; me: Me | null };

type Session = State & {
  signIn: (tokens: Tokens) => Promise<void>;
  signOut: () => Promise<void>;
  /** Calls the API with a fresh access token, refreshing it once if needed. */
  authed: <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>;
  /**
   * The last answer to a GET of `path` in this session, if there was one. A page starts from it, so going back to a tab
   * shows its content at once instead of an empty page that fills in, while its own read refreshes it.
   */
  peek: <T>(path: string) => T | null;
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const access = useRef<{ token: string; until: number } | null>(null);
  const refresh = useRef<string | null>(null);

  const generation = useRef(0);
  const [queryServer] = useState(createServerReads);
  const lastReads = useRef(new Map<string, unknown>());
  const store = useCallback(async (t: Tokens) => {
    access.current = { token: t.accessToken, until: Date.now() + (t.accessExpiresIn - 30) * 1000 };
    refresh.current = t.refreshToken;
    await saveSession(t.refreshToken);
  }, []);

  const refreshing = useRef<Promise<string> | null>(null);

  // One refresh at a time. Two parallel refreshes with the same token would
  // each rotate it, and the phone could keep the token the server already
  // replaced, which signs the expert out at the next refresh.
  const freshAccess = useCallback((): Promise<string> => {
    if (access.current && access.current.until > Date.now()) return Promise.resolve(access.current.token);
    if (!refresh.current) return Promise.reject(new ApiError(401, 'session_invalid'));
    if (!refreshing.current) {
      const token = refresh.current;
      const owner = generation.current;
      refreshing.current = (async () => {
        try {
          const t = await api<Tokens>('/auth/refresh', { body: { refreshToken: token } });
          if (owner !== generation.current) throw new Error('session_changed');
          await store(t);
          return t.accessToken;
        } finally {
          refreshing.current = null;
        }
      })();
    }
    return refreshing.current;
  }, [store]);

  const authed = useCallback(
    async <T,>(path: string, init: { method?: string; body?: unknown } = {}) => {
      const owner = generation.current;
      const request = async () => {
        try {
          return await api<T>(path, { ...init, token: await freshAccess() });
        } catch (e) {
          if (owner === generation.current && e instanceof ApiError && e.status === 401) {
            access.current = null;
            try {
              return await api<T>(path, { ...init, token: await freshAccess() });
            } catch (e2) {
              if (owner === generation.current && e2 instanceof ApiError && e2.status === 401) {
                generation.current++;
                await saveProfile(null);
                await clearSession();
                refresh.current = null;
                setState({ status: 'signedOut' });
              }
              throw e2;
            }
          }
          throw e;
        }
      };
      if (init.body || (init.method ?? 'GET') !== 'GET') return request();
      const result = await queryServer(owner, path, request);
      if (owner === generation.current) lastReads.current.set(owner + ' ' + path, result);
      return result;
    },
    [freshAccess, queryServer],
  );

  const loadMe = useCallback(async () => {
    const owner = generation.current;
    try {
      const me = await authed<Me>('/me');
      if (generation.current !== owner) return;
      setState({ status: 'signedIn', me });
      await saveProfile(JSON.stringify({ me, until: Date.now() + 14 * 86400_000 })).catch(() => {});
    } catch (e) {
      if (generation.current !== owner || !(e instanceof ApiError && e.status === 0)) return;
      const raw = await loadProfile();
      if (!raw || generation.current !== owner) return;
      try {
        const profile = JSON.parse(raw);
        if (profile.until > Date.now()) setState({ status: 'signedIn', me: profile.me });
      } catch {
        /* A damaged cache cannot identify a farm. */
      }
    }
  }, [authed]);

  useEffect(() => {
    (async () => {
      refresh.current = await loadSession();
      if (!refresh.current) return setState({ status: 'signedOut' });
      setState({ status: 'signedIn', me: null });
      await loadMe();
    })();
  }, [loadMe]);

  const signIn = useCallback(
    async (t: Tokens) => {
      generation.current++;
      await saveProfile(null);
      await store(t);
      setState({ status: 'signedIn', me: null });
      await loadMe();
    },
    [store, loadMe],
  );

  const signOut = useCallback(async () => {
    try {
      if (access.current || refresh.current) await authed('/auth/logout', { method: 'POST' });
    } catch {}
    generation.current++;
    await saveProfile(null);
    access.current = null;
    refresh.current = null;
    await clearSession();
    setState({ status: 'signedOut' });
  }, [authed]);

  const peek = useCallback(<T,>(path: string) => (lastReads.current.get(generation.current + ' ' + path) as T | undefined) ?? null, []);
  const value = useMemo(() => ({ ...state, signIn, signOut, authed, peek }), [state, signIn, signOut, authed, peek]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSession outside SessionProvider');
  return s;
}
