/**
 * Rate limiting abstraction (Zero Trust: "Defense in depth").
 * Fase 0 ships an in-memory fixed-window limiter for local dev; swap
 * `InMemoryRateLimiter` for a Redis-backed implementation before production
 * (multiple app instances need a shared store).
 */
export interface RateLimiter {
  /** Returns true if the request is allowed, false if it should be rejected. */
  consume(key: string, limit: number, windowSeconds: number): Promise<boolean>;
}

export class InMemoryRateLimiter implements RateLimiter {
  private buckets = new Map<string, { count: number; resetAt: number }>();

  async consume(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    const now = Date.now();
    const bucket = this.buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
      return true;
    }

    if (bucket.count >= limit) return false;

    bucket.count += 1;
    return true;
  }
}

export const rateLimiter: RateLimiter = new InMemoryRateLimiter();
