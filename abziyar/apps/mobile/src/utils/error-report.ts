import { ErrorReportQueue, type ErrorSendResult, redactErrorText, uuidv7 } from '@abziyar/domain';
import Constants from 'expo-constants';
import { getRandomValues } from 'expo-crypto';
import { AppState, Platform } from 'react-native';
import { read, write } from '@/morning/storage';
import { api, ApiError } from './api';

/**
 * Sends uncaught errors and unhandled promise rejections to POST
 * /client-errors so support can see them (handoff/support/runbook.fa.md).
 * Farm data is removed here, before the report is stored or leaves the phone,
 * and again on the server. A report that cannot be sent yet (offline, or the
 * app closes first) is kept in the app's own storage (SQLite on the phone,
 * IndexedDB on the web), at most the last 20, and sent at the next start or
 * when the app comes back to the front or online.
 */

/** Set at export time, e.g. EXPO_PUBLIC_BUILD_ID=$(git rev-parse --short HEAD). */
const BUILD = process.env.EXPO_PUBLIC_BUILD_ID?.trim();
const LABEL = /^[0-9A-Za-z._+-]{1,64}$/;
const PLATFORMS = ['ios', 'android', 'web', 'windows', 'macos'];
/** A crash loop must not flood the server from one phone. */
const MAX_PER_SESSION = 10;
/** How long a fatal error waits for its report to be stored before the app closes. */
const FATAL_STORE_WAIT_MS = 1500;
const STORAGE_KEY = 'support:client-errors';

type Report = {
  id: string;
  message: string;
  stack: string | null;
  appVersion: string;
  build: string | null;
  platform: string;
  route: string | null;
  occurredAt: string;
};

async function send(report: Report): Promise<ErrorSendResult> {
  try {
    await api('/client-errors', { method: 'POST', body: report });
    return 'sent';
  } catch (e) {
    const status = e instanceof ApiError ? e.status : 0;
    // Offline, busy, failing, or an older API without this endpoint: try again later.
    if (status === 0 || status === 404 || status === 429 || status >= 500) return 'retry';
    return 'drop';
  }
}

const queue = new ErrorReportQueue<Report>(
  {
    read: () => read<Report[]>(STORAGE_KEY),
    write: (items) => write(STORAGE_KEY, items),
  },
  send,
);

let route: string | null = null;
let sent = 0;
const seen = new Set<string>();
let installed = false;

/** The screen the person was on; kept for the next report. */
export function setErrorRoute(path: string | null) {
  route = path;
}

/** Sends the reports kept from earlier. Never throws. */
export function flushErrorReports(): Promise<void> {
  return queue.flush().then(
    () => undefined,
    () => undefined,
  );
}

/** Stores the report, then tries to send it. Resolves once it is stored. */
export function reportError(error: unknown, fatal = false): Promise<void> {
  try {
    const e = error instanceof Error ? error : new Error(typeof error === 'string' ? error : 'non-error thrown');
    const message = redactErrorText(`${fatal ? '[fatal] ' : ''}${e.name}: ${e.message}`);
    const stack = e.stack ? redactErrorText(e.stack, { stack: true }) : null;
    const key = message + (stack?.split('\n')[1] ?? '');
    if (seen.has(key) || sent >= MAX_PER_SESSION) return Promise.resolve();
    seen.add(key);
    sent++;
    const version = Constants.expoConfig?.version ?? '0';
    const report: Report = {
      id: uuidv7(Date.now(), (b) => void getRandomValues(b)),
      message,
      stack,
      appVersion: LABEL.test(version) ? version : '0',
      build: BUILD && LABEL.test(BUILD) ? BUILD : null,
      platform: PLATFORMS.includes(Platform.OS) ? Platform.OS : 'other',
      route: route ? redactErrorText(route, { max: 200 }) : null,
      occurredAt: new Date().toISOString(),
    };
    const stored = queue.add(report).catch(() => undefined);
    void stored.then(flushErrorReports);
    return stored;
  } catch {
    // Reporting must never throw from inside an error handler.
    return Promise.resolve();
  }
}

type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
type ErrorUtilsLike = { getGlobalHandler(): GlobalHandler; setGlobalHandler(h: GlobalHandler): void };
type RejectionTracker = (options: {
  allRejections: boolean;
  onUnhandled: (id: number, error: unknown) => void;
  onHandled: (id: number) => void;
}) => void;

/**
 * Hooks the uncaught-error handlers once: React Native's ErrorUtils and the
 * Hermes promise rejection tracker on the phone, or the browser's window
 * events. Also sends what earlier runs kept.
 */
export function installErrorReporting(): void {
  if (installed) return;
  installed = true;
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    window.addEventListener('error', (ev) => void reportError(ev.error ?? ev.message));
    window.addEventListener('unhandledrejection', (ev) => void reportError(ev.reason));
    window.addEventListener('online', () => void flushErrorReports());
  } else {
    const utils = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
    if (utils) {
      const previous = utils.getGlobalHandler();
      utils.setGlobalHandler((error, isFatal) => {
        const stored = reportError(error, !!isFatal);
        if (!isFatal) return previous(error, isFatal);
        // The default handler closes the app: give the report a moment to reach storage first.
        const wait = new Promise((resolve) => setTimeout(resolve, FATAL_STORE_WAIT_MS));
        void Promise.race([stored, wait]).then(() => previous(error, isFatal));
      });
    }
    // Hermes' own Promise reports nothing by itself in release builds. This
    // replaces React Native's development tracker, so warn as it did there.
    const hermes = (globalThis as { HermesInternal?: { enablePromiseRejectionTracker?: RejectionTracker } }).HermesInternal;
    hermes?.enablePromiseRejectionTracker?.({
      allRejections: true,
      onUnhandled: (_id, error) => {
        if (__DEV__) console.warn('Possible unhandled promise rejection:', error);
        void reportError(error);
      },
      onHandled: () => {},
    });
    AppState.addEventListener('change', (state) => {
      if (state === 'active') void flushErrorReports();
    });
  }
  void flushErrorReports();
}
