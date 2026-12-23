import { safeToSpendToday, spentInMonth } from '../shared/domain/budget';
import { monthOf, toDay } from '../shared/domain/dates';
import { receivedInMonth, workMonthlyIncome } from '../shared/domain/income';
import { isAmount, splitByPercent, sum } from '../shared/domain/money';
import { currentStreak, skipReward } from '../shared/domain/rewards';
import { leftover, validateSweep } from '../shared/domain/sweep';

export type Value = string | number | null;
export type Ctx = {
  exec(sql: string): Promise<void>;
  run(sql: string, params: Value[]): Promise<void>;
  all<T>(sql: string): Promise<T[]>;
  now(): Date;
  uuid(): string;
};
export type Tag = 'need' | 'joy' | 'regret';
type Row = Record<string, any>;

async function insert(c: Ctx, table: string, values: Record<string, Value>, id = c.uuid()) {
  const at = c.now().toISOString();
  const row: Record<string, Value> = { id, created_at: at, updated_at: at, ...values };
  const keys = Object.keys(row);
  await c.run(`INSERT INTO ${table} (${keys.join()}) VALUES (${keys.map(() => '?').join()})`, Object.values(row));
}
async function update(c: Ctx, table: string, id: string, values: Record<string, Value>) {
  const row: Record<string, Value> = { ...values, updated_at: c.now().toISOString() };
  const set = Object.keys(row).map((k) => `${k} = ?`).join();
  await c.run(`UPDATE ${table} SET ${set} WHERE id = ?`, [...Object.values(row), id]);
}
async function atomic(c: Ctx, work: () => Promise<void>) {
  await c.exec('BEGIN IMMEDIATE');
  try {
    await work();
    await c.exec('COMMIT');
  } catch (error) {
    await c.exec('ROLLBACK');
    throw error;
  }
}
const live = (c: Ctx, table: string) => c.all<Row>(`SELECT * FROM ${table} WHERE deleted_at IS NULL ORDER BY rowid`);
function positive(amount: number) {
  if (!isAmount(amount) || amount === 0) throw new RangeError('Enter a valid amount');
}

export async function load(c: Ctx) {
  const [profiles, cats, rows, sources, incomes, goalRows, allocations, sweeps, wishRows, quiet] = await Promise.all(
    ['profile', 'categories', 'expenses', 'income_sources', 'incomes', 'goals', 'sweep_allocations', 'sweeps', 'wishes', 'no_spend_days'].map((t) => live(c, t)),
  );
  const today = toDay(c.now());
  const month = monthOf(today);
  const spends = rows.map((e) => ({ categoryId: e.category_id as string, amount: e.amount as number, day: e.day as string }));
  const categories = cats.filter((k) => !k.archived_at).map((k) => ({
    id: k.id as string, name: k.name as string, emoji: k.emoji as string,
    limit: (k.monthly_limit ?? 0) as number, fun: k.bucket === 'guiltFree', spent: spentInMonth(spends, month, k.id),
  }));
  const thisMonth = new Set(sweeps.filter((s) => s.month === month).map((s) => s.id));
  const swept = sum(allocations.filter((a) => thisMonth.has(a.sweep_id)).map((a) => a.amount));
  const received = receivedInMonth(incomes.map((i) => ({ amount: i.amount, day: i.day })), month);
  return {
    onboarded: Boolean(profiles[0]?.onboarded_at),
    xp: (profiles[0]?.xp ?? 0) as number,
    coins: (profiles[0]?.coins ?? 0) as number,
    streak: currentStreak([...spends.map((s) => s.day), ...quiet.map((q) => q.day as string)], today),
    income: workMonthlyIncome(sources.map((s) => ({ monthly: s.monthly, fromWork: !!s.from_work, active: !!s.active }))),
    received,
    left: leftover(received, spentInMonth(spends, month), swept),
    safeToday: safeToSpendToday(categories.map((k) => ({ categoryId: k.id, limit: k.limit, discretionary: k.fun })), spends, today),
    categories,
    expenses: rows.map((e) => ({ id: e.id as string, amount: e.amount as number, tag: e.tag as Tag | null, day: e.day as string })),
    goals: goalRows.map((g) => ({
      id: g.id as string, name: `${g.emoji} ${g.name}`, target: g.target as number,
      saved: (g.opening_saved + sum(allocations.filter((a) => a.goal_id === g.id).map((a) => a.amount))) as number,
    })),
    wishes: wishRows.filter((w) => w.status === 'waiting').map((w) => ({
      id: w.id as string, name: w.name as string, amount: w.amount as number, at: Date.parse(w.added_at),
    })),
  };
}
export type Snapshot = Awaited<ReturnType<typeof load>>;

