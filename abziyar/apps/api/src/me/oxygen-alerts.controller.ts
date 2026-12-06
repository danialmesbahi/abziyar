import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { type Db, farms, memberships, oxygenAlerts, ponds, withUser } from '@abziyar/db';
import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const snapshot = z
  .object({
    pondId: z.uuid(),
    occurredAt: z.iso.datetime(),
    oxygen: z.number().min(0).max(20),
    threshold: z.number().positive().max(20),
    actionAt: z.iso.datetime().nullable().optional(),
    closedAt: z.iso.datetime().nullable().optional(),
    rechecks: z.array(z.object({ at: z.iso.datetime(), oxygen: z.number().min(0).max(20) })).max(48).optional(),
    resolvedAt: z.iso.datetime().nullable().optional(),
  })
  .refine((x) => x.oxygen < x.threshold)
  // The alert resolves only at a follow-up reading at or above the threshold.
  .refine((x) => !x.resolvedAt || (x.rechecks ?? []).some((r) => r.at === x.resolvedAt && r.oxygen >= x.threshold));
const instructions = z.object({ steps: z.array(z.string().trim().min(1).max(240)).max(8) });

@Controller('me/farms/:farmId')
@UseGuards(AuthGuard)
export class OxygenAlertsController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Put('critical-steps')
  protocol(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Body() body: unknown,
  ) {
    const parsed = instructions.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return withUser(this.db, auth.userId, async (tx) => {
      const [row] = await tx
        .update(farms)
        .set({ criticalSteps: parsed.data.steps })
        .where(eq(farms.id, farmId))
        .returning({ steps: farms.criticalSteps });
      if (!row) throw new ForbiddenException();
      return row;
    });
  }

  @Get('oxygen-alerts')
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [owner] = await tx
        .select({ role: memberships.role })
        .from(memberships)
        .where(
          and(
            eq(memberships.farmId, farmId),
            eq(memberships.userId, auth.userId),
            isNull(memberships.revokedAt),
          ),
        );
      if (owner?.role !== 'owner') throw new ForbiddenException();
      return tx
        .select({
          id: oxygenAlerts.id,
          authorId: oxygenAlerts.authorId,
          pond: ponds.label,
          oxygen: oxygenAlerts.oxygen,
          threshold: oxygenAlerts.threshold,
          occurredAt: oxygenAlerts.occurredAt,
          receivedAt: oxygenAlerts.receivedAt,
          actionAt: oxygenAlerts.actionAt,
          closedAt: oxygenAlerts.closedAt,
          rechecks: oxygenAlerts.rechecks,
          resolvedAt: oxygenAlerts.resolvedAt,
        })
        .from(oxygenAlerts)
        .innerJoin(ponds, and(eq(ponds.id, oxygenAlerts.pondId), eq(ponds.farmId, farmId)))
        .where(eq(oxygenAlerts.farmId, farmId))
        .orderBy(desc(oxygenAlerts.occurredAt));
    });
  }

  @Put('oxygen-alerts/:id')
  receive(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const checked = snapshot.safeParse(body);
    if (!checked.success) throw new BadRequestException();
    const data = checked.data;
    const occurredAt = new Date(data.occurredAt);
    const actionAt = data.actionAt ? new Date(data.actionAt) : null;
    const closedAt = data.closedAt ? new Date(data.closedAt) : null;
    const rechecks = (data.rechecks ?? []).map((r) => ({ at: new Date(r.at).toISOString(), oxygen: r.oxygen }));
    const resolvedAt = data.resolvedAt ? new Date(data.resolvedAt) : null;
    const checkTimes = rechecks.map((r) => new Date(r.at));
    if (
      [occurredAt, actionAt, closedAt, resolvedAt, ...checkTimes].some((t) => t && t.getTime() > Date.now() + 60000) ||
      [actionAt, closedAt, resolvedAt, ...checkTimes].some((t) => t && t < occurredAt)
    )
      throw new BadRequestException();
    return withUser(this.db, auth.userId, async (tx) => {
      const [writer] = await tx
        .select({ role: memberships.role })
        .from(memberships)
        .where(
          and(
            eq(memberships.farmId, farmId),
            eq(memberships.userId, auth.userId),
            isNull(memberships.revokedAt),
          ),
        );
      if (!writer || writer.role === 'storekeeper') throw new ForbiddenException();
      const [pond] = await tx
        .select({ id: ponds.id })
        .from(ponds)
        .where(and(eq(ponds.id, data.pondId), eq(ponds.farmId, farmId)));
      if (!pond) throw new BadRequestException();
      const [receipt] = await tx
        .insert(oxygenAlerts)
        .values({
          id,
          farmId,
          authorId: auth.userId,
          pondId: data.pondId,
          occurredAt,
          oxygen: data.oxygen,
          threshold: data.threshold,
          actionAt,
          closedAt,
          rechecks,
          resolvedAt,
        })
        .onConflictDoUpdate({
          target: [oxygenAlerts.farmId, oxygenAlerts.authorId, oxygenAlerts.id],
          set: {
            actionAt: sql`coalesce(${oxygenAlerts.actionAt}, excluded.action_at)`,
            closedAt: sql`coalesce(${oxygenAlerts.closedAt}, excluded.closed_at)`,
            // Follow-up readings only grow: a phone's longer list replaces a shorter one, never the reverse.
            rechecks: sql`case when jsonb_array_length(excluded.rechecks) > jsonb_array_length(${oxygenAlerts.rechecks}) then excluded.rechecks else ${oxygenAlerts.rechecks} end`,
            resolvedAt: sql`coalesce(${oxygenAlerts.resolvedAt}, excluded.resolved_at)`,
          },
          setWhere: and(
            eq(oxygenAlerts.pondId, data.pondId),
            eq(oxygenAlerts.occurredAt, occurredAt),
            eq(oxygenAlerts.oxygen, data.oxygen),
            eq(oxygenAlerts.threshold, data.threshold),
          ),
        })
        .returning({ id: oxygenAlerts.id, receivedAt: oxygenAlerts.receivedAt });
      if (!receipt) throw new ConflictException();
      return receipt;
    });
  }
}
