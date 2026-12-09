import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CorrectionsController } from './corrections.controller';
import { ReviewController } from './review.controller';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';

@Module({
  imports: [AuthModule],
  controllers: [SyncController, ReviewController, CorrectionsController],
  providers: [SyncService],
})
export class SyncModule {}
