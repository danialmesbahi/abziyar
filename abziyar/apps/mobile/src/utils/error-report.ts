import { redactErrorText } from '@abziyar/domain';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from './api';

/**
 * Sends uncaught errors to POST /client-errors so support can see them
 * (handoff/support/runbook.fa.md). Farm data is removed here, before the
 * report leaves the phone, and again on the server. Best effort: a report that
 * cannot be sent (offline, or the app is closing) is dropped, never retried.
 */

/** Set at export time, e.g. EXPO_PUBLIC_BUILD_ID=$(git rev-parse --short HEAD). */
const BUILD = process.env.EXPO_PUBLIC_BUILD_ID?.trim();
const LABEL = /^[0-9A-Za-z._+-]{1,64}$/;
const PLATFORMS = ['ios', 'android', 'web', 'windows', 'macos'];
/** A crash loop must not flood the server from one phone. */
const MAX_PER_SESSION = 10;

let route: string | null = null;
let sent = 0;
const seen = new Set<string>();
let installed = false;

/** The screen the person was on; kept for the next report. */
export function setErrorRoute(path: string | null) {
  route = path;
}

export function reportError(error: unknown, fatal = false): void {
  try {
    const e = error instanceof Error ? error : new Error(typeof error === 'string' ? error : 'non-error thrown');
    const message = redactErrorText(`${fatal ? '[fatal] ' : ''}${e.name}: ${e.message}`);
    const stack = e.stack ? redactErrorText(e.stack, { stack: true }) : null;
    const key = message + (stack?.split('\n')[1] ?? '');
    if (seen.has(key) || sent >= MAX_PER_SESSION) return;
    seen.add(key);
    sent++;
    const version = Constants.expoConfig?.version ?? '0';
    void api('/client-errors', {
      method: 'POST',
      body: {
        message,
        stack,
        appVersion: LABEL.test(version) ? version : '0',
        build: BUILD && LABEL.test(BUILD) ? BUILD : null,
        platform: PLATFORMS.includes(Platform.OS) ? Platform.OS : 'other',
        route: route ? redactErrorText(route, { max: 200 }) : null,
        occurredAt: new Date().toISOString(),
      },
    }).catch(() => {});
  } catch {
    // Reporting must never throw from inside an error handler.
  }
}

type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
type ErrorUtilsLike = { getGlobalHandler(): GlobalHandler; setGlobalHandler(h: GlobalHandler): void };

/** Hooks the uncaught-error handlers once: React Native's ErrorUtils, or the browser's window events. */
export function installErrorReporting(): void {
  if (installed) return;
  installed = true;
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    window.addEventListener('error', (ev) => reportError(ev.error ?? ev.message));
    window.addEventListener('unhandledrejection', (ev) => reportError(ev.reason));
    return;
  }
  const utils = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
  if (!utils) return;
  const previous = utils.getGlobalHandler();
  utils.setGlobalHandler((error, isFatal) => {
    reportError(error, !!isFatal);
    previous(error, isFatal);
  });
}
