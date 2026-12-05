import { useEffect, useState } from 'react';
import './vazirmatn.css';

export function useAzFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    function finish() {
      if (mounted) setReady(true);
    }
    void document.fonts.load('400 16px Vazirmatn', 'آبزیار').then(finish, finish);
    return () => { mounted = false; };
  }, []);
  return ready;
}
