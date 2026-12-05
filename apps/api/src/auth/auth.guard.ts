import {
  type CanActivate,
  createParamDecorator,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { type Db, sessions } from '@abziyar/db';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { DB } from '../db/db.module';
import type { Request } from 'express';
import { type AccessClaims, TokenService } from './tokens';

type AuthedRequest = Request & { auth?: AccessClaims };

/** Requires a valid access token (Authorization: Bearer …). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(TokenService) private readonly tokens: TokenService,
    @Inject(DB) private readonly db: Db,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const m = /^Bearer (.+)$/.exec(req.headers.authorization ?? '');
    const claims = m?.[1] ? await this.tokens.verifyAccess(m[1]) : null;
    if (!claims) throw new UnauthorizedException({ code: 'unauthenticated' });
    const [active] = await this.db
      .select({ id: sessions.id })
      .from(sessions)
      .where(
        and(
          eq(sessions.id, claims.sessionId),
          eq(sessions.userId, claims.userId),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date()),
        ),
      );
    if (!active) throw new UnauthorizedException({ code: 'unauthenticated' });
    req.auth = claims;
    return true;
  }
}

export const Auth = createParamDecorator((_: unknown, ctx: ExecutionContext): AccessClaims => {
  const auth = ctx.switchToHttp().getRequest<AuthedRequest>().auth;
  if (!auth) throw new UnauthorizedException({ code: 'unauthenticated' });
  return auth;
});
