import {
  BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param,
  ParseUUIDPipe, Post, UseGuards,
} from '@nestjs/common';
import { type Db, type Tx, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

/** A whole import can be taken back for this many days (م۱۲-۴ note 4, «پیشنهادی، منتظر تأیید»). */
const UNDO_DAYS = 7;
const MAX_RECORDS = 50_000;

const day = z.iso.date();
const kg = z.number().finite().min(0).max(1_000_000);
const extra = { warning: z.string().trim().max(120).nullable().optional() };
const record = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('cycle'), pondId: z.uuid(), date: day,
    data: z.object({ stockedOn: day, endedOn: day.nullable(), stockedCount: z.int().positive().max(100_000_000).nullable() }).strict(),
    ...extra,
  }).strict(),
  z.object({ kind: z.literal('feeding'), pondId: z.uuid(), date: day, data: z.object({ kg }).strict(), ...extra }).strict(),
  z.object({
    kind: z.literal('water'), pondId: z.uuid(), date: day,
    data: z.object({
      oxygenAm: z.number().min(0).max(30).nullable().optional(),
      oxygenPm: z.number().min(0).max(30).nullable().optional(),
      temp: z.number().min(0).max(50).nullable().optional(),
    }).strict(),
    ...extra,
  }).strict(),
  z.object({ kind: z.literal('biometry'), pondId: z.uuid(), date: day, data: z.object({ avgG: z.number().positive().max(200) }).strict(), ...extra }).strict(),
  z.object({
    kind: z.literal('harvest'), pondId: z.uuid(), date: day,
    data: z.object({ kg: kg.positive(), avgG: z.number().positive().max(200).nullable().optional() }).strict(),
    ...extra,
  }).strict(),
  z.object({
    kind: z.literal('stock'), pondId: z.null(), date: day,
    data: z.object({ item: z.string().trim().min(1).max(80), kg: z.number().finite().min(-1_000_000).max(1_000_000) }).strict(),
    ...extra,
  }).strict(),
]);
type Rec = z.infer<typeof record>;

/** A row left to fix (م۱۲-۳): where in the file, what it holds, what is wrong, Abziyar's suggestion. */
const problem = z.object({
  id: z.string().max(80),
  sheet: z.string().max(80),
  row: z.int().min(0),
  where: z.string().max(160),
  value: z.string().max(160),
  issue: z.string().max(160),
  suggestion: z.string().max(160).nullable(),
  /** What the row becomes once fixed, so a later visit can finish it without the file. */
  draft: z.record(z.string(), z.unknown()).optional(),
}).strict();

const create = z.object({
  fileName: z.string().trim().min(1).max(160),
  fileKind: z.enum(['xlsx', 'csv']),
  sheets: z.int().min(1).max(100),
  sizeBytes: z.int().min(1).max(20 * 1024 * 1024),
  rowsOk: z.int().min(0),
  rowsWarn: z.int().min(0),
  rowsSkipped: z.int().min(0),
  records: z.array(record).min(1).max(MAX_RECORDS),
  problems: z.array(problem).max(5000),
}).strict();
const fix = z.object({
  rowsOk: z.int().min(0),
  records: z.array(record).max(MAX_RECORDS),
  problems: z.array(problem).max(5000),
}).strict();

type Counts = { ponds: number; cycles: number; feeding: number; water: number; biometry: number; harvest: number; stock: number };
type Summary = {
  id: string; fileName: string; fileKind: 'xlsx' | 'csv'; sheets: number; sizeBytes: number; rowsOk: number; rowsWarn: number;
  rowsSkipped: number; problems: z.infer<typeof problem>[]; createdAt: string; revertedAt: string | null; undoUntil: string;
  canUndo: boolean; counts: Counts; years: string[];
};

