import { Day, daysLeftInMonth, monthOf } from './dates';
import { Paise, sum } from './money';

export type Spend = { categoryId: string; amount: Paise; day: Day; deletedAt?: string | null };
export type Limit = { categoryId: string; limit: Paise; discretionary: boolean };

export const spentInMonth = (spends: readonly Spend[], month: string, categoryId?: string): Paise =>
  sum(
    spends
      .filter((s) => !s.deletedAt && monthOf(s.day) === month)
      .filter((s) => categoryId === undefined || s.categoryId === categoryId)
      .map((s) => s.amount),
  );

export function limitStatus(spent: Paise, limit: Paise): 'none' | 'green' | 'amber' | 'red' {
  if (limit <= 0) return 'none';
  if (spent >= limit) return 'red';
  return spent * 5 >= limit * 4 ? 'amber' : 'green';
}

/** Today's share of the discretionary money, minus what was already spent today. */
export function safeToSpendToday(limits: readonly Limit[], spends: readonly Spend[], today: Day): Paise {
  const ids = new Set(limits.filter((l) => l.discretionary).map((l) => l.categoryId));
  const mine = spends.filter((s) => ids.has(s.categoryId));
  const spentToday = sum(mine.filter((s) => !s.deletedAt && s.day === today).map((s) => s.amount));
  const beforeToday = spentInMonth(mine, monthOf(today)) - spentToday;
  const budget = sum(limits.filter((l) => l.discretionary).map((l) => l.limit));
  const share = Math.floor(Math.max(0, budget - beforeToday) / daysLeftInMonth(today));
  return Math.max(0, share - spentToday);
}
