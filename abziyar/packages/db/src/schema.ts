import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  customType,
  bigint,
  boolean,
  check,
  date,
  foreignKey,
  index,
  jsonb,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * Every farm-scoped table carries farm_id and is protected by FORCE ROW
 * LEVEL SECURITY (policies and column grants live in the custom migrations).
 * The app connects as a role without BYPASSRLS.
 */

export const membershipRole = pgEnum('membership_role', ['owner', 'farm_expert', 'storekeeper']);
export const pondType = pgEnum('pond_type', ['earthen', 'lined', 'nursery', 'reservoir']);

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

/** Billing unit: one customer of Abziyar (a farm owner's business). */
export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  name: text('name').notNull(),
  ownerMobile: text('owner_mobile').notNull(),
  status: text('status').notNull().default('active'),
  createdAt: createdAt(),
});

export const farms = pgTable('farms', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  accountId: uuid('account_id')
    .notNull()
    .references(() => accounts.id),
  name: text('name').notNull(),
  dailySchedule: jsonb('daily_schedule').$type<{
    day: string;
    items: { title: string; time?: string }[];
    /** Final amounts supplied by the published daily plan, scoped to the current cycle. */
    publishedFeedTargets?: { cycleId: string; meal: number; kg: number }[];
  }>(),
  criticalSteps: jsonb('critical_steps').$type<string[]>(),
  mortalityThreshold: integer('mortality_threshold'),
  oxygenThreshold: numeric('oxygen_threshold', { mode: 'number' }),
  province: text('province'),
  county: text('county'),
  /** «روز پرورش» is counted in this zone. */
  timeZone: text('time_zone').notNull().default('Asia/Tehran'),
  createdAt: createdAt(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  /** E.164 Iranian mobile, e.g. +989121234567. */
  mobile: text('mobile').notNull().unique(),
  fullName: text('full_name'),
  /** Abziyar company team (platform admin). */
  isPlatformStaff: boolean('is_platform_staff').notNull().default(false),
  createdAt: createdAt(),
  /** ت۵-۱ «مسدود کردن»: the team stops this person signing in, with the reason it gave. */
  blockedAt: timestamp('blocked_at', { withTimezone: true }),
  blockedReason: text('blocked_reason'),
});

/**
 * Boards ع۲-۱ to ع۲-۳: what each person has read in «اعلان‌ها» and their choices in «تنظیم اعلان‌ها». The inbox itself
 * is read from the events (alerts, day closures, reports), so only this per-person state is stored.
 */
export const notificationState = pgTable('notification_state', {
  userId: uuid('user_id').primaryKey().default(sql`app.current_user_id()`).references(() => users.id),
  /** «همه خوانده شد»: everything up to this moment is read. */
  readBefore: timestamp('read_before', { withTimezone: true }),
  /** Single items opened after readBefore. */
  readIds: jsonb('read_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  prefs: jsonb('prefs').$type<{ other?: boolean; day?: boolean; reports?: boolean; plan?: boolean; advisor?: boolean; payment?: boolean; billing?: boolean; quiet?: { on: boolean; from: string; to: string } }>().notNull().default(sql`'{}'::jsonb`),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const memberships = pgTable(
  'memberships',
  {
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    role: membershipRole('role').notNull(),
    hasStorekeeperRole: boolean('has_storekeeper_role').notNull().default(false),
    createdAt: createdAt(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.farmId, t.userId] }),
    check('secondary_storekeeper_requires_expert', sql`not ${t.hasStorekeeperRole} or ${t.role} = 'farm_expert'`),
  ],
);

export const ponds = pgTable(
  'ponds',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    /** Farm's own label: «1», «4a», «نرسری 1». */
    label: text('label').notNull(),
    oxygenThreshold: numeric('oxygen_threshold', { mode: 'number' }),
    /** ک۱۱-۳: a pond's own daily loss limit; null follows the farm's. */
    mortalityThreshold: integer('mortality_threshold'),
    sortOrder: integer('sort_order').notNull().default(0),
    areaM2: numeric('area_m2', { mode: 'number' }),
    depthM: numeric('depth_m', { mode: 'number' }),
    type: pondType('type').notNull().default('earthen'),
    createdAt: createdAt(),
  },
  (t) => [
    unique('ponds_farm_label_uq').on(t.farmId, t.label),
    // Target of composite FKs (farm_id, pond_id) so a record can never point
    // at another farm's pond.
    unique('ponds_farm_id_uq').on(t.farmId, t.id),
  ],
);

export const oxygenAlerts = pgTable('oxygen_alerts', {
  id: uuid('id').notNull(),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  authorId: uuid('author_id').notNull().references(() => users.id),
  pondId: uuid('pond_id').notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
  oxygen: numeric('oxygen', { mode: 'number' }).notNull(),
  threshold: numeric('threshold', { mode: 'number' }).notNull(),
  actionAt: timestamp('action_at', { withTimezone: true }),
  closedAt: timestamp('closed_at', { withTimezone: true }),
  /** «اندازه‌گیری دوباره» after the alert (پ-۴): each follow-up reading, oldest first. */
  rechecks: jsonb('rechecks').$type<{ at: string; oxygen: number }[]>().notNull().default(sql`'[]'::jsonb`),
  /** When a follow-up reading rose to the threshold or above; the alert stays open and red until then. */
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.farmId, t.authorId, t.id] }),
  foreignKey({ columns: [t.farmId, t.pondId], foreignColumns: [ponds.farmId, ponds.id] }),
  index('oxygen_alerts_farm_time_idx').on(t.farmId, t.occurredAt),
  check('oxygen_alerts_range_ck', sql`${t.oxygen} >= 0 AND ${t.oxygen} < ${t.threshold} AND ${t.threshold} <= 20`),
]);