const summarySql = (farmId: string) => sql`
  select i.id, i.file_name as "fileName", i.file_kind as "fileKind", i.sheets, i.size_bytes as "sizeBytes", i.rows_ok as "rowsOk",
    i.rows_warn as "rowsWarn", i.rows_skipped as "rowsSkipped", i.problems, to_json(i.created_at)#>>'{}' as "createdAt",
    to_json(i.reverted_at)#>>'{}' as "revertedAt", to_json(i.created_at + make_interval(days => ${UNDO_DAYS}))#>>'{}' as "undoUntil",
    (i.reverted_at is null and i.created_at > now() - make_interval(days => ${UNDO_DAYS})) as "canUndo",
    json_build_object(
      'ponds', (select count(distinct r.pond_id)::int from history_records r where r.import_id = i.id),
      'cycles', (select count(*)::int from history_records r where r.import_id = i.id and r.kind = 'cycle'),
      'feeding', (select count(distinct (r.pond_id, r.local_date))::int from history_records r where r.import_id = i.id and r.kind = 'feeding'),
      'water', (select count(*)::int from history_records r where r.import_id = i.id and r.kind = 'water'),
      'biometry', (select count(*)::int from history_records r where r.import_id = i.id and r.kind = 'biometry'),
      'harvest', (select count(*)::int from history_records r where r.import_id = i.id and r.kind = 'harvest'),
      'stock', (select count(*)::int from history_records r where r.import_id = i.id and r.kind = 'stock')
    ) as counts,
    coalesce((select json_agg(distinct r.data->>'stockedOn') from history_records r where r.import_id = i.id and r.kind = 'cycle'), '[]') as years
  from history_imports i where i.farm_id = ${farmId}::uuid`;

/**
 * Boards م۱۲-۱ to م۱۲-۵: the owner's history from before Abziyar. The page reads the file, matches its columns and ponds
 * and finds the problems in the browser; the server keeps what was imported, apart from the daily records, and takes a
 * whole import back within 7 days.
 */
