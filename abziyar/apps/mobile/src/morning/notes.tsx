import { useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import {
  AzText,
  Button,
  faDigits,
  InlineWarning,
  ListGroup,
  MotionModal,
  SectionHeader,
  Sheet,
  TextField,
  useAz, DESKTOP_MIN
} from '@abziyar/ui';
import { CameraIcon } from 'phosphor-react-native';
import type { OpResult, SyncOp } from '@abziyar/sync';
import { ApiError } from '@/utils/api';
import { useNet } from '@/sync/net';
import { keys, read, write } from './storage';
import { farmClock, measuredAt } from './model';
import { newId } from './use-round';

/** A photo kept on the device until the server has it (ک۴-۳ note 2). `data` is base64 without the data: prefix. */
type StoredPhoto = { id: string; noteId: string; opKey: string; mime: string; data: string; at: string; sent?: boolean; failed?: boolean };
export type Picked = { id: string; mime: string; data: string };
const MAX_SIDE = 1600;

const photoKey = (user: string, farm: string, noteId: string, id: string) => 'note-photo:' + user + ':' + farm + ':' + noteId + ':' + id;
const uri = (p: { mime: string; data: string }) => 'data:' + p.mime + ';base64,' + p.data;

/** Web: shrink a chosen file to at most 1600 on its long side, as JPEG. */
export async function fromFile(file: File): Promise<Picked | null> {
  if (!file.type.startsWith('image/')) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new window.Image();
      i.onload = () => ok(i);
      i.onerror = fail;
      i.src = url;
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.72).split(',')[1] ?? '';
    return data ? { id: newId(), mime: 'image/jpeg', data } : null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * The phone's own camera (ک۴-۳ note 2). On the web, the file picker (desktop: «انتخاب فایل», ک۴-۵ note 3), which phones
 * open on the camera. Returns null when the person backs out, 'unavailable' when this build has no camera module.
 */
export async function capture(): Promise<Picked | null | 'unavailable'> {
  if (Platform.OS === 'web') {
    return new Promise((done) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.setAttribute('capture', 'environment');
      input.onchange = () => {
        const file = input.files?.[0];
        if (file) void fromFile(file).then(done);
        else done(null);
      };
      input.oncancel = () => done(null);
      input.click();
    });
  }
  let picker: typeof import('expo-image-picker');
  try {
    // Only builds made after this module was added carry it; older ones say so instead of crashing.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    picker = require('expo-image-picker') as typeof import('expo-image-picker');
  } catch {
    return 'unavailable';
  }
  const options = { mediaTypes: ['images'] as ['images'], quality: 0.4, base64: true, exif: false };
  let result: Awaited<ReturnType<typeof picker.launchCameraAsync>>;
  try {
    const permission = await picker.requestCameraPermissionsAsync();
    if (!permission.granted) return 'unavailable';
    result = await picker.launchCameraAsync(options);
  } catch {
    // No camera (the simulator): the photo library instead.
    result = await picker.launchImageLibraryAsync(options);
  }
  const asset = result.canceled ? null : result.assets[0];
  if (!asset?.base64) return null;
  return { id: newId(), mime: asset.mimeType ?? 'image/jpeg', data: asset.base64 };
}

export function PhotoTile({ label, caption, image, icon, disabled, onPress }: {
  label: string; caption?: string; image?: string; icon?: boolean; disabled?: boolean; onPress: () => void;
}) {
  const { c } = useAz();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={({ pressed }) => ({
        width: 104, height: 84, borderRadius: 16, overflow: 'hidden', opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
        backgroundColor: image ? c.fill2 : c.fill1, boxShadow: 'inset 0 0 0 1.5px ' + c.controlLine,
        alignItems: 'center', justifyContent: 'center', gap: 4,
      })}>
      {image && <Image source={{ uri: image }} resizeMode="cover" style={{ position: 'absolute', inset: 0, opacity: 0.35 }} />}
      {icon && <CameraIcon size={24} color={c.accentText} />}
      <AzText variant="footnote" color="text2" style={{ fontSize: 13, lineHeight: 18 }}>{label}</AzText>
      {!!caption && <AzText variant="caption" color="text2">{caption}</AzText>}
    </Pressable>
  );
}

