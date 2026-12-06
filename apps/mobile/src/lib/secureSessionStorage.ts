import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Supabase session storage in the Keychain / Android Keystore instead of plain
 * AsyncStorage (which can end up in device backups). A session is larger than
 * SecureStore's comfortable item size on Android, so it's split into chunks.
 * Web has no SecureStore and falls back to AsyncStorage (dev only).
 */
const CHUNK = 1800;
const safe = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');
const opts: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

async function readChunks(key: string): Promise<string | null> {
  const count = Number(await SecureStore.getItemAsync(`${safe(key)}.n`, opts));
  if (!count) return null;
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const part = await SecureStore.getItemAsync(`${safe(key)}.${i}`, opts);
    if (part === null) return null;
    parts.push(part);
  }
  return parts.join('');
}

async function removeChunks(key: string): Promise<void> {
  const count = Number(await SecureStore.getItemAsync(`${safe(key)}.n`, opts));
  for (let i = 0; i < (count || 0); i++) await SecureStore.deleteItemAsync(`${safe(key)}.${i}`, opts);
  await SecureStore.deleteItemAsync(`${safe(key)}.n`, opts);
}

export const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return AsyncStorage.getItem(key);
    const value = await readChunks(key);
    if (value !== null) return value;
    // One-time move of a session saved by older builds in AsyncStorage.
    const legacy = await AsyncStorage.getItem(key);
    if (legacy !== null) {
      await secureSessionStorage.setItem(key, legacy);
      await AsyncStorage.removeItem(key);
    }
    return legacy;
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') return AsyncStorage.setItem(key, value);
    await removeChunks(key);
    const count = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < count; i++) await SecureStore.setItemAsync(`${safe(key)}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK), opts);
    await SecureStore.setItemAsync(`${safe(key)}.n`, String(count), opts);
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') return AsyncStorage.removeItem(key);
    await removeChunks(key);
    await AsyncStorage.removeItem(key);
  },
};
