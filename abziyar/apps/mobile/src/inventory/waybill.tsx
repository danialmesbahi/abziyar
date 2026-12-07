import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { AzText, useAz } from '@abziyar/ui';
import { capture, fromFile, PhotoTile, type Picked } from '@/morning/notes';
import { keys, read, write } from '@/morning/storage';
import { newId } from '@/morning/use-round';
import { ApiError } from '@/utils/api';

export type Waybill = Picked & { name?: string };

async function fromAny(file: File): Promise<Waybill | null> {
  if (file.type === 'application/pdf') {
    if (file.size > 6_000_000) return null;
    const data = await new Promise<string>((done) => {
      const reader = new FileReader();
      reader.onload = () => done(String(reader.result).split(',')[1] ?? '');
      reader.onerror = () => done('');
      reader.readAsDataURL(file);
    });
    return data ? { id: newId(), mime: 'application/pdf', data, name: file.name } : null;
  }
  const photo = await fromFile(file);
  return photo && { ...photo, name: file.name };
}

/** ب۱-۲ «عکس بارنامه» (the camera), ب۱-۳ a photo or a PDF chosen on the computer. */
export async function pick(desk: boolean): Promise<Waybill | null | 'unavailable'> {
  if (Platform.OS !== 'web' || !desk) return capture();
  return new Promise((done) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,application/pdf';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) void fromAny(file).then(done);
      else done(null);
    };
    input.oncancel = () => done(null);
    input.click();
  });
}

/** The waybill of a delivery: a photo tile on the phone, a drop box on the desktop. Optional; saving never waits. */
export function WaybillInput({ desk, value, onChange }: { desk: boolean; value: Waybill | null; onChange: (w: Waybill | null) => void }) {
  const { c } = useAz();
  const [note, setNote] = useState('');
  const box = useRef<unknown>(null);
  const [over, setOver] = useState(false);
  async function choose() {
    const got = await pick(desk);
    if (got === 'unavailable') setNote('دوربین در این نسخه در دسترس نیست.');
    else if (got) {
      setNote('');
      onChange(got);
    }
  }
  useEffect(() => {
    if (Platform.OS !== 'web' || !desk) return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const enter = (e: DragEvent) => {
      e.preventDefault();
      setOver(true);
    };
    const leave = () => setOver(false);
    const drop = (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) void fromAny(file).then((w) => (w ? onChange(w) : setNote('فقط عکس یا PDF تا ۶ مگابایت.')));
    };
    el.addEventListener('dragover', enter);
    el.addEventListener('dragleave', leave);
    el.addEventListener('drop', drop);
    return () => {
      el.removeEventListener('dragover', enter);
      el.removeEventListener('dragleave', leave);
      el.removeEventListener('drop', drop);
    };
  }, [desk, onChange]);
  if (desk)
    return (
      <View style={{ gap: 6 }}>
        <Pressable
          ref={box as never}
          accessibilityRole="button"
          accessibilityLabel="بارنامه، اختیاری"
          onPress={() => void (value ? onChange(null) : choose())}
          style={({ hovered }: { hovered?: boolean }) => ({
            minHeight: 72, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
            backgroundColor: over || hovered ? c.fill2 : c.fill1, boxShadow: `inset 0 0 0 1.5px ${over ? c.focus : c.controlLine}`,
          })}
        >
          <AzText variant="dTable" color="text2" align="center">
            {value ? (value.name ?? 'بارنامه') + ' پیوست شد | برای برداشتن بزنید' : 'بارنامه را این‌جا بکشید یا فایل را انتخاب کنید | اختیاری'}
          </AzText>
        </Pressable>
        {!!note && <AzText variant="footnote" color="text2">{note}</AzText>}
      </View>
    );
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <PhotoTile
          label={value ? 'بارنامه گرفته شد' : 'عکس بارنامه'}
          image={value && value.mime.startsWith('image/') ? 'data:' + value.mime + ';base64,' + value.data : undefined}
          icon
          onPress={() => void choose()}
        />
        <AzText variant="subhead" color="text2">{value ? 'برای عکس دوباره بزنید' : 'اختیاری'}</AzText>
        {value && (
          <Pressable accessibilityRole="button" onPress={() => onChange(null)}>
            <AzText variant="subhead" color="crit">حذف</AzText>
          </Pressable>
        )}
      </View>
      {!!note && <AzText variant="footnote" color="text2">{note}</AzText>}
    </View>
  );
}

/** Keeps a delivery's waybill on the device until the delivery itself has reached the server. */
export const queueWaybill = (scope: string, entryId: string, w: Waybill) => write(scope + ':waybill:' + entryId, w);

export async function sendWaybills(scope: string, endpoint: string, authed: <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>) {
  for (const key of await keys(scope + ':waybill:')) {
    const w = await read<Waybill>(key);
    const entryId = key.slice((scope + ':waybill:').length);
    if (!w) continue;
    try {
      await authed(endpoint + '/entries/' + entryId + '/waybill/' + w.id, { method: 'PUT', body: { mime: w.mime, data: w.data } });
      await write(key, null);
    } catch (e) {
      // Still on its way (409) or offline: the next refresh tries again. A refused file is dropped.
      if (e instanceof ApiError && [400, 403, 413].includes(e.status)) await write(key, null);
      else if (!(e instanceof ApiError) || e.status !== 409) return;
    }
  }
}
