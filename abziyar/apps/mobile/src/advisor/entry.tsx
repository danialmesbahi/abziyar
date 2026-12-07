import { ListGroup, ListRow, useAz } from '@abziyar/ui';
import { BrainIcon, CalendarCheckIcon } from 'phosphor-react-native';

/**
 * «امروز»: from 19:00 the card «برنامه فردا آماده است» (د۱-۱ note 1); on the owner's phone also the way into
 * «مشاور هوشمند» (د۲-۱), which the desktop has in its menu.
 */
export function AdvisorEntry({ wide, owner, ready, plan, advisor }: { wide: boolean; owner?: boolean; ready: boolean; plan: () => void; advisor?: () => void }) {
  const { c } = useAz();
  if (!ready && (wide || !owner)) return null;
  return (
    <ListGroup>
      {ready && (
        <ListRow title="برنامه فردا آماده است" lead={<CalendarCheckIcon size={22} color={c.accentText} />} onPress={plan}
          subtitle={owner ? 'مشاور هوشمند | تا وعده اول فردا قابل تغییر' : 'مشاور هوشمند | مقدارها در وعده‌های فردا پیش‌فرض می‌شوند'} />
      )}
      {owner && !wide && advisor && (
        <ListRow title="مشاور هوشمند" subtitle="پیش‌بینی استخرها و راهکارها" lead={<BrainIcon size={22} color={c.accentText} />} onPress={advisor} />
      )}
    </ListGroup>
  );
}
