import type { Round } from './model';

export type CriticalNotice = {
  id: string;
  pondId: string;
  occurredAt: string;
  oxygen: number;
  threshold: number;
  actionAt?: string;
  closedAt?: string;
  /** «اندازه‌گیری دوباره»: follow-up readings after the alert, oldest first (پ-۴). */
  rechecks?: { at: string; oxygen: number }[];
  /** The follow-up reading that rose to the threshold; until then the alert stays open and red. */
  resolvedAt?: string;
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
  values: { actionAt?: string; closedAt?: string; rechecks?: CriticalNotice['rechecks']; resolvedAt?: string },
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
    n.id === sent.id && n.actionAt === sent.actionAt && n.closedAt === sent.closedAt &&
      (n.rechecks?.length ?? 0) === (sent.rechecks?.length ?? 0) && n.resolvedAt === sent.resolvedAt
      ? { ...n, receivedAt, receivedEpoch: epoch }
      : n,
  );
  return { ...round, notices };
}

/** Alerts still open on this phone: not corrected away and not yet back above the threshold. */
export function openAlerts(round: Round) {
  return (round.notices ?? []).filter((n) => !n.closedAt && !n.resolvedAt);
}

/** Minutes between follow-up readings, from the farm protocol's «بعد از ۳۰ دقیقه دوباره اندازه بگیرید». */
export const RECHECK_MINUTES = 30;

/** When the next follow-up reading is due: 30 minutes after the last reading or the aerator. */
export function nextRecheck(n: CriticalNotice) {
  const last = n.rechecks?.at(-1)?.at ?? n.actionAt ?? n.occurredAt;
  return new Date(Date.parse(last) + RECHECK_MINUTES * 60_000).toISOString();
}

/** Records a follow-up reading; one at or above the threshold resolves the alert. */
export function addRecheck(round: Round, pondId: string, at: string, oxygen: number): Round {
  const old = latestNotice(round, pondId);
  if (!old || old.resolvedAt) return round;
  const rechecks = [...(old.rechecks ?? []), { at, oxygen }];
  return updateNotice(round, pondId, { rechecks, ...(oxygen >= old.threshold ? { resolvedAt: at } : {}) });
}
