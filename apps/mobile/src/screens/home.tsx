import { formatIranMobile } from '@abziyar/domain';
import { AzText, Button, Card, ListGroup, ListRow, Screen } from '@abziyar/ui';
import { View } from 'react-native';
import { useSession } from '@/auth/session';

const roleName = { owner: 'صاحب مزرعه', farm_expert: 'کارشناس مزرعه', storekeeper: 'انباردار' } as const;

/** Stage 1 placeholder: proves sign-in end to end. Real «امروز» screen comes in stage 3. */
export function HomeScreen() {
  const s = useSession();
  const me = s.status === 'signedIn' ? s.me : null;
  return (
    <Screen scroll={false} maxWidth={480}>
      <AzText variant="largeTitle" accessibilityRole="header" style={{ paddingTop: 16 }}>
        امروز
      </AzText>
      {me ? (
        <>
          <AzText variant="subhead" color="text2">
            وارد شدید با <AzText variant="subhead" color="text2">{`⁦${formatIranMobile(me.user.mobile)}⁩`}</AzText>
          </AzText>
          {me.farms.length === 0 ? (
            <Card>
              <AzText color="text2">هنوز مزرعه‌ای برای شما ثبت نشده است.</AzText>
            </Card>
          ) : (
            <ListGroup>
              {me.farms.map((f) => (
                <ListRow key={f.id} title={f.name} value={roleName[f.role]} />
              ))}
            </ListGroup>
          )}
        </>
      ) : (
        <AzText color="text2">بدون اینترنت؛ اطلاعات بعداً به‌روز می‌شود.</AzText>
      )}
      <View style={{ flex: 1 }} />
      <Button kind="plain" label="خروج از حساب" onPress={s.signOut} style={{ alignSelf: 'center' }} />
    </Screen>
  );
}
