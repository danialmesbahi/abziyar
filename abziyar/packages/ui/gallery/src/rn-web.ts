// react-native for the web gallery: react-native-web plus the few native-only names that libraries import
// on code paths the web never runs (e.g. react-native-svg's Android touch-sound module).
export * from 'react-native-web';
export const TurboModuleRegistry = { get: () => null, getEnforcing: () => ({}) };
export const codegenNativeComponent = () => 'div';
export const codegenNativeCommands = () => ({});
