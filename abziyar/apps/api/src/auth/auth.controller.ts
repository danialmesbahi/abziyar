import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { ZodBody } from '../common/zod';
import { AUTH } from '../config';
import { Auth, AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import type { AccessClaims } from './tokens';

const RequestCode = z.object({ mobile: z.string().min(1).max(32) });
const VerifyCode = z.object({
  challengeId: z.uuid(),
  code: z.string().regex(new RegExp(`^\\d{${AUTH.otpLength}}$`)),
  deviceLabel: z.string().max(120).optional(),
});
const MobileChange = z.object({ mobile: z.string().min(1).max(32) });
const MobileConfirm = z.object({ challengeId: z.uuid(), code: z.string().regex(new RegExp(`^\\d{${AUTH.otpLength}}$`)) });
const Refresh = z.object({ refreshToken: z.string().min(20).max(200) });

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('otp/request')
  @HttpCode(200)
  request(@Body(new ZodBody(RequestCode)) body: z.infer<typeof RequestCode>) {
    return this.auth.requestCode(body.mobile);
  }

  @Post('otp/verify')
  @HttpCode(200)
  verify(@Body(new ZodBody(VerifyCode)) body: z.infer<typeof VerifyCode>) {
    return this.auth.verifyCode(body.challengeId, body.code, body.deviceLabel);
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body(new ZodBody(Refresh)) body: z.infer<typeof Refresh>) {
    return this.auth.refresh(body.refreshToken);
  }

  @Get('devices')
  @UseGuards(AuthGuard)
  devices(@Auth() auth: AccessClaims) {
    return this.auth.devices(auth.userId, auth.sessionId);
  }

  @Post('devices/:id/revoke')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async revokeDevice(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string) {
    await this.auth.revokeOtherDevice(auth.userId, auth.sessionId, id);
  }

  /** Board ع۱-۴: for a lost phone or someone who left; this device stays. */
  @Post('devices/revoke-others')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async revokeOthers(@Auth() auth: AccessClaims) {
    await this.auth.revokeOtherDevices(auth.userId, auth.sessionId);
  }

  /** Board ع۱-۲: a code to the new number, then the change. */
  @Post('mobile/request')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  requestMobile(@Auth() auth: AccessClaims, @Body(new ZodBody(MobileChange)) body: z.infer<typeof MobileChange>) {
    return this.auth.requestMobileChange(auth.userId, body.mobile);
  }

  @Post('mobile/verify')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  confirmMobile(@Auth() auth: AccessClaims, @Body(new ZodBody(MobileConfirm)) body: z.infer<typeof MobileConfirm>) {
    return this.auth.confirmMobileChange(auth.userId, auth.sessionId, body.challengeId, body.code);
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async logout(@Auth() auth: AccessClaims): Promise<void> {
    await this.auth.logout(auth.sessionId);
  }
}