@Controller('me/farms/:farmId/history-imports')
@UseGuards(AuthGuard)
export class HistoryController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const items = (await tx.execute<Summary>(sql`${summarySql(farmId)} order by i.created_at desc`)).rows;
      return { items: items.map(tidy) };
    });
  }

  @Get(':id')
  one(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      return tidy(await this.summary(tx, farmId, id));
    });
  }

  @Post()
  @HttpCode(201)
  add(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const b = parse(create, body);
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await this.ponds(tx, farmId, b.records);
      const [row] = (await tx.execute<{ id: string }>(sql`
        insert into history_imports (farm_id, file_name, file_kind, sheets, size_bytes, rows_ok, rows_warn, rows_skipped, problems)
        values (${farmId}::uuid, ${b.fileName}, ${b.fileKind}, ${b.sheets}, ${b.sizeBytes}, ${b.rowsOk}, ${b.rowsWarn}, ${b.rowsSkipped},
          ${JSON.stringify(b.problems)}::jsonb)
        returning id`)).rows;
      await this.insert(tx, farmId, row!.id, b.records);
      return tidy(await this.summary(tx, farmId, row!.id));
    });
  }

  /** «اصلاح ۶ سطر مانده»: rows fixed later join the same import; the problems left replace the old list. */
  @Post(':id/fix')
  @HttpCode(200)
  fix(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const b = parse(fix, body);
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const s = await this.summary(tx, farmId, id);
      if (s.revertedAt) throw new ConflictException({ error: 'reverted' });
      await this.ponds(tx, farmId, b.records);
      await tx.execute(sql`
        update history_imports set problems = ${JSON.stringify(b.problems)}::jsonb, rows_ok = rows_ok + ${b.rowsOk}
        where id = ${id}::uuid`);
      if (b.records.length) await this.insert(tx, farmId, id, b.records);
      return tidy(await this.summary(tx, farmId, id));
    });
  }

  /** «برگرداندن این ورود»: everything this import brought in goes, in one step, within 7 days. */
  @Post(':id/revert')
  @HttpCode(200)
  revert(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const s = await this.summary(tx, farmId, id);
      if (s.revertedAt) throw new ConflictException({ error: 'reverted' });
      if (!s.canUndo) throw new ConflictException({ error: 'too_late' });
      await tx.execute(sql`delete from history_records where import_id = ${id}::uuid`);
      await tx.execute(sql`update history_imports set reverted_at = now() where id = ${id}::uuid`);
      return tidy(await this.summary(tx, farmId, id));
    });
  }

  /** «دیدن دوره‌ها»: each imported cycle with its feed, last weight and harvest. */
  @Get(':id/cycles')
  cycles(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await this.summary(tx, farmId, id);
      const items = (await tx.execute(sql`
        select c.pond_id as "pondId", p.label as pond, c.data->>'stockedOn' as "stockedOn", c.data->>'endedOn' as "endedOn",
          (c.data->>'stockedCount')::int as "stockedCount",
          (select coalesce(sum((r.data->>'kg')::numeric), 0)::float8 from history_records r where r.import_id = c.import_id
            and r.pond_id = c.pond_id and r.kind = 'feeding' and r.local_date between (c.data->>'stockedOn')::date
            and coalesce((c.data->>'endedOn')::date, 'infinity'::date)) as "feedKg",
          (select (r.data->>'avgG')::float8 from history_records r where r.import_id = c.import_id and r.pond_id = c.pond_id
            and r.kind = 'biometry' and r.local_date between (c.data->>'stockedOn')::date
            and coalesce((c.data->>'endedOn')::date, 'infinity'::date) order by r.local_date desc limit 1) as "lastG",
          (select coalesce(sum((r.data->>'kg')::numeric), 0)::float8 from history_records r where r.import_id = c.import_id
            and r.pond_id = c.pond_id and r.kind = 'harvest' and r.local_date between (c.data->>'stockedOn')::date
            and coalesce((c.data->>'endedOn')::date, 'infinity'::date)) as "harvestKg"
        from history_records c join ponds p on p.farm_id = c.farm_id and p.id = c.pond_id
        where c.import_id = ${id}::uuid and c.kind = 'cycle'
        order by p.sort_order nulls last, p.label, c.data->>'stockedOn'`)).rows;
      return { items };
    });
  }

  /** م۱۲-۵: the page link sent to the owner's own phone, to open on a computer. Sending the SMS is not built yet. */
  @Post('link')
  @HttpCode(204)
  async link(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    await withUser(this.db, auth.userId, (tx) => this.owner(tx, farmId));
  }

  private async summary(tx: Tx, farmId: string, id: string) {
    const s = (await tx.execute<Summary>(sql`${summarySql(farmId)} and i.id = ${id}::uuid`)).rows[0];
    if (!s) throw new NotFoundException();
    return s;
  }

  private async ponds(tx: Tx, farmId: string, records: Rec[]) {
    const ids = [...new Set(records.map((r) => r.pondId).filter((v): v is string => !!v))];
    if (!ids.length) return;
    const [row] = (await tx.execute<{ n: number }>(sql`
      select count(*)::int as n from ponds where farm_id = ${farmId}::uuid and id in (select jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb)::uuid)`)).rows;
    if (row!.n !== ids.length) throw new BadRequestException({ error: 'unknown_pond' });
  }

  private async insert(tx: Tx, farmId: string, importId: string, records: Rec[]) {
    for (let i = 0; i < records.length; i += 2000) {
      const part = records.slice(i, i + 2000);
      await tx.execute(sql`
        insert into history_records (import_id, farm_id, pond_id, kind, local_date, data, warning)
        select ${importId}::uuid, ${farmId}::uuid, (x->>'pondId')::uuid, x->>'kind', (x->>'date')::date, x->'data', x->>'warning'
        from jsonb_array_elements(${JSON.stringify(part)}::jsonb) x`);
    }
  }

  private async owner(tx: Tx, farmId: string) {
    const [row] = (await tx.execute<{ ok: boolean }>(sql`select ${farmId}::uuid in (select app.user_owner_farm_ids()) as ok`)).rows;
    if (!row?.ok) throw new ForbiddenException();
  }
}

function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const r = schema.safeParse(body);
  if (!r.success) throw new BadRequestException({ error: 'invalid', issues: r.error.issues.slice(0, 5) });
  return r.data;
}

/** Years the imported cycles started in, for «سابقه ۱۴۰۴ وارد شد». */
function tidy(s: Summary) {
  const years = [...new Set((s.years ?? []).filter(Boolean).map((d) => persianYear(d)))].sort();
  return { ...s, years };
}
function persianYear(iso: string) {
  return new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', timeZone: 'UTC' }).format(new Date(iso)).replace(/\D/g, '');
}
