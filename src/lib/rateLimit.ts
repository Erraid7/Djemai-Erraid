/**
 * A limiter you can watch. Every visitor holds up to LIMIT tokens: a request
 * costs one, and one comes back every REFILL_MS. Known as a token bucket.
 */
export const HAMMER_URL = "/api/playground/hammer";
export const LIMIT = 5;
export const REFILL_MS = 2000;

/** How many tokens someone had, and when that was true. */
export type Bucket = { tokens: number; at: number };

/** Tokens held now, counting those that came back since. May be a fraction. */
export const refill = ({ tokens, at }: Bucket, now: number) =>
  Math.min(LIMIT, tokens + Math.max(0, now - at) / REFILL_MS);

/** Tries to spend a token. `retryMs` is how long until there is one again. */
export function take(bucket: Bucket | undefined, now: number) {
  const held = bucket ? refill(bucket, now) : LIMIT;
  const allowed = held >= 1;
  const tokens = allowed ? held - 1 : held;
  return {
    allowed,
    bucket: { tokens, at: now },
    retryMs: tokens >= 1 ? 0 : Math.ceil((1 - tokens) * REFILL_MS),
  };
}
