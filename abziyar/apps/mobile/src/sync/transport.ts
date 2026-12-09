import Constants from 'expo-constants';
import type { PullResponse, PushRequest, PushResponse, Transport } from '@abziyar/sync';

type Authed = <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>;

/** The sync API over the signed-in session (it refreshes the access token when needed). */
export function apiTransport(authed: Authed): Transport {
  return {
    push: (req: PushRequest) =>
      authed<PushResponse>('/sync/push', { method: 'POST', body: { ...req, appVersion: Constants.expoConfig?.version } }),
    pull: (q) => {
      const params = new URLSearchParams({ protocol: String(q.protocol), farmId: q.farmId, after: String(q.after) });
      if (q.epoch) params.set('epoch', q.epoch);
      if (q.limit) params.set('limit', String(q.limit));
      return authed<PullResponse>(`/sync/pull?${params.toString()}`);
    },
  };
}
