import { Module } from '@nestjs/common';
import type { Db } from '@abziyar/db';
import { SMS, type SmsSender } from '../auth/sms';
import { CONFIG, type Config } from '../config';
import { DB } from '../db/db.module';
import { ClientErrorsController } from './client-errors.controller';
import { CLIENT_ERROR_NOTIFIER, createClientErrorNotifier } from './notify';

/** Error reports from the app. See handoff/support/runbook.fa.md. */
@Module({
  controllers: [ClientErrorsController],
  providers: [
    {
      provide: CLIENT_ERROR_NOTIFIER,
      inject: [DB, SMS, CONFIG],
      useFactory: (db: Db, sms: SmsSender, config: Config) => createClientErrorNotifier(db, sms, config),
    },
  ],
})
export class SupportModule {}
