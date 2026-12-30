import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { TourAssistant } from "@/components/client/TourAssistant";
import { Figure } from "@/components/site/CountUp";
import { Gallery } from "@/components/site/Gallery";
import { LinkButtons } from "@/components/site/LinkButtons";
import { Page } from "@/components/site/PageTransition";
import { ProjectStatusBadge } from "@/components/site/ProjectStatus";
import { SwarmRun } from "@/components/site/SwarmRun";
import { SystemMap } from "@/components/site/SystemMap";
import { TechIcon } from "@/components/site/TechIcon";
import { t } from "@/lib/i18n";
import { findProject, projectPath } from "@/lib/projects";
import { caseStudies } from "@/lib/seed/caseStudies";
import { projects } from "@/lib/seed/projects";
import { profile } from "@/lib/seed/profile";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = findProject((await params).slug);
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
  const project = findProject((await params).slug);
  if (!project) notFound();

  const study = caseStudies[project.slug]!;
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length]!;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.summary,
    url: `${SITE_URL}${projectPath(project)}`,
    keywords: project.stack.join(", "),
    author: { "@type": "Person", name: profile.name, url: SITE_URL },
  };

  // Projects with nothing else to show first open with this.
  const inside = study.run ? (
    <section>
      <h2 className="mb-5 text-3xl font-bold">{t.caseStudy.swarm.title}</h2>
      <SwarmRun run={study.run} />
    </section>
  ) : study.map ? (
    <section>
      <h2 className="text-3xl font-bold">{t.caseStudy.how}</h2>
      <p className="mt-2 mb-5 max-w-2xl text-lg text-muted-foreground">{t.caseStudy.howText}</p>
      <SystemMap map={study.map} />
    </section>
  ) : null;
  const media = project.media.length || !project.art ? project.media : [{ type: "image" as const, ...project.art }];
  const demo = study.demo ? (
    <section className={media.length ? "mt-14" : undefined}>
      <h2 className="text-3xl font-bold">{t.assistant.title}</h2>
      <p className="mt-2 mb-5 max-w-2xl text-lg text-muted-foreground">{t.assistant.text}</p>
      <TourAssistant />
    </section>
  ) : null;
  const opening = media.length || demo ? (
    <>
      {media.length ? <Gallery project={{ ...project, media }} /> : null}
      {demo}
    </>
  ) : null;

  return (
    <Page>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />

      <Link
        href="/projects"
        className="group inline-flex items-center gap-2 font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180" />
        {t.projects.back}
      </Link>

      <div className="mt-6 grid items-end gap-x-12 gap-y-6 @4xl:grid-cols-[1.35fr_1fr]">
        <div>
          <ProjectStatusBadge status={project.status} />
          <h1 className="mt-3 text-[clamp(2rem,6cqi,3.5rem)] leading-none wrap-break-word font-bold">{project.name}</h1>
          <p className="mt-4 max-w-2xl text-xl leading-snug @xl:text-2xl">{project.tagline}</p>
        </div>
        <LinkButtons links={project.links} />
      </div>

      <div className="mt-10">{opening ?? inside}</div>

      {project.metrics?.length ? (
        <dl className={cn("mt-10 grid gap-x-10 gap-y-6 border-y border-border py-8", project.metrics.length === 4 ? "@xl:grid-cols-2 @3xl:grid-cols-4" : "@xl:grid-cols-3")}>
          {project.metrics.map((m) => (
            <div key={m.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-muted-foreground">{m.plain ?? m.label}</dt>
              <dd className="font-display text-4xl font-bold tracking-tight text-primary"><Figure value={m.value} /></dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-14 grid gap-x-14 gap-y-10 @3xl:grid-cols-2">
        <section>
          <h2 className="text-3xl font-bold">{t.caseStudy.problem}</h2>
          <p className="mt-3 text-lg leading-relaxed">{study.problem}</p>
        </section>
        <section>
          <h2 className="text-3xl font-bold">{t.caseStudy.solution}</h2>
          <p className="mt-3 text-lg leading-relaxed">{study.solution}</p>
        </section>
      </div>

      {study.features ? (
        <section className="mt-16">
          <h2 className="text-3xl font-bold">{t.caseStudy.features}</h2>
          <div className="mt-5 grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
            {study.features.map(({ who, items }) => (
              <section key={who} className="rounded-xl border border-border bg-surface p-5 @xl:p-6">
                <h3 className="text-xl font-semibold text-primary">{who}</h3>
                <ul className="mt-3 list-disc space-y-2 ps-5 leading-relaxed marker:text-primary">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
      ) : null}

      {opening && inside ? <div className="mt-16">{inside}</div> : null}

      <section className="reveal mt-16 rounded-xl border border-border bg-surface p-6 @xl:p-9">
        <p className="text-muted-foreground">{t.caseStudy.decision}</p>
        <h2 className="mt-1 text-3xl font-bold">{study.decision.title}</h2>
        <div className="mt-5 grid gap-x-14 gap-y-6 @3xl:grid-cols-2">
          <div>
            <h3 className="text-lg font-semibold text-primary">{t.caseStudy.choice}</h3>
            <p className="mt-1.5 text-lg leading-relaxed">{study.decision.choice}</p>
          </div>
          {study.decision.cost ? (
            <div>
              <h3 className="text-lg font-semibold text-post">{t.caseStudy.cost}</h3>
              <p className="mt-1.5 text-lg leading-relaxed">{study.decision.cost}</p>
            </div>
          ) : null}
        </div>
      </section>

      <div className="mt-16 grid gap-x-14 gap-y-12 @3xl:grid-cols-2">
        <section>
          <h2 className="text-3xl font-bold">{t.caseStudy.results}</h2>
          <ul className="mt-5 space-y-3.5 text-lg leading-relaxed">
            {study.results.map((r) => (
              <li key={r} className="flex gap-3">
                <Check aria-hidden className="tick mt-1 size-5 shrink-0 text-primary" strokeWidth={2.5} />
                {r}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-3xl font-bold">{t.caseStudy.details}</h2>
          <p className="mt-2 text-muted-foreground">{project.role}</p>
          <ul className="mt-4 list-disc space-y-3 ps-5 leading-relaxed marker:text-primary">
            {study.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <ul aria-label={t.projects.stack} className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <li key={s} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-[15px]">
                <TechIcon name={s} />
                {s}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-20 grid gap-4 @2xl:grid-cols-2">
        <Link
          href="/contact"
          className="press group flex items-center justify-between gap-4 rounded-xl bg-primary p-6 text-primary-foreground @xl:p-8"
        >
          <span>
            <span className="block">{t.projects.similar}</span>
            <span className="mt-1 block font-display text-2xl font-semibold @xl:text-3xl">{t.nav.cta}</span>
          </span>
          <ArrowRight className="size-7 shrink-0 transition-transform duration-300 ease-out-expo group-hover:translate-x-1.5 rtl:rotate-180" />
        </Link>
        <Link
          href={projectPath(next)}
          className="press group flex items-center justify-between gap-4 rounded-xl border border-border-strong bg-surface p-6 hover:border-primary @xl:p-8"
        >
          <span>
            <span className="block text-muted-foreground">{t.projects.next}</span>
            <span className="mt-1 block font-display text-2xl font-semibold @xl:text-3xl">{next.name}</span>
          </span>
          <ArrowRight className="size-7 shrink-0 text-primary transition-transform duration-300 ease-out-expo group-hover:translate-x-1.5 rtl:rotate-180" />
        </Link>
      </div>
    </Page>
  );
}
