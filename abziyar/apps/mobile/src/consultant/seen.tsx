import { AzText, Button, Card, useAz } from '@abziyar/ui';
import { NotePencilIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { dm, when } from './data';

type FarmNote = { id: string; pondId: string; consultant: string; body: string; validUntil: string | null; createdAt: string; seenAt: string | null };
type Authed = <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>;

/**
 * ش۲-۲: the consultant's newest note for this pond sits on top of the pond's page until someone on the farm taps
 * «دیدم»; then it lives on in the pond's history and the consultant sees who saw it.
 */
export function ConsultNote({ authed, farm, pond, wide }: { authed: Authed; farm: string; pond: string; wide?: boolean }) {
  const { c } = useAz();
  const [note, setNote] = useState<FarmNote | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    authed<{ items: FarmNote[] }>('/me/farms/' + farm + '/consult-notes')
      .then((r) => live && setNote(r.items.find((n) => n.pondId === pond && !n.seenAt) ?? null))
      .catch(() => {});
    return () => void (live = false);
  }, [authed, farm, pond]);
  if (!note) return null;
  return (
    <Card gap={10}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <NotePencilIcon size={20} color={c.text2} />
        <AzText variant="headline" weight={700}>{'توصیه مشاور، ' + note.consultant}</AzText>
      </View>
      <AzText variant={wide ? 'dBody' : 'body'}>{note.body}</AzText>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <AzText variant="footnote" color="text2">{when(note.createdAt) + (note.validUntil ? ' | معتبر تا ' + dm(note.validUntil + 'T12:00:00Z') : '')}</AzText>
        <Button size={wide ? 'deskSm' : 'sm'} kind="secondary" label="دیدم" loading={busy} disabled={busy}
          onPress={async () => {
            setBusy(true);
            try {
              await authed('/me/farms/' + farm + '/consult-notes/' + note.id + '/seen', { method: 'POST', body: {} });
              setNote(null);
            } catch {
              setBusy(false);
            }
          }} />
      </View>
    </Card>
  );
}
