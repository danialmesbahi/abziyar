import {
  MAX_OPS_PER_PUSH,
  PROTOCOL_VERSION,
  type OpResult,
  type PushRequest,
  type PushResponse,
} from '@abziyar/sync';
import type { Round, Row } from './model';

export function needsReceipt(row: Row, epoch?: string) {
  return (
    !!row.op &&
    (!row.receipt ||
      (row.receipt.status === 'applied' && !!epoch && !!row.receiptEpoch && row.receiptEpoch !== epoch))
  );
}
export async function sendPending(
  farm: string,
  round: Round,
  epoch: string | undefined,
  push: (req: PushRequest) => Promise<PushResponse>,
  acknowledge: (results: OpResult[], epoch: string) => Promise<void>,
) {
  const pending = Object.values(round.rows).flatMap((row) =>
    row.op && needsReceipt(row, epoch) ? [row.op] : [],
  );
  for (let i = 0; i < pending.length; i += MAX_OPS_PER_PUSH) {
    const ops = pending.slice(i, i + MAX_OPS_PER_PUSH);
    const response = await push({ protocol: PROTOCOL_VERSION, farmId: farm, ops });
    const ids = new Set(ops.map((op) => op.opId));
    const results = response.results.filter((r) => ids.has(r.opId));
    await acknowledge(results, response.epoch);
    if (new Set(results.map((r) => r.opId)).size !== ops.length) throw new Error('incomplete_receipts');
  }
}
export function withReceipts(round: Round, results: OpResult[], epoch: string): Round {
  const receipts = new Map(results.map((r) => [r.opId, r]));
  const rows = { ...round.rows };
  for (const [id, row] of Object.entries(rows)) {
    const receipt = row.op && receipts.get(row.op.opId);
    if (receipt) rows[id] = { ...row, receipt, receiptEpoch: epoch };
  }
  return { ...round, rows };
}
