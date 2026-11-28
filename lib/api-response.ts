import "server-only";

import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";
import { checkRateLimit, type RateLimitBucket } from "@/lib/rate-limit";
import type { TmdbResult } from "@/lib/tmdb";
import type { ApiErrorBody } from "@/types/media";

/** Seconds a successful response may be served from the CDN before revalidating. */
export const API_CACHE_SECONDS = 600;

export function jsonError(
  code: string,
  message: string,
  status: number,
  headers: Record<string, string> = {},
): Response {
  const body: ApiErrorBody = { error: { code, message } };
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export function badRequest(message: string): Response {
  return jsonError("bad_request", message, 400);
}

/** Returns a 429 response when the client exceeded the bucket's limit, else null. */
export async function rateLimit(
  request: Request,
  bucket: RateLimitBucket,
): Promise<Response | null> {
  const result = await checkRateLimit(request.headers, bucket);
  if (result.success) return null;
  const retryAfter = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
  return jsonError("rate_limited", "Too many requests. Please slow down.", 429, {
    "Retry-After": String(retryAfter),
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": "0",
  });
}

/** UI locale passed by the client (`?locale=ru`); defaults to English. */
export function localeFrom(params: URLSearchParams): Locale {
  const value = params.get("locale");
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Convert a TMDB result into a JSON response with CDN caching on success. */
export function respond<T>(
  result: TmdbResult<T>,
  maxAge: number = API_CACHE_SECONDS,
): Response {
  if (!result.ok) {
    const { code, message, status } = result.error;
    return jsonError(code, message, status);
  }
  return Response.json(result.data, {
    headers: {
      "Cache-Control": `public, max-age=60, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 6}`,
    },
  });
}
