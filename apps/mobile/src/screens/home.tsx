import { useState } from 'react';
import { MorningWorkspace } from '@/morning/workspace';
import { formatIranMobile } from '@abziyar/domain';
import { AzText, Button, Card, ListGroup, ListRow, Screen } from '@abziyar/ui';
import { View } from 'react-native';
import { useSession } from '@/auth/session';

const roleName = { owner: 'صاحب مزرعه', farm_expert: 'کارشناس مزرعه', storekeeper: 'انباردار' } as const;

/** Farm selection is scoped to the signed-in account. */
export function HomeScreen() {
  const s = useSession();
  const me = s.status === 'signedIn' ? s.me : null;
  const [selection, choose] = useState<string | null>(null);
  const farm =
    me?.farms.find((f) => f.id === selection) ?? (me?.farms.length === 1 ? me.farms[0] : undefined);
  if (me && farm?.role === 'farm_expert')
    return (
      <MorningWorkspace
        key={me.user.id + farm.id}
        user={me.user.id}
        farm={farm}
        signOut={s.signOut}
        onBack={me.farms.length > 1 ? () => choose(null) : undefined}
      />
    );
  return (
    <Screen scroll={false} maxWidth={480}>
      <AzText variant="largeTitle" accessibilityRole="header" style={{ paddingTop: 16 }}>
        {me && me.farms.length > 1 ? 'انتخاب مزرعه' : 'امروز'}
      </AzText>
      {me ? (
        <>
          {me.farms.length > 1 ? (
            <AzText variant="subhead" color="text2">
              مزرعه‌ای را که امروز در آن کار می‌کنید انتخاب کنید.
            </AzText>
          ) : (
            <AzText variant="subhead" color="text2">
              وارد شدید با{' '}
              <AzText variant="subhead" color="text2">{`⁦${formatIranMobile(me.user.mobile)}⁩`}</AzText>
            </AzText>
          )}
          {me.farms.length === 0 ? (
            <Card>
              <AzText color="text2">هنوز مزرعه‌ای برای شما ثبت نشده است.</AzText>
            </Card>
          ) : (
            <ListGroup>
              {me.farms.map((f) => (
                <ListRow
                  key={f.id}
                  title={f.name}
                  subtitle={roleName[f.role]}
                  onPress={f.role === 'farm_expert' ? () => choose(f.id) : undefined}
                />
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
