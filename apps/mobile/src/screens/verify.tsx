import { formatIranMobile, toPersianDigits } from '@abziyar/domain';
import { AzText, BackButton, Button, TextField } from '@abziyar/ui';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSession } from '@/auth/session';
import { AuthFrame } from '@/components/auth-frame';
import { OtpInput } from '@/components/otp-input';
import { api, ApiError, errorMessage } from '@/utils/api';

const LENGTH = 5;

/** Board ک1-3: checks the code automatically on the fifth digit; no separate button. */
export function VerifyScreen(props: { challengeId: string; mobile: string; resendIn: number }) {
  const desktop = useWindowDimensions().width >= 840;
  const { signIn } = useSession();
  const [challengeId, setChallengeId] = useState(props.challengeId);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(() => Date.now() + props.resendIn * 1000);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));

  async function verify(value: string) {
    setBusy(true);
    try {
      const tokens = await api<Parameters<typeof signIn>[0]>('/auth/otp/verify', {
        body: { challengeId, code: value, deviceLabel: 'abziyar-app' },
      });
      await signIn(tokens);
    } catch (e) {
      setError(errorMessage(e));
      setCode('');
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    try {
      const r = await api<{ challengeId: string; resendIn: number }>('/auth/otp/request', { body: { mobile: props.mobile } });
      setChallengeId(r.challengeId);
      setResendAt(Date.now() + r.resendIn * 1000);
      setCode('');
    } catch (e) {
      const retry = e instanceof ApiError ? Number(e.body.retryAfter) : NaN;
      if (Number.isFinite(retry)) setResendAt(Date.now() + retry * 1000);
      setError(errorMessage(e));
    }
  }

  const mm = Math.floor(wait / 60);
  const ss = String(wait % 60).padStart(2, '0');
  return (
    <AuthFrame logo={desktop}>
        <View style={{ flexDirection: 'row' }}>
          <BackButton label="شماره" onPress={() => router.back()} />
        </View>
        <AzText variant="title2">کد را وارد کنید</AzText>
        <AzText variant="subhead" color="text2">
          کد {toPersianDigits(LENGTH)} رقمی به <AzText variant="subhead" color="text2" style={{ writingDirection: 'ltr' }}>{`\u2066${formatIranMobile(props.mobile)}\u2069`}</AzText> فرستاده شد.
        </AzText>
        {desktop && <TextField label="شماره موبایل" readOnly value={formatIranMobile(props.mobile)} ltr />}
        <OtpInput
          length={LENGTH}
          value={code}
          error={!!error}
          disabled={busy}
          onChange={(v) => {
            setCode(v);
            setError(null);
            if (v.length === LENGTH) verify(v);
          }}
        />
        {error ? (
          <AzText variant="footnote" weight={600} color="crit" align="center" accessibilityLiveRegion="polite">
            {error}
          </AzText>
        ) : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 34 }}>
          {wait > 0 ? (
            <AzText variant="footnote" color="text3">
              ارسال دوباره تا {toPersianDigits(`${mm}:${ss}`)}
            </AzText>
          ) : (
            <Button kind="plain" size="sm" label="ارسال دوباره" onPress={resend} />
          )}
          <Button kind="plain" size="sm" label="شماره را عوض کنید" onPress={() => router.back()} />
        </View>
    </AuthFrame>
  );
}
