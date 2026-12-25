"use client";

import { useEffect, useRef } from "react";

const DURATION = 1400;

/** A number that counts up the first time it's seen. Without JavaScript, it's simply there. */
export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = (n: number) => n.toLocaleString("en-US") + suffix;

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const final = el.textContent;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - start) / DURATION);
        el.textContent = progress < 1 ? Math.round(to * (1 - (1 - progress) ** 3)).toLocaleString("en-US") + suffix : final;
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = final;
    };
  }, [to, suffix]);

  return (
    <>
      <span className="sr-only">{text(to)}</span>
      <span ref={ref} aria-hidden className="tabular-nums">{text(to)}</span>
    </>
  );
}

/** Counts up to figures such as "750+". Anything else, such as "20% → 46%", is shown as it is. */
export function Figure({ value }: { value: string }) {
  const [, digits, suffix] = /^([\d,]+)([+%]?)$/.exec(value) ?? [];
  return digits ? <CountUp to={Number(digits.replaceAll(",", ""))} suffix={suffix} /> : value;
}
