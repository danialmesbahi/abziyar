// Native reads use the authenticated API directly. Offline state lives in SQLite.
export function createServerReads() {
  return <T>(_session: number, _path: string, read: () => Promise<T>) => read();
}
