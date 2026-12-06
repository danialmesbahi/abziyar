import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { loadConfig } from './config';

const config = loadConfig();
const app = await NestFactory.create<NestExpressApplication>(AppModule.forRoot(config), { bufferLogs: false });
// A note's photo (ک۴-۳) arrives as base64 JSON; everything else stays far below this.
app.useBodyParser('json', { limit: '9mb' });
app.enableShutdownHooks();
app.enableCors({ origin: config.NODE_ENV === 'production' ? false : true });
await app.listen(config.PORT, '0.0.0.0');
console.log(`abziyar api listening on ${await app.getUrl()}`);
