import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  HttpCode,
  Inject,
  Logger,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { type Db, farms, memberships, users, withUser } from '@abziyar/db';
import { normalizeIranMobile } from '@abziyar/domain';
import { and, eq, isNull, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import { SMS, type SmsSender } from '../auth/sms';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const invitation = z.object({
  mobile: z.string().min(1).max(32),
  name: z.string().trim().max(80).optional(),
  role: z.enum(['farm_expert', 'storekeeper']),
  /** م۵-۲ note 2: one person may hold both roles. */
  storekeeper: z.boolean().optional(),
});
const roleLabel = (role: string, storekeeper: boolean) =>
  role === 'storekeeper' ? 'انباردار' : storekeeper ? 'کارشناس مزرعه و انباردار' : 'کارشناس مزرعه';

/** Boards م۵-۱ to م۵-۴: the owner invites colleagues, sends the invitation again, and revokes access. */
@Controller('me/farms/:farmId/staff')
@UseGuards(AuthGuard)
export class StaffController {
  private readonly log = new Logger('Staff');
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(SMS) private readonly sms: SmsSender,
  ) {}

  @Post()
  async invite(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = invitation.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const mobile = normalizeIranMobile(parsed.data.mobile);
    if (!mobile) throw new BadRequestException({ code: 'invalid_mobile' });
    const storekeeper = parsed.data.role === 'farm_expert' && !!parsed.data.storekeeper;
    const { id, status, farm } = await withUser(this.db, auth.userId, async (tx) => {
      const name = await this.ownedFarm(tx, auth.userId, farmId);
      const res = await tx.execute<{ member_id: string; status: string }>(
        sql`select * from app.invite_member(${farmId}, ${mobile}, ${parsed.data.name ?? null}, ${parsed.data.role}, ${storekeeper})`,
      );
      const row = res.rows[0];
      if (!row) throw new Error('invite_member returned nothing');
      return { id: row.member_id, status: row.status, farm: name };
    });
    if (status === 'member') throw new ConflictException({ code: 'already_member', id });
    const sms = await this.send(mobile, farm, roleLabel(parsed.data.role, storekeeper));
    return { id, status, sms };
  }

  @Post(':userId/invite')
  @HttpCode(200)
  async resend(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    const found = await withUser(this.db, auth.userId, async (tx) => {
      const farm = await this.ownedFarm(tx, auth.userId, farmId);
      const [m] = await tx
        .select({ role: memberships.role, storekeeper: memberships.hasStorekeeperRole, mobile: users.mobile })
        .from(memberships)
        .innerJoin(users, eq(users.id, memberships.userId))
        .where(and(eq(memberships.farmId, farmId), eq(memberships.userId, userId), isNull(memberships.revokedAt),
          ne(memberships.role, 'owner')));
      return m && { ...m, farm };
    });
    if (!found) throw new NotFoundException();
    return { sms: await this.send(found.mobile, found.farm, roleLabel(found.role, found.storekeeper)) };
  }

  /** م۵-۳: access ends now; also cancels an invitation that was never used (م۵-۴ note 2). */
  @Post(':userId/revoke')
  @HttpCode(200)
  revoke(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.ownedFarm(tx, auth.userId, farmId);
      const [row] = await tx
        .update(memberships)
        .set({ revokedAt: new Date() })
        .where(and(eq(memberships.farmId, farmId), eq(memberships.userId, userId), isNull(memberships.revokedAt),
          ne(memberships.role, 'owner')))
        .returning({ revokedAt: memberships.revokedAt });
      if (!row) throw new NotFoundException();
      return { revokedAt: row.revokedAt };
    });
  }

  private async ownedFarm(tx: Parameters<Parameters<typeof withUser>[2]>[0], userId: string, farmId: string) {
    const [owner] = await tx
      .select({ role: memberships.role, name: farms.name })
      .from(memberships)
      .innerJoin(farms, eq(farms.id, memberships.farmId))
      .where(and(eq(memberships.farmId, farmId), eq(memberships.userId, userId), isNull(memberships.revokedAt)));
    if (owner?.role !== 'owner') throw new ForbiddenException();
    return owner.name;
  }

  /** The invitation stands even when the SMS fails; the owner can send it again. */
  private async send(mobile: string, farm: string, role: string) {
    try {
      await this.sms.sendInvite(mobile, farm, role);
      return true;
    } catch (e) {
      this.log.warn(`invite sms failed: ${(e as Error).message}`);
      return false;
    }
  }
}
