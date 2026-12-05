import { QueryClient } from '@tanstack/react-query';

// A new mount or login verifies membership and farm data with the server. Only
// simultaneous reads from the same session share a request. Never persist the cache.
export function createServerReads() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: 0, gcTime: 0, retry: false, networkMode: 'always' },
    },
  });
  return <T>(session: number, path: string, read: () => Promise<T>) =>
    client.fetchQuery({ queryKey: ['session', session, path], queryFn: read });
}