/** Before saving, a photo opens large with «حذف عکس» and «عکس دوباره» (ک۴-۳ note 2). */
function PhotoView({ photo, n, wide, onRetake, onRemove, onClose }: {
  photo: Picked | null; n: number; wide: boolean; onRetake: () => void; onRemove: () => void; onClose: () => void;
}) {
  const { c, shadow } = useAz();
  const body = photo && (
    <>
      <Image source={{ uri: uri(photo) }} resizeMode="contain" style={{ width: '100%', height: wide ? 360 : 300, borderRadius: 16, backgroundColor: c.fill1 }} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={wide ? undefined : { flex: 1 }}><Button label="عکس دوباره" kind="secondary" full size={wide ? 'desk' : 'lg'} onPress={onRetake} /></View>
        <View style={wide ? undefined : { flex: 1 }}><Button label="حذف عکس" kind="destructive" full size={wide ? 'desk' : 'lg'} onPress={onRemove} /></View>
      </View>
    </>
  );
  if (wide) return (
    <MotionModal visible={!!photo} maxWidth={560} onClose={onClose}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
        <AzText variant="dTitle2">{'عکس ' + faDigits(n)}</AzText>
        {body}
      </View>
    </MotionModal>
  );
  return (
    <Sheet visible={!!photo} title={'عکس ' + faDigits(n)} cancelLabel="بستن" height={460} onClose={onClose}>
      {body ?? <View />}
    </Sheet>
  );
}

type NotePond = { id: string; label: string; cycleId: string };

/** Board ک۴-۳: a note with photos from the pond page; on desktop the same window, photos by file or by dropping them on it. */
export function PondNote({ pond, user, farm, day, timeZone, onSave, onClose }: {
  pond: NotePond; user: string; farm: string; day: string; timeZone: string;
  onSave: (op: SyncOp) => Promise<void>; onClose: () => void;
}) {
  const wide = useWindowDimensions().width >= DESKTOP_MIN;
  const { c, shadow } = useAz();
  const net = useNet();
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<Picked[]>([]);
  const [viewing, setViewing] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const lock = useRef(false);
  const drop = useRef<unknown>(null);
  const title = 'یادداشت استخر ' + faDigits(pond.label);
  const valid = text.trim().length > 0;
  const dirty = text.trim() !== '' || photos.length > 0;
  const caption = 'بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند';

  async function take(replace?: number) {
    setError('');
    const picked = await capture();
    if (picked === 'unavailable') {
      setError('دسترسی به دوربین نیست. یادداشت بدون عکس ثبت می‌شود.');
      return;
    }
    if (!picked) return;
    setPhotos((list) => replace == null ? [...list, picked] : list.map((p, i) => (i === replace ? picked : p)));
    setViewing(null);
  }

  // ک۴-۵ note 3: on desktop a photo can also be dropped on the window.
  useEffect(() => {
    if (!wide || Platform.OS !== 'web') return;
    const node = drop.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const over = (e: DragEvent) => { e.preventDefault(); setDragging(true); };
    const leave = () => setDragging(false);
    const dropped = (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const files = [...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith('image/'));
      void Promise.all(files.map(fromFile)).then((list) =>
        setPhotos((p) => [...p, ...list.filter((x): x is Picked => !!x)]));
    };
    node.addEventListener('dragover', over);
    node.addEventListener('dragleave', leave);
    node.addEventListener('drop', dropped);
    return () => {
      node.removeEventListener('dragover', over);
      node.removeEventListener('dragleave', leave);
      node.removeEventListener('drop', dropped);
    };
  }, [wide]);

  async function save() {
    if (!valid || lock.current) return;
    const at = measuredAt(day, farmClock(timeZone).time, timeZone);
    if (!at) return setError('ساعت را درست کنید؛ نمی‌شود بعد از الان باشد.');
    lock.current = true;
    setBusy(true);
    const opId = newId(), noteId = newId();
    try {
      await onSave({
        kind: 'create', entity: 'pond_notes', opId, recordId: noteId, occurredAt: at,
        data: { pondId: pond.id, cycleId: pond.cycleId, localDate: day, body: text.trim() },
      });
    } catch {
      setError('ثبت نشد. شاید روز بسته شده یا حافظهٔ گوشی پر است. دوباره امتحان کنید.');
      lock.current = false;
      setBusy(false);
      return;
    }
    // Note 3: the note never waits for its photos; they follow it on their own.
    const opKey = 'pond-op:' + user + ':' + farm + ':' + day + ':' + opId;
    for (const p of photos)
      await write(photoKey(user, farm, noteId, p.id), { ...p, noteId, opKey, at } satisfies StoredPhoto).catch(() => {});
    lock.current = false;
    setBusy(false);
    onClose();
  }

  const label = photos.length ? 'ثبت یادداشت و ' + faDigits(photos.length) + ' عکس' : 'ثبت یادداشت';
  const submit = <Button label={label} full={!wide} size={wide ? 'desk' : 'lg'} disabled={!valid || busy} loading={busy} onPress={() => void save()} />;
  const content = (
    <>
      <TextField label="یادداشت" multiline multilineHeight={96} desk={wide} autoFocus value={text} onChangeText={setText} maxLength={1000} />
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <PhotoTile label={wide ? 'انتخاب عکس' : 'عکس گرفتن'} icon disabled={net.lowStorage} onPress={() => void take()} />
        {photos.map((p, i) => (
          <PhotoTile key={p.id} label={'عکس ' + faDigits(i + 1)} caption="لمس: دیدن یا حذف" image={uri(p)} onPress={() => setViewing(i)} />
        ))}
      </View>
      {net.lowStorage && <InlineWarning>فضای گوشی کم است؛ عکس گرفته نمی‌شود ولی یادداشت ذخیره می‌شود.</InlineWarning>}
      {wide && !net.lowStorage && <AzText variant="footnote" color="text2">عکس را می‌توانید روی همین پنجره بکشید.</AzText>}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <View style={{ flexGrow: 1 }} />
      {wide ? (
        <>
          <AzText variant="footnote" color="text2">{caption}</AzText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {submit}
            <Button label="انصراف" kind="secondary" size="desk" onPress={() => { if (!lock.current) onClose(); }} />
          </View>
        </>
      ) : (
        <View style={{ gap: 6 }}>
          <AzText variant="footnote" color="text2" align="center">{caption}</AzText>
          {submit}
        </View>
      )}
    </>
  );
  const close = () => { if (!lock.current) onClose(); };
  return (
    <>
      {wide ? (
        <MotionModal visible={viewing == null} maxWidth={520} onClose={close} keepOpen={dirty}>
          <View ref={drop as never} style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'],
            outlineStyle: dragging ? 'dashed' : undefined, outlineWidth: dragging ? 2 : 0, outlineColor: c.focus } as object}>
            <AzText variant="dTitle2">{title}</AzText>
            {content}
          </View>
        </MotionModal>
      ) : (
        <Sheet visible={viewing == null} title={title} cancelLabel="انصراف" height={540} onClose={close} keepOpen={dirty}>
          {content}
        </Sheet>
      )}
      <PhotoView photo={viewing == null ? null : photos[viewing] ?? null} n={(viewing ?? 0) + 1} wide={wide}
        onClose={() => setViewing(null)} onRetake={() => void take(viewing ?? undefined)}
        onRemove={() => { setPhotos((l) => l.filter((_, i) => i !== viewing)); setViewing(null); }} />
    </>
  );
}

