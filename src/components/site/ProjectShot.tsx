import { ViewTransition } from "react";
import { t } from "@/lib/i18n";
import { optimizedMedia } from "@/lib/media";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Photo } from "./Photo";

/**
 * A screenshot in a small window. Cards and project pages share a transition
 * name, so opening a project carries its screenshot across.
 */
export function ShotFrame({
  slug,
  children,
  className,
}: {
  slug: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <ViewTransition name={`shot-${slug}`} share="shot" default="none">
      <div className={cn("overflow-hidden rounded-lg border border-black/15 bg-surface shadow-lift dark:border-white/12", className)}>
        <div aria-hidden className="flex h-6 items-center gap-1.5 border-b border-border bg-surface-2 px-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-border-strong" />
          ))}
        </div>
        {children}
      </div>
    </ViewTransition>
  );
}

export const tint = (project: Pick<Project, "tint">) =>
  ({ "--tint": project.tint }) as React.CSSProperties;

/** The top half of a project card: its screenshot, or its headline number. */
export function ProjectShot({ project, className }: { project: Project; className?: string }) {
  const media = project.media[project.cover ?? 0];
  const shot = media?.type === "image" ? media : project.art;
  const metric = project.metrics?.[0];
  return (
    <div
      style={tint(project)}
      className={cn("tinted relative overflow-hidden", className)}
    >
      {shot ? (
        <div className="absolute inset-x-[7%] top-[13%] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2.5 group-hover:scale-[1.015]">
          <ShotFrame slug={project.slug}>
            <Photo
              name={project.slug}
              src={optimizedMedia(shot.src, 1100)}
              alt={shot.alt}
              width={1100}
              height={540}
              loading="lazy"
              decoding="async"
              // The card cuts the bottom off, where the request would be.
              className="photo-top aspect-[2/1] w-full"
              imageClassName="size-full object-cover object-top"
            />
          </ShotFrame>
          {shot === project.art ? (
            <span className="photo-tag absolute end-2.5 top-8.5 rounded-full bg-black/70 px-2.5 py-0.5 text-xs font-medium text-white">{t.projects.illustration}</span>
          ) : null}
        </div>
      ) : metric ? (
        <div className="absolute inset-0 flex flex-col justify-center px-[9%]">
          <p className="font-display text-[clamp(2.2rem,5cqi,3.25rem)] leading-none font-bold tracking-tight transition-transform duration-700 ease-out-expo group-hover:translate-x-1.5">
            {metric.value}
          </p>
          <p className="mt-3 text-base">{metric.plain ?? metric.label}</p>
        </div>
      ) : null}
    </div>
  );
}
