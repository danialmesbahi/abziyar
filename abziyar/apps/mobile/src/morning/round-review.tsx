import { AzText, Button, MotionModal, StatusPill, faDigits, formatNumber, useAz } from '@abziyar/ui';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View, type ViewStyle } from 'react-native';
import { needsReceipt } from './delivery';
import { pondTitle, reading, reasonLabel, type Field, type Pond, type Round } from './model';

/** Board `.p-table .trsub`: 12 / 18, text-3, 4 under the cells. */
const trsub = { lineHeight: 18 };

/** «دیروز» when the earlier reading is from the day before, as in board ک۲-۹. */
function previousAge(pond: Pond, field: Field, day: string) {
  const from = pond.previous?.[field === 'oxygen' ? 'oxygenDay' : 'tempDay'] ?? pond.previous?.day;
  return from && Math.round((Date.parse(day) - Date.parse(from)) / 86400000) === 1 ? 'دیروز' : 'قبلی';
}

export const rejection = {
  day_closed: 'ثبت این روز بسته شده است.',
  invalid_data: 'اطلاعات ردیف معتبر نیست.',
  not_allowed: 'اجازه ثبت ندارید.',
  not_found: 'ثبت پیدا نشد.',
  already_exists: 'این ثبت قبلاً رسیده است.',
  duplicate_slot: 'برای این نوبت ثبت دیگری وجود دارد.',
  after_submission: 'ساعت اندازه‌گیری بعد از زمان ثبت است.',
  round_mismatch: 'این ردیف با دور جاری همخوانی ندارد.',
  before_stocking: 'زمان اندازه‌گیری پیش از شروع دوره است.',
  cycle_closed: 'دوره بسته شده است.',
  edit_window_passed: 'مهلت اصلاح گذشته است.',
  unknown_pond_or_cycle: 'استخر یا دوره در دسترس نیست.',
  cycle_open: 'این استخر دورهٔ باز دارد.',
  clock_ahead: 'ساعت گوشی جلوتر از ساعت واقعی است. ساعت گوشی را درست کنید و دوباره بفرستید.',
} satisfies Record<import('@abziyar/sync').RejectReason, string>;
const columns = ['استخر', 'اکسیژن', 'دما', 'ساعت', 'وضعیت'];
const cellStyles: ViewStyle[] = [40, 100, 44, 40].map((width) => ({
  flexBasis: width,
  flexShrink: 1,
  minWidth: 28,
}));
cellStyles.push({ flexGrow: 1, flexBasis: 48 });

