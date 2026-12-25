"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  HIDDEN_ROUTES,
  type DiscoverableEndpoint,
  keyOf,
  match,
  readDiscovered,
  writeDiscovered,
} from "@/lib/discovery";

export type DiscoveryState = {
  /** Persisted keys, e.g. "GET /api/coffee". */
  discovered: Set<string>;
  /** How many hidden routes have been found. */
  count: number;
  total: number;
  /** Most recent secret found, awaiting its celebration toast. */
  celebration: DiscoverableEndpoint | null;
  dismissCelebration: () => void;
  /** Call once per completed request. */
  record: (method: string, url: string, status: number) => void;
};

export function useDiscovery(): DiscoveryState {
  const [discovered, setDiscovered] = useState<Set<string>>(() => new Set());
  const [celebration, setCelebration] = useState<DiscoverableEndpoint | null>(
    null,
  );
  // Mirrors state so `record` can dedupe without depending on the latest
  // render's closure (it's called from async request handlers).
  const discoveredRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const stored = readDiscovered();
    discoveredRef.current = stored;
    // Intentional: localStorage is unavailable during SSR, so first paint is
    // always the empty set and this reconciles it on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDiscovered(stored);
  }, []);

  const record = useCallback((method: string, url: string, status: number) => {
    // A 404 or a network failure means they guessed a route that isn't there.
    // Guessing wrong shouldn't tick the counter.
    if (status === 0 || status === 404) return;

    const entry = match(method, url);
    if (!entry) return;

    const key = keyOf(method, url);
    if (discoveredRef.current.has(key)) return;

    const next = new Set(discoveredRef.current).add(key);
    discoveredRef.current = next;
    writeDiscovered(next);
    setDiscovered(next);

    // Only the unlisted ones are worth interrupting someone for.
    if (entry.secret) setCelebration(entry);
  }, []);

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const count = HIDDEN_ROUTES.filter((e) => discovered.has(keyOf(e.method, e.url))).length;

  return {
    discovered,
    count,
    total: HIDDEN_ROUTES.length,
    celebration,
    dismissCelebration,
    record,
  };
}
