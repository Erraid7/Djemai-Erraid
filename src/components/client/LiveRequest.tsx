"use client";

import { useEffect, useRef, useState } from "react";
import type { ApiRequest } from "@/lib/routes";
import { useClient, type Result } from "./ClientProvider";
import { Method, StatusLabel } from "./Method";

/** Runs once, the first time the element scrolls into view. */
export function useWhenSeen(action: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(action);
  useEffect(() => {
    latest.current = action;
  });
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      latest.current();
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return ref;
}

/**
 * The request behind one section of a page. It's really sent when the section
 * comes into view, so scrolling fills the History panel.
 */
export function LiveRequest({ request }: { request: ApiRequest }) {
  const { probe } = useClient();
  const [result, setResult] = useState<Result | null>(null);
  const ref = useWhenSeen(() => void probe(request).then(setResult));
  return (
    <div ref={ref} dir="ltr" className="mono flex min-h-5 flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
      <Method name={request.method} className="text-[13px]" />
      <span>{request.url}</span>
      {result ? <StatusLabel result={result} /> : null}
    </div>
  );
}
