import { Module } from '@nestjs/common';
import { ClientErrorsController } from './client-errors.controller';
import { CLIENT_ERROR_NOTIFIER, notifyResponsibleOfClientError } from './notify';

/** Error reports from the app. See handoff/support/runbook.fa.md. */
@Module({
  controllers: [ClientErrorsController],
  providers: [{ provide: CLIENT_ERROR_NOTIFIER, useValue: notifyResponsibleOfClientError }],
})
export class SupportModule {}
