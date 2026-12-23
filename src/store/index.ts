import * as Crypto from 'expo-crypto';
import { Alert } from 'react-native';
import { create } from 'zustand';
import * as finance from '../data/finance';
import { openAppDatabase } from '../db/open';

export type { Tag } from '../data/finance';

async function context(): Promise<finance.Ctx> {
  const db = await openAppDatabase();
  return {
    exec: (q) => db.execAsync(q),
    run: async (q, p) => void (await db.runAsync(q, p)),
    all: (q) => db.getAllAsync(q),
    now: () => new Date(),
    uuid: () => Crypto.randomUUID(),
  };
}

type State = finance.Snapshot & {
  ready: boolean;
  refresh: () => Promise<void>;
  finish: (income: number, values: string[]) => Promise<void>;
  add: (amount: number, categoryId: string, tag?: finance.Tag) => Promise<void>;
  noSpend: () => Promise<void>;
  addIncome: (amount: number) => Promise<void>;
  sweep: (amount: number) => Promise<void>;
  wish: (name: string, amount: number) => Promise<void>;
  resolve: (id: string, skipped: boolean, categoryId?: string) => Promise<void>;
};

export const useStore = create<State>()((set) => {
  let queue: Promise<void> = Promise.resolve();
  // One database operation at a time, so transactions never overlap.
  const run = (work: (c: finance.Ctx) => Promise<void>) => {
    queue = queue.then(async () => {
      try {
        const c = await context();
        await work(c);
        set({ ...(await finance.load(c)), ready: true });
      } catch (error) {
        Alert.alert('Not saved', error instanceof RangeError ? error.message : 'Something went wrong. Please try again.');
      }
    });
    return queue;
  };
  return {
    ready: false, onboarded: false, xp: 0, coins: 0, streak: 0, income: 0, received: 0, left: 0, safeToday: 0,
    categories: [], expenses: [], goals: [], wishes: [],
    refresh: () => run(async () => {}),
    finish: (income, values) => run((c) => finance.onboard(c, income, values)),
    add: (amount, categoryId, tag) => run((c) => finance.addExpense(c, amount, categoryId, tag)),
    noSpend: () => run(finance.noSpend),
    addIncome: (amount) => run((c) => finance.addIncome(c, amount)),
    sweep: (amount) => run((c) => finance.sweepToEmergency(c, amount)),
    wish: (name, amount) => run((c) => finance.addWish(c, name, amount)),
    resolve: (id, skipped, categoryId) => run((c) => finance.resolveWish(c, id, skipped, categoryId)),
  };
});
