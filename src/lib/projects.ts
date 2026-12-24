import { projects } from "@/lib/seed/projects";
import type { Project } from "@/lib/types";

/**
 * Projects that get a public, indexable page. Unpinned ones are left out on
 * purpose: they are the hidden-route game's prize, reachable only through the
 * API client, so a page or sitemap entry would give them away.
 */
export const publicProjects: Project[] = projects.filter((p) => p.pinned);

export function getPublicProject(slug: string) {
  return publicProjects.find((p) => p.slug === slug);
}

export const projectPath = (project: Pick<Project, "slug">) =>
  `/projects/${project.slug}`;
