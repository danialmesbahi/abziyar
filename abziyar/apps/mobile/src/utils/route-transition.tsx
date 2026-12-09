import type { ReactNode } from 'react';

/** Native Expo routes use the platform navigator's transition. */
export function RouteTransition({ children }: {
  children: ReactNode; screen?: string; focused?: boolean; enterInitially?: boolean; peers?: readonly string[];
}) {
  return <>{children}</>;
}
