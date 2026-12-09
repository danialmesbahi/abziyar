import { z } from 'zod';
import { createData, type Entity, entity, updateData } from './entities';

/**
 * Sync protocol between the phone and the server. See docs/sync.md.
 *
 * Compatibility is by protocol version and time, not app releases: the server
 * keeps accepting a protocol for 30 days after it is replaced, longer than the
 * 14 days a phone may stay offline.
 */
export const PROTOCOL_VERSION = 1;
export const SUPPORT_WINDOW_DAYS = 30;
/** When each protocol stopped being current (null: still current). */
export const PROTOCOLS: Readonly<Record<number, { replacedOn: string | null }>> = {
  1: { replacedOn: null },
};

export function protocolSupported(version: number, today: Date = new Date()): boolean {
  const p = PROTOCOLS[version];
  if (!p) return false;
  if (p.replacedOn === null) return true;
  const until = Date.parse(`${p.replacedOn}T00:00:00Z`) + SUPPORT_WINDOW_DAYS * 86_400_000;
  return today.getTime() < until;
}

export const MAX_OPS_PER_PUSH = 200;
export const MAX_CHANGES_PER_PULL = 500;

const opBase = {
  /** Made on the phone (UUIDv7). The same op sent twice is applied once. */
  opId: z.uuid(),
  recordId: z.uuid(),
  /** When it happened, by the phone's clock. */
  occurredAt: z.iso.datetime({ offset: true }),
};

const createOp = z.object({ ...opBase, kind: z.literal('create'), entity, data: z.record(z.string(), z.unknown()) });
const updateOp = z.object({
  ...opBase,
  kind: z.literal('update'),
  entity,
  baseVersion: z.int().min(1),
  data: z.record(z.string(), z.unknown()),
});
const deleteOp = z.object({ ...opBase, kind: z.literal('delete'), entity, baseVersion: z.int().min(1) });

/** An op as it travels; its data is checked per entity by parseOpData. */
export const syncOp = z.discriminatedUnion('kind', [createOp, updateOp, deleteOp]);
export type SyncOp = z.infer<typeof syncOp>;

export const pushRequest = z.object({
  protocol: z.int(),
  farmId: z.uuid(),
  ops: z.array(syncOp).min(1).max(MAX_OPS_PER_PUSH),
  /** Operations still waiting on this device after this push; the owner's «در صف» column (م۲-۲). */
  queued: z.int().min(0).max(100_000).optional(),
  /** The app's version, for the team's «سلامت گوشی‌ها» (ت۳-۱). */
  appVersion: z.string().max(20).optional(),
});
export type PushRequest = z.infer<typeof pushRequest>;

/**
 * Why an op was not applied. The phone keeps the record with this reason so
 * the expert can see and fix it; nothing is dropped silently.
 */
export const REJECT_REASONS = [
  'day_closed',
  'invalid_data',
  'not_allowed',
  'not_found',
  'already_exists',
  'duplicate_slot',
  'after_submission',
  'round_mismatch',
  'before_stocking',
  'cycle_closed',
  'edit_window_passed',
  'unknown_pond_or_cycle',
  /** ک۹: the pond already has an open cycle (started on another phone). */
  'cycle_open',
  /** The phone's clock is ahead of real time by more than CLOCK_GRACE_MS, so the round's times cannot be trusted. */
  'clock_ahead',
] as const;
/** A phone clock this far ahead of the server is still accepted (minutes of drift are common). */
export const CLOCK_GRACE_MS = 5 * 60_000;
export type RejectReason = (typeof REJECT_REASONS)[number];

export type OpResult =
  | { opId: string; status: 'applied'; seq: number; version: number; repeated?: boolean }
  | { opId: string; status: 'rejected'; reason: RejectReason; detail?: string; repeated?: boolean }
  | { opId: string; status: 'conflict'; currentVersion: number; repeated?: boolean }
  /** Received after the user's access was revoked: kept for the owner's review (board م۶), not in any number yet. */
  | { opId: string; status: 'held'; repeated?: boolean };

export type PushResponse = { protocol: number; epoch: string; results: OpResult[] };

export type Change = { entity: Entity; seq: number; record: Record<string, unknown> };
export type PullResponse = {
  protocol: number;
  epoch: string;
  /** True when the phone's epoch is not the server's, or its cursor is past the server's last change
   * (restored without a new epoch): drop the cursor, pull from 0, resend pending ops. */
  epochChanged: boolean;
  changes: Change[];
  /** Pass as `after` on the next pull. */
  next: number;
  hasMore: boolean;
};

/** Checks an op's data against its entity. Returns the parsed data or null. */
export function parseOpData(op: SyncOp): Record<string, unknown> | null {
  if (op.kind === 'delete') return {};
  const schema = op.kind === 'create' ? createData[op.entity] : updateData[op.entity];
  const r = schema.safeParse(op.data);
  if (!r.success) return null;
  if (op.kind === 'update' && Object.keys(r.data).length === 0) return null;
  return r.data as Record<string, unknown>;
}
