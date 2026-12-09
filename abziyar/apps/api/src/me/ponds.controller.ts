import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, HttpCode, Inject, Param, ParseUUIDPipe, Post, Put, UseGuards } from '@nestjs/common';
import { type Db, pgConstraint, pgErrorCode, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const SECTION = 'abcdefghij';
const pond = z.object({
  label: z.string().trim().min(1).max(20),
  type: z.enum(['earthen', 'lined', 'nursery', 'reservoir']),
  areaM2: z.number().positive().max(1_000_000),
  depthM: z.number().positive().max(20),
  /** م۱۰-۲: a pond split into 2 to 10 sections; each section is a pond of its own («9a» to «9d»), its area an equal share. */
  sections: z.int().min(2).max(10).nullable(),
});

const order = z.object({ ids: z.array(z.uuid()).min(1).max(500) });

/** Boards م۱۰-۲ and م۱۰-۴: the owner adds a pond. A pond without a cycle is not counted in the subscription. */
@Controller('me/farms/:farmId/ponds')
@UseGuards(AuthGuard)
export class PondsController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Post()
  @HttpCode(201)
  add(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = pond.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const p = parsed.data;
    const labels = p.sections ? [...SECTION.slice(0, p.sections)].map((s) => p.label + s) : [p.label];
    const area = Math.round((p.areaM2 / labels.length) * 100) / 100;
    return withUser(this.db, auth.userId, async (tx) => {
      const [owner] = (await tx.execute<{ ok: boolean }>(sql`select ${farmId}::uuid in (select app.user_owner_farm_ids()) as ok`)).rows;
      if (!owner?.ok) throw new ForbiddenException();
      try {
        const rows = (
          await tx.execute<{ id: string; label: string }>(sql`
            insert into ponds (farm_id, label, type, area_m2, depth_m, sort_order)
            select ${farmId}::uuid, l.label, ${p.type}::pond_type, ${area}, ${p.depthM},
              coalesce((select max(sort_order) from ponds where farm_id = ${farmId}), 0) + l.n
            from unnest(array[${sql.join(labels.map((l) => sql`${l}`), sql`, `)}]::text[]) with ordinality as l(label, n)
            returning id, label`)
        ).rows;
        return { ponds: rows };
      } catch (e) {
        if (pgErrorCode(e) === '23505' && pgConstraint(e) === 'ponds_farm_label_uq') throw new ConflictException({ code: 'label_taken' });
        throw e;
      }
    });
  }

  /**
   * Mahdi, 2026-12-09: the owner puts the ponds in the order they walk them; every list (the expert's included) follows
   * sort_order. The ids must be exactly the farm's ponds, each once.
   */
  @Put('order')
  @HttpCode(200)
  reorder(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = order.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const ids = parsed.data.ids;
    return withUser(this.db, auth.userId, async (tx) => {
      const [owner] = (await tx.execute<{ ok: boolean }>(sql`select ${farmId}::uuid in (select app.user_owner_farm_ids()) as ok`)).rows;
      if (!owner?.ok) throw new ForbiddenException();
      const have = (await tx.execute<{ id: string }>(sql`select id from ponds where farm_id = ${farmId}::uuid`)).rows.map((r) => r.id);
      if (new Set(ids).size !== ids.length || ids.length !== have.length || !ids.every((id) => have.includes(id))) {
        throw new BadRequestException({ code: 'ponds_changed' });
      }
      await tx.execute(sql`
        update ponds p set sort_order = o.n
        from unnest(array[${sql.join(ids.map((id) => sql`${id}`), sql`, `)}]::uuid[]) with ordinality as o(id, n)
        where p.id = o.id and p.farm_id = ${farmId}::uuid`);
      return { ok: true };
    });
  }
}
