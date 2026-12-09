import { faDigits, ListGroup, ListRow, useAz } from '@abziyar/ui';
import { useRead } from '@/consultant/data';
import type { Overview } from './data';
import { BrainIcon, CalendarCheckIcon } from 'phosphor-react-native';

/**
 * «امروز»: from 19:00 the card «برنامه غذای فردا آماده است» (د۱-۱ note 1); on the owner's phone also the way into
 * «مشاور هوشمند» (د۲-۱), which the desktop has in its menu.
 */
export function AdvisorEntry({ wide, owner, ready, plan }: { wide: boolean; owner?: boolean; ready: boolean; plan: () => void }) {
  const { c } = useAz();
  if (!ready) return null;
  return (
    <ListGroup>
      {ready && (
        <ListRow title="برنامه غذای فردا آماده است" lead={<CalendarCheckIcon size={22} color={c.accentText} />} onPress={plan}
          subtitle={owner ? 'مشاور هوشمند خودش از روی ثبت‌ها پیش‌بینی کرده | تا وعده اول فردا می‌توانید عوضش کنید' : 'مشاور هوشمند خودش از روی ثبت‌ها پیش‌بینی کرده | فردا مقدار هر وعده از قبل نوشته شده است'} />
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
