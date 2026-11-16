import { Platform, type TextStyle } from 'react-native';

/** Fields draw their own focus ring; hide the browser's (web and desktop only). */
export const noBrowserOutline: TextStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};
