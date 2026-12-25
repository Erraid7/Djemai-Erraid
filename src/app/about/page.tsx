import Link from "next/link";
import { Download } from "lucide-react";
import { ContactDetails } from "@/components/site/ContactDetails";
import { Leadership } from "@/components/site/Leadership";
import { Page } from "@/components/site/PageTransition";
import { t } from "@/lib/i18n";
import { optimizedMedia } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { languages, profile } from "@/lib/seed/profile";

export const metadata = pageMetadata(
  "/about",
  t.about.title,
  "DJEMAI Mohamed Erraid: freelance full-stack web developer in Algiers and Software Engineering student at ESI. Background, languages and how to get in touch.",
);

export default function AboutPage() {
  return (
    <Page>
      <div className="grid gap-x-16 gap-y-10 @2xl:grid-cols-[1fr_19rem]">
        <header>
          <h1 className="text-[clamp(2rem,5cqi,3rem)] leading-[1.04] font-bold">{t.about.title}</h1>
          {profile.bio.map((p, i) => (
            <p
              key={p}
              className={i === 0 ? "mt-6 text-xl leading-relaxed @xl:text-2xl @xl:leading-snug" : "mt-5 text-lg leading-relaxed text-muted-foreground"}
            >
              {p}
            </p>
          ))}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="press btn-primary rounded-lg px-6 py-3 font-semibold">
              {t.nav.cta}
            </Link>
            {profile.cvUrl ? (
              <a href={profile.cvUrl} download className="press btn-quiet inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold">
                <Download className="size-4.5" />
                {t.about.cv}
              </a>
            ) : null}
          </div>
        </header>
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes it */}
        <img
          src={optimizedMedia(profile.photoUrl, 700)}
          // Otherwise every page that links here downloads it in advance.
          fetchPriority="low"
          alt={profile.name}
          width={608}
          height={760}
          className="aspect-4/5 w-full max-w-76 rounded-xl object-cover shadow-lift @max-2xl:order-first @max-2xl:max-w-52"
        />
      </div>

      <section className="reveal mt-20 max-w-3xl">
        <h2 className="text-3xl font-bold @xl:text-4xl">{t.about.journey}</h2>
        {profile.journey.map((p) => (
          <p key={p} className="mt-5 text-lg leading-relaxed">
            {p}
          </p>
        ))}
      </section>

      <section id="leadership" className="mt-20">
        <h2 className="text-3xl font-bold @xl:text-4xl">{t.leadership.title}</h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t.leadership.text}</p>
        <Leadership />
        <p className="mt-6 max-w-2xl leading-relaxed text-muted-foreground">{t.leadership.more}</p>
      </section>

      <div className="mt-20 grid gap-x-16 gap-y-12 border-t border-border pt-12 @2xl:grid-cols-3">
        <section>
          <h2 className="text-2xl font-semibold">{t.about.education}</h2>
          <p className="mt-3 font-medium">{profile.school}</p>
          <p className="mt-1 text-muted-foreground">{profile.speciality}</p>
          <p className="text-muted-foreground">{profile.schoolYears}</p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">{t.about.languages}</h2>
          <dl className="mt-3 space-y-2">
            {languages.map((l) => (
              <div key={l.name}>
                <dt className="font-medium">{l.name}</dt>
                <dd className="text-muted-foreground">{l.level}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">{t.about.interests}</h2>
          <ul className="mt-3 space-y-1.5">
            {profile.interests.map((interest) => (
              <li key={interest}>{interest}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">{t.about.reach}</h2>
        <ContactDetails className="mt-4 @xl:grid-cols-2 @4xl:grid-cols-4" />
      </section>
    </Page>
  );
}
