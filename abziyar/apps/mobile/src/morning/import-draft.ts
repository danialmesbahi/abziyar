import {
  emptyForm,
  inspect,
  measuredAt,
  reading,
  type Context,
  type Field,
  type Round,
  type SkipReason,
} from './model';

const reasons = new Map<string, SkipReason>([
  ['استخر خالی است', 'empty_pond'],
  ['دستگاه اندازه‌گیری خراب است', 'equipment_failure'],
  ['دسترسی نشد', 'inaccessible'],
  ['دلیل دیگر', 'other'],
]);
const object = (x: unknown): Record<string, unknown> =>
  x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
const text = (x: unknown) => (typeof x === 'string' ? x : '');

/** Import only the account, farm, day and cycle that are open. The source stays intact. */
export function importDraft(raw: unknown, context: Context, round: Round): Round {
  const old = object(raw);
  const entries = object(old.entries);
  for (const pond of context.ponds) {
    if (old.current === pond.cycleId) round.current = pond.id;
    const entry = object(entries[pond.cycleId]);
    if (!Object.keys(entry).length) continue;
    const form = emptyForm();
    form.oxygen = text(entry.oxygen);
    form.temp = text(entry.temperature);
    form.time = text(entry.time)
      .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
      .padStart(5, '0');
    if (!entry.time) form.time = '';
    const skipped = object(entry.skippedReason);
    form.reason = reasons.get(text(skipped.reason || entry.reason));
    form.note = text(skipped.note || entry.note);
    for (const field of ['oxygen', 'temp'] as Field[]) {
      const prior = object(object(entry.confirmations)[field === 'temp' ? 'temperature' : 'oxygen']);
      const at = text(prior.confirmedAt);
      if (Number.isFinite(Date.parse(at)) && reading(text(prior.value)) === reading(form[field])) {
        const previous = object(prior.previous).value;
        form.confirmed[field] = {
          at,
          value: reading(form[field]),
          previous: typeof previous === 'number' ? previous : null,
        };
      }
    }
    const at = measuredAt(context.day, form.time, context.timeZone);
    const valid = inspect(form, pond);
    const skippedValid =
      entry.status === 'skipped' && form.reason && (form.reason !== 'other' || form.note.trim().length >= 4);
    const measuredValid =
      entry.status === 'measured' && !form.reason && !Object.keys(valid.errors).length && !valid.needs.length;
    if (at && (measuredValid || skippedValid)) {
      const alert = object(entry.critical);
      const actionAt = text(alert.actedAt);
      const critical =
        !!entry.critical ||
        (measuredValid && context.threshold !== null && reading(form.oxygen) < context.threshold);
      round.rows[pond.id] = {
        form,
        occurredAt: at,
        critical: !!critical,
        threshold: typeof alert.threshold === 'number' ? alert.threshold : context.threshold,
        ...(alert.state === 'open' && { action: 'later' }),
        ...(alert.state === 'acted' &&
          Number.isFinite(Date.parse(actionAt)) && { action: 'started', actionAt }),
      };
    } else if (form.oxygen || form.temp || form.reason || form.note || form.time)
      round.scratch[pond.id] = form;
  }
  return round;
}
