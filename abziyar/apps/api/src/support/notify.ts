import { Logger } from '@nestjs/common';

/** What the person on support is told about a new app error. Already redacted. */
export type ClientErrorNotice = {
  id: string;
  receivedAt: string;
  appVersion: string;
  build: string | null;
  platform: string;
  route: string | null;
  message: string;
};

export type ClientErrorNotifier = (notice: ClientErrorNotice) => Promise<void>;
export const CLIENT_ERROR_NOTIFIER = Symbol('CLIENT_ERROR_NOTIFIER');

const logger = new Logger('ClientErrors');

/**
 * Tells the person responsible that the app reported an error.
 *
 * TODO(DAN-24): not decided yet: who is on call for app errors, and through
 * which channel they are told (SMS through the existing Kavenegar account,
 * email, a chat bot, or a monitoring service). Until that is decided this only
 * writes one line to the server log; the report itself is already stored in
 * client_errors. Keep the notice short: it may travel over SMS and must not
 * carry more than the redacted fields above.
 */
export async function notifyResponsibleOfClientError(notice: ClientErrorNotice): Promise<void> {
  logger.warn(
    `app error ${notice.id} on ${notice.platform} ${notice.appVersion}${notice.build ? ` (${notice.build})` : ''}` +
      `${notice.route ? ` at ${notice.route}` : ''}: ${notice.message}`,
  );
}
