/**
 * A calculated number is never shown without its basis. When the inputs are
 * missing or the maths is undefined, the UI shows «قابل محاسبه نیست» instead
 * of a misleading number (architecture plan v2.1).
 */
export type CalcFlag =
  /** A partial harvest happened after the latest biometry: average weight is stale. */
  | 'needs-fresh-biometry'
  /** Mid-cycle value (FCR before the final harvest). */
  | 'estimated';

export type CalcResult<T> =
  | { ok: true; value: T; formulaVersion: string; flags: CalcFlag[] }
  | { ok: false; reason: NotComputableReason; formulaVersion: string };

export type NotComputableReason =
  | 'missing-survival-estimate'
  | 'missing-biometry'
  | 'harvest-count-unknown'
  | 'non-positive-population'
  | 'non-positive-denominator';

export const FORMULA_VERSION = 'pop-2.1';

export const ok = <T>(value: T, flags: CalcFlag[] = []): CalcResult<T> => ({
  ok: true,
  value,
  formulaVersion: FORMULA_VERSION,
  flags,
});

export const notComputable = <T>(reason: NotComputableReason): CalcResult<T> => ({
  ok: false,
  reason,
  formulaVersion: FORMULA_VERSION,
});
