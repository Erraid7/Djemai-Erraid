import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Terminal } from "lucide-react";
import { LinkButtons } from "@/components/client/LinkButtons";
import { Markdown } from "@/components/client/Markdown";
import { MediaGallery } from "@/components/client/MediaGallery";
import { ProjectStatusBadge } from "@/components/client/ProjectStatus";
import { SiteShell } from "@/components/site/SiteShell";
import { getPublicProject, projectPath, publicProjects } from "@/lib/projects";
import { profile } from "@/lib/seed/profile";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return publicProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getPublicProject((await params).slug);
  if (!project) return {};
  const url = projectPath(project);
  return {
    title: project.name,
    description: project.summary,
    keywords: project.stack,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: `${profile.name} — Portfolio`,
      title: project.name,
      description: project.summary,
    },
    twitter: {
      card: "summary_large_image",
      title: project.name,
      description: project.summary,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = getPublicProject((await params).slug);
  if (!project) notFound();

  const index = publicProjects.indexOf(project);
  const next = publicProjects[(index + 1) % publicProjects.length]!;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.summary,
    url: `${SITE_URL}${projectPath(project)}`,
    keywords: project.stack.join(", "),
    author: { "@type": "Person", name: profile.name, url: SITE_URL },
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />

      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All projects
      </Link>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {project.name}
        </h1>
        <ProjectStatusBadge status={project.status} />
      </div>
      <p className="mt-1.5 text-muted-foreground">{project.role}</p>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-foreground/90">
        {project.summary}
      </p>

      <div className="mt-6">
        <LinkButtons links={project.links} />
      </div>

      {project.metrics?.length ? (
        <dl className="mt-8 grid gap-3 sm:grid-cols-3">
          {project.metrics.map((m) => (
            <div
              key={m.label}
              className="flex flex-col-reverse justify-end rounded-lg border border-border bg-card px-4 py-3"
            >
              <dt className="text-[13px] text-muted-foreground">{m.label}</dt>
              <dd className="mono text-xl font-semibold text-primary">{m.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-8">
        <MediaGallery
          media={project.media}
          fallbackReason={project.links.demoVideo.reason}
          placeholder={{ title: project.name, stack: project.stack }}
        />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-foreground">Case study</h2>
          <Markdown
            source={project.docsMarkdown}
            skipHeading={project.name}
            className="mt-4"
          />
        </div>

        <aside className="min-w-0 space-y-8">
          <section>
            <h2 className="text-base font-semibold text-foreground">Highlights</h2>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-primary">
              {project.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-base font-semibold text-foreground">Stack</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <li
                  key={s}
                  className="mono rounded-md border border-border bg-surface-2 px-2 py-0.5 text-[13px] text-foreground/85"
                >
                  {s}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-sm">
        <Link
          href={`/#GET:/api/projects/${project.id}`}
          className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <Terminal className="h-4 w-4 text-primary" />
          Open in the API client
        </Link>
        <Link
          href={projectPath(next)}
          className="inline-flex items-center gap-2 font-medium text-primary"
        >
          Next: {next.name}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </footer>
    </SiteShell>
  );
}
