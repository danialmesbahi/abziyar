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
};

export const waterReadingFields = {
  oxygenMgL: z.number().min(0).max(25).nullable(),
  tempC: z.number().min(5).max(45).nullable(),
};

export const feedingFields = { feedKg: z.number().min(0).max(5000) };
export const mortalityFields = { count: z.int().min(0).max(1_000_000) };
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
  mortalities: z.object({ ...pondDay, ...mortalityFields }).strict(),
  water_exchanges: z.object({ ...pondDay, percent: z.number().min(0).max(100) }).strict(),
  biometries: z.object({ ...pondDay, ...biometryFields }).strict(),
  survival_estimates: z.object({ ...pondDay, ...survivalFields }).strict(),
} as const;

/** What an update op may change, per entity: values only, never the pond, cycle or day. */
export const updateData = {
  pond_cycles: z.object(pondCycleFields).partial().strict(),
  water_readings: z.object(waterReadingFields).partial().strict(),
  feedings: z.object(feedingFields).partial().strict(),
  mortalities: z.object(mortalityFields).partial().strict(),
  water_exchanges: z.object({percent:z.number().min(0).max(100)}).partial().strict(),
  biometries: z.object(biometryFields).partial().strict(),
  survival_estimates: z.object(survivalFields).partial().strict(),
} as const;

export type Entity = keyof typeof createData;
export const ENTITIES = Object.keys(createData) as Entity[];
export const entity = z.enum(ENTITIES as [Entity, ...Entity[]]);

/** Entities only the farm owner may create (the expert records daily data only). */
export const OWNER_ONLY_CREATE: ReadonlySet<Entity> = new Set(['pond_cycles']);
