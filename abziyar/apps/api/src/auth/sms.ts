import { Logger } from '@nestjs/common';

/** What the on-call person gets about an app error. No personal or farm data. */
export type SupportAlert = {
  /** The app release that failed (build id or version). */
  release: string;
  /** The error's short name, e.g. TypeError. */
  error: string;
  /** Reports of this error today (Tehran). */
  count: number;
};

/** Sends SMS. Kavenegar (Iranian SMS gateway) is the planned production provider. */
export interface SmsSender {
  sendLoginCode(mobileE164: string, code: string): Promise<void>;
  sendSupportAlert(mobileE164: string, alert: SupportAlert): Promise<void>;
}
export const SMS = Symbol('SMS');

/** Development only: writes the code to the server log instead of sending it. */
export class DevSmsSender implements SmsSender {
  private readonly log = new Logger('DevSms');
  readonly sent: { mobile: string; code: string }[] = [];
  readonly alerts: ({ mobile: string } & SupportAlert)[] = [];

  async sendLoginCode(mobile: string, code: string): Promise<void> {
    this.sent.push({ mobile, code });
    this.log.log(`login code for ${mobile}: ${code}`);
  }

  async sendSupportAlert(mobile: string, alert: SupportAlert): Promise<void> {
    this.alerts.push({ mobile, ...alert });
    this.log.log(`support alert for ${mobile}: ${alert.error} in ${alert.release}, ${alert.count} today`);
  }
}

/**
 * Kavenegar «verify/lookup» API: a pre-approved template with the code as
 * token. Only reached in production; the template text is registered in the
 * Kavenegar panel.
 */
export class KavenegarSmsSender implements SmsSender {
  constructor(
    private readonly apiKey: string,
    private readonly template: string,
    /** Template with three tokens: release, error name, count today. */
    private readonly supportTemplate: string,
  ) {}

  sendLoginCode(mobile: string, code: string): Promise<void> {
    return this.lookup(mobile, this.template, { token: code });
  }

  sendSupportAlert(mobile: string, alert: SupportAlert): Promise<void> {
    // Lookup tokens may not contain spaces.
    const clean = (s: string) => s.replace(/[^0-9A-Za-z._-]/g, '').slice(0, 40) || '-';
    return this.lookup(mobile, this.supportTemplate, {
      token: clean(alert.release),
      token2: clean(alert.error),
      token3: String(alert.count),
    });
  }

  private async lookup(mobile: string, template: string, tokens: Record<string, string>): Promise<void> {
    const receptor = mobile.replace(/^\+98/, '0');
    const url = new URL(`https://api.kavenegar.com/v1/${encodeURIComponent(this.apiKey)}/verify/lookup.json`);
    url.search = new URLSearchParams({ receptor, ...tokens, template }).toString();
    const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`kavenegar responded ${res.status}`);
  }
}
