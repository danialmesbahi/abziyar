import { AzText, BackButton, Banner, Button, Card, ListGroup, ListRow, Screen, Sheet, TopBar, NumberField, TextField, faDigits, formatNumber, parseNumber } from '@abziyar/ui';
import { taskLabel, type DayPond, type DayReport, type DayTask, type SyncOp } from '@abziyar/sync';
import { QueryClient, useQuery } from '@tanstack/react-query';
import { useSession } from '@/auth/session';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { farmClock, measuredAt } from './model';
import { newId } from './use-round';

export function DayCloseScreen({ report, error, busy, wide, back, close, refresh, open }: {
  report:DayReport|null; error:string; busy:boolean; wide:boolean; back:()=>void; close:()=>void; refresh:()=>void; open:(task:DayTask,pond:string)=>void
}) {
  const rows=report?.rows.filter(r=>r.missing.length)??[];
  return <Screen top={!wide && <TopBar title="پایان ثبت امروز" start={<BackButton label="امروز" onPress={back}/>} />}
    footer={!wide && report && !report.closure && <Button size="lg" loading={busy} label={rows.length?'همین درست است، روز را ببند':'روز را ببند'} onPress={close}/>}
    maxWidth={wide?960:560} contentStyle={{paddingHorizontal:wide?32:16,paddingTop:wide?24:12,gap:16}}>
    {wide && <View style={{flexDirection:'row',justifyContent:'space-between'}}><AzText variant="dTitle1">پایان ثبت امروز</AzText><Button kind="plain" label="امروز" onPress={back}/></View>}
    {!!error&&<Banner kind="warn" title={error} actions={<Button kind="plain" label="دوباره" onPress={refresh}/>}/>}
    {!report ? !error && <AzText color="text2">در حال دریافت ثبت‌های امروز…</AzText> : report.closure ?
      <ClosedDay report={report}/> : <>
      <AzText variant="subhead">{rows.length?'این‌ها امروز ثبت نشده‌اند. اگر درست است، روز را ببندید.':'همه کارهای امروز ثبت شده‌اند.'}</AzText>
      {!!rows.length && <ListGroup>{rows.map(r=>{
        const names=r.missing.map(id=>faDigits(report.ponds.find(p=>p.id===id)?.label??'')).join('، ');
        return <ListRow key={r.task} title={taskLabel(r.task)} subtitle={'استخر '+names+' ثبت نشده'} value="ثبت" onPress={()=>open(r.task,r.missing[0]!)} />;
      })}</ListGroup>}
      {!!report.inactive.length && <AzText variant="footnote" color="text2">{'استخر '+report.inactive.map(faDigits).join('، ')+(report.inactive.length===1?' دوره باز ندارد و شمرده نمی‌شود.':' دوره باز ندارند و شمرده نمی‌شوند.')}</AzText>}
      <AzText variant="footnote" color="text2">روز بسته‌شده دوباره باز نمی‌شود.</AzText>
      {wide&&<Button size="desk" loading={busy} label={rows.length?'همین درست است، روز را ببند':'روز را ببند'} onPress={close}/>}
    </>}
  </Screen>;
}
export function ClosedDay({report,owner=false}:{report:DayReport;owner?:boolean}) {
  const c=report.closure;if(!c)return null;
  const time=new Intl.DateTimeFormat('fa-IR',{timeZone:report.timeZone,hour:'2-digit',minute:'2-digit'}).format(new Date(c.closedAt));
  const missing=report.rows.filter(r=>r.missing.length);
  return <View style={{gap:12}}>
    <Banner kind={c.rejected?'warn':'ok'} title={'ثبت امروز بسته شد، '+time}>
      {c.rejected ? faDigits(c.rejected)+' ثبت پذیرفته نشده است.' : !c.receivedAt || c.waiting
        ? 'وقتی همه ثبت‌ها برسند، صاحب مزرعه وضعیت نهایی را می‌بیند.'
        : missing.length?'روز با ثبت‌های مانده بسته شد.':'ثبت امروز کامل است.'}
    </Banner>
    {owner && !!missing.length && <ListGroup>{missing.map(r=><ListRow key={r.task} title={taskLabel(r.task)} subtitle={r.missing.map(id=>'استخر '+faDigits(report.ponds.find(p=>p.id===id)?.label??'')).join('، ')} value="ثبت نشد"/>)}</ListGroup>}
  </View>;
}
export type ObservationKind='mortality'|'exchange';
export function PondObservation({kind,pond,report,onSave,onClose}:{kind:ObservationKind;pond:DayPond;report:DayReport;onSave:(op:SyncOp)=>Promise<void>;onClose:()=>void}) {
  const loss=kind==='mortality';
  const [value,setValue]=useState(''),[time,setTime]=useState(()=>farmClock(report.timeZone).time);
  const [timeEdit,setTimeEdit]=useState(false), [confirmed,setConfirmed]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const lock=useRef(false);
  const number=parseNumber(value), max=loss?Math.min(pond.liveCount??1_000_000,1_000_000):100;
  const valid=!!value&&Number.isFinite(number)&&number>=0&&number<=max&&(!loss||Number.isInteger(number));
  const unusual=loss && report.mortalityThreshold!=null && number+(pond.mortality??0)>report.mortalityThreshold;
  const [asking,setAsking]=useState(false);
  const at=measuredAt(report.day,time,report.timeZone);
  const name=loss?'تلفات':'تعویض آب';
  async function save(consent=confirmed){
    if(!valid||!at||lock.current)return;
    if(unusual&&!consent){setAsking(true);return;}
    lock.current=true; setBusy(true);
    try {
      await onSave({kind:'create',entity:loss?'mortalities':'water_exchanges',opId:newId(),recordId:newId(),occurredAt:at,
        data:{pondId:pond.id,cycleId:pond.cycleId,localDate:report.day,...(loss?{count:number}:{percent:number})}});
      onClose();
    } catch {setError('ثبت روی دستگاه انجام نشد. وضعیت روز و فضای ذخیره‌سازی را بررسی کنید.');}
    finally{setBusy(false);lock.current=false;}
  }
  return <Sheet visible title={name+' استخر '+faDigits(pond.label)} cancelLabel="انصراف" height={loss?400:380} onClose={onClose}>
    <NumberField autoFocus label={loss?'تعداد میگوی مرده':'مقدار تعویض'} unit={loss?'عدد':'درصد حجم استخر'} unitInLabel
      value={value} decimals={loss?0:1} onChangeValue={v=>{setValue(v);setConfirmed(false);setAsking(false);}}
      helper={loss?[pond.previousLoss!=null?'دیروز: '+faDigits(pond.previousLoss):'قبلی ندارد',report.mortalityThreshold!=null?'آستانه روزانه '+faDigits(report.mortalityThreshold):null].filter(Boolean).join(' | ')
        :(pond.previousExchange!=null?'آخرین بار: '+formatNumber(pond.previousExchange)+' | ':'')+'ناممکن بالای ۱۰۰'}
      error={value&&!valid?'عدد باید بین ۰ و '+faDigits(max)+' باشد.':undefined}
      ask={asking ?{question:'جمع تلفات امروز بالاتر از آستانه مزرعه است. درست است؟',confirmLabel:'درست است، ثبت',onConfirm:()=>{setConfirmed(true);void save(true);},onFix:()=>setAsking(false)}:undefined}/>
    {timeEdit?<TextField label="ساعت ثبت" value={faDigits(time)} onChangeText={s=>setTime(s.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))))} error={!at?'ساعت معتبر وارد کنید.':undefined}/>
      :<Button kind="secondary" size="sm" label={faDigits(time)} onPress={()=>setTimeEdit(true)}/>}
    {loss && <AzText variant="footnote" color="text2">{'امروز تا الان: '+(pond.mortality==null?'ثبت نشده':faDigits(pond.mortality))}</AzText>}
    {!!error&&<AzText color="crit">{error}</AzText>}
    <Button label={valid?'ثبت '+formatNumber(number)+(loss?' تلفات':'٪ تعویض آب'):'ثبت '+name} size="lg" disabled={!valid||!at||asking} loading={busy} onPress={()=>void save()}/>
    <AzText variant="footnote" color="text2" align="center">بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.</AzText>
  </Sheet>;
}


export function OwnerClosedDay({farmId, day}:{farmId:string;day:string}) {
  const {authed}=useSession();
  const [client]=useState(()=>new QueryClient());
  const state=useQuery({queryKey:['owner-day',farmId,day],queryFn:()=>authed<DayReport>('/me/farms/'+farmId+'/days/'+day),
    refetchInterval:30000, staleTime:5000},client);
  return state.data?.closure ? <ClosedDay report={state.data} owner/> : null;
}
