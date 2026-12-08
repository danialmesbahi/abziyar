import { Logger } from '@nestjs/common';
import type { Db } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import type { SmsSender } from '../auth/sms';
import type { Config } from '../config';

/** What the person on support is told about a new app error. Already redacted. */
export type ClientErrorNotice = {
  id: string;
  receivedAt: string;
  appVersion: string;
  build: string | null;
  platform: string;
  route: string | null;
  message: string;
  /** Same error in the same release; see clientErrorFingerprint. */
  fingerprint: string;
};

export type ClientErrorNotifier = (notice: ClientErrorNotice) => Promise<void>;
export const CLIENT_ERROR_NOTIFIER = Symbol('CLIENT_ERROR_NOTIFIER');

const logger = new Logger('ClientErrors');

/** «TypeError» from «[fatal] TypeError: …»; fatal errors are marked «fatal-TypeError». */
export function errorShortName(message: string): string {
  const fatal = message.startsWith('[fatal] ');
  const name = (fatal ? message.slice(8) : message).split(':')[0]!.replace(/[^0-9A-Za-z_]/g, '').slice(0, 30) || 'Error';
  return fatal ? `fatal-${name}` : name;
}

/**
 * Tells the person on call (SUPPORT_ONCALL_MOBILE) about an app error by SMS,
 * at most once per error and Tehran day. The once-a-day mark lives in the
 * database (client_error_alerts), so restarts and several API processes do
 * not send it twice. Without SUPPORT_ONCALL_MOBILE nothing is sent; the report
 * is stored, counted and logged. The SMS carries only the release, the error's
 * short name and today's count.
 */
export function createClientErrorNotifier(db: Db, sms: SmsSender, config: Config): ClientErrorNotifier {
  return async (notice) => {
    const oncall = config.SUPPORT_ONCALL_MOBILE;
    const release = notice.build ?? notice.appVersion;
    const error = errorShortName(notice.message);
    const { rows } = await db.execute<{ o_day: string; o_count: number; o_alert: boolean }>(
      sql`select o_day::text, o_count, o_alert from app.note_client_error(${notice.fingerprint}, ${!!oncall})`,
    );
    const today = rows[0]!;
    logger.warn(
      `app error ${notice.id} on ${notice.platform} ${release}${notice.route ? ` at ${notice.route}` : ''}: ` +
        `${notice.message} (${today.o_count} today${oncall ? '' : ', on-call SMS off'})`,
    );
    if (!oncall || !today.o_alert) return;
    try {
      await sms.sendSupportAlert(oncall, { release, error, count: today.o_count });
    } catch (e) {
      // Not sent: the next report of this error today tries again.
      await db.execute(sql`select app.release_client_error_alert(${notice.fingerprint}, ${today.o_day}::date)`);
      throw e;
    }
  };
}
