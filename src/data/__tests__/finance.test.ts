import { memoryDb } from '../../testing/sqlite';
import { migrate } from '../../db/migrate';
import * as f from '../finance';

async function setup() {
  const raw = memoryDb();
  let time = new Date(2026, 11, 10, 12);
  let n = 0;
  const c: f.Ctx = {
    exec: async (q) => void raw.exec(q),
    run: async (q, p) => void raw.prepare(q).run(...p),
    all: async <T>(q: string) => raw.prepare(q).all() as T[],
    now: () => time,
    uuid: () => `id${++n}`,
  };
  await migrate({ exec: c.exec, first: async <T>(q: string) => raw.prepare(q).get() as T });
  await f.onboard(c, 4500000, ['Family']);
  return { c, travelTo: (d: Date) => (time = d) };
}

test('starts with no demo data', async () => {
  const s = await f.load((await setup()).c);
  expect(s).toMatchObject({ onboarded: true, coins: 0, xp: 0, streak: 0, expenses: [], income: 4500000 });
  expect(s.categories.reduce((t, k) => t + k.limit, 0)).toBe(3600000);
});

test('monthly spending resets and extra income keeps the salary rate', async () => {
  const { c, travelTo } = await setup();
  const [rent] = (await f.load(c)).categories;
  await f.addExpense(c, 10000, rent.id);
  await f.addIncome(c, 900000);
  expect((await f.load(c)).income).toBe(4500000);
  travelTo(new Date(2027, 0, 1));
  const next = await f.load(c);
  expect(next.categories[0].spent).toBe(0);
  expect(next.expenses).toHaveLength(1);
});

test('sweep cannot exceed what is left', async () => {
  const { c } = await setup();
  await f.addIncome(c, 1000);
  await expect(f.sweepToEmergency(c, 1001)).rejects.toThrow('more than you have left');
  await f.sweepToEmergency(c, 1000);
  await expect(f.sweepToEmergency(c, 1)).rejects.toThrow(RangeError);
  expect((await f.load(c)).goals[0].saved).toBe(1000);
});

test('skipping a wish gives XP only after 24 hours', async () => {
  const { c, travelTo } = await setup();
  await f.addWish(c, 'A', 100);
  await f.resolveWish(c, (await f.load(c)).wishes[0].id, true);
  expect((await f.load(c)).xp).toBe(0);
  await f.addWish(c, 'B', 100);
  travelTo(new Date(2026, 11, 12));
  await f.resolveWish(c, (await f.load(c)).wishes[0].id, true);
  expect((await f.load(c)).xp).toBe(50);
});

test('rewards, no-spend days and invalid input', async () => {
  const { c, travelTo } = await setup();
  await f.noSpend(c);
  await f.noSpend(c);
  expect(await f.load(c)).toMatchObject({ coins: 10, streak: 1 });
  travelTo(new Date(2026, 11, 11));
  const id = (await f.load(c)).categories[0].id;
  await f.addExpense(c, 100, id, 'regret');
  expect(await f.load(c)).toMatchObject({ coins: 5, xp: 10, streak: 2 });
  await expect(f.noSpend(c)).rejects.toThrow('already logged');
  await expect(f.addExpense(c, 0, id)).rejects.toThrow(RangeError);
  await expect(f.addExpense(c, 100, 'missing')).rejects.toThrow('FOREIGN KEY');
  await f.addWish(c, 'C', 100);
  const wish = (await f.load(c)).wishes[0];
  await expect(f.resolveWish(c, wish.id, false)).rejects.toThrow('category');
  await f.resolveWish(c, wish.id, false, id);
  expect((await f.load(c)).expenses).toHaveLength(2);
  await f.resolveWish(c, wish.id, true);
  expect((await f.load(c)).wishes).toHaveLength(0);
});

test('a failed onboarding is rolled back', async () => {
  const { c } = await setup();
  await expect(f.onboard(c, 4500000, [])).rejects.toThrow();
  expect((await f.load(c)).categories).toHaveLength(5);
});
