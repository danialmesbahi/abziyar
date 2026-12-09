import { InlineWarning, AzText, BackButton, Button, Card, Chip, faDigits, formatNumber, ListGroup, ListRow, Sheet, StatTile, StatusPill, TextField, TopBar, useAz, LargeTitle } from '@abziyar/ui';
import { EyeIcon, LightbulbIcon, NotePencilIcon, WarningCircleIcon } from '@abziyar/ui';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/auth/session';
import { Advisor } from '@/advisor/owner';
import { pct, type Overview } from '@/advisor/data';
import { DeskTable } from '@/components/desk-table';
import { Window } from '@/inventory/feed-loans';
import { newId } from '@/morning/use-round';
import { clock, dm, errorText, list, pondRange, SECTION_SHORT, useRead, when, type Note, type Request, type Today } from './data';
import { DeskHead, InfoLine, Page, useFrame } from './ui';

type Pond = Today['ponds'][number];
const num = (n: number) => faDigits(formatNumber(n));
const critical = (p: Pond) => {
  const last = p.recheck?.oxygen ?? p.oxygen?.value;
  return last != null && last < p.threshold;
};
const scope = (r: Request) => list(r.sections.map((s) => SECTION_SHORT[s] ?? s));

/** ش۱-۴ note 2: the owner's card, for the allowed ponds only, with «ممکن است کامل نباشد» until the day closes. */
function PondCard({ p, today, water, onNote, onPress }: { p: Pond; today: Today; water: boolean; onNote?: () => void; onPress?: () => void }) {
  const crit = critical(p);
  const o = p.oxygen;
  const oxygen = p.recheck
    ? { label: 'اکسیژن ' + clock(p.recheck.at), value: num(p.recheck.oxygen), sub: o ? 'صبح ' + num(o.value) : undefined }
    : o
      ? { label: 'اکسیژن صبح', value: num(o.value), sub: p.yesterday != null ? 'دیروز ' + num(p.yesterday) : undefined }
      : { label: 'اکسیژن صبح', value: '—', sub: 'ثبت نشده' };
  return (
    <Card gap={12}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <AzText variant="title3" weight={700} style={{ flex: 1 }} onPress={onPress}>{'استخر ' + faDigits(p.label)}</AzText>
        {crit && <StatusPill tone="crit" label="بحرانی" />}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {water && (
          <StatTile label={oxygen.label} value={oxygen.value} sub={oxygen.sub} tone={crit ? 'crit' : 'default'} />
        )}
        {p.feed && (
          <StatTile label="غذای امروز" value={num(p.feed.kg)} unit="کیلو"
            sub={p.feed.held ? 'وعده ' + faDigits(p.feed.held) + ' نگه داشته شد' : faDigits(p.feed.meals) + ' وعده'} />
        )}
      </View>
      {p.mortality === null && !today.closed && <AzText variant="subhead" color="text2">تلفات امروز هنوز ثبت نشده است.</AzText>}
      {p.mortality != null && <AzText variant="subhead" color="text2">{'تلفات امروز ' + num(p.mortality) + ' کیلو'}</AzText>}
      {onNote && <Button size="sm" kind="secondary" icon={NotePencilIcon} label="یادداشت توصیه" onPress={onNote} />}
    </Card>
  );
}

