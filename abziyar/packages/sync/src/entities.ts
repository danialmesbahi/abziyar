import { z } from 'zod';

/**
 * The farm records that sync between phones and the server. Field names match
 * the server columns (camelCase). Ranges reject typing mistakes at entry; the
 * expert cannot edit a record later, so a wrong number must be stopped here.
 */

const day = z.iso.date();
const id = z.uuid();

/** Fields a daily pond record always carries; fixed once created. */
const pondDay = { pondId: id, cycleId: id, localDate: day };

export const pondCycleFields = {
  stockedOn: day,
  stockedCount: z.int().min(1).max(10_000_000),
  targetHarvestG: z.number().min(1).max(80).nullable(),
  closedOn: day.nullable(),
  // ک۹-۲: where the post-larvae came from, optional batch and first weight.
  hatchery: z.string().trim().min(2).max(80).nullable().optional(),
  batch: z.string().trim().min(1).max(40).nullable().optional(),
  initialWeightMg: z.number().positive().max(5000).nullable().optional(),
  // ک۱۲: the cycle these shrimp were moved from; the day count continues from its stocking.
  sourceCycleId: id.nullable().optional(),
};

/** ک۹-۳: total weight and one of mean weight or count per kilo; buyer and price may come later from the owner. */
export const harvestKinds = ['partial', 'final'] as const;
export const harvestFields = {
  weightKg: z.number().positive().max(200_000),
  avgWeightG: z.number().positive().max(80).nullable().optional(),
  countPerKg: z.number().positive().max(100_000).nullable().optional(),
  buyer: z.string().trim().min(1).max(80).nullable().optional(),
  pricePerKg: z.number().positive().max(100_000_000).nullable().optional(),
};

/** ک۱۲: one destination of a transfer, recorded on the source cycle's day. */
export const transferFields = {
  weightKg: z.number().positive().max(200_000),
  count: z.int().min(1).max(10_000_000),
  avgWeightG: z.number().min(0.001).max(80),
};

export const waterReadingFields = {
  oxygenMgL: z.number().min(0).max(25).nullable(),
  tempC: z.number().min(5).max(45).nullable(),
};

export const feedingFields = { feedKg: z.number().min(0).max(5000) };
export const mortalityFields = {
  /** Older clients counted dead shrimp; since 2026-12-09 the field weighs them (kg) instead. */
  count: z.int().min(0).max(1_000_000).optional(),
  weightKg: z.number().min(0).max(100_000).optional(),
};
export const biometryFields = {
  sampleCount: z.int().min(1).max(2000),
  avgWeightG: z.number().min(0.001).max(80),
};
export const survivalMethods = ['cast_net', 'harvest_count', 'estimate'] as const;
export type SurvivalMethod = (typeof survivalMethods)[number];
export const survivalFields = {
  survivalPct: z.number().positive().max(100),
  // Older clients recorded only the percentage. Do not assign them a method retroactively.
  method: z.enum(survivalMethods).optional(),
};

const atLeastOneReading = (d: { oxygenMgL?: number | null; tempC?: number | null }) =>
  d.oxygenMgL != null || d.tempC != null;

export const skipReasons = ['empty_pond', 'equipment_failure', 'inaccessible', 'other'] as const;
const slot = z.enum(['morning', 'evening']);
const roundBase = { ...pondDay, slot, roundId: id, submittedAt: z.iso.datetime({ offset: true }) };
const measured = z.object({
  ...roundBase,
  oxygenMgL: z.number().min(0).max(20).multipleOf(0.1),
  tempC: z.number().min(5).max(45).multipleOf(0.1),
  aeratorStartedAt: z.iso.datetime({ offset: true }).optional(),
}).strict();
const skipped = z.object({
  ...roundBase, oxygenMgL: z.null(), tempC: z.null(),
  skipReason: z.enum(skipReasons), skipNote: z.string().trim().min(4).max(250).optional(),
}).strict().refine(row => (row.skipReason === 'other') === (row.skipNote !== undefined));
const legacy = z.object({ ...pondDay, slot, ...waterReadingFields }).strict().refine(atLeastOneReading);

/** What a create op carries, per entity. */
export const createData = {
  pond_cycles: z
    .object({ pondId: id, ...pondCycleFields })
    .strict()
    .refine((d) => d.closedOn == null || d.closedOn >= d.stockedOn, { message: 'closed_before_stocked' }),
  water_readings: z.union([legacy, measured, skipped]),
  feedings: z
    .object({ ...pondDay, meal: z.int().min(1).max(12), feedItemId: id.optional(), skipReason: z.string().trim().min(1).max(250).optional(), ...feedingFields })
    .strict().refine(d => !d.skipReason || (d.feedKg === 0 && !d.feedItemId)),
  mortalities: z.object({ ...pondDay, ...mortalityFields }).strict().refine((d) => d.count != null || d.weightKg != null, { message: 'amount_required' }),
  water_exchanges: z.object({ ...pondDay, percent: z.number().min(0).max(100) }).strict(),
  pond_notes: z.object({ ...pondDay, body: z.string().trim().min(1).max(1000) }).strict(),
  biometries: z.object({ ...pondDay, ...biometryFields }).strict(),
  survival_estimates: z.object({ ...pondDay, ...survivalFields }).strict(),
  harvests: z
    .object({ ...pondDay, kind: z.enum(harvestKinds), ...harvestFields })
    .strict()
    .refine((d) => d.avgWeightG != null || d.countPerKg != null, { message: 'size_required' }),
  transfers: z
    .object({ ...pondDay, toPondId: id, toCycleId: id, closesSource: z.boolean(), ...transferFields })
    .strict()
    .refine((d) => d.toPondId !== d.pondId, { message: 'same_pond' }),
} as const;

/** What an update op may change, per entity: values only, never the pond, cycle or day. */
export const updateData = {
  pond_cycles: z.object(pondCycleFields).partial().strict(),
  water_readings: z.object(waterReadingFields).partial().strict(),
  feedings: z.object(feedingFields).partial().strict(),
  mortalities: z.object(mortalityFields).partial().strict(),
  water_exchanges: z.object({percent:z.number().min(0).max(100)}).partial().strict(),
  pond_notes: z.object({ body: z.string().trim().min(1).max(1000) }).partial().strict(),
  biometries: z.object(biometryFields).partial().strict(),
  survival_estimates: z.object(survivalFields).partial().strict(),
  harvests: z.object(harvestFields).partial().strict(),
  transfers: z.object(transferFields).partial().strict(),
} as const;

export type Entity = keyof typeof createData;
export const ENTITIES = Object.keys(createData) as Entity[];
export const entity = z.enum(ENTITIES as [Entity, ...Entity[]]);

/** Entities only the farm owner may create: none since the expert starts cycles too (ک۹-۱). */
export const OWNER_ONLY_CREATE: ReadonlySet<Entity> = new Set([]);
