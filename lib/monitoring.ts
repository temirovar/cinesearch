/**
 * Client-side error reporting. Sentry is only downloaded and used when
 * `NEXT_PUBLIC_SENTRY_DSN` is set at build time; otherwise this just logs.
 */
export function reportError(error: unknown, context?: Record<string, unknown>) {
  console.error(error);
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  void import("@sentry/nextjs")
    .then((Sentry) =>
      Sentry.captureException(error, context ? { extra: context } : undefined),
    )
    .catch(() => {
      // Reporting must never break the UI.
    });
}
