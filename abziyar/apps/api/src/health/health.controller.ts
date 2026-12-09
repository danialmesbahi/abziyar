import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import type { Db } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { CONFIG, type Config } from '../config';
import { DB } from '../db/db.module';

@Controller('health')
export class HealthController {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  @Get()
  async get() {
    try {
      await this.db.execute(sql`select 1`);
    } catch {
      throw new ServiceUnavailableException({ code: 'db_unavailable' });
    }
    return this.config.RELEASE_ID ? { status: 'ok', release: this.config.RELEASE_ID } : { status: 'ok' };
  }
}