/** One-time SMS login codes. Not farm-scoped; only the auth service touches it. */
export const otpChallenges = pgTable(
  'otp_challenges',
  {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  mobile: text('mobile').notNull(),
  codeHash: text('code_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  consumedAt: timestamp('consumed_at', { withTimezone: true }),
  createdAt: createdAt(),
  },
  (t) => [index('otp_challenges_mobile_created_idx').on(t.mobile, t.createdAt)],
);

/** A signed-in device. Phones keep a refresh token valid 14+ days for offline work. */
export const sessions = pgTable(
  'sessions',
  {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id),
  refreshHash: text('refresh_hash').notNull().unique(),
  /**
   * The token replaced by the last rotation stays valid for a short grace
   * period: on a weak farm connection the phone may never receive the new
   * token, and must not be signed out for it.
   */
  prevRefreshHash: text('prev_refresh_hash'),
  rotatedAt: timestamp('rotated_at', { withTimezone: true }),
  deviceLabel: text('device_label'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
  /** What the device last said it still had to send, and when (board م۲-۲ «در صف»). */
  queued: integer('queued'),
  queuedAt: timestamp('queued_at', { withTimezone: true }),
  /** ت۳-۱: the app version the device last reported with a push. */
  appVersion: text('app_version'),
  createdAt: createdAt(),
  },
  (t) => [index('sessions_prev_refresh_hash_idx').on(t.prevRefreshHash), index('sessions_user_idx').on(t.userId)],
);

// ---------------------------------------------------------------------------
// Offline sync (stage 2). See docs/sync.md.
// ---------------------------------------------------------------------------

/**
 * One row per farm. Its seq is the farm's change counter: every synced write
 * takes the next value while holding this row's lock until commit, so changes
 * become visible in seq order and a phone can never skip one.
 */
export const farmSync = pgTable('farm_sync', {
  farmId: uuid('farm_id')
    .primaryKey()
    .references(() => farms.id),
  seq: bigint('seq', { mode: 'number' }).notNull().default(0),
  /** Changes when the server is restored from backup; phones then resync from zero. */
  epoch: uuid('epoch').notNull().default(sql`uuidv7()`),
});

export const syncOpStatus = pgEnum('sync_op_status', ['applied', 'rejected', 'conflict']);

/** Every operation a phone sent, so a repeated send is answered, not applied twice. */
export const syncOps = pgTable(
  'sync_ops',
  {
    opId: uuid('op_id').notNull(),
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    entity: text('entity').notNull(),
    recordId: uuid('record_id').notNull(),
    kind: text('kind').notNull(),
    status: syncOpStatus('status').notNull(),
    /** Machine code for a rejection or conflict, e.g. «cycle_closed». */
    reason: text('reason'),
    /** The farm seq the op produced (applied only). */
    seq: bigint('seq', { mode: 'number' }),
    /** Applied: the record's new version. Conflict: the version on the server. */
    version: integer('version'),
    /** For a conflict: the version the phone edited and what it wanted to write. */
    baseVersion: integer('base_version'),
    proposed: jsonb('proposed'),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.farmId, t.userId, t.opId] }), index('sync_ops_farm_status_idx').on(t.farmId, t.status)],
);

/**
 * Board م۶: records a phone sends after its user's access was revoked. They are kept here, out of every number, until
 * the owner approves one (it is then written as the record it was, by its author) or sets it aside (it stays here).
 */
export const heldOps = pgTable(
  'held_ops',
  {
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    opId: uuid('op_id').notNull(),
    entity: text('entity').notNull(),
    recordId: uuid('record_id').notNull(),
    data: jsonb('data').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
    /** null while waiting; «approved» or «dismissed» once the owner decides. */
    decision: text('decision'),
    decidedBy: uuid('decided_by').references(() => users.id),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.farmId, t.userId, t.opId] }),
    index('held_ops_farm_waiting_idx').on(t.farmId).where(sql`decision IS NULL`),
    check('held_ops_decision', sql`decision IS NULL OR decision IN ('approved', 'dismissed')`),
  ],
);

/**
 * Board ک۶-۳: a colleague tells the owner a locked record is wrong. The record itself does not change; the owner keeps it
 * («درست است، همین بماند») or corrects it (م۸-۲), and the colleague sees which.
 */
