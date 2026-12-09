import { useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { AzText, Button, faDigits, formatNumber, InlineWarning, MotionModal, NumberField, parseNumber, Sheet, useAz, DESKTOP_MIN } from '@abziyar/ui';
import type { CriticalNotice } from './critical-delivery';
import { farmClock, measuredAt } from './model';

/**
 * «اندازه‌گیری دوباره» after a critical oxygen alert (پ-۴ note 2). No board draws this form, so it is the oxygen
 * field of the round's entry on its own: one number, the time is now, and a reading at or above the threshold
 * closes the alert.
 */
export function RecheckForm({
  notice,
  pond,
  day,
  timeZone,
  onSave,
  onClose,
}: {
  notice: CriticalNotice;
  pond: string;
  day: string;
  timeZone: string;
  onSave: (at: string, oxygen: number) => Promise<void>;
  onClose: () => void;
}) {
  const wide = useWindowDimensions().width >= DESKTOP_MIN;
  const { c, shadow } = useAz();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const number = parseNumber(value);
  const valid = Number.isFinite(number) && number >= 0 && number <= 20;
  const clock = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date(at));
  const last = notice.rechecks?.at(-1);
  const title = 'اندازه‌گیری دوباره استخر ' + faDigits(pond);
  const helper = [
    (last ? 'قبلی ' + formatNumber(last.oxygen, { decimals: 1 }) + ' ساعت ' + clock(last.at) : 'هشدار ' + formatNumber(notice.oxygen, { decimals: 1 }) + ' ساعت ' + clock(notice.occurredAt)),
    'آستانه ' + formatNumber(notice.threshold, { decimals: 1 }),
  ];
  async function save() {
    if (!valid || lock.current) return;
    const at = measuredAt(day, farmClock(timeZone).time, timeZone);
    if (!at) return setError('ساعت را درست کنید؛ نمی‌شود بعد از الان باشد.');
    lock.current = true;
    setBusy(true);
    try {
      await onSave(at, number);
      onClose();
    } catch {
      setError('ثبت نشد. شاید حافظهٔ گوشی پر است. دوباره امتحان کنید.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const content = (
    <>
      <NumberField
        autoFocus
        label="اکسیژن آب"
        unit="میلی‌گرم در لیتر"
        unitInLabel
        big={!wide}
        desk={wide}
        decimals={1}
        value={value}
        onChangeValue={setValue}
        onSubmitEditing={() => void save()}
        helper={wide ? helper.join(' | ') : helper}
        error={value && !valid ? 'اکسیژن بیشتر از ۲۰ نمی‌شود. عدد را دوباره بزنید.' : undefined}
      />
      <AzText variant="footnote" color="text2">
        {valid && number >= notice.threshold
          ? 'از حد هشدار بالاتر است. با ثبت، هشدار تمام می‌شود.'
          : 'تا اکسیژن از حد هشدار بالاتر نرود، هشدار می‌ماند. ۳۰ دقیقه بعد دوباره اندازه بگیرید.'}
      </AzText>
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <View style={{ flexGrow: 1 }} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          label={valid ? 'ثبت ' + formatNumber(number, { decimals: 1 }) : 'ثبت اندازه‌گیری'}
          full={!wide}
          size={wide ? 'desk' : 'lg'}
          disabled={!valid || busy}
          loading={busy}
          onPress={() => void save()}
        />
        {wide && <Button label="انصراف" kind="secondary" size="desk" onPress={onClose} />}
      </View>
    </>
  );
  return wide ? (
    <MotionModal visible maxWidth={520} onClose={onClose} keepOpen={value.trim() !== ''}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
        <AzText variant="dTitle2">{title}</AzText>
        {content}
      </View>
    </MotionModal>
  ) : (
    <Sheet visible title={title} cancelLabel="انصراف" height={380} onClose={onClose} keepOpen={value.trim() !== ''}>
      {content}
    </Sheet>
  );
}
