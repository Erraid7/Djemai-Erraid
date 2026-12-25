import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/playground/hammer/route";
import { LIMIT, REFILL_MS, refill, take, type Bucket } from "@/lib/rateLimit";

describe("the rate limit", () => {
  it("lets LIMIT requests through at once, then refuses", () => {
    let bucket: Bucket | undefined;
    const allowed = Array.from({ length: LIMIT + 2 }, () => {
      const outcome = take(bucket, 1000);
      bucket = outcome.bucket;
      return outcome.allowed;
    });
    expect(allowed).toEqual([...Array<boolean>(LIMIT).fill(true), false, false]);
  });

  it("gives one back every REFILL_MS, and says how long to wait", () => {
    const empty = { tokens: 0, at: 0 };
    expect(take(empty, REFILL_MS / 2)).toMatchObject({ allowed: false, retryMs: REFILL_MS / 2 });
    expect(take(empty, REFILL_MS).allowed).toBe(true);
    // Refused requests don't push the wait back.
    const refused = take(empty, REFILL_MS / 2).bucket;
    expect(take(refused, REFILL_MS).allowed).toBe(true);
  });

  it("never holds more than LIMIT, even if the clock goes back", () => {
    expect(refill({ tokens: 1, at: 0 }, REFILL_MS * 100)).toBe(LIMIT);
    expect(refill({ tokens: 1, at: 5000 }, 0)).toBe(1);
  });

  it("counts each visitor separately, and answers 429 with Retry-After", async () => {
    const call = (ip: string) => GET(new Request("http://localhost", { headers: { "x-forwarded-for": ip } }));
    const answers = [];
    for (let i = 0; i <= LIMIT; i++) answers.push(await call("10.0.0.1"));
    expect(answers.map((a) => a.status)).toEqual([...Array<number>(LIMIT).fill(200), 429]);
    expect(answers.at(-1)!.headers.get("Retry-After")).toBe("2");
    expect((await call("10.0.0.2")).status).toBe(200);
  });
});