/** ش۱-۴: a farm's day, read only, always under its scope: until when, which ponds and which sections. */
export function FarmToday({ r, back, pondsOnly, openPond }: { r: Request; back?: () => void; pondsOnly?: boolean; openPond?: (id: string) => void }) {
  const { wide } = useFrame();
  const { c } = useAz();
  const today = useRead<Today>('/me/consultant/requests/' + r.id + '/today');
  const [note, setNote] = useState<string | null | 'pick'>(null);
  // ش۱-۴ note 3: the advisor's forecast for the allowed ponds, when the owner shared oxygen and losses it is made from.
  const advises = !pondsOnly && !wide && r.sections.includes('water') && r.sections.includes('mortality');
  const [advisor, setAdvisor] = useState(false);
  const outlook = useRead<Overview>(advises ? '/me/consultant/requests/' + r.id + '/advisor/overview?h=10' : null).data;
  const lowest = outlook?.rows.reduce<Overview['rows'][number] | null>((a, x) => (!a || x.survivalAt < a.survivalAt ? x : a), null);
  const t = today.data;
  const scopeCard = (
    <Card gap={12}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <EyeIcon size={22} color={c.accentText} weight="fill" />
        <AzText variant="headline" weight={700}>فقط دیدن، بی ویرایش</AzText>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile label="استخرها" value={pondRange(r.ponds)} />
        <StatTile label="دسترسی تا" value={r.endsAt ? dm(r.endsAt) : 'پایان دوره'} />
      </View>
      <AzText variant="subhead" color="text2">{scope(r)}</AzText>
    </Card>
  );
  const last = t && !t.closed && (
    <InfoLine desk={wide}>{t.lastAt ? 'آخرین داده ساعت ' + clock(t.lastAt) + ' رسیده است. ثبت‌های بعد از آن هنوز نیامده‌اند.' : 'امروز هنوز داده‌ای نرسیده است.'}</InfoLine>
  );
  const cards = t?.ponds.map((p) => (
    <View key={p.id} style={wide ? { flexBasis: '48%', flexGrow: 1 } : undefined}>
      <PondCard p={p} today={t} water={r.sections.includes('water')} onNote={pondsOnly ? () => setNote(p.id) : undefined} onPress={openPond && (() => openPond(p.id))} />
    </View>
  ));
  const body = (
    <>
      {!pondsOnly && scopeCard}
      {last}
      {today.error ? <InlineWarning retry={today.load}>{today.error}</InlineWarning> : null}
      <View style={wide ? { gap: 16, flexDirection: 'row', flexWrap: 'wrap' } : { gap: 16 }}>{cards}</View>
      {advises && outlook && (
        <ListGroup>
          <ListRow title="مشاور هوشمند" lead={<LightbulbIcon size={22} color={c.accentText} weight="fill" />} onPress={() => setAdvisor(true)}
            subtitle={lowest ? 'استخر ' + faDigits(lowest.label) + ': بازماندگی تا ۱۰ روز دیگر ' + pct(lowest.survivalAt) + ' می‌شود' : 'پیش‌بینی غذای فردا'} />
        </ListGroup>
      )}
      {!pondsOnly && !wide && <Button full size="lg" kind="secondary" icon={NotePencilIcon} label="یادداشت توصیه" onPress={() => setNote(r.ponds.length > 1 ? 'pick' : r.pondIds[0]!)} />}
      {note && t && <NoteForm r={r} today={t} pond={note === 'pick' ? null : note} close={() => setNote(null)} />}
    </>
  );
  if (wide)
    return (
      <Page>
        <DeskHead title={pondsOnly ? 'استخرها' : r.farm} sub={r.farm + ' | فقط خواندنی | دسترسی تا ' + (r.endsAt ? dm(r.endsAt) : 'پایان دوره')}
          end={!pondsOnly && <Button size="desk" kind="secondary" icon={NotePencilIcon} label="یادداشت توصیه" onPress={() => setNote(r.ponds.length > 1 ? 'pick' : r.pondIds[0]!)} />} />
        {body}
      </Page>
    );
  if (advisor)
    return (
      <Page>
        <Advisor consult={r.id} farmId={r.farmId} farmName={r.farm} wide={false} home={() => setAdvisor(false)} />
      </Page>
    );
  return (
    <Page>
      <TopBar title={r.farm} start={back && <BackButton label="مزرعه‌ها" onPress={back} />} />
      {body}
    </Page>
  );
}

const VALID = [3, 7, 14];
const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);

