import { Numbers } from "@/components/site/Numbers";
import { Page, PageHeader } from "@/components/site/PageTransition";
import { readablePeriod, t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { experience } from "@/lib/seed/experience";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata(
  "/experience",
  t.nav.experience,
  "Freelance development, an AI and backend internship, and leading a 1,000+ member student tech club: the experience of DJEMAI Mohamed Erraid.",
);

export default function ExperiencePage() {
  return (
    <Page>
      <PageHeader title={t.experience.title} text={t.experience.text} />
      <ol className="relative mt-14 space-y-12 ps-8 @xl:space-y-16 @2xl:ps-0">
        {/* Rail, and the part of it you've already scrolled past. */}
        <li aria-hidden className="absolute inset-y-2 start-[5px] m-0 w-0.5 bg-border @2xl:start-[13.4rem]">
          <span className="trace absolute inset-0 bg-primary" />
        </li>
        {experience.map((job) => {
          const now = /present/i.test(job.period);
          return (
            <li key={`${job.role}-${job.period}`} className="relative grid gap-x-16 gap-y-1 @2xl:grid-cols-[11.5rem_1fr]">
              <span
                aria-hidden
                className={cn(
                  "absolute start-[-2rem] top-2 size-3 rounded-full ring-4 ring-background @2xl:start-[13.08rem]",
                  now ? "bg-primary" : "bg-border-strong",
                )}
              />
              <p className="reveal font-medium text-muted-foreground @2xl:pt-1 @2xl:text-end">
                {readablePeriod(job.period)}
                {now ? (
                  <span className="ms-2 inline-flex items-center gap-2 font-semibold text-primary @2xl:ms-0 @2xl:flex @2xl:justify-end">
                    <span aria-hidden className="live-dot" />
                    {t.experience.now}
                  </span>
                ) : null}
              </p>
              <div className="reveal max-w-3xl">
                <h2 className="text-2xl font-semibold @xl:text-[1.7rem]">{job.role}</h2>
                <p className="mt-0.5 text-lg text-primary">{job.org}</p>
                {job.numbers ? (
                  <div className="mt-4">
                    <Numbers items={job.numbers} />
                  </div>
                ) : null}
                <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-muted-foreground">
                  {job.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
