import { Suspense } from "react";
import { Page, PageHeader } from "@/components/site/PageTransition";
import { ProjectGrid, ProjectsExplorer } from "@/components/site/ProjectsExplorer";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/seed/projects";
import { skillsForPage } from "@/lib/skillEvidence";

export const metadata = pageMetadata(
  "/projects",
  t.projects.title,
  "Web platforms, AI work and tools built by DJEMAI Mohamed Erraid, freelance full-stack developer in Algiers, each with the full story behind it.",
);

const tech = skillsForPage()
  .flatMap((group) => group.items)
  .filter((skill) => skill.projects.length > 0)
  .map((skill) => skill.name)
  .sort((a, b) => a.localeCompare(b));

export default function ProjectsPage() {
  return (
    <Page>
      <PageHeader title={t.projects.title} text={t.projects.text} />
      {/* The filters read the address, which only the browser knows. Until
          then, and without JavaScript, every project is listed. */}
      <Suspense fallback={<ProjectGrid projects={projects} />}>
        <ProjectsExplorer projects={projects} tech={tech} />
      </Suspense>
    </Page>
  );
}
