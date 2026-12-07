import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  /** Must connect as abziyar_app (no BYPASSRLS). */
  DATABASE_APP_URL: z.string().url(),
  /** HMAC key for access tokens; at least 32 random bytes. */
  JWT_SECRET: z.string().min(32),
  /** Server-side pepper for OTP hashes, so a leaked table reveals no codes. */
  OTP_PEPPER: z.string().min(16),
  SMS_PROVIDER: z.enum(['dev', 'kavenegar']).default('dev'),
  KAVENEGAR_API_KEY: z.string().optional(),
  KAVENEGAR_TEMPLATE: z.string().default('abziyar-login'),
  KAVENEGAR_INVITE_TEMPLATE: z.string().default('abziyar-invite'),
  /** م۷-۵: the bank gateway is not chosen yet (company decision); «dev» marks a payment paid at once, for development. */
  PAYMENT_GATEWAY: z.enum(['dev', 'none']).default('dev'),
});

export type Config = z.infer<typeof schema>;
export const CONFIG = Symbol('CONFIG');

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    throw new Error(`invalid server configuration:\n${z.prettifyError(parsed.error)}`);
  }
  const c = parsed.data;
  if (c.NODE_ENV === 'production' && c.SMS_PROVIDER === 'dev') {
    throw new Error('SMS_PROVIDER=dev is not allowed in production');
  }
  if (c.NODE_ENV === 'production' && c.PAYMENT_GATEWAY === 'dev') {
    throw new Error('PAYMENT_GATEWAY=dev is not allowed in production');
  }
  if (c.SMS_PROVIDER === 'kavenegar' && !c.KAVENEGAR_API_KEY) {
    throw new Error('KAVENEGAR_API_KEY is required when SMS_PROVIDER=kavenegar');
  }
  return c;
}

/** Login and session timings, shared by service and tests. */
export const AUTH = {
  otpLength: 5,
  otpTtlSec: 120,
  otpResendSec: 60,
  otpMaxAttempts: 5,
  otpMaxPerHour: 5,
  /** Wait after the last allowed wrong code, counted from that code's request. */
  otpLockSec: 10 * 60,
  accessTtlSec: 15 * 60,
  /** Sliding: each refresh extends it. Long, because farms work offline for days. */
  refreshTtlDays: 30,
  /** The previous refresh token keeps working this long after a rotation. */
  refreshGraceSec: 10 * 60,
} as const;
