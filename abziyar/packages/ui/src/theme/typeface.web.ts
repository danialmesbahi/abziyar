import type { TextStyle } from 'react-native';
import './vazirmatn.css';

export function typeface(weight: number): TextStyle {
  return { fontFamily: 'Vazirmatn', fontWeight: String(weight) as TextStyle['fontWeight'] };
}
