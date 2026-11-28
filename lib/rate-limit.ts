/**
 * Rate limiting for CineSearch's `/api/*` route handlers.
 *
 * With `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` set, limits are
 * enforced globally through Upstash Redis (sliding window). Otherwise a
 * per-instance in-memory fixed window is used — weaker on serverless, but it
 * still blunts bursts from a single client.
 */

export interface RateLimitRule {
  /** Requests allowed per window. */
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch milliseconds when the window resets. */
  reset: number;
}

export const RATE_LIMITS = {
  search: { limit: 60, windowMs: 60_000 },
  discover: { limit: 60, windowMs: 60_000 },
  media: { limit: 120, windowMs: 60_000 },
} satisfies Record<string, RateLimitRule>;

export type RateLimitBucket = keyof typeof RATE_LIMITS;

/** Fixed-window counter keyed by client; pure apart from the injected clock. */
export class MemoryRateLimiter {
  private readonly windows = new Map<string, { count: number; reset: number }>();

  constructor(private readonly maxKeys = 10_000) {}

  check(key: string, rule: RateLimitRule, now = Date.now()): RateLimitResult {
    let window = this.windows.get(key);
    if (!window || window.reset <= now) {
      if (this.windows.size >= this.maxKeys) this.prune(now);
      window = { count: 0, reset: now + rule.windowMs };
      this.windows.set(key, window);
    }
    window.count += 1;
    return {
      success: window.count <= rule.limit,
      limit: rule.limit,
      remaining: Math.max(0, rule.limit - window.count),
      reset: window.reset,
    };
  }

  private prune(now: number) {
    for (const [key, window] of this.windows) {
      if (window.reset <= now) this.windows.delete(key);
    }
    // Still full (sustained flood of distinct keys): drop the oldest entries.
    if (this.windows.size >= this.maxKeys) {
      const excess = this.windows.size - Math.floor(this.maxKeys / 2);
      for (const key of [...this.windows.keys()].slice(0, excess))
        this.windows.delete(key);
    }
  }
}

/** Best-effort client identifier from proxy headers (set by Vercel and most hosts). */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "anonymous";
}

const memoryLimiter = new MemoryRateLimiter();

type UpstashLimiter = { limit: (key: string) => Promise<RateLimitResult> };
const upstashLimiters = new Map<RateLimitBucket, Promise<UpstashLimiter | null>>();

function hasUpstash(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

function getUpstashLimiter(bucket: RateLimitBucket): Promise<UpstashLimiter | null> {
  let limiter = upstashLimiters.get(bucket);
  if (!limiter) {
    limiter = (async () => {
      try {
        const [{ Ratelimit }, { Redis }] = await Promise.all([
          import("@upstash/ratelimit"),
          import("@upstash/redis"),
        ]);
        const rule = RATE_LIMITS[bucket];
        return new Ratelimit({
          redis: Redis.fromEnv(),
          limiter: Ratelimit.slidingWindow(
            rule.limit,
            `${Math.round(rule.windowMs / 1000)} s`,
          ),
          prefix: `cinesearch:ratelimit:${bucket}`,
          analytics: false,
        });
      } catch {
        return null;
      }
    })();
    upstashLimiters.set(bucket, limiter);
  }
  return limiter;
}

export async function checkRateLimit(
  headers: Headers,
  bucket: RateLimitBucket,
): Promise<RateLimitResult> {
  const key = `${bucket}:${clientKey(headers)}`;
  if (hasUpstash()) {
    const limiter = await getUpstashLimiter(bucket);
    if (limiter) {
      try {
        return await limiter.limit(key);
      } catch {
        // Redis unreachable: fall back to the local limiter rather than failing open.
      }
    }
  }
  return memoryLimiter.check(key, RATE_LIMITS[bucket]);
}
