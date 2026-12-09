import { type DynamicModule, Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { CONFIG, type Config } from './config';
import { DbModule } from './db/db.module';
import { HealthController } from './health/health.controller';
import { DayCloseController } from './me/day-close.controller';
import { OxygenAlertsController } from './me/oxygen-alerts.controller';
import { NotesController } from './me/notes.controller';
import { NotificationsController } from './me/notifications.controller';
import { ConsultantsController } from './me/consultants.controller';
import { HistoryController } from './me/history.controller';
import { AlertHistoryController } from './me/alert-history.controller';
import { SubscriptionController } from './me/subscription.controller';
import { FeedLoansController } from './me/feed-loans.controller';
import { ConsultantController } from './me/consultant.controller';
import { FeedSheetController } from './me/feed-sheet.controller';
import { AdvisorController, ConsultAdvisorController } from './me/advisor.controller';
import { CycleReportsController } from './me/cycle-reports.controller';
import { PondSummaryController } from './me/pond-summary.controller';
import { ThresholdsController } from './me/thresholds.controller';
import { PondsController } from './me/ponds.controller';
import { InventoryController } from './me/inventory.controller';
import { MeController } from './me/me.controller';
import { AdminController } from './me/admin.controller';
import { StaffController } from './me/staff.controller';
import { SupportModule } from './support/support.module';
import { SyncModule } from './sync/sync.module';

@Module({})
export class AppModule {
  static forRoot(config: Config): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [DbModule, AuthModule, SyncModule, SupportModule],
      controllers: [HealthController, DayCloseController, MeController, InventoryController, OxygenAlertsController, PondSummaryController, StaffController, ThresholdsController, PondsController, NotesController, NotificationsController, ConsultantsController, HistoryController, AlertHistoryController, SubscriptionController, CycleReportsController, FeedLoansController, ConsultantController, AdvisorController, ConsultAdvisorController, AdminController, FeedSheetController],
      providers: [{ provide: CONFIG, useValue: config }],
      exports: [CONFIG],
    };
  }
}
