import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { createDb, type Db } from '@abziyar/db';
import { CONFIG, type Config } from '../config';

export const DB = Symbol('DB');
const POOL = Symbol('POOL');

@Global()
@Module({
  providers: [
    {
      provide: POOL,
      inject: [CONFIG],
      useFactory: (config: Config) => createDb(config.DATABASE_APP_URL),
    },
    { provide: DB, inject: [POOL], useFactory: (c: { db: Db }) => c.db },
  ],
  exports: [DB],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(POOL) private readonly handle: { pool: { end(): Promise<void> } }) {}

  async onApplicationShutdown(): Promise<void> {
    await this.handle.pool.end();
  }
}
