import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Easing } from 'react-native';
import { easing } from '@abziyar/tokens/typed';

export const enterEase = Easing.bezier(...easing.standard);
export const exitEase = Easing.bezier(...easing.exit);

const Preference = createContext(true);
export const useReducedMotion = () => useContext(Preference);

export function MotionPreference({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let queryCurrent = true;
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      queryCurrent = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (queryCurrent) setReduced(value);
      })
      .catch(() => {});
    return () => {
      queryCurrent = false;
      sub?.remove();
    };
  }, []);
  return <Preference.Provider value={reduced}>{children}</Preference.Provider>;
}
