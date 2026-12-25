import { projects } from "@/lib/seed/projects";
import type { Project } from "@/lib/types";

/** By slug, or by the numeric id that API addresses use. */
export const findProject = (idOrSlug: string) =>
  projects.find((p) => p.slug === idOrSlug || String(p.id) === idOrSlug);

export const projectPath = (project: Pick<Project, "slug">) => `/projects/${project.slug}`;
