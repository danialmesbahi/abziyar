import { AzText, StatusPill, faDigits, formatNumber, useAz } from '@abziyar/ui';
import { Pressable, View, type ViewStyle } from 'react-native';
import { needsReceipt } from './delivery';
import { reading, reasonLabel, type Pond, type Round } from './model';

const rejection = {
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
}: {
  ponds: Pond[];
  round: Round;
  epoch?: string;
  timeZone: string;
  onSelect: (pond: Pond) => void;
}) {
  const { c, shadow } = useAz();
  const time = (instant: string) =>
    new Intl.DateTimeFormat('fa-IR', { timeZone, hour: '2-digit', minute: '2-digit' }).format(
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
        const editable = !round.submitted || row?.receipt?.status === 'rejected';
        const status = !row
          ? 'مانده'
          : row.op
            ? needsReceipt(row, epoch)
              ? 'در انتظار رسید'
              : row.receipt?.status === 'applied'
                ? 'رسید'
                : 'نیاز به اصلاح'
            : form?.reason
              ? 'اندازه‌گیری نشد'
              : 'وارد شد';
        const values = [
          faDigits(pond.label),
          form?.oxygen ? formatNumber(reading(form.oxygen), { decimals: 1 }) : '—',
          form?.temp ? formatNumber(reading(form.temp), { decimals: 1 }) : '—',
          form?.time ? faDigits(form.time) : '—',
          status,
        ];
        return (
          <Pressable
            key={pond.id}
            accessibilityRole={editable ? 'button' : undefined}
            disabled={!editable}
            accessibilityLabel={'استخر ' + faDigits(pond.label) + '، ' + values.slice(1).join('، ')}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {values.map((v, i) => (
                <View
                  key={columns[i]}
                  style={[
                    cellStyles[i],
                    { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
                  ]}
                >
                  <AzText variant="subhead">{v}</AzText>
                  {i === 1 && row?.critical && <StatusPill tone="crit" label="بحرانی" />}
                  {i === 1 && !!Object.keys(form?.confirmed ?? {}).length && (
                    <StatusPill tone="warn" label="غیرعادی" />
                  )}
                </View>
              ))}
            </View>
            {row?.critical && (
              <AzText variant="footnote" color="crit" weight={700}>
                بحرانی{row.actionAt ? ' | هواده روشن شد ' + time(row.actionAt) : ''}
              </AzText>
            )}
            {form?.reason && (
              <AzText variant="footnote" color="text2">
                {reasonLabel[form.reason] + (form.note ? ' | ' + form.note : '')}
              </AzText>
            )}
            {Object.entries(form?.confirmed ?? {}).map(([field, value]) => (
              <AzText key={field} variant="footnote" color="warn">
                {'غیرعادی | تأیید ' +
                  (field === 'oxygen' ? 'اکسیژن' : 'دما') +
                  ' ' +
                  formatNumber(value.value) +
                  (value.previous == null ? '' : ' | قبلی ' + formatNumber(value.previous)) +
                  ' | ' +
                  time(value.at)}
              </AzText>
            ))}
            {row?.receipt?.status === 'rejected' && (
              <AzText variant="footnote" color="crit">
                {rejection[row.receipt.reason]}
              </AzText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