export const recordReports = pgTable(
  'record_reports',
  {
    /** Made on the phone, so a report sent twice offline is kept once. */
    id: uuid('id').primaryKey(),
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    authorId: uuid('author_id')
      .notNull()
      .default(sql`app.current_user_id()`)
      .references(() => users.id),
    entity: text('entity').notNull(),
    recordId: uuid('record_id').notNull(),
    /** The colleague's number, optional: e.g. {"count": 5}. */
    proposed: jsonb('proposed').$type<Record<string, number>>(),
    note: text('note').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
    /** null while open; «kept» or «corrected» once the owner decides. */
    resolution: text('resolution'),
    resolvedBy: uuid('resolved_by').references(() => users.id),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (t) => [
    index('record_reports_farm_open_idx').on(t.farmId).where(sql`resolution IS NULL`),
    index('record_reports_record_idx').on(t.recordId),
    check('record_reports_note_ck', sql`length(trim(${t.note})) between 1 and 250`),
    check('record_reports_resolution_ck', sql`resolution IS NULL OR resolution IN ('kept', 'corrected')`),
  ],
);

/** Board ک۶-۴: each owner correction, with the values before and after and the reason, so no change is silent. */
export const recordCorrections = pgTable(
  'record_corrections',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    entity: text('entity').notNull(),
    recordId: uuid('record_id').notNull(),
    /** The record's version this correction made. */
    version: integer('version').notNull(),
    before: jsonb('before').$type<Record<string, unknown>>().notNull(),
    after: jsonb('after').$type<Record<string, unknown>>().notNull(),
    reason: text('reason').notNull(),
    reportId: uuid('report_id').references(() => recordReports.id),
    actorId: uuid('actor_id')
      .notNull()
      .default(sql`app.current_user_id()`)
      .references(() => users.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('record_corrections_record_idx').on(t.recordId),
    check('record_corrections_reason_ck', sql`length(trim(${t.reason})) between 1 and 250`),
  ],
);

/** Columns every synced farm record has. */
const syncedColumns = () => ({
  /** Made on the phone (UUIDv7), so a record has its id before it reaches the server. */
  id: uuid('id').primaryKey(),
  farmId: uuid('farm_id').notNull(),
  /** Bumped by each applied edit; an edit names the version it started from. */
  version: integer('version').notNull().default(1),
  /** Farm seq of the last change to this row; phones pull by it. */
  seq: bigint('seq', { mode: 'number' }).notNull(),
  createdBy: uuid('created_by')
    .notNull()
    .default(sql`app.current_user_id()`)
    .references(() => users.id),
  /** When it happened, by the phone's clock. Ordering uses seq, never this. */
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  /** Tombstone: records are never hard-deleted. */
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

/** One grow-out of one pond, from stocking to final harvest. */
export const pondCycles = pgTable(
  'pond_cycles',
  {
    ...syncedColumns(),
    pondId: uuid('pond_id').notNull(),
    stockedOn: date('stocked_on', { mode: 'string' }).notNull(),
    stockedCount: integer('stocked_count').notNull(),
    /** Weight the owner wants to harvest at, grams. */
    targetHarvestG: numeric('target_harvest_g', { mode: 'number' }),
    closedOn: date('closed_on', { mode: 'string' }),
    /** ک۹-۲: where the post-larvae came from («تکثیر نمونه، بوشهر»), the batch number and the first weight, all optional. */
    hatchery: text('hatchery'),
    batch: text('batch'),
    initialWeightMg: numeric('initial_weight_mg', { mode: 'number' }),
    /** ک۱۲: the nursery cycle this one was moved from; its day count continues from the nursery's stocking. */
    sourceCycleId: uuid('source_cycle_id'),
  },
  (t) => [
    // One open cycle per pond: a second start is refused until the first is closed by a final harvest.
    uniqueIndex('pond_cycles_open_uq').on(t.pondId).where(sql`${t.closedOn} is null and ${t.deletedAt} is null`),
    foreignKey({ columns: [t.farmId, t.pondId], foreignColumns: [ponds.farmId, ponds.id] }),
    unique('pond_cycles_farm_pond_id_uq').on(t.farmId, t.pondId, t.id),
    index('pond_cycles_farm_seq_idx').on(t.farmId, t.seq),
    check('pond_cycles_count_ck', sql`${t.stockedCount} > 0`),
    check('pond_cycles_closed_ck', sql`${t.closedOn} is null or ${t.closedOn} >= ${t.stockedOn}`),
  ],
);

/** Columns of a daily pond record: which pond, which cycle, which farm-local day. */
const pondDayColumns = () => ({
  ...syncedColumns(),
  pondId: uuid('pond_id').notNull(),
  cycleId: uuid('cycle_id').notNull(),
  /** Farm-local day (Gregorian ISO), the «روز» the record belongs to. */
  localDate: date('local_date', { mode: 'string' }).notNull(),
});

const pondDayConstraints = (
  name: string,
  t: { farmId: AnyPgColumn; pondId: AnyPgColumn; cycleId: AnyPgColumn; seq: AnyPgColumn },
) => [
  foreignKey({
    name: `${name}_cycle_fk`,
    columns: [t.farmId, t.pondId, t.cycleId],
    foreignColumns: [pondCycles.farmId, pondCycles.pondId, pondCycles.id],
  }),
  index(`${name}_farm_seq_idx`).on(t.farmId, t.seq),
];

export const readingSlot = pgEnum('reading_slot', ['morning', 'evening']);

/** Dissolved oxygen and water temperature, morning and evening rounds. */
export const waterReadings = pgTable(
  'water_readings',
  {
    ...pondDayColumns(),
    slot: readingSlot('slot').notNull(),
    roundId: uuid('round_id'),
    submittedAt: timestamp('submitted_at', { withTimezone: true, mode: 'string' }),
    skipReason: text('skip_reason'),
    skipNote: text('skip_note'),
    aeratorStartedAt: timestamp('aerator_started_at', { withTimezone: true, mode: 'string' }),
    oxygenMgL: numeric('oxygen_mg_l', { mode: 'number' }),
    tempC: numeric('temp_c', { mode: 'number' }),
  },
  (t) => [
    ...pondDayConstraints('water_readings', t),
    index('water_readings_round_idx').on(t.farmId, t.roundId).where(sql`${t.roundId} is not null`),
    // One morning and one evening reading per pond and day; a second phone's
    // copy is rejected so the expert sees it, instead of two numbers.
    uniqueIndex('water_readings_slot_uq').on(t.cycleId, t.localDate, t.slot).where(sql`${t.deletedAt} is null`),
    check('water_readings_any_ck', sql`
      case when ${t.roundId} is null then
        ${t.submittedAt} is null and ${t.skipReason} is null and ${t.skipNote} is null
        and ${t.aeratorStartedAt} is null and (${t.oxygenMgL} is not null or ${t.tempC} is not null)
      else
        ${t.submittedAt} is not null and ${t.occurredAt} <= ${t.submittedAt}
        and case when ${t.skipReason} is null then
          ${t.oxygenMgL} is not null and ${t.oxygenMgL} between 0 and 20
          and ${t.tempC} is not null and ${t.tempC} between 5 and 45 and ${t.skipNote} is null
          and (${t.aeratorStartedAt} is null or ${t.aeratorStartedAt} between ${t.occurredAt} and ${t.submittedAt})
        else ${t.oxygenMgL} is null and ${t.tempC} is null and ${t.aeratorStartedAt} is null
          and ${t.skipReason} in ('empty_pond','equipment_failure','inaccessible','other')
          and case when ${t.skipReason} = 'other' then ${t.skipNote} is not null and length(trim(${t.skipNote})) between 4 and 250 else ${t.skipNote} is null end
        end
      end`),
  ],
);

export const feedItems = pgTable('feed_items', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  name: text('name').notNull(),
  bagKg: numeric('bag_kg', { mode: 'number' }).notNull(),
}, t => [
  unique('feed_items_farm_id_uq').on(t.farmId, t.id),
  unique('feed_items_name_uq').on(t.farmId, t.name),
  check('feed_items_bag_ck', sql`${t.bagKg} > 0`),
]);

export const feedStockEntries = pgTable('feed_stock_entries', {
  id: uuid('id').primaryKey(),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  itemId: uuid('item_id').notNull(),
  actorId: uuid('actor_id').notNull().references(() => users.id),
  localDate: date('local_date', { mode: 'string' }).notNull(),
  deltaKg: numeric('delta_kg', { mode: 'number' }).notNull(),
  receivedKg: numeric('received_kg', { mode: 'number' }),
  countedKg: numeric('counted_kg', { mode: 'number' }),
  reason: text('reason'),
  /** Board ب۳: the stock that left or came back with a loan or transfer between farms. */
  loanId: uuid('loan_id').references((): AnyPgColumn => feedLoans.id),
  createdAt: createdAt(),
}, t => [
  foreignKey({ columns: [t.farmId, t.itemId], foreignColumns: [feedItems.farmId, feedItems.id] }),
  index('feed_stock_farm_item_idx').on(t.farmId, t.itemId),
  check('feed_stock_kind_ck', sql`(${t.loanId} is null and ${t.countedKg} is null and ${t.receivedKg} is not null and ${t.receivedKg} > 0 and ${t.deltaKg} = ${t.receivedKg}) or (${t.loanId} is null and ${t.receivedKg} is null and ${t.countedKg} is not null and ${t.countedKg} >= 0 and ${t.reason} is not null and length(trim(${t.reason})) > 0) or (${t.loanId} is not null and ${t.receivedKg} is null and ${t.countedKg} is null and ${t.deltaKg} <> 0)`),
]);

export const feedings = pgTable(
  'feedings',
  {
    ...pondDayColumns(),
    /** Meal number of the day, 1-based. */
    meal: integer('meal').notNull(),
    feedKg: numeric('feed_kg', { mode: 'number' }).notNull(),
    feedItemId: uuid('feed_item_id'),
    skipReason: text('skip_reason'),
  },
  (t) => [
    ...pondDayConstraints('feedings', t),
    check('feedings_skip_ck', sql`${t.skipReason} is null or (${t.feedKg} = 0 and ${t.feedItemId} is null and length(trim(${t.skipReason})) between 1 and 250)`),
    foreignKey({ columns: [t.farmId, t.feedItemId], foreignColumns: [feedItems.farmId, feedItems.id] }),
    uniqueIndex('feedings_meal_uq').on(t.cycleId, t.localDate, t.meal).where(sql`${t.deletedAt} is null`),
    check('feedings_meal_ck', sql`${t.meal} between 1 and 12`),
  ],
);

export const mortalities = pgTable(
  'mortalities',
  {
    ...pondDayColumns(),
    /** Dead shrimp counted (records from before 2026-12-09; the field now weighs them instead). */
    count: integer('count'),
    /** Dead shrimp weighed, kg: what the field technician records. It comes off the pond's biomass. */
    weightKg: numeric('weight_kg', { mode: 'number' }),
  },
  (t) => [
    ...pondDayConstraints('mortalities', t),
    check('mortalities_amount_ck', sql`${t.count} is not null or ${t.weightKg} is not null`),
  ],
);

export const waterExchanges = pgTable('water_exchanges', {
  ...pondDayColumns(), percent: numeric('percent', { mode:'number' }).notNull(),
}, t => [...pondDayConstraints('water_exchanges', t), check('water_exchange_pct_ck', sql`${t.percent} between 0 and 100`)]);

/** ک۴-۳: a short free-text note on a pond, locked once it reaches the server like any record. */
export const pondNotes = pgTable('pond_notes', {
  ...pondDayColumns(), body: text('body').notNull(),
}, t => [...pondDayConstraints('pond_notes', t), check('pond_notes_body_ck', sql`length(trim(${t.body})) between 1 and 1000`)]);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

/** A note's photos, sent after the note itself (ک۴-۳). Not synced to phones: read one by one. */
export const notePhotos = pgTable('note_photos', {
  id: uuid('id').primaryKey(),
  farmId: uuid('farm_id').notNull(),
  noteId: uuid('note_id').notNull().references(() => pondNotes.id),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  mime: text('mime').notNull(),
  bytes: bytea('bytes').notNull(),
  createdAt: createdAt(),
}, t => [
  index('note_photos_note_idx').on(t.noteId),
  check('note_photos_mime_ck', sql`${t.mime} in ('image/jpeg','image/png','image/webp','image/heic')`),
  check('note_photos_size_ck', sql`octet_length(${t.bytes}) <= 6000000`),
]);

export const farmDayClosures = pgTable('farm_day_closures', {
  farmId: uuid('farm_id').notNull().references(()=>farms.id),
  day: date('day', { mode:'string' }).notNull(),
  closedBy: uuid('closed_by').notNull().references(()=>users.id),
  closedAt: timestamp('closed_at', {withTimezone:true}).notNull(),
  receivedAt: timestamp('received_at', {withTimezone:true}).notNull().defaultNow(),
  expectedTasks: jsonb('expected_tasks').$type<string[]>(),
  missingAtClose: jsonb('missing_at_close').$type<{task:string;missing:string[]}[]>(),
  pendingIds: jsonb('pending_ids').$type<string[]>().notNull(),
}, t=>[primaryKey({columns:[t.farmId,t.day]})]);

export const biometries = pgTable(
  'biometries',
  {
    ...pondDayColumns(),
    sampleCount: integer('sample_count').notNull(),
    avgWeightG: numeric('avg_weight_g', { mode: 'number' }).notNull(),
  },
  (t) => [
    ...pondDayConstraints('biometries', t),
    uniqueIndex('biometries_day_uq').on(t.cycleId, t.localDate).where(sql`${t.deletedAt} is null`),
  ],
);

/** The expert's or owner's estimate of survival since stocking, percent. */
/** ک۱۱: every change of an alert threshold, with who made it; the newest is «آخرین تغییر». */
export const thresholdChanges = pgTable(
  'threshold_changes',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    farmId: uuid('farm_id')
      .notNull()
      .references(() => farms.id),
    /** Null for the farm's own value. */
    pondId: uuid('pond_id').references(() => ponds.id),
    field: text('field', { enum: ['oxygen', 'mortality'] }).notNull(),
    /** Null when a pond goes back to the farm's value. */
    value: numeric('value', { mode: 'number' }),
    actorId: uuid('actor_id').notNull().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index('threshold_changes_farm_idx').on(t.farmId, t.createdAt)],
);

/** ک۹-۳: a partial harvest keeps the cycle open, a final one closes it on its day (trigger in the migration). */
export const harvests = pgTable(
  'harvests',
  {
    ...pondDayColumns(),
    kind: text('kind', { enum: ['partial', 'final'] }).notNull(),
    weightKg: numeric('weight_kg', { mode: 'number' }).notNull(),
    avgWeightG: numeric('avg_weight_g', { mode: 'number' }),
    countPerKg: numeric('count_per_kg', { mode: 'number' }),
    buyer: text('buyer'),
    pricePerKg: numeric('price_per_kg', { mode: 'number' }),
  },
  (t) => [
    ...pondDayConstraints('harvests', t),
    check('harvests_kind_ck', sql`${t.kind} in ('partial','final')`),
    check('harvests_weight_ck', sql`${t.weightKg} > 0`),
    check('harvests_size_ck', sql`${t.avgWeightG} is not null or ${t.countPerKg} is not null`),
  ],
);

/**
 * ک۱۲: shrimp moved from a cycle (usually a nursery) to another pond. One row per destination, recorded on the source
 * cycle's day; the count is the destination's weight over that day's average weight. «همه نرسری» closes the source
 * cycle on its day (trigger in the migration).
 */
export const transfers = pgTable(
  'transfers',
  {
    ...pondDayColumns(),
    toPondId: uuid('to_pond_id').notNull(),
    toCycleId: uuid('to_cycle_id').notNull(),
    weightKg: numeric('weight_kg', { mode: 'number' }).notNull(),
    count: integer('count').notNull(),
    avgWeightG: numeric('avg_weight_g', { mode: 'number' }).notNull(),
    closesSource: boolean('closes_source').notNull().default(false),
  },
  (t) => [
    ...pondDayConstraints('transfers', t),
    foreignKey({
      name: 'transfers_to_cycle_fk',
      columns: [t.farmId, t.toPondId, t.toCycleId],
      foreignColumns: [pondCycles.farmId, pondCycles.pondId, pondCycles.id],
    }),
    check('transfers_amount_ck', sql`${t.weightKg} > 0 and ${t.count} > 0 and ${t.avgWeightG} > 0`),
    check('transfers_other_pond_ck', sql`${t.toPondId} <> ${t.pondId}`),
  ],
);

export const survivalEstimates = pgTable(
  'survival_estimates',
  {
    ...pondDayColumns(),
    survivalPct: numeric('survival_pct', { mode: 'number' }).notNull(),
    method: text('method', { enum: ['cast_net', 'harvest_count', 'estimate'] }),
  },
  (t) => [
    ...pondDayConstraints('survival_estimates', t),
    check('survival_method_ck', sql`${t.method} in ('cast_net','harvest_count','estimate')`),
    uniqueIndex('survival_estimates_day_uq').on(t.cycleId, t.localDate).where(sql`${t.deletedAt} is null`),
  ],
);

/**
 * Boards م۷ and م۱۱: consultants approved by the Abziyar team, what a farm asks of them and what it pays, month by
 * month. Money goes to Abziyar; the consultant's share is settled outside this table (company decision).
 */
export const consultants = pgTable('consultants', {
  userId: uuid('user_id').primaryKey().references(() => users.id),
  /** Shown to owners as written by the consultant (ش۴). */
  fullName: text('full_name').notNull(),
  specialty: text('specialty').notNull(),
  /** Tags behind the list filters: «کیفیت آب», «تغذیه», «بیماری». */
  topics: jsonb('topics').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  city: text('city').notNull(),
  years: integer('years'),
  bio: text('bio'),
  /** Toman per pond per month, visible only once the team approved it (ت۴-۱). */
  feePerPond: bigint('fee_per_pond', { mode: 'number' }),
  capacity: integer('capacity').notNull().default(0),
  acceptsExtra: boolean('accepts_extra').notNull().default(false),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  createdAt: createdAt(),
  /** ش۱-۱: the second capacity number; the free capacity is the smaller of the two. */
  maxFarms: integer('max_farms').notNull().default(0),
  /** ش۱-۱ «در فهرست مشاوران دیده شوم». Off takes the profile out of the list; running work goes on. */
  listed: boolean('listed').notNull().default(true),
  /** ش۴-۳: the account the team pays into, in the consultant's own name. */
  iban: text('iban'),
  /** ش۱-۶: a new fee waiting for the team (ت۴-۱); owners keep seeing fee_per_pond until then. */
  feeProposed: bigint('fee_proposed', { mode: 'number' }),
  feeProposedAt: timestamp('fee_proposed_at', { withTimezone: true }),
  /** ش۴-۴, ش۴-۵: review | fix while the team checks the profile; null once verified. */
  reviewState: text('review_state'),
  reviewNote: text('review_note'),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
}, (t) => [check('consultants_review_ck', sql`${t.reviewState} IS NULL OR ${t.reviewState} IN ('review', 'fix')`)]);

/** ش۴-۱, ش۴-۲: the photo and the documents. Documents go to the Abziyar team only, never to owners. */
export const consultantFiles = pgTable('consultant_files', {
  userId: uuid('user_id').notNull().references(() => users.id),
  /** photo | id_front | id_back | degree | experience */
  kind: text('kind').notNull(),
  mime: text('mime').notNull(),
  bytes: bytea('bytes').notNull(),
  /** pending | accepted | fix (ت۴-۱) */
  status: text('status').notNull().default('pending'),
  createdAt: createdAt(),
}, (t) => [
  primaryKey({ columns: [t.userId, t.kind] }),
  check('consultant_files_kind_ck', sql`${t.kind} IN ('photo', 'id_front', 'id_back', 'degree', 'experience')`),
  check('consultant_files_status_ck', sql`${t.status} IN ('pending', 'accepted', 'fix')`),
]);

/** ش۲: a consultant's recommendation for one pond. A message only: it changes no record. Never edited. */
export const consultNotes = pgTable('consult_notes', {
  id: uuid('id').primaryKey(),
  requestId: uuid('request_id').notNull().references(() => consultRequests.id),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  pondId: uuid('pond_id').notNull().references(() => ponds.id),
  consultantId: uuid('consultant_id').notNull().references(() => consultants.userId),
  consultantName: text('consultant_name').notNull(),
  body: text('body').notNull(),
  validUntil: date('valid_until', { mode: 'string' }),
  createdAt: createdAt(),
  seenAt: timestamp('seen_at', { withTimezone: true }),
  seenBy: uuid('seen_by').references(() => users.id),
  seenByName: text('seen_by_name'),
}, (t) => [
  index('consult_notes_farm_idx').on(t.farmId),
  index('consult_notes_consultant_idx').on(t.consultantId),
  check('consult_notes_body_ck', sql`length(${t.body}) BETWEEN 1 AND 1000`),
]);

export const consultRequests = pgTable('consult_requests', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  consultantId: uuid('consultant_id').notNull().references(() => consultants.userId),
  /** new | extra (more than the free capacity) | renewal (of renews). */
  kind: text('kind').notNull(),
  renews: uuid('renews'),
  pondIds: jsonb('pond_ids').$type<string[]>().notNull(),
  /** null: until the end of the selected ponds' cycles. */
  months: integer('months'),
  sections: jsonb('sections').$type<string[]>().notNull(),
  message: text('message'),
  feePerPond: bigint('fee_per_pond', { mode: 'number' }).notNull(),
  /** pending | declined | no_response | accepted | payment_expired | cancelled | active | ended | completed */
  status: text('status').notNull().default('pending'),
  sentAt: timestamp('sent_at', { withTimezone: true }).notNull().defaultNow(),
  respondedAt: timestamp('responded_at', { withTimezone: true }),
  declineReason: text('decline_reason'),
  payBy: timestamp('pay_by', { withTimezone: true }),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
}, (t) => [
  index('consult_requests_farm_idx').on(t.farmId),
  index('consult_requests_consultant_idx').on(t.consultantId),
  check('consult_requests_kind_ck', sql`${t.kind} IN ('new', 'extra', 'renewal')`),
  check('consult_requests_months_ck', sql`${t.months} IS NULL OR ${t.months} BETWEEN 1 AND 12`),
  check('consult_requests_message_ck', sql`${t.message} IS NULL OR length(${t.message}) <= 500`),
]);

