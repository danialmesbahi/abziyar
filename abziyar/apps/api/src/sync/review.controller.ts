import { ConflictException, Controller, Get, HttpCode, Inject, NotFoundException, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { type Db, heldOps, ponds, users, withUser } from '@abziyar/db';
import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { SyncService } from './sync.service';

/**
 * Board م۶: records that arrived after a colleague's access was revoked. The owner approves each one (it then counts,
 * under its author's name), sets it aside (it stays here, out of the numbers), or approves them all. Only owners see
 * the queue (held_ops RLS).
 */
@Controller('me/farms/:farmId/review')
@UseGuards(AuthGuard)
export class ReviewController {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly sync: SyncService,
  ) {}

  @Get()
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, (tx) =>
      tx
        .select({
          userId: heldOps.userId,
          opId: heldOps.opId,
          name: users.fullName,
          entity: heldOps.entity,
          data: heldOps.data,
          pond: ponds.label,
          occurredAt: heldOps.occurredAt,
          receivedAt: heldOps.receivedAt,
        })
        .from(heldOps)
        .innerJoin(users, eq(users.id, heldOps.userId))
        .leftJoin(ponds, eq(sql`${ponds.id}::text`, sql`${heldOps.data}->>'pondId'`))
        .where(and(eq(heldOps.farmId, farmId), isNull(heldOps.decision)))
        .orderBy(asc(heldOps.occurredAt)),
    );
  }

  @Post(':userId/:opId/approve')
  @HttpCode(204)
  async approve(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('userId', ParseUUIDPipe) userId: string, @Param('opId', ParseUUIDPipe) opId: string) {
    const problem = await this.sync.approveHeld(auth.userId, farmId, { userId, opId });
    if (problem === 'gone') throw new NotFoundException();
    if (problem) throw new ConflictException({ code: problem });
  }

  @Post(':userId/:opId/dismiss')
  @HttpCode(204)
  async dismiss(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('userId', ParseUUIDPipe) userId: string, @Param('opId', ParseUUIDPipe) opId: string) {
    const done = await withUser(this.db, auth.userId, (tx) =>
      tx.update(heldOps).set({ decision: 'dismissed', decidedBy: auth.userId, decidedAt: new Date() })
        .where(and(eq(heldOps.farmId, farmId), eq(heldOps.userId, userId), eq(heldOps.opId, opId), isNull(heldOps.decision)))
        .returning({ opId: heldOps.opId }),
    );
    if (done.length === 0) throw new NotFoundException();
  }

  /** «تأیید همه»: each record on its own, oldest first; one that cannot be written stays in the queue with its reason. */
  @Post('approve-all')
  async approveAll(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    const waiting = await this.list(auth, farmId);
    const failed: { opId: string; reason: string }[] = [];
    for (const h of waiting) {
      const problem = await this.sync.approveHeld(auth.userId, farmId, h);
      if (problem && problem !== 'gone') failed.push({ opId: h.opId, reason: problem });
    }
    return { approved: waiting.length - failed.length, failed };
  }
}
