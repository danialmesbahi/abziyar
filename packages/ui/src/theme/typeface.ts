import { fontFamily } from './fontFamily';

export function typeface(weight: number) {
  return { fontFamily: fontFamily(weight) };
}
