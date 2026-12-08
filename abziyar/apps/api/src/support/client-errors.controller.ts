import { Body, Controller, HttpCode, HttpException, Inject, Logger, Post } from '@nestjs/common';
import { clientErrors, type Db } from '@abziyar/db';
import { CLIENT_ERROR_LIMITS, redactErrorText, uuidv7 } from '@abziyar/domain';
import { z } from 'zod';
import { ZodBody } from '../common/zod';
import { DB } from '../db/db.module';
import { CLIENT_ERROR_NOTIFIER, type ClientErrorNotifier } from './notify';

/** Generous input sizes: the server trims after redacting, so a long report is not refused. */
const ClientErrorBody = z.object({
  /** Made on the phone, so a report sent again after a lost answer is stored once. */
  id: z.uuid().optional(),
  message: z.string().min(1).max(5_000),
  stack: z.string().max(50_000).nullish(),
  // Version and build are plain release labels («0.1.0», a commit id): nothing else fits.
  appVersion: z.string().regex(/^[0-9A-Za-z.+-]{1,40}$/),
  build: z.string().regex(/^[0-9A-Za-z._+-]{1,64}$/).nullish(),
  platform: z.enum(['ios', 'android', 'web', 'windows', 'macos', 'other']),
  route: z.string().max(1_000).nullish(),
  occurredAt: z.iso.datetime({ offset: true }).nullish(),
});
type ClientErrorBody = z.infer<typeof ClientErrorBody>;

/** A phone stuck in a crash loop must not fill the table: reports per minute, all clients together. */
export const CLIENT_ERRORS_PER_MINUTE = 60;

/**
 * Uncaught app errors. Open to signed-out phones too (a crash on the sign-in
 * screen matters), so nothing here is tied to a user or farm.
 */
@Controller('client-errors')
export class ClientErrorsController {
  private readonly logger = new Logger('ClientErrors');
  private window = { minute: 0, count: 0 };

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CLIENT_ERROR_NOTIFIER) private readonly notify: ClientErrorNotifier,
  ) {}

  @Post()
  @HttpCode(202)
  async report(@Body(new ZodBody(ClientErrorBody)) body: ClientErrorBody): Promise<{ id: string }> {
    const minute = Math.floor(Date.now() / 60_000);
    if (this.window.minute !== minute) this.window = { minute, count: 0 };
    if (++this.window.count > CLIENT_ERRORS_PER_MINUTE) throw new HttpException({ code: 'too_many_reports' }, 429);

    // Redacted again here: an old or modified app may send raw text.
    const row = {
      id: body.id ?? uuidv7(),
      receivedAt: new Date(),
      occurredAt: body.occurredAt ? new Date(body.occurredAt) : null,
      appVersion: body.appVersion,
      build: body.build ?? null,
      platform: body.platform,
      route: body.route ? redactErrorText(body.route, { max: CLIENT_ERROR_LIMITS.route }) : null,
      message: redactErrorText(body.message),
      stack: body.stack ? redactErrorText(body.stack, { stack: true }) : null,
    };
    // No RETURNING: the app role may insert reports but not read them.
    const inserted = await this.db.insert(clientErrors).values(row).onConflictDoNothing();
    // A report sent again (the phone missed our 202): accepted, but nobody is told twice.
    if (inserted.rowCount === 0) return { id: row.id };

    try {
      await this.notify({
        id: row.id,
        receivedAt: row.receivedAt.toISOString(),
        appVersion: row.appVersion,
        build: row.build,
        platform: row.platform,
        route: row.route,
        message: row.message,
      });
    } catch (e) {
      // The report is stored; a failed notice must not make the phone retry.
      this.logger.error(`notifying about app error ${row.id} failed: ${(e as Error).message}`);
    }
    return { id: row.id };
  }
}
