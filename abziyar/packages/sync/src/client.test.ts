import { describe, expect, it } from 'vitest';
import {
  type Change,
  MAX_OPS_PER_PUSH,
  MemoryStore,
  type OpResult,
  type PullResponse,
  type PushRequest,
  type PushResponse,
  type SyncOp,
  syncFarm,
  type Transport,
} from './index';

const farm = '019a8f6e-0000-7000-8000-0000000000f1';
let n = 0;
const uuid = () => `019a8f6e-0000-7000-8000-${String(++n).padStart(12, '0')}`;
const op = (): SyncOp => ({
  kind: 'create',
  opId: uuid(),
  recordId: uuid(),
  occurredAt: '2026-11-16T05:30:00+03:30',
  entity: 'mortalities',
  data: {},
});

/** A small stand-in for the API: applies every op once and serves changes in order. */
class FakeServer implements Transport {
  epoch = uuid();
  seq = 0;
  answers = new Map<string, OpResult>();
  changes: Change[] = [];
  pushes = 0;
  pulls = 0;
  /** Leave out this many answers from the next push. */
  dropAnswers = 0;

  async push(req: PushRequest): Promise<PushResponse> {
    this.pushes++;
    const results = req.ops.map((o) => {
      const seen = this.answers.get(o.opId);
      if (seen) return { ...seen, repeated: true };
      const r: OpResult = { opId: o.opId, status: 'applied', seq: ++this.seq, version: 1 };
      this.answers.set(o.opId, r);
      this.changes.push({ entity: o.entity, seq: this.seq, record: { id: o.recordId, farmId: req.farmId, version: 1 } });
      return r;
    });
    if (this.dropAnswers) results.splice(0, this.dropAnswers);
    this.dropAnswers = 0;
    return { protocol: 1, epoch: this.epoch, results };
  }

  async pull(q: { farmId: string; after: number; epoch?: string; limit?: number }): Promise<PullResponse> {
    this.pulls++;
    const epochChanged = q.epoch !== undefined && q.epoch !== this.epoch;
    const from = epochChanged ? 0 : q.after;
    const all = this.changes.filter((c) => c.seq > from);
    const changes = all.slice(0, q.limit ?? 500);
    return {
      protocol: 1,
      epoch: this.epoch,
      epochChanged,
      changes,
      next: changes.at(-1)?.seq ?? from,
      hasMore: all.length > changes.length,
    };
  }

  /** Restored from a backup taken before the last `lost` ops. */
  restore(lost: number) {
    this.epoch = uuid();
    const keep = this.changes.length - lost;
    for (const c of this.changes.slice(keep)) {
      for (const [id, a] of this.answers) if (a.status === 'applied' && a.seq === c.seq) this.answers.delete(id);
    }
    this.changes = this.changes.slice(0, keep);
    this.seq = this.changes.at(-1)?.seq ?? 0;
  }
}

const statuses = (s: MemoryStore) => s.outbox.map((e) => e.status);

describe('syncFarm', () => {
  it('sends the queue in batches, receives every change and marks the farm synced', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    const count = MAX_OPS_PER_PUSH * 2 + 50;
    for (let i = 0; i < count; i++) phone.enqueue(farm, op());

    const r = await syncFarm(farm, phone, server, () => new Date('2026-11-16T10:00:00Z'));

    expect(server.pushes).toBe(3);
    expect(server.pulls).toBe(1);
    expect(r).toEqual({ applied: count, rejected: 0, conflicts: 0, held: 0, received: count, complete: true });
    expect(phone.table('mortalities').size).toBe(count);
    expect(phone.state.get(farm)).toEqual({ after: count, epoch: server.epoch, syncedAt: new Date('2026-11-16T10:00:00Z') });
  });

  it('keeps pulling while the server has more', async () => {
    const server = new FakeServer();
    const writer = new MemoryStore();
    for (let i = 0; i < 1200; i++) writer.enqueue(farm, op());
    await syncFarm(farm, writer, server);

    const reader = new MemoryStore();
    server.pulls = 0;
    const r = await syncFarm(farm, reader, server);
    expect(server.pulls).toBe(3);
    expect(r.received).toBe(1200);
    expect(reader.table('mortalities').size).toBe(1200);
  });

  it('stops without saving anything when the server leaves an op unanswered', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    phone.enqueue(farm, op());
    phone.enqueue(farm, op());
    server.dropAnswers = 1;

    await expect(syncFarm(farm, phone, server)).rejects.toThrow('server did not answer every op');
    expect(statuses(phone)).toEqual(['pending', 'pending']);
    expect(phone.state.get(farm)?.syncedAt ?? null).toBeNull();

    // Next time the server answers both; the one it already applied comes back as a repeat.
    const r = await syncFarm(farm, phone, server);
    expect(statuses(phone)).toEqual(['applied', 'applied']);
    expect(r.complete).toBe(true);
    expect(server.changes).toHaveLength(2);
  });

  it('after a restore found on pull, sends applied ops again and pulls from the start', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    for (let i = 0; i < 3; i++) phone.enqueue(farm, op());
    await syncFarm(farm, phone, server);

    server.restore(2); // the last two ops are gone from the server
    const r = await syncFarm(farm, phone, server);

    expect(r.complete).toBe(true);
    expect(server.changes).toHaveLength(3);
    expect(phone.table('mortalities').size).toBe(3);
    expect(phone.state.get(farm)?.epoch).toBe(server.epoch);
    expect(phone.state.get(farm)?.after).toBe(3);
  });

  it('after a restore found on push, starts over within the same sync', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    phone.enqueue(farm, op());
    await syncFarm(farm, phone, server);

    server.restore(1);
    phone.enqueue(farm, op());
    const r = await syncFarm(farm, phone, server);

    expect(r.complete).toBe(true);
    expect(server.changes).toHaveLength(2);
    expect(phone.table('mortalities').size).toBe(2);
    expect(phone.state.get(farm)?.epoch).toBe(server.epoch);
  });

  it('after a restore that kept the old epoch, a new change numbered below the cursor starts over', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    for (let i = 0; i < 3; i++) phone.enqueue(farm, op());
    await syncFarm(farm, phone, server);

    const epoch = server.epoch;
    server.restore(2);
    server.epoch = epoch; // restored without the epoch step
    phone.enqueue(farm, op()); // gets change 2, below the phone's cursor 3
    const r = await syncFarm(farm, phone, server);

    expect(r.complete).toBe(true);
    expect(server.changes).toHaveLength(4);
    expect(phone.table('mortalities').size).toBe(4);
    expect(phone.state.get(farm)?.after).toBe(4);
  });

  it('gives up when the epoch changes twice in one sync', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    phone.enqueue(farm, op());
    await syncFarm(farm, phone, server);

    const pull = server.pull.bind(server);
    server.pull = async (q) => {
      server.epoch = uuid(); // a new epoch on every pull
      return pull(q);
    };
    await expect(syncFarm(farm, phone, server)).rejects.toThrow('epoch changed twice');
  });

  it('is not complete while ops are still waiting', async () => {
    const server = new FakeServer();
    const phone = new MemoryStore();
    phone.enqueue(farm, op());
    const pull = server.pull.bind(server);
    server.pull = async (q) => {
      phone.enqueue(farm, op()); // entered on the phone during the sync
      server.pull = pull;
      return pull(q);
    };
    const r = await syncFarm(farm, phone, server);
    expect(r.complete).toBe(false);
    expect(phone.state.get(farm)?.syncedAt ?? null).toBeNull();
  });
});
