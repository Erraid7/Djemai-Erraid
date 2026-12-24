import type { MetadataRoute } from "next";
import { projectPath, publicProjects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/projects", ...publicProjects.map(projectPath)];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
