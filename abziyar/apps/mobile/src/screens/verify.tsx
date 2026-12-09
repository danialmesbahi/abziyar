import { formatIranMobile, toPersianDigits } from '@abziyar/domain';
import { duration } from '@abziyar/tokens/typed';
import { AzText, BackButton, Button, Reveal, TopBar, useAz } from '@abziyar/ui';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, View, useWindowDimensions } from 'react-native';
import { CheckCircleIcon } from 'phosphor-react-native';
import { useSession } from '@/auth/session';
import { AuthFrame, RememberBrowser } from '@/components/auth-frame';
import { OtpInput } from '@/components/otp-input';
import { api, ApiError, errorMessage } from '@/utils/api';

/** «وب» or the phone's model («iPhone 13»), which ک۸-۴ «گوشی شما» and the devices list show. */
/** On the web: «وب: Chrome روی مک», so the devices list (ع۱-۱, ع۱-۴) names the browser and its kind. */
export function webDeviceLabel() {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  const os = /iPhone|iPad/.test(ua) ? 'آیفون' : /Android/.test(ua) ? 'اندروید' : /Mac OS X/.test(ua) ? 'مک' : /Windows/.test(ua) ? 'ویندوز' : /Linux/.test(ua) ? 'لینوکس' : '';
  return browser ? 'وب: ' + browser + (os ? ' روی ' + os : '') : 'وب';
}

function deviceLabel() {
  if (Platform.OS === 'web') return webDeviceLabel();
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('expo-device') as typeof import('expo-device')).modelName ?? undefined;
  } catch {
    return undefined;
  }
}

const LENGTH = 5;

/** Board ک1-3: checks the code automatically on the fifth digit; no separate button. */
export type Challenge = { challengeId: string; mobile: string; resendIn: number };

