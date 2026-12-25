"use client";

import { useEffect, useState } from "react";
import { STARS, Tiles } from "@/components/site/Tiles";
import { pageUncovered } from "@/lib/loading";
import { useClient } from "./ClientProvider";
import { TileWake } from "./TileWake";

/** Resolves once the page is in view and has finished changing, so nothing plays behind it. */
async function pageSettled() {
  await pageUncovered();
  const changing = document
    .getAnimations()
    .filter((a) => a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith("::view-transition"));
  await Promise.allSettled(changing.map((a) => a.finished));
}

/**
 * The tiles behind every page. Each request that succeeds lights a star and
 * sends a wave through the others. Once all are lit, they take turns.
 */
export function LiveTiles() {
  const { result } = useClient();
  const [answers, setAnswers] = useState(0);

  useEffect(() => {
    if (!result || result.status < 200 || result.status >= 300) return;
    let current = true;
    void pageSettled().then(() => {
      if (current) setAnswers((n) => n + 1);
    });
    return () => {
      current = false;
    };
  }, [result]);

  return (
    <Tiles
      // Never taller than the page, or short ones would scroll into nothing.
      className="tiles-page bottom-auto h-190 max-h-full"
      lit={answers}
      wave={answers ? { id: answers, star: (answers - 1) % STARS.length } : undefined}
    >
      <TileWake />
    </Tiles>
  );
}