/** ش۲-۱: a short free text for one pond. A message only: it changes no record, nor takes the oxygen alert's place. */
export function NoteForm({ r, today, pond, close }: { r: Request; today: Today; pond: string | null; close: () => void }) {
  const { wide } = useFrame();
  const { c } = useAz();
  const { authed } = useSession();
  const [pondId, setPondId] = useState(pond ?? r.pondIds[0]!);
  const [body, setBody] = useState('');
  const [valid, setValid] = useState<number | null>(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useRef(newId());
  const p = today.ponds.find((x) => x.id === pondId);
  const label = p ? faDigits(p.label) : '';
  async function save() {
    setBusy(true);
    try {
      await authed('/me/consultant/notes', {
        method: 'POST',
        body: { id: id.current, requestId: r.id, pondId, body: body.trim(), ...(valid && { validUntil: addDays(today.day, valid) }) },
      });
      close();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }
  const alert = p && critical(p) && (
    <View style={{ borderRadius: 16, padding: 12, gap: 4, boxShadow: `inset 0 0 0 1.5px ${c.crit}` }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <WarningCircleIcon size={20} color={c.crit} />
        <AzText variant="subhead" weight={700} color="crit">{'اکسیژن استخر ' + label + ' هنوز زیر آستانه'}</AzText>
      </View>
      <AzText variant="footnote" color="text2">
        {[p.oxygen && clock(p.oxygen.at) + ': ' + faDigits(formatNumber(p.oxygen.value)), p.recheck && clock(p.recheck.at) + ': ' + faDigits(formatNumber(p.recheck.oxygen)),
          p.feed?.held && 'وعده ' + faDigits(p.feed.held) + ' نگه داشته شد'].filter(Boolean).join(' | ')}
      </AzText>
    </View>
  );
  const fields = (
    <>
      {!pond && r.pondIds.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {today.ponds.map((x) => <Chip key={x.id} label={'استخر ' + faDigits(x.label)} selected={x.id === pondId} onPress={() => setPondId(x.id)} />)}
        </View>
      )}
      {alert}
      <TextField desk={wide} label="توصیه" value={body} onChangeText={setBody} multiline multilineHeight={wide ? 96 : 112} maxLength={1000} autoFocus />
      <View style={{ gap: 6 }}>
        <AzText variant={wide ? 'dTable' : 'subhead'} weight={600}>معتبر تا</AzText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {VALID.map((n) => <Chip key={n} label={dm(addDays(today.day, n))} selected={valid === n} onPress={() => setValid(n)} />)}
          <Chip label="بی تاریخ" selected={valid === null} onPress={() => setValid(null)} />
        </View>
        <AzText variant="footnote" color="text2">بعد از این تاریخ «مدتش گذشت» می‌خورد ولی در سابقه می‌ماند.</AzText>
      </View>
      <AzText variant="footnote" color="text2">کارشناس مزرعه و صاحب مزرعه این یادداشت را در صفحه استخر می‌بینند. یادداشت چیزی را خودکار عوض نمی‌کند و جای هشدار اکسیژن را نمی‌گیرد.</AzText>
      {!!error && <InlineWarning kind="crit">{error}</InlineWarning>}
    </>
  );
  const title = 'یادداشت توصیه برای استخر ' + label;
  if (wide)
    return (
      <Window title={title} close={close} keepOpen={!!body.trim()}
        actions={<>
          <Button size="desk" label="فرستادن" loading={busy} disabled={!body.trim() || busy} onPress={() => void save()} />
          <Button size="desk" kind="secondary" label="انصراف" onPress={close} />
        </>}>
        {fields}
      </Window>
    );
  return (
    <Sheet visible title={title} onClose={close} cancelLabel="انصراف" keepOpen={!!body.trim()} height={2000}>
      {fields}
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label="فرستادن" loading={busy} disabled={!body.trim() || busy} onPress={() => void save()} />
    </Sheet>
  );
}

const expired = (n: Note) => !!n.validUntil && n.validUntil < new Date().toISOString().slice(0, 10);

/** ش۲-۳: every note sent, with when the farm's expert saw it. Unseen ones stand out; a sent note is never edited. */
export function NotesPage({ person, back }: { person: string; back?: () => void }) {
  const { wide } = useFrame();
  const notes = useRead<{ items: Note[] }>('/me/consultant/notes');
  const [filter, setFilter] = useState<string>('all');
  const items = notes.data?.items ?? [];
  const farms = [...new Map(items.map((n) => [n.farmId, n.farm])).entries()];
  const unseen = items.filter((n) => !n.seenAt).length;
  const shown = items.filter((n) => (filter === 'all' ? true : filter === 'unseen' ? !n.seenAt : n.farmId === filter));
  const chips = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Chip label="همه" selected={filter === 'all'} onPress={() => setFilter('all')} />
      <Chip label={'هنوز دیده نشده (' + faDigits(unseen) + ')'} selected={filter === 'unseen'} onPress={() => setFilter('unseen')} />
      {farms.map(([id, name]) => <Chip key={id} label={name} selected={filter === id} onPress={() => setFilter(id)} />)}
    </View>
  );
  const seen = (n: Note) => (n.seenAt ? (n.seenBy ? n.seenBy + ' | ' : '') + when(n.seenAt) : 'دیده نشد') + (expired(n) ? ' | مدتش گذشت' : '');
  if (wide)
    return (
      <Page>
        <DeskHead title="یادداشت‌های من" sub={person + ' | کارشناس مشاور'} />
        {chips}
        {shown.length ? (
          <DeskTable columns={[1, 2.4, 0.8, 1.1]} head={['استخر', 'یادداشت', 'فرستاده شد', 'دیده شد']}
            rows={shown.map((n) => ({
              key: n.id,
              cells: [
                'استخر ' + faDigits(n.pond) + ' | ' + n.farm,
                n.body,
                when(n.createdAt),
                <AzText key="s" variant="dBody" weight={n.seenAt ? 400 : 700}>{seen(n)}</AzText>,
              ],
            }))} />
        ) : (
          notes.error ? <InlineWarning retry={notes.load}>{notes.error}</InlineWarning> : <AzText color="text2">یادداشتی نیست.</AzText>
        )}
      </Page>
    );
  return (
    <Page top={back ? <TopBar title="یادداشت‌های من" start={<BackButton label="مزرعه‌ها" onPress={back} />} /> : wide ? undefined : <LargeTitle title="یادداشت‌های من" />}>
      {!back && wide && <AzText variant="dTitle1" accessibilityRole="header">یادداشت‌های من</AzText>}
      {chips}
      <ListGroup>
        {shown.map((n) => (
          <ListRow key={n.id} title={'استخر ' + faDigits(n.pond) + ' | ' + n.farm} subtitle={n.body + '\n' + when(n.createdAt) + ' | ' + seen(n)} strong={!n.seenAt} />
        ))}
      </ListGroup>
    </Page>
  );
}
