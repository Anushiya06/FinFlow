import { scrub } from '../scrub';

test('removes personal data and error messages', () => {
  const out = scrub({ user: { id: 'x' }, extra: { amount: 5 }, breadcrumbs: [], exception: { values: [{ value: 'Rs 500 at shop' }] } });
  expect(out).toEqual({ exception: { values: [{}] } });
});
