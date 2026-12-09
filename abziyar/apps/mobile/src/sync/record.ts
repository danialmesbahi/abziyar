import { uuidv7 } from '@abziyar/domain';
import { type Entity, parseOpData, type SyncOp, syncOp } from '@abziyar/sync';
import { getRandomValues } from 'expo-crypto';

/** The entry does not pass the entity's checks; nothing was queued. */
export class InvalidRecord extends Error {
  constructor(readonly entity: Entity) {
    super('invalid_data');
  }
}

// Ids made in one go (a transfer's cycles, then its moves) keep their order: the pending ops are sent sorted by id.
let lastMs = 0;
const newId = () => {
  const now = Date.now();
  lastMs = now > lastMs ? now : lastMs + 1;
  return uuidv7(lastMs, (b) => void getRandomValues(b));
};

/**
 * Builds an op from what the user entered, checked against the same rules the
 * server uses. A record that would be refused is stopped here, because the
 * expert cannot edit it later.
 */
function checked(op: SyncOp): SyncOp {
  const data = syncOp.safeParse(op).success ? parseOpData(op) : null;
  if (!data) throw new InvalidRecord(op.entity);
  return op.kind === 'delete' ? op : { ...op, data };
}

export function createOp(entity: Entity, data: Record<string, unknown>): SyncOp {
  return checked({ kind: 'create', opId: newId(), recordId: newId(), occurredAt: new Date().toISOString(), entity, data });
}

/** `version` is the record's version as the phone shows it (ViewRecord.version). */
export function updateOp(entity: Entity, recordId: string, version: number, data: Record<string, unknown>): SyncOp {
  return checked({
    kind: 'update',
    opId: newId(),
    recordId,
    occurredAt: new Date().toISOString(),
    entity,
    baseVersion: version,
    data,
  });
}

export function deleteOp(entity: Entity, recordId: string, version: number): SyncOp {
  return checked({ kind: 'delete', opId: newId(), recordId, occurredAt: new Date().toISOString(), entity, baseVersion: version });
}
