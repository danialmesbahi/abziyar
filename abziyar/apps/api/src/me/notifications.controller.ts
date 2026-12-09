import { BadRequestException, Body, Controller, Get, HttpCode, Inject, Post, Put, UseGuards } from '@nestjs/common';
import { type Db, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const prefs = z
  .object({
    other: z.boolean(),
    day: z.boolean(),
    reports: z.boolean(),
    plan: z.boolean(),
    advisor: z.boolean(),
    payment: z.boolean(),
    billing: z.boolean(),
    quiet: z.object({ on: z.boolean(), from: clock, to: clock }).strict(),
  })
  .partial()
  .strict();
const read = z.object({ ids: z.array(z.string().min(1).max(200)).max(200).optional() }).strict();

type Row = {
  id: string; kind: 'alert' | 'day' | 'report' | 'consult'; farmId: string; farmName: string; at: string; receivedAt: string;
  detail: Record<string, unknown>;
};

/**
 * Boards ع۲-۱ to ع۲-۳: «اعلان‌ها» for the last 90 days, read from the farm's own events. The owner gets low-oxygen
 * alerts, closed days and reports of a wrong record; colleagues get the alerts others recorded. Read marks and the
 * choices of «تنظیم اعلان‌ها» are kept per person.
 */
@Controller('me')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('notifications')
  list(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const me = auth.userId;
      const rows = (
        await tx.execute<Row>(sql`
          with mine as (
            select m.farm_id, m.role, f.name from memberships m join farms f on f.id = m.farm_id
            where m.user_id = ${me}::uuid and m.revoked_at is null
          )
          select * from (
            select 'alert:' || a.farm_id || ':' || a.author_id || ':' || a.id as id, 'alert' as kind, a.farm_id::text as "farmId",
              mine.name as "farmName", to_json(a.occurred_at)#>>'{}' as at, to_json(a.received_at)#>>'{}' as "receivedAt",
              jsonb_build_object('pond', p.label, 'oxygen', a.oxygen, 'threshold', a.threshold, 'actionAt', a.action_at,
                'resolvedAt', a.resolved_at, 'last', a.rechecks -> -1, 'by', u.full_name) as detail
            from oxygen_alerts a join mine on mine.farm_id = a.farm_id
              join ponds p on p.farm_id = a.farm_id and p.id = a.pond_id left join users u on u.id = a.author_id
            where a.received_at > now() - interval '90 days' and (mine.role = 'owner' or a.author_id <> ${me}::uuid)
            union all
            select 'day:' || c.farm_id || ':' || c.day, 'day', c.farm_id::text, mine.name, to_json(c.closed_at)#>>'{}',
              to_json(c.received_at)#>>'{}',
              jsonb_build_object('day', c.day::text, 'by', u.full_name, 'missing', coalesce((
                select jsonb_agg(jsonb_build_object('task', t->>'task', 'ponds', (
                  select coalesce(jsonb_agg(p.label order by p.sort_order, p.label), '[]'::jsonb) from ponds p
                  where p.farm_id = c.farm_id and p.id::text in (select jsonb_array_elements_text(t->'missing')))))
                from jsonb_array_elements(c.missing_at_close) t where jsonb_array_length(t->'missing') > 0), '[]'::jsonb))
            from farm_day_closures c join mine on mine.farm_id = c.farm_id and mine.role = 'owner'
              left join users u on u.id = c.closed_by
            where c.received_at > now() - interval '90 days'
            union all
            select 'report:' || r.id, 'report', r.farm_id::text, mine.name, to_json(r.occurred_at)#>>'{}',
              to_json(r.received_at)#>>'{}',
              jsonb_build_object('by', u.full_name, 'entity', r.entity, 'recordId', r.record_id, 'resolution', r.resolution,
                'pond', (select p.label from ponds p where p.farm_id = r.farm_id and p.id = coalesce(
                  (select pond_id from water_readings w where w.farm_id = r.farm_id and w.id = r.record_id limit 1),
                  (select pond_id from feedings w where w.farm_id = r.farm_id and w.id = r.record_id limit 1),
                  (select pond_id from mortalities w where w.farm_id = r.farm_id and w.id = r.record_id limit 1),
                  (select pond_id from water_exchanges w where w.farm_id = r.farm_id and w.id = r.record_id limit 1),
                  (select pond_id from biometries w where w.farm_id = r.farm_id and w.id = r.record_id limit 1))))
            from record_reports r join mine on mine.farm_id = r.farm_id and mine.role = 'owner'
              left join users u on u.id = r.author_id
            where r.received_at > now() - interval '90 days'
            union all
            select 'consult:' || r.id, 'consult', r.farm_id::text, mine.name, to_json(r.responded_at)#>>'{}',
              to_json(r.responded_at)#>>'{}',
              jsonb_build_object('requestId', r.id, 'by', c.full_name, 'status', case when r.decline_reason is null then 'accepted' else 'declined' end, 'reason', r.decline_reason, 'payBy', r.pay_by)
            from consult_requests r join mine on mine.farm_id = r.farm_id and mine.role = 'owner'
              join consultants c on c.user_id = r.consultant_id
            where r.responded_at > now() - interval '90 days'
          ) x order by "receivedAt" desc limit 200`)
      ).rows;
      const state = (
        await tx.execute<{ readBefore: string | null; readIds: string[]; prefs: Record<string, unknown> }>(sql`
          select to_json(read_before)#>>'{}' as "readBefore", read_ids as "readIds", prefs from notification_state
          where user_id = ${me}::uuid`)
      ).rows[0];
      const before = state?.readBefore ? Date.parse(state.readBefore) : 0;
      const ids = new Set(state?.readIds ?? []);
      const items = rows.map((r) => ({ ...r, read: Date.parse(r.receivedAt) <= before || ids.has(r.id) }));
      return { items, unread: items.filter((i) => !i.read).length, prefs: state?.prefs ?? {} };
    }, { snapshot: true });
  }

  /** «همه خوانده شد» with no ids; opening one item sends its id. */
  @Post('notifications/read')
  @HttpCode(204)
  async markRead(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const parsed = read.safeParse(body ?? {});
    if (!parsed.success) throw new BadRequestException();
    const ids = parsed.data.ids;
    await withUser(this.db, auth.userId, (tx) =>
      ids
        ? tx.execute(sql`
            insert into notification_state (user_id, read_ids) values (${auth.userId}::uuid, ${JSON.stringify(ids)}::jsonb)
            on conflict (user_id) do update set updated_at = now(), read_ids = (
              select coalesce(jsonb_agg(distinct v), '[]'::jsonb) from (
                select jsonb_array_elements_text(notification_state.read_ids || excluded.read_ids) v) s)`)
        : tx.execute(sql`
            insert into notification_state (user_id, read_before) values (${auth.userId}::uuid, now())
            on conflict (user_id) do update set read_before = now(), read_ids = '[]'::jsonb, updated_at = now()`),
    );
  }

  @Get('notification-settings')
  settings(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const row = (await tx.execute<{ prefs: Record<string, unknown> }>(sql`
        select prefs from notification_state where user_id = ${auth.userId}::uuid`)).rows[0];
      return row?.prefs ?? {};
    });
  }

  /** One or more switches of «تنظیم اعلان‌ها»; the critical alert has none, it is always on. */
  @Put('notification-settings')
  save(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const parsed = prefs.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return withUser(this.db, auth.userId, async (tx) => {
      const row = (await tx.execute<{ prefs: Record<string, unknown> }>(sql`
        insert into notification_state (user_id, prefs) values (${auth.userId}::uuid, ${JSON.stringify(parsed.data)}::jsonb)
        on conflict (user_id) do update set prefs = notification_state.prefs || excluded.prefs, updated_at = now()
        returning prefs`)).rows[0];
      return row?.prefs ?? {};
    });
  }
}
