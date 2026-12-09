import { Redirect, usePathname } from 'expo-router';
import { useSession } from '@/auth/session';
import { parsePlace } from '@/navigation/url';
import { HomeScreen } from '@/screens/home';
import { NotFoundScreen } from '@/screens/not-found';

/**
 * Every page's own address (`/ponds/<pond>`, `/alerts`, `/account`…). Signed in, the app opens on it, and an address
 * that names no page shows «پیدا نشد» inside the app's own page. Signed out, a page's address opens «ورود» first and
 * comes back to it; an address that names no page shows «پیدا نشد» on a plain page.
 */
export default function Anywhere() {
  const s = useSession();
  const path = usePathname();
  if (s.status === 'signedIn') return <HomeScreen />;
  if (!parsePlace(path)) return <NotFoundScreen />;
  return <Redirect href="/sign-in" />;
}
