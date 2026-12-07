import { AzThemeProvider, ChoiceList, ListRow, Sheet, type SchemePreference } from '@abziyar/ui';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { read, write } from '@/morning/storage';

const KEY = 'appearance';
const LABEL: Record<SchemePreference, string> = { system: 'مثل گوشی', day: 'روز', night: 'شب' };
const Ctx = createContext<{ choice: SchemePreference; choose: (c: SchemePreference) => void }>({ choice: 'system', choose: () => {} });

/**
 * ن۲-۱ note 2: night follows the device setting and can also be chosen by hand in «بیشتر» (proposed, waiting for the
 * company). The choice stays on this device.
 */
export function ThemeChoiceProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<SchemePreference>('system');
  useEffect(() => {
    void read<SchemePreference>(KEY).then((c) => c && setChoice(c)).catch(() => {});
  }, []);
  const choose = (c: SchemePreference) => {
    setChoice(c);
    void write(KEY, c).catch(() => {});
  };
  return (
    <Ctx.Provider value={{ choice, choose }}>
      <AzThemeProvider scheme={choice}>{children}</AzThemeProvider>
    </Ctx.Provider>
  );
}

/** The «حالت شب» row and its sheet. */
export function ThemeRow() {
  const { choice, choose } = useContext(Ctx);
  const [open, setOpen] = useState(false);
  return (
    <>
      <ListRow title="حالت شب" value={LABEL[choice]} onPress={() => setOpen(true)} />
      <Sheet visible={open} title="حالت شب" onClose={() => setOpen(false)}>
        <ChoiceList options={(['system', 'day', 'night'] as const).map((k) => ({ key: k, label: LABEL[k], subtitle: k === 'system' ? 'روز یا شب، همان که گوشی یا رایانه تنظیم شده' : undefined }))}
          value={choice} onChange={(c) => (choose(c), setOpen(false))} />
      </Sheet>
    </>
  );
}
