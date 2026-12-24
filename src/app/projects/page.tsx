import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectStatusBadge } from "@/components/client/ProjectStatus";
import { SiteShell } from "@/components/site/SiteShell";
import { projectPath, publicProjects } from "@/lib/projects";

const title = "Projects";
const description =
  "Web platforms, AI work and tools built by DJEMAI Mohamed Erraid, freelance full-stack developer in Algiers, each with a full case study.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", url: "/projects", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function ProjectsPage() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Projects</h1>
      <p className="mt-2 text-muted-foreground">
        What I&apos;ve built, most recent first. Each one has a full case study.
      </p>

      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {publicProjects.map((p) => (
          <li key={p.slug}>
            <Link
              href={projectPath(p)}
              className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-foreground group-hover:text-primary">
                  {p.name}
                </h2>
                <ProjectStatusBadge status={p.status} size="sm" />
              </div>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-foreground/80">
                {p.summary}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                Read the case study
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </SiteShell>
  );
}
