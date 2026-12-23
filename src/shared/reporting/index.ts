import * as Sentry from '@sentry/react-native';
import { flags } from '../flags';
import { scrub } from './scrub';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
const enabled = flags.crashReporting && Boolean(dsn);

export function startReporting() {
  if (enabled) Sentry.init({ dsn, sendDefaultPii: false, beforeBreadcrumb: () => null, beforeSend: (e) => scrub(e) });
}
export function reportError(error: Error) {
  if (enabled) Sentry.captureException(error);
}
