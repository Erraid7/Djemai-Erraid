import { Briefcase, CircleCheck, Lock, MonitorPlay, type LucideIcon } from "lucide-react";
import type { ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/** `null` shows a pulsing dot, which says "running right now" best. */
const LOOK: Record<ProjectStatus["kind"], { color: string; icon: LucideIcon | null }> = {
  live: { color: "text-primary", icon: null },
  demo: { color: "text-primary", icon: MonitorPlay },
  "hosted-private": { color: "text-muted-foreground", icon: Lock },
  internship: { color: "text-post", icon: Briefcase },
  completed: { color: "text-muted-foreground", icon: CircleCheck },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const { color, icon: Icon } = LOOK[status.kind];
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium", color)}>
      {Icon ? <Icon className="size-4" /> : <span aria-hidden className="live-dot mx-0.5" />}
      {status.label}
    </span>
  );
}
