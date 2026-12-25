"use client";

import { ViewTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { t } from "@/lib/i18n";
import { stackMatches } from "@/lib/seed/skills";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AlsoExplored } from "./AlsoExplored";
import { ProjectCard } from "./ProjectCard";

/**
 * Filters live in the address, so a filtered view can be shared, the Back
 * button works, and the request bar shows the matching request.
 */
export function ProjectsExplorer({ projects, tech }: { projects: Project[]; tech: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const stack = params.get("stack");
  const live = params.has("live");

  const shown = projects.filter(
    (p) => (!stack || stackMatches(p.stack, stack)) && (!live || p.status.kind === "live"),
  );

  function filter(next: { stack?: string | null; live?: boolean }) {
    const query = new URLSearchParams();
    if (next.live) query.set("live", "1");
    if (next.stack) query.set("stack", next.stack);
    router.push(query.size ? `/projects?${query}` : "/projects", { scroll: false });
  }

  const known = tech.find((name) => name.toLowerCase() === stack?.toLowerCase());

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2.5">
        <Chip active={!live} onClick={() => filter({ stack })}>{t.projects.all}</Chip>
        <Chip active={live} onClick={() => filter({ stack, live: true })}>{t.projects.live}</Chip>
        <label className="btn-quiet flex items-center gap-1.5 rounded-md ps-4 pe-2 text-[15px] font-medium">
          <span className="text-muted-foreground">{t.projects.builtWith}</span>
          <select
            value={known ?? stack ?? ""}
            onChange={(e) => filter({ live, stack: e.target.value || null })}
            className="h-10 max-w-44 cursor-pointer rounded-md bg-surface pe-1 font-semibold outline-offset-0"
          >
            <option value="">{t.projects.anyTech}</option>
            {stack && !known ? <option value={stack}>{stack}</option> : null}
            {tech.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        {stack || live ? (
          <button
            type="button"
            onClick={() => filter({})}
            className="press pop inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[15px] font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
            {t.projects.reset}
          </button>
        ) : null}
        <p role="status" className="ms-auto text-[15px] text-muted-foreground">
          {t.projects.count(shown.length)}
        </p>
      </div>

      {shown.length ? (
        <ProjectGrid projects={shown} complete={!stack && !live} />
      ) : (
        <p className="mt-10 rounded-xl border border-dashed border-border-strong p-10 text-center text-lg text-muted-foreground">
          {t.projects.empty}
        </p>
      )}
    </>
  );
}

/** `complete` when nothing is filtered out, which is when the smaller work is listed too. */
export function ProjectGrid({ projects, complete = true }: { projects: Project[]; complete?: boolean }) {
  return (
    <ul className="mt-8 grid gap-5 @2xl:grid-cols-2 @4xl:gap-6">
      {projects.map((p) => (
        <ViewTransition key={p.slug} default="card">
          <li className="tilt">
            <ProjectCard project={p} heading="h2" />
          </li>
        </ViewTransition>
      ))}
      {complete ? (
        <li className="reveal">
          <AlsoExplored />
        </li>
      ) : null}
    </ul>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "press h-10 rounded-md border px-4 text-[15px] font-medium",
        active ? "border-foreground bg-foreground text-background" : "border-border-strong bg-surface hover:border-primary",
      )}
    >
      {children}
    </button>
  );
}
