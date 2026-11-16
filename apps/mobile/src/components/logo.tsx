import { Image } from 'expo-image';

export function Logo({ size = 72 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/logo.png')}
      style={{ width: size, height: size, alignSelf: 'center' }}
      accessibilityLabel="آبزیار"
    />
  );
}
