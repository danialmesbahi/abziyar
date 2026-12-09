import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import type { Destination } from './desktop-nav';

export const initialView = {
  farm: null as string | null,
  day: null as string | null,
  slot: 'morning' as 'morning' | 'evening',
  destination: 'today' as Destination,
  meal: null as number | null,
  closing: false,
  observation: null as { kind:'mortality'|'exchange'|'note'; pond:string } | null,
  taskPond: null as string | null,
  directoryPond: null as string | null,
  page: 'today' as 'today' | 'entry' | 'review',
  editing: null as string | null,
  chooser: false,
  skipPond: null as string | null,
  timePond: null as string | null,
  partial: false,
};
type View = typeof initialView;
type Marker = { session: string; index: number };
const browser = Platform.OS === 'web' && typeof window !== 'undefined';
const equal = (a: View, b: View) => (Object.keys(a) as (keyof View)[]).every((key) => a[key] === b[key]);

// The browser stores only a cursor. Farm membership, forms, readings and past views never come from a URL.
export function useWorkspaceNavigation() {
  // The first screen opens on the round the clock is in, so after 15:00 «امروز» never draws the morning round first
  // (Mahdi 2026-12-09). The farm's own schedule corrects this guess through `settle` once its plan is in.
  const [first] = useState<View>(() => {
    const now = new Date();
    return { ...initialView, slot: now.getHours() >= 15 ? 'evening' : 'morning' };
  });
  const [view, setView] = useState(first);
  const [session] = useState(() => Math.random().toString(36).slice(2) + Date.now().toString(36));
  const stackRef = useRef({ views: [first], index: 0, session });
  const canLeave = useRef<(target: View) => boolean>(() => true);
  const registerGuard = useCallback((guard: (target: View) => boolean) => {
    canLeave.current = guard;
    return () => {
      if (canLeave.current === guard) canLeave.current = () => true;
    };
  }, []);
  const patch = useCallback(
    (changes: Partial<View>) =>
      setView((old) => {
        const next = { ...old, ...changes };
        if ((old.farm !== next.farm || old.day !== next.day || old.slot !== next.slot) && !canLeave.current(next)) return old;
        return equal(old, next) ? old : next;
      }),
    [],
  );

  /** Corrects the screen in place: no new back step is added. */
  // It corrects the view on screen, not the stack's last entry: a caller's layout effect can run before this hook's
  // own effect has pushed a just-opened view, and correcting the stack entry then sent a tab tap back to the page it
  // left (the evening «امروز» tab from «ثبت‌های امروز» needed two taps).
  const settle = useCallback((changes: Partial<View>) => {
    setView((old) => {
      const next = { ...old, ...changes };
      const stack = stackRef.current;
      if (equal(old, stack.views[stack.index]!)) stack.views[stack.index] = next;
      return equal(old, next) ? old : next;
    });
  }, []);

  useLayoutEffect(() => {
    const stack = stackRef.current;
    const current = stack.views[stack.index]!;
    if (equal(view, current)) return;
    if (browser) {
      // Preserve Expo Router's own entry id on the shared document. It still owns all route changes.
      const marker: Marker = { session: stack.session, index: stack.index };
      window.history.replaceState({ ...window.history.state, abziyarView: marker }, '');
    }
    if (stack.index > 0 && equal(view, stack.views[stack.index - 1]!)) {
      stack.index -= 1;
      if (browser) window.history.back();
      return;
    }
    stack.views.splice(stack.index + 1, Infinity, view);
    stack.index += 1;
    if (browser) {
      const marker: Marker = { session: stack.session, index: stack.index };
      window.history.pushState({ ...window.history.state, abziyarView: marker }, '');
    }
  }, [view]);

  useEffect(() => {
    const stack = stackRef.current;
    const restore = (index: number) => {
      const target = stack.views[index];
      if (!target) return false;
      if (!canLeave.current(target)) return false;
      stack.index = index;
      setView(target);
      return true;
    };
    if (browser) {
      const onPop = (event: PopStateEvent) => {
        const cursor = event.state?.abziyarView as Marker | undefined;
        if (cursor?.session !== stack.session || !stack.views[cursor.index]) return;
        event.stopImmediatePropagation();
        if (cursor.index !== stack.index && !restore(cursor.index)) {
          window.history.go(stack.index - cursor.index);
        }
      };
      window.addEventListener('popstate', onPop, true);
      return () => window.removeEventListener('popstate', onPop, true);
    }
    if (Platform.OS === 'android') {
      const handle = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!stack.index) return !canLeave.current(initialView);
        restore(stack.index - 1);
        return true;
      });
      return () => handle.remove();
    }
  }, []);
  return { view, patch, settle, registerGuard };
}
export type WorkspaceNavigation = ReturnType<typeof useWorkspaceNavigation>;
