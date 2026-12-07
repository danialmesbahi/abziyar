import { AzText, Chip, ListGroup, ListRow, SearchField, Sheet, TextField, useAz } from '@abziyar/ui';
import { CaretDownIcon } from 'phosphor-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useFrame } from '@/consultant/ui';

/** The search and the filter chips under a page's title (ت۱-۱, ت۵-۱ and their phone boards). */
export function Filters<K extends string>({ search, setSearch, placeholder, deskPlaceholder, items, value, onChange }: {
  search?: string; setSearch?: (s: string) => void; placeholder?: string; deskPlaceholder?: string;
  items: { key: K; label: string; short?: string }[]; value: K; onChange: (k: K) => void;
}) {
  const { wide } = useFrame();
  const chips = items.map((i) => <Chip key={i.key} label={!wide && i.short ? i.short : i.label} selected={value === i.key} onPress={() => onChange(i.key)} />);
  if (wide)
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {setSearch && (
          <View style={{ width: 300 }}>
            <TextField desk value={search ?? ''} onChangeText={setSearch} placeholder={deskPlaceholder} accessibilityLabel={deskPlaceholder} />
          </View>
        )}
        {chips}
      </View>
    );
  return (
    <View style={{ gap: 12 }}>
      {setSearch && <SearchField value={search ?? ''} onChangeText={setSearch} placeholder={placeholder} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{chips}</View>
    </View>
  );
}

/** «۱. حساب» … «۴. دعوت»: the four steps of a new customer, the current one dark (ت۱-۲, ت۱-۳). */
export function StepPills({ steps, at }: { steps: string[]; at: number }) {
  const { c } = useAz();
  return (
    <ScrollView horizontal contentContainerStyle={{ gap: 8 }} showsHorizontalScrollIndicator={false}>
      {steps.map((s, i) => (
        <View key={s} style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, justifyContent: 'center',
          backgroundColor: i === at ? c.text : c.surface, boxShadow: i === at ? undefined : `inset 0 0 0 1px ${c.controlLine}` }}>
          <AzText variant="footnote" weight={600} style={{ color: i === at ? c.bg : c.text }}>{faNum(i + 1) + '. ' + s}</AzText>
        </View>
      ))}
    </ScrollView>
  );
}
const faNum = (n: number) => '۰۱۲۳۴۵۶۷۸۹'[n] ?? String(n);

/** A table cell in bold (the «نشانه مشکل» of ت۱-۱ and ت۳-۱). */
export function Strong({ children }: { children: string }) {
  return <AzText variant="dBody" weight={700}>{children}</AzText>;
}

/** A grey line under a table or a page head. */
export function Note({ children }: { children: ReactNode }) {
  const { wide } = useFrame();
  return <AzText variant={wide ? 'footnote' : 'footnote'} color="text2">{children}</AzText>;
}

/** The month pill «مهر ۱۴۰۵ ⌄» and the grey line beside it (ت۲-۱, ت۴-۲); it opens the finished months. */
export function MonthPick({ months, value, onChange, label, note }: {
  months: string[]; value: string; onChange: (m: string) => void; label: (m: string) => string; note?: string;
}) {
  const { c } = useAz();
  const { wide } = useFrame();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <Pressable accessibilityRole="button" accessibilityLabel={'ماه، ' + label(value)} onPress={() => setOpen(true)}
        style={{ height: wide ? 40 : 46, borderRadius: 23, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8,
          backgroundColor: c.surface, boxShadow: `inset 0 0 0 1px ${c.controlLine}` }}>
        <AzText variant={wide ? 'dBody' : 'body'}>{label(value)}</AzText>
        <CaretDownIcon size={16} color={c.accentText} />
      </Pressable>
      {note ? <AzText variant={wide ? 'footnote' : 'subhead'} color="text2" style={{ flexShrink: 1 }}>{note}</AzText> : null}
      <Sheet visible={open} title="ماه" onClose={() => setOpen(false)}>
        <ListGroup>
          {months.map((m) => <ListRow key={m} title={label(m)} checked={m === value} onPress={() => (onChange(m), setOpen(false))} />)}
        </ListGroup>
      </Sheet>
    </View>
  );
}
