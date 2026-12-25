import type { MetadataRoute } from "next";
import { projectPath } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";
import { PAGES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...PAGES.map((p) => (p.path === "/" ? "" : p.path)),
    ...projects.map(projectPath),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