export function RoundReview({
  ponds,
  round,
  epoch,
  timeZone,
  onSelect,
  allowLate = false,
}: {
  ponds: Pond[];
  round: Round;
  epoch?: string;
  timeZone: string;
  onSelect: (pond: Pond) => void;
  allowLate?: boolean;
}) {
  const { c, shadow } = useAz();
  const time = (instant: string) =>
    new Intl.DateTimeFormat('fa-IR', { timeZone, hour: 'numeric', minute: '2-digit' }).format(
      new Date(instant),
    );
  return (
    <View
      style={{ borderRadius: 18, overflow: 'hidden', backgroundColor: c.surface, boxShadow: shadow['1'] }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 6,
          paddingHorizontal: 14,
          paddingVertical: 9,
        }}
      >
        {columns.map((name, i) => (
          <AzText key={name} variant="caption" weight={600} color="text3" style={cellStyles[i]}>
            {name}
          </AzText>
        ))}
      </View>
      {ponds.map((pond) => {
        const row = round.rows[pond.id],
          form = row?.form;
        const editable = !round.submitted || row?.receipt?.status === 'rejected' || (!row && allowLate);
        const status = !row
          ? 'مانده'
          : row.op
            ? needsReceipt(row, epoch)
              ? 'در انتظار رسید'
              : row.receipt?.status === 'applied'
                ? form?.reason
                  ? 'ثبت شد | اندازه‌گیری نشد'
                  : 'ثبت شد'
                : 'پذیرفته نشد'
            : form?.reason
              ? 'اندازه‌گیری نشد'
              : 'وارد شد';
        // Morning extras (pond-entry): shown so the expert checks them before the round is sent.
        const extra = [
          form?.lossKg?.trim() ? 'تلفات ' + formatNumber(reading(form.lossKg), { decimals: 1 }) + ' کیلو' : '',
          form?.bioG?.trim() ? 'بیومتری ' + formatNumber(reading(form.bioG), { decimals: 2 }) + ' گرم' : '',
        ].filter(Boolean).join(' | ');
        const values = [
          faDigits(pond.label),
          form?.oxygen ? formatNumber(reading(form.oxygen), { decimals: 1 }) : '—',
          form?.temp ? formatNumber(reading(form.temp), { decimals: 1 }) : '—',
          // Board ک۲-۹ writes «۶:۱۰», without the leading zero.
          form?.time ? faDigits(form.time.replace(/^0(?=\d:)/, '')) : '—',
          extra ? status + ' | ' + extra : status,
        ];
        return (
          <Pressable
            key={pond.id}
            accessibilityRole={editable ? 'button' : undefined}
            disabled={!editable}
            accessibilityLabel={pondTitle(pond.label) + '، ' + values.slice(1).join('، ')}
            onPress={() => onSelect(pond)}
            style={{
              gap: 4,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderTopWidth: 1,
              borderColor: c.border,
              minHeight: 44,
            }}
          >
            {/* The board's «بحرانی» pill carries an icon, which raises its text line to 26.5. */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: row?.critical ? 26.5 : undefined }}>
              {values.map((v, i) => (
                <View
                  key={columns[i]}
                  style={[
                    cellStyles[i],
                    // Board `.cells span`: the value and its pill share one text line (baseline), 15 / 22.5.
                    { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 4 },
                  ]}
                >
                  <AzText variant="subhead" style={{ lineHeight: 22.5 }}>{v}</AzText>
                  {i === 1 && row?.critical && <StatusPill tone="crit" label="بحرانی" />}
                  {((i === 1 && !!form?.confirmed.oxygen) || (i === 2 && !!form?.confirmed.temp)) && (
                    <StatusPill tone="warn" label="غیرعادی" icon={null} />
                  )}
                </View>
              ))}
            </View>
            {row?.critical && (
              <AzText variant="caption" weight={400} color="text3" style={trsub}>
                {row.actionAt ? 'هواده روشن شد ' + time(row.actionAt) : 'اقدام هنوز ثبت نشده'}
              </AzText>
            )}
            {form?.reason && (
              <AzText variant="caption" weight={400} color="text3" style={trsub}>
                {reasonLabel[form.reason] + (form.note ? ' | ' + form.note : '')}
              </AzText>
            )}
            {Object.entries(form?.confirmed ?? {}).map(([field, value]) => (
              <AzText key={field} variant="caption" weight={400} color="text3" style={trsub}>
                {(Object.keys(form?.confirmed ?? {}).length > 1
                  ? field === 'oxygen'
                    ? 'اکسیژن | '
                    : 'دما | '
                  : '') +
                  (value.previous == null ? '' : previousAge(pond, field as Field, round.day) + ' ' + formatNumber(value.previous, { decimals: 1 }) + ' | ') +
                  'با «درست است» پذیرفته شد'}
              </AzText>
            ))}
            {row?.receipt?.status === 'rejected' && (
              <AzText variant="caption" weight={400} color="crit" style={trsub}>
                {rejection[row.receipt.reason]}
              </AzText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function ReviewFrame({
  dialog,
  title,
  onClose,
  children,
}: {
  dialog: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { c, shadow } = useAz();
  if (!dialog) return <>{children}</>;
  return (
    <MotionModal visible maxWidth={640} onClose={onClose}>
      <ScrollView
        testID="desktop-round-review"
        style={{ backgroundColor: c.raised, borderRadius: 24, boxShadow: shadow['3'], flexShrink: 1 }}
        contentContainerStyle={{ padding: 24, gap: 12 }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AzText variant="dTitle2" accessibilityRole="header">
            {title}
          </AzText>
          <Button size="desk" kind="plain" label="بستن" onPress={onClose} />
        </View>
        {children}
      </ScrollView>
    </MotionModal>
  );
}
