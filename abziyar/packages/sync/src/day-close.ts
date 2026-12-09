export type DayTask = 'morning' | 'evening' | 'mortality' | `meal-${number}`;
export type DayPond = { id:string; label:string; cycleId:string; liveCount:number|null; mortality:number|null; previousLoss:number|null; previousExchange:number|null };
export type DayRow = { task:DayTask; missing:string[] };
export type DayReport = { day:string; timeZone:string; ponds:DayPond[]; inactive:string[]; rows:DayRow[]; mortalityThreshold:number|null;
  closure:{ closedAt:string; /** Who closed the day (م۲-۳ «علی رضایی روز را ۲۱:۳۱ بست»). */ closedBy?:string|null; receivedAt:string|null; waiting:number; rejected:number; missingAtClose?:DayRow[] }|null };
export function taskLabel(task:DayTask) {
  if (task === 'morning') return 'اکسیژن و دمای صبح';
  if (task === 'evening') return 'اکسیژن و دمای عصر';
  if (task === 'mortality') return 'تلفات';
  return 'وعده ' + Number(task.slice(5)).toLocaleString('fa-IR');
}
