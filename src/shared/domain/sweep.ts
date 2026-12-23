import { isAmount, Paise, sum } from './money';

export type Allocation = { target: 'emergency' | 'goal' | 'invest' | 'untouched'; goalId?: string; amount: Paise };
export type SweepError = 'empty' | 'bad_amount' | 'over_leftover' | 'duplicate' | 'missing_goal' | 'checklist';

export const leftover = (received: Paise, spent: Paise, alreadySwept: Paise): Paise =>
  Math.max(0, received - spent - alreadySwept);

export function validateSweep(
  allocations: readonly Allocation[],
  available: Paise,
  checklistPassed: boolean,
): SweepError | null {
  if (allocations.some((a) => !isAmount(a.amount))) return 'bad_amount';
  const used = allocations.filter((a) => a.amount > 0);
  if (used.length === 0) return 'empty';
  if (used.some((a) => a.target === 'goal' && !a.goalId)) return 'missing_goal';
  if (new Set(used.map((a) => `${a.target}:${a.goalId ?? ''}`)).size !== used.length) return 'duplicate';
  if (sum(used.map((a) => a.amount)) > available) return 'over_leftover';
  if (!checklistPassed && used.some((a) => a.target === 'invest')) return 'checklist';
  return null;
}
