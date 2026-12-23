import { addDays, Day } from './dates';

export const COOLING_OFF_MS = 24 * 60 * 60 * 1000;
export const SKIP_XP = 50;
export type Wish = { addedAt: number; status: 'waiting' | 'bought' | 'skipped' };

/** XP only for skipping a still-waiting wish after the full 24 hours. */
export const skipReward = (wish: Wish, now: number): number =>
  wish.status === 'waiting' && now - wish.addedAt >= COOLING_OFF_MS ? SKIP_XP : 0;

/** Active days are days with a logged expense or a "no spend" tap. */
export function currentStreak(activeDays: readonly Day[], today: Day): number {
  const days = new Set(activeDays);
  let day = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  for (; days.has(day); day = addDays(day, -1)) n++;
  return n;
}

export const level = (xp: number): number => Math.floor(Math.max(0, xp) / 200) + 1;
