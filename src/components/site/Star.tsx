import { starPath } from "@/lib/star";
import { cn } from "@/lib/utils";

/** One star tile with something inside it. Its colours come from `fill-*` and `stroke-*` classes. */
export function Star({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <span aria-hidden className={cn("relative inline-grid size-6 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 32 32" className="absolute inset-0 size-full overflow-visible">
        <path d={starPath(16, 16, 15.5)} strokeWidth={1.6} />
      </svg>
      <span className="relative grid place-items-center">{children}</span>
    </span>
  );
}
