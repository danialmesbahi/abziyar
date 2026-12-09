import { usePathname } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { browser, currentUrl, forgetEntry, lostPlace, parsePlace, placeUrl, showUrl, takeEntry, type Place } from './url';

const same = (a: Place, b: Place) => a.page === b.page && a.sub === b.sub && a.farm === b.farm && a.raw === b.raw;

/**
 * The page of a role without a farm (the team's panel, the consultant): one address per page, so refresh, bookmarks
 * and Back/Forward open it. The page stays mounted: only the part that changes is drawn again.
 */
export function usePlace(): [Place, (next: Place) => void] {
  const [place, setPlace] = useState<Place>(() => (browser ? takeEntry() : { page: '', sub: null, farm: null }));
  const now = useRef(place);
  now.current = place;
  const go = useCallback((next: Place) => {
    if (same(now.current, next)) return;
    now.current = next;
    forgetEntry();
    if (browser) window.history.pushState(window.history.state, '', placeUrl(next));
    setPlace(next);
  }, []);
  useEffect(() => {
    if (!browser) return;
    const onPop = (event: PopStateEvent) => {
      const next = parsePlace(currentUrl()) ?? lostPlace(currentUrl());
      event.stopImmediatePropagation();
      forgetEntry();
      now.current = next;
      setPlace(next);
    };
    window.addEventListener('popstate', onPop, true);
    return () => window.removeEventListener('popstate', onPop, true);
  }, []);
  useKeepUrl(() => now.current);
  return [place, go];
}

/**
 * The router writes its own address when it changes screens (after «ورود» it is «/», sometimes with leftover
 * parameters). The page on screen writes its address back over it, unless the router left for «ورود».
 */
export function useKeepUrl(get: () => Place) {
  const routerPath = usePathname();
  const read = useRef(get);
  read.current = get;
  useEffect(() => {
    if (!browser) return;
    const frame = requestAnimationFrame(() => {
      if (parsePlace(currentUrl())) showUrl(read.current());
    });
    return () => cancelAnimationFrame(frame);
  }, [routerPath]);
}
