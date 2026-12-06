import { useState } from 'react';
import { AlertDialog, Button } from '@abziyar/ui';
import { SignOutIcon } from 'phosphor-react-native';

/** The «خروج از حساب» control: exit icon and label, centred on the page. */
export function SignOutAction({ onPress, danger = false }: { onPress: () => void; danger?: boolean }) {
  return (
    <Button kind="plain" label="خروج از حساب" icon={SignOutIcon} danger={danger} style={{ alignSelf: 'center' }} onPress={onPress} />
  );
}

/** «خروج از حساب» that always asks first (board ع۱-۳), for every role and page that offers it. */
export function SignOutButton({ onConfirm, danger = false }: { onConfirm: () => void; danger?: boolean }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <SignOutAction danger={danger} onPress={() => setAsking(true)} />
      <AlertDialog
        visible={asking}
        title="خروج از حساب؟"
        message="برای ورود دوباره، کد پیامکی به شماره شما فرستاده می‌شود."
        onDismiss={() => setAsking(false)}
        actions={[
          { label: 'خروج از حساب', style: 'destructive', onPress: onConfirm },
          { label: 'ماندن در حساب', style: 'default', onPress: () => setAsking(false) },
        ]}
      />
    </>
  );
}
