import 'reflect-metadata';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  createDb,
  createFarmWithOwner,
  memberships,
  nextSyncSeq,
  pondCycles,
  ponds,
  upsertUserByMobile,
  waterReadings,
  withUser,
} from '@abziyar/db';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { DevSmsSender, SMS } from '../src/auth/sms';
import { AUTH, loadConfig } from '../src/config';

// DAN-9 scenario 4 against the real API and Postgres. Opt in with an Expo web export (EXPO_PUBLIC_API_URL=/api).
it.skipIf(!process.env.MORNING_WEB_DIST)(
  'a second user signing in on the same browser sees none of the first user’s unsent round',
  async () => {
    const { chromium } = createRequire(import.meta.url)('playwright');
    const dist = process.env.MORNING_WEB_DIST!;
    const shots = process.env.MORNING_SHOTS;
    const { db, pool } = createDb(inject('appUrl'));
    const mod = await Test.createTestingModule({
      imports: [
        AppModule.forRoot(
          loadConfig({ NODE_ENV: 'test', DATABASE_APP_URL: inject('appUrl'), JWT_SECRET: randomUUID(), OTP_PEPPER: randomUUID() }),
        ),
      ],
    }).compile();
    const app = mod.createNestApplication<NestExpressApplication>({ logger: false });
    app.setGlobalPrefix('api');
    app.use((_req: Request, res: Response, next: NextFunction) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
      next();
    });
    app.useStaticAssets(dist);
    const browser = await chromium.launch();
    try {
      const owner = await upsertUserByMobile(db, '+989123332200');
      const first = await upsertUserByMobile(db, '+989123332201');
      const second = await upsertUserByMobile(db, '+989123332202');
      const farm = await withUser(db, owner, (tx) =>
        createFarmWithOwner(tx, { accountName: 'نمونه', farmName: 'مزرعه آزمون کاربر دوم' }),
      );
      await withUser(db, owner, async (tx) => {
        await tx.insert(memberships).values([
          { farmId: farm, userId: first, role: 'farm_expert' },
          { farmId: farm, userId: second, role: 'farm_expert' },
        ]);
        for (const label of ['۱', '۲']) {
          const [pond] = await tx.insert(ponds).values({ farmId: farm, label }).returning({ id: ponds.id });
          await tx.insert(pondCycles).values({
            id: randomUUID(),
            farmId: farm,
            pondId: pond!.id,
            stockedOn: '2025-01-01',
            stockedCount: 1000,
            seq: await nextSyncSeq(tx, farm),
            occurredAt: new Date(),
          });
        }
      });
      await app.listen(0, '127.0.0.1');
      const sms = app.get<DevSmsSender>(SMS);
      // One browser context for everyone, like one shared phone or computer.
      const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
      page.setDefaultTimeout(10000);
      const errors: string[] = [];
      page.on('pageerror', (e: Error) => errors.push(e.message));
      const btn = (name: string) => page.getByRole('button', { name, exact: true });
      const oxygen = () => page.getByRole('textbox', { name: 'اکسیژن محلول، میلی‌گرم در لیتر', exact: true }).first();
      const temp = () => page.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد', exact: true }).first();
      const text = async () => (await page.locator('body').innerText()).replace(/[\s⁦-⁩]/g, '');
      const shot = async (name: string) => {
        await page.waitForTimeout(600);
        if (shots) await page.screenshot({ path: join(shots, name) });
      };
      const resendMs = AUTH.otpResendSec * 1000 + 1500;
      const asked = new Map<string, number>();
      const signIn = async (mobile: string) => {
        // The server refuses a new code for the same number until the resend wait has passed (otp_resend_too_soon).
        const wait = (asked.get(mobile) ?? 0) + resendMs - Date.now();
        if (wait > 0) await page.waitForTimeout(wait);
        asked.set(mobile, Date.now());
        await page.getByLabel('شماره موبایل', { exact: true }).fill(mobile);
        await page.getByRole('button', { name: 'دریافت کد' }).click();
        await page.locator('input[autocomplete="one-time-code"]').waitFor();
        await page.locator('input[autocomplete="one-time-code"]').fill(sms.sent.at(-1)!.code);
      };
      const more = async () => {
        if (!(await page.getByRole('tab', { name: 'بیشتر', exact: true }).count())) await btn('امروز').first().click();
        await page.getByRole('tab', { name: 'بیشتر', exact: true }).click();
      };
      const signOut = async () => {
        await more();
        await page.getByRole('button', { name: 'خروج از حساب', exact: true }).first().click();
        await page.getByRole('button', { name: /^خروج/ }).last().click();
        await page.getByLabel('شماره موبایل', { exact: true }).waitFor();
      };
      const readings = () => withUser(db, owner, (tx) => tx.select().from(waterReadings).where(eq(waterReadings.farmId, farm)));

      await page.goto(await app.getUrl());
      // The first expert keeps pond 1 on the device without sending the round.
      await signIn('09123332201');
      await btn('شروع').click();
      await oxygen().fill('7.3');
      await temp().fill('29.6');
      await btn('ذخیره و استخر بعدی').click();
      await page.getByText('استخر ۲', { exact: true }).waitFor();
      await shot('6-real-first-expert-draft.png');
      await signOut();
      expect(await readings()).toHaveLength(0);

      // The second expert of the same farm, same browser: a fresh round, none of the first one's numbers or identity.
      await signIn('09123332202');
      await btn('شروع').waitFor();
      expect(await btn('ادامه').count()).toBe(0);
      await btn('شروع').click();
      expect(await oxygen().inputValue()).toBe('');
      expect(await temp().inputValue()).toBe('');
      expect(await text()).not.toContain('۷٫۳');
      await shot('6-real-second-expert-round.png');
      await more();
      await page.getByText('خروج از حساب', { exact: true }).first().waitFor();
      const account = await text();
      expect(account).toContain('۳۳۳۲۲۰۲');
      expect(account).not.toContain('۳۳۳۲۲۰۱');
      await shot('6-real-second-expert-account.png');
      await signOut();

      // The owner on the same browser: nothing of the unsent round reached the farm, and no expert session shows.
      await signIn('09123332200');
      await page.getByRole('tab', { name: 'بیشتر', exact: true }).waitFor();
      await page.waitForTimeout(1000);
      const today = await text();
      expect(today).not.toContain('۷٫۳');
      expect(today).not.toContain('۲۹٫۶');
      await shot('6-real-owner-today.png');
      await more();
      await page.getByText('خروج از حساب', { exact: true }).first().waitFor();
      const ownerAccount = await text();
      expect(ownerAccount).toContain('۳۳۳۲۲۰۰');
      expect(ownerAccount).not.toContain('۳۳۳۲۲۰۱');
      await signOut();

      // Control: the draft was kept on this browser for its own author, so the checks above were not passing on an empty device.
      await signIn('09123332201');
      await btn('ادامه').click();
      await page.getByText('استخر ۲', { exact: true }).waitFor();
      await shot('6-real-first-expert-back.png');
      expect(await readings()).toHaveLength(0);
      expect(errors).toEqual([]);
    } finally {
      await browser.close();
      await app.close();
      await pool.end();
    }
  },
  180000,
);
