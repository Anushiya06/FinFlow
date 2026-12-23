// Money columns are integer paise. Days are 'YYYY-MM-DD'. Timestamps are ISO strings.
const money = (name: string, nullable = false) =>
  `${name} INTEGER ${nullable ? '' : 'NOT NULL '}CHECK (${name} IS NULL OR (typeof(${name}) = 'integer' AND ${name} >= 0))`;
const day = (name: string) => `${name} TEXT NOT NULL CHECK (length(${name}) = 10)`;

export const TABLES: Record<string, string> = {
  profile: `values_json TEXT NOT NULL DEFAULT '[]', rich_life TEXT, ${money('enough', true)},
    work_minutes_per_day INTEGER NOT NULL DEFAULT 480, work_days_per_month INTEGER NOT NULL DEFAULT 22,
    big_buy_minutes INTEGER NOT NULL DEFAULT 240, big_buy_percent INTEGER NOT NULL DEFAULT 25,
    adult_confirmed_at TEXT, onboarded_at TEXT, xp INTEGER NOT NULL DEFAULT 0, coins INTEGER NOT NULL DEFAULT 0`,
  categories: `name TEXT NOT NULL, emoji TEXT NOT NULL, color TEXT NOT NULL, ${money('monthly_limit', true)},
    bucket TEXT NOT NULL CHECK (bucket IN ('fixed','invest','save','guiltFree')), archived_at TEXT`,
  income_sources: `name TEXT NOT NULL, ${money('monthly')}, from_work INTEGER NOT NULL DEFAULT 1, active INTEGER NOT NULL DEFAULT 1`,
  incomes: `source_id TEXT REFERENCES income_sources(id), ${money('amount')}, ${day('day')}, note TEXT`,
  income_splits: `income_id TEXT NOT NULL REFERENCES incomes(id), target_type TEXT NOT NULL, target_id TEXT, ${money('amount')}`,
  goals: `name TEXT NOT NULL, emoji TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('emergency','goal')),
    ${money('target')}, ${money('opening_saved')}, target_date TEXT, note TEXT, paused_at TEXT`,
  expenses: `category_id TEXT NOT NULL REFERENCES categories(id), ${money('amount')}, ${day('day')},
    merchant TEXT, note TEXT, tag TEXT CHECK (tag IN ('need','joy','regret')), work_minutes INTEGER,
    source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','scan'))`,
  sweeps: `month TEXT NOT NULL, ${money('leftover')}, checklist_passed INTEGER NOT NULL DEFAULT 0`,
  sweep_allocations: `sweep_id TEXT NOT NULL REFERENCES sweeps(id), goal_id TEXT REFERENCES goals(id),
    target TEXT NOT NULL CHECK (target IN ('emergency','goal','invest','untouched')), ${money('amount')}`,
  wishes: `name TEXT NOT NULL, ${money('amount')}, category_id TEXT, added_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','bought','skipped'))`,
  no_spend_days: day('day'),
};

const BASE = `id TEXT PRIMARY KEY NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  deleted_at TEXT, server_updated_at TEXT`;

// The outbox keeps one row per changed record, so it stays small while nothing consumes it.
const outbox = (table: string, op: 'INSERT' | 'UPDATE') =>
  `CREATE TRIGGER ${table}_${op.toLowerCase()}_outbox AFTER ${op} ON ${table} BEGIN
     INSERT OR REPLACE INTO sync_outbox (table_name, row_id, changed_at) VALUES ('${table}', NEW.id, NEW.updated_at);
   END;`;

export const SCHEMA_UP = [
  `CREATE TABLE sync_outbox (table_name TEXT NOT NULL, row_id TEXT NOT NULL, changed_at TEXT NOT NULL,
     attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at TEXT, PRIMARY KEY (table_name, row_id));`,
  ...Object.entries(TABLES).map(([t, cols]) => `CREATE TABLE ${t} (${BASE}, ${cols});`),
  ...Object.keys(TABLES).flatMap((t) => [outbox(t, 'INSERT'), outbox(t, 'UPDATE')]),
  `CREATE INDEX expenses_day ON expenses(day); CREATE INDEX incomes_day ON incomes(day);`,
].join('\n');

export const SCHEMA_DOWN = [...Object.keys(TABLES).reverse(), 'sync_outbox']
  .map((t) => `DROP TABLE ${t};`)
  .join('\n');
