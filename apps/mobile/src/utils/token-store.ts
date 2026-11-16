import * as SecureStore from 'expo-secure-store';

/** Refresh token in the phone's keychain/keystore. Web variant: token-store.web.ts. */
const KEY = 'abziyar.session';

export async function saveSession(v: string): Promise<void> {
  await SecureStore.setItemAsync(KEY, v);
}
export async function loadSession(): Promise<string | null> {
  return SecureStore.getItemAsync(KEY);
}
export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}
