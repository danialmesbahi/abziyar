import { Logger } from '@nestjs/common';

/** Sends the login code. Kavenegar (Iranian SMS gateway) is the planned production provider. */
export interface SmsSender {
  sendLoginCode(mobileE164: string, code: string): Promise<void>;
  /** Board ک۱-۱: the farm, the role and the number to sign in with; no code (that is asked in the app). */
  sendInvite(mobileE164: string, farm: string, role: string): Promise<void>;
}
export const SMS = Symbol('SMS');

/** Development only: writes the code to the server log instead of sending it. */
export class DevSmsSender implements SmsSender {
  private readonly log = new Logger('DevSms');
  readonly sent: { mobile: string; code: string }[] = [];

  async sendLoginCode(mobile: string, code: string): Promise<void> {
    this.sent.push({ mobile, code });
    this.log.log(`login code for ${mobile}: ${code}`);
  }

  readonly invites: { mobile: string; farm: string; role: string }[] = [];
  async sendInvite(mobile: string, farm: string, role: string): Promise<void> {
    this.invites.push({ mobile, farm, role });
    this.log.log(`invite for ${mobile}: ${farm}, ${role}`);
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
  ) {}

  async sendLoginCode(mobile: string, code: string): Promise<void> {
    const receptor = mobile.replace(/^\+98/, '0');
    await this.lookup({ receptor, token: code, template: this.template });
  }

  /** The invitation template (its text needs the company's approval, ک۱-۱): token = sign-in number, token10 = farm, token20 = role. */
  async sendInvite(mobile: string, farm: string, role: string): Promise<void> {
    const receptor = mobile.replace(/^\+98/, '0');
    await this.lookup({ receptor, token: receptor, token10: farm, token20: role, template: this.inviteTemplate });
  }

  private async lookup(params: Record<string, string>) {
    const url = new URL(`https://api.kavenegar.com/v1/${encodeURIComponent(this.apiKey)}/verify/lookup.json`);
    url.search = new URLSearchParams(params).toString();
    const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`kavenegar responded ${res.status}`);
  }
}
