import { NextResponse } from "next/server";
import { LIMIT, REFILL_MS, refill, take, type Bucket } from "@/lib/rateLimit";

// Counted in memory, so each server instance keeps its own count. Enough to
// show the idea; a busy API would keep it somewhere shared, such as Redis.
const buckets = new Map<string, Bucket>();
const MAX_VISITORS = 1000;

/** A request that costs a token, made to be sent too often. */
export async function GET(request: Request) {
  const visitor =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for") ??
    "anon";
  const now = Date.now();
  if (buckets.size >= MAX_VISITORS) {
    // Someone whose tokens are all back is the same as someone new.
    for (const [key, bucket] of buckets) if (refill(bucket, now) >= LIMIT) buckets.delete(key);
  }

  const { allowed, bucket, retryMs } = take(buckets.get(visitor), now);
  buckets.set(visitor, bucket);

  const [status, statusText] = allowed ? [200, "OK"] : [429, "Too Many Requests"];
  return NextResponse.json(
    {
      status,
      statusText,
      data: {
        ...(allowed ? { message: "Let through." } : { error: "Too many requests. Slow down a little." }),
        tokens: Math.round(bucket.tokens * 100) / 100,
        limit: LIMIT,
        oneBackEveryMs: REFILL_MS,
      },
    },
    { status, headers: allowed ? undefined : { "Retry-After": String(Math.ceil(retryMs / 1000)) } },
  );
}