export const consultPayments = pgTable('consult_payments', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  requestId: uuid('request_id').notNull().references(() => consultRequests.id),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  month: integer('month').notNull(),
  amount: bigint('amount', { mode: 'number' }).notNull(),
  periodFrom: timestamp('period_from', { withTimezone: true }),
  periodTo: timestamp('period_to', { withTimezone: true }),
  dueAt: timestamp('due_at', { withTimezone: true }).notNull(),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  tracking: text('tracking'),
  /** due | paid | cancelled */
  status: text('status').notNull().default('due'),
  /** ش۳, ت۴-۲: when the team paid the consultant's share, and the bank's tracking number. */
  payoutAt: timestamp('payout_at', { withTimezone: true }),
  payoutTracking: text('payout_tracking'),
}, (t) => [uniqueIndex('consult_payments_month_uq').on(t.requestId, t.month), index('consult_payments_farm_idx').on(t.farmId)]);

/** «وقتی ظرفیت خالی شد خبرم کن» (م۷-۱, م۷-۲). */
export const consultWatches = pgTable('consult_watches', {
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  consultantId: uuid('consultant_id').notNull().references(() => consultants.userId),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.farmId, t.consultantId] })]);

/** «مشاورتان در آبزیار نیست؟» (م۷-۱): the number an owner gave, for the team to invite by SMS. */
export const consultInvites = pgTable('consult_invites', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  mobile: text('mobile').notNull(),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('consult_invites_farm_mobile_uq').on(t.farmId, t.mobile)]);

