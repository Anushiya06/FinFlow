/** Calendar days are local "YYYY-MM-DD" strings. */
export type Day = string;

const pad = (n: number) => String(n).padStart(2, '0');
export const toDay = (d: Date): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthOf = (day: Day): string => day.slice(0, 7);

const utc = (day: Day) => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
export const addDays = (day: Day, n: number): Day => new Date(utc(day) + n * 864e5).toISOString().slice(0, 10);

/** Days remaining in the month, including this one. */
export function daysLeftInMonth(day: Day): number {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate() - d + 1;
}
