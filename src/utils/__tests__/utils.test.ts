import { daysLeft, inr, lifeHours, limitColor } from '..';

test('formats rupees with Indian grouping', () => expect(inr(12345600)).toBe('₹1,23,456'));
test('limit colour changes at 80% and 100%', () => {
  expect([0.79, 0.8, 1].map(limitColor)).toEqual(['green', 'amber', 'red']);
});
test('life hours handles zero income', () => {
  expect(lifeHours(1760, 17600)).toBe(17.6);
  expect(lifeHours(100, 0)).toBe(0);
});
test('days left includes today', () => {
  expect(daysLeft(new Date(2026, 11, 31))).toBe(1);
  expect(daysLeft(new Date(2028, 1, 1))).toBe(29);
});