/**
 * Boards م۱۲-۱ to م۱۲-۵: a farm's history from before Abziyar, read from the owner's Excel file. Kept apart from the
 * daily records: imported rows are locked, carry the «از اکسل» tag, never change today's numbers, and the whole
 * import can be taken back within 7 days.
 */
export const historyImports = pgTable('history_imports', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  fileName: text('file_name').notNull(),
  /** xlsx | csv */
  fileKind: text('file_kind').notNull(),
  sheets: integer('sheets').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  /** File rows imported (م۱۲-۴ «سطر وارد شد»). */
  rowsOk: integer('rows_ok').notNull().default(0),
  /** Rows imported with a warning tag, rows left aside (ponds marked «وارد نشود»). */
  rowsWarn: integer('rows_warn').notNull().default(0),
  rowsSkipped: integer('rows_skipped').notNull().default(0),
  /** Rows still to fix (م۱۲-۳): where in the file, the value, the problem and the suggestion. */
  problems: jsonb('problems').$type<unknown[]>().notNull().default(sql`'[]'::jsonb`),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  createdAt: createdAt(),
  revertedAt: timestamp('reverted_at', { withTimezone: true }),
}, (t) => [
  index('history_imports_farm_idx').on(t.farmId, t.createdAt),
  check('history_imports_kind_ck', sql`${t.fileKind} IN ('xlsx', 'csv')`),
]);

