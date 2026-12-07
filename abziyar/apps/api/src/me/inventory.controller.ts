import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { type Db, type Tx, pgErrorCode, farms, feedItems, feedStockEntries, memberships, withUser } from '@abziyar/db';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const WAYBILL_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']);
const kg = z.number().min(0).max(10_000_000).multipleOf(0.001);
const stockEntry = z
  .object({
    id: z.uuid(),
    localDate: z.iso.date(),
    item: z.union([
      z.object({ id: z.uuid() }).strict(),
      z.object({ name: z.string().trim().min(1).max(100), bagKg: kg.positive() }).strict(),
    ]),
    quantity: kg,
    expectedBalance: z.number().finite().optional(),
    kind: z.enum(['received', 'counted']),
    reason: z.string().trim().min(1).max(250).optional(),
  })
  .strict();

async function access(tx: Tx, user: string, farm: string) {
  const [scope] = await tx
    .select({ role: memberships.role, hasStorekeeperRole: memberships.hasStorekeeperRole, day: sql<string>`(now() at time zone ${farms.timeZone})::date::text`, timeZone: farms.timeZone })
    .from(memberships)
    .innerJoin(farms, eq(farms.id, memberships.farmId))
    .where(and(eq(memberships.userId, user), eq(memberships.farmId, farm), isNull(memberships.revokedAt)));
  if (!scope) throw new ForbiddenException();
  return scope;
}

// Legacy feeding rows have no identified item. Only recorded item consumption belongs in a balance.
async function stock(tx: Tx, farm: string, day: string) {
  const result = await tx.execute<{
    id: string;
    name: string;
    bagKg: number;
    balance: number;
    dailyUse: number;
  }>(sql`
    with incoming as (
      select item_id,sum(delta_kg) total from feed_stock_entries where farm_id=${farm} group by item_id
    ), consumed as (
      select feed_item_id,sum(feed_kg) total,
        sum(feed_kg) filter (where local_date >= ${day}::date-7 and local_date < ${day}::date)/7 as average
      from feedings where farm_id=${farm} and deleted_at is null group by feed_item_id
    )
    select i.id,i.name,i.bag_kg::float8 as "bagKg",
      (coalesce(a.total,0)-coalesce(c.total,0))::float8 as balance,coalesce(c.average,0)::float8 as "dailyUse"
    from feed_items i left join incoming a on a.item_id=i.id left join consumed c on c.feed_item_id=i.id
    where i.farm_id=${farm} order by i.name,i.id`);
  return result.rows;
}

