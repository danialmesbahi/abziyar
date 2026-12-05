import { Redirect, useLocalSearchParams } from 'expo-router';
import { VerifyScreen } from '@/screens/verify';

export default function Verify() {
  const p = useLocalSearchParams<{ challengeId?: string; mobile?: string; resendIn?: string }>();
  if (!p.challengeId || !p.mobile) return <Redirect href="/sign-in" />;
  return <VerifyScreen challengeId={p.challengeId} mobile={p.mobile} resendIn={Number(p.resendIn ?? 60)} />;
}
