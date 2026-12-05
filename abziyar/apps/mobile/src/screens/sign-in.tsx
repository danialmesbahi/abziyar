import { formatIranMobile, normalizeIranMobile, toPersianDigits } from '@abziyar/domain';
import { AzText, Button, Reveal, TextField, useAz, usePop, useShake } from '@abziyar/ui';
import { router } from 'expo-router';
import { useId, useRef, useState } from 'react';
import { Animated, Platform, View, useWindowDimensions } from 'react-native';
import { AuthFrame, FormCard, RememberBrowser } from '@/components/auth-frame';
import { usePhoneCaret } from '@/components/phone-caret';
import { VerifyScreen, type Challenge } from './verify';
import { api, errorMessage } from '@/utils/api';

/** Board ک1-2: mobile number. Persian/Latin digits and 09…, 9…, +98… all accepted. */
export function SignInScreen() {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const desktop = useWindowDimensions().width >= 840;
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const phoneId = useId();
  const { c } = useAz();
  usePhoneCaret(phoneId, !desktop && !challenge, c.focus);
  const normal = normalizeIranMobile(mobile);
  // Motion: the button nods once when the number becomes valid; a refused number shakes the field.
  const ready = usePop(!!normal);
  const { shake, style: shaking } = useShake();

  async function submit() {
    if (!normal || pending.current || challenge) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ challengeId: string; resendIn: number }>('/auth/otp/request', {
        body: { mobile: normal },
      });
      if (desktop) setChallenge({ ...r, mobile: normal });
      else
        router.push({
          pathname: '/verify',
          params: { challengeId: r.challengeId, mobile: normal, resendIn: String(r.resendIn) },
        });
    } catch (e) {
      setError(errorMessage(e));
      shake();
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const changeNumber = () => {
    setChallenge(null);
    setError(null);
  };
  if (challenge) return <VerifyScreen {...challenge} onChangeNumber={changeNumber} />;
  const displayMobile = normal ? formatIranMobile(normal) : toPersianDigits(mobile);
  return (
    <AuthFrame>
      <Reveal delay={90}>
        <AzText variant={desktop ? 'title2' : 'largeTitle'} align="center">
          ورود به آبزیار
        </AzText>
      </Reveal>
      {!desktop && (
        <Reveal delay={150}>
          <AzText variant="subhead" color="text2" align="center">
            با شماره‌ای که مزرعه شما را با آن دعوت کرده وارد شوید.
          </AzText>
        </Reveal>
      )}
      {/* Phone: the form rests in a glass card at the foot of the screen, under the thumb and above the keyboard. */}
      {!desktop && <View style={{ flex: 1 }} />}
      <FormCard glass={!desktop}>
      <Reveal delay={210}>
      <Animated.View style={shaking}>
      <TextField
        nativeID={phoneId}
        label="شماره موبایل"
        desk={desktop}
        helper={desktop ? 'همان شماره‌ای که مزرعه با آن دعوتتان کرده' : undefined}
        {...(Platform.OS === 'web'
          ? { value: displayMobile }
          : { defaultValue: mobile, displayValue: displayMobile })}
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
      </Animated.View>
      </Reveal>
      <Reveal delay={270}>
        <Animated.View style={ready}>
          <Button
            label="دریافت کد"
            full
            size={desktop ? 'desk' : 'lg'}
            onPress={submit}
            disabled={!normal}
            loading={busy}
          />
        </Animated.View>
      </Reveal>
      </FormCard>
      {desktop && (
        <Reveal delay={320}>
          <RememberBrowser />
        </Reveal>
      )}
    </AuthFrame>
  );
}
