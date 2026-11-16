import { formatIranMobile, toPersianDigits } from '@abziyar/domain';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/auth/session';
import { Button } from '@/components/button';
import { OtpInput } from '@/components/otp-input';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useTheme } from '@/theme';
import { api, ApiError, errorMessage } from '@/utils/api';

const LENGTH = 5;

/** Board ک1-3: checks the code automatically on the fifth digit; no separate button. */
export function VerifyScreen(props: { challengeId: string; mobile: string; resendIn: number }) {
  const t = useTheme();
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
    <Screen>
      <View style={{ flex: 1, gap: t.space(4), paddingTop: t.space(2) }}>
        <Button kind="plain" label="‹ شماره" onPress={() => router.back()} style={{ alignSelf: 'flex-start' }} />
        <Text variant="title-2">کد را وارد کنید</Text>
        <Text variant="subhead" tone="text-2">
          کد {toPersianDigits(LENGTH)} رقمی به <Text variant="subhead" tone="text-2" style={{ writingDirection: 'ltr' }}>{`⁦${formatIranMobile(props.mobile)}⁩`}</Text> فرستاده شد.
        </Text>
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
          <Text variant="footnote" tone="crit" align="center" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          {wait > 0 ? (
            <Text variant="footnote" tone="text-3">
              ارسال دوباره تا {toPersianDigits(`${mm}:${ss}`)}
            </Text>
          ) : (
            <Button kind="plain" label="ارسال دوباره" onPress={resend} />
          )}
          <Button kind="plain" label="شماره را عوض کنید" onPress={() => router.back()} />
        </View>
      </View>
    </Screen>
  );
}