@UseGuards(AuthGuard)
@Controller('me/farms/:farmId/inventory')
export class InventoryController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  read(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farm: string) {
    return withUser(
      this.db,
      auth.userId,
      async (tx) => {
        const { day, timeZone } = await access(tx, auth.userId, farm);
        const items = await stock(tx, farm, day);
        const movements = await tx.execute(sql`
        select * from (
          select e.id::text,i.name,e.local_date::text as day,e.created_at as at,e.delta_kg::float8 as kg,
            case when e.loan_id is not null then 'loan' when e.counted_kg is null then 'received' else 'counted' end as kind,e.reason,u.full_name as actor,
            null::int as meal,null::int as ponds
          from feed_stock_entries e join feed_items i on i.id=e.item_id left join users u on u.id=e.actor_id where e.farm_id=${farm}
          union all
          -- Frame پ-۵: one row per meal round (day, meal, recorder), with its pond count.
          select 'meal:'||f.local_date||':'||f.meal||':'||coalesce(f.created_by::text,'-'),
            string_agg(distinct i.name,'، '),f.local_date::text,max(f.occurred_at),-sum(f.feed_kg)::float8,'consumed',null,
            u.full_name,f.meal,count(distinct f.pond_id)::int
          from feedings f join feed_items i on i.id=f.feed_item_id left join users u on u.id=f.created_by
          where f.farm_id=${farm} and f.deleted_at is null
          group by f.local_date,f.meal,f.created_by,u.full_name
        ) movement order by at desc,id desc limit 30`);
        return { day, timeZone, asOf: new Date().toISOString(), items, movements: movements.rows };
      },
      { snapshot: true },
    );
  }

  @Post('entries')
  record(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farm: string, @Body() body: unknown) {
    const parsed = stockEntry.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const { item, kind, quantity, localDate, id, reason } = parsed.data;
    if (
      (kind === 'received' && quantity <= 0) ||
      (kind === 'counted' && (!reason || !('id' in item) || parsed.data.expectedBalance == null))
    )
      throw new BadRequestException();
    return withUser(this.db, auth.userId, async (tx) => {
      const { role, hasStorekeeperRole, day } = await access(tx, auth.userId, farm);
      if (role !== 'storekeeper' && !(role === 'farm_expert' && (kind === 'received' || hasStorekeeperRole)))
        throw new ForbiddenException();
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${farm},0))`);
      const [existing] = await tx
        .select()
        .from(feedItems)
        .where(
          and(
            eq(feedItems.farmId, farm),
            'id' in item ? eq(feedItems.id, item.id) : eq(feedItems.name, item.name),
          ),
        );
      if (!('id' in item) && existing && existing.bagKg !== item.bagKg) throw new ConflictException();
      const [previous] = await tx
        .select()
        .from(feedStockEntries)
        .where(and(eq(feedStockEntries.farmId, farm), eq(feedStockEntries.id, id)));
      if (previous) {
        if (
          existing?.id !== previous.itemId ||
          previous.actorId !== auth.userId ||
          previous.localDate !== localDate ||
          (kind === 'received' ? previous.receivedKg : previous.countedKg) !== quantity ||
          previous.reason !== (reason ?? null)
        )
          throw new ConflictException();
        return { id };
      }
      if (localDate > day || (kind === 'counted' && localDate !== day)) throw new BadRequestException();
      let itemId = existing?.id;
      if (!itemId) {
        if ('id' in item) throw new BadRequestException();
        const [created] = await tx
          .insert(feedItems)
          .values({ id, farmId: farm, name: item.name, bagKg: item.bagKg })
          .returning({ id: feedItems.id });
        itemId = created!.id;
      }
      const balance =
        kind === 'counted' ? (await stock(tx, farm, day)).find((i) => i.id === itemId)!.balance : 0;
      if (kind === 'counted' && balance !== parsed.data.expectedBalance) throw new ConflictException();
      const deltaKg = Number((quantity - balance).toFixed(3));
      await tx
        .insert(feedStockEntries)
        .values({
          id,
          farmId: farm,
          itemId,
          actorId: auth.userId,
          localDate,
          deltaKg,
          receivedKg: kind === 'received' ? quantity : null,
          countedKg: kind === 'counted' ? quantity : null,
          reason: reason ?? null,
        });
      return { id };
    });
  }

  /** ب۱-۲ «عکس بارنامه», ب۱-۳ «بارنامه»: the optional waybill of the caller's own delivery. Sending it again changes nothing. */
  @Put('entries/:entryId/waybill/:photoId')
  @HttpCode(204)
  async waybill(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farm: string,
    @Param('entryId', ParseUUIDPipe) entryId: string,
    @Param('photoId', ParseUUIDPipe) photoId: string,
    @Body() body: { mime?: unknown; data?: unknown },
  ) {
    if (typeof body?.mime !== 'string' || !WAYBILL_MIMES.has(body.mime) || typeof body.data !== 'string')
      throw new BadRequestException({ reason: 'invalid_photo' });
    const bytes = Buffer.from(body.data, 'base64');
    if (!bytes.length || bytes.length > 6_000_000) throw new BadRequestException({ reason: 'photo_too_large' });
    await withUser(this.db, auth.userId, async (tx) => {
      const entry = (await tx.execute<{ mine: boolean }>(sql`
        select actor_id = ${auth.userId}::uuid and received_kg is not null as mine from feed_stock_entries
        where id = ${entryId}::uuid and farm_id = ${farm}::uuid`)).rows[0];
      // The delivery is still on its way: the phone tries again after it is sent.
      if (!entry) throw new ConflictException({ reason: 'entry_pending' });
      if (!entry.mine) throw new ForbiddenException();
      try {
        await tx.execute(sql`
          insert into feed_stock_photos (id, farm_id, entry_id, mime, bytes)
          values (${photoId}::uuid, ${farm}::uuid, ${entryId}::uuid, ${body.mime}, ${bytes}) on conflict (id) do nothing`);
      } catch (e) {
        if (pgErrorCode(e) === '42501') throw new ForbiddenException();
        throw e;
      }
    });
  }
}
