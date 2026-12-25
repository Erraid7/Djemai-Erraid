import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { HowIWork } from "@/components/site/HowIWork";
import { Page, PageHeader } from "@/components/site/PageTransition";
import { ProjectShot } from "@/components/site/ProjectShot";
import { Questions } from "@/components/site/Questions";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { projectPath } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";
import { services } from "@/lib/seed/services";

export const metadata = pageMetadata(
  "/services",
  t.nav.services,
  "Full-stack web applications, backend systems and APIs, mobile-first web apps, deployment and data migration, by a freelance developer in Algiers.",
);

export default function ServicesPage() {
  return (
    <Page>
      <PageHeader title={t.services.title} text={t.services.text} />

      {/* Clipped, because its parts slide in from the sides. */}
      <div className="-mx-4 mt-14 space-y-20 overflow-x-clip px-4 @xl:space-y-28">
        {services.map((s, i) => {
          const example = projects.find((p) => p.id === s.exampleProjectId);
          return (
            <section key={s.id} id={s.id} className="grid items-center gap-x-16 gap-y-8 @4xl:grid-cols-2">
              <div className={i % 2 ? "slide-end" : "slide-start"}>
                <h2 className="text-3xl font-bold @xl:text-4xl">{s.title}</h2>
                <p className="mt-2 text-xl text-primary">{s.tagline}</p>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{s.description}</p>
                <h3 className="mt-6 text-lg font-semibold">{t.services.included}</h3>
                <ul className="mt-3 space-y-2.5">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex gap-3">
                      <Check className="tick mt-0.5 size-5 shrink-0 text-primary" strokeWidth={2.5} />
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[15px] text-muted-foreground">
                  {t.services.tech} {s.tech}
                </p>
                <Link
                  href={`/contact?about=${s.id}`}
                  className="press btn-primary mt-7 inline-block rounded-lg px-6 py-3 font-semibold"
                >
                  {t.services.ask}
                </Link>
              </div>
              {example ? (
                <Link
                  href={projectPath(example)}
                  className={`group block rounded-xl ${i % 2 ? "slide-start @4xl:order-first" : "slide-end"}`}
                >
                  <ProjectShot project={example} className="h-56 rounded-xl @xl:h-72" />
                  <span className="mt-3 inline-flex items-center gap-2 px-1 font-semibold group-hover:text-primary">
                    {s.exampleLabel}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                  </span>
                </Link>
              ) : null}
            </section>
          );
        })}
      </div>

      <section id="how-i-work" className="mt-24 @xl:mt-32">
        <h2 className="text-3xl font-bold @xl:text-4xl">{t.services.processTitle}</h2>
        <p className="mt-3 mb-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t.services.processText}</p>
        <HowIWork />
      </section>

      <section id="questions" className="mt-24">
        <h2 className="mb-6 text-3xl font-bold @xl:text-4xl">{t.services.questions}</h2>
        <Questions />
      </section>

      <section className="reveal mt-24 flex flex-wrap items-center justify-between gap-6 rounded-xl border border-border-strong bg-surface p-7 @xl:p-10">
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold">{t.services.unsureTitle}</h2>
          <p className="mt-2 text-lg text-muted-foreground">{t.services.unsureText}</p>
        </div>
        <Link href="/contact" className="press btn-primary rounded-lg px-6 py-3.5 text-lg font-semibold">
          {t.nav.cta}
        </Link>
      </section>
    </Page>
  );
}
