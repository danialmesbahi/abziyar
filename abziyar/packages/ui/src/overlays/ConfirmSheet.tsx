import { View } from 'react-native';
import { Button } from '../actions/Button';
import { Checkbox } from '../inputs/Checkbox';
import { ListGroup, ListRow } from '../surfaces/List';
import { Sheet, SheetNote } from './Sheet';

export type ConfirmRow = { label: string; value: string };

/**
 * «مطمئنید؟» before something that cannot be undone, the Apple way (Mahdi, 2026-12-09: the old one was «افتضاح»):
 * what will be sent as an inset grouped list, label at the start and value at the end; one calm grey line on
 * what happens next; an optional square «don't ask again» tick; then the full-width primary action. Going back is
 * the sheet's own bar button. Every confirm in the app uses this, so they all read the same.
 */
export function ConfirmSheet({
  visible,
  title = 'مطمئنید؟',
  subtitle,
  rows,
  note,
  optOut,
  confirmLabel,
  busy,
  onConfirm,
  onClose,
  cancelLabel = 'برگشت',
}: {
  visible: boolean;
  title?: string;
  subtitle?: string;
  rows: ConfirmRow[];
  note?: string;
  /** «دیگر این پیام را نشان نده» and the like. */
  optOut?: { label: string; value: boolean; onChange: (v: boolean) => void };
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  cancelLabel?: string;
}) {
  return (
    <Sheet visible={visible} title={title} subtitle={subtitle} cancelLabel={cancelLabel} onClose={onClose}>
      {rows.length > 0 && (
        <ListGroup>
          {rows.map((r) => <ListRow key={r.label} title={r.label} value={r.value} />)}
        </ListGroup>
      )}
      {note ? <SheetNote>{note}</SheetNote> : null}
      {optOut && (
        <View style={{ paddingHorizontal: 16, marginTop: note ? -13 : 0 }}>
          <Checkbox value={optOut.value} onValueChange={optOut.onChange} label={optOut.label} />
        </View>
      )}
      <Button full size="lg" label={confirmLabel} loading={busy} onPress={onConfirm} />
    </Sheet>
  );
}
