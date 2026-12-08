import {
  AzText, BackButton, Button, Card, Chip, faDigits, GlassButton, latinDigits, ListGroup, ListRow, NumberField, Sheet,
  StatusPill, TextField, TopBar, useAz,
} from '@abziyar/ui';
import { CameraIcon, CheckIcon, ClockIcon, EnvelopeSimpleIcon, HourglassIcon, InfoIcon, PlusIcon, WarningIcon } from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import { useSession } from '@/auth/session';
import { pick, type Waybill } from '@/inventory/waybill';
import { Steps } from '@/morning/consultants';
import { read, write } from '@/morning/storage';
import { list, money, net, percent, TOPICS, wdm, clock, type ConsultantData, type FileKind } from './data';
import { Caption, DeskHead, Page, useFrame } from './ui';

type Draft = { fullName: string; city: string; topics: string[]; years: string; bio: string; maxPonds: string; maxFarms: string; fee: string; iban: string };
const EMPTY: Draft = { fullName: '', city: '', topics: [], years: '', bio: '', maxPonds: '', maxFarms: '', fee: '', iban: '' };
const DOCS: { kind: FileKind; title: string; sub: string; optional?: boolean }[] = [
  { kind: 'id_front', title: 'کارت ملی، رو', sub: '' },
  { kind: 'id_back', title: 'کارت ملی، پشت', sub: '' },
  { kind: 'degree', title: 'مدرک دانشگاهی', sub: '' },
  { kind: 'experience', title: 'گواهی سابقه یا معرفی‌نامه', sub: 'اختیاری؛ کمک می‌کند زودتر بررسی شود', optional: true },
];
const STEP_TITLES = ['درباره شما', 'مدرک‌ها', 'ظرفیت و هزینه'];
const PRIVACY = 'مدرک‌ها فقط برای تیم آبزیار است و به صاحبان مزرعه نشان داده نمی‌شود.';

const digits = (s: string) => latinDigits(s).replace(/\D/g, '');
/** «IR» and 24 digits, typed with or without the IR, spaces or Persian digits. */
const ibanOf = (s: string) => {
  const d = digits(s);
  return d.length === 24 ? 'IR' + d : null;
};
const ibanShow = (s: string) => {
  const d = digits(s);
  return d ? '⁦IR' + faDigits(d.replace(/(\d{2})(\d{0,4})(\d{0,4})(\d{0,4})(\d{0,4})(\d{0,4})(\d{0,2})/, (_, ...g) => g.slice(0, 7).filter(Boolean).join(' '))) + '⁩' : '';
};

type Upload = { state: 'sending' | 'failed'; picked: Waybill } | undefined;

/** Files go up one by one as they are chosen; the server keeps them for the review (ش۴-۲). */
function useUploads(reload: () => Promise<unknown>) {
  const { authed } = useSession();
  const [uploads, setUploads] = useState<Partial<Record<FileKind, Upload>>>({});
  const [preview, setPreview] = useState<{ kind: FileKind; picked: Waybill } | null>(null);
  /** What was sent from this device, to show the chosen photo back (the server keeps no public link to it). */
  const [sent, setSent] = useState<Partial<Record<FileKind, Waybill>>>({});
  async function send(kind: FileKind, picked: Waybill) {
    setUploads((u) => ({ ...u, [kind]: { state: 'sending', picked } }));
    try {
      await authed('/me/consultant/files/' + kind, { method: 'PUT', body: { mime: picked.mime, data: picked.data } });
      await reload();
      setUploads((u) => ({ ...u, [kind]: undefined }));
      setSent((x) => ({ ...x, [kind]: picked }));
    } catch {
      setUploads((u) => ({ ...u, [kind]: { state: 'failed', picked } }));
    }
  }
  async function choose(kind: FileKind, desk: boolean) {
    const got = await pick(desk);
    if (got && got !== 'unavailable') setPreview({ kind, picked: got });
  }
  async function dropPhoto() {
    setUploads((u) => ({ ...u, photo: undefined }));
    await authed('/me/consultant/files/photo', { method: 'DELETE' });
    setSent((x) => ({ ...x, photo: undefined }));
    await reload();
  }
  return { uploads, sent, preview, setPreview, send, choose, dropPhoto };
}

/** ش۴-۲ note 1: the picture is shown before it is sent, to see that it reads. */
function PreviewSheet({ preview, close, send }: { preview: { kind: FileKind; picked: Waybill } | null; close: () => void; send: () => void }) {
  if (!preview) return null;
  const doc = DOCS.find((d) => d.kind === preview.kind);
  const image = preview.picked.mime.startsWith('image/');
  return (
    <Sheet visible title={doc?.title ?? 'عکس پروفایل'} onClose={close} cancelLabel="انصراف">
      {image ? (
        <Image source={{ uri: 'data:' + preview.picked.mime + ';base64,' + preview.picked.data }} resizeMode="contain"
          style={{ width: '100%', height: 280, borderRadius: 14 }} accessibilityLabel="پیش‌نمایش" />
      ) : (
        <AzText color="text2">{(preview.picked.name ?? 'فایل PDF') + ' انتخاب شد.'}</AzText>
      )}
      <AzText variant="subhead" color="text2">{image ? 'نوشته‌ها خوانا باشند و لبه‌ها بریده نشده باشند.' : 'PDF همان‌طور که هست فرستاده می‌شود.'}</AzText>
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label="فرستادن" onPress={send} />
    </Sheet>
  );
}