type LocalOp = { op: SyncOp; result?: OpResult };

/** Sends the photos whose notes the server already has, oldest first. Called with the other pending records. */
export async function sendNotePhotos(user: string, farm: string, authed: <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>) {
  for (const key of (await keys('note-photo:' + user + ':' + farm + ':')).sort()) {
    const p = await read<StoredPhoto>(key);
    if (!p || p.sent || p.failed) continue;
    const note = await read<LocalOp>(p.opKey);
    if (!note?.result) continue;
    if (note.result.status !== 'applied') {
      await write(key, { ...p, data: '', failed: true });
      continue;
    }
    try {
      await authed('/me/farms/' + farm + '/notes/' + p.noteId + '/photos/' + p.id, { method: 'PUT', body: { mime: p.mime, data: p.data } });
      // Sent: the server's copy is the one shown from now on.
      await write(key, { ...p, data: '', sent: true });
    } catch (e) {
      if (e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 409 && e.status !== 401) await write(key, { ...p, data: '', failed: true });
      else break;
    }
  }
}

/** Photos still on this device, for «وضعیت ارسال» (ک۸-۱). */
export async function pendingPhotos(user: string, farm: string) {
  const out: StoredPhoto[] = [];
  for (const key of await keys('note-photo:' + user + ':' + farm + ':')) {
    const p = await read<StoredPhoto>(key);
    if (p && !p.sent && !p.failed) out.push(p);
  }
  return out;
}

type ServerNote = { id: string; body: string; at: string; actor: string | null; mine: boolean; photos: string[] };
type ShownNote = { id: string; body: string; at: string; actor: string | null; queued: boolean; photos: { id: string; image?: string; status: string }[] };

