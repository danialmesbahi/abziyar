import { normalizeIranMobile, toPersianDigits } from '@abziyar/domain';
import { AzText, Button, Switch, TextField } from '@abziyar/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import { rememberBrowser } from '@/utils/token-store';
import { AuthFrame } from '@/components/auth-frame';
import { api, errorMessage } from '@/utils/api';

/** Board ک1-2: mobile number. Persian/Latin digits and 09…, 9…, +98… all accepted. */
export function SignInScreen() {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(false);
  const desktop = useWindowDimensions().width >= 840;
  const normal = normalizeIranMobile(mobile);

  async function submit() {
    if (!normal || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ challengeId: string; resendIn: number }>('/auth/otp/request', {
        body: { mobile: normal },
      });
      if (Platform.OS === 'web') rememberBrowser(remember);
      router.push({
        pathname: '/verify',
        params: { challengeId: r.challengeId, mobile: normal, resendIn: String(r.resendIn) },
      });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame>
      <AzText variant="title2" align="center">
        ورود به آبزیار
      </AzText>
      <AzText variant="subhead" color="text2" align="center">
        با شماره‌ای که مزرعه شما را با آن دعوت کرده وارد شوید.
      </AzText>
      <TextField
        label="شماره موبایل"
        value={toPersianDigits(mobile)}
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
        error={error ?? undefined}
        onSubmitEditing={submit}
        returnKeyType="next"
      />
      {Platform.OS === 'web' && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AzText variant="subhead">در این مرورگر وارد بمانم</AzText>
          <Switch label="در این مرورگر وارد بمانم" value={remember} onValueChange={setRemember} />
        </View>
      )}
      {!desktop && <View style={{ flex: 1 }} />}
      <Button label="دریافت کد" size="lg" onPress={submit} disabled={!normal} loading={busy} />
    </AuthFrame>
  );
}
