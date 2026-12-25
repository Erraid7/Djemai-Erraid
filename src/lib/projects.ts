import { projects } from "@/lib/seed/projects";
import type { Project } from "@/lib/types";

/** By slug, or by the numeric id that API addresses use. */
export const findProject = (idOrSlug: string) =>
  projects.find((p) => p.slug === idOrSlug || String(p.id) === idOrSlug);

// Statuses that mean "running somewhere right now". hosted-private counts:
// a confidential deployment is still a deployment, it just has no public link.
const ONLINE = new Set<Project["status"]["kind"]>(["live", "demo", "hosted-private"]);
export const isOnline = (project: Pick<Project, "status">) => ONLINE.has(project.status.kind);

export const projectPath = (project: Pick<Project, "slug">) => `/projects/${project.slug}`;
