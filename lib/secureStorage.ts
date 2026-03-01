/**
 * Secure storage (Keychain on iOS, Keystore on Android).
 * Uses expo-secure-store for encrypted key-value storage.
 */
import * as SecureStore from 'expo-secure-store';

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
};

export async function secureGet(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key, OPTIONS);
  } catch {
    return null;
  }
}

export async function secureSet(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value, OPTIONS);
}

export async function secureDelete(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key, OPTIONS);
}

export async function secureGetObject<T>(key: string): Promise<T | null> {
  const raw = await secureGet(key);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function secureSetObject<T>(key: string, value: T): Promise<void> {
  await secureSet(key, JSON.stringify(value));
}
