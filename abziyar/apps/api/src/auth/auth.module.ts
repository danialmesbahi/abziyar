import { Global, Module } from '@nestjs/common';
import { CONFIG, type Config } from '../config';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { DevSmsSender, KavenegarSmsSender, SMS } from './sms';
import { TokenService } from './tokens';
import { AUTH } from '../config';

@Global()
@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    {
      provide: TokenService,
      inject: [CONFIG],
      useFactory: (c: Config) => new TokenService(c.JWT_SECRET, AUTH.accessTtlSec),
    },
    {
      provide: SMS,
      inject: [CONFIG],
      useFactory: (c: Config) =>
        c.SMS_PROVIDER === 'kavenegar'
          ? new KavenegarSmsSender(c.KAVENEGAR_API_KEY ?? '', c.KAVENEGAR_TEMPLATE, c.KAVENEGAR_INVITE_TEMPLATE, c.KAVENEGAR_SUPPORT_TEMPLATE)
          : new DevSmsSender(),
    },
  ],
  exports: [TokenService, AuthGuard, SMS],
})
export class AuthModule {}
