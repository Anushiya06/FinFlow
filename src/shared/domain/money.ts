/** All money is integer paise. Rounding rule: half away from zero. */
export type Paise = number;
export const MAX_PAISE = 100_000_000_000; // ₹100 crore, keeps all arithmetic exact

export const isAmount = (v: number): boolean => Number.isInteger(v) && v >= 0 && v <= MAX_PAISE;

export function roundHalfAway(v: number): number {
  return Math.sign(v) * Math.round(Math.abs(v)) || 0;
}

/** Parses typed rupees ("1,250.5") without float arithmetic. Returns null if invalid. */
export function parseRupees(input: string): Paise | null {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(input.replace(/[,\s₹]/g, ''));
  if (!m) return null;
  const paise = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return isAmount(paise) ? paise : null;
}

export const sum = (values: readonly Paise[]): Paise => values.reduce((a, b) => a + b, 0);

/** Splits by whole percentages totalling 100; leftover paise go to the largest remainders. */
export function splitByPercent(total: Paise, percents: readonly number[]): Paise[] {
  if (!isAmount(total) || percents.some((p) => !Number.isInteger(p) || p < 0) || sum(percents) !== 100) {
    throw new RangeError('Invalid split');
  }
  const parts = percents.map((p) => Math.floor((total * p) / 100));
  const order = percents
    .map((p, i) => ({ i, rest: (total * p) % 100 }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let k = 0, left = total - sum(parts); k < left; k++) parts[order[k].i] += 1;
  return parts;
}
