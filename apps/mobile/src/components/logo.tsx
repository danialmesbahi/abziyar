import { Image } from 'expo-image';
import { Platform } from 'react-native';

export function Logo({ size = 72 }: { size?: number }) {
  return (
    <Image
      source={Platform.OS === 'web' ? { uri: '/brand/abziyar.svg' } : require('@/assets/images/logo.png')}
      style={{ width: size, height: size, borderRadius: size / 4, alignSelf: 'center' }}
      accessibilityLabel="آبزیار"
    />
  );
}