export function VerifyScreen(props: Challenge & { onChangeNumber?: () => void }) {
  const desktop = useWindowDimensions().width >= 840;
  const pending = useRef<AbortController | null>(null);
  const cancel = useCallback(() => {
    pending.current?.abort();
  }, []);
  useFocusEffect(useCallback(() => cancel, [cancel]));
  const back = () => {
    cancel();
    if (props.onChangeNumber) props.onChangeNumber();
    else if (router.canGoBack()) router.back();
    else router.replace('/sign-in');
  };
  const { signIn } = useSession();
  const [challengeId, setChallengeId] = useState(props.challengeId);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const { c } = useAz();
  const [spent, setSpent] = useState(false);
  const [resendAt, setResendAt] = useState(() => Date.now() + props.resendIn * 1000);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));

  async function verify(value: string) {
    if (pending.current || spent) return;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    try {
      const tokens = await api<Parameters<typeof signIn>[0]>('/auth/otp/verify', {
        signal: request.signal,
        body: { challengeId, code: value, deviceLabel: deviceLabel() },
      });
      if (request.signal.aborted) return;
      // A short beat of «ورود موفق بود» before the app opens, so the person sees the code was right.
      setSignedIn(true);
      await new Promise((done) => setTimeout(done, 650));
      if (!request.signal.aborted) await signIn(tokens);
    } catch (e) {
      if (request.signal.aborted) return;
      const exhausted = e instanceof ApiError && e.code === 'otp_wrong' && e.body.attemptsLeft === 0;
      if (exhausted || (e instanceof ApiError && e.code === 'otp_expired')) {
        setSpent(true);
        const retry = Number(e.body.retryAfter ?? 0);
        setResendAt(Date.now() + retry * 1000);
      }
      setError(exhausted ? 'بعد از ۵ کد نادرست باید ۱۰ دقیقه صبر کنید.' : errorMessage(e));
      setCode('');
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }

  async function resend() {
    if (pending.current || Date.now() < resendAt) return;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ challengeId: string; resendIn: number }>('/auth/otp/request', {
        signal: request.signal,
        body: { mobile: props.mobile },
      });
      if (request.signal.aborted) return;
      setSpent(false);
      setChallengeId(r.challengeId);
      setResendAt(Date.now() + r.resendIn * 1000);
      setCode('');
    } catch (e) {
      if (request.signal.aborted) return;
      const retry = e instanceof ApiError ? Number(e.body.retryAfter) : NaN;
      if (Number.isFinite(retry)) setResendAt(Date.now() + retry * 1000);
      setError(errorMessage(e));
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }

  const mm = Math.floor(wait / 60);
  const ss = String(wait % 60).padStart(2, '0');
  return (
    <AuthFrame logo={desktop} top={<TopBar start={<BackButton label="شماره" onPress={back} />} />}>
      {desktop && (
        <>
          <AzText variant="title2" align="center">
            ورود به آبزیار
          </AzText>
          {/* Once the code is sent the number is only shown, not a field (Mahdi, 2026-12-09); «شماره را عوض کنید» changes it. */}
          <AzText variant="subhead" color="text2" align="center">
            کد {toPersianDigits(LENGTH)} رقمی به{' '}
            <AzText variant="subhead" weight={600} style={{ writingDirection: 'ltr' }}>{`⁦${formatIranMobile(props.mobile)}⁩`}</AzText>{' '}
            فرستاده شد.
          </AzText>
        </>
      )}
      {/* Desktop swaps the code in place, so it slides in; the phone gets the system push. */}
      <Reveal offset={desktop ? 8 : 0} time={desktop ? duration.base : 0}>
      <View style={{ gap: desktop ? 10 : 16 }}>
        {desktop ? null : (
          <>
            <AzText variant="title2">کد را وارد کنید</AzText>
            <AzText variant="subhead" color="text2">
              کد {toPersianDigits(LENGTH)} رقمی به{' '}
              <AzText
                variant="subhead"
                color="text2"
                style={{ writingDirection: 'ltr' }}
              >{`⁦${formatIranMobile(props.mobile)}⁩`}</AzText>{' '}
              فرستاده شد.
            </AzText>
          </>
        )}
        <OtpInput
          length={LENGTH}
          value={code}
          error={!!error}
          disabled={busy || spent || signedIn}
          checking={(busy && code.length === LENGTH) || signedIn}
          onChange={(v) => {
            setCode(v);
            setError(null);
            if (v.length === LENGTH) verify(v);
          }}
        />
        {!error && (signedIn || (busy && code.length === LENGTH)) ? (
          <Reveal key={signedIn ? 'in' : 'checking'} offset={-4} time={duration.base}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              accessibilityLiveRegion="polite"
            >
              {signedIn ? (
                <CheckCircleIcon size={18} weight="fill" color={c.ok} />
              ) : (
                <ActivityIndicator size="small" color={c.text2} />
              )}
              <AzText variant="footnote" weight={600} color={signedIn ? 'ok' : 'text2'}>
                {signedIn ? 'ورود موفق بود' : 'در حال ورود…'}
              </AzText>
            </View>
          </Reveal>
        ) : null}
        {error ? (
          <AzText
            variant="footnote"
            weight={600}
            color="crit"
            align="center"
            accessibilityLiveRegion="polite"
          >
            {error}
          </AzText>
        ) : null}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {wait > 0 ? (
            <AzText variant="footnote" color="text2">
              ارسال دوباره تا {toPersianDigits(`${mm}:${ss}`)}
            </AzText>
          ) : (
            <Button
              kind="plain"
              size={desktop ? 'deskSm' : 'md'}
              label="ارسال دوباره"
              onPress={resend}
              disabled={busy}
            />
          )}
          <Button
            kind="plain"
            size={desktop ? 'deskSm' : 'md'}
            label="شماره را عوض کنید"
            onPress={back}
          />
        </View>
      </View>
      </Reveal>
      {desktop && <RememberBrowser />}
    </AuthFrame>
  );
}
