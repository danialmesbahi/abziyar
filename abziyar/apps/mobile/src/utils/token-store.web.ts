const KEY = 'abziyar.session';
const LOCAL = 'abziyar.remember';
export function browserRemembered() {
  return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(LOCAL) === 'yes';
}
export function rememberBrowser(remember: boolean) {
  if (remember) sessionStorage.setItem(LOCAL, 'yes');
  else sessionStorage.removeItem(LOCAL);
}
export async function saveSession(value: string) {
  const persist = sessionStorage.getItem(LOCAL) === 'yes';
  (persist ? localStorage : sessionStorage).setItem(KEY, value);
  (persist ? sessionStorage : localStorage).removeItem(KEY);
}
export async function loadSession() {
  const tab = sessionStorage.getItem(KEY);
  if (tab) return tab;
  const saved = localStorage.getItem(KEY);
  if (saved) rememberBrowser(true);
  return saved;
}
export async function clearSession() {
  sessionStorage.removeItem(KEY);
  sessionStorage.removeItem(LOCAL);
  localStorage.removeItem(KEY);
}
// A web login must always verify live membership before opening the farm.
export async function saveProfile(_value: string | null) {}
export async function loadProfile(): Promise<string | null> { return null; }
