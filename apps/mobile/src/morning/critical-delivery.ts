import type { Round } from './model';

export type CriticalNotice = {
  id: string;
  pondId: string;
  occurredAt: string;
  oxygen: number;
  threshold: number;
  actionAt?: string;
  closedAt?: string;
  receivedAt?: string;
  receivedEpoch?: string;
};

export function latestNotice(round: Round, pondId: string) {
  return round.notices?.find((n) => n.pondId === pondId && !n.closedAt);
}

export function openNotice(round: Round, notice: CriticalNotice): Round {
  const old = latestNotice(round, notice.pondId);
  if (
    old?.occurredAt === notice.occurredAt &&
    old.oxygen === notice.oxygen &&
    old.threshold === notice.threshold
  )
    return round;
  const corrected = old ? updateNotice(round, old.pondId, { closedAt: new Date().toISOString() }) : round;
  return { ...corrected, notices: [...(corrected.notices ?? []), notice] };
}

export function updateNotice(
  round: Round,
  pondId: string,
  values: { actionAt?: string; closedAt?: string },
): Round {
  const old = latestNotice(round, pondId);
  if (!old) return round;
  return {
    ...round,
    notices: round.notices!.map((n) => (n !== old ? n : { ...n, ...values, receivedAt: undefined })),
  };
}

export function pendingNotices(round: Round, epoch?: string) {
  return (round.notices ?? []).filter(
    (n) => !n.receivedAt || (epoch && n.receivedEpoch && epoch !== n.receivedEpoch),
  );
}
export function applyNoticeReceipt(
  round: Round,
  sent: CriticalNotice,
  receivedAt: string,
  epoch?: string,
): Round {
  const notices = round.notices?.map((n) =>
    n.id === sent.id && n.actionAt === sent.actionAt && n.closedAt === sent.closedAt
      ? { ...n, receivedAt, receivedEpoch: epoch }
      : n,
  );
  return { ...round, notices };
}
