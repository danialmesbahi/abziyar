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
  /** Board ک۱-۱: the farm, the role and the number to sign in with; no code (that is asked in the app). */
  sendInvite(mobileE164: string, farm: string, role: string): Promise<void>;
  /** Board ع۱-۲: tells the old number that sign-in moved to a new one. */
  sendMobileChanged(oldMobileE164: string, newMobileE164: string): Promise<void>;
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

  readonly invites: { mobile: string; farm: string; role: string }[] = [];
  async sendInvite(mobile: string, farm: string, role: string): Promise<void> {
    this.invites.push({ mobile, farm, role });
    this.log.log(`invite for ${mobile}: ${farm}, ${role}`);
  }

  readonly mobileChanges: { old: string; next: string }[] = [];
  async sendMobileChanged(old: string, next: string): Promise<void> {
    this.mobileChanges.push({ old, next });
    this.log.log(`sign-in moved from ${old} to ${next}`);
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
    private readonly inviteTemplate: string,
    /** Template with three tokens: release, error name, count today. */
    private readonly supportTemplate: string,
    /** ع۱-۲ notice to the old number; its text needs the company's approval, so it may not exist yet. */
    private readonly mobileChangeTemplate?: string,
  ) {}

  async sendLoginCode(mobile: string, code: string): Promise<void> {
    await this.lookup({ receptor: mobile.replace(/^\+98/, '0'), token: code, template: this.template });
  }

  sendSupportAlert(mobile: string, alert: SupportAlert): Promise<void> {
    // Lookup tokens may not contain spaces.
    const clean = (s: string) => s.replace(/[^0-9A-Za-z._-]/g, '').slice(0, 40) || '-';
    return this.lookup({
      receptor: mobile.replace(/^\+98/, '0'),
      token: clean(alert.release),
      token2: clean(alert.error),
      token3: String(alert.count),
      template: this.supportTemplate,
    });
  }

  /** The invitation template (its text needs the company's approval, ک۱-۱): token = sign-in number, token10 = farm, token20 = role. */
  async sendInvite(mobile: string, farm: string, role: string): Promise<void> {
    const receptor = mobile.replace(/^\+98/, '0');
    await this.lookup({ receptor, token: receptor, token10: farm, token20: role, template: this.inviteTemplate });
  }

  async sendMobileChanged(old: string, next: string): Promise<void> {
    if (!this.mobileChangeTemplate) {
      new Logger('Kavenegar').warn('no template for the mobile-change notice; nothing sent');
      return;
    }
    await this.lookup({ receptor: old.replace(/^\+98/, '0'), token: next.replace(/^\+98/, '0'), template: this.mobileChangeTemplate });
  }

  private async lookup(params: Record<string, string>) {
    const url = new URL(`https://api.kavenegar.com/v1/${encodeURIComponent(this.apiKey)}/verify/lookup.json`);
    url.search = new URLSearchParams(params).toString();
    const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`kavenegar responded ${res.status}`);
  }
}
