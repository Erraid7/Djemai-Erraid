import { notFound } from "next/navigation";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { findProject } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Project by DJEMAI Mohamed Erraid";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export default async function ProjectOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const project = findProject((await params).slug);
  if (!project) notFound();

  return renderOgImage({
    title: project.name,
    subtitle: "by DJEMAI Mohamed Erraid",
    body: project.summary,
    request: `/api/projects/${project.id}`,
  });
}
