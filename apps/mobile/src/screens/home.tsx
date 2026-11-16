import { formatIranMobile } from '@abziyar/domain';
import { View } from 'react-native';
import { useSession } from '@/auth/session';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useTheme } from '@/theme';

const roleName = { owner: 'صاحب مزرعه', farm_expert: 'کارشناس مزرعه', storekeeper: 'انباردار' } as const;

/** Stage 1 placeholder: proves sign-in end to end. Real «امروز» screen comes in stage 3. */
export function HomeScreen() {
  const t = useTheme();
  const s = useSession();
  const me = s.status === 'signedIn' ? s.me : null;
  return (
    <Screen>
      <View style={{ flex: 1, gap: t.space(4), paddingTop: t.space(6) }}>
        <Text variant="large-title">امروز</Text>
        {me ? (
          <>
            <Text variant="subhead" tone="text-2">
              وارد شدید با <Text variant="subhead" tone="text-2">{`⁦${formatIranMobile(me.user.mobile)}⁩`}</Text>
            </Text>
            <View style={{ backgroundColor: t.c('surface'), borderRadius: t.radius('card'), padding: t.space(4), gap: t.space(3) }}>
              {me.farms.length === 0 ? (
                <Text tone="text-2">هنوز مزرعه‌ای برای شما ثبت نشده است.</Text>
              ) : (
                me.farms.map((f) => (
                  <View key={f.id}>
                    <Text variant="row">{f.name}</Text>
                    <Text variant="subhead" tone="text-2">
                      {roleName[f.role]}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </>
        ) : (
          <Text tone="text-2">بدون اینترنت؛ اطلاعات بعداً به‌روز می‌شود.</Text>
        )}
        <View style={{ flex: 1 }} />
        <Button kind="plain" label="خروج از حساب" onPress={s.signOut} style={{ alignSelf: 'center' }} />
      </View>
    </Screen>
  );
}
