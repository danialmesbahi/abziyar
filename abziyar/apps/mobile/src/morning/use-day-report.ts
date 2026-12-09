import type { DayReport, DayTask, OpResult, PushResponse, SyncOp } from '@abziyar/sync';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { keys, read, write } from './storage';
import { queuedAfter } from './account';
import { sendNotePhotos } from './notes';
import type { Round } from './model';

type LocalOp={op:SyncOp; result?:OpResult};
type PendingClose={day:string; closedAt:string; pendingIds:string[]; missingAtClose?:DayReport['rows']};
type Capture={id:string; task:DayTask|null; pond:string; accepted:boolean};
function capture(op:SyncOp, receipt?:OpResult):Capture|undefined {
  if(op.kind!=='create' || receipt && receipt.status!=='applied')return;
  const task:DayTask|null=op.entity==='water_readings'?op.data.slot as DayTask:op.entity==='feedings'?`meal-${Number(op.data.meal)}`:op.entity==='mortalities'?'mortality':null;
  return {id:op.opId,task,pond:String(op.data.pondId),accepted:receipt?.status==='applied'};
}
async function recorded(user:string,farm:string,day:string) {
  const captured:Capture[]=[];
  for(const suffix of ['',':evening']) {
    const round=await read<Round>('round:'+user+':'+farm+suffix+':'+day);
    for(const row of Object.values(round?.rows??{})) if(row.op){const c=capture(row.op,row.receipt);if(c)captured.push(c);}
  }
  for(const key of await keys('feeding:'+user+':'+farm+':'+day+':')) {
    const meal=await read<{rows:Record<string,{op?:SyncOp;result?:OpResult}>}>(key);
    for(const r of Object.values(meal?.rows??{}))if(r.op){const c=capture(r.op,r.result);if(c)captured.push(c);}
  }
  for(const key of await keys('pond-op:'+user+':'+farm+':'+day+':')) {
    const r=await read<LocalOp>(key);
    if(r){const c=capture(r.op,r.result);if(c)captured.push(c);}
  }
  return captured;
}
export function useDayReport(user:string,farm:string,day?:string) {
  const {authed}=useSession();
  const scope='day-report:'+user+':'+farm+':', dayKey=scope+day;
  const [state,setState]=useState<{ key:string;report:DayReport }|null>(null);
  const [failure,setFailure]=useState('');
  const [reloading,reload]=useState(0);
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  const refresh=useCallback(()=>reload(n=>n+1),[]);
  const report=state?.key===dayKey?state.report:null;
  useEffect(()=>{
    if(!day)return;
    const currentDay=day;
    const api=(date:string)=>'/me/farms/'+farm+'/days/'+date;
    let alive=true,loading=false;
    // The report this phone kept for the day shows at once; the load below refreshes it.
    void read<DayReport>(dayKey).then(kept=>{if(alive&&kept)setState(s=>s?.key===dayKey?s:{key:dayKey,report:kept});}).catch(()=>{});
    async function load() {
      if(loading)return;loading=true;
      try {
        const opPrefix='pond-op:'+user+':'+farm+':';
        // Oldest first: a transfer's cycles reach the server before the moves that need them.
        for(const key of (await keys(opPrefix)).sort()){
          const r=await read<LocalOp>(key);if(!alive)return;if(!r||r.result)continue;
          try {
            const res=await authed<PushResponse>('/sync/push',{body:{protocol:1,farmId:farm,ops:[r.op],queued:await queuedAfter(user,farm,1)}});
            const result=res.results.find(x=>x.opId===r.op.opId);
            if(result)await write(key,{...r,result});
          } catch { break; }
        }
        // ک۴-۳: photos follow their notes once the server has them.
        await sendNotePhotos(user,farm,authed).catch(()=>{});
        if(!alive)return;
        // A closure is durable before transmission and can be delivered after midnight.
        for(const key of await keys(scope+'close:')) {
          const close=await read<PendingClose&{received?:boolean}>(key);if(!alive)return;if(!close||close.received)continue;
          try {
            const response=await authed<DayReport>(api(close.day)+'/closure',{method:'PUT',body:{closedAt:close.closedAt,pendingIds:close.pendingIds,missingAtClose:close.missingAtClose}});
            if(response.closure){
              await write(scope+close.day,response);
              await write(key,{...close,received:true});
            }
          } catch { break; }
        }
        let data:DayReport|null;
        try {
          data=await authed<DayReport>(api(currentDay));
          if(!alive)return;
          await write(dayKey,data);
        } catch(error) {
          if(!alive)return;
          if(!(error instanceof ApiError) || error.status!==0) {
            setState(null);
            if(error instanceof ApiError && (error.status===401 || error.status===403))await write(dayKey,null);
            throw error;
          }
          data=await read<DayReport>(dayKey);
        }
        if(!alive)return;
        if(!data){setFailure('وضعیت ثبت‌های روز دریافت نشد. دوباره تلاش کنید.');return;}
        const saved=await recorded(user,farm,currentDay);
        const done=new Set(saved.map(c=>c.task+':'+c.pond));
        const local=await read<PendingClose&{received?:boolean}>(scope+'close:'+currentDay);
        if(!alive)return;
        const rejected=[];
        for(const key of await keys(opPrefix+currentDay+':')) {
          const row=await read<LocalOp>(key);
          if(row?.result?.status==='rejected')rejected.push(row);
        }
        if(!alive)return;
        setFailure(rejected.length ? 'یک ثبت تلفات یا تعویض آب پذیرفته نشد. وضعیت ثبت‌ها را بررسی کنید.' : '');
        const recordedMissing = data.closure?.missingAtClose ?? local?.missingAtClose ?? [];
        const rows = data.rows.map(row => {
          const ids = new Set(recordedMissing.find(r=>r.task===row.task)?.missing ?? []);
          for (const id of row.missing) if (!done.has(row.task+':'+id)) ids.add(id);
          return { ...row, missing: [...ids] };
        });
        setState({key:dayKey, report:{...data, rows,
          closure:data.closure??(local?{closedAt:local.closedAt,receivedAt:null,waiting:local.pendingIds.length,rejected:0}:null)}});
      } catch {if(alive)setFailure('خواندن وضعیت ثبت روز ممکن نشد. دوباره تلاش کنید.');}
      finally{loading=false;}
    }
    void load(); const timer=setInterval(()=>void load(),30000);
    const awake=AppState.addEventListener('change',s=>{if(s==='active')void load();});
    const online=()=>void load(); if(Platform.OS==='web')window.addEventListener('online',online);
    return ()=>{alive=false;clearInterval(timer);awake.remove();if(Platform.OS==='web')window.removeEventListener('online',online);};
  },[day,dayKey,scope,farm,user,authed,reloading]);
  async function close(){
    if(!day||!report||report.closure||lock.current)return;
    lock.current=true;setBusy(true);
    try{
      const pendingIds=(await recorded(user,farm,day)).filter(x=>!x.accepted).map(x=>x.id);
      const closedAt=new Date().toISOString();
      const key=scope+'close:'+day;
      await write(key,{day,closedAt,pendingIds,missingAtClose:report.rows.filter(r=>r.missing.length)},0);
      setState({key:dayKey, report:{...report,closure:{closedAt,receivedAt:null,waiting:pendingIds.length,rejected:0}}});
      refresh();
      return true;
    }catch{setFailure('بستن روز روی دستگاه ذخیره نشد. دوباره تلاش کنید.');refresh();return false;}
    finally{lock.current=false;setBusy(false);}
  }
  /** `onDay` files an op without a date (a cycle that a transfer starts) under the day of the records that need it, so it is sent first. */
  async function enqueue(op:SyncOp, onDay?:string) {
    if(!day || report?.closure || await read(scope+'close:'+day))throw new Error('day_closed');
    const recordDay = onDay ?? (op.kind === 'create' && typeof op.data.localDate === 'string' ? op.data.localDate : day);
    if(recordDay > day || (recordDay !== day && await read(scope+'close:'+recordDay))) throw new Error('day_closed');
    await write('pond-op:'+user+':'+farm+':'+recordDay+':'+op.opId,{op},0);
    refresh();
  }
  return {report,failure,busy,refresh,close,enqueue};
}
