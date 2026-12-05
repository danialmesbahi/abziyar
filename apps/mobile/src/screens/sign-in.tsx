import { formatIranMobile, normalizeIranMobile, toPersianDigits } from '@abziyar/domain';
import { AzText, Button, Switch, TextField, BackButton, TopBar } from '@abziyar/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import { rememberBrowser } from '@/utils/token-store';
import { AuthFrame } from '@/components/auth-frame';
import { CodeStep, type Challenge } from './verify';
import { OtpInput } from '@/components/otp-input';
import { api, errorMessage } from '@/utils/api';

/** Board ک1-2: mobile number. Persian/Latin digits and 09…, 9…, +98… all accepted. */
export function SignInScreen() {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(false);
  const desktop = useWindowDimensions().width >= 840;
  const [challenge, setChallenge] = useState<Challenge | null>(null);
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
      if (desktop) setChallenge({ ...r, mobile: normal });
      else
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

  const changeNumber = () => {
    setChallenge(null);
    setError(null);
  };
  if (challenge && !desktop)
    return (
      <AuthFrame logo={false} top={<TopBar start={<BackButton label="شماره" onPress={changeNumber} />} />}>
        <CodeStep {...challenge} desktop={false} onChangeNumber={changeNumber} />
      </AuthFrame>
    );
  return (
    <AuthFrame>
      <AzText variant="title2" align="center">
        ورود به آبزیار
      </AzText>
      {!desktop && (
        <AzText variant="subhead" color="text2" align="center">
          با شماره‌ای که مزرعه شما را با آن دعوت کرده وارد شوید.
        </AzText>
      )}
      <TextField
        label="شماره موبایل"
        desk={desktop}
        confirmedNumber={!!challenge}
        readOnly={!!challenge}
        helper={desktop ? 'همان شماره‌ای که مزرعه با آن دعوتتان کرده' : undefined}
        {...(Platform.OS === 'web' || challenge
          ? { value: challenge ? formatIranMobile(challenge.mobile) : toPersianDigits(mobile) }
          : { defaultValue: '', displayValue: toPersianDigits(mobile) })}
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
      {desktop &&
        (challenge ? (
          <CodeStep key={challenge.challengeId} {...challenge} desktop onChangeNumber={changeNumber} />
        ) : (
          <View style={{ gap: 10 }}>
            <AzText variant="footnote">کد ۵ رقمی پیامک‌شده</AzText>
            <OtpInput length={5} disabled value="" onChange={() => {}} />
          </View>
        ))}
      {!desktop && <View style={{ flex: 1 }} />}
      {!challenge && (
        <Button
          label="دریافت کد"
          size={desktop ? 'desk' : 'lg'}
          onPress={submit}
          disabled={!normal}
          loading={busy}
        />
      )}
      {desktop && Platform.OS === 'web' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Switch
            label="این مرورگر را به خاطر بسپار"
            value={remember}
            onValueChange={(v) => {
              setRemember(v);
              rememberBrowser(v);
            }}
          />
          <AzText>این مرورگر را به خاطر بسپار</AzText>
        </View>
      )}
    </AuthFrame>
  );
}
