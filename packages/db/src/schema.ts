import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * Stage 1 schema: identity + farm/pond. Every farm-scoped table carries
 * farm_id and is protected by FORCE ROW LEVEL SECURITY (see
 * migrations/0001_rls.sql). The app connects as a role without BYPASSRLS.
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
    createdAt: createdAt(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.farmId, t.userId] })],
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
  createdAt: createdAt(),
  },
  (t) => [index('sessions_prev_refresh_hash_idx').on(t.prevRefreshHash), index('sessions_user_idx').on(t.userId)],
);
