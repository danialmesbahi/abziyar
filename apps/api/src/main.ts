import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { loadConfig } from './config';

const config = loadConfig();
const app = await NestFactory.create(AppModule.forRoot(config), { bufferLogs: false });
app.enableShutdownHooks();
app.enableCors({ origin: config.NODE_ENV === 'production' ? false : true });
await app.listen(config.PORT, '0.0.0.0');
console.log(`abziyar api listening on ${await app.getUrl()}`);
