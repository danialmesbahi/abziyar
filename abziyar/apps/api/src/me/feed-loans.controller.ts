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
  UseGuards,
} from '@nestjs/common';
import { type Db, pgErrorCode, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const kg = z.number().positive().max(10_000_000).multipleOf(0.001);
const create = z
  .object({
    id: z.uuid(),
    kind: z.enum(['loan', 'transfer']),
    side: z.enum(['gave', 'took']).default('gave'),
    peer: z.union([
      z.object({ farmId: z.uuid() }).strict(),
      z.object({ name: z.string().trim().min(1).max(100), phone: z.string().trim().max(20).optional() }).strict(),
    ]),
    itemId: z.uuid(),
    kg,
    localDate: z.iso.date(),
    dueOn: z.iso.date().optional(),
  })
  .strict();
const arrive = z.object({ kg: z.number().min(0).max(10_000_000).multipleOf(0.001), reason: z.string().trim().max(250).optional() }).strict();
const giveBack = z.object({ id: z.uuid(), kg, localDate: z.iso.date() }).strict();

export type FeedLoan = {
  id: string; kind: 'loan' | 'transfer'; side: 'gave' | 'took'; incoming: boolean;
  peer: { farmId: string | null; name: string; phone: string | null; inAbziyar: boolean };
  item: string; bagKg: number; kg: number; day: string; at: string; dueOn: string | null; by: string | null;
  arrived: { at: string; kg: number; by: string | null; reason: string | null } | null;
  returned: number; remaining: number | null; returns: { id: string; day: string; kg: number; by: string | null }[];
  status: 'transit' | 'open' | 'arrived' | 'closed'; canReturn: boolean;
};

/**
 * Boards ب۳-۱ to ب۳-۵: feed lent or moved to another farm. Each loan is told from this farm's side: one this farm sent
 * reads «داده‌ایم», one sent to it reads «گرفته‌ایم» and waits in «در راه» until this farm confirms it arrived.
 */
@Controller('me/farms/:farmId/feed-loans')
@UseGuards(AuthGuard)
export class FeedLoansController {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async state(tx: Parameters<Parameters<typeof withUser>[2]>[0], farmId: string, userId: string) {
    const scope = (
      await tx.execute<{ day: string; role: string | null; keeper: boolean }>(sql`
        select app.farm_day(${farmId}::uuid)::text as day, app.can_keep_store(${farmId}::uuid) as keeper,
          (select role from memberships where farm_id = ${farmId}::uuid and user_id = ${userId}::uuid and revoked_at is null) as role`)
    ).rows[0];
    if (!scope?.role) throw new ForbiddenException();
    const peers = (await tx.execute<{ id: string; name: string }>(sql`select id::text, name from app.feed_loan_peers(${farmId}::uuid)`)).rows;
    const rows = (
      await tx.execute<{
        id: string; farmId: string; kind: 'loan' | 'transfer'; side: 'gave' | 'took'; peerFarmId: string | null; peerName: string;
        peerPhone: string | null; farmName: string; item: string; bagKg: number; kg: number; day: string; at: string; dueOn: string | null;
        by: string | null; arrivedAt: string | null; arrivedKg: number | null; arrivedBy: string | null; arrivedReason: string | null;
        returns: { id: string; day: string; kg: number; by: string | null }[];
      }>(sql`
        select l.id::text, l.farm_id::text as "farmId", l.kind, l.side, l.peer_farm_id::text as "peerFarmId", l.peer_name as "peerName",
          l.peer_phone as "peerPhone", l.farm_name as "farmName", l.item_name as item, l.bag_kg::float8 as "bagKg", l.kg::float8 as kg,
          l.local_date::text as day, to_json(l.created_at)#>>'{}' as at, l.due_on::text as "dueOn", l.created_by_name as by,
          to_json(l.arrived_at)#>>'{}' as "arrivedAt", l.arrived_kg::float8 as "arrivedKg", l.arrived_by_name as "arrivedBy",
          l.arrived_reason as "arrivedReason",
          coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'day', r.local_date, 'kg', r.kg::float8, 'by', r.created_by_name)
            order by r.local_date, r.created_at) from feed_loan_returns r where r.loan_id = l.id), '[]'::jsonb) as returns
        from feed_loans l where l.farm_id = ${farmId}::uuid or l.peer_farm_id = ${farmId}::uuid
        order by l.created_at desc`)
    ).rows;
    const loans: FeedLoan[] = rows.map((r) => {
      const mine = r.farmId === farmId;
      const between = r.peerFarmId != null;
      const owed = r.arrivedKg ?? r.kg;
      const returned = r.returns.reduce((s, x) => s + x.kg, 0);
      const remaining = r.kind === 'loan' ? Math.max(0, Number((owed - returned).toFixed(3))) : null;
      const transit = between && !r.arrivedAt;
      return {
        id: r.id, kind: r.kind, side: mine ? r.side : 'took', incoming: !mine && transit,
        peer: mine
          ? { farmId: r.peerFarmId, name: r.peerName, phone: r.peerPhone, inAbziyar: between }
          : { farmId: r.farmId, name: r.farmName, phone: null, inAbziyar: true },
        item: r.item, bagKg: r.bagKg, kg: r.kg, day: r.day, at: r.at, dueOn: r.dueOn, by: r.by,
        arrived: r.arrivedAt ? { at: r.arrivedAt, kg: r.arrivedKg ?? 0, by: r.arrivedBy, reason: r.arrivedReason } : null,
        returned, remaining, returns: r.returns,
        status: transit ? 'transit' : r.kind === 'loan' && remaining! > 0 ? 'open' : r.kind === 'transfer' ? 'arrived' : 'closed',
        // The farm holding the feed records a return: the borrower, or this farm when the other side is outside Abziyar.
        canReturn: scope.keeper && r.kind === 'loan' && remaining! > 0 && !transit && (between ? !mine : true),
      };
    });
    return { day: scope.day, keeper: scope.keeper, peers, loans };
  }

  private async run<T>(work: () => Promise<T>) {
    try {
      return await work();
    } catch (e) {
      const code = pgErrorCode(e);
      if (code === '42501') throw new ForbiddenException();
      if (code === '22023') throw new BadRequestException();
      if (code === '23505') throw new ConflictException();
      throw e;
    }
  }

  @Get()
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, (tx) => this.state(tx, farmId, auth.userId));
  }

  @Post()
  add(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = create.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const b = parsed.data;
    const between = 'farmId' in b.peer;
    if ((b.kind === 'transfer' && b.dueOn) || (between && b.side !== 'gave') || (b.dueOn && b.dueOn < b.localDate))
      throw new BadRequestException();
    return this.run(() =>
      withUser(this.db, auth.userId, async (tx) => {
        await tx.execute(sql`select app.feed_loan_create(${b.id}::uuid, ${farmId}::uuid, ${b.kind}, ${b.side},
          ${'farmId' in b.peer ? b.peer.farmId : null}::uuid, ${'name' in b.peer ? b.peer.name : ''}, ${'phone' in b.peer ? (b.peer.phone ?? null) : null},
          ${b.itemId}::uuid, ${b.kg}::numeric, ${b.localDate}::date, ${b.dueOn ?? null}::date)`);
        return this.state(tx, farmId, auth.userId);
      }),
    );
  }

  @Post(':loanId/arrive')
  @HttpCode(200)
  arrive(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('loanId', ParseUUIDPipe) loanId: string, @Body() body: unknown) {
    const parsed = arrive.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.run(() =>
      withUser(this.db, auth.userId, async (tx) => {
        const loan = (await this.state(tx, farmId, auth.userId)).loans.find((l) => l.id === loanId);
        if (!loan?.incoming) throw new ForbiddenException();
        // «مقدار فرق دارد» says why (ب۳-۲ note 1).
        if (parsed.data.kg !== loan.kg && !parsed.data.reason) throw new BadRequestException();
        await tx.execute(sql`select app.feed_loan_arrive(${loanId}::uuid, ${parsed.data.kg}::numeric, ${parsed.data.reason ?? null})`);
        return this.state(tx, farmId, auth.userId);
      }),
    );
  }

  @Post(':loanId/returns')
  @HttpCode(200)
  giveBack(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('loanId', ParseUUIDPipe) loanId: string, @Body() body: unknown) {
    const parsed = giveBack.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.run(() =>
      withUser(this.db, auth.userId, async (tx) => {
        const loan = (await this.state(tx, farmId, auth.userId)).loans.find((l) => l.id === loanId);
        if (loan?.returns.some((r) => r.id === parsed.data.id)) return this.state(tx, farmId, auth.userId);
        if (!loan?.canReturn) throw new ForbiddenException();
        await tx.execute(sql`select app.feed_loan_return(${loanId}::uuid, ${parsed.data.id}::uuid, ${parsed.data.kg}::numeric, ${parsed.data.localDate}::date)`);
        return this.state(tx, farmId, auth.userId);
      }),
    );
  }
}
