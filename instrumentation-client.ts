/**
 * Browser-side error monitoring. Sentry is only downloaded when
 * `NEXT_PUBLIC_SENTRY_DSN` is set at build time; otherwise this is a no-op
 * and adds nothing to the bundle that runs.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  void import("@sentry/nextjs")
    .then((Sentry) =>
      Sentry.init({
        dsn,
        environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
        tracesSampleRate: 0.1,
      }),
    )
    .catch(() => {
      // Monitoring must never break the app.
    });
}
