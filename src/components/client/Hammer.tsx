"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "@/components/site/Star";
import { t } from "@/lib/i18n";
import { HAMMER_URL, LIMIT, REFILL_MS, refill, type Bucket } from "@/lib/rateLimit";
import { cn } from "@/lib/utils";
import { useClient } from "./ClientProvider";
import { Method } from "./Method";

type Shot = { id: number; status: number | null };
const SHOWN = 16;
const BURST = 10;
const BURST_GAP_MS = 90;

/** Rate limiting you can feel: press too fast, and the server says stop. */
export function Hammer() {
  const { probe } = useClient();
  const [shots, setShots] = useState<Shot[]>([]);
  const [bucket, setBucket] = useState<Bucket>({ tokens: LIMIT, at: 0 });
  const [now, setNow] = useState(0);
  const [bursting, setBursting] = useState(false);
  const lastId = useRef(0);
  const newest = useRef(0);
  const timers = useRef<number[]>([]);

  const held = refill(bucket, now);
  const waiting = held < LIMIT;
  // Only runs while stars are coming back.
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, [waiting]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  async function shoot() {
    const id = ++lastId.current;
    setShots((all) => [...all, { id, status: null }].slice(-SHOWN));
    const { status, body } = await probe({ method: "GET", url: HAMMER_URL });
    setShots((all) => all.map((shot) => (shot.id === id ? { id, status } : shot)));
    const { tokens } = (body.data ?? {}) as { tokens?: number };
    // Answers can arrive out of order; the last one sent knows best.
    if (tokens === undefined || id < newest.current) return;
    newest.current = id;
    const at = Date.now();
    setBucket({ tokens, at });
    setNow(at);
  }

  function burst() {
    if (bursting) return;
    setBursting(true);
    timers.current = Array.from({ length: BURST }, (_, i) =>
      window.setTimeout(() => {
        void shoot();
        if (i === BURST - 1) setBursting(false);
      }, i * BURST_GAP_MS),
    );
  }

  const last = shots.findLast((shot) => shot.status !== null)?.status ?? null;
  const left = Math.floor(held);
  const h = t.hammer;

  return (
    <div className="grid overflow-hidden rounded-xl border border-border-strong bg-surface shadow-soft @3xl:grid-cols-[1fr_1.15fr]">
      <div className="p-5 @xl:p-7">
        <p className="flex items-baseline justify-between gap-3">
          <span className="text-lg font-semibold">{h.left}</span>
          <span className="font-display text-3xl font-bold tabular-nums">
            {left}
            <span className="text-lg text-muted-foreground"> / {LIMIT}</span>
          </span>
        </p>
        <div role="img" aria-label={h.leftOf(left, LIMIT)} className="mt-4 flex justify-between gap-2">
          {Array.from({ length: LIMIT }, (_, i) => {
            const full = i < left;
            return (
              <span key={i} className="relative size-12 @xl:size-14">
                <Star className="size-full fill-surface-2 stroke-border-strong" />
                <span
                  className={cn("absolute inset-0 transition-[scale,opacity,rotate] duration-300 ease-out-expo", !full && "rotate-45")}
                  // The next star to come back grows as it does.
                  style={{ scale: full ? 1 : i === left ? (held - left) * 0.8 : 0, opacity: full ? 1 : 0.5 }}
                >
                  <Star className="size-full fill-primary stroke-primary" />
                </span>
              </span>
            );
          })}
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{h.rule(REFILL_MS / 1000)}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => void shoot()} className="press btn-primary rounded-lg px-6 py-3 font-semibold">
            {h.send}
          </button>
          <button type="button" aria-disabled={bursting} onClick={burst} className="press btn-quiet rounded-lg px-5 py-3 font-semibold">
            {h.burst(BURST)}
          </button>
        </div>
      </div>

      <div className="flex flex-col border-border bg-surface-2 p-5 @max-3xl:border-t @xl:p-7 @3xl:border-s">
        <p dir="ltr" className="mono text-[13px]">
          <Method name="GET" className="text-[13px]" /> {HAMMER_URL}
        </p>
        <ol dir="ltr" aria-label={h.answers} className="mt-4 grid min-h-24 grid-cols-4 content-start gap-2 @xl:grid-cols-8 @3xl:grid-cols-4 @5xl:grid-cols-8">
          {shots.map(({ id, status }) => (
            <li
              key={`${id}-${status}`}
              className={cn(
                "mono grid h-10 place-items-center rounded-md border text-[13px] font-semibold",
                status === null
                  ? "border-dashed border-border-strong text-muted-foreground"
                  : status === 200
                    ? "pop border-primary/50 bg-primary/10 text-primary"
                    : "pop border-danger/50 bg-danger/10 text-danger",
              )}
            >
              {status ?? "…"}
            </li>
          ))}
        </ol>
        <p role="status" className="mt-auto pt-5 text-lg leading-snug font-medium">
          {last === null ? h.idle : last === 200 ? h.allowed : last === 429 ? (left ? h.back : h.refused) : t.inspector.statuses[0]}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{h.why}</p>
      </div>
    </div>
  );
}