function docState(data: ConsultantData, uploads: Partial<Record<FileKind, Upload>>, kind: FileKind) {
  const u = uploads[kind];
  if (u?.state === 'sending') return { done: false, sub: 'در حال بارگذاری', tag: null as string | null };
  if (u?.state === 'failed') return { done: false, sub: 'بارگذاری نشد | دوباره امتحان کنید', tag: 'ناتمام' };
  const f = data.files.find((x) => x.kind === kind);
  if (!f) return { done: false, sub: '', tag: null };
  if (f.status === 'fix') return { done: false, sub: 'بارگذاری دوباره', tag: 'نیاز به اصلاح' };
  return { done: true, sub: f.status === 'accepted' ? 'پذیرفته شد' : 'بارگذاری شد', tag: null };
}

/**
 * ش۴-۱ to ش۴-۳ on the phone, three steps; ش۴-۶ on the desktop, one page. The typed answers stay on the device as a
 * draft at every step; the files go up as they are chosen. All goes to the team's queue together (ت۴-۱).
 */
export function Signup({ data, user, reload, cancel }: { data: ConsultantData; user: string; reload: () => Promise<unknown>; cancel: () => void }) {
  const { wide } = useFrame();
  const { c } = useAz();
  const { authed } = useSession();
  const key = 'consultant-draft:' + user;
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const [picker, setPicker] = useState<'maxPonds' | 'maxFarms' | null>(null);
  const loaded = useRef(false);
  const files = useUploads(reload);
  useEffect(() => {
    void read<Draft>(key).then((d) => {
      if (d) setDraft({ ...EMPTY, ...d });
      loaded.current = true;
    });
  }, [key]);
  useEffect(() => {
    if (loaded.current) void write(key, draft);
  }, [key, draft]);
  const set = (k: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const fee = Number(digits(draft.fee)) || 0;
  const missing1 = {
    fullName: draft.fullName.trim().length < 2 ? 'نام و نام خانوادگی را بنویسید.' : '',
    city: draft.city.trim().length < 2 ? 'شهر را بنویسید.' : '',
    topics: draft.topics.length ? '' : 'دست‌کم یک تخصص را انتخاب کنید.',
    years: draft.years === '' ? 'سال‌های سابقه را بنویسید.' : '',
  };
  const needDocs = DOCS.filter((d) => !d.optional && !docState(data, files.uploads, d.kind).done);
  const missing3 = {
    maxPonds: Number(digits(draft.maxPonds)) >= 1 ? '' : 'حداکثر استخر را بنویسید.',
    maxFarms: Number(digits(draft.maxFarms)) >= 1 ? '' : 'حداکثر مزرعه را بنویسید.',
    fee: fee >= 1 ? '' : 'هزینه هر استخر را بنویسید.',
    iban: ibanOf(draft.iban) ? '' : 'شبا ۲۴ رقم بعد از IR است.',
  };
  const ok1 = !Object.values(missing1).some(Boolean), ok3 = !Object.values(missing3).some(Boolean);
  const err = (m: Record<string, string>, k: string) => (shown ? m[k] || undefined : undefined);
  const firstMissing = !ok1 ? 'درباره شما کامل نیست.' : needDocs.length ? needDocs[0]!.title + ' هنوز نرسیده است.' : !ok3 ? 'ظرفیت، هزینه و حساب کامل نیست.' : '';

  async function submit() {
    setShown(true);
    if (firstMissing) return;
    setBusy(true);
    setFailed('');
    try {
      await authed('/me/consultant/submit', {
        method: 'POST',
        body: {
          fullName: draft.fullName.trim(), city: draft.city.trim(), topics: draft.topics, years: Number(digits(draft.years)) || 0,
          bio: draft.bio.trim() || undefined, maxPonds: Number(digits(draft.maxPonds)), maxFarms: Number(digits(draft.maxFarms)), fee,
          iban: ibanOf(draft.iban),
        },
      });
      await write(key, null);
      await reload();
    } catch {
      setFailed('فرستاده نشد. دوباره امتحان کنید.');
    } finally {
      setBusy(false);
    }
  }

  const photo = data.files.find((f) => f.kind === 'photo');
  const about = (
    <>
      <PhotoPicker has={!!photo} state={files.uploads.photo?.state} picked={files.uploads.photo?.picked ?? files.sent.photo}
        choose={() => void files.choose('photo', wide)} remove={files.dropPhoto} />
      <TextField desk={wide} label="نام و نام خانوادگی" value={draft.fullName} onChangeText={set('fullName')} autoFocus={!wide}
        helper="دقیقاً همان نام روی کارت ملی" error={err(missing1, 'fullName')} />
      <TextField desk={wide} label="شهر" value={draft.city} onChangeText={set('city')} error={err(missing1, 'city')} />
      <View style={{ gap: 8 }}>
        <AzText variant={wide ? 'dTable' : 'subhead'} weight={600}>تخصص</AzText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TOPICS.map((t) => (
            <Chip key={t} label={t} selected={draft.topics.includes(t)}
              onPress={() => setDraft((d) => ({ ...d, topics: d.topics.includes(t) ? d.topics.filter((x) => x !== t) : [...d.topics, t] }))} />
          ))}
        </View>
        {err(missing1, 'topics') && <AzText variant="footnote" color="crit">{missing1.topics}</AzText>}
      </View>
      <NumberField desk={wide} label="سال‌های سابقه" labelNote="سال" value={draft.years} onChangeValue={(t) => set('years')(t)}
        validateInteger error={err(missing1, 'years')} />
      <TextField desk={wide} label={wide ? 'درباره من، اختیاری' : 'درباره من'} value={draft.bio} onChangeText={set('bio')} multiline
        multilineHeight={wide ? 64 : 96} maxLength={400} />
    </>
  );
  const docRow = (d: (typeof DOCS)[number]) => {
    const s = docState(data, files.uploads, d.kind);
    return (
      <ListRow key={d.kind} title={d.optional && wide ? 'گواهی سابقه' : d.title} subtitle={s.sub || (d.optional ? (wide ? 'اختیاری' : d.sub) : undefined)} chevron
        titleEnd={s.tag ? <StatusPill tone="warn" label={s.tag} icon={null} /> : undefined}
        lead={s.done ? <CheckIcon size={22} color={c.accentText} /> : <PlusIcon size={22} color={c.accentText} />}
        onPress={() => void files.choose(d.kind, wide)} />
    );
  };
  const docs = (
    <>
      {wide ? (
        <ListGroup>{DOCS.map(docRow)}</ListGroup>
      ) : (
        <>
          <ListGroup>{DOCS.filter((d) => !d.optional).map(docRow)}</ListGroup>
          <ListGroup>{DOCS.filter((d) => d.optional).map(docRow)}</ListGroup>
        </>
      )}
      <AzText variant="footnote" color="text2">{wide ? 'مدرک‌ها فقط برای تیم آبزیار است.' : PRIVACY}</AzText>
    </>
  );
  const capacity = (
    <>
      {wide ? (
        <>
          <NumberField desk label="حداکثر استخر" value={draft.maxPonds} onChangeValue={(t) => set('maxPonds')(t)} validateInteger error={err(missing3, 'maxPonds')} />
          <NumberField desk label="حداکثر مزرعه" value={draft.maxFarms} onChangeValue={(t) => set('maxFarms')(t)} validateInteger error={err(missing3, 'maxFarms')} />
        </>
      ) : (
        <>
          <Caption>ظرفیت</Caption>
          <ListGroup>
            <ListRow title="حداکثر استخر" value={draft.maxPonds ? faDigits(draft.maxPonds) : '—'} chevron onPress={() => setPicker('maxPonds')} />
            <ListRow title="حداکثر مزرعه" value={draft.maxFarms ? faDigits(draft.maxFarms) : '—'} chevron onPress={() => setPicker('maxFarms')} />
          </ListGroup>
          {shown && (missing3.maxPonds || missing3.maxFarms) ? <AzText variant="footnote" color="crit">{missing3.maxPonds || missing3.maxFarms}</AzText> : null}
        </>
      )}
      <NumberField desk={wide} label={wide ? 'هزینه هر استخر در ماه، تومان' : 'هزینه هر استخر در ماه'} labelNote={wide ? undefined : 'تومان'}
        value={draft.fee} grouped validateInteger onChangeValue={(t) => set('fee')(t)} error={err(missing3, 'fee')}
        helper={fee ? 'دریافتی شما ' + money(net(fee, data.share)) + ' بعد از سهم ' + percent(data.share) : undefined} />
      <TextField desk={wide} label="شبای حساب" ltr value={ibanShow(draft.iban)} onChangeText={(t) => set('iban')(digits(t).slice(0, 24))}
        keyboardType="number-pad" placeholder="IR" error={err(missing3, 'iban')}
        helper={'حساب باید به نام خود شما' + (draft.fullName.trim() ? '، ' + draft.fullName.trim() + '،' : '') + ' باشد'} />
    </>
  );
  const capSheet = picker && (
    <Sheet visible title={picker === 'maxPonds' ? 'حداکثر استخر' : 'حداکثر مزرعه'} onClose={() => setPicker(null)} cancelLabel="انصراف">
      <NumberField label={picker === 'maxPonds' ? 'چند استخر را با هم می‌پذیرید؟' : 'از چند مزرعه؟'} value={draft[picker]} autoFocus validateInteger
        onChangeValue={(t) => set(picker)(t)} onSubmitEditing={() => setPicker(null)} returnKeyType="done" />
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label="تأیید" disabled={!(Number(digits(draft[picker])) >= 1)} onPress={() => setPicker(null)} />
    </Sheet>
  );
  const sheets = (
    <>
      <PreviewSheet preview={files.preview} close={() => files.setPreview(null)}
        send={() => {
          const p = files.preview!;
          files.setPreview(null);
          void files.send(p.kind, p.picked);
        }} />
      {capSheet}
    </>
  );

  // ش۴-۶ note 1: the button stays off until every required box is filled, and says which one is left.
  const deskMissing = Object.values(missing1).find(Boolean) || (needDocs.length ? needDocs[0]!.title + ' هنوز نرسیده است.' : '') || Object.values(missing3).find(Boolean) || '';
  if (wide) {
    const pairs = (x: React.ReactNode, y: React.ReactNode) => (
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>{x}</View>
        <View style={{ flex: 1 }}>{y}</View>
      </View>
    );
    const done = [ok1, !needDocs.length, ok3];
    const left = done.filter((d) => !d).length;
    const dropDoc = (f: Waybill) => {
      const nextDoc = DOCS.find((d) => !docState(data, files.uploads, d.kind).done);
      if (nextDoc) files.setPreview({ kind: nextDoc.kind, picked: f });
    };
    return (
      <Page tabs={false}
        footer={
          <View style={{ width: '100%', maxWidth: 1040, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 6, borderTopWidth: 1, borderColor: c.border }}>
            <View style={{ flex: 1, gap: 2 }}>
              <AzText variant="dBodyStrong">{left ? faDigits(String(3 - left)) + ' از ۳ بخش کامل است' : 'همه چیز آماده است'}</AzText>
              <AzText variant="dFootnote" color={failed ? 'crit' : 'text2'}>{failed || deskMissing || 'آمادهٔ فرستادن برای بررسی آبزیار.'}</AzText>
            </View>
            <Button size="desk" label="فرستادن برای بررسی" loading={busy} disabled={busy || !!deskMissing} onPress={() => void submit()} />
          </View>
        }>
        <View style={{ width: '100%', maxWidth: 1040, alignSelf: 'center', gap: 20, paddingBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
            <View style={{ flex: 1, gap: 6 }}>
              <AzText variant="dTitle1" accessibilityRole="header">پروفایل مشاور</AzText>
              <AzText variant="dBody" color="text2">به‌عنوان مشاور به آبزیار دعوت شده‌اید. این فرم را پر کنید تا تیم آبزیار مدرک‌ها را بررسی کند. بعد از تأیید، مالک مزرعه می‌تواند از شما مشاوره بخواهد.</AzText>
              <AzText variant="dFootnote" color="text3">پیش‌نویس خودکار نگه داشته می‌شود.</AzText>
            </View>
            <Button size="deskSm" kind="secondary" label="خروج" onPress={cancel} />
          </View>
          <Section n={1} done={ok1} title="درباره شما" desc="این‌ها در پروفایل شما به مالک مزرعه نشان داده می‌شود. نام را همان‌طور بنویسید که روی کارت ملی است.">
            <PhotoPicker has={!!photo} state={files.uploads.photo?.state} picked={files.uploads.photo?.picked ?? files.sent.photo}
              choose={() => void files.choose('photo', true)} remove={files.dropPhoto} desk />
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
              <View style={{ flex: 3 }}>
                <TextField desk label="نام و نام خانوادگی" value={draft.fullName} onChangeText={set('fullName')} helper="همان نام روی کارت ملی" error={err(missing1, 'fullName')} />
              </View>
              <View style={{ flex: 2 }}>
                <TextField desk label="شهر" value={draft.city} onChangeText={set('city')} error={err(missing1, 'city')} />
              </View>
              <View style={{ flex: 1.4 }}>
                <NumberField desk label="سال‌های سابقه" labelNote="سال" value={draft.years} onChangeValue={(t) => set('years')(t)} validateInteger error={err(missing1, 'years')} />
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <AzText variant="dTable" weight={600}>تخصص</AzText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {TOPICS.map((t) => (
                  <Chip key={t} label={t} selected={draft.topics.includes(t)}
                    onPress={() => setDraft((d) => ({ ...d, topics: d.topics.includes(t) ? d.topics.filter((x) => x !== t) : [...d.topics, t] }))} />
                ))}
              </View>
              <AzText variant="dFootnote" color={err(missing1, 'topics') ? 'crit' : 'text2'}>{err(missing1, 'topics') || 'هر چند مورد که کار می‌کنید.'}</AzText>
            </View>
            <TextField desk label="درباره من، اختیاری" value={draft.bio} onChangeText={set('bio')} multiline multilineHeight={88} maxLength={400}
              helper="چند خط دربارهٔ تجربه‌تان؛ حداکثر ۴۰۰ حرف." />
          </Section>
          <Section n={2} done={!needDocs.length} title="مدرک‌ها" desc="عکس یا PDF. مدرک‌ها فقط برای تیم آبزیار است و به مالک مزرعه نشان داده نمی‌شود." onFile={dropDoc}>
            <ListGroup>{DOCS.map(docRow)}</ListGroup>
            <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: c.controlLine, borderRadius: 14, padding: 14, alignItems: 'center' }}>
              <AzText variant="dFootnote" color="text2">فایل را از رایانه این‌جا بکشید و رها کنید؛ برای اولین مدرکِ نرسیده می‌رود.</AzText>
            </View>
          </Section>
          <Section n={3} done={ok3} title="ظرفیت، هزینه و حساب" desc={'هزینه را برای هر استخر در ماه می‌نویسید. سهم آبزیار ' + percent(data.share) + ' است و بقیه به حساب شما واریز می‌شود.'}>
            {pairs(
              <NumberField desk label="حداکثر استخر" labelNote="با هم" value={draft.maxPonds} onChangeValue={(t) => set('maxPonds')(t)} validateInteger error={err(missing3, 'maxPonds')} />,
              <NumberField desk label="حداکثر مزرعه" value={draft.maxFarms} onChangeValue={(t) => set('maxFarms')(t)} validateInteger error={err(missing3, 'maxFarms')} />,
            )}
            {pairs(
              <NumberField desk label="هزینه هر استخر در ماه" labelNote="تومان" value={draft.fee} grouped validateInteger onChangeValue={(t) => set('fee')(t)} error={err(missing3, 'fee')}
                helper={fee ? 'دریافتی شما ' + money(net(fee, data.share)) : 'برای هر استخر، هر ماه.'} />,
              <TextField desk label="شبای حساب" ltr value={ibanShow(draft.iban)} onChangeText={(t) => set('iban')(digits(t).slice(0, 24))}
                keyboardType="number-pad" placeholder="IR" error={err(missing3, 'iban')}
                helper={'به نام خود شما' + (draft.fullName.trim() ? '، ' + draft.fullName.trim() : '')} />,
            )}
          </Section>
        </View>
        {sheets}
      </Page>
    );
  }

  const next = () => {
    setShown(true);
    if (step === 0 && !ok1) return;
    if (step === 1 && needDocs.length) return;
    if (step === 2) return void submit();
    setShown(false);
    setStep(step + 1);
  };
  const blocked = step === 1 && needDocs.length > 0;
  const footer = (
    <View style={{ gap: 10 }}>
      {step === 1 && needDocs.length > 0 && <AzText variant="footnote" color="text2" align="center">{needDocs[0]!.title.replace('، ', ' ') + ' هنوز نرسیده است.'}</AzText>}
      {step === 2 && <AzText variant="footnote" color="text2" align="center">{failed || 'تا تأیید، در فهرست مشاوران دیده نمی‌شوید.'}</AzText>}
      <Button full size="lg" label={step === 2 ? 'فرستادن برای بررسی آبزیار' : 'بعدی'} disabled={blocked || busy} loading={busy} onPress={next} />
    </View>
  );
  return (
    <Page tabs={false} footer={footer}>
      <TopBar title="پروفایل مشاور"
        start={step ? <BackButton label={STEP_TITLES[step - 1]!} onPress={() => setStep(step - 1)} /> : <GlassButton label="انصراف" showLabel onPress={cancel} />} />
      <View style={{ gap: 8 }}>
        <AzText variant="footnote" color="text2">{faDigits(step + 1) + ' از ۳ | ' + STEP_TITLES[step]}</AzText>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: c.fill2 }}>
          <View style={{ width: `${((step + 1) / 3) * 100}%`, height: 4, borderRadius: 2, backgroundColor: c.primary }} />
        </View>
      </View>
      {step === 0 ? about : step === 1 ? docs : capacity}
      {sheets}
    </Page>
  );
}

