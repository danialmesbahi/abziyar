import { View } from 'react-native';
import { AzText, formatNumber, StatTile } from '@abziyar/ui';
import type { DirectoryPond } from './model';
import { harvestStale } from './cycle-forms';

export const survivalMethodName = {
  cast_net: 'تور پرتابی',
  harvest_count: 'شمارش برداشت',
  estimate: 'تخمین',
};

/**
 * The pond's mean weight and biomass. Survival is not entered any more (Mahdi, 2026-12-09): the server works biomass
 * and survival out from stocking, the losses weighed in kg, harvests and transfers, so every kilo lost or harvested
 * comes off the biomass by itself.
 */
export function PondSurvival({ pond, day, wide, summary = false }: {
  pond: DirectoryPond;
  day: string;
  wide: boolean;
  access?: unknown;
  summary?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const stale = harvestStale(pond);
  const biomass = pond.biomassKg;
  const reason = !pond.sample ? 'بیومتری ثبت نشده' : 'اطلاعات برداشت و انتقال دوره کامل نیست';
  const biomassTile = stale ? (
    <StatTile label="بیومس" value="نیاز به بیومتری تازه" unavailable desk={!summary && wide} />
  ) : biomass != null ? (
    <StatTile label="بیومس" value={formatNumber(biomass) + ' کیلوگرم'} tag="تخمینی" desk={!summary && wide}
      sub={pond.survivalPct != null ? 'بازماندگی ' + formatNumber(Math.round(pond.survivalPct)) + '٪' : undefined} />
  ) : (
    <StatTile label="بیومس" value="قابل محاسبه نیست" sub={reason} unavailable desk={!summary && wide} />
  );
  const lost = pond.lostKg ? 'تلفات کل دوره ' + formatNumber(pond.lostKg, { decimals: Number.isInteger(pond.lostKg) ? 0 : 1 }) + ' کیلو، خودکار از بیومس کم شد' : null;
  return (
    <>
      {summary ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatTile
            label="میانگین وزن"
            value={pond.sample ? formatNumber(pond.sample.weight, { decimals: 1 }) + ' گرم' : 'قابل محاسبه نیست'}
            unavailable={!pond.sample}
            sub={
              pond.sample && stale
                ? 'پیش از برداشت'
                : pond.sample
                  ? 'بیومتری ' + (pond.sample.day === day ? 'امروز' : formatNumber((Date.parse(day) - Date.parse(pond.sample.day)) / 86400000) + ' روز پیش')
                  : 'بیومتری ثبت نشده'
            }
          />
          {biomassTile}
        </View>
      ) : biomassTile}
      {lost && <AzText variant="footnote" color="text2">{lost}</AzText>}
    </>
  );
}
