import { BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param, ParseUUIDPipe, Put, UseGuards } from '@nestjs/common';
import { type Db, pgErrorCode, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { TEAM_INPUT_LIMITS as L } from '@abziyar/domain';
import { loadFeedSheet } from './feed-sheet.data';

const n = ([lo, hi]: readonly [number, number]) => z.number().min(lo).max(hi).nullable().optional();
const input = z.object({
  day: z.iso.date(),
  feedingFcr: n(L.feedingFcr), fcr: n(L.fcr), feedingPct: n(L.feedingPct), nextWeightG: n(L.nextWeightG),
  targetGainG: n(L.targetGainG), targetDays: z.number().int().min(L.targetDays[0]).max(L.targetDays[1]).nullable().optional(),
}).refine((v) => (v.targetGainG == null) === (v.targetDays == null));

/**
 * The farm workbook («غذادهی روزانه») of one cycle, worked out from the app's records: every member of the farm reads it
 * (the expert sees the suggested feed); the owner or Abziyar staff set the team's numbers for a day.
 */
@Controller('me/farms/:farmId/cycles/:cycleId/feed-sheet')
@UseGuards(AuthGuard)
export class FeedSheetController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  read(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('cycleId', ParseUUIDPipe) cycleId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const s = await loadFeedSheet(tx, farmId, cycleId);
      if (!s) throw new NotFoundException();
      return s;
    }, { snapshot: true });
  }

  @Put()
  @HttpCode(200)
  set(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('cycleId', ParseUUIDPipe) cycleId: string,
    @Body() body: unknown) {
    const parsed = input.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const { day, ...values } = parsed.data;
    return withUser(this.db, auth.userId, async (tx) => {
      try {
        await tx.execute(sql`select app.set_feed_sheet_input(${farmId}::uuid, ${cycleId}::uuid, ${day}::date, ${JSON.stringify(values)}::jsonb)`);
      } catch (e) {
        if (pgErrorCode(e) === '42501') throw new ForbiddenException();
        if (pgErrorCode(e) === 'P0002') throw new NotFoundException();
        throw e;
      }
      return { ok: true };
    });
  }
}
