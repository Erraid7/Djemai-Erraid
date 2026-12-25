"use client";

import { useEffect, useState } from "react";

/** Walks through numbered steps, by hand or on its own. Stops at the last one. */
export function usePlayback(count: number, msPerStep = 3200) {
  const [step, setStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const last = step === count - 1;

  useEffect(() => {
    if (!playing || last) return;
    const timer = setTimeout(() => setStep((s) => (s ?? -1) + 1), msPerStep);
    return () => clearTimeout(timer);
  }, [playing, last, step, msPerStep]);

  return {
    step,
    playing: playing && !last,
    finished: last,
    toggle() {
      if (playing && !last) return setPlaying(false);
      if (step === null || last) setStep(0);
      setPlaying(true);
    },
    pick(next: number | null) {
      setPlaying(false);
      setStep(next);
    },
  };
}
