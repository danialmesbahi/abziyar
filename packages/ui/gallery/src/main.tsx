import { createRoot } from 'react-dom/client';
import { View } from 'react-native';
import { unstable_createElement } from 'react-native-web';
import { AzThemeProvider } from '../../src';
import { SCREENS } from './screens';
import r400 from '@expo-google-fonts/vazirmatn/400Regular/Vazirmatn_400Regular.ttf?url';
import r500 from '@expo-google-fonts/vazirmatn/500Medium/Vazirmatn_500Medium.ttf?url';
import r600 from '@expo-google-fonts/vazirmatn/600SemiBold/Vazirmatn_600SemiBold.ttf?url';
import r700 from '@expo-google-fonts/vazirmatn/700Bold/Vazirmatn_700Bold.ttf?url';

const faces = { Vazirmatn_400Regular: r400, Vazirmatn_500Medium: r500, Vazirmatn_600SemiBold: r600, Vazirmatn_700Bold: r700 };
const css = Object.entries(faces).map(([n, u]) => `@font-face{font-family:"${n}";src:url("${u}") format("truetype");font-display:block}`).join('\n');
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

const q = new URLSearchParams(location.search);
const theme = q.get('theme') === 'night' ? 'night' : 'day';
const only = q.get('screen');
document.body.dataset.theme = theme;
document.documentElement.dataset.theme = theme;

function App() {
  const list = only ? SCREENS.filter((S) => S.name === only) : SCREENS;
  // dir="rtl" puts react-native-web in its RTL locale, as I18nManager.forceRTL does in the app
  return unstable_createElement('div', {
    dir: 'rtl',
    lang: 'fa',
    children: (
      <AzThemeProvider scheme={theme}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24, padding: 24 }}>
          {list.map((S) => <S key={S.name} />)}
        </View>
      </AzThemeProvider>
    ),
  });
}
createRoot(document.getElementById('root')!).render(<App />);
