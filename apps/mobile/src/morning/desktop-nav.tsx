import { AzText, Button, ListGroup, ListRow, useAz } from '@abziyar/ui';
import { CheckSquareIcon, DropIcon, HouseIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { Logo } from '@/components/logo';

export function DesktopNav(props: {
  farm: string;
  page: string;
  today: () => void;
  enter: () => void;
  review: () => void;
  farms?: () => void;
  logout: () => void;
  hasPonds: boolean;
}) {
  const { c, shadow } = useAz();
  return (
    <View
      style={{
        width: 248,

        gap: 20,
        padding: 16,
        margin: 12,
        marginEnd: 0,
        borderRadius: 22,
        backgroundColor: c.surface,
        boxShadow: shadow['1'],
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Logo size={30} />
        <AzText variant="headline">آبزیار</AzText>
      </View>
      {props.farms ? (
        <Button kind="secondary" size="desk" label={props.farm} onPress={props.farms} />
      ) : (
        <AzText variant="subhead">{props.farm}</AzText>
      )}
      <ListGroup>
        <ListRow
          title="امروز"
          icon={HouseIcon}
          selected={props.page === 'today'}
          onPress={props.today}
          chevron={false}
        />
        <ListRow
          title="دور صبح"
          icon={DropIcon}
          selected={props.page === 'entry'}
          disabled={!props.hasPonds}
          onPress={props.enter}
          chevron={false}
        />
        <ListRow
          title="بازبینی دور"
          icon={CheckSquareIcon}
          selected={props.page === 'review'}
          disabled={!props.hasPonds}
          onPress={props.review}
          chevron={false}
        />
      </ListGroup>
      <View style={{ flex: 1 }} />
      <Button kind="plain" size="desk" label="خروج از حساب" onPress={props.logout} />
    </View>
  );
}
