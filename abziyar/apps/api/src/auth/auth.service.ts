import { HttpException, HttpStatus, Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { type Db, mobileCanSignIn, otpChallenges, sessions, upsertUserByMobile } from '@abziyar/db';
import { normalizeIranMobile, uuidv7 } from '@abziyar/domain';
import { and, desc, eq, gt, isNull, or, sql } from 'drizzle-orm';
import { AUTH, CONFIG, type Config } from '../config';
import { DB } from '../db/db.module';
import { SMS, type SmsSender } from './sms';
import { hashOtp, newOtpCode, newRefreshToken, safeEqualHex, sha256, TokenService } from './tokens';

export type TokenPair = {
  accessToken: string;
  accessExpiresIn: number;
  refreshToken: string;
  refreshExpiresAt: string;
};

/** Errors the app turns into Persian messages; never leak which part failed beyond this. */
const fail = (status: HttpStatus, code: string, extra: Record<string, unknown> = {}) =>
  new HttpException({ code, ...extra }, status);

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
    @Inject(SMS) private readonly sms: SmsSender,
    @Inject(TokenService) private readonly tokens: TokenService,
  ) {}

  async requestCode(rawMobile: string): Promise<{ challengeId: string; expiresIn: number; resendIn: number }> {
    const mobile = normalizeIranMobile(rawMobile);
    if (!mobile) throw fail(HttpStatus.BAD_REQUEST, 'invalid_mobile');
    if (!(await mobileCanSignIn(this.db, mobile))) throw fail(HttpStatus.FORBIDDEN, 'not_invited');
    return this.issueChallenge(mobile);
  }

  /** Rate limits, then a new code to this number. */
  private async issueChallenge(mobile: string): Promise<{ challengeId: string; expiresIn: number; resendIn: number }> {
    const recent = await this.db
      .select({ createdAt: otpChallenges.createdAt, attempts: otpChallenges.attempts })
      .from(otpChallenges)
      .where(and(eq(otpChallenges.mobile, mobile), gt(otpChallenges.createdAt, sql`now() - interval '1 hour'`)))
      .orderBy(sql`${otpChallenges.createdAt} desc`);
    // After 5 wrong codes the number waits 10 minutes (design ک1-3).
    const locked = recent.find((r) => r.attempts >= AUTH.otpMaxAttempts);
    if (locked) {
      const left = AUTH.otpLockSec - (Date.now() - locked.createdAt.getTime()) / 1000;
      if (left > 0) throw fail(HttpStatus.TOO_MANY_REQUESTS, 'otp_locked', { retryAfter: Math.ceil(left) });
    }
    const last = recent[0];
    if (last) {
      const since = (Date.now() - last.createdAt.getTime()) / 1000;
      if (since < AUTH.otpResendSec) {
        throw fail(HttpStatus.TOO_MANY_REQUESTS, 'otp_resend_too_soon', {
          retryAfter: Math.ceil(AUTH.otpResendSec - since),
        });
      }
    }
    if (recent.length >= AUTH.otpMaxPerHour) throw fail(HttpStatus.TOO_MANY_REQUESTS, 'otp_hourly_limit');

    const id = uuidv7();
    const code = newOtpCode(AUTH.otpLength);
    await this.db.insert(otpChallenges).values({
      id,
      mobile,
      codeHash: hashOtp(this.config.OTP_PEPPER, id, code),
      expiresAt: new Date(Date.now() + AUTH.otpTtlSec * 1000),
    });
    await this.sms.sendLoginCode(mobile, code);
    return { challengeId: id, expiresIn: AUTH.otpTtlSec, resendIn: AUTH.otpResendSec };
  }

  async verifyCode(challengeId: string, code: string, deviceLabel?: string): Promise<TokenPair & { userId: string }> {
    const ch = await this.checkCode(challengeId, code);
    const userId = await upsertUserByMobile(this.db, ch.mobile);
    const refresh = newRefreshToken();
    const sessionId = uuidv7();
    const expiresAt = this.refreshExpiry();
    await this.db.insert(sessions).values({
      id: sessionId,
      userId,
      refreshHash: refresh.hash,
      deviceLabel: deviceLabel?.slice(0, 120),
      expiresAt,
      lastSeenAt: new Date(),
    });
    return { userId, ...(await this.pair(userId, sessionId, refresh.token, expiresAt)) };
  }

  /** Board ع۱-۲: a code to the new number; a number another account uses is refused at once. */
  async requestMobileChange(userId: string, rawMobile: string) {
    const mobile = normalizeIranMobile(rawMobile);
    if (!mobile) throw fail(HttpStatus.BAD_REQUEST, 'invalid_mobile');
    const inUse = await this.db.execute<{ taken: boolean }>(sql`select app.mobile_in_use(${mobile}, ${userId}) as taken`);
    if (inUse.rows[0]?.taken) throw fail(HttpStatus.CONFLICT, 'mobile_taken');
    return this.issueChallenge(mobile);
  }

  /**
   * After the code: sign-in is by the new number only. This phone stays signed in; every other device signs in again.
   * The old number hears of it (ع۱-۲ note 2).
   */
  async confirmMobileChange(userId: string, sessionId: string, challengeId: string, code: string) {
    const ch = await this.checkCode(challengeId, code);
    let old: string | undefined;
    try {
      old = (await this.db.execute<{ old: string }>(sql`select app.change_user_mobile(${userId}, ${ch.mobile}) as old`)).rows[0]?.old;
    } catch (e) {
      if ((e as { code?: string; cause?: { code?: string } }).code === '23505' || (e as { cause?: { code?: string } }).cause?.code === '23505')
        throw fail(HttpStatus.CONFLICT, 'mobile_taken');
      throw e;
    }
    await this.revokeOtherDevices(userId, sessionId);
    if (old && old !== ch.mobile) await this.sms.sendMobileChanged(old, ch.mobile).catch(() => {});
    return { mobile: ch.mobile };
  }

  async revokeOtherDevices(userId: string, current: string) {
    await this.db.update(sessions).set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt), sql`${sessions.id} <> ${current}`));
  }

  private async checkCode(challengeId: string, code: string) {
    // Count the attempt first, atomically, so parallel guesses can't exceed the limit.
    const [ch] = await this.db
      .update(otpChallenges)
      .set({ attempts: sql`${otpChallenges.attempts} + 1` })
      .where(
        and(
          eq(otpChallenges.id, challengeId),
          isNull(otpChallenges.consumedAt),
          gt(otpChallenges.expiresAt, sql`now()`),
          sql`${otpChallenges.attempts} < ${AUTH.otpMaxAttempts}`,
        ),
      )
      .returning();
    if (!ch) throw fail(HttpStatus.UNAUTHORIZED, 'otp_expired');
    if (!safeEqualHex(ch.codeHash, hashOtp(this.config.OTP_PEPPER, ch.id, code))) {
      throw fail(HttpStatus.UNAUTHORIZED, 'otp_wrong', {
        attemptsLeft: Math.max(0, AUTH.otpMaxAttempts - ch.attempts),
        ...(ch.attempts >= AUTH.otpMaxAttempts && {
          retryAfter: Math.max(0, Math.ceil(AUTH.otpLockSec - (Date.now() - ch.createdAt.getTime()) / 1000)),
        }),
      });
    }
    const consumed = await this.db
      .update(otpChallenges)
      .set({ consumedAt: sql`now()` })
      .where(and(eq(otpChallenges.id, ch.id), isNull(otpChallenges.consumedAt)))
      .returning({ id: otpChallenges.id });
    if (consumed.length === 0) throw fail(HttpStatus.UNAUTHORIZED, 'otp_expired');
    return ch;
  }

  /**
   * Rotates the refresh token. The previous token still works for a short
   * grace period (the phone may have lost the last response on a weak link);
   * it then gets the same new token pair as a fresh rotation would.
   */
  async refresh(token: string): Promise<TokenPair> {
    const h = sha256(token);
    const now = new Date();
    const graceStart = new Date(now.getTime() - AUTH.refreshGraceSec * 1000);
    const [s] = await this.db
      .select()
      .from(sessions)
      .where(
        and(
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, now),
          or(eq(sessions.refreshHash, h), and(eq(sessions.prevRefreshHash, h), gt(sessions.rotatedAt, graceStart))),
        ),
      )
      .limit(1);
    if (!s) throw new UnauthorizedException({ code: 'session_invalid' });

    const next = newRefreshToken();
    const expiresAt = this.refreshExpiry();
    // A normal rotation opens a new grace window for the token just used. A
    // retry with the previous token does not extend its window, so an old
    // token can never live past rotatedAt + grace.
    const rotation =
      s.refreshHash === h ? { prevRefreshHash: h, rotatedAt: now } : { prevRefreshHash: s.prevRefreshHash, rotatedAt: s.rotatedAt };
    await this.db
      .update(sessions)
      .set({ refreshHash: next.hash, ...rotation, expiresAt, lastSeenAt: now })
      .where(eq(sessions.id, s.id));
    return this.pair(s.userId, s.id, next.token, expiresAt);
  }

  async devices(userId: string, current: string) {
    const rows = await this.db.select({id: sessions.id, label: sessions.deviceLabel, lastSeenAt: sessions.lastSeenAt, createdAt: sessions.createdAt})
      .from(sessions).where(and(eq(sessions.userId,userId), isNull(sessions.revokedAt), gt(sessions.expiresAt,new Date())))
      .orderBy(desc(sessions.createdAt));
    return rows.map(row => ({...row,current: row.id === current}));
  }

  async revokeOtherDevice(userId: string, current: string, target: string) {
    if (current === target) throw new NotFoundException();
    const affected = await this.db.update(sessions).set({revokedAt: new Date()})
      .where(and(eq(sessions.userId,userId),eq(sessions.id,target))).returning({id:sessions.id});
    if (!affected.length) throw new NotFoundException();
  }

  async logout(sessionId: string): Promise<void> {
    await this.db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, sessionId));
  }

  private refreshExpiry(): Date {
    return new Date(Date.now() + AUTH.refreshTtlDays * 86_400_000);
  }

  private async pair(userId: string, sessionId: string, refreshToken: string, refreshExpiresAt: Date): Promise<TokenPair> {
    return {
      accessToken: await this.tokens.signAccess({ userId, sessionId }),
      accessExpiresIn: AUTH.accessTtlSec,
      refreshToken,
      refreshExpiresAt: refreshExpiresAt.toISOString(),
    };
  }
}
