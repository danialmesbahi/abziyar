import { BadRequestException, Body, Controller, ForbiddenException, Get, Inject, Param, ParseUUIDPipe, Put, UseGuards } from '@nestjs/common';
import { type Db, type Tx, farmDayClosures, farms, memberships, syncOps, users, withUser } from '@abziyar/db';
import type { DayReport, DayPond, DayTask } from '@abziyar/sync';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const closure = z.object({closedAt: z.iso.datetime(), pendingIds: z.array(z.uuid()).max(4096), missingAtClose: z.array(z.object({task:z.string(),missing:z.array(z.uuid()).max(4096)})).max(16).optional()});
async function scope(tx:Tx,user:string,farm:string) {
  const [row] = await tx.select({role:memberships.role,timeZone:farms.timeZone,schedule:farms.dailySchedule,mortalityThreshold:farms.mortalityThreshold,
    today:sql<string>`(now() at time zone ${farms.timeZone})::date::text`}).from(farms)
    .innerJoin(memberships,and(eq(memberships.farmId,farms.id),eq(memberships.userId,user),isNull(memberships.revokedAt))).where(eq(farms.id,farm));
  if (!row || row.role === 'storekeeper') throw new ForbiddenException();
  return row;
}
async function report(tx:Tx,farm:string,day:string,base:Awaited<ReturnType<typeof scope>>):Promise<DayReport> {
  const selected = await tx.execute<DayPond>(sql`
    select p.id,p.label,c.id as "cycleId",
      case when c.id is not null then greatest(0, coalesce((select round(c.stocked_count*s.survival_pct/100)::int from survival_estimates s
        where s.cycle_id=c.id and s.deleted_at is null and s.local_date<=${day} order by s.local_date desc,s.seq desc limit 1),c.stocked_count)) end as "liveCount",
      (select sum(m.weight_kg)::float8 from mortalities m where m.cycle_id=c.id and m.local_date=${day} and m.deleted_at is null) as mortality,
      (select sum(m.weight_kg)::float8 from mortalities m where m.cycle_id=c.id and m.local_date=(${day}::date-1) and m.deleted_at is null) as "previousLoss",
      (select w.percent::float8 from water_exchanges w where w.cycle_id=c.id and w.local_date<=${day} and w.deleted_at is null order by w.occurred_at desc,w.seq desc limit 1) as "previousExchange"
    from ponds p left join pond_cycles c on c.pond_id=p.id and c.deleted_at is null and c.stocked_on<=${day} and (c.closed_on is null or c.closed_on>=${day})
    where p.farm_id=${farm} order by p.sort_order,p.label,p.id`);
  const ponds=selected.rows.filter(p=>p.cycleId), inactive=selected.rows.filter(p=>!p.cycleId).map(p=>p.label);
  const found=await tx.execute<{ pond:string;task:DayTask }>(sql`
    select pond_id as pond,slot::text as task from water_readings where farm_id=${farm} and local_date=${day} and deleted_at is null
      and (skip_reason is not null or (oxygen_mg_l is not null and temp_c is not null))
    union select pond_id,'meal-'||meal from feedings where farm_id=${farm} and local_date=${day} and deleted_at is null
    union select pond_id,'mortality' from mortalities where farm_id=${farm} and local_date=${day} and deleted_at is null`);
  const tasks = new Set<DayTask>(['morning']);
  for(const item of base.schedule?.day===day ? base.schedule.items:[]) {
    const title=item.title?.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).trim();
    const match=/^وعده\s+(\d+)$/.exec(title);
    if(match && Number(match[1])>=1 && Number(match[1])<=12) tasks.add(`meal-${Number(match[1])}`);
    if(title==='اکسیژن و دمای عصر') tasks.add('evening');
  }
  tasks.add('evening'); tasks.add('mortality');
  const completed=new Set(found.rows.map(r=>r.task+':'+r.pond));
  const [closed]=await tx.select().from(farmDayClosures).where(and(eq(farmDayClosures.farmId,farm),eq(farmDayClosures.day,day)));
  const receipts=closed?.pendingIds.length ? await tx.select({id:syncOps.opId,status:syncOps.status}).from(syncOps)
    .where(and(eq(syncOps.farmId,farm),eq(syncOps.userId,closed.closedBy),inArray(syncOps.opId,closed.pendingIds))) : [];
  return {day,timeZone:base.timeZone,ponds,inactive,mortalityThreshold:base.mortalityThreshold,rows:((closed?.expectedTasks ?? [...tasks]) as DayTask[]).map(task=>({task,missing:ponds.filter(p=>closed?.missingAtClose?.some(row=>row.task===task && row.missing.includes(p.id)) || !completed.has(task+':'+p.id)).map(p=>p.id)})),
    closure:closed?{closedAt:closed.closedAt.toISOString(),closedBy:(await tx.select({name:users.fullName}).from(users).where(eq(users.id,closed.closedBy)))[0]?.name ?? null,receivedAt:closed.receivedAt.toISOString(),waiting:closed.pendingIds.length-receipts.length,rejected:receipts.filter(r=>r.status!=='applied').length,missingAtClose:(closed.missingAtClose??[]) as DayReport['rows']}:null};
}
@Controller('me/farms/:farmId/days/:day')
@UseGuards(AuthGuard)
export class DayCloseController {
  constructor(@Inject(DB) private readonly db:Db){}
  @Get()
  get(@Auth() auth:AccessClaims,@Param('farmId',ParseUUIDPipe) farm:string,@Param('day') day:string) {
    if (!z.iso.date().safeParse(day).success) throw new BadRequestException();
    return withUser(this.db,auth.userId,async tx=>{const base=await scope(tx,auth.userId,farm); if(day>base.today)throw new BadRequestException(); return report(tx,farm,day,base);});
  }
  @Put('closure')
  close(@Auth() auth:AccessClaims,@Param('farmId',ParseUUIDPipe) farm:string,@Param('day') day:string,@Body() body:unknown) {
    const parsed=closure.safeParse(body);
    if(!parsed.success || !z.iso.date().safeParse(day).success)throw new BadRequestException();
    return withUser(this.db,auth.userId,async tx=>{
      const base=await scope(tx,auth.userId,farm);
      const at=new Date(parsed.data.closedAt);
      if(base.role!=='farm_expert')throw new ForbiddenException();
      if(day>base.today || at.getTime()>Date.now()+60000 || new Intl.DateTimeFormat('sv-SE',{timeZone:base.timeZone}).format(at)!==day)throw new BadRequestException();
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${farm},0))`);
      const current = await report(tx,farm,day,base);
      if(current.closure) return current;
      const expectedTasks=current.rows.map(r=>r.task);
      const missingAtClose=parsed.data.missingAtClose;
      if(missingAtClose){
        const tasks=new Set<string>(expectedTasks);
        const active=new Set(current.ponds.map(p=>p.id));
        for(const row of missingAtClose){
          if(!tasks.delete(row.task) || row.missing.some(id=>!active.has(id)))throw new BadRequestException();
        }
      }
      await tx.insert(farmDayClosures).values({expectedTasks,missingAtClose,farmId:farm,day,closedBy:auth.userId,closedAt:at,pendingIds:[...new Set(parsed.data.pendingIds)]}).onConflictDoNothing();
      return report(tx,farm,day,base);
    });
  }
}