function NotePhoto({ farm, photo, authed }: { farm: string; photo: ShownNote['photos'][number]; authed: <T>(path: string) => Promise<T> }) {
  const { c } = useAz();
  const [image, setImage] = useState(photo.image);
  useEffect(() => {
    if (image) return;
    let alive = true;
    authed<{ mime: string; data: string }>('/me/farms/' + farm + '/photos/' + photo.id)
      .then((p) => { if (alive) setImage(uri(p)); }).catch(() => {});
    return () => { alive = false; };
  }, [farm, photo.id, image, authed]);
  return (
    <View style={{ width: 72, height: 56, borderRadius: 12, overflow: 'hidden', backgroundColor: c.fill1, justifyContent: 'flex-end' }}>
      {image && <Image source={{ uri: image }} resizeMode="cover" style={{ position: 'absolute', inset: 0 }} />}
      {!!photo.status && (
        <View style={{ backgroundColor: c.raised, opacity: 0.9, paddingHorizontal: 4 }}>
          <AzText variant="caption" color="text2" align="center">{photo.status}</AzText>
        </View>
      )}
    </View>
  );
}

/**
 * The pond's notes, newest first (ک۴-۳ note 1): the farm's and, later, its advisor's. A photo carries its own sending
 * status (note 2) until the server has it.
 */
export function PondNotes({ user, farm, pondId, timeZone, authed, refresh }: {
  user: string; farm: string; pondId: string; timeZone: string; refresh: number;
  authed: <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>;
}) {
  const [notes, setNotes] = useState<ShownNote[] | null>(null);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const local: ShownNote[] = [];
      const photos = new Map<string, StoredPhoto[]>();
      for (const key of await keys('note-photo:' + user + ':' + farm + ':')) {
        const p = await read<StoredPhoto>(key);
        if (p) photos.set(p.noteId, [...(photos.get(p.noteId) ?? []), p]);
      }
      for (const key of await keys('pond-op:' + user + ':' + farm + ':')) {
        const r = await read<LocalOp>(key);
        if (r?.op.kind !== 'create' || r.op.entity !== 'pond_notes' || r.op.data.pondId !== pondId) continue;
        if (r.result?.status === 'applied') continue;
        local.push({ id: r.op.recordId, body: String(r.op.data.body), at: r.op.occurredAt ?? '', actor: null,
          queued: true, photos: (photos.get(r.op.recordId) ?? []).map((p) => ({ id: p.id, image: p.data ? uri(p) : undefined, status: 'هنوز فرستاده نشده' })) });
      }
      let server: ServerNote[] = [];
      try {
        server = (await authed<{ notes: ServerNote[] }>('/me/farms/' + farm + '/ponds/' + pondId + '/notes')).notes;
      } catch { /* offline: what this device holds */ }
      const shown = new Set(server.map((n) => n.id));
      const all = [...local.filter((n) => !shown.has(n.id)), ...server.map((n): ShownNote => {
        const mine = photos.get(n.id) ?? [];
        const queued = mine.filter((p) => !p.sent && !p.failed && !n.photos.includes(p.id));
        return { id: n.id, body: n.body, at: n.at, actor: n.actor, queued: false, photos: [
          ...n.photos.map((id) => ({ id, status: '' })),
          ...queued.map((p) => ({ id: p.id, image: p.data ? uri(p) : undefined, status: 'هنوز فرستاده نشده' })),
        ] };
      })].sort((a, b) => b.at.localeCompare(a.at));
      if (alive) setNotes(all);
    })();
    return () => { alive = false; };
  }, [user, farm, pondId, refresh, authed]);
  if (!notes?.length) return null;
  const when = (at: string) => {
    if (!at) return '';
    const d = new Date(at);
    const today = farmClock(timeZone).day === new Intl.DateTimeFormat('en-CA', { timeZone }).format(d);
    const time = new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', timeZone }).format(d);
    return today ? 'امروز ' + time : new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone }).format(d) + '، ' + time;
  };
  return (
    <>
      <SectionHeader title="یادداشت‌ها" />
      <ListGroup>
        {notes.map((n) => (
          <View key={n.id} style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}>
            <AzText variant="body">{n.body}</AzText>
            {!!n.photos.length && (
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {n.photos.map((p) => <NotePhoto key={p.id} farm={farm} photo={p} authed={authed} />)}
              </View>
            )}
            <AzText variant="footnote" color="text2">
              {[n.actor, when(n.at), n.queued && 'هنوز فرستاده نشده'].filter(Boolean).join(' | ')}
            </AzText>
          </View>
        ))}
      </ListGroup>
    </>
  );
}
