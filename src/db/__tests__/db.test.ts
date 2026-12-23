import { memoryDb, TestDb } from '../../testing/sqlite';
import appJson from '../../../app.json';
import { migrate, MIGRATIONS } from '../migrate';
import { unlock } from '../secure';
import { Db } from '../types';

const memory = () => {
  const raw = memoryDb();
  const db: Db = {
    exec: async (q) => void raw.exec(q),
    first: async <T>(q: string) => (raw.prepare(q).get() as T) ?? null,
  };
  return { raw, db };
};
const tables = (raw: TestDb) =>
  raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().length;
const insert = "INSERT INTO categories (id, created_at, updated_at, name, emoji, color, bucket, monthly_limit) VALUES ('c1','t','t','Food','x','#000','fixed',";

test('release config enables SQLCipher and disables backups', () => {
  expect(appJson.expo.plugins).toContainEqual(['expo-sqlite', { useSQLCipher: true }]);
  expect(appJson.expo.android.allowBackup).toBe(false);
});

test('migrates up, down and up again, and is safe to rerun', async () => {
  const { raw, db } = memory();
  expect(await migrate(db)).toBe(1);
  expect(await migrate(db)).toBe(1);
  await migrate(db, 0);
  expect(tables(raw)).toBe(0);
  expect(await migrate(db)).toBe(1);
});

test('a failed migration leaves nothing behind', async () => {
  const { raw, db } = memory();
  const bad = [{ version: 1, up: 'CREATE TABLE a (x); CREATE TABLE a (x);', down: '' }];
  await expect(migrate(db, undefined, bad)).rejects.toThrow();
  expect(tables(raw)).toBe(0);
});

test('rejects float money and keeps one outbox row per record', async () => {
  const { raw, db } = memory();
  await migrate(db, MIGRATIONS.length);
  expect(() => raw.exec(`${insert}10.5)`)).toThrow();
  raw.exec(`${insert}1000)`);
  raw.exec("UPDATE categories SET updated_at = 'u'");
  expect(raw.prepare('SELECT changed_at FROM sync_outbox').all()).toEqual([{ changed_at: 'u' }]);
});

const deps = (cipher: string | null, stored: string | null, wrongKey = false) => {
  const log: string[] = [];
  return {
    log,
    saveKey: jest.fn(async () => {}),
    readKey: async () => stored,
    randomBytes: async (n: number) => new Uint8Array(n).fill(10),
    db: {
      exec: async (q: string) => void log.push(q),
      first: async <T>(q: string) => {
        if (q.includes('cipher_version')) return (cipher ? { cipher_version: cipher } : null) as T;
        if (q.includes('sqlite_master') && wrongKey) throw new Error('file is not a database');
        return { user_version: 1 } as T;
      },
    },
  };
};

test('fails closed without SQLCipher', async () => {
  const d = deps(null, null);
  await expect(unlock(d)).rejects.toMatchObject({ code: 'no_cipher' });
  expect(d.log).toEqual([]);
  expect(d.saveKey).not.toHaveBeenCalled();
});

test('creates and stores a key on first run', async () => {
  const d = deps('4.x', null);
  await unlock(d);
  expect(d.log[0]).toBe(`PRAGMA key = "x'${'0a'.repeat(32)}'"`);
  expect(d.saveKey).toHaveBeenCalledWith('0a'.repeat(32));
});

test('reports a lost key and never overwrites it', async () => {
  const d = deps('4.x', null, true);
  await expect(unlock(d)).rejects.toMatchObject({ code: 'key_lost' });
  expect(d.saveKey).not.toHaveBeenCalled();
  await expect(unlock(deps('4.x', 'not-a-key'))).rejects.toMatchObject({ code: 'key_lost' });
});
