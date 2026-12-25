"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projectPath } from "@/lib/projects";
import { spotlightMove } from "@/lib/spotlight";
import { techIcon } from "@/lib/techIcons";
import type { Project } from "@/lib/types";
import { ProjectShot } from "./ProjectShot";
import { ProjectStatusBadge } from "./ProjectStatus";
import { TechIcon } from "./TechIcon";

export function ProjectCard({
  project,
  heading: Heading = "h3",
}: {
  project: Project;
  /** Match the page's outline: h2 directly under the page title. */
  heading?: "h2" | "h3";
}) {
  return (
    <Link
      href={projectPath(project)}
      onPointerMove={spotlightMove}
      className="glow group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-border-strong hover:shadow-lift"
    >
      <ProjectShot project={project} className="h-48 @xl:h-52" />
      <div className="flex flex-1 flex-col p-5 @xl:p-6">
        <div className="flex items-start justify-between gap-3">
          <Heading className="text-2xl font-semibold">{project.name}</Heading>
          <ArrowUpRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-[transform,color] duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <p className="mt-1.5 flex-1 text-base leading-relaxed text-muted-foreground">{project.tagline}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <ProjectStatusBadge status={project.status} />
          <span aria-hidden className="flex gap-2.5 text-muted-foreground">
            {project.stack.filter(techIcon).slice(0, 6).map((name) => (
              <TechIcon key={name} name={name} className="size-4.5" />
            ))}
          </span>
        </div>
        <p dir="ltr" className="mono mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="font-semibold text-primary">GET</span> /api/projects/{project.id}
        </p>
      </div>
    </Link>
  );
}
