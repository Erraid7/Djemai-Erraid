import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { LiveRequest } from "@/components/client/LiveRequest";
import { Method } from "@/components/client/Method";
import { Playground } from "@/components/client/Playground";
import { Figure } from "@/components/site/CountUp";
import { Numbers } from "@/components/site/Numbers";
import { Page } from "@/components/site/PageTransition";
import { Photo } from "@/components/site/Photo";
import { ProjectCard } from "@/components/site/ProjectCard";
import { TechIcon } from "@/components/site/TechIcon";
import { Tiles } from "@/components/site/Tiles";
import { readablePeriod, t } from "@/lib/i18n";
import { findProject } from "@/lib/projects";
import { PAGES, type PageKey } from "@/lib/routes";
import { experience } from "@/lib/seed/experience";
import { home } from "@/lib/seed/home";
import { languages, profile } from "@/lib/seed/profile";
import { services } from "@/lib/seed/services";
import { SITE_URL } from "@/lib/site";
import { skillsForPage } from "@/lib/skillEvidence";

export const metadata: Metadata = { alternates: { canonical: SITE_URL } };

// Client work first, then the biggest solo and team products.
const FEATURED = ["hamsynet", "pharmaflow", "ai-tour-assistant", "khatma"].map(
  (slug) => findProject(slug)!,
);

