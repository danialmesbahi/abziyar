import { Body, Controller, Get, HttpCode, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { MAX_CHANGES_PER_PULL, pushRequest, type PushRequest } from '@abziyar/sync';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { ZodBody } from '../common/zod';
import { SyncService } from './sync.service';

const PullQuery = z.object({
  protocol: z.coerce.number().int(),
  farmId: z.uuid(),
  after: z.coerce.number().int().min(0).default(0),
  epoch: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(MAX_CHANGES_PER_PULL).default(MAX_CHANGES_PER_PULL),
});

/** Offline sync: the phone sends its queued ops and pulls the farm's changes. See docs/sync.md. */
@Controller('sync')
@UseGuards(AuthGuard)
export class SyncController {
  constructor(@Inject(SyncService) private readonly sync: SyncService) {}

  @Post('push')
  @HttpCode(200)
  push(@Auth() auth: AccessClaims, @Body(new ZodBody(pushRequest)) body: PushRequest) {
    return this.sync.push(auth.userId, body, auth.sessionId);
  }

  @Get('pull')
  pull(@Auth() auth: AccessClaims, @Query(new ZodBody(PullQuery)) q: z.infer<typeof PullQuery>) {
    return this.sync.pull(auth.userId, q.protocol, q.farmId, q.after, q.epoch, q.limit);
  }
}
