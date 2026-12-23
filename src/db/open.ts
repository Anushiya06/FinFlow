import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import { unlock } from './secure';

const NAME = 'finflow.db';
const KEY = 'finflow.db.key';
let handle: SQLite.SQLiteDatabase | null = null;

export async function openAppDatabase() {
  if (handle) return handle;
  const sqlite = await SQLite.openDatabaseAsync(NAME);
  try {
    await unlock({
      db: { exec: (q) => sqlite.execAsync(q), first: (q) => sqlite.getFirstAsync(q) },
      readKey: () => SecureStore.getItemAsync(KEY),
      saveKey: (k) =>
        SecureStore.setItemAsync(KEY, k, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
      randomBytes: (n) => Crypto.getRandomBytesAsync(n),
    });
  } catch (error) {
    await sqlite.closeAsync();
    throw error;
  }
  handle = sqlite;
  return sqlite;
}

/** Permanently removes unreadable data. Call only after the user confirms. */
export async function resetDatabase() {
  await SQLite.deleteDatabaseAsync(NAME);
  await SecureStore.deleteItemAsync(KEY);
}
