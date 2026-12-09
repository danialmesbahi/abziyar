import {
  BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, Inject, Param, ParseUUIDPipe, Post, Put, Delete,
  UseGuards,
} from '@nestjs/common';
import { type Db, pgErrorCode, type Tx, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

/** Abziyar's share of what an owner pays a consultant (ش۴-۳, ش۳). A company decision still to confirm. */
export const CONSULT_SHARE = 0.15;
const TOPICS = ['کیفیت آب', 'تغذیه و رشد', 'بیماری', 'تکثیر', 'مدیریت مزرعه'] as const;
const KINDS = ['photo', 'id_front', 'id_back', 'degree', 'experience'] as const;
const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

const fee = z.int().min(1).max(1_000_000_000);
const submit = z
  .object({
    fullName: z.string().trim().min(2).max(80),
    city: z.string().trim().min(2).max(60),
    topics: z.array(z.enum(TOPICS)).min(1),
    years: z.int().min(0).max(70),
    bio: z.string().trim().max(400).optional(),
    maxPonds: z.int().min(1).max(500),
    maxFarms: z.int().min(1).max(100),
    fee,
    iban: z.string().regex(/^IR\d{24}$/),
  })
  .strict();
const settings = z
  .object({ maxPonds: z.int().min(1).max(500), maxFarms: z.int().min(1).max(100), acceptsExtra: z.boolean(), listed: z.boolean() })
  .strict();
const note = z
  .object({ id: z.uuid(), requestId: z.uuid(), pondId: z.uuid(), body: z.string().trim().min(1).max(1000), validUntil: z.iso.date().optional() })
  .strict();

type Request = {
  id: string; kind: string; status: string; farmId: string; farm: string; city: string | null; owner: string | null; pondIds: string[];
  ponds: string[]; months: number | null; sections: string[]; message: string | null; fee: number; sentAt: string; answerBy: string;
  payBy: string | null; startsAt: string | null; endsAt: string | null;
};

/**
 * The consultant's own side (boards ش۱ to ش۴): the profile sent for the team's review, capacity and fee, requests to
 * answer, the read-only day of the farms they work for, recommendation notes, and what Abziyar pays them each month.
 * A consultant is no farm member, so everything about a farm comes through the app.* functions of migration 0029.
 */
@Controller('me')
@UseGuards(AuthGuard)
export class ConsultantController {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async run<T>(work: () => Promise<T>) {
    try {
      return await work();
    } catch (e) {
      const code = pgErrorCode(e);
      if (code === '42501') throw new ForbiddenException();
      if (code === '22023') throw new BadRequestException();
      throw e;
    }
  }

  private async requests(tx: Tx) {
    return (await tx.execute<Request>(sql`
      select id, kind, status, farm_id as "farmId", farm, city, owner, pond_ids as "pondIds", ponds, months, sections, message,
        fee::float8 as fee, to_json(sent_at)#>>'{}' as "sentAt", to_json(answer_by)#>>'{}' as "answerBy",
        to_json(pay_by)#>>'{}' as "payBy", to_json(starts_at)#>>'{}' as "startsAt", to_json(ends_at)#>>'{}' as "endsAt"
      from app.consultant_requests()`)).rows;
  }

  /** ش۱-۱, ش۱-۲, ش۴-۴, ش۴-۵: everything the consultant's pages read at once. */
  @Get('consultant')
  get(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const state = (await tx.execute<{ s: string | null }>(sql`select app.consultant_state() as s`)).rows[0]?.s ?? null;
      if (!state) throw new ForbiddenException();
      const profile = (await tx.execute<{
        fullName: string; city: string; topics: string[]; years: number | null; bio: string | null; fee: number | null;
        feeProposed: number | null; feeProposedAt: string | null; maxPonds: number; maxFarms: number; acceptsExtra: boolean;
        listed: boolean; iban: string | null; reviewNote: string | null; submittedAt: string | null; verifiedAt: string | null;
      }>(sql`
        select full_name as "fullName", city, topics, years, bio, fee_per_pond::float8 as fee, fee_proposed::float8 as "feeProposed",
          to_json(fee_proposed_at)#>>'{}' as "feeProposedAt", capacity as "maxPonds", max_farms as "maxFarms",
          accepts_extra as "acceptsExtra", listed, iban, review_note as "reviewNote", to_json(submitted_at)#>>'{}' as "submittedAt",
          to_json(verified_at)#>>'{}' as "verifiedAt"
        from consultants where user_id = ${auth.userId}::uuid`)).rows[0] ?? null;
      const files = (await tx.execute<{ kind: string; mime: string; status: string }>(sql`
        select kind, mime, status from consultant_files where user_id = ${auth.userId}::uuid`)).rows;
      const invitedBy = (await tx.execute<{ owner: string | null; farm: string }>(sql`select owner, farm from app.consultant_invited_by()`)).rows;
      if (state !== 'verified')
        return { state, share: CONSULT_SHARE, profile: profile && { ...profile, iban: profile.iban && mask(profile.iban) }, files, invitedBy };
      const load = (await tx.execute<{ ponds: number; farms: number }>(sql`select * from app.consultant_load(${auth.userId}::uuid)`)).rows[0];
      const stats = (await tx.execute<{ farms: number; ponds: number; since: string | null }>(sql`
        select farms, ponds, to_json(since)#>>'{}' as since from app.consultant_stats() where consultant_id = ${auth.userId}::uuid`)).rows[0];
      const requests = await this.requests(tx);
      return {
        state, share: CONSULT_SHARE, files, invitedBy, load, history: stats ?? { farms: 0, ponds: 0, since: null },
        profile: profile && { ...profile, iban: profile.iban && mask(profile.iban) },
        requests: requests.filter((r) => ['pending', 'accepted', 'active'].includes(r.status)),
      };
    });
  }

  /** ش۴-۱, ش۴-۲, ش۴-۵: the photo and the documents, one at a time. */
  @Put('consultant/files/:kind')
  @HttpCode(204)
  async file(@Auth() auth: AccessClaims, @Param('kind') kind: string, @Body() body: { mime?: unknown; data?: unknown }) {
    if (!(KINDS as readonly string[]).includes(kind) || typeof body?.mime !== 'string' || !MIMES.has(body.mime) || typeof body.data !== 'string')
      throw new BadRequestException();
    const bytes = Buffer.from(body.data, 'base64');
    if (!bytes.length || bytes.length > 6_000_000) throw new BadRequestException();
    await this.run(() => withUser(this.db, auth.userId, (tx) => tx.execute(sql`select app.consultant_file_put(${kind}, ${body.mime as string}, ${bytes})`)));
  }

  /** ش۴-۶: the optional profile photo can be taken away; documents are only replaced. */
  @Delete('consultant/files/photo')
  @HttpCode(204)
  async dropPhoto(@Auth() auth: AccessClaims) {
    await this.run(() => withUser(this.db, auth.userId, (tx) => tx.execute(sql`select app.consultant_photo_delete()`)));
  }

  /** ش۴-۳, ش۴-۶: the three steps go to the team's queue (ت۴-۱) together. */
  @Post('consultant/submit')
  @HttpCode(204)
  async submit(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const parsed = submit.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const b = parsed.data;
    await this.run(() =>
      withUser(this.db, auth.userId, (tx) =>
        tx.execute(sql`select app.consultant_submit(${b.fullName}, ${b.city}, ${JSON.stringify(b.topics)}::jsonb, ${b.years},
          ${b.bio ?? null}, ${b.maxPonds}, ${b.maxFarms}, ${b.fee}::bigint, ${b.iban})`),
      ),
    );
  }

  /** ش۴-۵: back to the queue once the files the team asked for are sent again. */
  @Post('consultant/resubmit')
  @HttpCode(204)
  async resubmit(@Auth() auth: AccessClaims) {
    await this.run(() => withUser(this.db, auth.userId, (tx) => tx.execute(sql`select app.consultant_resubmit()`)));
  }

  /** ش۱-۱, ش۱-۷: the two maxima (never under the current work) and the two switches. */
  @Post('consultant/settings')
  @HttpCode(204)
  async settings(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const parsed = settings.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const b = parsed.data;
    await this.run(() =>
      withUser(this.db, auth.userId, (tx) =>
        tx.execute(sql`select app.consultant_settings(${b.maxPonds}, ${b.maxFarms}, ${b.acceptsExtra}, ${b.listed})`)),
    );
  }

  /** ش۱-۶ sends a new fee for the team's approval; null takes it back (ش۱-۷). */
  @Post('consultant/fee')
  @HttpCode(204)
  async fee(@Auth() auth: AccessClaims, @Body() body: { fee?: unknown }) {
    const parsed = fee.nullable().safeParse(body?.fee);
    if (!parsed.success) throw new BadRequestException();
    await this.run(() => withUser(this.db, auth.userId, (tx) => tx.execute(sql`select app.consultant_propose_fee(${parsed.data}::bigint)`)));
  }

  /** ش۱-۴: a farm's day, read only, for the ponds and sections of one running collaboration. */
  @Get('consultant/requests/:id/today')
  today(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string) {
    return this.run(() =>
      withUser(this.db, auth.userId, async (tx) => (await tx.execute<{ t: object }>(sql`select app.consult_farm_today(${id}::uuid) as t`)).rows[0]?.t),
    );
  }

  /** ش۲-۳: every note sent, with who saw it on the farm and when. */
  @Get('consultant/notes')
  notes(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => ({
      items: (await tx.execute(sql`
        select id, request_id as "requestId", farm_id as "farmId", farm, pond_id as "pondId", pond, body, valid_until::text as "validUntil",
          to_json(created_at)#>>'{}' as "createdAt", to_json(seen_at)#>>'{}' as "seenAt", seen_by as "seenBy"
        from app.consultant_notes()`)).rows,
    }));
  }

  /** ش۲-۱: one note for one pond. Sending it again with the same id changes nothing. */
  @Post('consultant/notes')
  @HttpCode(204)
  async addNote(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const parsed = note.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const b = parsed.data;
    await this.run(() =>
      withUser(this.db, auth.userId, (tx) =>
        tx.execute(sql`select app.consult_note_add(${b.id}::uuid, ${b.requestId}::uuid, ${b.pondId}::uuid, ${b.body}, ${b.validUntil ?? null}::date)`)),
    );
  }

  /**
   * ش۳-۱, ش۳-۲: one row for each month of each collaboration the owner paid, less Abziyar's share. A month still
   * running waits for its end; «پرداخت شد» carries the bank's tracking number (ت۴-۲).
   */
  @Get('consultant/earnings')
  earnings(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const farms = new Map((await this.requests(tx)).map((r) => [r.id, r.farm]));
      const rows = (await tx.execute<{
        id: string; requestId: string; amount: number; from: string | null; to: string | null; payoutAt: string | null; tracking: string | null;
      }>(sql`
        select p.id, p.request_id as "requestId", p.amount::float8 as amount, to_json(p.period_from)#>>'{}' as "from",
          to_json(p.period_to)#>>'{}' as "to", to_json(p.payout_at)#>>'{}' as "payoutAt", p.payout_tracking as tracking
        from consult_payments p join consult_requests r on r.id = p.request_id
        where r.consultant_id = ${auth.userId}::uuid and p.status = 'paid'
        order by p.period_from desc nulls last`)).rows;
      const now = new Date().toISOString();
      const items = rows.map((p) => {
        const share = Math.round(p.amount * CONSULT_SHARE);
        const state = p.payoutAt ? 'paid' : p.to && p.to <= now ? 'ready' : 'running';
        return { ...p, farm: farms.get(p.requestId) ?? '', share, net: p.amount - share, state };
      });
      const iban = (await tx.execute<{ iban: string | null; name: string }>(sql`
        select iban, full_name as name from consultants where user_id = ${auth.userId}::uuid`)).rows[0];
      return { share: CONSULT_SHARE, iban: iban?.iban ? mask(iban.iban) : null, name: iban?.name ?? null, items };
    });
  }

  /** ش۲-۲: the notes for the farm's ponds; the expert's pond page shows the unseen one on top. */
  @Get('farms/:farmId/consult-notes')
  farmNotes(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => ({
      items: (await tx.execute(sql`
        select id, pond_id as "pondId", consultant_name as consultant, body, valid_until::text as "validUntil",
          to_json(created_at)#>>'{}' as "createdAt", to_json(seen_at)#>>'{}' as "seenAt", seen_by_name as "seenBy"
        from consult_notes where farm_id = ${farmId}::uuid order by created_at desc limit 200`)).rows,
    }));
  }

  @Post('farms/:farmId/consult-notes/:id/seen')
  @HttpCode(204)
  async seen(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string) {
    await this.run(() => withUser(this.db, auth.userId, (tx) => tx.execute(sql`select app.consult_note_seen(${id}::uuid)`)));
  }
}

/** Only the last four digits leave the server (ش۳-۱ note 2). */
const mask = (iban: string) => 'IR** **** **** **** ' + iban.slice(-4);

export type { Request as ConsultRequestRow };
