import { Day, monthOf } from './dates';
import { Paise, roundHalfAway, sum } from './money';

/** A regular source sets the hourly rate. Money received is recorded separately. */
export type IncomeSource = { monthly: Paise; fromWork: boolean; active: boolean };
export type IncomeEntry = { amount: Paise; day: Day; deletedAt?: string | null };
export type WorkSchedule = { minutesPerDay: number; daysPerMonth: number };

export const workMonthlyIncome = (sources: readonly IncomeSource[]): Paise =>
  sum(sources.filter((s) => s.active && s.fromWork).map((s) => s.monthly));

export const receivedInMonth = (entries: readonly IncomeEntry[], month: string): Paise =>
  sum(entries.filter((e) => !e.deletedAt && monthOf(e.day) === month).map((e) => e.amount));

/** Work time a cost represents, in minutes; null when it cannot be calculated. */
export function workMinutes(cost: Paise, sources: readonly IncomeSource[], w: WorkSchedule): number | null {
  const income = workMonthlyIncome(sources);
  const monthly = w.minutesPerDay * w.daysPerMonth;
  return income > 0 && monthly > 0 ? roundHalfAway((cost * monthly) / income) : null;
}