export const historyRecords = pgTable('history_records', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  importId: uuid('import_id').notNull().references(() => historyImports.id, { onDelete: 'cascade' }),
  farmId: uuid('farm_id').notNull(),
  /** null for a feed-store row, which belongs to the farm. */
  pondId: uuid('pond_id'),
  /** cycle | feeding | water | biometry | harvest | stock */
  kind: text('kind').notNull(),
  localDate: date('local_date', { mode: 'string' }).notNull(),
  data: jsonb('data').$type<Record<string, unknown>>().notNull(),
  /** Imported with a warning (م۱۲-۳ note 1). */
  warning: text('warning'),
}, (t) => [
  index('history_records_import_idx').on(t.importId),
  index('history_records_pond_idx').on(t.farmId, t.pondId, t.localDate),
  foreignKey({ columns: [t.farmId, t.pondId], foreignColumns: [ponds.farmId, ponds.id] }),
  check('history_records_kind_ck', sql`${t.kind} IN ('cycle', 'feeding', 'water', 'biometry', 'harvest', 'stock')`),
  check('history_records_pond_ck', sql`(${t.kind} = 'stock') = (${t.pondId} IS NULL)`),
]);

/**
 * ع۳: the owner's record of a manual deposit for one month's subscription bill. The bill itself is worked out from
 * the ponds' cycles (an active pond is one with a cycle open on any day of the month); only what the owner reports
 * and the Abziyar team's confirmation (ت۲) are kept. Month is the Persian «YYYY-MM».
 */
