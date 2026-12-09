import { Controller, ForbiddenException, Get, Inject, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { type Db, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

export type HistoryAlert = {
  id: string;
  kind: 'oxygen' | 'mortality' | 'sync';
  pondId: string | null;
  pond: string | null;
  at: string;
  value: number | null;
  threshold: number | null;
  /** The pond has its own limit, apart from the farm's («آستانه جدا»). */
  own: boolean;
  actionAt: string | null;
  by: string | null;
  recheck: { at: string; oxygen: number } | null;
  open: boolean;
  note: boolean;
  /** A phone's silence: when its late records finally arrived. */
  until: string | null;
};

/**
 * Boards م۹-۱ and م۹-۲: the owner's alerts of the last 30 days, read from what the farm already keeps. Low oxygen comes
 * from oxygen_alerts (open until a re-measure reaches the threshold); a day's losses over the pond's limit are a loss
 * alert, open only on that farm day; a phone whose records reached the server more than an hour late is a system alert.
 */
@Controller('me/farms/:farmId')
@UseGuards(AuthGuard)
export class AlertHistoryController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('alert-history')
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const owner = (
        await tx.execute<{ ok: boolean }>(sql`
          select true as ok from memberships where farm_id = ${farmId}::uuid and user_id = ${auth.userId}::uuid
            and role = 'owner' and revoked_at is null`)
      ).rows[0];
      if (!owner) throw new ForbiddenException();
      const since = sql`now() - interval '30 days'`;
      return (
        await tx.execute<HistoryAlert>(sql`
          with farm as (select id, time_zone, oxygen_threshold, mortality_threshold from farms where id = ${farmId}::uuid),
          late as (
            select created_by, occurred_at, created_at from water_readings where farm_id = ${farmId}::uuid and deleted_at is null and occurred_at > ${since}
            union all select created_by, occurred_at, created_at from feedings where farm_id = ${farmId}::uuid and deleted_at is null and occurred_at > ${since}
            union all select created_by, occurred_at, created_at from mortalities where farm_id = ${farmId}::uuid and deleted_at is null and occurred_at > ${since}
            union all select created_by, occurred_at, created_at from biometries where farm_id = ${farmId}::uuid and deleted_at is null and occurred_at > ${since}
            union all select created_by, occurred_at, created_at from water_exchanges where farm_id = ${farmId}::uuid and deleted_at is null and occurred_at > ${since}
          )
          select * from (
            select 'oxygen:' || a.author_id || ':' || a.id as id, 'oxygen' as kind, a.pond_id::text as "pondId", p.label as pond,
              to_json(a.occurred_at)#>>'{}' as at, a.oxygen::float8 as value, a.threshold::float8 as threshold,
              (p.oxygen_threshold is not null and p.oxygen_threshold is distinct from farm.oxygen_threshold) as own,
              to_json(a.action_at)#>>'{}' as "actionAt", u.full_name as by,
              case when jsonb_array_length(a.rechecks) > 0 then a.rechecks -> -1 end as recheck,
              (a.closed_at is null and a.resolved_at is null) as open, false as note, null::text as until
            from oxygen_alerts a join farm on farm.id = a.farm_id join ponds p on p.farm_id = a.farm_id and p.id = a.pond_id
              left join users u on u.id = a.author_id
            where a.occurred_at > ${since}
            union all
            select 'mortality:' || m.pond_id || ':' || m.local_date, 'mortality', m.pond_id::text, p.label,
              to_json(max(m.occurred_at))#>>'{}', sum(m.weight_kg)::float8,
              coalesce(p.mortality_threshold, farm.mortality_threshold)::float8,
              p.mortality_threshold is not null and p.mortality_threshold is distinct from farm.mortality_threshold,
              null, null, null,
              m.local_date = (now() at time zone farm.time_zone)::date,
              exists (select 1 from pond_notes n where n.farm_id = m.farm_id and n.pond_id = m.pond_id
                and n.local_date = m.local_date and n.deleted_at is null), null
            from mortalities m join farm on farm.id = m.farm_id join ponds p on p.farm_id = m.farm_id and p.id = m.pond_id
            where m.deleted_at is null and m.occurred_at > ${since}
              and coalesce(p.mortality_threshold, farm.mortality_threshold) is not null
            group by m.farm_id, m.pond_id, m.local_date, p.label, p.mortality_threshold, farm.mortality_threshold, farm.time_zone
            having sum(m.weight_kg) > coalesce(p.mortality_threshold, farm.mortality_threshold)
            union all
            select 'sync:' || l.created_by || ':' || (l.occurred_at at time zone farm.time_zone)::date, 'sync', null, null,
              to_json(min(l.occurred_at))#>>'{}', null, null, false, null, u.full_name, null, false, false,
              to_json(max(l.created_at))#>>'{}'
            from late l cross join farm left join users u on u.id = l.created_by
            where l.created_at - l.occurred_at > interval '1 hour'
            group by l.created_by, (l.occurred_at at time zone farm.time_zone)::date, u.full_name
          ) x order by at desc limit 500`)
      ).rows;
    });
  }
}
