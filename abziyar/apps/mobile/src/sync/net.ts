import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { read, write } from '@/morning/storage';

/**
 * What the app learns from its own requests (ک۸-۱, ک۸-۳): since when nothing reaches the server, when the last answer
 * came, and whether the server refused this version's records. Kept on the device so a restart in the field remembers.
 */
export type Net = { offlineSince: string | null; lastOnlineAt: string | null; updateRequired: boolean; lowStorage: boolean };
const KEY = 'net:state';
let state: Net = { offlineSince: null, lastOnlineAt: null, updateRequired: false, lowStorage: false };
const listeners = new Set<() => void>();
let savedAt = 0;
function set(next: Partial<Net>, persist = true) {
  const merged = { ...state, ...next };
  if ((Object.keys(next) as (keyof Net)[]).every((k) => merged[k] === state[k])) return;
  state = merged;
  listeners.forEach((l) => l());
  if (persist) {
    savedAt = Date.now();
    void write(KEY, state).catch(() => {});
  }
}
void read<Net>(KEY).then((saved) => {
  if (saved) state = { ...saved, ...state, lastOnlineAt: state.lastOnlineAt ?? saved.lastOnlineAt,
    offlineSince: state.lastOnlineAt ? state.offlineSince : saved.offlineSince ?? state.offlineSince,
    updateRequired: state.updateRequired || saved.updateRequired };
  listeners.forEach((l) => l());
}).catch(() => {});

/** Called by the API client after every request: status 0 means it never reached the server. */
export function noteResponse(path: string, status: number) {
  const now = new Date().toISOString();
  if (status === 0) return set({ offlineSince: state.offlineSince ?? now });
  // lastOnlineAt changes on every answer; write it at most once a minute.
  const fresh = Date.now() - savedAt > 60_000 || state.offlineSince !== null;
  if (status === 426) return set({ updateRequired: true, offlineSince: null, lastOnlineAt: now });
  set({ offlineSince: null, lastOnlineAt: now, ...(path === '/sync/push' && status < 300 && { updateRequired: false }) }, fresh);
}
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('offline', () => set({ offlineSince: state.offlineSince ?? new Date().toISOString() }));
}

/** Below this much free space, photos stop before records ever could (ک۸-۳). */
const LOW_BYTES = 300 * 1024 * 1024;
export async function checkStorage() {
  let free: number | null = null;
  try {
    if (Platform.OS === 'web') {
      const e = await navigator.storage?.estimate?.();
      if (e?.quota != null && e.usage != null) free = e.quota - e.usage;
    } else {
      // Only in builds that carry the native file-system module; older builds skip the check.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      free = (require('expo-file-system') as typeof import('expo-file-system')).Paths.availableDiskSpace;
    }
  } catch {
    free = null;
  }
  if (free != null) set({ lowStorage: free < LOW_BYTES }, false);
}

export function useNet(): Net {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}
/** Days since anything reached the server; the session ends after 14 (ک۸-۳). */
export function daysOffline(net: Net, now = Date.now()) {
  return net.lastOnlineAt ? Math.floor((now - Date.parse(net.lastOnlineAt)) / 86_400_000) : 0;
}
