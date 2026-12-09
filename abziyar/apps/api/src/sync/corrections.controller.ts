import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { type Db, recordCorrections, recordReports, withUser } from '@abziyar/db';
import type { Entity } from '@abziyar/sync';
import { and, eq, isNull, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';
import { uuidv7 } from '@abziyar/domain';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { SyncService, TABLES } from './sync.service';

/** The numbers a report may propose and an owner may correct, per record kind (م۸-۲: the same ranges as the expert's entry). */
const FIELDS = {
  water_readings: { oxygenMgL: [0, 20], tempC: [0, 45] },
  feedings: { feedKg: [0, 1000] },
  mortalities: { weightKg: [0, 100_000] },
  water_exchanges: { percent: [0, 100] },
  biometries: { avgWeightG: [0, 200] },
  survival_estimates: { survivalPct: [0, 100] },
} as const satisfies Partial<Record<Entity, Record<string, readonly [number, number]>>>;
type Kind = keyof typeof FIELDS;
const kinds = Object.keys(FIELDS) as [Kind, ...Kind[]];

const numbers = (kind: Kind) =>
  z
    .record(z.string(), z.number())
    .refine((v) => Object.entries(v).every(([k, n]) => k in FIELDS[kind] && n >= (FIELDS[kind] as never)[k][0] && n <= (FIELDS[kind] as never)[k][1]));
const report = z.object({
  id: z.uuid(),
  entity: z.enum(kinds),
  recordId: z.uuid(),
  proposed: z.record(z.string(), z.number()).nullable().optional(),
  note: z.string().trim().min(1).max(250),
  occurredAt: z.iso.datetime({ offset: true }),
});
const correction = z.object({
  entity: z.enum(kinds),
  recordId: z.uuid(),
  baseVersion: z.number().int().min(1),
  data: z.record(z.string(), z.number()),
  reason: z.string().trim().min(1).max(250),
  reportId: z.uuid().nullable().optional(),
});

/**
 * Boards ک۶-۳, ک۶-۴ and م۸: a colleague reports a locked record as wrong (the record does not change); the owner keeps it
 * or corrects it within the edit window, with a reason; every correction stays in the record's history.
 */
@Controller('me/farms/:farmId')
@UseGuards(AuthGuard)
export class CorrectionsController {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly sync: SyncService,
  ) {}

  @Post('reports')
  @HttpCode(200)
  send(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = report.safeParse(body);
    if (!parsed.success || (parsed.data.proposed && !numbers(parsed.data.entity).safeParse(parsed.data.proposed).success))
      throw new BadRequestException();
    const r = parsed.data;
    return withUser(this.db, auth.userId, async (tx) => {
      const t = TABLES[r.entity];
      const [record] = await tx.select({ id: t.id }).from(t).where(and(eq(t.id, r.recordId), eq(t.farmId, farmId), isNull(t.deletedAt)));
      if (!record) throw new NotFoundException();
      // Sent again from an offline queue: the first one stands.
      const [row] = await tx
        .insert(recordReports)
        .values({ id: r.id, farmId, entity: r.entity, recordId: r.recordId, proposed: r.proposed ?? null, note: r.note, occurredAt: new Date(r.occurredAt) })
        .onConflictDoNothing()
        .returning({ id: recordReports.id, receivedAt: recordReports.receivedAt });
      if (row) return row;
      const [seen] = await tx.select({ id: recordReports.id, receivedAt: recordReports.receivedAt, recordId: recordReports.recordId }).from(recordReports).where(eq(recordReports.id, r.id));
      if (!seen || seen.recordId !== r.recordId) throw new ConflictException();
      return { id: seen.id, receivedAt: seen.receivedAt };
    });
  }

  /** The owner's open reports (م۸-۱) or, for anyone else, the reports they sent and what became of them. */
  @Get('reports')
  reports(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(
      this.db,
      auth.userId,
      async (tx) => {
        const sources = kinds.map(
          (k) => sql`select id, ${k}::text as kind, pond_id, occurred_at, created_at, created_by, version, to_jsonb(r) as row
            from ${sql.identifier(k)} r where farm_id = ${farmId}`,
        );
        const rows = await tx.execute(sql`
          select rr.id, rr.entity, rr.record_id as "recordId", rr.proposed, rr.note, au.full_name as author,
            to_json(rr.occurred_at)#>>'{}' as "sentAt", to_json(rr.received_at)#>>'{}' as "receivedAt", rr.resolution,
            to_json(rr.resolved_at)#>>'{}' as "resolvedAt", ru.full_name as "resolvedBy", rr.author_id = app.current_user_id() as mine,
            p.label as pond, rec.version, rec.row as record, ow.full_name as actor,
            to_json(rec.occurred_at)#>>'{}' as "recordAt", to_json(rec.created_at)#>>'{}' as "recordReceivedAt",
            to_json(rec.created_at + app.owner_edit_window())#>>'{}' as deadline
          from record_reports rr
          join (${sql.join(sources, sql` union all `)}) rec on rec.id = rr.record_id and rec.kind = rr.entity
          left join ponds p on p.id = rec.pond_id
          left join users au on au.id = rr.author_id
          left join users ru on ru.id = rr.resolved_by
          left join users ow on ow.id = rec.created_by
          where rr.farm_id = ${farmId} and (rr.resolution is null or rr.received_at > now() - interval '7 days')
          order by rr.received_at desc limit 100`);
        return rows.rows;
      },
      { snapshot: true },
    );
  }

  /** «درست است، همین بماند» (م۸-۱): the report closes and its author sees the answer. */
  @Post('reports/:reportId/keep')
  @HttpCode(200)
  keep(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('reportId', ParseUUIDPipe) reportId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [row] = await tx
        .update(recordReports)
        .set({ resolution: 'kept', resolvedBy: auth.userId, resolvedAt: new Date() })
        .where(and(eq(recordReports.id, reportId), eq(recordReports.farmId, farmId), isNull(recordReports.resolution)))
        .returning({ id: recordReports.id });
      if (!row) throw new NotFoundException();
      return { id: row.id, resolution: 'kept' };
    });
  }

  /**
   * «ثبت اصلاح» (م۸-۲, م۸-۵): the owner's edit goes through the same path as a pushed update (owner only, from the
   * version they saw, within the edit window), and the values before and after are kept with the reason.
   */
  @Post('corrections')
  @HttpCode(200)
  correct(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = correction.safeParse(body);
    if (!parsed.success || !Object.keys(parsed.data.data).length || !numbers(parsed.data.entity).safeParse(parsed.data.data).success)
      throw new BadRequestException();
    const c = parsed.data;
    return withUser(this.db, auth.userId, async (tx) => {
      const t = TABLES[c.entity];
      const columns = Object.fromEntries(Object.keys(c.data).map((k) => [k, (t as never as Record<string, PgColumn>)[k]!]));
      const [before] = await tx.select(columns).from(t as never).where(and(eq(t.id, c.recordId), eq(t.farmId, farmId)));
      if (!before) throw new NotFoundException();
      if (c.reportId) {
        const [open] = await tx
          .select({ id: recordReports.id })
          .from(recordReports)
          .where(and(eq(recordReports.id, c.reportId), eq(recordReports.recordId, c.recordId), isNull(recordReports.resolution)));
        if (!open) throw new ConflictException();
      }
      const op = { opId: uuidv7(), recordId: c.recordId, occurredAt: new Date().toISOString(), kind: 'update' as const, entity: c.entity, baseVersion: c.baseVersion, data: c.data };
      const result = await this.sync.applyIn(tx, auth.userId, farmId, op);
      if (result.status !== 'applied') {
        if (result.status === 'rejected' && result.reason === 'not_allowed') throw new ForbiddenException();
        return result;
      }
      await tx.insert(recordCorrections).values({
        farmId,
        entity: c.entity,
        recordId: c.recordId,
        version: result.version,
        before: before as Record<string, unknown>,
        after: c.data,
        reason: c.reason,
        reportId: c.reportId ?? null,
      });
      if (c.reportId)
        await tx
          .update(recordReports)
          .set({ resolution: 'corrected', resolvedBy: auth.userId, resolvedAt: new Date() })
          .where(eq(recordReports.id, c.reportId));
      return result;
    });
  }

  /** Board ک۶-۴ «سابقه»: every version of a record, newest first, with who made it, when and why. */
  @Get('records/:entity/:recordId/history')
  history(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('entity') entity: string,
    @Param('recordId', ParseUUIDPipe) recordId: string,
  ) {
    if (!(entity in FIELDS)) throw new NotFoundException();
    const kind = entity as Kind;
    return withUser(
      this.db,
      auth.userId,
      async (tx) => {
        const t = TABLES[kind];
        const [record] = (
          await tx.execute<{ version: number; row: Record<string, unknown>; by: string | null; at: string; receivedAt: string; deadline: string }>(sql`
            select r.version, to_jsonb(r) as row, u.full_name as by, to_json(r.occurred_at)#>>'{}' as at,
              to_json(r.created_at)#>>'{}' as "receivedAt", to_json(r.created_at + app.owner_edit_window())#>>'{}' as deadline
            from ${t} r left join users u on u.id = r.created_by where r.id = ${recordId} and r.farm_id = ${farmId}`)
        ).rows;
        if (!record) throw new NotFoundException();
        const corrections = (
          await tx.execute<{ version: number; before: Record<string, unknown>; after: Record<string, unknown>; reason: string; by: string | null; at: string; report: string | null }>(sql`
            select c.version, c.before, c.after, c.reason, u.full_name as by, to_json(c.created_at)#>>'{}' as at, c.report_id as report
            from record_corrections c left join users u on u.id = c.actor_id
            where c.record_id = ${recordId} and c.farm_id = ${farmId} order by c.version`)
        ).rows;
        const versions = [
          { version: 1, values: { ...(corrections[0]?.before ?? {}) }, by: record.by, at: record.at, reason: null as string | null, report: null as string | null, kind: 'recorded' },
          ...corrections.map((c) => ({ version: c.version, values: c.after, by: c.by, at: c.at, reason: c.reason, report: c.report, kind: 'corrected' })),
        ];
        // Version 1 holds every corrected field as first recorded; fields never corrected keep today's value.
        const snake = (k: string) => k.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase());
        for (const f of Object.keys(FIELDS[kind])) if (!(f in versions[0]!.values)) versions[0]!.values[f] = record.row[snake(f)];
        for (let i = 1; i < versions.length; i++) versions[i]!.values = { ...versions[i - 1]!.values, ...versions[i]!.values };
        return { entity: kind, version: record.version, deadline: record.deadline, receivedAt: record.receivedAt, versions: versions.reverse() };
      },
      { snapshot: true },
    );
  }
}
