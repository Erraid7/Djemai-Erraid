import { techIcon } from "@/lib/techIcons";
import { cn } from "@/lib/utils";

/** A technology's logo, or nothing for practices that don't have one. */
export function TechIcon({ name, className }: { name: string; className?: string }) {
  const path = techIcon(name);
  return path ? (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-4 shrink-0 fill-current", className)}>
      <path d={path} />
    </svg>
  ) : null;
}
