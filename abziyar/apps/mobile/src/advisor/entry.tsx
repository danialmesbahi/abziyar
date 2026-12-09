import { faDigits, ListGroup, ListRow, useAz } from '@abziyar/ui';
import { useRead } from '@/consultant/data';
import type { Overview } from './data';
import { BrainIcon, CalendarCheckIcon } from 'phosphor-react-native';

/**
 * «امروز»: from 19:00 the card «پیش‌بینی غذای فردا» (Mahdi 2026-12-09: a forecast, not an order to follow) (د۱-۱ note 1); on the owner's phone also the way into
 * «مشاور هوشمند» (د۲-۱), which the desktop has in its menu.
 */
export function AdvisorEntry({ wide, owner, ready, plan }: { wide: boolean; owner?: boolean; ready: boolean; plan: () => void }) {
  const { c } = useAz();
  if (!ready) return null;
  return (
    <ListGroup>
      {ready && (
        <ListRow title="پیش‌بینی غذای فردا" lead={<CalendarCheckIcon size={22} color={c.accentText} />} onPress={plan}
          subtitle={owner ? 'پیشنهاد مشاور هوشمند از روی ثبت‌ها | تا وعده اول فردا می‌توانید عوضش کنید' : 'پیشنهاد مشاور هوشمند از روی ثبت‌ها | فردا خودتان مقدار هر وعده را تأیید یا عوض کنید'} />
      )}
    </ListGroup>
  );
}

/** م۲-۱, ن۱-۳: under the alerts on the owner's phone and tablet, the ponds that need action and those with an opportunity. */
export function AdvisorRow({ farmId, open }: { farmId: string; open: () => void }) {
  const { c } = useAz();
  const o = useRead<Overview>('/me/farms/' + farmId + '/advisor/overview?h=10').data;
  const line = o?.rows
    .filter((r) => r.status !== 'plan')
    .map((r) => 'استخر ' + faDigits(r.label) + (r.status === 'action' ? ' نیاز به اقدام' : ' فرصت'))
    .join(' | ');
  return (
    <ListGroup>
      <ListRow title="مشاور هوشمند" subtitle={line || 'همه استخرها طبق برنامه'} lead={<BrainIcon size={22} color={c.accentText} />} onPress={open} />
    </ListGroup>
  );
}