/** ش۴-۶ note 3: on the desktop a file can be dropped on the documents card; it fills the first one still missing. */
/** ش۴-۶ photo: a round drop target with a camera, the chosen picture once there is one, and what the file may be. */
function PhotoPicker({ has, state, picked, choose, remove, desk }: { has: boolean; state?: 'sending' | 'failed'; picked?: Waybill; choose: () => void; remove: () => Promise<void>; desk?: boolean }) {
  const { c } = useAz();
  const [hover, setHover] = useState(false);
  const [removing, setRemoving] = useState<'' | 'busy' | 'failed'>('');
  const image = picked?.mime.startsWith('image/') ? 'data:' + picked.mime + ';base64,' + picked.data : null;
  const sub = removing === 'failed' ? 'حذف نشد. دوباره امتحان کنید.' : state === 'sending' ? 'در حال بارگذاری…' : state === 'failed' ? 'بارگذاری نشد. دوباره امتحان کنید.'
    : has ? 'بارگذاری شد. مالک مزرعه این عکس را کنار نام شما می‌بیند.' : 'اختیاری. JPG یا PNG، عکس چهره و روشن.';
  const s = desk ? 80 : 72;
  const circle = (
    <Pressable onPress={choose} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)}
      accessibilityRole="button" accessibilityLabel={has ? 'عوض کردن عکس پروفایل' : 'افزودن عکس پروفایل'}
      style={({ pressed }) => ({ width: s, height: s, borderRadius: s / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        backgroundColor: hover || pressed ? c.fill2 : c.fill1, borderWidth: image ? 0 : 1.5, borderStyle: 'dashed', borderColor: hover ? c.accentText : c.controlLine })}>
      {image ? <Image source={{ uri: image }} style={{ width: s, height: s }} accessibilityIgnoresInvertColors />
        : has ? <CheckIcon size={26} color={c.accentText} weight="bold" />
        : <CameraIcon size={26} color={c.accentText} />}
    </Pressable>
  );
  const buttons = (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button size={desk ? 'deskSm' : 'sm'} kind="secondary" label={has ? 'عوض کردن' : 'بارگذاری عکس'} loading={state === 'sending'} onPress={choose} />
      {has && state !== 'sending' ? (
        <Button size={desk ? 'deskSm' : 'sm'} kind="destructive" label="حذف" loading={removing === 'busy'}
          onPress={() => {
            setRemoving('busy');
            remove().then(() => setRemoving(''), () => setRemoving('failed'));
          }} />
      ) : null}
    </View>
  );
  const text = (
    <>
      <AzText variant={desk ? 'dBodyStrong' : 'headline'}>عکس پروفایل</AzText>
      <AzText variant={desk ? 'dFootnote' : 'footnote'} color={state === 'failed' || removing === 'failed' ? 'crit' : 'text2'}>{sub}</AzText>
    </>
  );
  // Desktop: one line with the buttons at the end. Phone: the buttons go under the words, so nothing is squeezed.
  return desk ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
      {circle}
      <View style={{ flex: 1, gap: 4 }}>{text}</View>
      <View style={{ alignSelf: 'center' }}>{buttons}</View>
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      {circle}
      <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
        {text}
        <View style={{ marginTop: 6 }}>{buttons}</View>
      </View>
    </View>
  );
}

