/** Web and desktop: browser storage (no keychain). Same API as token-store.ts. */
const KEY = 'abziyar.session';

export async function saveSession(v: string): Promise<void> {
  try {
    localStorage.setItem(KEY, v);
  } catch {}
}
export async function loadSession(): Promise<string | null> {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export async function clearSession(): Promise<void> {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
