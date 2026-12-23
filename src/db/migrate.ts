import { SCHEMA_DOWN, SCHEMA_UP } from './schema';
import { Db } from './types';

export type Migration = { version: number; up: string; down: string };
export const MIGRATIONS: Migration[] = [{ version: 1, up: SCHEMA_UP, down: SCHEMA_DOWN }];

/** Moves up or down one version at a time. Each step is atomic, so an interrupted run can be repeated. */
export async function migrate(db: Db, target?: number, list: Migration[] = MIGRATIONS): Promise<number> {
  const latest = list.length;
  const goal = target ?? latest;
  let version = (await db.first<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
  if (version > latest) throw new Error('Database is newer than this app');
  while (version !== goal) {
    const up = version < goal;
    const step = list[up ? version : version - 1];
    const next = up ? version + 1 : version - 1;
    await db.exec('BEGIN IMMEDIATE');
    try {
      await db.exec(`${up ? step.up : step.down}\nPRAGMA user_version = ${next};`);
      await db.exec('COMMIT');
    } catch (error) {
      await db.exec('ROLLBACK');
      throw error;
    }
    version = next;
  }
  return version;
}
