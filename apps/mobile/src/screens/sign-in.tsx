import { normalizeIranMobile, toPersianDigits } from '@abziyar/domain';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { useTheme } from '@/theme';
import { api, errorMessage } from '@/utils/api';

/** Board ک1-2: mobile number. Persian/Latin digits and 09…, 9…, +98… all accepted. */
export function SignInScreen() {
  const t = useTheme();
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const normal = normalizeIranMobile(mobile);

  async function submit() {
    if (!normal) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ challengeId: string; resendIn: number }>('/auth/otp/request', { body: { mobile: normal } });
      router.push({ pathname: '/verify', params: { challengeId: r.challengeId, mobile: normal, resendIn: String(r.resendIn) } });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: t.space(4), paddingTop: t.space(8) }}>
        <Logo />
        <Text variant="title-2" align="center">
          ورود به آبزیار
        </Text>
        <Text variant="subhead" tone="text-2" align="center">
          با شماره‌ای که مزرعه شما را با آن دعوت کرده وارد شوید.
        </Text>
        <TextField
          label="شماره موبایل"
          value={mobile}
          onChangeText={(v) => {
            setMobile(v);
            setError(null);
          }}
          placeholder={toPersianDigits('0912 345 6789')}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          autoFocus
          ltr
          error={error}
          onSubmitEditing={submit}
          returnKeyType="next"
        />
        <View style={{ flex: 1 }} />
        <Button label="دریافت کد" onPress={submit} disabled={!normal} busy={busy} />
      </View>
    </Screen>
  );
}
