import type { HttpMethod } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const METHOD_COLOR: Record<HttpMethod, string> = {
  GET: "text-primary",
  POST: "text-post",
  PATCH: "text-patch",
  DELETE: "text-danger",
};

/** A method in its colour: green reads, amber sends, blue changes, red removes. */
export function Method({ name, className }: { name: HttpMethod; className?: string }) {
  return (
    <span dir="ltr" className={cn("mono text-xs font-semibold", METHOD_COLOR[name], className)}>
      {name}
    </span>
  );
}

export function StatusLabel({
  result,
  className,
}: {
  result: { status: number; statusText: string; time: number };
  className?: string;
}) {
  const ok = result.status >= 200 && result.status < 300;
  return (
    <span dir="ltr" className={cn("mono pop inline-flex items-center gap-1.5 text-xs whitespace-nowrap", className)}>
      <span className={cn("inline-flex items-center gap-1.5 font-semibold", ok ? "text-primary" : "text-danger")}>
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        {result.status || "—"} {result.statusText}
      </span>
      <span className="text-muted-foreground tabular-nums">{result.time} ms</span>
    </span>
  );
}
