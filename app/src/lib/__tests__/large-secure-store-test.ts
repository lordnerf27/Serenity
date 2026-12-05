import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { LargeSecureStore } from '../large-secure-store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: jest.fn(async (key: string, value: string) => {
      if (value.length > 2048) throw new Error('SecureStore value exceeds 2048 bytes');
      store.set(key, value);
    }),
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

const KEY = 'sb-session';
// Real Supabase sessions exceed SecureStore's 2048-byte limit; this one is ~5 KB.
const largeSession = JSON.stringify({ access_token: 'a'.repeat(4000), user: { id: 'u1' } });

describe('LargeSecureStore', () => {
  const store = new LargeSecureStore();

  beforeEach(async () => {
    await AsyncStorage.clear();
    await SecureStore.deleteItemAsync(KEY);
  });

  it('round-trips a value larger than SecureStore allows', async () => {
    await store.setItem(KEY, largeSession);
    await expect(store.getItem(KEY)).resolves.toBe(largeSession);
  });

  it('keeps only ciphertext in AsyncStorage and only a 256-bit key in SecureStore', async () => {
    await store.setItem(KEY, largeSession);

    const persisted = await AsyncStorage.getItem(KEY);
    expect(persisted).not.toBeNull();
    expect(persisted).not.toContain('access_token');

    const keyHex = await SecureStore.getItemAsync(KEY);
    expect(keyHex).toMatch(/^[0-9a-f]{64}$/);
  });

  it('removes both the ciphertext and the key', async () => {
    await store.setItem(KEY, largeSession);
    await store.removeItem(KEY);

    await expect(AsyncStorage.getItem(KEY)).resolves.toBeNull();
    await expect(SecureStore.getItemAsync(KEY)).resolves.toBeNull();
    await expect(store.getItem(KEY)).resolves.toBeNull();
  });
});
