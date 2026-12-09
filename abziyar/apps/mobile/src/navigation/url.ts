import { Platform } from 'react-native';
import type { Destination } from '@/morning/desktop-nav';

/**
 * Every page of every role has its own address on the web: `/ponds`, `/ponds/<pond>`, `/alerts`, `/account`…
 * Refresh, a bookmark, a shared link and Back/Forward open that page. The address names only the page: farm
 * membership is still checked against the signed-in account, and drafts, sheets and readings never enter it.
 */
export const browser = Platform.OS === 'web' && typeof window !== 'undefined';

/** `raw` is kept when the address names no page: the page shows «پیدا نشد» and the address stays as typed. */
export type Place = { page: string; sub: string | null; farm: string | null; raw?: string };
export const home: Place = { page: '', sub: null, farm: null };

const farmPages: Destination[] = [
  'today', 'advisor', 'plan', 'ponds', 'stock', 'alerts', 'staff', 'consultants', 'review', 'settings', 'subscription',
  'reports', 'history', 'profile', 'support', 'about', 'account', 'notifications', 'notifySettings', 'records', 'sync',
  'guide', 'pondOrder', 'loans',
];
/** The pages each farm role opens. A page outside its role shows «صفحه پیدا نشد». */
export const rolePages: Record<'owner' | 'farm_expert' | 'storekeeper', ReadonlySet<string>> = {
  owner: new Set(['today', 'advisor', 'plan', 'ponds', 'stock', 'alerts', 'staff', 'consultants', 'review', 'settings',
    'subscription', 'reports', 'history', 'profile', 'support', 'about', 'account', 'notifications', 'notifySettings']),
  farm_expert: new Set(['today', 'ponds', 'stock', 'alerts', 'plan', 'pondOrder', 'records', 'sync', 'settings', 'guide',
    'profile', 'support', 'about', 'account', 'notifications', 'notifySettings']),
  storekeeper: new Set(['stock', 'loans', 'guide', 'profile', 'support', 'about', 'account', 'notifications', 'notifySettings']),
};
export const adminPages: ReadonlySet<string> = new Set(['customers', 'users', 'billing', 'advisers', 'payouts', 'devices',
  'access', 'account', 'about', 'more']);
export const consultantPages: ReadonlySet<string> = new Set(['requests', 'farms', 'today', 'ponds', 'profile', 'capacity',
  'earnings', 'notes', 'account', 'more']);
const known = new Set<string>([...farmPages, ...adminPages, ...consultantPages]);

const slug = (page: string) => page.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
const unslug = (s: string) => s.replace(/-([a-z])/g, (_, m: string) => m.toUpperCase());
const id = /^[\p{L}\p{N}_-]{1,64}$/u;

/** Reads an address; null when it names no page of the app (the «صفحه پیدا نشد» page). */
export function parsePlace(url: string): Place | null {
  let u: URL;
  let parts: string[];
  try {
    u = new URL(url, 'http://app.local');
    parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return null;
  }
  if (parts.length > 2) return null;
  const [name = '', sub = null] = parts;
  if (name && (!/^[a-z]+(-[a-z]+)*$/.test(name) || !known.has(unslug(name)))) return null;
  if (sub !== null && !id.test(sub)) return null;
  const farm = u.searchParams.get('farm');
  return { page: unslug(name), sub, farm: farm && id.test(farm) ? farm : null };
}

export const lostPlace = (url: string): Place => ({ ...home, raw: url });

export function placeUrl(p: Place) {
  if (p.raw) return p.raw;
  // Kept readable: Persian pond names stay as letters in the address bar, and the farm stays in the app, not the address.
  return '/' + (p.page ? slug(p.page) + (p.sub ? '/' + p.sub.replace(/[?#/%]/g, encodeURIComponent) : '') : '');
}

/**
 * Ponds appear in addresses by the name people use, `/ponds/4a` or `/ponds/نرسری-۱`, never by their database id. The
 * open farm's pages register its ponds here; an address read before they arrive waits for them (use-workspace-navigation).
 */
const pondIds = new Map<string, string>();
const pondSlugs = new Map<string, string>();
const pondWaiters = new Set<() => void>();
const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const slugOfLabel = (label: string) => toLatin(label.trim()).toLowerCase().replace(/\s+/g, '-');
let pondsKnown = false;
export function registerPonds(ponds: readonly { id: string; label: string }[]) {
  pondIds.clear();
  pondSlugs.clear();
  for (const p of ponds) {
    const slug = slugOfLabel(p.label);
    if (!pondIds.has(slug)) pondIds.set(slug, p.id);
    pondSlugs.set(p.id, slug);
  }
  pondsKnown = true;
  pondWaiters.forEach((wake) => wake());
}
export const pondSlug = (pond: string) => pondSlugs.get(pond) ?? pond;
/** The pond an address names: its id, null if the farm has no such pond, undefined while its ponds are not known yet. */
export const pondFromSlug = (slug: string): string | null | undefined =>
  pondIds.get(slugOfLabel(slug)) ?? (pondSlugs.has(slug) ? slug : pondsKnown ? null : undefined);
export function onPonds(wake: () => void) {
  pondWaiters.add(wake);
  return () => void pondWaiters.delete(wake);
}

const decoded = (path: string) => {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
};
export const currentUrl = () => (browser ? decoded(window.location.pathname) + window.location.search : '/');

// The address the app was opened with. A signed-out visitor goes to «ورود» first and comes back to it.
let entry: string | null = browser ? currentUrl() : null;
/**
 * The address a signed-in page starts at: the opening one until the person moves to another page (the router may
 * mount the first page twice around «ورود», and rewrite the address in between), then the current one.
 */
export function takeEntry(): Place {
  const url = entry ?? currentUrl();
  return parsePlace(url) ?? lostPlace(url);
}
export function forgetEntry() {
  entry = null;
}

/** Writes the page's address over the current history entry, keeping the entry's own state. */
export function showUrl(p: Place) {
  if (!browser) return;
  const url = placeUrl(p);
  if (url !== currentUrl()) window.history.replaceState(window.history.state, '', url);
}
