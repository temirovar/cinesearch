import type { Instrumentation } from "next";

/**
 * Server-side observability. Every unhandled request error is written as one
 * structured JSON log line (visible in Vercel logs / any log drain). When
 * `SENTRY_DSN` is set, errors are also reported to Sentry.
 */
export async function register() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
  });
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  const details = error as { message?: unknown; digest?: unknown };
  console.error(
    JSON.stringify({
      level: "error",
      msg: "request_error",
      method: request.method,
      // Path only: query strings can contain user input (search terms).
      path: request.path.split("?")[0],
      routePath: context.routePath,
      routeType: context.routeType,
      digest: typeof details.digest === "string" ? details.digest : undefined,
      error: typeof details.message === "string" ? details.message : String(error),
    }),
  );

  if (!process.env.SENTRY_DSN) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(error, request, context);
};
