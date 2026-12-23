import { limitStatus, safeToSpendToday, spentInMonth } from '../budget';
import { addDays, daysLeftInMonth, toDay } from '../dates';
import { receivedInMonth, workMinutes } from '../income';
import { parseRupees, roundHalfAway, splitByPercent, sum } from '../money';
import { COOLING_OFF_MS, currentStreak, level, skipReward } from '../rewards';
import { Allocation, leftover, validateSweep } from '../sweep';

describe('money', () => {
  test('parses rupees exactly and rejects bad input', () => {
    expect(parseRupees('₹1,250.5')).toBe(125050);
    expect(parseRupees('19.99')).toBe(1999);
    for (const bad of ['', '-1', '1e9', 'abc', '1.234', '9999999999']) expect(parseRupees(bad)).toBeNull();
  });
  test('rounds half away from zero', () => {
    expect([2.5, -2.5, 0].map(roundHalfAway)).toEqual([3, -3, 0]);
  });
  test('splits never lose a paisa', () => {
    for (const total of [0, 1, 99, 100001, 4500000]) {
      expect(sum(splitByPercent(total, [50, 10, 10, 30]))).toBe(total);
    }
    expect(() => splitByPercent(100, [50, 40])).toThrow(RangeError);
  });
});

describe('dates', () => {
  test('handles month, year and leap boundaries', () => {
    expect(toDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysLeftInMonth('2028-02-01')).toBe(29);
    expect(daysLeftInMonth('2026-12-31')).toBe(1);
  });
});

describe('budget', () => {
  const spends = [
    { categoryId: 'out', amount: 100000, day: '2026-11-30' },
    { categoryId: 'out', amount: 40000, day: '2026-12-02' },
    { categoryId: 'out', amount: 10000, day: '2026-12-23' },
    { categoryId: 'out', amount: 99999, day: '2026-12-23', deletedAt: 'x' },
    { categoryId: 'rent', amount: 1200000, day: '2026-12-01' },
  ];
  const limits = [
    { categoryId: 'out', limit: 310000, discretionary: true },
    { categoryId: 'rent', limit: 1200000, discretionary: false },
  ];
  test('monthly totals reset and ignore deleted rows', () => {
    expect(spentInMonth(spends, '2026-12', 'out')).toBe(50000);
    expect(spentInMonth(spends, '2027-01')).toBe(0);
  });
  test('safe to spend subtracts today from the daily share', () => {
    expect(safeToSpendToday(limits, spends, '2026-12-23')).toBe(20000);
    expect(safeToSpendToday([], spends, '2026-12-23')).toBe(0);
  });
  test('limit status', () => {
    expect([[0, 0], [79, 100], [80, 100], [100, 100]].map(([s, l]) => limitStatus(s, l))).toEqual([
      'none', 'green', 'amber', 'red',
    ]);
  });
});

describe('income', () => {
  const sources = [
    { monthly: 4500000, fromWork: true, active: true },
    { monthly: 500000, fromWork: false, active: true },
  ];
  const schedule = { minutesPerDay: 480, daysPerMonth: 22 };
  test('one-off money received never changes the work-hour cost', () => {
    const entries = [{ amount: 9000000, day: '2026-12-10' }];
    expect(receivedInMonth(entries, '2026-12')).toBe(9000000);
    expect(workMinutes(450000, sources, schedule)).toBe(1056);
  });
  test('returns null without work income', () => {
    expect(workMinutes(100, [], schedule)).toBeNull();
  });
});

describe('sweep', () => {
  const invest: Allocation = { target: 'invest', amount: 500 };
  const emergency: Allocation = { target: 'emergency', amount: 600 };
  test('never exceeds what is left, including earlier sweeps', () => {
    expect(leftover(5000, 3000, 1000)).toBe(1000);
    expect(leftover(1000, 3000, 0)).toBe(0);
    expect(validateSweep([emergency], 1000, true)).toBeNull();
    expect(validateSweep([emergency, invest], 1000, true)).toBe('over_leftover');
  });
  test('rejects invalid allocations', () => {
    expect(validateSweep([], 1000, true)).toBe('empty');
    expect(validateSweep([{ target: 'invest', amount: -1 }], 1000, true)).toBe('bad_amount');
    expect(validateSweep([{ target: 'goal', amount: 1 }], 1000, true)).toBe('missing_goal');
    expect(validateSweep([invest, invest], 1000, true)).toBe('duplicate');
    expect(validateSweep([invest], 1000, false)).toBe('checklist');
  });
});

describe('rewards', () => {
  test('gives skip XP only after 24 hours, once', () => {
    const wish = { addedAt: 0, status: 'waiting' as const };
    expect(skipReward(wish, COOLING_OFF_MS - 1)).toBe(0);
    expect(skipReward(wish, COOLING_OFF_MS)).toBe(50);
    expect(skipReward({ ...wish, status: 'skipped' }, COOLING_OFF_MS)).toBe(0);
  });
  test('streak breaks after a missed day', () => {
    const days = ['2026-12-21', '2026-12-22'];
    expect(currentStreak(days, '2026-12-23')).toBe(2);
    expect(currentStreak(days, '2026-12-24')).toBe(0);
    expect(level(340)).toBe(2);
  });
});
