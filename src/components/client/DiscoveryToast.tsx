"use client";

import { useEffect } from "react";
import { Sparkles, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { useClient } from "./ClientProvider";

/** Small reward for reaching a route that isn't linked anywhere. */
export function DiscoveryToast() {
  const { discovery } = useClient();
  const { celebration, dismissCelebration, count, total } = discovery;

  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(dismissCelebration, 6000);
    return () => clearTimeout(timer);
  }, [celebration, dismissCelebration]);

  return (
    <div
      role="status"
      className="pointer-events-auto fixed end-4 bottom-4 z-50 w-[min(21rem,calc(100vw-2rem))]"
    >
      {celebration ? (
        <div
          key={celebration.url}
          className="pop flex items-start gap-3 rounded-lg border border-primary/50 bg-surface p-4 shadow-lift"
        >
          <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{count === total ? t.toast.all : t.toast.found}</p>
            <p className="mono mt-0.5 truncate text-sm text-muted-foreground" dir="ltr">
              {celebration.method} {celebration.url}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{t.side.found(count, total)}</p>
          </div>
          <button
            type="button"
            onClick={dismissCelebration}
            aria-label={t.toast.dismiss}
            className="press rounded-md p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