export const subscriptionPayments = pgTable('subscription_payments', {
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  month: text('month').notNull(),
  tracking: text('tracking').notNull(),
  paidOn: date('paid_on', { mode: 'string' }).notNull(),
  amount: integer('amount').notNull(),
  submittedBy: uuid('submitted_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
}, (t) => [
  primaryKey({ columns: [t.farmId, t.month] }),
  check('subscription_payments_month_ck', sql`${t.month} ~ '^[0-9]{4}-[0-9]{2}$'`),
  check('subscription_payments_tracking_ck', sql`length(trim(${t.tracking})) between 3 and 40`),
]);

/**
 * Boards ب۳-۱ to ب۳-۵: feed lent or moved to another farm, or borrowed from a farm outside Abziyar. A farm in Abziyar is
 * named by its id and confirms arrival in its own store; names are kept as written so each side can read the other's.
 */
export const feedLoans = pgTable('feed_loans', {
  id: uuid('id').primaryKey(),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  kind: text('kind', { enum: ['loan', 'transfer'] }).notNull(),
  side: text('side', { enum: ['gave', 'took'] }).notNull(),
  peerFarmId: uuid('peer_farm_id').references(() => farms.id),
  peerName: text('peer_name').notNull(),
  peerPhone: text('peer_phone'),
  farmName: text('farm_name').notNull(),
  itemId: uuid('item_id').notNull(),
  itemName: text('item_name').notNull(),
  bagKg: numeric('bag_kg', { mode: 'number' }).notNull(),
  kg: numeric('kg', { mode: 'number' }).notNull(),
  localDate: date('local_date', { mode: 'string' }).notNull(),
  dueOn: date('due_on', { mode: 'string' }),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  createdByName: text('created_by_name'),
  createdAt: createdAt(),
  arrivedAt: timestamp('arrived_at', { withTimezone: true }),
  arrivedKg: numeric('arrived_kg', { mode: 'number' }),
  arrivedByName: text('arrived_by_name'),
  arrivedReason: text('arrived_reason'),
  arrivedItemId: uuid('arrived_item_id'),
}, (t) => [
  foreignKey({ columns: [t.farmId, t.itemId], foreignColumns: [feedItems.farmId, feedItems.id] }),
  index('feed_loans_peer_idx').on(t.peerFarmId),
  check('feed_loans_kg_ck', sql`${t.kg} > 0 and (${t.arrivedKg} is null or ${t.arrivedKg} >= 0)`),
  check('feed_loans_peer_ck', sql`${t.peerFarmId} is null or (${t.side} = 'gave' and ${t.peerFarmId} <> ${t.farmId})`),
  check('feed_loans_due_ck', sql`${t.kind} = 'loan' or ${t.dueOn} is null`),
  check('feed_loans_name_ck', sql`length(trim(${t.peerName})) between 1 and 100`),
]);

/** Boards ب۳-۳ and ب۳-۵: a loan comes back in one or more parts. */
export const feedLoanReturns = pgTable('feed_loan_returns', {
  id: uuid('id').primaryKey(),
  loanId: uuid('loan_id').notNull().references(() => feedLoans.id),
  kg: numeric('kg', { mode: 'number' }).notNull(),
  localDate: date('local_date', { mode: 'string' }).notNull(),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  createdByName: text('created_by_name'),
  createdAt: createdAt(),
}, (t) => [index('feed_loan_returns_loan_idx').on(t.loanId), check('feed_loan_returns_kg_ck', sql`${t.kg} > 0`)]);

/** Boards ب۱-۲ and ب۱-۳: the optional waybill of a delivery, a photo or a PDF. The delivery never waits for it. */
export const feedStockPhotos = pgTable('feed_stock_photos', {
  id: uuid('id').primaryKey(),
  farmId: uuid('farm_id').notNull(),
  entryId: uuid('entry_id').notNull().references(() => feedStockEntries.id),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  mime: text('mime').notNull(),
  bytes: bytea('bytes').notNull(),
  createdAt: createdAt(),
}, t => [
  index('feed_stock_photos_entry_idx').on(t.entryId),
  check('feed_stock_photos_mime_ck', sql`${t.mime} in ('image/jpeg','image/png','image/webp','image/heic','application/pdf')`),
  check('feed_stock_photos_size_ck', sql`octet_length(${t.bytes}) <= 6000000`),
]);

/**
 * Boards د۱-۱ to د۱-۴: the smart advisor's plan for one pond and day, made at 19:00 the evening before. The owner can
 * change the amount until the pond's first meal of that day; the advisor's suggestion stays beside it.
 */
export const advisorPlans = pgTable('advisor_plans', {
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  day: date('day', { mode: 'string' }).notNull(),
  pondId: uuid('pond_id').notNull(),
  cycleId: uuid('cycle_id').notNull(),
  kg: numeric('kg', { mode: 'number' }).notNull(),
  meals: integer('meals').notNull(),
  todayKg: numeric('today_kg', { mode: 'number' }).notNull(),
  oxygenMin: numeric('oxygen_min', { mode: 'number' }).notNull(),
  aeratorFrom: text('aerator_from').notNull(),
  aeratorTo: text('aerator_to').notNull(),
  extraHours: integer('extra_hours').notNull().default(0),
  confidence: text('confidence', { enum: ['high', 'mid', 'low'] }).notNull(),
  basisDays: integer('basis_days').notNull(),
  basisBio: date('basis_bio', { mode: 'string' }),
  reasons: jsonb('reasons').$type<unknown[]>().notNull(),
  important: boolean('important').notNull().default(false),
  ownerKg: numeric('owner_kg', { mode: 'number' }),
  ownerReason: text('owner_reason'),
  changedBy: uuid('changed_by').references(() => users.id),
  changedByName: text('changed_by_name'),
  changedAt: timestamp('changed_at', { withTimezone: true, mode: 'string' }),
  createdAt: createdAt(),
}, (t) => [
  primaryKey({ columns: [t.farmId, t.day, t.pondId] }),
  check('advisor_plans_kg_ck', sql`${t.kg} >= 0 and ${t.kg} <= 5000 and (${t.ownerKg} is null or (${t.ownerKg} >= 0 and ${t.ownerKg} <= 5000))`),
  check('advisor_plans_meals_ck', sql`${t.meals} between 1 and 12`),
  check('advisor_plans_reason_ck', sql`(${t.ownerKg} is null) = (${t.ownerReason} is null) and (${t.ownerReason} is null or length(trim(${t.ownerReason})) between 1 and 250)`),
]);

/**
 * The farm workbook's team-set numbers for one cycle and day (feed-sheet.ts): feeding FCR (H), typed FCR (G), typed
 * feeding percent (I), typed weight forecast (K) and a growth target (O grams in P days). Written by the owner or
 * Abziyar staff through app.set_feed_sheet_input.
 */
export const feedSheetInputs = pgTable('feed_sheet_inputs', {
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  cycleId: uuid('cycle_id').notNull(),
  localDate: date('local_date', { mode: 'string' }).notNull(),
  feedingFcr: numeric('feeding_fcr', { mode: 'number' }),
  fcr: numeric('fcr', { mode: 'number' }),
  feedingPct: numeric('feeding_pct', { mode: 'number' }),
  nextWeightG: numeric('next_weight_g', { mode: 'number' }),
  targetGainG: numeric('target_gain_g', { mode: 'number' }),
  targetDays: integer('target_days'),
  setBy: uuid('set_by').notNull().references(() => users.id),
  setAt: timestamp('set_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, (t) => [
  primaryKey({ name: 'feed_sheet_inputs_pk', columns: [t.farmId, t.cycleId, t.localDate] }),
  check('feed_sheet_inputs_ck', sql`(${t.feedingFcr} is null or ${t.feedingFcr} between 0.3 and 5)
		and (${t.fcr} is null or ${t.fcr} between 0.3 and 5) and (${t.feedingPct} is null or ${t.feedingPct} between 0 and 100)
		and (${t.nextWeightG} is null or ${t.nextWeightG} between 0 and 200)
		and ((${t.targetGainG} is null) = (${t.targetDays} is null)) and (${t.targetDays} is null or ${t.targetDays} between 1 and 120)
		and (${t.targetGainG} is null or ${t.targetGainG} > 0)`),
]);

/** د۴-۲: each day's weight forecast for ten days ahead, kept to be measured against the biometry of that day. */
export const advisorForecasts = pgTable('advisor_forecasts', {
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  cycleId: uuid('cycle_id').notNull(),
  pondId: uuid('pond_id').notNull(),
  madeOn: date('made_on', { mode: 'string' }).notNull(),
  forDay: date('for_day', { mode: 'string' }).notNull(),
  weightG: numeric('weight_g', { mode: 'number' }).notNull(),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.farmId, t.cycleId, t.madeOn] }), index('advisor_forecasts_for_idx').on(t.farmId, t.forDay)]);

