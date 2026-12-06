import { useState } from 'react';
import { AlertDialog, Button } from '@abziyar/ui';

/** «خروج از حساب» that always asks first (board ع۱-۳), for every role and page that offers it. */
export function SignOutButton({
  onConfirm,
  danger = false,
  full = false,
  center = false,
}: {
  onConfirm: () => void;
  danger?: boolean;
  full?: boolean;
  center?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button
        kind="plain"
        label="خروج از حساب"
        danger={danger}
        full={full}
        style={center ? { alignSelf: 'center' } : undefined}
        onPress={() => setAsking(true)}
      />
      <AlertDialog
        visible={asking}
        title="خروج از حساب؟"
        onDismiss={() => setAsking(false)}
        actions={[
          { label: 'خروج از حساب', style: 'destructive', onPress: onConfirm },
          { label: 'ماندن در حساب', style: 'default', onPress: () => setAsking(false) },
        ]}
      />
    </>
  );
}
