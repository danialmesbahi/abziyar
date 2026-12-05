import type { ReactNode } from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { SafeAreaInsetsContext, SafeAreaFrameContext } from 'react-native-safe-area-context';
import { useAz } from '../../src';

const INSETS = { top: 54, bottom: 34, left: 0, right: 0 };
const FRAME = { x: 0, y: 0, width: 393, height: 852 };

/** iPhone 393×852 frame like the final UI boards: status bar 54, island, home indicator 34. */
export function Phone({ time = '9:41', id, children, light }: { time?: string; id: string; children: ReactNode; light?: boolean }) {
  const { c } = useAz();
  const ink = light ? '#FFFFFF' : c.text;
  return (
    <View
      // @ts-expect-error web-only attribute for the screenshot script
      dataSet={{ shot: id }}
      style={{ width: 393, height: 852, borderRadius: 55, overflow: 'hidden', backgroundColor: c.bg, position: 'relative' }}
    >
      <SafeAreaFrameContext.Provider value={FRAME}>
        <SafeAreaInsetsContext.Provider value={INSETS}>{children}</SafeAreaInsetsContext.Provider>
      </SafeAreaFrameContext.Provider>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 54, paddingTop: 3, flexDirection: 'row', direction: 'ltr', alignItems: 'center', justifyContent: 'space-between', zIndex: 100 }}>
        <View style={{ width: 393 / 2 - 63, alignItems: 'center', paddingLeft: 6 }}>
          <Text style={{ fontFamily: '-apple-system, "SF Pro Text", system-ui, sans-serif', fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.4, color: ink }}>{time}</Text>
        </View>
        <View style={{ width: 393 / 2 - 63, alignItems: 'center', paddingRight: 6, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          <Svg width={18} height={12} viewBox="0 0 18 12" fill={ink}><Rect x={0} y={7.6} width={3.2} height={4.4} rx={1} /><Rect x={4.8} y={5.2} width={3.2} height={6.8} rx={1} /><Rect x={9.6} y={2.6} width={3.2} height={9.4} rx={1} /><Rect x={14.4} y={0} width={3.2} height={12} rx={1} /></Svg>
          <Svg width={16} height={12} viewBox="0 0 16 12" fill={ink}><Path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .5 10.4 10.4 0 0 0 .8 3.4L2 4.7a8.6 8.6 0 0 1 6-2.4Zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.3A7 7 0 0 0 8 3.9a7 7 0 0 0-4.8 1.9l1.2 1.3c1-.9 2.2-1.4 3.6-1.4Zm0 3.4c.5 0 1 .2 1.3.5L8 11.2 6.7 9.6c.3-.3.8-.5 1.3-.5Z" /></Svg>
          <Svg width={28} height={13} viewBox="0 0 28 13"><Rect x={0.5} y={0.5} width={24} height={12} rx={3.8} stroke={ink} strokeOpacity={0.4} fill="none" /><Rect x={2} y={2} width={21} height={9} rx={2.5} fill={ink} /><Path d="M26 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1s-.6-1.8-1.4-2.1Z" fill={ink} fillOpacity={0.45} /></Svg>
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', top: 11, left: (393 - 124) / 2, width: 124, height: 36, borderRadius: 20, backgroundColor: '#000', zIndex: 101 }} />
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 8, left: (393 - 139) / 2, width: 139, height: 5, borderRadius: 3, backgroundColor: ink, zIndex: 101 }} />
    </View>
  );
}
