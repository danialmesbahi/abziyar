import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { type Db, farms, memberships, users, withUser } from '@abziyar/db';
import { and, eq, isNull } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

/** Who am I, and on which farms with which role. Read through RLS as the user. */
@Controller('me')
@UseGuards(AuthGuard)
export class MeController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  get(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [user] = await tx
        .select({ id: users.id, mobile: users.mobile, fullName: users.fullName })
        .from(users)
        .where(eq(users.id, auth.userId));
      const farmRows = await tx
        .select({ id: farms.id, name: farms.name, role: memberships.role })
        .from(memberships)
        .innerJoin(farms, eq(farms.id, memberships.farmId))
        .where(and(eq(memberships.userId, auth.userId), isNull(memberships.revokedAt)))
        .orderBy(farms.name);
      return { user, farms: farmRows };
    });
  }
}
