import { BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param, ParseUUIDPipe, Put, UseGuards } from '@nestjs/common';
import { type Db, pgErrorCode, pgErrorMessage, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const change = z.object({
  pondId: z.uuid().nullable(),
  field: z.enum(['oxygen', 'mortality']),
  value: z.number().nullable(),
});

/**
 * Boards ک۱۱-۱ to ک۱۱-۳: the farm's alert thresholds, each pond that has its own, and the last change. The owner and the
 * farm expert change them; phones pick up a new value with their next sync.
 */
@Controller('me/farms/:farmId/thresholds')
@UseGuards(AuthGuard)
export class ThresholdsController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  read(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(
      this.db,
      auth.userId,
      async (tx) => {
        const [farm] = (
          await tx.execute<{ oxygen: number | null; mortality: number | null }>(sql`
            select oxygen_threshold::float8 as oxygen, mortality_threshold as mortality from farms where id = ${farmId}`)
        ).rows;
        if (!farm) throw new ForbiddenException();
        const ponds = (
          await tx.execute<{ id: string; label: string; oxygen: number | null; mortality: number | null }>(sql`
            select id, label, oxygen_threshold::float8 as oxygen, mortality_threshold as mortality from ponds
            where farm_id = ${farmId} order by sort_order, label, id`)
        ).rows;
        const changes = (
          await tx.execute<{ pondId: string | null; field: string; by: string | null; at: string }>(sql`
            select distinct on (coalesce(t.pond_id::text, ''), t.field) t.pond_id as "pondId", t.field, u.full_name as by,
              to_json(t.created_at)#>>'{}' as at
            from threshold_changes t left join users u on u.id = t.actor_id where t.farm_id = ${farmId}
            order by coalesce(t.pond_id::text, ''), t.field, t.created_at desc`)
        ).rows;
        const last = [...changes].sort((a, b) => (a.at < b.at ? 1 : -1))[0] ?? null;
        return { ...farm, ponds, changes, last };
      },
      { snapshot: true },
    );
  }

  @Put()
  @HttpCode(200)
  set(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = change.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const c = parsed.data;
    return withUser(this.db, auth.userId, async (tx) => {
      try {
        await tx.execute(sql`select app.set_threshold(${farmId}::uuid, ${c.pondId}::uuid, ${c.field}, ${c.value}::numeric)`);
      } catch (e) {
        if (pgErrorCode(e) === '42501') throw new ForbiddenException();
        const message = pgErrorMessage(e);
        if (message === 'not_found') throw new NotFoundException();
        if (message === 'out_of_range') throw new BadRequestException({ code: 'out_of_range' });
        throw e;
      }
      return { ok: true };
    });
  }
}