const PROFILE = 'me';
const reward = (c: Ctx, coins: number, xp: number) =>
  c.run('UPDATE profile SET coins = max(0, coins + ?), xp = xp + ?, updated_at = ? WHERE id = ?', [coins, xp, c.now().toISOString(), PROFILE]);

export async function onboard(c: Ctx, income: number, values: string[]) {
  positive(income);
  const [fixed, , , fun] = splitByPercent(income, [50, 10, 10, 30]);
  const [rent, food] = splitByPercent(fixed, [65, 35]);
  const [out, shop, travel] = splitByPercent(fun, [40, 40, 20]);
  const seeds = [
    ['Rent', '🏠', 'fixed', rent], ['Groceries', '🛒', 'fixed', food], ['Eating out', '🍛', 'guiltFree', out],
    ['Shopping', '🛍️', 'guiltFree', shop], ['Travel', '🚌', 'guiltFree', travel],
  ] as const;
  const at = c.now().toISOString();
  await atomic(c, async () => {
    await insert(c, 'profile', { values_json: JSON.stringify(values), adult_confirmed_at: at, onboarded_at: at }, PROFILE);
    await insert(c, 'income_sources', { name: 'Salary', monthly: income });
    for (const [name, emoji, bucket, limit] of seeds) {
      await insert(c, 'categories', { name, emoji, color: '#0B6E69', bucket, monthly_limit: limit });
    }
    await insert(c, 'goals', { name: 'Emergency fund', emoji: '🛟', kind: 'emergency', target: income * 3, opening_saved: 0 });
  });
}

export async function addExpense(c: Ctx, amount: number, categoryId: string, tag?: Tag) {
  await atomic(c, await prepareExpense(c, amount, categoryId, tag));
}
async function prepareExpense(c: Ctx, amount: number, categoryId: string, tag?: Tag) {
  positive(amount);
  const before = await load(c);
  const today = toDay(c.now());
  const first = !before.expenses.some((e) => e.day === today);
  const minutes = before.income ? Math.round((amount * 176 * 60) / before.income) : null;
  return async () => {
    await insert(c, 'expenses', { category_id: categoryId, amount, day: today, tag: tag ?? null, work_minutes: minutes });
    await reward(c, (first ? 10 : 0) - (tag === 'regret' ? 15 : 0), 10);
  };
}

export async function addIncome(c: Ctx, amount: number) {
  positive(amount);
  await insert(c, 'incomes', { amount, day: toDay(c.now()) });
}

export async function sweepToEmergency(c: Ctx, amount: number) {
  const { left } = await load(c);
  const goal = (await live(c, 'goals')).find((g) => g.kind === 'emergency');
  const error = validateSweep([{ target: 'emergency', amount }], left, false);
  if (error || !goal) throw new RangeError(error === 'over_leftover' ? 'That is more than you have left this month' : 'Enter a valid amount');
  const id = c.uuid();
  await atomic(c, async () => {
    await insert(c, 'sweeps', { month: monthOf(toDay(c.now())), leftover: left }, id);
    await insert(c, 'sweep_allocations', { sweep_id: id, goal_id: goal.id, target: 'emergency', amount });
  });
}

export async function noSpend(c: Ctx) {
  const day = toDay(c.now());
  const { expenses } = await load(c);
  if (expenses.some((e) => e.day === day)) throw new RangeError('You already logged spending today');
  if ((await live(c, 'no_spend_days')).some((d) => d.day === day)) return;
  await insert(c, 'no_spend_days', { day });
  await reward(c, 10, 0);
}

export async function addWish(c: Ctx, name: string, amount: number) {
  positive(amount);
  await insert(c, 'wishes', { name: name.trim(), amount, added_at: c.now().toISOString() });
}

export async function resolveWish(c: Ctx, id: string, skipped: boolean, categoryId?: string) {
  const wish = (await live(c, 'wishes')).find((w) => w.id === id);
  if (!wish || wish.status !== 'waiting') return;
  const xp = skipped ? skipReward({ addedAt: Date.parse(wish.added_at), status: 'waiting' }, c.now().getTime()) : 0;
  if (!skipped && !categoryId) throw new RangeError('Choose a category');
  const record = skipped ? null : await prepareExpense(c, wish.amount, categoryId!);
  await atomic(c, async () => {
    await record?.();
    await update(c, 'wishes', id, { status: skipped ? 'skipped' : 'bought' });
    if (xp) await reward(c, 0, xp);
  });
}
