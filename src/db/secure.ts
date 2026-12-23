import { migrate } from './migrate';
import { Db } from './types';

export class DbError extends Error {
  constructor(public code: 'no_cipher' | 'key_lost') {
    super(code);
  }
}

export type Deps = {
  db: Db;
  readKey: () => Promise<string | null>;
  saveKey: (key: string) => Promise<void>;
  randomBytes: (n: number) => Promise<Uint8Array>;
};

/** Fails closed: nothing is written unless SQLCipher is really present and the key works. */
export async function unlock({ db, readKey, saveKey, randomBytes }: Deps): Promise<void> {
  const cipher = await db.first<{ cipher_version: string }>('PRAGMA cipher_version');
  if (!cipher?.cipher_version) throw new DbError('no_cipher');

  const stored = await readKey();
  const key = stored ?? Array.from(await randomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
  if (!/^[0-9a-f]{64}$/.test(key)) throw new DbError('key_lost');
  await db.exec(`PRAGMA key = "x'${key}'"`);
  try {
    await db.first('SELECT count(*) FROM sqlite_master');
  } catch {
    throw new DbError('key_lost');
  }
  if (!stored) await saveKey(key);
  await db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrate(db);
}
