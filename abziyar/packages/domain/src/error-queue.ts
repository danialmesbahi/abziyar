/**
 * Error reports that could not be sent yet (offline, or the app closed first),
 * kept in the phone's own storage and sent later. Reports are redacted before
 * they are added, so nothing here ever holds farm data. Only the newest
 * `limit` reports are kept.
 */

export const ERROR_QUEUE_LIMIT = 20;

/** Where the list is kept: SQLite on the phone, IndexedDB in the browser. */
export interface ErrorQueueStore<T> {
  read(): Promise<T[] | null>;
  write(items: T[]): Promise<void>;
}

/**
 * The server's answer for one report: `sent` (202) and `drop` (refused for
 * good, e.g. 400) remove it; `retry` (offline, 429, 5xx) keeps it and stops
 * this round, since the next report would most likely fail the same way.
 */
export type ErrorSendResult = 'sent' | 'drop' | 'retry';

export class ErrorReportQueue<T extends { id: string }> {
  private lock: Promise<unknown> = Promise.resolve();
  private flushing: Promise<{ sent: number; left: number }> | null = null;

  constructor(
    private readonly store: ErrorQueueStore<T>,
    private readonly send: (item: T) => Promise<ErrorSendResult>,
    private readonly limit = ERROR_QUEUE_LIMIT,
  ) {}

  /** Keeps a report; the oldest go first once there are more than `limit`. */
  add(item: T): Promise<void> {
    return this.locked(async () => {
      const items = (await this.store.read()) ?? [];
      if (items.some((i) => i.id === item.id)) return;
      await this.store.write([...items, item].slice(-this.limit));
    });
  }

  /** Sends what is kept, oldest first. One flush at a time; a second call waits for the first. */
  flush(): Promise<{ sent: number; left: number }> {
    this.flushing ??= this.run().finally(() => {
      this.flushing = null;
    });
    return this.flushing;
  }

  /** Reports still waiting. */
  async pending(): Promise<T[]> {
    return this.locked(async () => (await this.store.read()) ?? []);
  }

  private async run(): Promise<{ sent: number; left: number }> {
    const items = await this.pending();
    let sent = 0;
    for (const item of items) {
      let result: ErrorSendResult;
      try {
        result = await this.send(item);
      } catch {
        result = 'retry';
      }
      if (result === 'retry') break;
      if (result === 'sent') sent++;
      // Read again: reports added while this one was on its way must not be overwritten.
      await this.locked(async () => {
        const now = (await this.store.read()) ?? [];
        await this.store.write(now.filter((i) => i.id !== item.id));
      });
    }
    return { sent, left: (await this.pending()).length };
  }

  /** Storage steps run one after another; sending does not hold the lock. */
  private locked<R>(fn: () => Promise<R>): Promise<R> {
    const next = this.lock.then(fn, fn);
    this.lock = next.catch(() => undefined);
    return next;
  }
}