/** One part of the desktop form: what it is for on one side, its boxes on the other (settings-page pattern). */
function Section({ n, title, desc, done, onFile, children }: { n: number; title: string; desc: string; done: boolean; onFile?: (f: Waybill) => void; children: React.ReactNode }) {
  const { c } = useAz();
  // The title and what the part is for sit on top, the boxes take the full width under them: no empty side column.
  const body = (
    <View style={{ gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingBottom: 16, borderBottomWidth: 1, borderColor: c.border }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.primary : c.fill2 }}>
          {done ? <CheckIcon size={16} color={c.onPrimary} weight="bold" /> : <AzText variant="dFootnote" weight={700}>{faDigits(String(n))}</AzText>}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <AzText variant="dTitle3" accessibilityRole="header">{title}</AzText>
          <AzText variant="dFootnote" color="text2">{desc}</AzText>
        </View>
      </View>
      <View style={{ gap: 18 }}>{children}</View>
    </View>
  );
  return onFile ? <DropCard onFile={onFile}>{body}</DropCard> : <Card style={{ padding: 24 }}>{body}</Card>;
}

function DropCard({ children, onFile }: { children: React.ReactNode; onFile: (f: Waybill) => void }) {
  const box = useRef<unknown>(null);
  const [over, setOver] = useState(false);
  const { c } = useAz();
  useEffect(() => {
    const el = box.current as HTMLElement | null;
    if (Platform.OS !== 'web' || !el?.addEventListener) return;
    const enter = (e: DragEvent) => (e.preventDefault(), setOver(true));
    const leave = () => setOver(false);
    const drop = (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
      const file = e.dataTransfer?.files?.[0];
      if (!file || file.size > 6_000_000) return;
      const reader = new FileReader();
      reader.onload = () => onFile({ id: String(Date.now()), mime: file.type, data: String(reader.result).split(',')[1] ?? '', name: file.name });
      reader.readAsDataURL(file);
    };
    el.addEventListener('dragover', enter);
    el.addEventListener('dragleave', leave);
    el.addEventListener('drop', drop);
    return () => {
      el.removeEventListener('dragover', enter);
      el.removeEventListener('dragleave', leave);
      el.removeEventListener('drop', drop);
    };
  }, [onFile]);
  return (
    <View ref={box as never} style={{ borderRadius: 24, boxShadow: over ? `0 0 0 2px ${c.focus}` : undefined }}>
      <Card gap={14} style={{ padding: 24 }}>{children}</Card>
    </View>
  );
}

