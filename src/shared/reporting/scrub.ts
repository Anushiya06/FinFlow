type Event = { user?: unknown; request?: unknown; extra?: unknown; breadcrumbs?: unknown; exception?: { values?: { value?: string }[] } };

/** Keeps the error type and stack; drops everything that could carry personal or money data. */
export function scrub<T extends Event>(event: T): T {
  const { user, request, extra, breadcrumbs, ...safe } = event;
  safe.exception?.values?.forEach((v) => delete v.value);
  return safe as T;
}
