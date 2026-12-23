import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ErrorBoundary } from '../ErrorBoundary';

let broken = true;
function Child() {
  if (broken) throw new Error('boom');
  return <Text>Recovered</Text>;
}

test('shows a fallback, reports the error and recovers on retry', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const onError = jest.fn();
  await render(<ErrorBoundary onError={onError}><Child /></ErrorBoundary>);
  expect(screen.getByText('Something went wrong')).toBeTruthy();
  expect(onError).toHaveBeenCalled();
  broken = false;
  await fireEvent.press(screen.getByText('Try again'));
  expect(screen.getByText('Recovered')).toBeTruthy();
});
