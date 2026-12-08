import { describe, expect, it } from 'vitest';
import { ERROR_QUEUE_LIMIT, ErrorReportQueue, type ErrorQueueStore, type ErrorSendResult } from './error-queue';

type Report = { id: string; message: string };

/** Stands in for the phone's storage; JSON round trip like SQLite and IndexedDB. */
class MemoryStore implements ErrorQueueStore<Report> {
  value: string | null = null;
  async read() {
    return this.value ? (JSON.parse(this.value) as Report[]) : null;
  }
  async write(items: Report[]) {
    this.value = JSON.stringify(items);
  }
}

const report = (n: number): Report => ({ id: `r${n}`, message: `Error: e${n}` });
const ids = async (q: ErrorReportQueue<Report>) => (await q.pending()).map((r) => r.id);

describe('ErrorReportQueue', () => {
  it('keeps reports while offline and sends them once the server answers', async () => {
    const store = new MemoryStore();
    let online = false;
    const sent: string[] = [];
    const q = new ErrorReportQueue<Report>(store, async (r) => {
      if (!online) throw new Error('network');
      sent.push(r.id);
      return 'sent';
    });
    await q.add(report(1));
    await q.add(report(2));
    expect(await q.flush()).toEqual({ sent: 0, left: 2 });
    expect(await ids(q)).toEqual(['r1', 'r2']);

    online = true;
    expect(await q.flush()).toEqual({ sent: 2, left: 0 });
    expect(sent).toEqual(['r1', 'r2']);
    expect(await ids(q)).toEqual([]);
  });

  it('survives a restart: a new queue on the same storage sends what the old one kept', async () => {
    const store = new MemoryStore();
    await new ErrorReportQueue<Report>(store, async () => 'retry').add(report(1));
    const sent: string[] = [];
    const next = new ErrorReportQueue<Report>(store, async (r) => (sent.push(r.id), 'sent'));
    expect(await next.flush()).toEqual({ sent: 1, left: 0 });
    expect(sent).toEqual(['r1']);
  });

  it('keeps only the newest reports', async () => {
    const q = new ErrorReportQueue<Report>(new MemoryStore(), async () => 'retry');
    for (let i = 1; i <= ERROR_QUEUE_LIMIT + 5; i++) await q.add(report(i));
    const kept = await ids(q);
    expect(kept).toHaveLength(ERROR_QUEUE_LIMIT);
    expect(kept[0]).toBe('r6');
    expect(kept.at(-1)).toBe(`r${ERROR_QUEUE_LIMIT + 5}`);
  });

  it('drops a report the server refuses for good, and stops at the first one to retry', async () => {
    const answers: Record<string, ErrorSendResult> = { r1: 'drop', r2: 'sent', r3: 'retry', r4: 'sent' };
    const tried: string[] = [];
    const q = new ErrorReportQueue<Report>(new MemoryStore(), async (r) => (tried.push(r.id), answers[r.id]!));
    for (const n of [1, 2, 3, 4]) await q.add(report(n));
    expect(await q.flush()).toEqual({ sent: 1, left: 2 });
    expect(tried).toEqual(['r1', 'r2', 'r3']);
    expect(await ids(q)).toEqual(['r3', 'r4']);
  });

  it('does not lose a report added while a flush is sending', async () => {
    const store = new MemoryStore();
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const q = new ErrorReportQueue<Report>(store, async (r) => {
      if (r.id === 'r1') await gate;
      return r.id === 'r1' ? 'sent' : 'retry';
    });
    await q.add(report(1));
    const flushing = q.flush();
    await q.add(report(2));
    release();
    expect(await flushing).toEqual({ sent: 1, left: 1 });
    expect(await ids(q)).toEqual(['r2']);
  });

  it('runs one flush at a time and never stores a report twice', async () => {
    let calls = 0;
    const q = new ErrorReportQueue<Report>(new MemoryStore(), async () => (calls++, 'sent'));
    await q.add(report(1));
    await q.add(report(1));
    const [a, b] = await Promise.all([q.flush(), q.flush()]);
    expect(a).toBe(b);
    expect(calls).toBe(1);
  });
});