/**
 * ش۴-۴: the profile is with the team; each step with its time and an invitation waiting for the verification.
 * ش۴-۵: one item needs a fix, the team's words above it; the rest stays as it was.
 */
export function Review({ data, reload, exit }: { data: ConsultantData; reload: () => Promise<unknown>; exit?: () => void }) {
  const { c } = useAz();
  const { wide } = useFrame();
  const { authed } = useSession();
  const files = useUploads(reload);
  const [showing, setShowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const p = data.profile;
  const fix = data.state === 'fix';
  const toFix = DOCS.filter((d) => data.files.find((f) => f.kind === d.kind)?.status === 'fix');
  const accepted = DOCS.filter((d) => data.files.find((f) => f.kind === d.kind)?.status === 'accepted');
  const pendingUpload = toFix.some((d) => files.uploads[d.kind]?.state === 'sending');
  const title = <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">پروفایل</AzText>;
  const invite = data.invitedBy[0] && (
    <Card title={data.invitedBy.length > 1 ? faDigits(data.invitedBy.length) + ' درخواست منتظر شماست' : 'یک درخواست منتظر شماست'}>
      <AzText color="text2">
        {list(data.invitedBy.map((i) => (i.owner ? i.owner + '، ' : '') + i.farm)) + ' شما را دعوت کرده است. بعد از تأیید می‌توانید آن را ببینید و پاسخ دهید.'}
      </AzText>
    </Card>
  );
  async function resubmit() {
    setBusy(true);
    try {
      await authed('/me/consultant/resubmit', { method: 'POST', body: {} });
      await reload();
    } finally {
      setBusy(false);
    }
  }
  const sheets = (
    <PreviewSheet preview={files.preview} close={() => files.setPreview(null)}
      send={() => {
        const x = files.preview!;
        files.setPreview(null);
        void files.send(x.kind, x.picked);
      }} />
  );
  if (wide) return <ReviewDesk data={data} fix={fix} toFix={toFix} accepted={accepted} files={files} busy={busy} pendingUpload={pendingUpload}
    resubmit={resubmit} exit={exit} sheets={sheets} />;
  const footer = fix ? (
    <View style={{ gap: 10 }}>
      <AzText variant="footnote" color="text2" align="center">بعد از پایان بارگذاری فعال می‌شود.</AzText>
      <Button full size="lg" label="فرستادن دوباره برای بررسی" disabled={toFix.length > 0 || pendingUpload || busy} loading={busy}
        onPress={() => void resubmit()} />
    </View>
  ) : (
    <Button full size="lg" kind="secondary" label="دیدن پروفایل فرستاده‌شده" onPress={() => setShowing(true)} />
  );
  return (
    <Page footer={wide ? undefined : footer}>
      {title}
      <View style={{ gap: 16, maxWidth: wide ? 560 : undefined }}>
        {fix ? (
          <Card>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <WarningIcon size={24} color={c.warnDot} />
              <View style={{ flex: 1, gap: 4 }}>
                <AzText variant="headline" weight={700}>{toFix.length > 1 ? faDigits(toFix.length) + ' مورد نیاز به اصلاح دارد' : 'یک مورد نیاز به اصلاح دارد'}</AzText>
                {p?.reviewNote ? <AzText color="text2">{'از تیم آبزیار: ' + p.reviewNote}</AzText> : null}
              </View>
            </View>
          </Card>
        ) : (
          <Card>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <InfoIcon size={24} color={c.accentText} />
              <View style={{ flex: 1, gap: 4 }}>
                <AzText variant="headline" weight={700}>پروفایل شما در حال بررسی است</AzText>
                <AzText color="text2">معمولاً تا ۲ روز کاری. نتیجه با پیامک و اعلان می‌رسد.</AzText>
              </View>
            </View>
          </Card>
        )}
        {fix ? (
          <>
            <ListGroup>
              {toFix.map((d) => {
                const u = files.uploads[d.kind];
                return (
                  <ListRow key={d.kind} title={d.title} chevron onPress={() => void files.choose(d.kind, wide)}
                    titleEnd={<StatusPill tone="warn" label="نیاز به اصلاح" icon={null} />}
                    subtitle={u?.state === 'sending' ? 'در حال بارگذاری' : u?.state === 'failed' ? 'بارگذاری نشد | دوباره امتحان کنید' : 'بارگذاری دوباره'}
                    lead={<PlusIcon size={22} color={c.accentText} />} />
                );
              })}
            </ListGroup>
            <ListGroup>
              {accepted.filter((d) => d.kind !== 'id_back' || !accepted.some((x) => x.kind === 'id_front')).map((d) => (
                <ListRow key={d.kind} title={d.kind.startsWith('id_') ? 'کارت ملی' : d.title} subtitle="پذیرفته شد" chevron
                  lead={<CheckIcon size={22} color={c.accentText} />} />
              ))}
              <ListRow title="درباره شما، ظرفیت و هزینه" subtitle="پذیرفته شد" chevron lead={<CheckIcon size={22} color={c.accentText} />} />
            </ListGroup>
          </>
        ) : (
          <Steps
            items={[
              { done: true, title: 'پروفایل فرستاده شد', sub: p?.submittedAt ? wdm(p.submittedAt) + '، ' + clock(p.submittedAt) : '' },
              { done: false, title: 'بررسی هویت و مدرک', sub: 'تیم آبزیار' },
              { done: false, title: 'در فهرست مشاوران', sub: 'بعد از تأیید' },
            ]}
          />
        )}
        {!fix && invite}
        {wide && <View style={{ alignItems: 'flex-start' }}>{footer}</View>}
      </View>
      <PreviewSheet preview={files.preview} close={() => files.setPreview(null)}
        send={() => {
          const x = files.preview!;
          files.setPreview(null);
          void files.send(x.kind, x.picked);
        }} />
      {showing && p && (
        <Sheet visible title="پروفایل فرستاده‌شده" onClose={() => setShowing(false)} cancelLabel="بستن">
          <ListGroup>
            <ListRow title="نام" value={p.fullName} />
            <ListRow title="شهر" value={p.city} />
            <ListRow title="تخصص" value={list(p.topics)} />
            <ListRow title="سال‌های سابقه" value={p.years == null ? '—' : faDigits(p.years) + ' سال'} />
            <ListRow title="حداکثر استخر" value={faDigits(p.maxPonds)} />
            <ListRow title="حداکثر مزرعه" value={faDigits(p.maxFarms)} />
            <ListRow title="هزینه هر استخر در ماه" value={money(p.feeProposed ?? p.fee ?? 0) + ' تومان'} />
            <ListRow title="شبا" value={p.iban ?? '—'} />
          </ListGroup>
          {p.bio ? <AzText color="text2">{p.bio}</AzText> : null}
          <AzText variant="footnote" color="text2">تا پایان بررسی فقط خواندنی است.</AzText>
        </Sheet>
      )}
    </Page>
  );
}


/**
 * ش۴-۴ and ش۴-۵ on the desktop, in the signup's language (ش۴-۶): one centred column, the state in a card on top
 * with the three steps across it, then what was sent and what is waiting, side by side.
 */
function ReviewDesk({ data, fix, toFix, accepted, files, busy, pendingUpload, resubmit, exit, sheets }: {
  data: ConsultantData; fix: boolean; toFix: typeof DOCS; accepted: typeof DOCS; files: ReturnType<typeof useUploads>; busy: boolean;
  pendingUpload: boolean; resubmit: () => Promise<void>; exit?: () => void; sheets: React.ReactNode;
}) {
  const { c } = useAz();
  const p = data.profile;
  const steps = [
    { done: true, title: 'پروفایل فرستاده شد', sub: p?.submittedAt ? wdm(p.submittedAt) + '، ' + clock(p.submittedAt) : '' },
    { done: false, now: true, title: fix ? 'نیاز به اصلاح' : 'بررسی هویت و مدرک', sub: 'تیم آبزیار' },
    { done: false, title: 'در فهرست مشاوران', sub: 'بعد از تأیید' },
  ];
  const row = (label: string, value: string) => (
    <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 10, borderBottomWidth: 1, borderColor: c.border }}>
      <AzText variant="dBody" color="text2">{label}</AzText>
      <AzText variant="dBody" style={{ flexShrink: 1 }} align="left">{value}</AzText>
    </View>
  );
  const docRows = DOCS.map((d) => {
    const f = data.files.find((x) => x.kind === d.kind);
    if (!f) return null;
    const needs = f.status === 'fix';
    const u = files.uploads[d.kind];
    return (
      <ListRow key={d.kind} title={d.title.replace(' یا معرفی‌نامه', '')}
        subtitle={needs ? (u?.state === 'sending' ? 'در حال بارگذاری' : u?.state === 'failed' ? 'بارگذاری نشد | دوباره امتحان کنید' : 'بارگذاری دوباره') : f.status === 'accepted' ? 'پذیرفته شد' : 'در صف بررسی'}
        titleEnd={needs ? <StatusPill tone="warn" label="نیاز به اصلاح" icon={null} /> : undefined}
        lead={needs ? <PlusIcon size={20} color={c.accentText} /> : f.status === 'accepted' ? <CheckIcon size={20} color={c.ok} /> : <ClockIcon size={20} color={c.text2} />}
        chevron={needs} onPress={needs ? () => void files.choose(d.kind, true) : undefined} />
    );
  });
  return (
    <Page tabs={false}>
      <View style={{ width: '100%', maxWidth: 1040, alignSelf: 'center', gap: 20, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <AzText variant="dTitle1" accessibilityRole="header">پروفایل مشاور</AzText>
            <AzText variant="dBody" color="text2">{fix ? 'تیم آبزیار چند مورد را برای اصلاح برگردانده است.' : 'پروفایل شما فرستاده شده و تیم آبزیار آن را بررسی می‌کند.'}</AzText>
          </View>
          {exit ? <Button size="deskSm" kind="secondary" label="خروج" onPress={exit} /> : null}
        </View>

        <Card style={{ padding: 24 }} gap={22}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: fix ? c.fill2 : c.accentSoft }}>
              {fix ? <WarningIcon size={26} color={c.warnDot} weight="fill" /> : <HourglassIcon size={26} color={c.accentText} />}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <AzText variant="dTitle2">{fix ? (toFix.length > 1 ? faDigits(toFix.length) + ' مورد نیاز به اصلاح دارد' : 'یک مورد نیاز به اصلاح دارد') : 'پروفایل شما در حال بررسی است'}</AzText>
              <AzText variant="dBody" color="text2">{fix ? (p?.reviewNote ? 'از تیم آبزیار: ' + p.reviewNote : 'مدرک‌های علامت‌خورده را دوباره بارگذاری کنید.') : 'معمولاً تا ۲ روز کاری. نتیجه با پیامک و اعلان می‌رسد.'}</AzText>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            {steps.map((st, i) => (
              <View key={st.title} style={{ flex: 1, gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: st.done ? c.primary : st.now ? (fix ? c.fill1 : c.accentSoft) : c.fill2, borderWidth: st.now ? 1.5 : 0, borderColor: fix ? c.warnDot : c.accentText }}>
                    {st.done ? <CheckIcon size={15} color={c.onPrimary} weight="bold" /> : <AzText variant="dFootnote" weight={700} color={st.now ? (fix ? 'warn' : 'accentText') : 'text2'}>{faDigits(String(i + 1))}</AzText>}
                  </View>
                  {i < steps.length - 1 ? <View style={{ flex: 1, height: 2, marginHorizontal: 10, borderRadius: 1, backgroundColor: st.done ? c.primary : c.fill2 }} /> : null}
                </View>
                <View style={{ gap: 2, paddingEnd: 12 }}>
                  <AzText variant="dBodyStrong" color={st.done || st.now ? 'text' : 'text2'}>{st.title}</AzText>
                  <AzText variant="dFootnote" color="text2">{st.sub}</AzText>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 20, alignItems: 'flex-start' }}>
          <Card style={{ flex: 3, padding: 24 }} gap={4}>
            <AzText variant="dTitle3" style={{ marginBottom: 6 }}>پروفایل فرستاده‌شده</AzText>
            {p ? (
              <>
                {row('نام', p.fullName)}
                {row('شهر', p.city)}
                {row('تخصص', list(p.topics))}
                {row('سال‌های سابقه', p.years == null ? '—' : faDigits(p.years) + ' سال')}
                {row('ظرفیت', faDigits(p.maxPonds) + ' استخر از ' + faDigits(p.maxFarms) + ' مزرعه')}
                {row('هزینه هر استخر در ماه', money(p.feeProposed ?? p.fee ?? 0) + ' تومان')}
                {row('شبا', p.iban ?? '—')}
                {p.bio ? <AzText variant="dBody" color="text2" style={{ marginTop: 10 }}>{p.bio}</AzText> : null}
                <AzText variant="dFootnote" color="text3" style={{ marginTop: 10 }}>تا پایان بررسی فقط خواندنی است.</AzText>
              </>
            ) : null}
          </Card>
          <View style={{ flex: 2, gap: 20 }}>
            <Card style={{ padding: 24 }} gap={10}>
              <AzText variant="dTitle3">مدرک‌ها</AzText>
              <ListGroup>{docRows}</ListGroup>
              {fix ? (
                <View style={{ gap: 8, marginTop: 6 }}>
                  <Button size="desk" label="فرستادن دوباره برای بررسی" disabled={toFix.length > 0 || pendingUpload || busy} loading={busy} onPress={() => void resubmit()} />
                  <AzText variant="dFootnote" color="text2">بعد از بارگذاری مدرک‌های علامت‌خورده فعال می‌شود.</AzText>
                </View>
              ) : null}
            </Card>
            {!fix && data.invitedBy[0] ? (
              <Card style={{ padding: 24 }} gap={8}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <EnvelopeSimpleIcon size={22} color={c.accentText} />
                  <AzText variant="dTitle3">{data.invitedBy.length > 1 ? faDigits(data.invitedBy.length) + ' درخواست منتظر شماست' : 'یک درخواست منتظر شماست'}</AzText>
                </View>
                <AzText variant="dBody" color="text2">
                  {list(data.invitedBy.map((i) => (i.owner ? i.owner + '، ' : '') + i.farm)) + ' شما را دعوت کرده است. بعد از تأیید می‌توانید آن را ببینید و پاسخ دهید.'}
                </AzText>
              </Card>
            ) : null}
          </View>
        </View>
      </View>
      {sheets}
    </Page>
  );
}
