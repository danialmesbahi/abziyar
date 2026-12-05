import {
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  type Db,
  farms,
  farmSync,
  memberships,
  pondCycles,
  ponds,
  waterReadings,
  users,
  withUser,
} from '@abziyar/db';
import { and, between, desc, eq, isNull, lte, lt, sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

/** Who am I, and on which farms with which role. Read through RLS as the user. */
@Controller('me')
@UseGuards(AuthGuard)
export class MeController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('farms/:farmId/morning')
  morning(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [farm] = await tx
        .select({
          epoch: farmSync.epoch,
          dailySchedule: farms.dailySchedule,
          timeZone: farms.timeZone,
          threshold: farms.oxygenThreshold,
          day: sql<string>`(now() at time zone ${farms.timeZone})::date::text`,
        })
        .from(farms)
        .innerJoin(farmSync, eq(farmSync.farmId, farms.id))
        .where(eq(farms.id, farmId));
      if (!farm) throw new ForbiddenException();
      const active = await tx
        .select({
          id: ponds.id,
          label: ponds.label,
          threshold: ponds.oxygenThreshold,
          cycleId: pondCycles.id,
        })
        .from(ponds)
        .innerJoin(pondCycles, and(eq(pondCycles.pondId, ponds.id), eq(pondCycles.farmId, farmId)))
        .where(
          and(
            eq(ponds.farmId, farmId),
            isNull(pondCycles.deletedAt),
            isNull(pondCycles.closedOn),
            lte(pondCycles.stockedOn, farm.day),
          ),
        )
        .orderBy(ponds.sortOrder, ponds.label, ponds.id);
      // Older standalone entries may contain only one metric. Select each metric's
      // latest usable value independently, including the previous evening.
      const latest = (
        column: typeof waterReadings.oxygenMgL | typeof waterReadings.tempC,
        low: number,
        high: number,
      ) =>
        tx
          .selectDistinctOn([waterReadings.cycleId], {
            cycleId: waterReadings.cycleId,
            day: waterReadings.localDate,
            slot: waterReadings.slot,
            value: column,
          })
          .from(waterReadings)
          .where(
            and(
              eq(waterReadings.farmId, farmId),
              lt(waterReadings.localDate, farm.day),
              isNull(waterReadings.deletedAt),
              between(column, low, high),
            ),
          )
          .orderBy(waterReadings.cycleId, desc(waterReadings.localDate), desc(waterReadings.slot));
      const oxygen = new Map((await latest(waterReadings.oxygenMgL, 0, 20)).map((v) => [v.cycleId, v]));
      const temps = new Map((await latest(waterReadings.tempC, 5, 45)).map((v) => [v.cycleId, v]));
      const { dailySchedule, ...context } = farm;
      const schedule =
        dailySchedule?.day === farm.day && Array.isArray(dailySchedule.items)
          ? dailySchedule.items
              .filter(
                (s) =>
                  s &&
                  typeof s.title === 'string' &&
                  s.title.trim() &&
                  (s.time == null || /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)),
              )
              .sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'))
          : [];
      return {
        ...context,
        schedule,
        ponds: active.map((p) => {
          const o = oxygen.get(p.cycleId),
            t = temps.get(p.cycleId);
          return {
            ...p,
            previous:
              o || t
                ? {
                    oxygen: o?.value ?? null,
                    temp: t?.value ?? null,
                    day: (o ?? t)!.day,
                    oxygenDay: o?.day,
                    tempDay: t?.day,
                    oxygenSlot: o?.slot,
                    tempSlot: t?.slot,
                  }
                : null,
          };
        }),
      };
    });
  }

  @Get()
  get(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [user] = await tx
        .select({ id: users.id, mobile: users.mobile, fullName: users.fullName })
        .from(users)
        .where(eq(users.id, auth.userId));
      const farmRows = await tx
        .select({
          id: farms.id,
          name: farms.name,
          role: memberships.role,
          pondCount: tx.$count(ponds, eq(ponds.farmId, farms.id)),
        })
        .from(memberships)
        .innerJoin(farms, eq(farms.id, memberships.farmId))
        .where(and(eq(memberships.userId, auth.userId), isNull(memberships.revokedAt)))
        .orderBy(farms.name);
      return { user, farms: farmRows };
    });
  }
}