/** د۳-۲: a scenario the owner saved, to be compared with what really happened; applied when its actions went to the plan. */
export const advisorScenarios = pgTable('advisor_scenarios', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  farmId: uuid('farm_id').notNull().references(() => farms.id),
  pondId: uuid('pond_id').notNull(),
  cycleId: uuid('cycle_id').notNull(),
  levers: jsonb('levers').$type<Record<string, number>>().notNull(),
  result: jsonb('result').$type<Record<string, number | null>>().notNull(),
  applied: boolean('applied').notNull().default(false),
  endsOn: date('ends_on', { mode: 'string' }),
  createdBy: uuid('created_by').notNull().default(sql`app.current_user_id()`).references(() => users.id),
  createdAt: createdAt(),
}, (t) => [index('advisor_scenarios_farm_idx').on(t.farmId, t.createdAt)]);

/**
 * Boards ت۳-۲, ت۳-۳ and ت۵-۱: what the Abziyar team did. «look» rows are each look at a farm's data, with the reason
 * asked before it; the farm's owner sees them too. Never updated or deleted («غیرقابل حذف»).
 */
export const teamLog = pgTable('team_log', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  staffId: uuid('staff_id').notNull().references(() => users.id),
  /** look | consultant | payment | payout | signout | block | customer */
  kind: text('kind').notNull(),
  farmId: uuid('farm_id').references(() => farms.id),
  subjectId: uuid('subject_id').references(() => users.id),
  what: text('what').notNull(),
  reason: text('reason'),
  createdAt: createdAt(),
}, (t) => [
  index('team_log_farm_idx').on(t.farmId),
  check('team_log_kind_ck', sql`${t.kind} IN ('look', 'consultant', 'payment', 'payout', 'signout', 'block', 'customer')`),
  check('team_log_reason_ck', sql`${t.kind} <> 'look' OR length(trim(${t.reason})) >= 3`),
]);

/**
 * Uncaught errors reported by the app, already redacted on the phone and again
 * by the API (no readings, phone numbers, names or ids). Not linked to a user
 * or farm. The app role may only insert; people read them with the owner role.
 */
export const clientErrors = pgTable(
  'client_errors',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }),
    appVersion: text('app_version').notNull(),
    build: text('build'),
    platform: text('platform').notNull(),
    route: text('route'),
    message: text('message').notNull(),
    stack: text('stack'),
    /** Same error, same release: a hash of version, build, message and first stack frame. */
    fingerprint: text('fingerprint'),
  },
  (t) => [
    index('client_errors_received_idx').on(t.receivedAt),
    check('client_errors_size_ck', sql`length(${t.message}) <= 500 and length(coalesce(${t.stack}, '')) <= 4000`),
  ],
);

/**
 * How often each error was reported per Tehran day, and whether the on-call
 * person was already told about it that day. Only the app.note_client_error,
 * app.release_client_error_alert and app.prune_client_errors functions touch it.
 */
export const clientErrorAlerts = pgTable(
  'client_error_alerts',
  {
    fingerprint: text('fingerprint').notNull(),
    day: date('day', { mode: 'string' }).notNull(),
    count: integer('count').notNull().default(0),
    alertedAt: timestamp('alerted_at', { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.fingerprint, t.day] })],
);
