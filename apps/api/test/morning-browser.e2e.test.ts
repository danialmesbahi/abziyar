import 'reflect-metadata';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  createDb,
  createFarmWithOwner,
  farmDayClosures,
  mortalities,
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
import { loadConfig } from '../src/config';

// Opt in with an Expo web export (EXPO_PUBLIC_API_URL=/api) and Playwright.
it.skipIf(!process.env.MORNING_WEB_DIST)(
  'saves a pond in the actual app and reads it as the owner through Postgres and RLS',
  async () => {
    const { chromium } = createRequire(import.meta.url)('playwright');
    const dist = process.env.MORNING_WEB_DIST!;
    const { db, pool } = createDb(inject('appUrl'));
    const mod = await Test.createTestingModule({
      imports: [
        AppModule.forRoot(
          loadConfig({
            NODE_ENV: 'test',
            DATABASE_APP_URL: inject('appUrl'),
            JWT_SECRET: randomUUID(),
            OTP_PEPPER: randomUUID(),
          }),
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
      const owner = await upsertUserByMobile(db, '+989123331100');
      const expert = await upsertUserByMobile(db, '+989123331101');
      const farm = await withUser(db, owner, (tx) =>
        createFarmWithOwner(tx, { accountName: 'نمونه', farmName: 'مزرعه آزمون مرورگر' }),
      );
      await withUser(db, owner, async (tx) => {
        await tx.insert(memberships).values({ farmId: farm, userId: expert, role: 'farm_expert' });
        const [pond] = await tx
          .insert(ponds)
          .values({ farmId: farm, label: '۱' })
          .returning({ id: ponds.id });
        await tx
          .insert(pondCycles)
          .values({
            id: randomUUID(),
            farmId: farm,
            pondId: pond!.id,
            stockedOn: '2025-01-01',
            stockedCount: 1000,
            seq: await nextSyncSeq(tx, farm),
            occurredAt: new Date(),
          });
      });
      await app.listen(0, '127.0.0.1');
      const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
      await page.goto(await app.getUrl());
      await page.getByLabel('شماره موبایل', { exact: true }).fill('09123331101');
      await page.getByRole('button', { name: 'دریافت کد' }).click();
      await page.locator('input[autocomplete="one-time-code"]').waitFor();
      const sms = app.get<DevSmsSender>(SMS);
      await page.locator('input[autocomplete="one-time-code"]').fill(sms.sent.at(-1)!.code);
      await page.getByRole('button', { name: 'شروع', exact: true }).click();
      await page.getByRole('textbox', { name: 'اکسیژن محلول، میلی‌گرم در لیتر', exact: true }).fill('۵٫۶');
      await page.getByRole('textbox', { name: 'دمای آب، درجه سانتی‌گراد', exact: true }).fill('۲۸٫۱');
      await page.getByRole('button', { name: 'ذخیره و بازبینی دور' }).click();
      await page.getByRole('button', { name: /^ثبت دور/ }).click();
      await page.getByText('ثبت شد', { exact: true }).waitFor();
      const stored = await withUser(db, owner, (tx) =>
        tx.select().from(waterReadings).where(eq(waterReadings.farmId, farm)),
      );
      expect(stored).toHaveLength(1);
      expect(stored[0]).toMatchObject({ oxygenMgL: 5.6, tempC: 28.1, createdBy: expert });
      expect(stored[0]!.roundId).toBeTruthy();
      await page.getByRole('button', {name:'امروز',exact:true}).click();
      await page.getByRole('button', {name:'پایان ثبت امروز',exact:true}).click();
      await page.getByText('این‌ها امروز ثبت نشده‌اند. اگر درست است، روز را ببندید.').waitFor();
      await page.getByRole('button', {name:/تلفات.*ثبت/}).click();
      await page.getByRole('textbox',{name:/تعداد میگوی مرده/}).fill('0');
      await page.getByRole('button',{name:'ثبت ۰ تلفات',exact:true}).click();
      await page.getByRole('button',{name:/تلفات.*ثبت/}).waitFor({state:'hidden'});
      await page.getByRole('button',{name:'همین درست است، روز را ببند',exact:true}).click();
      await page.getByText(/^ثبت امروز بسته شد/).waitFor();
      await expect.poll(async () => (await withUser(db, owner, tx => tx.select().from(farmDayClosures).where(eq(farmDayClosures.farmId,farm)))).length).toBe(1);
      expect((await withUser(db,owner,tx=>tx.select().from(mortalities).where(eq(mortalities.farmId,farm)))).map(r=>r.count)).toEqual([0]);
      await page.reload();
      await page.getByText(/^ثبت امروز بسته شد/).waitFor();
      expect(await page.getByRole('button',{name:'شروع',exact:true}).count()).toBe(0);
      if (process.env.MORNING_SHOTS)
        await page.screenshot({ path: join(process.env.MORNING_SHOTS, 'real-server-receipt.png') });
      await page.getByRole('tab',{name:'بیشتر',exact:true}).click();
      const records=page.waitForResponse((r:{url:()=>string})=>r.url().endsWith('/records'));
      await page.getByText('ثبت‌های امروز',{exact:true}).click();
      const recordResponse=await records;
      expect(recordResponse.status()).toBe(200);
      const data=await recordResponse.json();
      expect(data.rows).toEqual(expect.arrayContaining([expect.objectContaining({kind:'mortalities',data:{count:0}}),expect.objectContaining({kind:'water_readings',data:expect.objectContaining({oxygenMgL:5.6})})]));
      await page.getByRole('button',{name:/تلفات، استخر/}).click();
      await page.getByText('ثبت قفل است',{exact:true}).waitFor();
    } finally {
      await browser.close();
      await app.close();
      await pool.end();
    }
  },
  60000,
);
