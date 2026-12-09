import { Redirect, usePathname } from 'expo-router';
import { useSession } from '@/auth/session';
import { parsePlace } from '@/navigation/url';
import { HomeScreen } from '@/screens/home';
import { NotFoundScreen } from '@/screens/not-found';

/**
 * Every page's own address (`/ponds/<pond>`, `/alerts`, `/account`…). An address that names no page shows «صفحه پیدا
 * نشد» to anyone; a page's address opens «ورود» for a signed-out visitor, who comes back to it after signing in.
 */
export default function Anywhere() {
  const s = useSession();
  const path = usePathname();
  if (!parsePlace(path)) return <NotFoundScreen />;
  if (s.status !== 'signedIn') return <Redirect href="/sign-in" />;
  return <HomeScreen />;
}