const TOP_SKILLS = skillsForPage()
  .flatMap((group) => group.items)
  .map((skill) => ({ name: skill.name, count: skill.projects.length }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 12);

const FACTS = [
  ["role", profile.role],
  ["based_in", profile.location],
  ["speaks", languages.map((l) => l.name).join(", ")],
  ["studies_at", "ESI Algiers"],
] as const;

export default function HomePage() {
  return (
    <Page>
      <div className="grid items-center gap-x-10 gap-y-10 @3xl:grid-cols-[1.55fr_1fr]">
        <div>
          <p className="rise rise-seen flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
            <span className="font-semibold">{profile.name}</span>
            <span className="inline-flex items-center gap-2 font-medium text-primary">
              <span aria-hidden className="live-dot" />
              {t.home.available}
            </span>
          </p>
          <h1
            className="rise rise-seen mt-4 text-[clamp(2.2rem,5.4cqi,3.6rem)] leading-[0.99] font-bold tracking-[-0.035em]"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {t.home.titleStart} <span className="marker">{t.home.titleMark}</span> {t.home.titleEnd}
          </h1>
          <p className="rise rise-seen mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground" style={{ "--i": 2 } as React.CSSProperties}>
            {t.home.intro}
          </p>
          <div className="rise mt-7 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
            <Link href="/contact" className="press btn-primary rounded-lg px-6 py-3 text-lg font-semibold">
              {t.nav.cta}
            </Link>
            <Link href="/projects" className="press btn-quiet rounded-lg px-6 py-3 text-lg font-semibold">
              {t.home.work}
            </Link>
            {profile.cvUrl ? (
              <a href={profile.cvUrl} download className="press inline-flex items-center gap-2 px-3 text-lg font-semibold text-primary">
                <Download className="size-5" />
                {t.about.cv}
              </a>
            ) : null}
          </div>
        </div>

        {/* Who I am, drawn as the response it is. */}
        <div
          className="rise overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lift"
          style={{ "--i": 3 } as React.CSSProperties}
        >
          <div className="flex gap-5 p-5 @3xl:block @3xl:p-0">
            <Photo
              name="portrait"
              src={profile.photoUrl}
              // Otherwise every page that links here downloads it in advance.
              fetchPriority="low"
              alt={profile.name}
              width={480}
              height={480}
              className="size-24 shrink-0 rounded-lg @lg:size-36 @3xl:aspect-square @3xl:h-auto @3xl:w-full @3xl:rounded-none"
              imageClassName="size-full object-cover object-[50%_30%]"
            />
            <dl dir="ltr" className="mono min-w-0 space-y-1.5 text-[13px] leading-snug @3xl:border-t @3xl:border-border @3xl:p-5">
              {FACTS.map(([key, value]) => (
                <div key={key} className="flex flex-wrap gap-x-2">
                  <dt className="json-key">{key}:</dt>
                  <dd className="json-string">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <dl className="mt-12 grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-border @3xl:grid-cols-4" style={{ gap: 1 }}>
        {home.stats.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse justify-end bg-surface p-5">
            <dt className="mt-1 text-[15px] leading-snug text-muted-foreground">{label}</dt>
            <dd className="font-display text-4xl font-bold tracking-tight text-primary"><Figure value={value} /></dd>
          </div>
        ))}
      </dl>

      <section className="mt-20">
        <h2 className="text-3xl font-bold @2xl:text-4xl">{t.playground.title}</h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t.playground.text}</p>
        <div className="mt-6">
          <Playground embedded />
        </div>
        <p className="mt-4 max-w-2xl text-[15px] text-muted-foreground">{t.playground.tryThis}</p>
        <Link href="/playground#assistant" className="group mt-3 inline-flex items-center gap-2 font-semibold text-primary">
          {t.assistant.link}
          <ArrowRight className="size-4.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1 rtl:rotate-180" />
        </Link>
      </section>

      <Section page="projects" title={t.home.featuredTitle} text={t.home.featuredText} more={t.home.allProjects}>
        <ul className="grid gap-5 @2xl:grid-cols-2">
          {FEATURED.map((project) => (
            <li key={project.slug} className="tilt">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </Section>

      <Section page="services" title={t.home.servicesTitle} text={t.home.servicesText} more={t.home.allServices}>
        <ul className="grid gap-4 @2xl:grid-cols-2">
          {services.map((s, i) => (
            <li key={s.id} className="deal" style={{ "--from": 0.5 - (i % 2) } as React.CSSProperties}>
              <Link
                href={`/contact?about=${s.id}`}
                className="press group flex h-full flex-col rounded-xl border border-border bg-surface p-5 hover:border-post"
              >
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-1.5 flex-1 leading-relaxed text-muted-foreground">{s.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-post">
                  <Method name="POST" />
                  {t.services.ask}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section page="skills" title={t.home.skillsTitle} text={t.home.skillsText} more={t.home.allSkills}>
        <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @3xl:grid-cols-4">
          {TOP_SKILLS.map(({ name, count }, i) => (
            <li key={name} className="pop-in" style={{ "--i": i % 4 } as React.CSSProperties}>
              <Link
                href={`/projects?stack=${encodeURIComponent(name)}`}
                className="press group flex h-full items-center gap-3 rounded-lg border border-border bg-surface p-3.5 hover:border-primary"
              >
                <TechIcon name={name} className="size-6 text-muted-foreground transition-colors group-hover:text-primary" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{name}</span>
                  <span className="block text-sm text-muted-foreground">{t.projects.count(count)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section page="experience" title={t.home.experienceTitle} more={t.home.allExperience}>
        <ol className="divide-y divide-border border-y border-border">
          {experience.slice(0, 3).map((job) => (
            <li key={job.role} className="reveal grid items-start gap-x-8 gap-y-3 py-5 @3xl:grid-cols-[11rem_1fr_auto]">
              <p className="text-[15px] text-muted-foreground">{readablePeriod(job.period)}</p>
              <div>
                <h3 className="text-xl font-semibold">{job.role}</h3>
                <p className="text-primary">{job.org}</p>
              </div>
              {job.numbers ? <Numbers items={job.numbers} /> : null}
            </li>
          ))}
        </ol>
      </Section>

      <section className="reveal drift relative isolate mt-20 overflow-hidden rounded-xl border border-post/60 bg-surface p-7 @2xl:p-12">
        <Tiles className="tiles-side" />
        <p dir="ltr" className="mono text-sm">
          <Method name="POST" className="text-sm" /> /api/contact
        </p>
        <h2 className="mt-3 text-[clamp(2rem,5cqi,3rem)] leading-[1.03] font-bold">{t.home.closingTitle}</h2>
        <p className="mt-3 max-w-xl text-lg text-muted-foreground">{t.home.closingText}</p>
        <Link href="/contact" className="press mt-7 inline-block rounded-lg bg-post px-7 py-3.5 text-lg font-semibold text-post-foreground hover:brightness-110">
          {t.nav.cta}
        </Link>
      </section>
    </Page>
  );
}

/** A part of the home page, with the request that part comes from. */
function Section({
  page,
  title,
  text,
  more,
  children,
}: {
  page: PageKey;
  title: string;
  text?: string;
  more: string;
  children: React.ReactNode;
}) {
  const { path, request } = PAGES.find((p) => p.key === page)!;
  return (
    <section className="mt-20">
      <LiveRequest request={request} />
      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold @2xl:text-4xl">{title}</h2>
          {text ? <p className="mt-2 text-lg leading-relaxed text-muted-foreground">{text}</p> : null}
        </div>
        <Link href={path} className="group inline-flex items-center gap-2 font-semibold text-primary">
          {more}
          <ArrowRight className="size-4.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1 rtl:rotate-180" />
        </Link>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
